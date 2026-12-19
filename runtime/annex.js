// Dimensions follow the first step, landing and jambs in neighborhood.py.
// Only the ground projection of a stair is solid to downstairs routes. The
// landing has a separate support, so the sofa below it remains a real seat.
const upperHeight=3.24;
const starPerch=[pos(6.151,4.331,.18,'starloft'),pos(7.51,4.337,-.18,'starloft')];
const loftGate=p=>p.x>6.833?pos(7.371,9.179,.871):pos(9.139,9.913,PI);
function loftSupport(x,z){
  if(z>=9.536||x<8.455&&z>=8.411)return .03;
  if(z>=6.716)return .27*clamp(Math.ceil((9.536-z)/.235),1,12);
  if(x>5.093&&x<8.648&&z>2.89&&z<5.656)return 3.271;
  return upperHeight;
}
function climbingFrame(p,t){
  const gate=loftGate(p),i=+(p.x>6.833),steps=[gate];
  if(i)steps.push(pos(8.327,9.899,1.22),pos(9.139,9.913,PI));
  steps.push(pos(9.139,9.538,PI),pos(9.139,6.711,PI),pos(9.139,6.105,-1.995),pos(8.58,5.62,-2.472),p);
  const lengths=[0];let route=0;
  for(let j=1;j<steps.length;j++){route+=dist(steps[j-1],steps[j]);lengths.push(route)}
  const path={points:steps,lens:lengths};
  const amount=mix(t,smooth(t),.318),d=amount*route;
  const point=s=>pathPoint(path,clamp(s,0,route));
  const here=point(d),a=point(d-.191),b=point(d+.191);
  const progress=clamp((9.536-here.z)/2.82),onStair=here.x>8.365&&here.z>6.588&&here.z<9.687;
  const lift=onStair?progress*3.24:here.z>8.411?0:upperHeight;
  const r=turn(turn(gate.r,atan2(b.x-a.x,b.z-a.z),ramp(t,0,.096)),p.r,ramp(t,.919,1));
  const pose=atRest(pos(here.x,here.z,r));
  pose.y=lift;pose.stair=true;
  pose.on='starloft';pose.move=bell(t,0,.054,.946,1);pose.steps=d*PI/.235;
  const stride=.235;
  pose.treads=[0,1].map(k=>{
    const phase=wrap(d/stride-k,2),left=d-stride*phase;
    const swing=smooth(phase-1),time=sin(PI*swing);
    const toe=(step)=>{
      const q=point(step),next=point(step+.141),last=point(step-.151);
      const yaw=atan2(next.x-last.x,next.z-last.z);
      const x=q.x+signOf(k)*.213*cos(yaw),z=q.z-signOf(k)*.213*sin(yaw);
      return {x,z,yaw,y:loftSupport(x,z)};
    };
    const old=toe(left+.5*stride),next=toe(left+2.5*stride);
    return {x:mix(old.x,next.x,swing),z:mix(old.z,next.z,swing),yaw:turn(old.yaw,next.yaw,swing),
      lift:.126*time,swing:time,planted:phase<=1,plane:mix(old.y,next.y,swing)};
  });
  return pose;
}
function annexEntry(spot,item){
  const id=item.id,label=item.label;
  if(item.shape==='lawn')return {
    room:{id,label,floor:[-16.496,-10,-.466,5.98],walk:[-15.718,-10.59,.752,4.576]},
    portal:[-10.669,-9.215,2.634,2.91],
    contours:[[-11.997,-10.143,3.553,4.205],[-16.5,-15.045,-.465,1.103],[-13.294,-11.546,4.887,5.981],
      [-16.506,-16.045,-.463,5.974],[-16.468,-10,-.519,.173],[-16.481,-10,5.674,6.06]]
  };
  if(item.shape==='arcade')return {
    room:{id,label,floor:[3.069,9.27,10.6,15.644],walk:[3.807,8.536,11.247,14.531]},
    portal:[5.655,6.687,9.857,11.369],
    contours:[[4.749,7.599,12.874,14.271],[3.015,3.884,11.539,14.207],[8.48,9.328,11.526,14.202],
      [4.149,8.192,15.02,15.644],[3.014,5.132,10.548,10.763],[7.204,9.328,10.544,10.761]]
  };
  if(item.shape==='loft')return {
    storey:{id,label,level:2,surface:upperHeight,floor:[4.078,9.965,1.45,6.716],
      approach:[loftGate(starPerch[0]),loftGate(starPerch[1])],top:starPerch},
    contours:[[8.474,9.834,6.702,9.336]]
  };
}
const additionShapes={phone:'Phone',planet:'Planet',wind:'Wind',bath:'Fountain',tulips:'Tulips'};
function furnishAnnex(e){
  const {node:g,item}=e;
  const model=(name)=>libraryModel('Add_'+name,g);
  switch(item.shape){
    case 'lawn':model('Lawn');break;
    case 'arcade':
      // The game-room trim stands just behind the glass of the adjoining
      // bay. Its earlier front edge projected a bar across the night sky.
      model('Games').position.z=.163;model('Table');
      e.bats=[model('Bat0'),model('Bat1')];
      for(const [i,bat] of e.bats.entries())bat.position.set(-signOf(i)*.69,.744,2.737);
      break;
    case 'loft':
      e.steps=model('Stairs');e.upper=model('Loft');e.upper.visible=false;
      break;
    default:{
      const key=additionShapes[item.shape];
      if(!key)return false;
      e.main=model(key);
      if(item.shape==='phone'){
        e.handset=model('Receiver');e.handset.position.set(0,.993,-.145);
      }
      if(item.shape==='wind'){e.fan=model('Fan');e.fan.position.set(0,1.307,.079)}
    }
  }
  return true;
}
function extensionFloor(x,z){
  if(x< -10&&x> -11.137&&abs(z-2.764)<1.025)return .022;
  if(x< -11.137&&x> -11.83&&abs(z-2.764)<.32)return .0155;
  if(x<-10&&z>=-.497&&z<6.008)return -.001;
  if(z>=10.6)return .009;
  return null;
}
