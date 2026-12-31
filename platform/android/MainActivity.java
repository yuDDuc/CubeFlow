package app.cubeflow.timer;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;

public final class MainActivity extends Activity {
    private static final String BASE="https://appassets.androidplatform.net/";
    private static final int SAVE=40;
    private static final int PICK=41;
    private ValueCallback<Uri[]> picker;
    private WebView web;
    private final Files files=new Files();
    private final FrameLayout.LayoutParams fill=new FrameLayout.LayoutParams(-1,-1);
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame=new FrameLayout(this);
        web=new WebView(this);
        frame.setBackgroundColor(Color.rgb(103,71,237));
        frame.addView(web,fill);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v,i)->{
                android.graphics.Insets bar=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(bar.left,bar.top,bar.right,bar.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                return !r.getUrl().toString().equals(BASE+"index.html");
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req){
                String url=req.getUrl().toString();
                if(url.equals(BASE+"index.html")||url.equals(BASE+"puzzles.js")){
                    String name=url.substring(BASE.length());
                    try{
                        return new WebResourceResponse(name.endsWith(".js")?"application/javascript":"text/html","UTF-8",getAssets().open(name));
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> result,FileChooserParams params){
                if(picker!=null)return false;
                boolean images=false;
                for(String type:params.getAcceptTypes())if(type.contains("image/"))images=true;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(images?"image/*":"*/*");
                picker=result;
                try{startActivityForResult(pick,PICK);}
                catch(ActivityNotFoundException e){picker=null;result.onReceiveValue(null);}
                return true;
            }
        });
        web.addJavascriptInterface(files,"CubeFiles");
        web.loadUrl(BASE+"index.html");
    }
    private void notifyUser(String text){
        runOnUiThread(()->Toast.makeText(MainActivity.this,text,Toast.LENGTH_SHORT).show());
    }
    // Transfer one export at a time. Only the system document picker chooses its destination.
    public final class Files {
        private File pending;
        private FileOutputStream stream;
        private String name,mime;
        @JavascriptInterface public synchronized boolean begin(String filename){
            if(pending!=null||filename==null||!filename.matches("CubeFlow-[A-Za-z0-9-]{1,70}\\.(png|webm|mp4|csv|json)"))return false;
            name=filename;
            mime=name.endsWith(".json")?"application/json":name.endsWith(".png")?"image/png":name.endsWith(".csv")?"text/csv":name.endsWith(".mp4")?"video/mp4":"video/webm";
            try{
                pending=File.createTempFile("cubeflow-",".tmp",getCacheDir());
                stream=new FileOutputStream(pending);
                return true;
            }catch(IOException e){cancel();return false;}
        }
        @JavascriptInterface public synchronized boolean append(String chunk){
            if(stream==null||chunk==null||chunk.length()>65536)return false;
            try{stream.write(Base64.decode(chunk,Base64.NO_WRAP));return true;}
            catch(Exception e){return false;}
        }
        @JavascriptInterface public synchronized void finish(){
            if(stream==null)return;
            try{stream.close();stream=null;}catch(IOException e){cancel();return;}
            final Intent create=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mime).putExtra(Intent.EXTRA_TITLE,name);
            runOnUiThread(()->{
                try{startActivityForResult(create,SAVE);}
                catch(ActivityNotFoundException e){cancel();notifyUser("Không tìm thấy ứng dụng lưu tệp.");}
            });
        }
        @JavascriptInterface public synchronized void cancel(){
            try{if(stream!=null)stream.close();}catch(IOException ignored){}
            if(pending!=null)pending.delete();
            pending=null;stream=null;
        }
        synchronized void save(Uri target){
            if(pending==null)return;
            try(FileInputStream input=new FileInputStream(pending);OutputStream output=getContentResolver().openOutputStream(target)){
                byte[] buf=new byte[65536];
                int count;
                while((count=input.read(buf))!=-1)output.write(buf,0,count);
                output.flush();notifyUser("Đã lưu "+name);
            }catch(Exception e){notifyUser("Không lưu được tệp.");}
            finally{cancel();}
        }
    }
    @Override public void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==PICK&&picker!=null){
            Uri selected=data==null?null:data.getData();
            picker.onReceiveValue(result==RESULT_OK&&selected!=null&&"content".equals(selected.getScheme())?new Uri[]{selected}:null);
            picker=null;
        }
        if(request==SAVE){
            final Uri target=data==null?null:data.getData();
            if(result==RESULT_OK&&target!=null&&"content".equals(target.getScheme()))new Thread(()->files.save(target)).start();
            else files.cancel();
        }
    }
    @Override public void onPause(){web.onPause();super.onPause();}
    @Override public void onResume(){super.onResume();web.onResume();}
    @Override public void onDestroy(){web.removeJavascriptInterface("CubeFiles");web.destroy();files.cancel();super.onDestroy();}
}
