package com.forgottenchildren.mandirigma;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.SplashScreen;
import android.window.SplashScreenView;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

/** Full-screen shell. The whole game ships in assets/www and is served from a private https origin. */
public class MainActivity extends Activity {
    private static long restarted = -60000;
    private static final String HOST = "game.mandirigma.local";
    private static final String PRIVACY = "https://jhunortiz.github.io/mga-batang-mandirigma/privacy-android.html";
    private WebView web;
    private Front front;
    private Ads ads;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            try { // draw behind the camera cutout (field added in API 28)
                WindowManager.LayoutParams p = getWindow().getAttributes();
                p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
                getWindow().setAttributes(p);
            } catch (Exception ignored) { }
        }
        if (Build.VERSION.SDK_INT >= 33) Back.listen(this); // apps for Android 16 no longer get onBackPressed there
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC); // the volume keys change the game, not the ringer
        web = new WebView(this);
        web.setBackgroundColor(0); // until the page has drawn, the title picture behind it shows through
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String path = u.getPath();
                if (path == null || path.equals("/")) path = "/index.html";
                try {
                    if (path.equals("/index.html")) return new WebResourceResponse("text/html", "utf-8", page());
                    return new WebResourceResponse(mime(path), path.endsWith(".html") || path.endsWith(".js") || path.endsWith(".css") || path.endsWith(".json") ? "utf-8" : null, getAssets().open("www" + path));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            /** Android may stop the page's process, for example when memory is low. Start the page again instead of crashing. */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                long now = SystemClock.elapsedRealtime();
                if (now - restarted < 60000) finish(); // twice in a minute: do not loop
                else { restarted = now; recreate(); }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (HOST.equals(Uri.parse(url).getHost())) return false;
                if (url.equals(PRIVACY)) try { // the only page that opens outside the game
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(PRIVACY)));
                } catch (ActivityNotFoundException e) { /* no browser on this phone */ }
                return true;
            }
        });
        ads = new Ads(this, web);
        front = new Front(this);
        FrameLayout box = new FrameLayout(this);
        box.addView(front);
        box.addView(web);
        setContentView(box);
        if (Build.VERSION.SDK_INT >= 31) Splash.join(this, front);
        front.postDelayed(new Runnable() { @Override public void run() { front.setVisibility(View.GONE); web.setBackgroundColor(0xFF000000); } }, 9000);
        immersive();
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** index.html with window.Ads added before the game's own scripts. */
    private InputStream page() throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (InputStream in = getAssets().open("www/index.html")) {
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
        }
        return new ByteArrayInputStream(out.toString("UTF-8").replace("</head>", Ads.SCRIPT + "</head>").getBytes("UTF-8"));
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) Bars.hide(getWindow());
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) immersive(); }
    @Override protected void onPause() { super.onPause(); ads.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); ads.onResume(); immersive(); }
    @Override protected void onDestroy() { ads.onDestroy(); web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() { back(); }

    /** The page answers 1 when it used the back button itself, for example to close a panel. */
    private void back() {
        web.evaluateJavascript("window.onBack?window.onBack():0", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"1".equals(v)) finish(); }
        });
    }

    /** The first picture of the title film, laid out exactly as the page lays it out (cover, 80% down), so nothing jumps when the page appears. */
    private static final class Front extends View {
        static final float MOON_X = .5f, MOON_Y = .2324f, MOON_R = .1086f; // where the moon is in the picture, parts of its width and height
        private Bitmap pic;
        private final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
        private final Matrix m = new Matrix();
        Front(Context c) {
            super(c);
            try (java.io.InputStream in = c.getAssets().open("www/art/title.webp")) { pic = BitmapFactory.decodeStream(in); } catch (IOException e) { pic = null; }
        }
        float scale() { return pic == null ? 1 : Math.max(getWidth() / (float) pic.getWidth(), getHeight() / (float) pic.getHeight()); }
        float moonX() { return pic == null ? 0 : (getWidth() - pic.getWidth() * scale()) * .5f + pic.getWidth() * scale() * MOON_X; }
        float moonY() { return pic == null ? 0 : (getHeight() - pic.getHeight() * scale()) * .8f + pic.getHeight() * scale() * MOON_Y; }
        float moonR() { return pic == null ? 0 : pic.getWidth() * scale() * MOON_R; }
        @Override protected void onDraw(Canvas c) {
            if (pic == null) return;
            float s = scale();
            m.setScale(s, s);
            m.postTranslate((getWidth() - pic.getWidth() * s) * .5f, (getHeight() - pic.getHeight() * s) * .8f);
            c.drawBitmap(pic, m, paint);
        }
    }

    // Newer Android classes stay in their own holders, so older phones never load them.
    private static final class Back {
        static void listen(final MainActivity a) {
            a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                @Override public void onBackInvoked() { a.back(); }
            });
        }
    }

    /** Android 12 and later: when the moon of the start screen has risen, it flies onto the moon of the title picture. */
    private static final class Splash {
        static void join(MainActivity a, final Front front) {
            a.getSplashScreen().setOnExitAnimationListener(new SplashScreen.OnExitAnimationListener() {
                @Override public void onSplashScreenExit(final SplashScreenView v) {
                    long left = 0;
                    if (v.getIconAnimationStart() != null && v.getIconAnimationDuration() != null)
                        left = Math.max(0, Math.min(900, v.getIconAnimationDuration().toMillis() - (System.currentTimeMillis() - v.getIconAnimationStart().toEpochMilli())));
                    View icon = v.getIconView();
                    if (icon != null && icon.getWidth() > 0 && front.moonR() > 0) {
                        int[] p = new int[2], q = new int[2];
                        icon.getLocationInWindow(p);
                        front.getLocationInWindow(q);
                        float k = front.moonR() / (icon.getWidth() * 30f / 108f);
                        icon.animate().setStartDelay(left).setDuration(420).scaleX(k).scaleY(k)
                            .translationXBy(q[0] + front.moonX() - (p[0] + icon.getWidth() / 2f))
                            .translationYBy(q[1] + front.moonY() - (p[1] + icon.getHeight() / 2f)).start();
                    }
                    v.animate().setStartDelay(left + 180).setDuration(300).alpha(0).setListener(new AnimatorListenerAdapter() {
                        @Override public void onAnimationEnd(Animator x) { v.remove(); }
                    }).start();
                }
            });
        }
    }

    private static final class Bars {
        static void hide(Window w) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getDecorView().getWindowInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        }
    }
}
