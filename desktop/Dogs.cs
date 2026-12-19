using System;
using System.Drawing;
using System.Drawing.Drawing2D;

namespace TwoPups {
    public sealed partial class Ink {
        enum Mood { Smile, Joy, Wink, Sleep, Soft, Oh, Focus, Squeeze, Lick, Yawn, Chew, Puff }
        sealed class Pup {
            public int I,In,Fur;
            public double X,Y,Turn,Lean,HeadY,HeadX,Angle,Look,LookY,Step,Bounce,Flop,Tail,Blink,Breath,Open,Size=1;
            public bool Sitting;
            public Mood Face;
            public double Lx=-38,Ly=-42,Rx=38,Ry=-42;
            public Pup(int i,double t){
                I=i;In=i==0?1:-1;Fur=i==0?Milk:Gold;
                X=164-In*57;Y=171;
                Breath=S(t*(i==0?2.39:2.06)+1.7*i);
                Lean=2.2*S(t*1.41+2*i);
                HeadY=-88-1.6*Breath-2*i;Angle=-In*3+2*S(1.65*t+i);
                Look=In*(.56+.34*S(1.21*t+i));LookY=.1*S(t*1.47);
                Tail=S((i==0?8.12:6.81)*t+i)*(.72+.28*C(t*1.7+i));
                Flop=.24*S(t*3.71+i);
                Blink=Bell(Frac((t+.62+1.42*i)/(i==0?3.27:4.13)),.32,.343,.36,.389);
                if(i==0)Blink=Math.Max(Blink,Bell(Frac((t+.79)/8.3),.681,.69,.697,.713));
                Face=Mood.Smile;Open=.73+.24*S(t*5+i);
            }
            public void Paw(int hand,double x,double y){
                if(hand<0){Lx=x;Ly=y;}else{Rx=x;Ry=y;}
            }
            public void Inner(double dx,double y){Paw(In,In*dx,y);}
            public void Outer(double dx,double y){Paw(-In,-In*dx,y);}
            public PointF At(double x,double y){
                double a=Rad(Turn);
                return new PointF(F(X+Size*(x*C(a)-y*S(a))),F(Y-Bounce+Size*(x*S(a)+y*C(a))));
            }
            public PointF Hand(int h){return h<0?At(Lx,Ly):At(Rx,Ry);}
            public PointF Near {get{return Hand(In);}}
            public PointF Far {get{return Hand(-In);}}
        }
        GraphicsState Into(Pup d){return Put(d.X,d.Y-d.Bounce,d.Turn,d.Size,d.Size);}
        void Wag(Pup p){
            var q=Into(p);
            var r=Put(-p.In*31,-24,p.In*(8+28*p.Tail),-p.In,1);
            if(p.I==1){
                Outline(Gold,Line,3.7,false,
                    -4,5,8,3, 17,10,7,0, 35,1,2,-5, 33,-14,-3,-1,
                    25,-10,-2,2, 12,-5,-5,0, -2,-7,-5,-1);
                Arc(Ear,3,8,6,16,7,29,4,31,-3);
            }else{
                Outline(Milk,Line,3.7,false,
                    -3,6,6,3, 13,7,5,-1, 23,-2,.8,-5, 16,-11,-4,0, 7,-6,-3,1, -3,-5,-4,-1);
                Arc(0xEFDCCA,2.6,7,5,10,5,15,4,17,2);
            }
            Pop(r);Pop(q);
        }
        void Body(Pup p){
            var q=Into(p);
            double l=p.Step,r=-l;
            double l1=-Math.Max(0,l)*11,r1=-Math.Max(0,r)*11;
            double lx=-24+8*l,rx=24-8*r,drift=p.Lean*.35;
            // A single outline spans both legs. The supporting foot remains on
            // the floor as the flight foot rises and swings across the stride.
            Outline(p.Fur,Line,W,true,
                -25+drift,-75,-7,6,
                -37,-31,0,11,
                lx-11,l1-8,1.15,5.6,
                lx-1,l1,4.3,0,
                lx+10.6,l1-6.6,1.42,-2.98,
                (lx+rx)*.5,(l1+r1)*.49-11,5.47,0,
                rx-10.6,r1-6.6,1.42,2.98,
                rx+1,r1,4.3,0,
                rx+11,r1-8,1.15,-5.6,
                37,-31,0,-11,
                25+drift,-75,-7,-6,
                drift,-81,-10,0);
            Arc(p.I==1?0xE8BC85:0xF3E6D9,3.2,-32,-25,-32,-18,lx-9,l1-5,lx-5,l1-5);
            if(p.Sitting)for(int i=-1;i<=1;i+=2){
                var s=Put(i*25,-10,i*28);
                Oval(p.Fur,0,0,15.2,17.6,3.6);
                Dot(p.I==0?0xE9A497:0x9A6746,0,3.8,6.3,5.1);
                for(int j=-1;j<=1;j++)Dot(p.I==0?0xE9A497:0x9A6746,j*6,-6+Math.Abs(j)*2,2.1,2.7);
                Pop(s);
            }
            Pop(q);
        }
        void Palm(Pup p,int dir,bool pad=false){
            var q=Into(p);
            double x=dir*22.6+p.Lean*.17,y=-47+p.Breath;
            double dx=(dir<0?p.Lx:p.Rx)-x,dy=(dir<0?p.Ly:p.Ry)-y;
            double len=Math.Max(6,Math.Sqrt(dx*dx+dy*dy)),w=p.I==1?11.7:11.15;
            var local=Put(x,y,Math.Atan2(dy,dx)*180/PI);
            double l=Math.Min(w,len*.77),h=w*.552285;
            Outline(p.Fur,Line,3.81,false,
                -.09,-w+.42,l*.47,-.49,
                len,-w,h,0,
                len+w,0,0,h,
                len,w,-h,0,
                -.15,w-.48,-l*.47,-.49);
            if(pad){
                Dot(p.I==1?0x9D6046:0xF2A09F,len-1,0,4,4.6);
                for(int i=-1;i<=1;i++)Dot(p.I==1?0x9D6046:0xF2A09F,len+5-1.5*Math.Abs(i),i*4,1.5,1.5);
            }
            Pop(local);Pop(q);
        }
        void FaceOf(Pup p){
            var q=Into(p);
            var r=Put(p.HeadX+p.Lean,p.HeadY,p.Angle);
            Head(p);
            Pop(r);Pop(q);
        }
        void Head(Pup p){
            double a=p.Flop;
            bool jin=p.I==1;
            if(!jin){
                // Rounded crown, soft cheek, upright ears. Each ear connects
                // by a short curve instead of a separate line crossing the jaw.
                double bend=7.2*Math.Tanh(a*1.207);
                Outline(Milk,Line,W,false,
                    -29.65,26,-9.34,-3.95,
                    -43,4,0,-7,
                    -39.6,-12.3,.4,-1.43,
                    -44.2,-17.3,-3.9,-3.17,
                    -51.8,-31.7-bend,0,-7.7,
                    -39.8,-44.9-bend,6.57,0,
                    -28.4,-36.5,2.21,2.68,
                    -22.9,-33.8,2.89,-.6,
                    -.85,-37.11,9.96,0,
                    22.9,-33.7,2.89,.61,
                    28.4,-36.5,2.11,-2.79,
                    40.6,-45.3+bend,6.9,0,
                    52.2,-32.6+bend,0,7.07,
                    44.5,-17.5, -3.63,3.01,
                    40.3,-12.2,.37,1.47,
                    43.35,3.75,0,8.2,
                    29.65,26.2,-8.1,3.51);
                Arc(0xF0DCCA,3.05,-45.3,-32.6-bend,-45.7,-29.8-bend,-44.8,-25.6-bend*.71,-41.8,-23.6-bend*.69);
                Arc(0xF0DCCA,3.05,46.3,-33+bend,46.61,-29.17+bend,45.09,-25.7+bend*.71,42.13,-23.3+bend*.66);
            }else{
                Outline(Gold,Line,W,false,
                    -29.6,26,-8.48,-3.03,
                    -42.2,4,0,-10.18,
                    -30.77,-26.58,7.14,-7.21,
                    .27,-40.4,12.39,0,
                    30.94,-26.45,7.18,7.31,
                    42.35,3.92,0,10.25,
                    29.6,26,-8.48,3.03);
                Arc(0xD64239,6.25,-33.3,20.69,-19.8,31.62,17.83,33.37,33.4,21.46);
                Arc(0xFF7162,2.47,-31,20.37,-17.8,29.68,16.46,31.78,31,21.26);
                for(int s=-1;s<=1;s+=2){
                    // The root sits under the tangent of the skull. Swivel
                    // the distal portion, keeping the crown-side tangent fixed.
                    double angle=-Rad(4+1.8*S(p.Breath)+a*(a>0?38:17)+s*p.Look*(roundEar(p.Face)?5.1:1.64));
                    double ca=C(angle),sa=S(angle);
                    var e=Put(25.2*s,-31.6,0,s,1);
                    double x=14*ca-47*sa, y=14*sa+47*ca;
                    double ring=12.23;
                    Outline(Ear,Line,W,false,
                        0,0,9.61,3.92,
                        x+ca*ring,y+sa*ring,-sa*11.83,ca*11.83,
                        x-12.4*sa,y+12.4*ca,-ca*7.26,-sa*7.26,
                        x-ca*ring,y-sa*ring,sa*9.34,-ca*9.34,
                        2.05,22.3,-.13,-4.63);
                    var r=Put(x,y,angle*180/PI);
                    Arc(0xF8D5A1,3.62,-6.09,.64,-5.47,7.63,2.82,9.33,6.52,3.88);
                    Pop(r);Pop(e);
                }
            }
            // Different eye lines and turning cheeks keep the two faces distinct.
            var f=Put(p.Look*(jin?6.1:8.1),(jin?-5:-2)+p.LookY*5.5);
            bool sleepy=p.Face==Mood.Sleep||p.Face==Mood.Soft;
            bool bliss=p.Face==Mood.Squeeze;
            bool excited=p.Face==Mood.Joy||p.Face==Mood.Wink||p.Face==Mood.Lick;
            bool round=p.Face==Mood.Oh||p.Face==Mood.Yawn;
            for(int side=-1;side<=1;side+=2){
                var cheek=Put(side*(jin?19.5:23.3)-(jin?p.Look*4.2:0),8.8,-9*side);
                Dot(jin?0xFA8B75:0xFFAAA4,0,0,jin?6.8:8.7,5.4,jin?100:113);
                if(excited||bliss){
                    Stroke(jin?0xDE8267:0xFB9692,1.6,-2,-1.6,-3,1.9);
                    Stroke(jin?0xDE8267:0xFB9692,1.6,2,-1.6,1,1.9);
                }
                Pop(cheek);
                double x=side*(jin?16.2:15.4)+p.Look*1.37,y=-3.6+(side*p.Look)*.46+p.LookY*.83;
                if(sleepy||p.Blink>.69){
                    Arc(Line,3.25,x-4.5,y+.1,x-2.5,y+3.6,x+2.8,y+3.4,x+4.5,y);
                }else if(bliss||p.Face==Mood.Wink&&side==p.In){
                    Arc(Line,3.1,x-4.3,y+1,x-2.4,y-3.5,x+2.4,y-3.5,x+4.3,y+1);
                }else if(p.Face==Mood.Focus){
                    Stroke(Line,3.6,x-3.3,y-1.4*side,x+3.3,y+1.4*side);
                }else{
                    double ry=(round?4.5:3.45)*(1-.9*p.Blink);
                    Dot(Line,x,y,round?3.55:3.13,ry);
                    if(p.Blink<.44){
                        Dot(Milk,x-1.1,y-1.24,round?1.22:1.01,round?1.22:1.01);
                        if(excited)Dot(0xffdb9c,x+.81,y+.97,.61,.61);
                    }
                }
            }
            if(round||p.Face==Mood.Focus||excited&&p.I==0){
                Stroke(Line,2.75,-4,-16,-3,-13);Stroke(Line,2.75,4,-16,3,-13);
            }
            Shape(Line,Line,1.15,true,-4.6,-1.7,-5,-5.3,5,-5.4,4.6,-1.8,4.4,.8,1,3.5,0,3.4,-1.6,3.5,-4.5,.9,-4.6,-1.7);
            Stroke(Line,2.6,0,2,0,5);
            double open=6.5+6.3*p.Open;
            if(round){
                double h=p.Face==Mood.Yawn?8.5:5;
                Oval(0x6D3431,0,h+4.3,h*.9,h,2.4);
                if(h>6)Dot(0xF6A299,0,h*1.5+4,4,2.7);
            }else if(p.Face==Mood.Puff){
                Oval(0x562c27,0,8.1,3.8,3.3,1.87);
                for(int k=-1;k<=1;k+=2)Arc(Line,1.89,k*8,5,k*11,8,k*11,11,k*9,13);
            }else{
                if(excited){
                    Shape(0x692922,Line,2.6,true,-8,7,-7,9+open,6,10+open,8,7,3,7,-4,7,-8,7);
                    Spot(0xF6888D,-4.8,8+open*.48,-2,5+open*.49,2,5+open*.49,4.7,8+open*.48,3,9+open*.94,-3,9+open*.94,-4.8,8+open*.48);
                }
                if(p.Face==Mood.Chew)Dot(0xB86641,11,9,2.2,2.2);
                Arc(Line,3.05,-11,6,-8,10,-2,9,0,4.3,2.4,9.5,8,9.7,11,5.8);
                if(p.Face==Mood.Lick){
                    Shape(0xFF8D91,Line,2.1,false,1,10,4,6,10,7,11,4,14,-3,19,1,16,8,14,13,8,15,4,14);
                }
            }
            Pop(f);
        }
        static bool roundEar(Mood m){return m==Mood.Oh||m==Mood.Wink||m==Mood.Puff;}
    }
}
