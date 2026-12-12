package io.github.zihengma27.mak;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.util.Locale;

/** Serves only packaged files. No network permission or JavaScript bridge. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static String mime(String file) {
        if (file.endsWith(".js")) return "text/javascript";
        if (file.endsWith(".svg")) return "image/svg+xml";
        if (file.endsWith(".webmanifest")) return "application/manifest+json";
        String ext = file.substring(file.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
        return MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
    }

    private WebResourceResponse packaged(Uri url) {
        String path = url.getPath();
        if (local(url) && path != null && !path.contains("..") && !path.contains("\\")) {
            String file = (path.isEmpty() || path.equals("/")) ? "index.html" : path.substring(1);
            String type = mime(file);
            if (type != null) {
                try {
                    InputStream data = getAssets().open("www/" + file);
                    return new WebResourceResponse(type, type.startsWith("image/") ? null : "UTF-8", data);
                } catch (IOException ignored) { /* Return a local 404 below. */ }
            }
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                new ByteArrayInputStream(new byte[0]));
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff0a101c);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() |
                        WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        root.addView(web);
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setBackgroundColor(0xff0a101c);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return packaged(req.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                if (local(uri)) return false;
                // Only explicit taps on external references leave the app.
                if (req.isForMainFrame() && req.hasGesture() && "https".equals(uri.getScheme())) {
                    try {
                        startActivity(Intent.createChooser(new Intent(Intent.ACTION_VIEW, uri), "打开外部资料"));
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this, "没有可打开此资料的应用", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        if (saved == null || web.restoreState(saved) == null) web.loadUrl("https://" + HOST + "/");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){const d=document.querySelector('dialog[open]');" +
                "if(!d)return false;const c=d.querySelector('.close');if(c)c.click();else d.close();return true;})()",
                handled -> {
                    if (!"true".equals(handled) && !isFinishing()) {
                        if (web.canGoBack()) web.goBack(); else finish();
                    }
                });
    }
    @Override public void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }
    @Override public void onPause() { web.onPause(); super.onPause(); }
    @Override public void onResume() { super.onResume(); web.onResume(); }
    @Override public void onDestroy() { web.destroy(); super.onDestroy(); }
}
