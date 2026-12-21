package com.sohozkitabuliman.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;

/** Single-screen offline reader: the book and its interface live in assets/. */
public class MainActivity extends Activity {
    private static final String TAG = "SohozKitabulIman";
    private static final String HOME = "file:///android_asset/index.html";
    private static final int LIGHT_NAV = 0x10; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR, API 26
    private static final int LAYOUT_FLAGS = View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;

    private WebView web;
    private LinearLayout root;
    private View top;
    private View bottom;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        top = new View(this);
        bottom = new View(this);
        web = new WebView(this);
        root.addView(top, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0));
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(bottom, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0));
        setContentView(root);

        // Draw edge to edge on every version (mandatory from Android 15) and pad by hand.
        Window w = getWindow();
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Build.VERSION.SDK_INT >= 26 ? Color.TRANSPARENT : Color.BLACK);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                setHeight(top, in.getSystemWindowInsetTop());
                setHeight(bottom, in.getSystemWindowInsetBottom());
                root.setPadding(in.getSystemWindowInsetLeft(), 0, in.getSystemWindowInsetRight(), 0);
                return in.consumeSystemWindowInsets();
            }
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            // The book has no external links; nothing may leave the bundled page.
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return true;
            }

            // Called by Android 7.0 and later.
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
        });
        Bridge bridge = new Bridge();
        applyTheme(bridge.savedTheme());
        web.addJavascriptInterface(bridge, "Android");
        web.loadUrl(HOME);
        registerPredictiveBack();
    }

    private static void setHeight(View v, int h) {
        ViewGroup.LayoutParams p = v.getLayoutParams();
        if (p.height != h) {
            p.height = h;
            v.setLayoutParams(p);
        }
    }

    private void applyTheme(String theme) {
        boolean dark = "dark".equals(theme);
        int page = dark ? 0xFF101614 : "sepia".equals(theme) ? 0xFFF5ECD9 : 0xFFF6F8F6;
        root.setBackgroundColor(page);
        web.setBackgroundColor(page);
        bottom.setBackgroundColor(page);
        top.setBackgroundColor(dark ? 0xFF0C2A23 : 0xFF0B4A3D);
        getWindow().getDecorView().setSystemUiVisibility(
                LAYOUT_FLAGS | (!dark && Build.VERSION.SDK_INT >= 26 ? LIGHT_NAV : 0));
    }

    private void goBack() {
        web.evaluateJavascript("window.appBack?appBack():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) finish();
            }
        });
    }

    /** Android 12 and earlier, and any version where predictive back is not active. */
    @Override
    public void onBackPressed() {
        goBack();
    }

    /**
     * Apps targeting API 36 no longer receive onBackPressed() on Android 16, so the
     * OnBackInvokedCallback (public API since 33) is registered too. Reflection keeps
     * this class loadable on Android 7 to 12, where the interface does not exist.
     */
    private void registerPredictiveBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        try {
            Class<?> cb = Class.forName("android.window.OnBackInvokedCallback");
            Object proxy = Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[]{cb}, new InvocationHandler() {
                @Override
                public Object invoke(Object self, Method m, Object[] args) {
                    String n = m.getName();
                    if ("onBackInvoked".equals(n)) goBack();
                    else if ("hashCode".equals(n)) return System.identityHashCode(self);
                    else if ("equals".equals(n)) return self == args[0];
                    else if ("toString".equals(n)) return "ReaderBackCallback";
                    return null;
                }
            });
            Object dispatcher = Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this);
            Class.forName("android.window.OnBackInvokedDispatcher")
                    .getMethod("registerOnBackInvokedCallback", int.class, cb)
                    .invoke(dispatcher, 0 /* PRIORITY_DEFAULT */, proxy);
        } catch (Exception e) {
            Log.w(TAG, "Back callback not registered", e);
        }
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.appPause&&appPause()", null);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }

    /** The only methods the bundled page can call. */
    private final class Bridge {
        private final SharedPreferences prefs = getSharedPreferences("reader", MODE_PRIVATE);

        String savedTheme() {
            String set = prefs.getString("set", "");
            return set.contains("\"dark\"") ? "dark" : set.contains("\"sepia\"") ? "sepia" : "light";
        }

        @JavascriptInterface
        public String get(String key) {
            return prefs.getString(key, "");
        }

        @JavascriptInterface
        public void put(String key, String value) {
            prefs.edit().putString(key, value).apply();
        }

        @JavascriptInterface
        public void theme(final String name) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    applyTheme(name);
                }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ClipboardManager c = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    c.setPrimaryClip(ClipData.newPlainText("kitab", text));
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, null));
                }
            });
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (PackageManager.NameNotFoundException e) {
                return "";
            }
        }
    }
}
