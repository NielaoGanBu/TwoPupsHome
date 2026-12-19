using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Security.Principal;
using System.Windows.Forms;
using System.Drawing;
using System.Threading;
using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Timer=System.Windows.Forms.Timer;

[assembly:AssemblyTitle("两只的家")]
[assembly:AssemblyProduct("两只的家 · 桌面陪伴版")]
[assembly:AssemblyDescription("小白和小金毛的家")]
[assembly:AssemblyVersion("1.0.0.0")]
[assembly:AssemblyFileVersion("1.2.0.0")]
[assembly:AssemblyInformationalVersion("1.2.0")]
namespace TwoPups {
    internal static class Program {
        static Assembly Resolve(object sender,ResolveEventArgs e){
            var id=new AssemblyName(e.Name).Name;
            if(id!="Microsoft.Web.WebView2.Core"&&id!="Microsoft.Web.WebView2.WinForms")return null;
            return Assembly.Load(Shelf.Asset(id+".dll"));
        }
        [STAThread]
        static void Main(string[] args){
            AppDomain.CurrentDomain.AssemblyResolve+=Resolve;
            Guid profile;
            string test=args.Length==2&&args[0]=="--test-profile"&&Guid.TryParseExact(args[1],"N",out profile)?
                profile.ToString("N"):null;
            Shelf shelf=new Shelf(test);
            try{
                string key=@"Local\TwoPups.Home."+WindowsIdentity.GetCurrent().User.Value+"."+shelf.Token;
                bool first;
                using(var signal=new EventWaitHandle(false,EventResetMode.AutoReset,key+".open"))
                using(var single=new Mutex(true,key+".instance",out first)){
                    if(!first){
                        try{
                            int pid;
                            if(int.TryParse(File.ReadAllText(shelf.FileAt("instance.pid")),out pid)&&pid>0)
                                Native.AllowSetForegroundWindow(pid);
                        }catch{}
                        signal.Set();return;
                    }
                    try{
                        shelf.Start();
                        Native.SetCurrentProcessExplicitAppUserModelID("TwoPups.Home.Companion");
                        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
                        Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException);
                        Application.ThreadException+=(o,e)=>shelf.Log(e.Exception.ToString());
                        Run(shelf,signal);
                    }finally{single.ReleaseMutex();}
                }
            }catch(Exception e){
                shelf.Log(e.ToString());
                if(!shelf.Testing)MessageBox.Show("暂时无法启动两只的家。\n\n"+e.Message+"\n\n已保留本机存档。","两只的家",MessageBoxButtons.OK,MessageBoxIcon.Warning);
            }
        }
        [MethodImpl(MethodImplOptions.NoInlining)]
        static void Run(Shelf shelf,EventWaitHandle signal){
            CoreWebView2Environment.SetLoaderDllFolderPath(shelf.Loader);
            using(var app=new Companion(shelf,signal))Application.Run(app);
        }
    }

    internal sealed class Companion:ApplicationContext {
        readonly EventWaitHandle signal;
        readonly Shelf shelf;
        Settings Opt{get{return shelf.Options;}}
        readonly Widget pet;
        House game;
        readonly NotifyIcon tray;
        readonly Icon logo;
        readonly ContextMenuStrip menu;
        readonly Timer heartbeat=new Timer{Interval=240};
        readonly Stopwatch clock=Stopwatch.StartNew();
        bool wantPet=true,exiting,ended,probing,loadFiles,needsSave;
        int pendingPause;
        string issue="",saveIssue="";
        long started,finishAt,lastDiag;
        ToolStripMenuItem status,toggle,pause,caption,quiet,tuck;
        readonly WidgetSizes sizes=new WidgetSizes();

        public Companion(Shelf data,EventWaitHandle notifier){
            shelf=data;signal=notifier;
            logo=new Icon(new MemoryStream(Shelf.Asset("pups.ico")),32,32);
            pet=new Widget(shelf);
            menu=BuildMenu();
            pet.Open=Open;pet.MenuRequested=ShowMenu;pet.Command=Act;
            tray=new NotifyIcon{Icon=logo,Text="两只的家 · 单击回家，右键菜单",ContextMenuStrip=menu,Visible=true};
            tray.MouseClick+=(o,e)=>{if(e.Button==MouseButtons.Left)Open();};
            pet.Appear(true);
            if(!Opt.taught)pet.Tip("单击回家 · 长按拖动 · 右键菜单",6700);
            heartbeat.Tick+=(o,e)=>Beat();heartbeat.Start();
            // Let the transparent window paint before loading the embedded GLB.
            pet.BeginInvoke(new Action(Launch));
        }
        void Launch(){
            if(ended)return;
            try{
                if(game!=null)game.Stop();
                issue="";started=clock.ElapsedMilliseconds;
                game=new House(shelf,logo);
                game.MessageFromGame=Receive;game.Failed=Fail;
                game.FocusedGame=active=>UpdateVisibility();
                game.SessionEnd=()=>{game.Send("finish");if(tray!=null)tray.Visible=false;};
                game.LoadHouse();
            }catch(Exception e){Fail(e.Message);}
        }
        void Fail(string why){
            if(ended)return;
            issue=String.IsNullOrWhiteSpace(why)?"无法载入内置游戏。":why;
            shelf.Log(issue);
            if(game!=null)game.Retreat();wantPet=true;
            pet.SetScene(new Moment{label="点我检查小屋",held=true});
            pet.Tip("载入遇到问题 · 单击查看",7000);UpdateVisibility();
        }
        void Open(){
            if(ended||exiting)return;
            if(issue.Length>0){
                if(shelf.Testing)return;
                if(MessageBox.Show("这次没能载入小屋，原有存档仍保留。\n\n"+issue+"\n\n请确认系统有 WebView2 x64 运行时和可用的 WebGL 2。","两只的家",MessageBoxButtons.RetryCancel,MessageBoxIcon.Warning)==DialogResult.Retry){
                    pet.SetScene(new Moment());Launch();
                }
                return;
            }
            if(game!=null){game.Open();UpdateVisibility();}
        }
        void UpdateVisibility(){
            if(ended)return;
            pet.Appear(wantPet&&(!Opt.tuck||game==null||!game.Front));
        }
        void Receive(Moment m){
            if(ended)return;
            switch(m.type){
                case "ready":
                    issue="";started=0;
                    try{shelf.Commit();}catch(Exception ex){StorageFailure(ex);}
                    game.Sync();
                    if(loadFiles){loadFiles=false;game.Send("files");}
                    if(pendingPause%2!=0)game.Send("pause");pendingPause=0;
                    if(!Opt.taught){Opt.taught=true;Persist();}
                    if(shelf.Recovered){shelf.Recovered=false;pet.Tip("已从上一份备份恢复进度",6300);}
                    if(exiting)game.Send("finish");
                    break;
                case "save":
                    try{shelf.Store(m.record);needsSave=false;saveIssue="";if(m.show)game.Send("saved");}
                    catch(Exception ex){StorageFailure(ex);}
                    break;
                case "scene":
                    if(m.act==null||m.label==null||m.label.Length>240||m.clock==null)return;
                    pet.SetScene(m);
                    var tooltip=Status(m)+"\n单击打开小屋 · 右键菜单";
                    if(tooltip.Length>63)tooltip=tooltip.Substring(0,63);
                    if(tray.Text!=tooltip)tray.Text=tooltip;
                    break;
                case "retreat":
                    if(!exiting && game.Front){wantPet=true;game.Retreat();UpdateVisibility();}
                    break;
                case "quit":
                    if(!exiting && game.Front)pet.BeginInvoke(new Action(()=>Act(Commands.Quit)));
                    break;
                case "switch":
                    if(!exiting)pet.BeginInvoke(new Action(()=>SwitchSlot(m)));
                    break;
                case "finished":
                    if(exiting)pet.BeginInvoke(new Action(Finish));
                    break;
            }
        }
        void StorageFailure(Exception ex){
            shelf.Log("写入存档失败。"+ex.Message);
            needsSave=true;saveIssue=ex.Message;
            game.Send("error");pet.Tip("保存失败 · 请导出备份",6600);
        }
        async void SwitchSlot(Moment m){
            if(ended)return;
            if(needsSave){game.Send("stay");return;}
            try{
                shelf.Change(m.slot,m.record);started=clock.ElapsedMilliseconds;
                game.Sound(false);await game.NavigateHome();
            }catch(Exception e){
                shelf.Log("切换存档失败。"+e.Message);
                if(game.Ready)game.Send("stay");else Fail(e.Message);
            }
        }
        void Persist(){
            try{shelf.OptionsChanged();}catch(Exception ex){shelf.Log(ex.Message);pet.Tip("偏好设置未能保存",4100);}
        }
        void Beat(){
            if(ended)return;
            if(signal.WaitOne(0))Open();
            long now=clock.ElapsedMilliseconds;
            if(exiting){
                if(now-finishAt>4000){
                    if(game!=null&&game.Ready&&!needsSave){needsSave=true;saveIssue="没有收到最后一帧的写入回执。";}
                    Finish();
                }
                return;
            }
            if(game!=null&&game.Ready){
                if(game.Front&&!game.Showing)game.Retreat();
                if(!game.Front)game.Send("pulse");
            }else if(issue==""&&started>0&&now-started>35000){
                Fail("载入超时，请检查本机的 WebView2 和显卡是否正常。");
            }
            if(shelf.Testing&&now-lastDiag>280){
                lastDiag=now;
                try{
                    var state=new{scene=pet.State,widget=pet.Handle.ToInt64(),main=game==null?0L:game.Handle.ToInt64(),
                        game=game!=null&&game.Showing,front=game!=null&&game.Front,
                        ready=game!=null&&game.Ready,muted=game==null||game.Muted,
                        visible=pet.Visible,frames=pet.Frames,dpi=Native.GetDpiForWindow(pet.Handle),tick=now,
                        issue=issue,saveIssue=saveIssue,slot=shelf.Slot,assets=game==null?0:game.AssetHits,
                        runtime=game==null?"":game.Runtime,blocked=game==null?0:game.BlockedRequests};
                    Shelf.Atomic(shelf.FileAt("status.json"),shelf.Json.Serialize(state),false);
                }catch(Exception e){shelf.Log(e.Message);}
            }
        }
        string Status(Moment m){
            if(m.day==0)return "两只的家 · "+m.label;
            return "第 "+m.day+" 天　"+m.clock+"　"+m.label+
                (m.paused?" · 已暂停":m.held?" · 正在翻看":m.speed==1?"":" · "+m.speed.ToString("0.#")+"×");
        }
        void ShowMenu(Point point){
            if(ended||exiting||menu.Visible)return;
            menu.Show(point);
        }
        ContextMenuStrip BuildMenu(){
            var c=new ContextMenuStrip{ShowImageMargin=false,ShowCheckMargin=true,Renderer=new HomeMenu(),
                Font=new Font("Microsoft YaHei UI",10f),AutoClose=true,DropShadowEnabled=true};
            Func<ToolStripItemCollection,string,int,ToolStripMenuItem> item=(list,label,id)=>{
                var b=new ToolStripMenuItem(label){Tag=id,Padding=new Padding(5,4,5,4)};
                b.Click+=(o,e)=>pet.BeginInvoke(new Action(()=>Act(id)));
                list.Add(b);return b;
            };
            status=new ToolStripMenuItem("两只的家"){Enabled=false,Padding=new Padding(5,7,5,7)};
            c.Items.Add(status);
            item(c.Items,"打开小屋",Commands.Open);
            pause=item(c.Items,"暂停作息",Commands.Pause);
            c.Items.Add(new ToolStripSeparator());
            toggle=item(c.Items,"隐藏挂件",Commands.Toggle);
            item(c.Items,"把小狗带回主屏",Commands.Home);
            sizes.Font=c.Font;
            sizes.Choose=n=>pet.BeginInvoke(new Action(()=>Act(Commands.Size+n)));
            c.Items.Add(sizes);
            c.KeyDown+=(o,e)=>{
                if(e.KeyCode>=Keys.D1&&e.KeyCode<=Keys.D4){
                    int n=(int)e.KeyCode-(int)Keys.D1;
                    e.Handled=e.SuppressKeyPress=true;
                    c.Close();sizes.Choose(n);
                }
            };
            caption=item(c.Items,"显示时间和活动",Commands.Caption);
            tuck=item(c.Items,"进屋后收起挂件",Commands.Tuck);
            quiet=item(c.Items,"挂件轻柔动作",Commands.Quiet);
            c.Items.Add(new ToolStripSeparator());
            item(c.Items,"存档搬家",Commands.Files);
            item(c.Items,"操作说明与许可",Commands.About);
            c.Items.Add(new ToolStripSeparator());
            item(c.Items,"保存并彻底退出",Commands.Quit);
            c.Opening+=(o,e)=>{
                if(exiting){e.Cancel=true;return;}
                status.Text=Status(pet.State);
                toggle.Text=wantPet?"隐藏挂件":"显示挂件";
                pause.Text=pet.State.paused?"继续作息":"暂停作息";
                quiet.Checked=Opt.quiet;caption.Checked=Opt.caption;tuck.Checked=Opt.tuck;
                sizes.Value=Opt.size;
            };
            return c;
        }
        void Act(int id){
            if(ended||exiting)return;
            if(id>=Commands.Size&&id<Commands.Size+4){
                pet.Remember();Opt.size=id-Commands.Size;pet.Restore(false);pet.Remember();return;
            }
            switch(id){
                case Commands.Open:Open();break;
                case Commands.Pause:if(game!=null&&game.Ready)game.Send("pause");else pendingPause++;break;
                case Commands.Toggle:
                    wantPet=!wantPet;UpdateVisibility();
                    if(wantPet&&game!=null&&game.Front&&Opt.tuck)game.Retreat();
                    break;
                case Commands.Home:
                    wantPet=true;pet.Restore(true);if(game!=null&&game.Front&&Opt.tuck)game.Retreat();UpdateVisibility();break;
                case Commands.Caption:Opt.caption=!Opt.caption;Persist();pet.RefreshArt();break;
                case Commands.Quiet:Opt.quiet=!Opt.quiet;Persist();pet.RefreshArt();break;
                case Commands.Tuck:Opt.tuck=!Opt.tuck;Persist();UpdateVisibility();break;
                case Commands.Files:
                    Open();if(game!=null&&game.Ready)game.Send("files");else loadFiles=true;
                    break;
                case Commands.About:Info();break;
                case Commands.Quit:
                    exiting=true;finishAt=clock.ElapsedMilliseconds;Persist();
                    if(game!=null&&game.Ready){game.Sound(false);game.Send("finish");}
                    else Finish();
                    break;
            }
        }
        void Info(){
            if(probing)return;probing=true;
            using(var box=new Form{Text="两只的家 · 用法与许可",Icon=logo,StartPosition=FormStartPosition.CenterScreen,
                ClientSize=new Size(540,446),MinimizeBox=false,MaximizeBox=false,AutoScaleMode=AutoScaleMode.Dpi}){
                var text=new TextBox{Multiline=true,ReadOnly=true,ScrollBars=ScrollBars.Vertical,Dock=DockStyle.Fill,
                    BorderStyle=BorderStyle.None,Font=new Font("Microsoft YaHei UI",10.5f),BackColor=Color.FromArgb(255,249,232),ForeColor=Color.FromArgb(71,53,38)};
                box.BackColor=text.BackColor;box.Padding=new Padding(20);box.Controls.Add(text);
                text.Text=("两只的家　·　桌面陪伴版 1.2\n\n单击小狗回家。按住约 0.3 秒拖动，右键打开菜单，直接点击一档大小（或按数字 1 到 4）。\n\n进屋后点「陪玩」搜索活动。把红球甩到小狗眼前，谁看见谁追。想一起传球按 B，等它们睡醒再玩。左上角管时间，左边管镜头，右边有相册和故事。点「离开」可收起小屋或保存并退出。\n\n小屋失焦、最小化或关闭后，两只继续生活，声音和目击奖励暂停。右键可暂停作息、带回主屏、切换显示并彻底退出。\n\n完全退出期间时间不走，重新启动回到日程，临时邀约不会带回。网页版本请从同一路径打开，点「存档」导出搬家文件，再在桌面版迁入独立小屋。\n\n本机存档目录\n"+shelf.Root+
                    "\n\n采用 Windows .NET Framework 与系统 WebView2。随附 SDK 1.0.3405.78，内嵌 Three.js、住宅及声音素材。托盘可随时退出，不注册开机启动。\n\n"+
                    String.Join("\n\n",new[]{"THREE-LICENSE.txt","LICENSE.txt","NOTICE.txt","sound.txt"}.Select(id=>System.Text.Encoding.UTF8.GetString(Shelf.Asset(id))))).Replace("\r\n","\n").Replace("\n","\r\n");
                text.Select(0,0);box.ShowDialog();
            }
            probing=false;
        }
        void Finish(){
            if(ended)return;
            if(needsSave&&!shelf.Testing){
                if(MessageBox.Show("最后的进度尚未确认写入。\n"+saveIssue+"\n\n仍然退出吗？选「否」可回到小屋导出备份。",
                    "两只的家",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes){
                    exiting=false;game.Send("stay");Open();return;
                }
            }
            ended=true;heartbeat.Stop();tray.Visible=false;
            pet.Appear(false);if(game!=null)game.Stop();
            try{File.Delete(shelf.FileAt("instance.pid"));}catch{}
            ExitThread();
        }
        protected override void Dispose(bool disposing){
            if(disposing){
                heartbeat.Dispose();tray.Visible=false;tray.Dispose();menu.Dispose();
                if(game!=null&&!game.IsDisposed)game.Stop();
                if(!pet.IsDisposed)pet.Dispose();logo.Dispose();
            }
            base.Dispose(disposing);
        }
    }
}
