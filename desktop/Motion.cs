using System;
using System.Drawing;
using System.Drawing.Drawing2D;

namespace TwoPups {
    public sealed partial class Ink {
        // Four timed beats recur in several scenes: look, invite, respond, settle.
        // Only the expression plays a loop. The activity, its stage and the ball
        // are snapshots of the real 3D game, even while the main window is hidden.
        string Stage(Moment m){
            if(m.act!="story")return m.act;
            switch(m.film){
                case "sneeze":return "foam";
                case "alive":return "clay";
                case "ocean":return "boat";
                default:return m.beat=="gift"?"parcel":"torch";
            }
        }
        void Move(Pup p,Moment m,string a,double t){
            int i=p.I,s=p.In;
            if((m.runners & (1<<i))!=0 && a!="sleep" && a!="nap")a="ball";
            double v=t+.23*i,k=S(v*3.18),u=Frac(t/7.8);
            double answer=Bell(u,.29+.095*i,.39+.095*i,.64,.8);
            double joy=Bell(u,.44+.058*i,.52+.058*i,.71,.82);
            double nod=S(4.7*v);
            double toy=m.toyCycle>=0?m.toyCycle:t/(a=="glider"?3.009:a=="foam"?2.856:2.54);
            double grasp=m.toyCycle>=0?Clip(m.toyGrip):1;
            int sender=(m.leader^(int)Math.Floor(toy))&1;
            double tickToy=Frac(toy);
            p.Inner(34,-39-2*k);
            p.Outer(36,-38+2*k);
            switch(a){
                case "greet":
                case "idle":{
                    p.Sitting=m.stage=="afternoon.free"||m.stage=="evening.quiet";
                    bool quiet=m.stage=="morning.window"||m.stage=="afternoon.sun";
                    if(quiet){
                        p.Look=-.82+.43*S(.73*v);p.LookY=-.79+.29*C(t);
                        p.Angle-=8+5*S(.81*v);p.HeadX=-3;
                        p.Face=joy>.5?Mood.Soft:Mood.Smile;
                        p.Flop=.29*S(v*4.2);
                        p.Inner(15,-35);p.Outer(14,-37+4*k);
                    }else{
                        p.Look=s*(.14+.78*answer);p.X+=s*4*answer;
                        p.Angle+=s*(6*answer+4*nod);p.HeadX+=s*3*answer;
                        p.Inner(34+18*answer,-37-13*answer-4*k);
                        double wave=a=="greet"?1:Bell(u,.01+.047*i,.08+.047*i,.18+.047*i,.26+.047*i);
                        p.Outer(37+11*wave,-36-wave*(36+11*S(t*11)));
                        p.Face=wave>.64||joy>.6?i==0?Mood.Wink:Mood.Joy:Mood.Smile;
                        p.Flop+=.28*wave;
                    }
                    break;
                }
                case "sleep":case "nap":{
                    p.X=164-s*52;p.Y=177;p.HeadY=-72-p.Breath*2.2;p.Angle=s*(9+1.3*p.Breath);
                    p.Look=.45*s;p.LookY=.6;p.Tail*=.12;p.Flop=-.09;
                    p.Face=Mood.Sleep;p.Inner(25,-42+1.1*p.Breath);p.Outer(25,-43);break;
                }
                case "wake":case "stretch":case "yawn":{
                    double h=Bell(Frac((t+.89*i)/6),.12,.34,.57,.9);
                    p.Angle=s*(15*h-7);p.HeadY-=5*h;p.Y+=5*(1-h);
                    p.Outer(42+4*h,-38-45*h);p.Inner(22+19*h,-41-39*h);
                    p.Face=h>.5?(a=="yawn"||i==0?Mood.Yawn:Mood.Squeeze):Mood.Soft;
                    p.Bounce=5+h*1.4;p.Flop=h*.24;p.LookY=-.75*h;break;
                }
                case "walk":case "chase":case "ball":case "disc":{
                    bool run=a!="walk";
                    double tick=t*(run?10.36:7.93)+2.71*i,step=S(tick),b=Abs(C(tick));
                    int sign=S(t*.69)>.0?1:-1;
                    p.Step=step;p.Bounce=(run?12.2:6.1)*b;
                    p.X=164-s*(run?54:59)+S(t*.69)*(run?14:12);
                    p.Angle=-sign*(run?7:4)+3*step;p.Turn=sign*(run?5.1:4);
                    p.Look=sign*.95;p.Flop=(run?.71:.28)*b;
                    p.Inner(31+10*step,-41-13*step);p.Outer(34-10*step,-39+13*step);
                    if(run)p.Face=i==m.leader?Mood.Joy:Mood.Focus;
                    else if(Bell(u,.2,.33,.58,.79)>.47&&i==1)p.Face=Mood.Joy;
                    if(a=="disc"){
                        p.Look=s*.7;p.Turn=5*s*p.Breath;
                        p.Inner(45,-55+18*step);p.LookY=-.45;
                    }
                    break;
                }
                case "fetch":case "sniff":case "duel":{
                    bool sniff=a=="sniff",duel=a=="duel";
                    double near=1-Clip(Abs(i-m.ball)*1.8),rise=Clip((m.height-.35)/1.09);
                    p.X=164-s*(duel?51:sniff?56:68);
                    p.HeadY+=(sniff?10:0)+near*2;p.Look=1.04*s;p.LookY=sniff?1:.85-1.5*rise;
                    p.Angle=s*((sniff?12:5)+2*k-3*rise);p.HeadX=s*(sniff?4:2);
                    p.Turn=s*(sniff?5:2+4*near);p.Flop+=rise*.62;
                    if(duel){
                        p.Inner(45,-42+3*k);p.Outer(3,-32+2*k);p.Face=i==m.leader?Mood.Puff:Mood.Focus;
                        p.X+=3*S(t*12);p.Turn=-s*(3+2*k);p.Step=k*.41;
                    }else if(sniff){
                        p.Outer(38,-38);p.Inner(40,-22+5*k);p.Face=k>.6?Mood.Oh:Mood.Smile;
                    }else{
                        p.Outer(31-25*near,-40+7*nod);p.Inner(41,-38-20*rise-2*near);
                        p.Face=near>.66?Mood.Joy:Mood.Smile;
                        p.Bounce=rise*(4+near*8);
                    }
                    break;
                }
                case "dance":case "paws":{
                    double beat=(m.bpm>0?m.bpm:103)*Tau/120,duo=S(t*beat);
                    int style=m.style&3;
                    double high=Bell(Frac(t*beat/Tau/3),.43,.55,.71,.9);
                    if(a=="paws")high=Bell(Frac(t/2.33),.18,.34,.48,.69);
                    double side=S(t*beat+i*(style==1?.5:style==2?PI:0));
                    double b=Math.Max(0,-C(t*beat+i*.57)),y=style==2?1.4:1;
                    p.X=164-s*61+side*(1-high)*10+s*high*5;
                    p.Turn=(style==3?s*9*duo:7*side)*(1-high);
                    p.Step=side*.91;p.Flop=b*.76;p.Bounce=(a=="paws"?7:12*y)*b;
                    p.Angle=-s*(6+7*duo);p.Look=s*(.6+.25*k);
                    p.Inner(42+14*high,-45+side*16-high*(24+side*16));
                    p.Outer(47+6*b,-56-25*side+(style==1?9:0));
                    p.Face=high>.64?Mood.Squeeze:i==1||duo>.25?Mood.Joy:Mood.Wink;
                    p.Open=.82+.17*S(t*beat*2);break;
                }
                case "lean":{
                    double phase=Frac(m.progress*2);
                    bool viewer=i==m.leader;
                    double near=viewer?Bell(phase,.07,.23,.67,.82):0;
                    double look=viewer?Bell(phase,.22,.34,.6,.69):0;
                    double point=viewer?0:Bell(phase,.47,.56,.73,.87);
                    p.X=164-s*(74-19*near);
                    p.HeadX=s*(4+7*look);p.HeadY+=3*look;
                    p.Angle=-s*(3+7*look+12*point);
                    p.Look=s*(.52+.46*near);p.LookY=-.27-.45*point;
                    p.Face=look>.84?Mood.Focus:point>.35?Mood.Oh:Mood.Smile;
                    p.Inner(29+18*near+4*point,-38-17*near-29*point);
                    p.Outer(33,-34-6*k);p.Flop=.22*nod;
                    break;
                }
                case "hug":case "flower":case "groom":{
                    double close=Bell(Frac(t/6.9),.06,.28,.68,.91);
                    bool meet=a=="flower"||a=="groom";
                    p.X=164-s*(meet?58:57-11*close);
                    p.Y+=i==0&& !meet?4*close:0;
                    p.Sitting=false;
                    p.Angle=s*(4+10*close)+1.7*nod;p.Look=s*.7;
                    p.HeadX=s*(i==0?1:-2)*close;p.HeadY+=(i==0&&!meet?8:-1)*close;
                    p.Face=close>.6?(i==0?Mood.Squeeze:Mood.Soft):Mood.Smile;
                    p.Inner(38+close*16,-39-3*nod);p.Outer(34-23*close,-38+1.2*k);
                    if(a=="flower"){
                        p.Face=i!=m.leader&&close>.3?Mood.Joy:Mood.Smile;
                        p.Inner(38+8*close,-41-6*close);p.LookY=.45;
                        if(m.keepsake=="garden"){
                            double hold=i==m.leader?1-Clip(m.pass):Clip(m.pass);
                            p.LookY=.31*(1-hold);p.Flop+=hold*.18;p.Angle+=s*5*hold;
                            p.Face=hold>.63?(i==0?Mood.Soft:Mood.Joy):Mood.Oh;
                        }
                    }
                    if(a=="groom"){
                        p.Inner(i==0?19:46,-41-(i==1?27+5*nod:0));p.LookY=.2;
                        if(i==0){p.Face=Mood.Soft;p.HeadY+=7;}
                    }
                    break;
                }
                case "book":case "atlas":{
                    double glance=Bell(Frac((t+i*.77)/8.2),.63,.71,.86,.96);
                    p.Sitting=true;p.X=164-s*53;p.Y-=3;p.Angle=s*(6+4*glance);
                    p.Look=s*(.45+.36*glance);p.LookY=.93-.81*glance;
                    p.Face=glance>.71?i==1?Mood.Joy:Mood.Oh:Mood.Smile;
                    p.Inner(23,-20+1.9*nod);p.Outer(14,-32+2*k);
                    p.HeadY+=3+1.8*k;p.Tail*=.65;break;
                }
                case "eat":case "share":case "serve":case "bow":case "bread":{
                    double bite=Bell(Frac((t+.84*i)/3.36),.07,.32,.47,.73);
                    p.X=164-s*59;p.HeadY+=3.8*bite;p.Angle=s*(6+3*nod);
                    p.LookY=.85-.33*bite;
                    p.Inner(25-15*bite,-37-27*bite);p.Outer(25,-36+2*k);
                    p.Face=bite>.75?Mood.Joy:bite>.17?Mood.Chew:Mood.Smile;
                    if(a=="share"||a=="bread"){
                        bool give=m.leader==i;
                        p.Inner(give?43:35,-46-12*answer);p.Outer(20,-41);
                        p.Face=!give&&joy>.18?Mood.Lick:Mood.Smile;
                        p.LookY=.5;p.Look=.9*s;
                    }else if(a=="bow"){
                        p.Inner(12,-41);p.Outer(12,-41);
                        p.HeadY+=7*bite;p.Face=Mood.Soft;
                    }else if(a=="serve"){
                        p.Inner(28,-37);p.Outer(28,-37);p.Face=Mood.Joy;p.Bounce=3+3*k;
                    }
                    break;
                }
                case "drink":case "juice":{
                    double clink=Bell(Frac(t/4.76),.08,.24,.39,.58);
                    p.Inner(25+17*clink,-47-6*clink);p.Outer(12,-36);
                    p.LookY=.52;p.Angle=5*s+2*nod;p.Face=clink>.5?Mood.Squeeze:Mood.Smile;
                    p.HeadX=s*4*clink;p.X=164-s*60;break;
                }
                case "cook":case "clean":case "clear":case "wash":case "pinball":{
                    p.X=164-s*59;p.LookY=.78;p.Look=s*(.47+.21*C(t));
                    p.Angle=s*7+3*nod;p.HeadY+=1+2.3*nod;
                    p.Inner(33+6*k,-35-7*nod);p.Outer(22,-33+3*nod);
                    if(i==0&&a=="cook")p.Inner(39+7*k,-49-5*nod);
                    p.Face=joy>.6?Mood.Wink:Mood.Smile;break;
                }
                case "crayon":case "clay":{
                    double draw=S(t*6.93-i*1.43),show=Ramp(m.progress,.83,.94);
                    double turn=Bell(m.progress,i==0?.28:.49,i==0?.32:.53,i==0?.36:.57,i==0?.4:.6);
                    p.X=164-s*59;p.HeadY+=4+1.9*draw-5*show;
                    p.Angle=s*(4+4*turn)+3*draw;p.Look=s*(.17+.66*turn+.18*draw);
                    p.LookY=1-show-.88*turn;
                    p.Inner(22+7*draw,-32+3*k-11*show);p.Outer(29,-29-3*nod-13*show);
                    if(a=="clay"){p.Inner(19,-36-3*k);p.Outer(19,-35+3*k);}
                    p.Face=show>.4?Mood.Joy:i==0&&turn<.25?Mood.Focus:Mood.Smile;break;
                }
                case "tug":{
                    double pull=m.toyCycle>=0?m.toyForce:S(t*3.18);
                    double strain=s*pull*grasp;
                    p.X=164-s*66+7*pull*grasp;p.Turn=-s*(4+6*strain);
                    p.Inner(42-3*strain,-36-4*pull);p.Outer(28+3*strain,-36+5*strain);
                    p.Flop=.27*S(6.1*v-.42)+.24*strain;p.LookY=.53-.3*strain;
                    p.HeadY+=3*strain;p.Tail*=.62;
                    p.Face=Math.Abs(pull)<.16?Mood.Smile:strain<0?Mood.Focus:Mood.Puff;
                    p.Step=.18*k;break;
                }
                case "concert":case "plants":case "tidy":{
                    p.Angle=4*k;p.LookY=.49;p.Inner(24,-38+3*nod);p.Outer(19,-33+3*k);
                    if(a=="concert"){
                        if(i==0){p.Outer(13+9*k,-36);p.Inner(13+8*k,-36);p.Face=Mood.Joy;p.Step=.43*k;}
                        else{p.Inner(14,-34+4*nod);p.Outer(32,-49);p.Face=Mood.Soft;}
                    }else if(i==0){
                        p.Inner(20+9*k,-37);p.Outer(10,-42);
                    }
                    break;
                }
                case "brush":case "shower":case "shake":case "foam":{
                    double sw=S(t*(a=="shake"?12.6:7.6)+2*i);
                    p.Flop=.53*sw;p.Angle=sw*(a=="shake"?15:6);
                    p.HeadX=sw*(a=="shake"?6:2);
                    p.Inner(22+sw*4,-44-3*nod);p.Outer(31,-36+5*nod);
                    if(a=="brush"){p.Inner(29+sw*4,-59);p.Face=Mood.Squeeze;}
                    if(a=="shower"||a=="shake"){p.Face=Mood.Soft;p.Tail*=.39;}
                    if(a=="foam"){
                        double pass=Ramp(tickToy,.656,.956);
                        double mine=(i==sender?1-pass:pass)*grasp;
                        double reach=i==sender?0:Bell(tickToy,.26,.43,.52,.72)*grasp;
                        p.X=164-s*68;
                        p.Face=mine>.65?Mood.Oh:reach>.32?Mood.Joy:Mood.Smile;
                        p.LookY=-.61+.81*mine;p.Look=s*.66;p.Flop+=reach*.414;
                        p.Inner(35+11*mine+12*reach,-42-5*mine-34*reach);
                        p.Outer(35+11*reach,-39-26*reach);p.Bounce=(i==1?10:7)*reach;
                    }
                    break;
                }
                case "torch":case "parcel":case "boat":case "glider":case "chart":
                case "call":case "party":case "bye":case "hello":{
                    p.X=164-s*65;p.LookY=a=="chart"||a=="glider"?-.87:.33;
                    p.Angle=s*(7+4*k);p.Inner(37,-39-5*nod);p.Outer(41,-37);
                    p.Face=m.beat=="boo"||a=="call"?Mood.Oh:joy>.5?Mood.Squeeze:Mood.Joy;
                    if(a=="boat"&&m.keepsake=="boat"){
                        double hold=i==m.leader?1-Clip(m.pass):Clip(m.pass);
                        p.Face=hold>.69?Mood.Puff:hold>.35?Mood.Oh:Mood.Joy;
                        p.LookY=.21+.36*hold;p.Flop+=hold*.17;p.Inner(42+6*hold,-44-7*hold);
                    }
                    if(a=="chart"){p.Inner(42,-67+11*nod);p.Step=.46*k;}
                    if(a=="glider"){
                        double z=Ramp(tickToy,.246,.844),arc=S(PI*z);
                        double offer=i==sender?Bell(tickToy,.09,.22,.32,.47):Bell(tickToy,.56,.73,.86,.96);
                        p.X=164-70*s;
                        p.Inner(42+7*offer,-51-23*offer);
                        p.Outer(37+9*arc,-38-19*offer);p.LookY=.42-1.32*arc;
                        p.Angle+=s*6*offer;p.Flop=.17*k+.329*arc;p.Tail*=.78+.357*offer;
                        p.Bounce=4*offer;p.Face=arc>.53?Mood.Oh:offer>.51?Mood.Joy:Mood.Smile;
                    }
                    if(m.beat=="boo"){
                        double surprise=Bell(m.progress,.04+i*.12,.12+i*.12,.17+i*.12,.285+i*.12);
                        p.Bounce=(i==1?13:8)*surprise;p.Flop+=.599*surprise;
                        p.Outer(45,-41-38*surprise);p.Angle+=s*8*surprise;
                    }
                    if(a=="call"&&i==0)p.Outer(42,-67);
                    if(a=="bye"||a=="hello")p.Outer(47,-71+12*nod);
                    break;
                }
            }
            if(m.pet>.01&&!m.Still&&a!="sleep"&&a!="nap"){
                p.Angle+=p.In*7*S(m.pet*PI);
                if(m.pet>.39)p.Face=i==0?Mood.Squeeze:Mood.Joy;
            }
        }
    }
}
