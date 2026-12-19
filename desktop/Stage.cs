using System;
using System.Drawing;
using System.Drawing.Drawing2D;

namespace TwoPups {
    public sealed partial class Ink {
        partial void Behind(Moment m,string a,double t,Pup l,Pup r);
        partial void Between(Moment m,string a,double t,Pup l,Pup r);
        partial void InFront(Moment m,string a,double t,Pup l,Pup r);
        partial void Air(Moment m,string a,double t,Pup l,Pup r);
        Pup lastLeft,lastRight,sourceLeft,sourceRight;
        // A new activity inherits the last actual outline. Blend only the
        // pose, keeping a single opaque contour instead of ghosting two dogs.
        public void BeginTransition(){
            sourceLeft=lastLeft;sourceRight=lastRight;
        }
        static void EasePose(Pup p,Pup a,double blend){
            if(a==null||blend>=1)return;
            double e=Ease(blend);
            p.X=Mix(a.X,p.X,e);p.Y=Mix(a.Y,p.Y,e);
            p.HeadY=Mix(a.HeadY,p.HeadY,e);p.HeadX=Mix(a.HeadX,p.HeadX,e);
            p.Step=Mix(a.Step,p.Step,e);p.Bounce=Mix(a.Bounce,p.Bounce,e);
            p.Lean=Mix(a.Lean,p.Lean,e);p.Turn=Mix(a.Turn,p.Turn,e);
            p.Angle=Mix(a.Angle,p.Angle,e);p.Look=Mix(a.Look,p.Look,e);p.LookY=Mix(a.LookY,p.LookY,e);
            p.Tail=Mix(a.Tail,p.Tail,e);p.Flop=Mix(a.Flop,p.Flop,e);p.Open=Mix(a.Open,p.Open,e);
            p.Lx=Mix(a.Lx,p.Lx,e);p.Rx=Mix(a.Rx,p.Rx,e);
            p.Ly=Mix(a.Ly,p.Ly,e);p.Ry=Mix(a.Ry,p.Ry,e);
            p.Blink=Mix(a.Blink,p.Blink,e);
            if(e<.42){p.Face=a.Face;p.Sitting=a.Sitting;}
        }
        public void Draw(Graphics canvas,int w,int h,Moment m,double t,bool caption,string tip){
            DrawMoving(canvas,w,h,m,t,caption,tip,1);
        }
        public void DrawMoving(Graphics canvas,int w,int h,Moment m,double t,bool caption,string tip,double blend){
            var surface=ScaleSurface(w,h);
            Start(surface??canvas,w*oversample,h*oversample);
            string a=Stage(m);
            Pup left=new Pup(0,t),right=new Pup(1,t);
            Move(left,m,a,t);Move(right,m,a,t);
            EasePose(left,sourceLeft,blend);EasePose(right,sourceRight,blend);
            lastLeft=left;lastRight=right;
            if(blend>=1)sourceLeft=sourceRight=null;
            if(a!="sleep"&&a!="nap"&&a!="shower"){
                foreach(var p in new[]{left,right}){
                    Dot(Shadow,p.X,171,49-p.Bounce*.22,6,36);
                    Dot(Shadow,p.X+1,171,37-p.Bounce*.26,4,39);
                }
            }
            Behind(m,a,t,left,right);
            if(a!="sleep"&&a!="nap"){
                Wag(left);Wag(right);Body(right);Body(left);
            }
            FaceOf(right);FaceOf(left);
            bool reading=a=="book"||a=="atlas";
            if(reading){
                Palm(left,left.In);Palm(right,right.In);
            }
            Between(m,a,t,left,right);
            if(a!="sleep"&&a!="nap")foreach(var p in new[]{left,right}){
                Palm(p,-p.In,a=="greet"||a=="bye"||a=="dance"&&p.Ry< -60);
                if(!reading)Palm(p,p.In,a=="paws"||a=="stretch");
            }
            InFront(m,a,t,left,right);
            if(String.IsNullOrEmpty(tip)||a!="idle"&&a!="greet")Air(m,a,t,left,right);
            if(m.pet>.1&&a!="sleep"&&a!="nap"){
                Heart(83+S(m.pet*7)*7,19+23*m.pet,.72,-16);
                Heart(213+S(m.pet*8)*9,21+16*m.pet,1,13);
            }
            g.ResetTransform();
            ResolveSurface(canvas,w,h);
            // Keep the activity text and clock hinted at the window DPI.
            Start(canvas,w,h);
            if(caption||m.Still||m.day==0)Caption(m);
            if(!String.IsNullOrWhiteSpace(tip)){
                double width=Math.Min(314,tip.Length*14+25);
                Box(0x3E342B,164-width*.5,2,width,29,14,1,0xFFF0D5,241);
                Text(tip,164,16,14.5,Paper);
            }
            g.ResetTransform();g=null;
        }
        void Caption(Moment m){
            string label=m.day==0?m.label:m.paused?"已暂停　"+m.label:m.held?"等你回来":m.label;
            if(label.Length>12)label=label.Substring(0,11)+"…";
            double size=label.Length>10?14.7:16.3;
            bool hasTime=m.clock.Length>0;
            double left=hasTime?87:0,width=Math.Max(hasTime?180:137,Math.Min(308,left+label.Length*size+28));
            double x=164-width/2;
            Box(Shadow,x+.8,186,width,33,16,0,0,44);
            Box(0xFFFAED,x,182.5,width,34.5,17,2.15,0x594336,250);
            if(hasTime){
                if(m.Still){
                    Stroke(0xA45340,4,x+15,195,x+15,204);
                    Stroke(0xA45340,4,x+22,195,x+22,204);
                }else{
                    Oval(-1,x+19.5,199.7,6.7,6.7,2.9,0xE6DCCA);
                    if(m.progress>.003)g.DrawArc(PenFor(Teal,3.1),F(x+12.8),193,13.4f,13.4f,-90,F(360*Clip(m.progress)));
                    Dot(Teal,x+19.5,199.7,2.1,2.1);
                }
                Text(m.clock,x+55,198.5,16.9,0x335D52,true,true);
                Stroke(0xDECDB4,1.7,x+85,193,x+85,206);
            }
            Text(label,x+(width+left)/2,199,size,0x483329);
        }
        public void Badge(Graphics canvas,int pixels){
            Start(canvas,pixels,pixels);
            g.ResetTransform();g.ScaleTransform(pixels/256f,pixels/256f);
            Box(0x477F72,8,11,240,239,67);
            Box(0x9BD8C1,8,6,240,235,67,6,0x332721);
            Dot(0xF9EBC5,124,111,93,83);
            var jin=new Pup(1,1.5){Face=Mood.Joy,Look=-.45,Flop=.05,LookY=0};
            var bai=new Pup(0,1.4){Face=Mood.Smile,Look=.53,Flop=.07,LookY=0};
            var a=Put(167,122,12,1.37,1.42);
            Box(Gold,-37,0,75,60,23,4,Line);Head(jin);Pop(a);
            var b=Put(79,149,-10,1.28,1.28);
            Box(Milk,-34,0,69,58,22,4,Line);Head(bai);Pop(b);
            Heart(101,58,1.64,-12);Glint(41,80,11);Glint(209,59,10);
            g.ResetTransform();g=null;
        }
    }
}
