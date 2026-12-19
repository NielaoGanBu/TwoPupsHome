using System;
using System.Drawing;

namespace TwoPups {
    public sealed partial class Ink {
        void Ball(double x,double y,double angle,double scale){
            var q=Put(x,y,angle,scale,scale);
            Oval(0xF06A54,0,0,17,17,3.4);
            Arc(0xFFCC6D,3.5,-13,-9,-7,-3,7,-3,13,-9);
            Arc(0xFFCC6D,3.5,-13,10,-7,3,7,3,13,10);
            for(int i=0;i<5;i++){
                double a=i*Tau/5;
                Dot(Paper,C(a)*4.6,S(a)*4.6,3.5,3.5);
            }
            Dot(Honey,0,0,3.2,3.2);
            Arc(Milk,2.3,-12,-5,-11,-7,-9,-10,-7,-11);Pop(q);
        }
        void Play(string a,double t,Moment m,Pup l,Pup r){
            double cycle=m.toyCycle>=0?m.toyCycle:t/(a=="glider"?3.009:2.856);
            double phase=Frac(cycle),grip=m.toyCycle>=0?Clip(m.toyGrip):1;
            int sender=(m.leader^(int)Math.Floor(cycle))&1;
            if(a=="fetch"||a=="sniff"||a=="duel"){
                double x=Mix(l.Near.X,r.Near.X,Clip((m.ball-.17)/.66));
                double y=Mix(l.Near.Y,r.Near.Y,m.ball)-Math.Max(-16,(m.height-.7)*64);
                if(a=="duel"){x=(l.Near.X+r.Near.X)*.5;y=132+3*S(t*10);}
                if(a=="sniff"){x=164+4*C(t*2.4);y=154-1.4*Abs(S(t*2.3));}
                y=Math.Max(34,Math.Min(y,156));
                Ball(x,y,t*149,a=="duel"?1.18:1);
            }else if(a=="ball"){
                double dir=S(t*.69)>0?1:-1;
                Ball(164+124*dir,Math.Max(34,159-(m.height-.24)*43),t*338,.85);
            }else if(a=="disc"){
                double h=Frac(t/4.162),z=Ramp(1-Abs(2*h-1),.15,.87);
                var q=Put(Mix(r.Near.X,l.Near.X,z),Mix(r.Near.Y,l.Near.Y,z)-73*S(PI*z),-16*C(Tau*h));
                Oval(0xED7B55,0,0,24,6,2.5);Oval(Honey,0,-2,18,3.2,1.5);Pop(q);
            }else if(a=="foam"){
                if(m.film=="sneeze"){
                    foreach(var p in new[]{l,r})for(int j=-2;j<=2;j++){
                        var x=p.At(p.HeadX+7*j,p.HeadY+14+1.7*S(4*t+j));
                        FoamDot(x.X,x.Y,7.8-Abs(j));
                    }
                }else{
                    double u=Ramp(phase,.656,.956),slide=sender==0?u:1-u;
                    double side=1-2*slide,x=Mix(l.Near.X,r.Near.X,slide),y=Mix(l.Near.Y,r.Near.Y,slide)-12*S(PI*u);
                    Stroke(Line,6,x,y,x+9*side,y-27);Stroke(Mint,3,x,y,x+9*side,y-27);
                    Oval(-1,x+12*side,y-33,10,12,4.3);Oval(-1,x+12*side,y-33,10,12,2.4,Rose);
                }
                for(int j=0;j<5;j++){
                    double w=Frac(t*.34+.2*j);
                    int dir=((int)Math.Floor(t*.34+.2*j)+m.leader)%2==0?1:-1;
                    double bx=164+dir*(-8+41*w+9*S(j*2.2+w*3)),by=92-w*(59+8*S(j));
                    if(w>.89)Glint(bx,by,7*(1-w)*9,Mint);
                    else FoamDot(bx,by,5.1+5*S(PI*w)+2*C(j));
                }
            }else if(a=="brush"){
                foreach(Pup p in new[]{l,r}){
                    var hand=p.Near;
                    double dx=hand.X-31*p.In,dy=hand.Y-17;
                    Stroke(Line,7,hand.X+8*p.In,hand.Y+5,dx,dy);
                    Stroke(p.I==0?Mint:Rose,3.9,hand.X+8*p.In,hand.Y+5,dx,dy);
                    for(int j=0;j<3;j++)FoamDot(dx+4*j*p.In,dy-3+1.1*S(5*t+j),4.9);
                }
            }else if(a=="glider"){
                double pass=Ramp(phase,.246,.844),z=sender==0?pass:1-pass;
                double x=Mix(l.Near.X+7,r.Near.X-7,z),y=Mix(l.Near.Y,r.Near.Y,z)-9;
                y=Mix(43,y-50*S(PI*pass),grip);
                double bank=Ramp(pass,.426,.748);
                double direction=(sender==0?1:-1)*(1-2*bank);
                var q=Put(x,y,-11*C(Tau*pass)+11*S(PI*pass),(direction<0?-1:1)*Math.Max(.058,Abs(direction)*(.79+.124*Abs(direction))),.809);
                Poly(Paper,Line,2.8,-26,-12,29,0,-21,14,-12,1);
                Poly(0xFFBD75,Line,2,-12,1,-10,12,29,0);Dot(Teal,1,-4,3.1,2.6);
                if(pass>.07&&pass<.943){Stroke(Paper,3.2,-32,-5,-41,-8);Stroke(Paper,3.2,-29,3,-38,8);}Pop(q);
            }else if(a=="chart"){
                for(int j=0;j<4;j++){
                    double x=102+40*j,y=37-16*S(4.6*j);
                    if(j>0)Stroke(Paper,2,x-40,37-16*S(4.6*(j-1)),x,y);
                    Glint(x,y,7+2*S(4*t+j));
                }
            }
        }
        void OtherToys(string a,double t,Moment m,Pup l,Pup r){
            if(a=="tug"){
                var p=l.Near;var b=r.Near;
                Stroke(Line,12,p.X,p.Y,b.X,b.Y);
                for(int i=0;i<18;i++){
                    double u=i/17.0;
                    Stroke(i%2==0?Rose:Honey,6,Mix(p.X,b.X,u)-2,Mix(p.Y,b.Y,u)+2,Mix(p.X,b.X,u)+2,Mix(p.Y,b.Y,u)-2);
                }
                for(int j=-1;j<=1;j++)Oval(j==0?Mint:Rose,(p.X+b.X)*.5+j*5,(p.Y+b.Y)*.5,6,10,2.6);
            }else if(a=="call"){
                Box(0xD65040,133,128,62,30,11,3.1);
                Oval(Paper,164,142,13,11,2.6);
                for(int i=0;i<8;i++)Dot(Line,164+8*S(i*PI/4),142+6*C(i*PI/4),1.67,1.7);
                var h=l.Far;
                Arc(Line,3,h.X,112,h.X-13,181,89,171,137,146);
                var q=Put(h.X,h.Y-11,-24);
                Box(Rose,-7,-25,13,50,6,3.2);
                for(int i=-1;i<=1;i+=2)Box(Rose,-8,i*21-6,21,13,6,3);
                Pop(q);
            }else if(a=="torch"||a=="parcel"){
                if(a=="parcel"){
                    Box(Rose,136,123,56,36,6,3);Box(Honey,133,119,62,13,5,3);
                    Box(Paper,159,119,10,40,2,2.25);
                    Heart(164,116,1.1,6);return;
                }
                foreach(var p in new[]{l,r}){
                    var q=Put(p.Near.X,p.Near.Y,-12*p.In+S(t*4.55)*11,p.In,1);
                    Box(0x538FA3,-8,-6,25,13,4,2.5);Box(Honey,14,-9,8,19,3,2.6);
                    Glint(32,-1,7);Pop(q);
                }
            }else if(a=="boat"){
                double carry=m.keepsake=="boat"?(m.leader==0?1:-1)*(Clip(m.pass)*34-17):0;
                var q=Put(164+carry,143+4*S(3*t),10*S(2.5*t));
                Poly(ThreadColor(m,Paper),Line,3,-39,-2,38,-2,23,15,-26,15);
                Poly(Honey,Line,2.8,0,-43,0,-3,25,-3);
                Poly(Mint,Line,2.8,-4,-31,-4,-4,-24,-4);
                for(int i=-1;i<=1;i++)Arc(Ocean,5,i*27-13,18,i*27-4,23,i*27+6,23,i*27+13,18);
                Pop(q);
            }else{
                double show=a=="hello"?Ramp(m.progress,.08,.33):a=="bye"?1-Ramp(m.progress,.68,1):1;
                if(show<.05)return;
                var q=Put(164,148-7*Abs(S(t*3.1)),4*S(t*2.85),show,show);
                int fur=m.visitor==0?0xFFEAE1:0xD89361;
                for(int i=-1;i<=1;i+=2)Oval(fur,12*i,-18,7,m.visitor==0?16:8,2.5);
                Oval(fur,0,0,23,20,3);
                for(int i=-1;i<=1;i+=2){Dot(Line,9*i,-3,2.1,2.5);Dot(Rose,13*i,4,4,2.4,140);}
                Oval(Rose,0,1,3,2,1.8);Arc(Line,2,0,3,-3,8,-6,5,-5,4);
                Arc(Line,2,0,3,2,8,6,6,5,4);Pop(q);
            }
        }
        void HomeTools(string a,double t,Pup l,Pup r){
            if(a=="plants"){
                var can=Put(l.Near.X-7,l.Near.Y-3,16+S(2.5*t)*8);
                Oval(-1,-18,-4,12,12,5.7);
                Poly(Mint,Line,2.8,10,-3,36,-20,41,-14,15,12);
                Box(Mint,-18,-13,37,28,7,3);Oval(Teal,0,-12,17,4.5,2.6);
                Heart(1,2,.5,4,Paper);Pop(can);
                for(int j=0;j<3;j++){
                    double y=Frac(t*1.76+j*.33);
                    Dot(Ocean,156+12*y,124+16*y,2.5,4);
                }
                Box(0xEB956E,151,151,30,20,5,2.7);
                Stroke(0x3D735A,4,166,153,166,129);
                Oval(0x77B071,158,143,9,4.5,2.1);Daisy(172,122,.73,6*S(t*2));
                Oval(0x484149,221,132,25,25,3);Oval(-1,221,132,17,17,1.8,0x7B747D);
                Oval(Honey,221,132,9.5,9.5,1.8);Dot(Line,221,132,2,2);
            }else if(a=="concert"){
                var q=Put(217,141,-21+3*C(3.17*t));
                Box(Tan,16,-5,59,10,3,2.7);Box(Tan,64,-8,19,17,5,2.7);
                Shape(0xF0AD58,Line,3.2,true,-10,-20,-4,-11,8,-20,16,-16,32,-8,25,20,9,17,-6,11,-6,23,-21,23,-53,18,-43,-29,-10,-20);
                Oval(0x744237,3,0,8,8,2.5);
                for(int j=-1;j<=1;j++)Stroke(0xFFEACA,1.1,-16,j*2,67,j*2);
                Stroke(Line,3,-16,-6,-16,6);Pop(q);
            }else{
                double x=l.Near.X+12*S(t*3.18);
                var q=Put(x,151,19*S(t*3.18));
                Stroke(Line,8,0,-50,0,8);Stroke(Tan,4.2,0,-50,0,8);
                Poly(Honey,Line,3,-16,3,16,3,22,19,-22,19);
                Box(Rose,-17,-2,34,8,3,2.5);
                for(int j=-1;j<=1;j++)Stroke(Tan,2,j*11,11,j*12,17);
                Pop(q);
                for(int n=0;n<3;n++){
                    Box(n%2==0?Mint:Paper,r.X-31,151-11*n,62,12,5.9,2.5);
                    Stroke(Tan,2,r.X+18,153-11*n,r.X+18,160-11*n);
                }
            }
        }
        void Bath(double t,Moment m,Pup l,Pup r){
            Shape(Ocean,Line,3.6,true,48,134,56,178,63,172,165,172,271,172,274,181,279,134,253,125,76,126,48,134);
            Box(Paper,41,127,244,15,7.5,3.25);
            for(int j=0;j<10;j++)FoamDot(61+j*22,128+3*S(4.51*j+t),8+4*Abs(S(3.9*j)));
            var duck=Put(163,147+3*C(t*2.21),8*S(t*2.21));
            Oval(Honey,0,1,13,8,2.5);Oval(Honey,-9,-7,8,8,2.3);
            Box(0xF28C44,-22,-7,8,4,2,1.7);Dot(Line,-11,-9,1.5,1.5);Pop(duck);
            var p=m.stage=="night.rinseBai"?l:r;
            for(int j=-2;j<=2;j++)FoamDot(p.X+j*9,44+1.6*S(t*3.2+j),10-Abs(j)*2);
        }
        void Drops(string a,double t,Pup l,Pup r){
            for(int j=0;j<6;j++){
                double u=Frac(t*1.24+j*.36);
                if(u>.83)continue;
                int sign=j%2==0?-1:1;
                double x=164+sign*(114+26*u),y=a=="wash"||a=="clean"?128:74;
                var q=Put(x,y+(j/2)*13-18*S(PI*u),sign*49,.74,.74);
                Shape(Ocean,0x327184,1.9,true,0,7,-5,7,-6,3,0,-7,6,3,5,7,0,7);
                Pop(q);
            }
        }
    }
}
