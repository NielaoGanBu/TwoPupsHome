using System;
using System.Drawing;
using System.Drawing.Drawing2D;

namespace TwoPups {
    public sealed partial class Ink {
        partial void Behind(Moment m,string a,double t,Pup l,Pup r){
            if(a=="sleep"||a=="nap"){
                Dot(Shadow,164,165,121,11,42);
                Shape(a=="nap"?0xF4C599:0xC1B6DB,Line,3.6,true,
                    57,133,36,123,49,60,69,55,95,45,130,54,160,55,
                    177,56,226,40,253,54,279,66,290,124,266,146,241,166,77,170,57,133);
                Arc(Paper,3,69,74,74,56,103,56,111,60);
                if(a=="sleep"){
                    var q=Put(51,58+3*S(.92*t),-17+4*C(t));
                    Shape(Honey,Line,3,true,11,-21,-5,-17,-5,7,13,9,19,11,23,7,27,6,24,23,-3,25,-13,13,-25,-1,-14,-24,11,-21);
                    Arc(Line,2.4,-11,4,-10,6,-8,7,-6,6);Pop(q);
                    Glint(91,38+2*S(t),7);Glint(267,86,6,Mint);
                }
            }
            if(a=="lean"){
                if(m.minute>=1140||m.minute<390){
                    Glint(166,23+3*C(t),9);Glint(57,33,6);Glint(251,20,7);
                }else{
                    Dot(Ocean,159,22,23,9);Dot(Ocean,151,17,11,9);
                    Dot(Paper,160,19,20,6);Dot(Paper,151,15,8,7);
                }
            }
        }
        void Quilt(Moment m,string a,double t,Pup l,Pup r){
            int cover=a=="sleep"?0x88A8D5:0xF5AE88;
            int trim=a=="sleep"?0xC4D7EB:0xFFE1B6;
            var q=Put(164,146+1.5*l.Breath);
            Shape(cover,Line,3.9,true,
                -119,7,-110,-34,-82,-28,-54,-27,-31,-27,-20,-21,3,-24,48,-29,102,-37,115,-5,
                121,6,128,25,104,27,69,32,23,24,-6,27,-51,31,-85,24,-103,27,-120,27,-128,22,-119,7);
            Shape(trim,Line,3.3,true,
                -113,-5,-111,-14,-101,-27,-82,-28,-42,-30,-25,-21,0,-25,
                38,-32,98,-40,111,-12,114,-6,112,2,102,-2,62,-13,34,0,0,-1,
                -31,1,-64,-12,-96,-1,-106,3,-113,0,-113,-5);
            Arc(Paper,2.7,-102,-10,-76,-23,-36,-8,-11,-10);
            Arc(Paper,2.7,16,-12,46,-12,69,-23,100,-13);
            for(int j=-2;j<=2;j++){
                double x=j*41,y=12+3*C(2.61*j);
                if(j==0)Heart(x,y,.64,8,0xFA806A);
                else if(a=="sleep")Glint(x,y,6,0xFFF1A4,j*8);
                else Daisy(x,y,.43,j*15);
            }
            Pop(q);
            foreach(Pup p in new[]{l,r}){
                var arm=Put(p.X,126+p.Breath*1.7,p.Angle*.6);
                for(int s=-1;s<=1;s+=2){
                    var hand=Put(24*s,0,s*9);
                    Shape(p.Fur,Line,3.6,false,-12,-5,-17,4,-9,13,-1,12,9,14,17,4,12,-4);
                    Arc(Line,1.9,-4,6,-4,8,-4,10,-4,11);Pop(hand);
                }
                Pop(arm);
            }
            double rise=Frac(t/3.96);
            for(int n=0;n<2;n++){
                double z=Frac(rise+n*.5);
                var f=Put(251+18*z+S(5*z)*8,64-z*46,-18+z*35,.52+.56*z,.52+.56*z);
                if(z<.96){
                    Lines(Paper,6,-6,-6,6,-6,-6,6,6,6);
                    Lines(0x5C6089,3.5,-6,-6,6,-6,-6,6,6,6);
                }
                Pop(f);
            }
        }
        void Book(string a,double t){
            var q=Put(164,138+1.45*C(2*t));
            bool map=a=="atlas";
            int cover=map?0xCF714E:Teal;
            // A spine, two stacks of paper and a leaf that curls over the fold.
            Shape(cover,Line,3.6,true,
                -67,-23,-49,-26,-17,-23,0,-16,16,-22,48,-29,66,-24,
                69,-12,65,15,64,24,40,19,16,23,0,30,-12,25,-50,20,-65,24,-66,16,-68,-10,-67,-23);
            for(int sign=-1;sign<=1;sign+=2){
                var page=Put(0,0,0,sign,1);
                Shape(Paper,Line,2.8,true,
                    0,-20,12,-31,46,-34,60,-29,62,-24,61,8,60,18,38,14,13,20,0,24,0,17,0,-10,0,-20);
                Arc(0xD6AC77,1.8,4,18,24,13,39,10,58,13);
                if(map){
                    Box(0x86C8D8,12,-21,38,25,4,2.1,Line);Dot(Honey,21,-13,4.8,4.8);
                    Spot(0x69986C,13,2,17,-5,24,-10,32,-3,38,-17,45,-9,49,2,42,2,20,2,13,2);
                }else if(sign>0){
                    for(int i=0;i<3;i++)Arc(0xBFA689,2.5,10,-11+i*7,18,-14+i*7,32,-16+i*7,47-i*4,-15+i*7);
                }else{
                    Heart(31,-6,.74,-7);Glint(44,-16,4);Glint(16,-10,4);
                }
                Pop(page);
            }
            double u=Frac(t/5.4);
            if(u>.78){
                double z=Ease((u-.78)/.22),dx=55*C(PI*z),dy=-18*S(PI*z);
                Shape(0xFFF7DB,0x73513A,2.25,true,0,-20,dx*.56,-38+dy,dx*.85,-34+dy,dx,-28+dy,
                    dx,0,dx,9+dy,dx,19+dy,dx*.81,12+dy,dx*.29,11,0,24,0,10,0,-7,0,-20);
            }
            Pop(q);
        }
        static readonly int[] ThreadPalette={0xDA5746,0x29887D,0x5C76B9,0xECA032,0xBD5F92};
        static int ThreadColor(Moment m,int fallback){
            return m.thread>=0&&m.thread<ThreadPalette.Length?ThreadPalette[m.thread]:fallback;
        }
        void Daisy(double x,double y,double scale,double angle,int colour=-1){
            var q=Put(x,y,angle,scale,scale);
            for(int n=0;n<7;n++){
                var p=Put(0,0,n*360.0/7);
                Oval(colour==-1?Paper:colour,0,-10,5.2,8,2,0x805333);Pop(p);
            }
            Oval(Honey,0,0,6.8,6.8,2.1);Pop(q);
        }
        partial void Between(Moment m,string a,double t,Pup l,Pup r){
            switch(a){
                case "sleep":case "nap":Quilt(m,a,t,l,r);break;
                case "book":case "atlas":Book(a,t);break;
                case "lean":{
                    double dir=m.leader==0?1:-1;
                    double turn=Bell(Frac(m.progress*2),.15,.25,.39,.46);
                    bool night=m.minute>=1140||m.minute<390;
                    var q=Put(164,night?76:87,0,dir,1);
                    double floor=night?94:83;
                    for(int j=-1;j<=1;j++){
                        Stroke(Line,7,0,15,25*j,floor);
                        Stroke(j==0?Teal:Tan,3.2,0,15,25*j,floor);
                    }
                    Box(Teal,-10,7,20,15,6,3.5);
                    var lens=Put(0,0,-(night?21:6)-2.4*turn*S(4.86*t));
                    Box(Tan,-34,-5,23,10,3,3.1);
                    Box(0x46405B,-39,-7,8,14,3,3);
                    Box(Honey,-18,-10,48,20,6,3.4);
                    Stroke(Paper,2.8,-9,-5,15,-5);
                    Box(Teal,20,-13,12,26,4,3.3);
                    Oval(Ocean,32,0,5,12,3.2);Dot(Paper,32,-4,2,3);
                    Pop(lens);Oval(Tan,0,10,6,6,2.7);Dot(Honey,1,9,2.8,2.8);
                    Pop(q);break;
                }
                case "flower":{
                    double u=Frac(t/7.8),k=Bell(u,.29,.46,.61,.8);
                    if(m.keepsake=="garden")k=Clip(m.pass);
                    var q=Put(164+(m.leader==0?1:-1)*(k*25-12),135,8*S(t*1.58));
                    Stroke(Line,6,1,15,-2,-26);Stroke(0x6E9562,3.6,1,15,-2,-26);
                    Shape(0x91BF75,Line,2.6,true,0,1,3,-9,11,-13,20,-10,16,-1,10,3,0,1);
                    Daisy(-2,-24,.98,t*14,ThreadColor(m,Paper));Pop(q);break;
                }
                case "groom":{
                    PointF b=r.Near;
                    var q=Put(b.X-8,b.Y,-45+8*S(t*4.7));
                    Stroke(Line,10,0,7,-22,-10);Stroke(Tan,5,0,7,-22,-10);
                    Box(0xF3B069,-37,-18,30,15,6,3);
                    for(int n=0;n<5;n++)Stroke(Line,2.6,-32+n*5,-4,-32+n*5,1);
                    Pop(q);break;
                }
                case "concert":case "plants":case "tidy":HomeTools(a,t,l,r);break;
                case "tug":case "call":case "hello":case "party":case "bye":case "torch":case "parcel":case "boat":
                    OtherToys(a,t,m,l,r);break;
                case "shower":Bath(t,m,l,r);break;
                case "crayon":case "clay":WorkTable(a,t,m,l,r);break;
                case "eat":case "serve":case "bow":case "cook":case "share":case "bread":case "drink":case "juice":
                case "clean":case "clear":case "wash":case "pinball":Kitchen(a,t,m,l,r);break;
            }
        }
        partial void InFront(Moment m,string a,double t,Pup l,Pup r){
            if(a=="eat"||a=="serve"||a=="cook"||a=="share"||a=="bread"||a=="drink"||a=="juice"||a=="wash"||a=="clean"||a=="clear")
                Serve(a,t,m,l,r);
            if(a=="crayon"||a=="clay")Make(a,t,m,l,r);
            if(a=="fetch"||a=="sniff"||a=="duel"||a=="ball"||a=="disc"||a=="foam"||a=="glider"||a=="brush"||a=="chart")
                Play(a,t,m,l,r);
            else if(m.runners!=0 && !String.IsNullOrEmpty(m.rolling) && a!="nap" && a!="sleep")
                Ball(164+Clip(m.ball)*148-74,Math.Max(42,159-(m.height-.24)*43),t*247,.86);
        }
        partial void Air(Moment m,string a,double t,Pup l,Pup r){
            double u=Frac(t/7.8);
            if(a=="dance"||a=="concert"||a=="plants"){
                double freq=(m.bpm>0?m.bpm:103)*Tau/120;
                for(int j=0;j<3;j++){
                    double v=Frac(t/(a=="plants"?5:3.02)+j/3.0);
                    double x=j==0?42:j==1?283:161;
                    double y=j==2?41:79;
                    int tint=j==0?Teal:j==1?0xD85658:0x9F70BA;
                    Note(x+8*S(Tau*v+j),y-v*(j==2?27:53),.28+.82*S(PI*v),18*S(Tau*v+j),j==m.leader?ThreadColor(m,tint):tint);
                }
                if(a=="dance"&&S(t*freq)>.21){Glint(38,139,6);Glint(289,106,7,0xFFCD5C,14);}
            }
            if(a=="paws"){
                double z=Bell(Frac(t/2.33),.23,.355,.49,.62);
                if(z>.03){
                    Glint(161,76,12*z);
                    for(int j=-1;j<=1;j+=2)Stroke(Paper,3,164+j*4,74,164+j*12*z,64);
                }
            }
            if(a=="idle"||a=="greet"){
                double z=Bell(u,.41,.55,.67,.76);
                if(m.stage=="morning.window"||m.stage=="afternoon.sun"){
                    double x=43+6*C(1.26*t),y=70+12*S(.85*t);
                    var k=Put(x,y,11+S(t)*9);
                    for(int s=-1;s<=1;s+=2){
                        var wing=Put(0,0,-24*s);
                        Oval(s>0?Honey:0xFAA76B,(7+3*S(t*6))*s,-3,7,9,2.1);
                        Pop(wing);
                    }
                    Stroke(Line,3.5,0,-5,0,6);Pop(k);
                }else{
                    Heart(166,44-u*32,z,-10);
                    if(u<.23){Glint(42,70,7);Glint(281,55,8.3);}
                }
            }
            if(a=="hug"||a=="flower"){
                double v=Frac(t/3.75);
                Heart(152+19*v,44-29*v,.45+.63*S(PI*v),-12);
                if(v>.28)Heart(183+6*v,54-24*v,.59*S(PI*(v-.28)/.72),17);
            }
            if(a=="chase"||a=="ball"||a=="disc"){
                for(int j=-1;j<=1;j+=2)Arc(Paper,3.8,164+118*j,142,164+132*j,140,164+133*j,139,164+141*j,136);
            }
            if(a=="stretch"||a=="wake"||a=="yawn"){
                Glint(42,69+5*S(t),9);Glint(283,98+5*C(t),6);Glint(174,38+3*C(t),8);
            }
            if(a=="shake"||a=="wash"||a=="shower"||a=="clean")Drops(a,t,l,r);
        }
    }
}
