using System;
using System.Drawing;

namespace TwoPups {
    public sealed partial class Ink {
        void Bench(int color=0xE5A76D){
            Box(color,50,147,228,25,11,3.2);
            Box(0xFFDFAD,48,141,232,19,9,3.2);
            Stroke(0xBB774F,2.1,77,166,137,166);
            Dot(0xBB774F,146,166,3.2,1.4);Stroke(0xBB774F,2.1,225,166,242,166);
        }
        void Toast(double x,double y,double scale,double angle){
            var q=Put(x,y,angle,scale,scale);
            Shape(0xD78F4B,Line,3.3,true,
                -13,-2,-21,-7,-16,-17,-10,-17,-6,-20,8,-21,14,-16,
                21,-11,19,-4,14,-2,13,5,15,14,10,15,5,17,-11,16,-12,15,-14,10,-12,3,-13,-2);
            Shape(0xFFE5AC,0,0,true,
                -9,-4,-16,-10,-10,-15,-3,-15,12,-16,18,-9,10,-4,9,6,11,12,7,12,-8,11,-11,15,-9,-4);
            Heart(1,-1,.54,-7,0xF87C66);Pop(q);
        }
        void Platter(double x,double y,int meal,int i,double scale=1){
            var q=Put(x,y,0,scale,scale);
            Oval(i==0?Mint:0xFFAF96,0,4,30,9.8,3.2);
            Oval(Paper,0,1,30,8.4,2.7);
            if(meal==0){
                Toast(-5,-7,.78,-11);
                Oval(0xFFF9E1,11,-3,9.4,6,2.1);Dot(Honey,12,-4,4.7,3.5);
            }else if(meal==1){
                Oval(Paper,-4,-5,17,12,2.6);
                Shape(0xFFCC61,Line,2.6,true,-18,-3,-16,-22,11,-21,16,-5,19,1,-10,9,-18,-3);
                Arc(0xDA5546,2.7,-9,-8,-5,-1,3,-12,7,-7);
                for(int j=0;j<3;j++)Oval(0x84AF5E,15+j*3,-4-4*(j%2),4.5,4,1.5);
            }else{
                var drum=Put(-3,-9,26);
                Stroke(Line,9,-14,0,10,0);Stroke(Paper,5,-14,0,10,0);
                Oval(Paper,-15,0,3.6,5.8,2);
                Oval(0xCF6D45,5,0,13,10,2.5);
                Arc(0xFFBD6D,3.2,0,-5,4,-8,10,-7,12,-3);Pop(drum);
                Oval(0x8BBB60,16,-6,6,6,2);Oval(0xEE6850,18,-1,5,4,2);
            }
            Pop(q);
        }
        void Mug(double x,double y,double angle,int side,bool juice,double clink){
            var q=Put(x,y,angle,side,1);
            Oval(-1,-14,1,10,9,4.9);
            Oval(-1,-14,1,10,9,2,Paper);
            Shape(juice?0xFFB23C:side>0?Mint:0xFFAF91,Line,3.3,true,
                -14,-11,-13,-2,-14,12,-9,15,-4,18,7,17,10,15,14,12,13,-3,14,-11,7,-15,-7,-15,-14,-11);
            Oval(juice?Honey:Paper,0,-11,14,4.2,2.7);
            if(juice){
                Oval(0xF68B31,8,-15,7.7,7,1.9);
                Stroke(Paper,1.8,1,-15,15,-15);Stroke(Paper,1.8,8,-21,8,-9);
                Lines(Line,3,-4,-12,-9,-26,-15,-27);
            }else Heart(0,3,.48,5,Paper);
            Arc(Paper,2.1,-9,-3,-9,2,-9,4,-8,7);Pop(q);
        }
        void Pot(double t){
            var q=Put(164,144);
            for(int j=-1;j<=1;j+=2)Box(0x925236,j>0?26:-47,-19,21,9,4.3,3);
            Shape(0xF38B60,Line,3.4,true,-34,-20,-33,9,-21,12,0,12,23,13,36,5,34,-20,22,-27,-20,-27,-34,-20);
            Oval(0xFFCE72,0,-20,34,8.6,3.3);
            for(int n=-1;n<=1;n++){
                double b=2.5*S(t*4.5+n*3.1);
                Oval(n==0?0xE36B4C:0x87B85F,17*n,-20+b,5,4,1.6);
            }
            Stroke(0xFFE0B7,3.4,-24,-7,-19,1);Heart(3,-2,.65,0,Paper);
            Pop(q);
        }
        void Stack(double x,double y,int n,int color){
            for(int j=0;j<n;j++)Oval(j==n-1?Paper:color,x,y-j*5,26,6,2.5);
        }
        void FoamDot(double x,double y,double r){
            Dot(0xD7F6F5,x,y,r,r,200);Oval(-1,x,y,r,r,1.7,0x568899);
            Arc(Milk,2.2,x-.58*r,y-.28*r,x-.49*r,y-.57*r,x-.19*r,y-.63*r,x,y-.68*r);
        }
        void Kitchen(string a,double t,Moment m,Pup l,Pup r){
            if(a!="serve"&&a!="juice"&&a!="drink"&&a!="bread")Bench();
            switch(a){
                case "cook":{
                    var q=Put(l.X-3,42+1.4*l.Breath,-11+2*C(t));
                    Shape(Paper,Line,3.25,true,
                        -17,8,-22,3,-29,-1,-24,-11,-22,-16,-16,-17,-11,-15,
                        -9,-26,9,-25,11,-15,24,-18,30,-3,18,5,17,9,18,16,14,15,3,13,-5,15,-15,17,-18,16,-16,12,-17,8);
                    Arc(Tan,2.2,-16,8,-10,6,10,5,17,7);Pop(q);
                    Pot(t);Steam(165,110,t);break;
                }
                case "eat":case "bow":case "share":
                    Platter(l.X,149,m.meal,0);Platter(r.X,149,m.meal,1);break;
                case "serve":
                    Platter(l.X,135+3*S(t*3.18),m.meal,0);
                    Platter(r.X,135+3*S((t+.23)*3.18),m.meal,1);break;
                case "clear":
                    Stack(164,149,4,Mint);break;
                case "wash":case "clean":{
                    Box(0x8DC7D2,95,130,138,27,13,3.1);
                    Box(0xCBEFEB,91,129,146,10,5,2.9);
                    for(int j=0;j<7;j++)FoamDot(109+j*17,131-3*S(3.7*t+j),8+(j%3));
                    break;
                }
                case "pinball":{
                    Box(0x457B85,90,110,148,47,11,3.4);
                    for(int n=-1;n<=1;n++)Oval(0xFCCC69,164+n*29,128-6*(n%2),5,5,1.9);
                    for(int n=-1;n<=1;n+=2)Stroke(0xFF947F,6,164+n*18,149,164+n*4,149-6*S(5*t*n));
                    Oval(Milk,164+43*C(4*t),130+11*S(7*t),5,5,1.9);break;
                }
            }
        }
        void Serve(string a,double t,Moment m,Pup l,Pup r){
            if(a=="eat"){
                foreach(var p in new[]{l,r}){
                    PointF hand=p.Near;
                    double bite=Bell(Frac((t+.84*p.I)/3.36),.07,.32,.47,.73);
                    double x=hand.X+6*p.In*(1-bite)-9*p.In*bite;
                    double y=hand.Y+11*(1-bite)-12*bite;
                    Stroke(Line,6,hand.X,hand.Y,x,y);Stroke(Tan,3.3,hand.X,hand.Y,x,y);
                    Oval(0xE8D4BF,x,y,6.6,4.2,2.3);
                    if(bite<.85&&bite>.12)Dot(Honey,x,y-2,5,2.8);
                }
            }else if(a=="cook"){
                var s=l.Near;
                Stroke(Line,8,s.X-9,s.Y-11,164+5*S(t*3),127);
                Stroke(Tan,4.3,s.X-9,s.Y-11,164+5*S(t*3),127);
                Dot(Tan,164+5*S(t*3),127,5,3.2);
                var q=Put(r.Near.X,r.Near.Y+2,31+12*S(t*3.2));
                for(int j=-1;j<=1;j++)Stroke(0x609548,4,j*3,-4,6*j,-22+4*Abs(j));
                Shape(0xFE8B32,Line,2.6,true,-8,-7,-8,-14,8,-15,8,-7,6,6,2,14,0,15,-4,10,-8,0,-8,-7);
                Pop(q);
            }else if(a=="share"||a=="bread"){
                var from=m.leader==0?l:r;
                double x=from.Near.X+from.In*13,y=from.Near.Y-13;
                if(a=="bread"||m.meal==0)Toast(x,y,.87,-11);
                else Platter(x,y+6,m.meal,from.I,.8);
                Heart(164,43+3*C(t),.7,8);
            }else if(a=="juice"||a=="drink"){
                double clink=Bell(Frac(t/4.76),.08,.24,.39,.58);
                foreach(var p in new[]{l,r})
                    Mug(p.Near.X+2*p.In,p.Near.Y-1,-p.In*(10-8*clink),p.In,a=="juice",clink);
                Glint(164,95,10*clink);
            }else if(a=="clear"){
                foreach(var p in new[]{l,r})Stack(p.Near.X,p.Near.Y-3,2,Mint);
            }else if(a=="clean"){
                var dish=Put(r.Near.X-6,r.Near.Y,-21+S(t*3.17)*8);
                Oval(Paper,0,0,18,20,3);Oval(-1,0,0,13,14,2,Teal);
                Arc(Mint,3,-9,-3,-7,-7,-5,-8,-3,-8);Pop(dish);
                Box(Honey,l.Near.X-11,l.Near.Y-8,24,13,4,2.5);
                Glint(200,115,6);
            }else if(a=="wash"){
                for(int j=0;j<4;j++)FoamDot(142+j*15,138+5*C(t*3.1+j),6);
            }
        }
        void WorkTable(string a,double t,Moment m,Pup l,Pup r){
            Bench(0xB77956);
            foreach(var p in new[]{l,r}){
                int dye=p.I==0?0xE87252:Teal;
                if(a=="crayon"){
                    var f=Put(p.X,146-16*Ramp(m.progress,.81,.96),-4*p.In);
                    Box(Milk,-28,-22,56,37,2,2.4,0x663A2C);
                    if(m.progress>.12)Oval(p.I==0?0xFFE3C7:0xBEE2D3,0,-5,14,10,2,dye);
                    if(m.progress>.29){
                        for(int j=-1;j<=1;j+=2){
                            Oval(Paper,10*j,-14,4,4,1.8,dye);Dot(dye,6*j,-5,2,2);
                        }
                    }
                    if(m.progress>.55)Arc(dye,2.2,-4,-2,-1,2,1,1,4,-2);
                    if(m.progress>.71)Heart(17,2,.42,-11);Pop(f);
                }else{
                    Box(Tan,p.X-29,143,58,11,5,2.6);Oval(0xFFE29C,p.X,143,28,6,2.6);
                    var q=Put(p.X,140,-3*C(t*3.6));
                    double k=Ramp(m.progress,.08,.55);
                    int clay=p.I==0?0xDA8D68:0xC48268;
                    Oval(clay,0,-4-6*k,18-2*k,8+5*k,2.7);
                    if(k>.36){
                        double ear=Ramp(m.progress,.37,.64);
                        for(int j=-1;j<=1;j+=2)Oval(clay,j*8,-19*k-7*ear,5,4+5*ear,2.5);
                        Oval(clay,0,-18*k,13,10,2.7);
                        if(m.progress>.55){
                            for(int j=-1;j<=1;j+=2)Dot(Line,5*j,-18*k,1.6,1.8);
                            Arc(Line,1.8,-2,-15,-1,-12,1,-12,2,-15);
                        }
                    }
                    Pop(q);
                }
            }
        }
        void Make(string a,double t,Moment m,Pup l,Pup r){
            if(a=="crayon"&&m.progress<.9){
                foreach(var p in new[]{l,r}){
                    var q=Put(p.Near.X,p.Near.Y,26*p.In+9*S(t*3.7));
                    Box(p.I==0?Rose:Teal,-4,-17,8,27,2,2.1);
                    Box(Paper,-4,-10,8,9,1,1.6);Poly(Honey,Line,1.9,-4,10,0,17,4,10);Pop(q);
                }
            }
            if(m.progress>.8)Glint(164,94+3*C(t),9);
        }
    }
}
