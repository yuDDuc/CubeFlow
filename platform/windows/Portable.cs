using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;

[assembly: AssemblyTitle("CubeFlow")]
[assembly: AssemblyProduct("CubeFlow")]
[assembly: AssemblyVersion("1.2.0.0")]
// Cache the content-addressed build separately from the permanent WebView profile.
internal static class Portable {
    [STAThread]
    static int Main(string[] args) {
        bool smoke=args.Length==1 && args[0]=="--smoke";
        try {
            using(Stream payload=Assembly.GetExecutingAssembly().GetManifestResourceStream("CubeFlow.zip"))
            using(SHA256 hash=SHA256.Create()) {
                string build=BitConverter.ToString(hash.ComputeHash(payload)).Replace("-","").Substring(0,24);
                string parent=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CubeFlow","Versions");
                Directory.CreateDirectory(parent);
                string root=Path.Combine(parent,build);
                if(!Directory.Exists(root)){
                    string temp=Path.Combine(parent,Guid.NewGuid().ToString("N"));
                    payload.Position=0;
                    using(var archive=new ZipArchive(payload,ZipArchiveMode.Read))archive.ExtractToDirectory(temp);
                    try{Directory.Move(temp,root);}
                    catch(IOException){if(!Directory.Exists(root))throw;}
                }
                var app=new ProcessStartInfo(Path.Combine(root,"CubeFlow.exe"),smoke?"--smoke":""){
                    WorkingDirectory=root, UseShellExecute=false
                };
                using(var process=Process.Start(app)){
                    if(!smoke)return 0;
                    return process.WaitForExit(30000)?process.ExitCode:2;
                }
            }
        }catch(Exception ex){
            if(!smoke)MessageBox.Show(ex.Message,"CubeFlow",MessageBoxButtons.OK,MessageBoxIcon.Error);
            return 1;
        }
    }
}
