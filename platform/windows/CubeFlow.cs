using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Reflection;

[assembly: AssemblyTitle("CubeFlow")]
[assembly: AssemblyProduct("CubeFlow")]
[assembly: AssemblyVersion("1.2.0.0")]
internal sealed class CubeFlow : Form {
    readonly WebView2 view = new WebView2();
    readonly bool smoke;
    const string StartPage = "https://cubeflow.local/index.html";
    readonly string profile;
    static int status = 1;
    [STAThread]
    static int Main(string[] args) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        using(var app = new CubeFlow(args.Length == 1 && args[0]=="--smoke")) Application.Run(app);
        return status;
    }
    CubeFlow(bool test) {
        smoke=test;
        profile = test ? Path.Combine(Path.GetTempPath(),"CubeFlow-test-"+Guid.NewGuid().ToString("N")) :
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CubeFlow","WebView");
        if(test){Opacity=0; ShowInTaskbar=false;}
        Text="CubeFlow";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize=new Size(365,490);
        var area=Screen.PrimaryScreen.WorkingArea;
        Size=new Size(Math.Min(1320,area.Width-32),Math.Min(940,area.Height-30));
        StartPosition=FormStartPosition.CenterScreen;
        view.Dock=DockStyle.Fill;
        Controls.Add(view);
        Shown+=Start;
    }
    void Failed(Exception e){
        status=1;
        if(smoke)Console.Error.WriteLine(e);
        else MessageBox.Show("Không mở được CubeFlow. Hãy kiểm tra WebView2 Runtime và giải nén đủ thư mục ứng dụng.\n\n"+e.Message,Text);
        Close();
    }
    async void Start(object sender,EventArgs a){
        try {
            string path=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"app");
            if(!File.Exists(Path.Combine(path,"index.html"))) throw new FileNotFoundException("app/index.html");
            var env=await CoreWebView2Environment.CreateAsync(null,profile);
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("cubeflow.local",path,CoreWebView2HostResourceAccessKind.DenyCors);
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsWebMessageEnabled=false;
            core.NavigationStarting+=(s,e)=>{if(e.Uri!=StartPage)e.Cancel=true;};
            core.NewWindowRequested+=(s,e)=>{e.Handled=true;};
            core.PermissionRequested+=(s,e)=>{e.State=CoreWebView2PermissionState.Deny;};
            core.NavigationCompleted+=async (s,e)=>{
                try {
                    if(!e.IsSuccess)throw new Exception(e.WebErrorStatus.ToString());
                    if(smoke){
                        string ok=await core.ExecuteScriptAsync("!!(document.querySelector('#digits')&&document.querySelector('.moves button')&&document.querySelector('canvas'))");
                        if(ok!="true")throw new Exception("WebView smoke test failed");
                        status=0; Close();
                    } else {status=0;view.Focus();}
                }catch(Exception ex){Failed(ex);}
            };
            core.Navigate(StartPage);
        }catch(Exception ex){Failed(ex);}
    }
}
