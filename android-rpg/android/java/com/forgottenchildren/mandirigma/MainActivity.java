package com.forgottenchildren.mandirigma;

import android.app.Activity;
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
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

/** Full-screen shell. The whole game ships in assets/www and is served from a private https origin. */
public class MainActivity extends Activity {
    private static final String HOST = "game.mandirigma.local";
    private static long restarted = -60000;
    private WebView web;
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
        web.setBackgroundColor(0xFF000000);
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
                return !HOST.equals(Uri.parse(url).getHost());
            }
        });
        ads = new Ads(this, web);
        setContentView(web);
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

    // Newer Android classes stay in their own holders, so older phones never load them.
    private static final class Back {
        static void listen(final MainActivity a) {
            a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                @Override public void onBackInvoked() { a.back(); }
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
