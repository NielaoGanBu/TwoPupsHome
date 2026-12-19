using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace TwoPups {
    internal sealed class House : Form {
        internal const string Address="https://home.pup.invalid/room";
        const string Headers="Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\n"+
            "Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; media-src blob: data:; connect-src blob: data:; worker-src blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\r\n";
        readonly Shelf shelf;
        readonly WebView2 web;
        CoreWebView2Environment env;
        CoreWebView2 core;
        string initId;
        bool closing,minimized,wasLarge,lastFront;
        internal Action<Moment> MessageFromGame;
        internal Action<bool> FocusedGame;
        internal Action<string> Failed;
        internal Action SessionEnd;
        internal bool Ready;
        internal int AssetHits,BlockedRequests;
        internal bool Muted{get{try{return core==null||core.IsMuted;}catch{return true;}}}
        internal bool Front{get{return lastFront;}}
        internal string Runtime=""; 
        internal bool Showing { get{return Visible&&WindowState!=FormWindowState.Minimized&&!Native.IsIconic(Handle);} }
        internal House(Shelf s,Icon icon){
            shelf=s;
            Text="两只的家";Icon=icon;AutoScaleMode=AutoScaleMode.None;
            StartPosition=FormStartPosition.Manual;
            BackColor=Color.FromArgb(255,247,227);
            FormBorderStyle=FormBorderStyle.Sizable;
            SetBoundsFor(Screen.PrimaryScreen);
            web=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor,AllowExternalDrop=false};
            Controls.Add(web);
        }
        void SetBoundsFor(Screen sc){
            var work=sc.WorkingArea;double scale=Native.Dpi(sc);
            int w=Math.Max(480,Math.Min((int)Math.Round(1240*scale),(int)(work.Width*.89)));
            int h=Math.Max(320,Math.Min((int)Math.Round(810*scale),(int)(work.Height*.89)));
            MinimumSize=new Size(Math.Min(w,(int)(640*scale)),Math.Min(h,(int)(428*scale)));
            Bounds=new Rectangle(work.Left+(work.Width-w)/2,work.Top+(work.Height-h)/2,w,h);
        }
        internal async void LoadHouse(){
            try{
                // Both handles are initially hidden. No splash or taskbar
                // placeholder is activated while the scene is constructed.
                IntPtr hostHandle=Handle;
                IntPtr controlHandle=web.Handle;
                env=await CoreWebView2Environment.CreateAsync(null,shelf.Profile,null);
                if(closing)return;
                await web.EnsureCoreWebView2Async(env);
                if(closing)return;
                Runtime=env.BrowserVersionString;
                core=web.CoreWebView2;
                var cfg=core.Settings;
                cfg.AreDevToolsEnabled=false;cfg.AreDefaultContextMenusEnabled=false;
                cfg.AreBrowserAcceleratorKeysEnabled=false;cfg.IsStatusBarEnabled=false;
                cfg.IsPasswordAutosaveEnabled=false;cfg.IsGeneralAutofillEnabled=false;
                cfg.AreHostObjectsAllowed=false;cfg.IsWebMessageEnabled=true;
                cfg.IsZoomControlEnabled=false;cfg.IsPinchZoomEnabled=false;
                cfg.IsSwipeNavigationEnabled=false;
                cfg.IsBuiltInErrorPageEnabled=false;cfg.AreDefaultScriptDialogsEnabled=false;
                core.IsMuted=true;
                core.NewWindowRequested+=(o,e)=>e.Handled=true;
                core.PermissionRequested+=(o,e)=>e.State=CoreWebView2PermissionState.Deny;
                core.NavigationStarting+=(o,e)=>{if(e.Uri!=Address)e.Cancel=true;};
                core.FrameNavigationStarting+=(o,e)=>e.Cancel=true;
                core.DownloadStarting+=Export;
                core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All,CoreWebView2WebResourceRequestSourceKinds.All);
                core.WebResourceRequested+=Resource;
                core.WebMessageReceived+=Receive;
                core.NavigationCompleted+=(o,e)=>{
                    if(!closing&&!e.IsSuccess&&e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)
                        Problem("内置游戏加载失败 · "+e.WebErrorStatus.ToString());
                };
                core.ProcessFailed+=(o,e)=>{
                    if(!closing&&(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||
                        e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited))
                        Problem("游戏画面进程已停止，已写入的进度仍保留。");
                };
                await NavigateHome();
            }catch(WebView2RuntimeNotFoundException){
                Problem("没有找到 Microsoft Edge WebView2 运行时。请先安装微软官方 Evergreen Runtime x64。");
            }catch(Exception ex){if(!closing)Problem(ex.Message);}
        }
        internal async Task NavigateHome(){
            Ready=false;
            if(core==null)return;
            if(!String.IsNullOrEmpty(initId))core.RemoveScriptToExecuteOnDocumentCreated(initId);
            string code="if(location.href==='"+Address+"')window.__pupsBoot='"+shelf.Boot()+"';";
            initId=await core.AddScriptToExecuteOnDocumentCreatedAsync(code);
            if(!closing)core.Navigate(Address);
        }
        void Resource(object sender,CoreWebView2WebResourceRequestedEventArgs e){
            string url=e.Request.Uri;
            if(url==Address&&e.ResourceContext==CoreWebView2WebResourceContext.Document&&e.Request.Method=="GET"){
                // WebView2 keeps the managed stream alive until it consumes it.
                // There is no file URL, localhost socket, temporary HTML or server.
                var bytes=typeof(House).Assembly.GetManifestResourceStream("home.html");
                e.Response=env.CreateWebResourceResponse(bytes,200,"OK",Headers);
                AssetHits++;
            }else if(url.StartsWith("blob:https://home.pup.invalid/",StringComparison.Ordinal)||url.StartsWith("data:",StringComparison.Ordinal)){
                return;
            }else{
                bool favicon=url=="https://home.pup.invalid/favicon.ico";
                e.Response=env.CreateWebResourceResponse(null,favicon?204:403,favicon?"No Content":"Forbidden","Cache-Control: no-store");
                if(!favicon)BlockedRequests++;
            }
        }
        void Receive(object sender,CoreWebView2WebMessageReceivedEventArgs e){
            if(closing||e.Source!=Address)return;
            try{
                var m=shelf.Json.Deserialize<Moment>(e.WebMessageAsJson);
                if(m==null||m.nonce!=shelf.Seed)return;
                if(m.type=="failure"){Problem(m.label);return;}
                if(m.type=="ready")Ready=true;
                if(Ready&&MessageFromGame!=null)MessageFromGame(m);
            }catch(Exception ex){
                shelf.Log("收到的游戏进度无法处理。"+ex.Message);Send("error");
            }
        }
        void Export(object sender,CoreWebView2DownloadStartingEventArgs e){
            string uri=e.DownloadOperation.Uri;
            bool shot=uri.StartsWith("data:image/jpeg;base64,",StringComparison.Ordinal);
            bool game=uri.StartsWith("blob:https://home.pup.invalid/",StringComparison.Ordinal);
            if(!Showing||!Ready||core.Source!=Address||(!shot&&!game)){
                e.Handled=true;e.Cancel=true;return;
            }
            string ext=shot?"jpg":"json";
            var wait=e.GetDeferral();e.Handled=true;
            BeginInvoke(new Action(()=>{
                try{
                    using(var save=new SaveFileDialog()){
                        save.Title=shot?"保存生活照片":"导出搬家文件";
                        save.FileName="两只的家-"+(shot?"生活照片-":"搬家-")+DateTime.Now.ToString("yyyyMMdd-HHmmss")+"."+ext;
                        save.Filter=shot?"生活照片 (*.jpg)|*.jpg":"搬家文件 (*.json)|*.json";
                        save.DefaultExt=ext;save.OverwritePrompt=true;save.AddExtension=true;save.RestoreDirectory=true;
                        if(save.ShowDialog(this)==DialogResult.OK&&String.Equals(Path.GetExtension(save.FileName),"."+ext,StringComparison.OrdinalIgnoreCase))
                            e.ResultFilePath=save.FileName;
                        else e.Cancel=true;
                    }
                }catch(Exception ex){e.Cancel=true;shelf.Log("导出失败。"+ex.Message);}
                finally{wait.Complete();}
            }));
        }
        internal void Sound(bool enabled){
            try{if(core!=null&&core.IsMuted==enabled)core.IsMuted=!enabled;}catch{}
        }
        internal void Send(string value){
            if(!Ready||closing||core==null)return;
            try{core.PostWebMessageAsString(value);}catch(Exception ex){shelf.Log("游戏通信已中断。"+ex.Message);}
        }
        internal void Sync(){
            Sound(lastFront);Send(lastFront?"front":"back");
        }
        void SetFront(bool active){
            if(closing||lastFront==active)return;
            lastFront=active;Sync();
            if(FocusedGame!=null)FocusedGame(active);
        }
        protected override void OnActivated(EventArgs e){
            base.OnActivated(e);SetFront(true);
            if(web!=null&&web.CanFocus)web.Focus();
        }
        protected override void OnDeactivate(EventArgs e){SetFront(false);base.OnDeactivate(e);}
        protected override void WndProc(ref Message m){
            // WM_CLOSE sent directly to a Form can be labelled TaskManagerClosing
            // instead of UserClosing. Keep the controller and its session alive in
            // both cases. Normal Windows end-session messages still use WinForms.
            // Turn the regular minimize command into a tray hide directly.
            // Hiding a window that is already iconic can leave its controller
            // invisible even after WindowState reports Normal on the next Show.
            if(!closing&&(m.Msg==0x10||(m.Msg==0x112&&(m.WParam.ToInt64()&0xfff0)==0xf020))){
                Retreat();m.Result=IntPtr.Zero;return;
            }
            base.WndProc(ref m);
        }
        protected override void OnResize(EventArgs e){
            base.OnResize(e);
            if(closing||!Visible)return;
            if(WindowState==FormWindowState.Minimized){
                SetFront(false);
                if(!minimized){
                    minimized=true;
                    BeginInvoke(new Action(()=>{minimized=false;if(!closing&&WindowState==FormWindowState.Minimized)Retreat();}));
                }
            }else wasLarge=WindowState==FormWindowState.Maximized;
        }
        protected override void OnFormClosing(FormClosingEventArgs e){
            if(!closing&&(e.CloseReason==CloseReason.UserClosing||e.CloseReason==CloseReason.None)){
                e.Cancel=true;Retreat();return;
            }
            if(!closing&&SessionEnd!=null)SessionEnd();
            base.OnFormClosing(e);
        }
        internal void Retreat(){SetFront(false);if(Visible)Hide();}
        internal void Open(){
            if(closing||IsDisposed)return;
            bool restoreLarge=wasLarge;
            bool wasIconic=WindowState==FormWindowState.Minimized||Native.IsIconic(Handle);
            if(!Visible)Show();
            if(wasIconic||Native.IsIconic(Handle)){
                Native.ShowWindow(Handle,9); // SW_RESTORE also covers external minimization.
                WindowState=restoreLarge?FormWindowState.Maximized:FormWindowState.Normal;
            }
            if(!Screen.AllScreens.AnyArea(Bounds))SetBoundsFor(Screen.PrimaryScreen);
            Activate();Native.SetForegroundWindow(Handle);BringToFront();
            if(web.CanFocus)web.Focus();
            if(Native.GetForegroundWindow()==Handle||ContainsFocus)SetFront(true);
            Sync();
        }
        void Problem(string why){
            Ready=false;if(Failed!=null&&!closing)Failed(why);
        }
        internal void Stop(){
            closing=true;Ready=false;
            if(!web.IsDisposed)web.Dispose();
            Close();Dispose();
        }
    }
    internal static class Screens {
        internal static bool AnyArea(this Screen[] screens,Rectangle box){
            foreach(var s in screens){
                var part=Rectangle.Intersect(s.WorkingArea,box);
                if(part.Width>=Math.Min(box.Width,180)&&part.Height>=Math.Min(box.Height,120))return true;
            }
            return false;
        }
    }
}
