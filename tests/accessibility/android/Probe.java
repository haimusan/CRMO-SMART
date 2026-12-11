package il.crmo.readercheck;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.util.Log;
import android.webkit.WebView;
import android.webkit.WebViewClient;
public class Probe extends Activity {
    private WebView web;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (web != null) return;
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        web.requestFocus();
        web.loadUrl("https://www.crmo.co.il/exhibitions/");
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (!"https://www.crmo.co.il/exhibitions/".equals(web.getUrl())) return;
        String action = intent.getStringExtra("probe");
        String selector = "thumb".equals(action) ? "dialog[open] .crmo3045-thumb" : "button[aria-label=HP]";
        String expression = "(()=>{let e=document.querySelector('" + selector + "');if(!e)return false;e.scrollIntoView({block:'center'});e.focus();return e===document.activeElement})()";
        if ("open".equals(action)) {
            expression = "(()=>{if(document.querySelector('dialog[open]'))return true;let b=document.querySelector('button[aria-label=HP]');if(!b)return false;b.click();return !!document.querySelector('dialog[open]')})()";
        }
        web.requestFocus();
        web.evaluateJavascript(expression, result -> Log.i("CRMOFocusCheck", selector+" "+result));
    }
}
