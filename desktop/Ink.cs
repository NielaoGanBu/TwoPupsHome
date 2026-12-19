using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Text;
using System.Collections.Generic;

namespace TwoPups {
    // A read-only copy of the last activity frame. The painter never owns a
    // calendar, inventory, action queue or input into the award system.
    public sealed class Moment {
        public string type="", nonce="", slot="", record="", label="正在回家", title="两只的家",
                      clock="", act="greet", stage="", beat="", film="", phase="", task="";
        public double age, minute, progress, speed=1, ball=.5, height=.26, pet, bpm;
        public double toyCycle=-1,toyGrip,toyForce,pass;
        public string keepsake="";
        public int thread=-1, runners, eyes;
        public string rolling="";
        public int meal=-1, day, leader, style, visitor=-1, draws;
        public bool paused, held, sleeping=true, show;
        public bool Still { get { return paused || held; } }
        public Moment WithBall(double x,double y){
            var copy=(Moment)MemberwiseClone();copy.ball=x;copy.height=y;return copy;
        }
        public Moment BlendToy(Moment last,double k){
            var copy=(Moment)MemberwiseClone();
            copy.toyCycle=last.toyCycle+(toyCycle-last.toyCycle)*k;
            copy.toyGrip=last.toyGrip+(toyGrip-last.toyGrip)*k;
            copy.toyForce=last.toyForce+(toyForce-last.toyForce)*k;
            return copy;
        }
    }

