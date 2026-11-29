package com.lensmake.eyewearstudio.preview;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.webkit.*;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.util.HashMap;

/** Offline SDK-only preview shell. The web application remains the shared source. */
public final class MainActivity extends Activity {
    private WebView web;
    private FrameLayout container;
    private ValueCallback<Uri[]> fileCallback;
    private static final String ORIGIN = "https://localhost";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        container = new FrameLayout(this);
        container.setBackgroundColor(Color.rgb(3,53,64));
        container.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
          @Override public android.view.WindowInsets onApplyWindowInsets(View v,android.view.WindowInsets insets) {
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            // The native container owns system insets; do not apply them again inside WebView.
            return insets.consumeSystemWindowInsets();
          }
        });
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(3,53,64));
        container.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(container);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
                return localAsset(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) {
                return external(request.getUrl());
            }
        });
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                return localAsset(request.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params) {
                if(fileCallback!=null)fileCallback.onReceiveValue(null);
                fileCallback=callback;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);pick.setType("*/*");
                pick.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp","application/pdf"});
                try { startActivityForResult(pick,41); }
                catch(android.content.ActivityNotFoundException error){fileCallback.onReceiveValue(null);fileCallback=null;Toast.makeText(MainActivity.this,"No file picker is available.",Toast.LENGTH_SHORT).show();}
                return true;
            }
            @Override public boolean onCreateWindow(WebView view,boolean dialog,boolean gesture,android.os.Message result) {
                if(!gesture)return false;
                WebView popup=new WebView(MainActivity.this);
                popup.setWebViewClient(new WebViewClient(){
                    @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){external(r.getUrl());v.destroy();return true;}
                });
                ((WebView.WebViewTransport)result.obj).setWebView(popup);result.sendToTarget();return true;
            }
            @Override public boolean onConsoleMessage(ConsoleMessage message){return true;}
        });
        // Only the bundled origin receives this native bridge; remote navigation opens externally.
        web.addJavascriptInterface(new Object(){
            @JavascriptInterface public void setTheme(final String theme){runOnUiThread(new Runnable(){public void run(){
                int color="dark".equals(theme)?Color.BLACK:Color.rgb(3,53,64);
                container.setBackgroundColor(Color.rgb(3,53,64));web.setBackgroundColor(color);
                getWindow().setStatusBarColor(Color.rgb(3,53,64));getWindow().setNavigationBarColor(color);
            }});}
            @JavascriptInterface public void printReceipt(){runOnUiThread(new Runnable(){public void run(){
                PrintManager manager=(PrintManager)getSystemService(PRINT_SERVICE);
                manager.print("Lensmake receipt",web.createPrintDocumentAdapter("Lensmake receipt"),null);
            }});}
        },"LensmakePreview");
        // Refresh public caches on launch without clearing customer data or attachments.
        try {
            java.io.BufferedReader reader=new java.io.BufferedReader(new java.io.InputStreamReader(getAssets().open("bootstrap.html"),"UTF-8"));
            StringBuilder html=new StringBuilder();String line;
            while((line=reader.readLine())!=null)html.append(line).append('\n');
            reader.close();
            web.loadDataWithBaseURL(ORIGIN+"/",html.toString(),"text/html","UTF-8",null);
        } catch(java.io.IOException error) { web.loadUrl(ORIGIN+"/index.html?build=70100"); }
    }

    private boolean external(Uri uri) {
        if("https".equals(uri.getScheme())&&"localhost".equals(uri.getHost()))return false;
        if("https".equals(uri.getScheme())||"mailto".equals(uri.getScheme())||"tel".equals(uri.getScheme())) {
            try { startActivity(new Intent(Intent.ACTION_VIEW,uri)); }
            catch(android.content.ActivityNotFoundException error){Toast.makeText(this,"No application can open this link.",Toast.LENGTH_SHORT).show();}
        }
        return true;
    }

    private WebResourceResponse localAsset(Uri uri) {
        if(!"https".equals(uri.getScheme())||!"localhost".equals(uri.getHost()))return null;
        String path=uri.getPath();
        if(path==null||path.equals("/"))path="/index.html";
        String mime="application/octet-stream";
        if(path.endsWith(".html"))mime="text/html";
        else if(path.endsWith(".js"))mime="application/javascript";
        else if(path.endsWith(".css"))mime="text/css";
        else if(path.endsWith(".json"))mime="application/json";
        else if(path.endsWith(".svg"))mime="image/svg+xml";
        else if(path.endsWith(".png"))mime="image/png";
        else if(path.endsWith(".webp"))mime="image/webp";
        else if(path.endsWith(".jpg")||path.endsWith(".jpeg"))mime="image/jpeg";
        try {
            if(path.contains(".."))throw new java.io.IOException();
            HashMap<String,String> headers=new HashMap<>();
            headers.put("Cache-Control","no-cache");
            return new WebResourceResponse(mime,"UTF-8",200,"OK",headers,getAssets().open("public"+path));
        } catch(java.io.IOException error) {
            return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if(request==41&&fileCallback!=null){fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));fileCallback=null;}
    }
    @Override protected void onSaveInstanceState(Bundle state){super.onSaveInstanceState(state);web.saveState(state);}
    @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onDestroy(){if(fileCallback!=null)fileCallback.onReceiveValue(null);web.destroy();super.onDestroy();}
}
