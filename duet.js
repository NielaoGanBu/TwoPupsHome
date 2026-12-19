// Each encounter is planned once from the actual poses, before anyone moves.
function encounter(from,id,day,serial=0) {
  const [a,b]=from, gap=dist(a,b);
  const bearing=atan2(b.x-a.x,b.z-a.z);
  const attention=cos(bearing-a.r)-cos(bearing+PI-b.r);
  const key=Math.round(7*a.x-11*b.z+5*(b.x-a.z)+3*gap+a.r*9-b.r*4)+day*13+id*7;
  const leader=(abs(attention)>.32?+(attention<0):+(a.x>b.x))^((key+serial)&1);
  return {leader,style:wrap(key+serial,4),accent:wrap(key*13+serial*7,23)/23,
    side:(sin(a.r-b.r+.21)<0?-1:1)*(serial%2?-1:1),giver:day%2,
    familiar:gap<1.52 && cos(bearing-a.r)+cos(bearing+PI-b.r)>-.17,serial};
}

function stageFor(base,act,v) {
  const [a,b]=base.pair;
  const cx=clamp((a.x+b.x)*.5,.72,1.75),cz=clamp((a.z+b.z)*.5,2.46,3.13);
  const swap=a.x>b.x,heading=clamp(atan2((b.z-a.z)*(swap?-1:1),abs(b.x-a.x)+.1),-.64,.64);
  const angle=heading*.48+.225*(v.accent-.5);
  const spread=act==='fetch'?clamp(1.171+.113*dist(a,b),1.227,1.578):
    act==='dance'?clamp(.724+.091*dist(a,b),.796,1.095):.559;
  return [0,1].map(i=>{
    const side=signOf(i)*(swap?-1:1),h=side*spread;
    return pos(cx+h*cos(angle),cz+h*sin(angle),-angle-side*(act==='fetch'?.81:act==='dance'?.215:.173))
  });
}
function dancePose(a,b,i,u,v,duration) {
  const start=i?b:a, lead=v.leader===i, s=signOf(i);
  const cx=(a.x+b.x)*.5,cz=(a.z+b.z)*.5;
  const initial=atan2(b.z-a.z,b.x-a.x);
  const beat=TAU*u*max(4,Math.round(duration/(v.bpm?120/v.bpm:v.style===2?1.32:1.53)));
  const open=bell(u,0,.087,.926,1),join=bell(u,.105,.247,.745,.9);
  const link=bell(u,.182,.272,.716,.799),arc=ramp(u,.24,.76);
  // Full wheel, out and back, lateral steps, or alternating solo turns.
  const path=[TAU*arc,PI*(ramp(u,.24,.489)-ramp(u,.524,.76)),
    .64*sin(arc*TAU),.394*sin(beat*.5)*join][v.style]*v.side;
  const cross=initial+path;
  const solo=lead?bell(u,.006,.055,.166,.267):bell(u,.706,.806,.914,.997);
  const flourish=v.style===3?v.side*(lead?1:-1)*TAU*ramp(u,lead?.009:.769,lead?.197:.979):0;
  const rhythm=beat-(lead?0:PI*.476);
  const offset=.089*sin(beat*.5)*open+(v.style===2?.181*sin(beat)*join:0);
  const radius=mix(dist(a,b)*.5,.571+.009*cos(beat),join)+.069*open*sin(rhythm)*(1-join);
  const face=PI*.5-initial-(i?PI:0);
  const yaw=turn(start.r,face,join)-path+flourish+.178*sin(rhythm)*open*(1-join);
  return {x:cx+s*radius*cos(cross)-offset*sin(cross),z:cz+s*radius*sin(cross)+offset*cos(cross),
    r:yaw,beat,rhythm,solo,open,hold:link,lead,style:v.style};
}
function footTrack(a,b,i,k,u,v,duration) {
  const count=2*max(11,Math.round(duration*(v.style===1?3.06:2.67)));
  const side=signOf(k),cycle=u*count,phase=wrap(cycle-k-(i===v.leader?0:.425),2);
  const first=cycle-phase, swing=smooth(phase-1);
  function landing(at) {
    const d=dancePose(a,b,i,clamp(at/count),v,duration);
    return {x:d.x+side*.226*cos(d.r)+.054*sin(d.r),
      z:d.z-side*.226*sin(d.r)+.054*cos(d.r),yaw:d.r};
  }
  const left=landing(first+.5),right=landing(first+2.5);
  const step=sin(PI*swing)*bell(u,0,.048,.943,1);
  const tap=(i===v.leader?1:.62)*(v.style===2?.126:.031)*step*side;
  const yaw=turn(left.yaw,right.yaw,swing);
  return {x:mix(left.x,right.x,swing)+tap*cos(yaw),z:mix(left.z,right.z,swing)-tap*sin(yaw),
    lift:(i===v.leader?.099:.064)*step,yaw,swing:step,planted:phase<=1};
}
// Plant in world coordinates during a curved run. The next footprint is a
// sample of the same path, so the outside leg travels farther on a bend.
function strideOnCurve(t,length,i,rate,at,amount){
  return [0,1].map(k=>{
    const pace=t*rate,phase=wrap(pace-k-i*.41,2),s=smooth(phase-1);
    const lift=sin(s*PI);
    function mark(step){
      const p=at(clamp((pace-phase+step)/rate,0,length));
      return {x:p.x+.225*signOf(k)*cos(p.r)+.052*sin(p.r),
        z:p.z-.225*signOf(k)*sin(p.r)+.052*cos(p.r),r:p.r};
    }
    const a=mark(.5),b=mark(2.5);
    return {x:mix(a.x,b.x,s),z:mix(a.z,b.z,s),yaw:turn(a.r,b.r,s),planted:phase<=1,swing:lift,lift:.085*amount*lift};
  });
}
function runningPose(u,duration,i,lead,base){
  const w=bell(u,0,.072,.934,1);
  const phase=u*TAU*max(1,Math.round(duration/5.1));
  const angle=phase+.14*sin(phase*2)-(lead?0:.368*w);
  const s=signOf(i),radius=1.96-(lead?.113:.291)*w;
  const face=atan2(-s*radius*sin(angle),-s*.95*cos(angle));
  return {x:1.05+s*radius*cos(angle),z:2.98-s*(.95+(lead?.078:-.062)*w)*sin(angle),
    r:turn(base.r,face,bell(u,0,.047,.953,1))};
}
function playMotion(act,pair,u,duration,v,aim=0,progress=u,total=duration) {
  const [a,b]=pair.map(p=>({...p})),ball=groundBall(v.ballStage?.spot);
  const w=bell(u,0,.072,.934,1);
  if(act==='fetch' && w>0&&!v.ballStage?.quiet)tossBetween(pair,a,b,u,duration,v,ball,aim);
  for(const i of [0,1]) {
    const other=i?a:b,p=pair[i],lead=v.leader===i;
    const dir=atan2(other.x-p.x,other.z-p.z);
    p.lead=lead;p.style=v.style;p.accent=v.accent;p.hit??=0;p.invite=0;
    p.nearSign=sin(dir-p.r)<0?-1:1;
    if(act==='bread'){
      p.platform=.327*bell(progress,.002,min(.127,(i?1.236:1.042)/total),1-min(.12,1.035/total),.995);p.y+=p.platform;
    }
    if((act==='cook'||act==='clean'||act==='brush'||act==='wash'&&i===0)&&progress>0){
      // The step slides up below each dog; the upper board is a measured support.
      const wash=act==='brush'||act==='wash';
      const high=wash?(i?.28:.423):(i?.421:.381);
      const rise=bell(progress,.002,min(.14,(i?1.183:1.046)/total),act==='cook'?.712:1-min(.154,1.237/total),.997);
      p.platform=high*rise;
      p.y+=p.platform;
      if(wash)p.r+=w*(i?-.257:.169);
    }
    if(act==='dance'&&w>0){
      const d=dancePose(a,b,i,u,v,duration);
      p.dance=d;p.x=d.x;p.z=d.z;p.r=d.r;
      p.contacts=[0,1].map(k=>footTrack(a,b,i,k,u,v,duration));
    }else if(act==='paws'){
      const pulse=TAU*max(2,Math.round(duration/1.64))*u;
      p.hit=ramp(sin(pulse),.549,.915)*w;
      p.ready=clamp(sin(pulse+(lead?.799:.235))+.331)*w;
      p.r=turn(p.r,dir,w);
    }else if(act==='chase'&&w>0){
      const at=seconds=>runningPose(seconds/duration,duration,i,lead,i?b:a);
      Object.assign(p,at(duration*u));
      const rate=lead?5.568:5.857;
      p.move=w;p.steps=u*duration*rate*PI+i*.41*PI;
      p.treads=strideOnCurve(duration*u,duration,i,rate,at,w);
    }else if(['nap','hug','book','flower','share','drink','bow','groom','concert','atlas'].includes(act)){
      const delay=lead?.022:v.familiar?.139:.217;
      const respond=bell(u,delay,delay+.16,.815,.974);
      const amount=({nap:.087,hug:.129,book:.073,flower:.145,share:.153,
        drink:.062,bow:.067,groom:.221,concert:.237,atlas:.152})[act];
      p.r=turn(p.r,dir,amount*respond*(1+v.style*.135));
      p.invite=respond;
      if(act==='flower'){
        // Present the shoulders in a shallow V. In a full profile the inner
        // shoulder is behind the chest and the short arm cannot reach.
        p.x-=signOf(i)*.234*w;p.giver=i===v.giver;p.r+=signOf(i)*.604*w;
      }
      if(act==='hug'){
        const lean=respond*(lead?.023:.011);
        p.x+=lean*sin(dir);p.z+=lean*cos(dir);
      }
    }
  }
  if(act==='sniff'||act==='fetch'&&v.ballStage?.quiet)sniffBall(pair,u,v,ball);
  return ball;
}
function biteBeat(f,i) {
  const count=max(3,Math.round(f.duration/(f.c.meal===2?3.74:4.237)));
  return bell(wrap(f.u*count+(i===f.v.leader?0:-.31),1),.033,.407,.604,.949)*f.weight;
}
function cupBeat(f,i) {
  const delay=i===f.v.leader?0:.079;
  if(f.duration>11)return bell(f.u,.257+delay,.356+delay,.419+delay,.526+delay)+
    bell(f.u,.584+delay,.696+delay,.793+delay,.884+delay);
  return bell(f.u,delay+.271,.466+delay,.682+delay,.906+delay);
}
function handoff(f){
  const width=clamp(3.41/max(f.duration,1),.122,.373);
  return ramp(f.u,.468-width*.5,.468+width*.5);
}
function pageTurn(f){return ramp(wrap(f.u*(2+f.v.style%2),1),.442,.813)}