    // Coordinates are in drawing units, independent of the screen's DPI.
    // Each curve is a chain of cubic splines with a round pen and round join.
    public sealed partial class Ink : IDisposable {
        public const int Width=328, Height=224;
        const int Line=0x30201B, Milk=0xFFFEF8, Gold=0xF5D49D, Ear=0xEBC18B,
                  Paper=0xFFFAEC, Rose=0xF67870, Honey=0xFFC959, Mint=0x74C3B1,
                  Teal=0x428E84, Ocean=0x84CDE1, Shadow=0x6A4833, Tan=0xCA895D;
        const double PI=Math.PI, Tau=Math.PI*2;
        const double W=3.95;
        Graphics g;
        readonly Dictionary<long,SolidBrush> brushes=new Dictionary<long,SolidBrush>();
        readonly Dictionary<long,Pen> pens=new Dictionary<long,Pen>();
        readonly Dictionary<string,Font> fonts=new Dictionary<string,Font>();
        readonly StringFormat center;
        Bitmap drawing;
        Graphics brushSurface;
        int oversample;
        Graphics ScaleSurface(int w,int h){
            // Small layered windows need fractional coverage even when an
            // entire cheek sits between two device pixels. A single reusable
            // premultiplied surface prevents dark fringes on transparent edges.
            int scale=w<288?3:w<615?2:1;
            oversample=scale;
            if(scale==1)return null;
            if(drawing==null||drawing.Width!=w*scale||drawing.Height!=h*scale){
                if(brushSurface!=null)brushSurface.Dispose();
                if(drawing!=null)drawing.Dispose();
                drawing=new Bitmap(w*scale,h*scale,System.Drawing.Imaging.PixelFormat.Format32bppPArgb);
                brushSurface=Graphics.FromImage(drawing);
            }
            brushSurface.Clear(Color.Transparent);
            return brushSurface;
        }
        void ResolveSurface(Graphics canvas,int w,int h){
            if(oversample==1)return;
            brushSurface.Flush();
            var q=canvas.Save();
            canvas.ResetTransform();canvas.PixelOffsetMode=PixelOffsetMode.HighQuality;
            canvas.InterpolationMode=InterpolationMode.HighQualityBicubic;
            canvas.CompositingMode=CompositingMode.SourceCopy;
            canvas.DrawImage(drawing,new Rectangle(0,0,w,h),0,0,drawing.Width,drawing.Height,GraphicsUnit.Pixel);
            canvas.Restore(q);
        }
        public Ink(){
            center=new StringFormat(StringFormatFlags.NoWrap | StringFormatFlags.NoClip);
            center.Alignment=StringAlignment.Center;center.LineAlignment=StringAlignment.Center;
        }
        public void Dispose(){
            if(brushSurface!=null)brushSurface.Dispose();
            if(drawing!=null)drawing.Dispose();
            foreach(var v in brushes.Values)v.Dispose();
            foreach(var v in pens.Values)v.Dispose();
            foreach(var v in fonts.Values)v.Dispose();
            center.Dispose();
        }
        static float F(double v){return (float)v;}
        static double S(double v){return Math.Sin(v);}
        static double C(double v){return Math.Cos(v);}
        static double Abs(double v){return Math.Abs(v);}
        static double Clip(double a){return Math.Max(0,Math.Min(a,1));}
        static double Mix(double a,double b,double u){return a+(b-a)*u;}
        static double Frac(double v){return v-Math.Floor(v);}
        static double Ease(double x){x=Clip(x);return x*x*(3-2*x);}
        static double Ramp(double v,double a,double b){return Ease((v-a)/(b-a));}
        static double Bell(double t,double a,double b,double c,double d){return Ramp(t,a,b)*(1-Ramp(t,c,d));}
        static double Rad(double deg){return deg*PI/180;}
        static Color ColorOf(int rgb,int alpha){return Color.FromArgb(alpha,(rgb>>16)&255,(rgb>>8)&255,rgb&255);}
        Brush Brush(int rgb,int alpha=255){
            long key=rgb+((long)alpha<<24);
            SolidBrush b;
            if(!brushes.TryGetValue(key,out b)){
                b=new SolidBrush(ColorOf(rgb,alpha));brushes.Add(key,b);
            }
            return b;
        }
        Pen PenFor(int rgb,double width,int alpha=255){
            long key=rgb+((long)alpha<<24)+((long)Math.Round(width*20)<<32);
            Pen p;
            if(!pens.TryGetValue(key,out p)){
                p=new Pen(ColorOf(rgb,alpha),F(width));
                p.StartCap=p.EndCap=LineCap.Round;p.LineJoin=LineJoin.Round;
                pens.Add(key,p);
            }
            return p;
        }
        void Start(Graphics surface,int width,int height){
            g=surface;
            g.ResetTransform();g.SmoothingMode=SmoothingMode.AntiAlias;
            g.PixelOffsetMode=PixelOffsetMode.HighQuality;
            g.CompositingMode=CompositingMode.SourceOver;
            g.CompositingQuality=CompositingQuality.HighSpeed;
            g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
            g.ScaleTransform(width/(float)Width,height/(float)Height);
        }
        GraphicsState Put(double x,double y,double angle=0,double sx=1,double sy=1){
            GraphicsState q=g.Save();g.TranslateTransform(F(x),F(y));
            if(angle!=0)g.RotateTransform(F(angle));
            if(sx!=1||sy!=1)g.ScaleTransform(F(sx),F(sy));return q;
        }
        void Pop(GraphicsState q){g.Restore(q);}
        void Dot(int fill,double x,double y,double rx,double ry,int alpha=255){
            if(rx<=0||ry<=0||alpha<=0)return;
            g.FillEllipse(Brush(fill,alpha),F(x-rx),F(y-ry),F(rx*2),F(ry*2));
        }
        void Oval(int fill,double x,double y,double rx,double ry,double w=3,int edge=Line){
            if(rx<=0||ry<=0)return;
            if(fill>=0)Dot(fill,x,y,rx,ry);
            if(w>0)g.DrawEllipse(PenFor(edge,w),F(x-rx),F(y-ry),F(rx*2),F(ry*2));
        }
        void Stroke(int color,double w,double x,double y,double a,double b){
            g.DrawLine(PenFor(color,w),F(x),F(y),F(a),F(b));
        }
        static PointF[] Points(double[] q){
            PointF[] p=new PointF[q.Length/2];
            for(int i=0;i<p.Length;i++)p[i]=new PointF(F(q[i*2]),F(q[i*2+1]));
            return p;
        }
        void Poly(int color,int edge,double w,params double[] xy){
            PointF[] p=Points(xy);
            if(color>=0)g.FillPolygon(Brush(color),p);
            if(w>0)g.DrawPolygon(PenFor(edge,w),p);
        }
        void Lines(int color,double w,params double[] xy){g.DrawLines(PenFor(color,w),Points(xy));}
        void Arc(int color,double w,params double[] p){g.DrawBeziers(PenFor(color,w),Points(p));}
        // Anchors are (x, y, tx, ty). One tangent is shared by the incoming
        // and outgoing cubic. This stays C1 through a bounce or ear swivel.
        void Outline(int fill,int edge,double width,bool closed,params double[] a){
            int count=a.Length/4,spans=closed?count:count-1;
            var pts=new PointF[1+3*spans];
            pts[0]=new PointF(F(a[0]),F(a[1]));
            for(int j=0;j<spans;j++){
                int left=j*4,right=(j+1)%count*4;
                pts[1+3*j]=new PointF(F(a[left]+a[left+2]),F(a[left+1]+a[left+3]));
                pts[2+3*j]=new PointF(F(a[right]-a[right+2]),F(a[right+1]-a[right+3]));
                pts[3+3*j]=new PointF(F(a[right]),F(a[right+1]));
            }
            using(var path=new GraphicsPath()){
                path.AddBeziers(pts);
                if(closed)path.CloseFigure();
                if(fill>=0)g.FillPath(Brush(fill),path);
                if(width>0)g.DrawPath(PenFor(edge,width),path);
            }
        }
        // A filled open contour leaves a natural join at the fur or shoulder.
        void Shape(int fill,int edge,double w,bool close,params double[] p){
            using(GraphicsPath path=new GraphicsPath()){
                path.AddBeziers(Points(p));
                if(close)path.CloseFigure();
                if(fill>=0)g.FillPath(Brush(fill),path);
                if(w>0&&edge>=0)g.DrawPath(PenFor(edge,w),path);
            }
        }
        void Blob(int fill,params double[] p){Shape(fill,Line,W,true,p);}
        void Spot(int fill,params double[] p){Shape(fill,0,0,true,p);}
        void Box(int fill,double x,double y,double width,double height,double r,double w=0,int edge=Line,int alpha=255){
            float a=F(x),b=F(y),u=F(width),v=F(height),d=F(Math.Min(2*r,Math.Min(width,height)));
            using(GraphicsPath p=new GraphicsPath()){
                p.AddArc(a,b,d,d,180,90);p.AddArc(a+u-d,b,d,d,270,90);
                p.AddArc(a+u-d,b+v-d,d,d,0,90);p.AddArc(a,b+v-d,d,d,90,90);
                p.CloseFigure();
                if(fill>=0)g.FillPath(Brush(fill,alpha),p);
                if(w>0)g.DrawPath(PenFor(edge,w),p);
            }
        }
        Font Face(double size,bool heavy=true,bool digits=false){
            string key=size.ToString("0.0")+heavy+digits;
            Font ft;
            if(!fonts.TryGetValue(key,out ft)){
                ft=new Font(digits?"Segoe UI":"Microsoft YaHei UI",F(size),heavy?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);
                fonts.Add(key,ft);
            }
            return ft;
        }
        void Text(string s,double x,double y,double size,int color,bool heavy=true,bool digits=false){
            g.DrawString(s,Face(size,heavy,digits),Brush(color),new PointF(F(x),F(y)),center);
        }
        void Heart(double x,double y,double scale,double angle=0,int color=Rose){
            if(scale<.05)return;
            var q=Put(x,y,angle,scale,scale);
            Shape(color,Paper,5,true,0,11,-4,7,-17,1,-12,-8,-9,-14,-2,-11,0,-7,4,-14,12,-13,13,-6,14,1,6,7,0,11);
            Arc(0xB5453D,2.5,0,11,-4,7,-17,1,-12,-8,-9,-14,-2,-11,0,-7,4,-14,12,-13,13,-6,14,1,6,7,0,11);
            Dot(0xFFE7D4,-6,-6,2.3,1.6);Pop(q);
        }
        void Glint(double x,double y,double r,int color=Honey,double turn=0){
            if(r<=.1)return;
            var q=Put(x,y,turn,r/10,r/10);
            Shape(color,Paper,2.3,true,0,-13,1,-3,3,-2,10,0,3,1,2,3,0,12,-2,3,-2,2,-10,0,-3,-2,-2,-3,0,-13);Pop(q);
        }
        void Note(double x,double y,double size,double angle,int color){
            var q=Put(x,y,angle,size,size);
            Stroke(Paper,7,3,4,3,-10);Arc(Paper,7,3,-10,4,-6,11,-7,10,-2);
            Oval(color,-1,5,6,4.3,3,Paper);
            Stroke(color,4,3,4,3,-10);Arc(color,4,3,-10,4,-6,11,-7,10,-2);
            Pop(q);
        }
        void Steam(double x,double y,double t){
            for(int i=-1;i<=1;i++){
                var q=Put(x+i*11,y-3*S(t*3+i));
                Arc(Paper,5,0,0,6,-6,-5,-10,0,-16);
                Arc(0xBB7754,1.8,0,0,6,-6,-5,-10,0,-16);Pop(q);
            }
        }
    }
}
