using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("寻韵")]
[assembly: AssemblyProduct("寻韵 · 押韵助手")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Desktop {
    static readonly Assembly App = Assembly.GetExecutingAssembly();
    static readonly string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"XunYun");
    static readonly string Session = Path.Combine(Root, Guid.NewGuid().ToString("N"));
    static readonly string LoaderFolder = Path.Combine(Root, "WebView2-1.0.2903.40-x64");
    static readonly string[] Files = {"index.html","app.js","pinyin.js","landscape.png","corpus.js"};
    static bool testing;
    static void PrepareLoader() {
        Directory.CreateDirectory(LoaderFolder);
        const string name="WebView2Loader.dll";
        string path=Path.Combine(LoaderFolder,name);
        var embedded=Resource(name);
        if(!File.Exists(path)) {
            string staging=Path.Combine(Session,name);
            File.WriteAllBytes(staging,embedded);
            try { File.Move(staging,path); }
            catch(IOException) { if(!File.Exists(path))throw; }
        }
        if(!System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(path),embedded))
            throw new InvalidDataException("WebView2Loader.dll 文件校验失败");
    }
    static byte[] Resource(string name) {
        using(var stream = App.GetManifestResourceStream(name))
        using(var bytes = new MemoryStream()) {
            stream.CopyTo(bytes);
            return bytes.ToArray();
        }
    }
    [STAThread]
    static void Main(string[] args) {
        testing = args.Length == 1 && args[0] == "--self-test";
        AppDomain.CurrentDomain.AssemblyResolve += (s,e) => {
            string name = new AssemblyName(e.Name).Name;
            return name == "Microsoft.Web.WebView2.Core" || name == "Microsoft.Web.WebView2.WinForms"
                ? Assembly.Load(Resource(name+".dll")) : null;
        };
        try {
            Directory.CreateDirectory(Session);
            PrepareLoader();
            foreach(var file in Files)
                File.WriteAllBytes(Path.Combine(Session,file),Resource(file));
            Application.EnableVisualStyles();
            Run();
        } catch(Exception ex) { Fail(ex); }
        finally {
            try {
                foreach(var name in Files) File.Delete(Path.Combine(Session,name));
                File.Delete(Path.Combine(Session,"WebView2Loader.dll"));
                if(Directory.Exists(Session)) Directory.Delete(Session);
            } catch(IOException) {} catch(UnauthorizedAccessException) {}
        }
    }
    static void Fail(Exception ex) {
        Environment.ExitCode=1;
        if(testing) Console.Error.WriteLine(ex);
        else MessageBox.Show("无法启动寻韵。请检查系统的 WebView2 运行时。\n"+ex.Message,"寻韵");
    }
    static void Run() {
        CoreWebView2Environment.SetLoaderDllFolderPath(LoaderFolder);
        using(var form = new Form()) {
            form.Text="寻韵 · 押韵助手";
            form.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            form.StartPosition=FormStartPosition.CenterScreen;
            form.BackColor=Color.FromArgb(250,248,241);
            var area=Screen.PrimaryScreen.WorkingArea;
            form.Size=new Size(Math.Min(area.Width,1180),Math.Min(area.Height,850));
            form.MinimumSize=new Size(400,460);
            var view=new WebView2 { Dock=DockStyle.Fill, DefaultBackgroundColor=form.BackColor };
            form.Controls.Add(view);
            if(testing){form.Opacity=0;form.ShowInTaskbar=false;Environment.ExitCode=2;}
            form.Shown+=async (s,e)=>{
                try {
                    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Root,"Profile"));
                    await view.EnsureCoreWebView2Async(env);
                    var core=view.CoreWebView2;
                    core.Settings.AreDevToolsEnabled=false;
                    core.Settings.AreDefaultContextMenusEnabled=false;
                    core.Settings.IsStatusBarEnabled=false;
                    core.Settings.IsZoomControlEnabled=true;
                    core.Settings.IsBuiltInErrorPageEnabled=false;
                    core.SetVirtualHostNameToFolderMapping("xunyun.invalid",Session,CoreWebView2HostResourceAccessKind.Deny);
                    const string url="https://xunyun.invalid/index.html";
                    core.NavigationStarting+=(o,a)=>a.Cancel=a.Uri!=url;
                    core.NewWindowRequested+=(o,a)=>a.Handled=true;
                    core.NavigationCompleted+=async (o,a)=>{
                        try {
                            if(!a.IsSuccess) throw new Exception(a.WebErrorStatus.ToString());
                            view.Focus();
                            await core.ExecuteScriptAsync("document.querySelector('#word').focus()");
                            if(!testing)return;
                            string result=await core.ExecuteScriptAsync(@"(()=>{
                              if(box.value || !document.querySelector('#art').naturalWidth)return false;
                              box.value='家';search();
                              const line=document.querySelector('article .line').textContent;
                              if(line!=='粗缯大布裹生涯，腹有诗书气自华。')return false;
                              let copied='';
                              Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>copied=t}});
                              document.querySelector('article button').click();
                              document.querySelector('nav button:last-child').click();
                              return copied===line && document.querySelector('article span').textContent==='成语';
                            })()");
                            if(result!="true")throw new Exception("Self-test: "+result);
                            Environment.ExitCode=0;
                        } catch(Exception ex){Fail(ex);}
                        form.Close();
                    };
                    core.Navigate(url);
                } catch(Exception ex) { Fail(ex);form.Close(); }
            };
            Application.Run(form);
        }
    }
}
