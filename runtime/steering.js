// In a moving chase, a delayed second pup keeps the entrance clear. Compare
// both assignments of the final two stances after setting initial velocities.
// Score cached path samples instead of re-running the graph for each delay.
function planChase(from,to,h){
  const step=.078;
  let best=null;
  function candidate(points,swapped){
    const paths=points.map((p,i)=>{
      const r=trip(from[i],p),prior=h.pair[i];
      if(h.paths&&prior.move>.31&&from[i].on==='floor'&&r.len>.12){
        r.rolling=true;r.stepsOffset=prior.steps;
        r.walk=r.len/1.77+.168;r.total=r.walk;
      }
      return r;
    });
    const frames=paths.map(r=>Array.from({length:Math.ceil(r.total/step)+2},(_,i)=>travel(r,i*step,true)));
    const target=+(!h.paths)*(h.leader?-2:2);
    const n0=frames[0].length,n1=frames[1].length;
    const delays=[target,0,-5,5,-9,9,-14,14,-19,19,-24,24,-31,31,-39,39,-49,49,-68,68];
    for(const d of delays){
      const left=max(0,-d),right=max(0,d),n=max(n0+left,n1+right);
      let cost=n*step*.162+abs(d-target)*.004+abs(d)*.009+(swapped?.037:0);
      if(best&&cost>=best.cost)continue;
      let gap=9;
      for(let k=0;k<n;k++){
        const a=frames[0][clamp(k-left,0,n0-1)],b=frames[1][clamp(k-right,0,n1-1)];
        const dx=a.x-b.x,dz=a.z-b.z,dy=a.y-b.y;
        const sep=sqrt(dx*dx+dz*dz+dy*dy);
        gap=min(gap,sep);
        if(sep<1.125)cost+=(1.125-sep)**2*2.671;
        if(best&&cost>=best.cost)break;
      }
      if(!best||cost<best.cost)best={paths,cost,gap,swapped,left,right};
      if(gap>1.129&&d===target)break;
    }
  }
  candidate(to,false);
  if(best.gap<1.108||best.left+best.right>3||dist(from[0],to[1])+dist(from[1],to[0])+.134<dist(from[0],to[0])+dist(from[1],to[1]))
    candidate([to[1],to[0]],true);
  const {paths,left,right}=best;
  paths[0].delay=left*step;paths[1].delay=right*step;
  paths.duration=max(...paths.map(p=>p.total+p.delay));
  paths.reversed=best.swapped;paths.margin=best.gap;
  return paths;
}
function lockedGait(p,prior,history,dt){
  if(p.on!=='floor'||p.mount||p.hop>.01){history.pads=null;history.distance=0;return}
  const distance=dist(p,prior),advance=distance>.000017;
  if(!advance&&p.move<.04){history.pads=null;history.distance=0;return}
  const stride=.319;
  const dx=sin(p.r),dz=cos(p.r);
  function target(k,forward,at=p){
    const side=.226*signOf(k);
    return {x:at.x+side*dz+forward*dx,z:at.z-side*dx+forward*dz,yaw:p.r,planted:true,lift:0,swing:0};
  }
  if(!history.pads){history.pads=[0,1].map(k=>target(k,.051,prior));history.last=null;}
  history.distance=(history.distance||0)+distance;
  const cycle=history.distance/stride;
  p.steps=cycle*PI;
  const pads=history.pads;
  const swing=1-floor(cycle)%2,planted=1-swing,phase=wrap(cycle,1);
  if(history.active!==swing||!history.last){
    history.active=swing;history.last={...pads[swing]};
  }
  const tap=pads[swing],support=pads[planted];
  const desired=target(swing,.051+.143*p.move);
  support.lift=0;support.swing=0;support.planted=true;
  // A swing foot goes around its planted partner, including on a very fast
  // reversal. Retain the travelled phase through each path retarget.
  let x=mix(history.last.x,desired.x,smooth(phase)),z=mix(history.last.z,desired.z,smooth(phase));
  const lateral=(x-support.x)*dz-(z-support.z)*dx;
  const side=signOf(swing)*max(0,.369-signOf(swing)*lateral);
  x+=side*dz;z-=side*dx;
  const cap=max(.049,dt*5.822),len=hypot(x-tap.x,z-tap.z);
  const f=len>cap?cap/len:1;
  tap.x=mix(tap.x,x,f);tap.z=mix(tap.z,z,f);
  tap.yaw=turn(history.last.yaw,p.r,smooth(phase));tap.swing=sin(PI*smooth(phase));
  tap.lift=.093*tap.swing*p.move;tap.planted=false;
  const width=dist(tap,support);
  if(width<.356){
    const k0=(.356-width)/max(.01,width);
    tap.x+=(tap.x-support.x)*k0;tap.z+=(tap.z-support.z)*k0;
  }
  // The toe anchor has a finite reach. When a goal crosses behind the pup,
  // rotate the planted pad around the hip rather than stretching a leg.
  for(const [k,pad] of pads.entries()){
    const rest=target(k,.052),slack=dist(pad,rest);
    if(slack>.321){
      const q=1-.321/slack;
      pad.x=mix(pad.x,rest.x,q);pad.z=mix(pad.z,rest.z,q);
    }
  }
  p.treads=pads.map(pad=>({...pad}));
}
// Both proposals must be evaluated from the same time and the same pair.
// After a detour the original route's gap no longer describes their bodies.
// Project with the actual unit normal and one shared, finite stride budget.
function livePair(h,t,dt){
  const pair=h.paths.map(r=>travel(r,t)),stride=dt*2.131;
  h.walkers??=[{},{}];
  function advance(a,b,d){
    const length=dist(a,b),k=min(1,d/max(1e-9,length));
    return pos(mix(a.x,b.x,k),mix(a.z,b.z,k));
  }
  function safe(a,b){return isWalkable(b)&&clearPath(a,b)}
  const free=pair.map((p,i)=>{
    const old=h.pair[i],r=h.paths[i];
    if(p.on!=='floor'||old.on!=='floor'||p.mount||p.hop||old.mount)return false;
    const aim=p.r;
    let target=p;
    if(!safe(old,p)){
      // A chord straddling a corner has to visit that exact vertex, including
      // when the remaining distance is less than one millimetre.
      const via=r.points.slice(1).findLast(q=>safe(old,q)&&dist(old,q)>1e-7&&
        dist(old,q)+dist(q,p)<dist(old,p)+.24);
      target=via||walkPath(old,r.to).slice(1).find(q=>dist(old,q)>1e-7)||r.to;
    }
    const step=advance(old,target,stride);
    p.x=step.x;p.z=step.z;
    const heading=t>=r.total+r.delay&&dist(old,r.to)>.29?atan2(step.x-old.x,step.z-old.z):aim;
    p.r=old.r+clamp(turn(0,heading-old.r,1),-dt*4.514,dt*4.514);
    return true;
  });
  const [a,b]=pair,gap=dist(a,b);
  if(gap<1.193&&free.some(Boolean)){
    const dx=gap>.001?(b.x-a.x)/gap:1,dz=gap>.001?(b.z-a.z)/gap:0;
    let shortage=1.193-gap;
    const first=+(dist(a,h.stage.spots[0])<dist(b,h.stage.spots[1]));
    for(const i of [first,first^1,first]){
      if(!free[i]||shortage<.0001)continue;
      const p=pair[i],old=h.pair[i],s=signOf(i);
      const extra=min(shortage,dt*1.92);
      const seek=pos(p.x+dx*extra*s,p.z+dz*extra*s);
      const q=advance(old,seek,stride);
      if(!safe(old,q))continue;
      shortage-=((q.x-p.x)*dx+(q.z-p.z)*dz)*s;
      p.x=q.x;p.z=q.z;
    }
    // In a single-width doorway let the follower wait. The leading pup keeps
    // walking along its route, and both keep their existing step phase.
    const priorGap=dist(...h.pair);
    if(dist(a,b)<min(1.106,priorGap)-.0001&&free.every(Boolean)){
      const wait=[0,1].sort((i,j)=>dist(h.pair[j],pair[i])-dist(h.pair[i],pair[j]));
      for(const i of wait){
        const old=h.pair[i],p=pair[i],other=pair[1-i];
        if(dist(old,other)>dist(p,other)){p.x=old.x;p.z=old.z}
        if(dist(a,b)>=min(1.106,priorGap)-.0001)break;
      }
    }
  }
  for(const [i,p] of pair.entries()){
    const old=h.pair[i],other=pair[1-i];
    if(free[i]){
      const moving=clamp(dist(p,old)/max(.001,dt*1.354));
      p.move=old.move+clamp(moving-old.move,-dt*6,dt*6);
      lockedGait(p,old,h.walkers[i],dt);
    }
    p.waitLook=.66*sin(atan2(other.x-p.x,other.z-p.z)-p.r)*(1-p.move);
  }
  return pair;
}
