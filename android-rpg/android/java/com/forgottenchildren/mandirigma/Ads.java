package com.forgottenchildren.mandirigma;

import android.app.Activity;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AgeRestrictedTreatment;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Google ads for the page, as window.Ads. Two kinds: "reward" (a video the player asks for) and "break" (full screen).
 * The page decides when an ad may appear. No ad is requested before the consent check of the UMP library allows it.
 */
final class Ads {
    /** Goes into index.html before the game's own scripts. Every promise settles, also when no ad could be shown. */
    static final String SCRIPT = "<script>(function(){var n=0,w={};window.Ads={"
        + "ready:function(k){return AdsNative.ready(String(k))},"
        + "show:function(k){return new Promise(function(r){var i=++n;w[i]=r;AdsNative.show(String(k),i)})},"
        + "get needsPrivacy(){return AdsNative.needsPrivacy()},"
        + "privacy:function(){AdsNative.privacy()},"
        + "_done:function(i,ok){var r=w[i];delete w[i];if(r)r(ok)}}})()</script>";

    private static final long MAX_AGE = 55 * 60000, RETRY = 30000; // Google drops a loaded ad after one hour

    private final Activity activity;
    private final WebView web;
    private final ConsentInformation consent;
    private final Slot reward = new Slot(true), pause = new Slot(false);
    private boolean started, resumed, showing;
    private String result; // waits here until the game is in front again
    private volatile boolean needsPrivacy;

    /** One loaded ad. The fields are written on the main thread; ready() reads them from the page's thread. */
    private static final class Slot {
        final boolean video;
        volatile Object ad;
        volatile long loadedAt;
        boolean loading;
        long failedAt = -RETRY;
        Slot(boolean video) { this.video = video; }
        boolean fresh() { return ad != null && SystemClock.elapsedRealtime() - loadedAt < MAX_AGE; }
    }

    Ads(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        consent = UserMessagingPlatform.getConsentInformation(activity);
        web.addJavascriptInterface(new Bridge(), "AdsNative");
        consent.requestConsentInfoUpdate(activity, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, error -> start()),
            error -> start()); // offline: the answer of the last session counts
        start();
    }

    private void start() {
        needsPrivacy = consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
        if (started || !consent.canRequestAds()) return;
        started = true;
        // The game is for 13 and older, so every player gets the treatment for teens.
        MobileAds.setRequestConfiguration(MobileAds.getRequestConfiguration().toBuilder()
            .setAgeRestrictedTreatment(AgeRestrictedTreatment.TEEN)
            .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_T).build());
        new Thread(() -> MobileAds.initialize(activity.getApplicationContext(), status -> activity.runOnUiThread(() -> { load(reward); load(pause); }))).start();
    }

    private void load(final Slot s) {
        if (!started || s.loading || s.fresh() || activity.isDestroyed() || !consent.canRequestAds()) return;
        if (SystemClock.elapsedRealtime() - s.failedAt < RETRY) return;
        s.loading = true;
        s.ad = null;
        AdRequest request = new AdRequest.Builder().build();
        if (s.video) {
            RewardedAd.load(activity, activity.getString(R.string.ad_reward), request, new RewardedAdLoadCallback() {
                @Override public void onAdLoaded(RewardedAd ad) { loaded(s, ad); }
                @Override public void onAdFailedToLoad(LoadAdError error) { failed(s); }
            });
        } else {
            InterstitialAd.load(activity, activity.getString(R.string.ad_break), request, new InterstitialAdLoadCallback() {
                @Override public void onAdLoaded(InterstitialAd ad) { loaded(s, ad); }
                @Override public void onAdFailedToLoad(LoadAdError error) { failed(s); }
            });
        }
    }

    private void loaded(Slot s, Object ad) { s.loading = false; s.loadedAt = SystemClock.elapsedRealtime(); s.ad = ad; }
    private void failed(Slot s) { s.loading = false; s.failedAt = SystemClock.elapsedRealtime(); }

    private void show(final Slot s, final int id) {
        if (s == null || showing || !resumed || !s.fresh()) { if (s != null) load(s); send(id, false); return; }
        final Object ad = s.ad;
        final boolean[] earned = {false};
        s.ad = null;
        showing = true;
        FullScreenContentCallback end = new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { finish(s, id, earned[0]); }
            @Override public void onAdFailedToShowFullScreenContent(AdError error) { finish(s, id, false); }
        };
        if (s.video) {
            ((RewardedAd) ad).setFullScreenContentCallback(end);
            ((RewardedAd) ad).show(activity, item -> earned[0] = true);
        } else {
            ((InterstitialAd) ad).setFullScreenContentCallback(end);
            ((InterstitialAd) ad).show(activity);
        }
    }

    private void finish(Slot s, int id, boolean ok) {
        showing = false;
        result = script(id, ok);
        deliver();
        load(s);
    }

    private static String script(int id, boolean ok) { return "Ads._done(" + id + "," + ok + ")"; }
    private void send(int id, boolean ok) { web.evaluateJavascript(script(id, ok), null); }

    private void deliver() {
        if (!resumed || result == null) return;
        String r = result;
        result = null;
        web.evaluateJavascript(r, null);
    }

    void onResume() { resumed = true; deliver(); }
    void onPause() { resumed = false; }

    private Slot slot(String kind) { return "reward".equals(kind) ? reward : "break".equals(kind) ? pause : null; }

    /** Called by the page, on a thread of the WebView. */
    private final class Bridge {
        @JavascriptInterface public boolean ready(String kind) {
            final Slot s = slot(kind);
            if (s == null) return false;
            if (s.fresh()) return true;
            activity.runOnUiThread(() -> load(s));
            return false;
        }
        @JavascriptInterface public void show(String kind, int id) { activity.runOnUiThread(() -> Ads.this.show(slot(kind), id)); }
        @JavascriptInterface public boolean needsPrivacy() { return needsPrivacy; }
        @JavascriptInterface public void privacy() {
            activity.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(activity, error -> start()));
        }
    }
}
