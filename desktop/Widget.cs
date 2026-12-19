using System;
using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;
using System.Linq;

namespace TwoPups {
    internal sealed class Widget:Form {
        internal static readonly int[] Widths={178,236,296,360};
        const int HoldMs=300;
        readonly Shelf shelf;
        Settings Opt{get{return shelf.Options;}}
        readonly Ink art=new Ink();
        readonly Timer draw=new Timer();
        readonly Stopwatch time=Stopwatch.StartNew();
        Layer layer;
        internal Moment State=new Moment();
        Moment lastToy;
        long bridgeAt=-1000;
        internal Action Open;
        internal Action<Point> MenuRequested;
        internal Action<int> Command;
        long sceneAt,mouseAt,entered=-1,bannerEnds,previousPaint;
        string oldTip="",banner="",screen="";
        double scale=1,heldX,heldY,slowTime,ballFrom,heightFrom;
        Point press;
        bool pressed,moved,armed,motionReduced,pending,refreshing,needPaint,positioned;
        public bool Moving{get{return pressed;}}
        public long Frames{get;private set;}
        public Widget(Shelf data){
            shelf=data;
            Text="两只的家 · 桌面陪伴";
            FormBorderStyle=FormBorderStyle.None;StartPosition=FormStartPosition.Manual;
            AutoScaleMode=AutoScaleMode.None;
            ShowInTaskbar=false;TopMost=true;MaximizeBox=false;MinimizeBox=false;
            Cursor=Cursors.Hand;
            SetStyle(ControlStyles.Selectable,false);
            motionReduced=Native.ReduceMotion();
            draw.Interval=66;draw.Tick+=(s,e)=>PaintFrame(false);
        }
        protected override bool ShowWithoutActivation{get{return true;}}
        protected override CreateParams CreateParams{
            get{
                var cp=base.CreateParams;
                cp.ExStyle|=0x80000|0x08000000|0x80|8; // layered, no activate, tool window, topmost
                cp.ExStyle&=~0x40000;return cp;
            }
        }
        protected override void OnPaintBackground(PaintEventArgs e){}
        protected override void OnPaint(PaintEventArgs e){}
        protected override void WndProc(ref Message m){
            switch(m.Msg){
                case 0x21: // WM_MOUSEACTIVATE
                    m.Result=new IntPtr(3);return;
                case 0x84:
                    if(layer!=null&&!pressed){
                        int xy=unchecked((int)m.LParam.ToInt64());
                        Point p=PointToClient(new Point((short)xy,(short)(xy>>16)));
                        m.Result=new IntPtr(layer.Solid(p.X,p.Y)?1:-1);return;
                    }
                    break;
                case 0x02E0: // WM_DPICHANGED (we size the DIB, not WinForms)
                    if(!pressed)RequestRefresh();
                    m.Result=IntPtr.Zero;return;
                case 0x007E:case 0x001A:
                    RequestRefresh();break;
                case 0x0111: // ordinary menu commands
                    if(m.LParam==IntPtr.Zero&&Command!=null){
                        int id=m.WParam.ToInt32()&65535;
                        if(id>=Commands.Open&&id<=Commands.Last){Command(id);return;}
                    }
                    break;
            }
            base.WndProc(ref m);
        }
        void RequestRefresh(){
            if(!IsHandleCreated||pending||refreshing||IsDisposed)return;
            pending=true;
            BeginInvoke(new Action(()=>{
                pending=false;motionReduced=Native.ReduceMotion();
                if(!pressed&&!IsDisposed&&positioned)Restore(false);
            }));
        }
        Size Dimensions(Screen s){
            var work=s.WorkingArea;
            scale=Native.Dpi(s);
            int width=Math.Min(Math.Min((int)Math.Round(Widths[Opt.size]*scale),work.Width),
                (int)(work.Height*Ink.Width/(double)Ink.Height));
            width=Math.Max(1,width);
            return new Size(width,Math.Max(1,(int)Math.Round(width*(double)Ink.Height/Ink.Width)));
        }
        static int Fit(int value,int low,int high){return Math.Max(low,Math.Min(high,value));}
        public void Restore(bool home){
            var monitor=home?null:Screen.AllScreens.FirstOrDefault(s=>s.DeviceName==Opt.screen);
            bool reset=monitor==null||Opt.x<0||Opt.y<0||Opt.x>1||Opt.y>1;
            monitor=monitor??Screen.PrimaryScreen;
            Size size=Dimensions(monitor);var work=monitor.WorkingArea;
            int x=reset?work.Right-size.Width-(int)(18*scale):work.Left+(int)Math.Round(Opt.x*(work.Width-size.Width));
            int y=reset?work.Bottom-size.Height-(int)(12*scale):work.Top+(int)Math.Round(Opt.y*(work.Height-size.Height));
            Place(monitor,size,x,y);
            if(home)Remember();
        }
        void Place(Screen s,Size size,int x,int y){
            refreshing=true;
            try{
                var work=s.WorkingArea;screen=s.DeviceName;
                x=Fit(x,work.Left,work.Right-size.Width);y=Fit(y,work.Top,work.Bottom-size.Height);
                if(pressed&&positioned&&Bounds==new Rectangle(x,y,size.Width,size.Height))return;
                if(layer==null||layer.Width!=size.Width||layer.Height!=size.Height){
                    if(layer!=null)layer.Dispose();
                    layer=new Layer(size.Width,size.Height);needPaint=true;
                }
                if(!IsHandleCreated)Bounds=new Rectangle(x,y,size.Width,size.Height);
                Native.SetWindowPos(Handle,Native.Topmost,x,y,size.Width,size.Height,0x10|0x200);
                positioned=true;
                if(needPaint)PaintFrame(true);
            }finally{refreshing=false;}
        }
        public void Remember(){
            var monitor=Screen.AllScreens.FirstOrDefault(s=>s.DeviceName==screen)??Screen.FromRectangle(Bounds);
            var work=monitor.WorkingArea;Opt.screen=monitor.DeviceName;
            Opt.x=Math.Max(0,Math.Min(1,(Left-work.Left)/(double)Math.Max(1,work.Width-Width)));
            Opt.y=Math.Max(0,Math.Min(1,(Top-work.Top)/(double)Math.Max(1,work.Height-Height)));
            try{shelf.OptionsChanged();}catch(Exception ex){shelf.Log(ex.Message);Tip("位置暂时没能保存",4000);}
        }
        public void Appear(bool show){
            if(show){
                if(!positioned)Restore(false);
                if(!Visible){
                    PaintFrame(true);Show();
                    Native.SetWindowPos(Handle,Native.Topmost,0,0,0,0,0x13);
                    PaintFrame(true);
                }
                draw.Start();
            }else{
                draw.Stop();if(Visible)Hide();
                if(pressed)CancelDrag();
                entered=-1;
            }
        }
        public void Tip(string msg,int ms){
            banner=msg;bannerEnds=time.ElapsedMilliseconds+ms;needPaint=true;
            if(Visible)PaintFrame(true);
        }
        public void SetScene(Moment next){
            long now=time.ElapsedMilliseconds;
            bool change=next.act!=State.act||next.stage!=State.stage||next.paused!=State.paused||
                next.held!=State.held||next.clock!=State.clock||next.label!=State.label;
            if(next.act!=State.act||next.stage!=State.stage||next.runners!=State.runners){
                slowTime=0;
                if(Visible&&!next.Still){
                    art.BeginTransition();bridgeAt=now;
                }else bridgeAt=-1000;
            }
            bool glide=next.act=="fetch"&&State.act==next.act&&next.stage==State.stage&&!next.Still&&!State.Still;
            ballFrom=glide?State.ball:next.ball;heightFrom=glide?State.height:next.height;
            lastToy=State.act==next.act&&State.toyCycle>=0&&next.toyCycle>=State.toyCycle&&!next.Still?State:null;
            State=next;sceneAt=now;
            if(change&&Visible)PaintFrame(true);
        }
        public void RefreshArt(){if(Visible)PaintFrame(true);}
        string Hint(long now){
            if(pressed)return armed?"移动到喜欢的位置，松手放下":"按住一会儿，再拖动";
            if(now<bannerEnds)return banner;
            if(entered>=0&&now-entered>=630&&now-entered<5100)return "单击回家 · 长按拖动 · 右键菜单";
            return "";
        }
        void PaintFrame(bool force){
            if(layer==null)return;
            long now=time.ElapsedMilliseconds;
            if(pressed&&now-mouseAt>=HoldMs&&!armed){
                armed=true;Cursor=Cursors.SizeAll;
                force=true;
            }
            string tip=Hint(now);
            bool quiet=Opt.quiet||motionReduced;
            int interval=pressed||entered>=0?65:State.Still?275:quiet?197:
                State.act=="sleep"||State.act=="nap"?141:66;
            if(draw.Interval!=interval)draw.Interval=interval;
            if(!force&&State.Still&&tip==oldTip&&!needPaint)return;
            double duration=Math.Max(0,Math.Min((now-previousPaint)*.001,.28));
            if(!State.Still)slowTime+=duration*(quiet?.22:Math.Min(2,State.speed));
            previousPaint=now;
            // At high time-lapse rates, keep expressive motion readable. No
            // progress is simulated here: clock, stage and prop samples stay live.
            double age=State.act=="greet"||State.speed>2||quiet?slowTime:
                State.age+(State.Still?0:Math.Min(.25,(now-sceneAt)*.001)*State.speed);
            var g=layer.Canvas;
            g.Clear(Color.Transparent);
            // Interpolate between the actual ball samples (no projected throws).
            Moment frame=State;
            if(lastToy!=null)frame=State.BlendToy(lastToy,Math.Min(1,(now-sceneAt)/(State.sleeping?206.0:131.0)));
            if(State.act=="fetch"&&!State.Still){
                double k=Math.Min(1,(now-sceneAt)/(State.sleeping?215.0:130.0));
                frame=State.WithBall(ballFrom+(State.ball-ballFrom)*k,heightFrom+(State.height-heightFrom)*k);
            }
            double bridge=quiet||State.Still?1:Math.Min(1,(now-bridgeAt)/281.0);
            art.DrawMoving(g,layer.Width,layer.Height,frame,age,Opt.caption||entered>=0,tip,bridge);
            layer.Present(Handle,Left,Top);Frames++;needPaint=false;oldTip=tip;
        }
        protected override void OnMouseEnter(EventArgs e){base.OnMouseEnter(e);entered=time.ElapsedMilliseconds;needPaint=true;}
        protected override void OnMouseLeave(EventArgs e){base.OnMouseLeave(e);entered=-1;needPaint=true;}
        protected override void OnMouseDown(MouseEventArgs e){
            base.OnMouseDown(e);
            if(e.Button!=MouseButtons.Left)return;
            press=PointToScreen(e.Location);
            mouseAt=time.ElapsedMilliseconds;pressed=true;armed=moved=false;
            heldX=e.X/(double)Width;heldY=e.Y/(double)Height;
            Capture=true;needPaint=true;
        }
        void Track(Point point){
            int tolerance=(int)Math.Ceiling(4*scale);
            if(Math.Abs(point.X-press.X)>tolerance||Math.Abs(point.Y-press.Y)>tolerance)moved=true;
            if(time.ElapsedMilliseconds-mouseAt>=HoldMs){
                armed=true;Cursor=Cursors.SizeAll;
                if(moved){
                    var s=Screen.FromPoint(point);var size=Dimensions(s);
                    Place(s,size,point.X-(int)Math.Round(heldX*size.Width),point.Y-(int)Math.Round(heldY*size.Height));
                }
            }
        }
        protected override void OnMouseMove(MouseEventArgs e){
            if(pressed)Track(PointToScreen(e.Location));
            base.OnMouseMove(e);
        }
        protected override void OnMouseUp(MouseEventArgs e){
            if(e.Button==MouseButtons.Right){
                CancelDrag();if(MenuRequested!=null)MenuRequested(PointToScreen(e.Location));
            }else if(e.Button==MouseButtons.Left&&pressed){
                Track(PointToScreen(e.Location));
                bool click=!armed&&!moved;
                if(armed&&moved)Remember();
                CancelDrag();
                if(click&&Open!=null)Open();
            }
            base.OnMouseUp(e);
        }
        protected override void OnMouseCaptureChanged(EventArgs e){
            base.OnMouseCaptureChanged(e);
            if(pressed&&!Capture)CancelDrag();
        }
        void CancelDrag(){
            pressed=false;armed=false;moved=false;
            if(Capture)Capture=false;
            Cursor=Cursors.Hand;needPaint=true;
        }
        protected override void Dispose(bool disposing){
            if(disposing){draw.Dispose();if(layer!=null)layer.Dispose();layer=null;art.Dispose();}
            base.Dispose(disposing);
        }
    }
    internal static class Commands {
        internal const int Open=4100,Toggle=4101,Pause=4102,Home=4103,Size=4104,Caption=4108,
            Quiet=4109,Tuck=4110,Files=4111,About=4112,Quit=4113,Last=Quit;
    }
}
