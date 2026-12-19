// The rendered toy, releases (gentle or fast), contacts, saves and active
// doors share one body. A gesture's uncommitted position is never saved.
let redBall;
function createFloorBall(){
  let body,carry=null,owner='floor',lastContact=null,contacts=0,elapsed=0,collisions=0,bounces=0;
  let grabbed=null,displaced=null,launch=null,touchedAt=0;
  const leaves=()=>roomActions.cabinets.movingLeaves();
  const speed=()=>hypot(body.v.x,body.v.y,body.v.z);
  function place(spot,motion){
    body=sphereBody(spot,motion);carry=null;owner='floor';
    body.onContact=(i,h,p,v)=>{
      const active=h.drive>.128;
      contacts++;
      lastContact={i,name:h.name,active,seconds:touchedAt+h.time,x:p.x,y:p.y,z:p.z,distance:h.dist,radius:h.r,
        normal:[h.nx,h.ny,h.nz],drive:h.drive,velocity:[v.x,v.y,v.z],incoming:h.incoming,tip:h.tip,measured:h.raw};
      if(!inBackground)foley?.play('ball',p,clamp(.31+.137*h.drive,.29,1),i?.988:1.055);
    };
    touchedAt=elapsed;
    publish();
  }
  function publish(){
    ballHome.x=state.ball.x=body.p.x;
    ballHome.z=state.ball.z=body.p.z;
  }
  function snapshot(){
    const {p,v,spin,omega}=body;
    const height=max(0,p.y-ballRadius-floorAt(p.x,p.z));
    return {ball:{x:p.x,z:p.z},ballMotion:{vx:v.x,vy:v.y,vz:v.z,height,spin:spin.slice(),omega:omega.slice(),
      leaf:roomActions.cabinets.entry.value}};
  }
  function forecast(){
    if(!speed())return {...ballHome};
    // Only an explicitly invited or scheduled exchange can forecast. An
    // observer in free play never sees this future position or route.
    const sim=sphereBody(body.p,snapshot().ballMotion),doors=leaves();
    for(let j=0;j<130;j++){
      advanceSphere(sim,.043,doors);
      if(sim.settled)break;
    }
    return {x:sim.p.x,z:sim.p.z};
  }
  function reset(){
    grabbed=carry=displaced=null;body.previous=null;owner='floor';launch=null;
    ballAttention?.clear();
    for(const k of body.gates){k.touch=false;k.wait=0}
  }
  function remember(f,tag,dt){
    const p=f.ball;
    if(!Number.isFinite(p.x+p.y+p.z))return;
    const v={x:0,y:0,z:0};
    if(carry&&carry.tag===tag){
      if(dt<=.00001&&dist(carry.p,p)<1e-6&&abs(carry.p.y-p.y)<1e-6)return;
      if(dt>.00001&&dist(carry.p,p)<.354){
        for(const c of ['x','y','z'])v[c]=(p[c]-carry.p[c])/dt;
        sphereVelocity(v);
      }
    }
    carry={tag,p:{x:p.x,y:p.y,z:p.z},v};body.previous=null;
  }
  function release(){
    if(!carry)return;
    const {p,v}=carry;
    carry=null;
    if(floorInside(p,leaves())){
      Object.assign(body.p,p);
      body.p.y=max(body.p.y,floorAt(p.x,p.z)+ballRadius);
      if(dist(p,ballHome)>.028||body.p.y>floorAt(p.x,p.z)+ballRadius+.043)Object.assign(body.v,v);
      else body.v.x=body.v.y=body.v.z=0;
      publish();
    }
    owner='floor';body.previous=null;
  }
  function grab(allowed){
    const q=props.ball.quaternion.clone().multiply(props.originalBall.clone().invert());
    grabbed={spin:q.toArray()};
    owner='held';body.previous=null;
    ballAttention.hand(allowed);
  }
  function nudge(allowed,stroke){
    const p=carry?.p||body.p;
    if(!floorInside(p,leaves()))return;
    if(current.c.v?.ballStage)displaced=current.c;
    if(carry)release();
    const v=body.v;
    if(speed()>.95){v.x*=.65;v.y*=.57;v.z*=.65}
    else {v.x+=.994*(stroke?.x??.412);v.z+=.994*(stroke?.z??.911);v.y+=.46}
    body.settled=false;
    ballAttention.signal('roll',allowed);
    save();
  }
  function cancelGrab(){
    grabbed=null;owner='floor';body.previous=null;
    ballAttention.cancel();
  }
  function commit(point,v,allowed=true,placing=false){
    if(!floorInside(point,leaves())){cancelGrab();return false}
    const spin=grabbed?.spin||body.spin;
    if(current.c.v?.ballStage)displaced=current.c;
    const height=state.paused||placing?0:max(0,point.y-floorAt(point.x,point.z)-ballRadius);
    // A soft release lowers the wrist, then drops the last few centimetres.
    // A push skims the floor, a quick flick has lift and independent spin.
    const motion={spin,height,vx:v?.x,vy:v?.y,vz:v?.z,omega:v?.omega||[0,0,0]};
    place(point,motion);grabbed=null;bounces=0;
    launch={x:point.x,y:body.p.y,z:point.z,v:[body.v.x,body.v.y,body.v.z],type:v?.type||'soft',at:elapsed};
    body.previous=[0,1].map(i=>pupSurfaces(current.pair[i],characters[i],body.p));
    ballAttention.signal(placing?'place':v?'flight':'drop',allowed);
    ballAttention.handsOff();
    if(!state.paused&&!v)foley?.play('pickup',body.p,.48,.861);
    save();return true;
  }
  // Check the physical reservation before touching any head, paw or prop.
  function prepare(f){
    const stage=f.c.v?.ballStage;
    if(!stage)return;
    const distToStage=dist(body.p,stage.spot);
    const inUse=grabbed||displaced===f.c||ballAttention.active||f.ignoreBall||
      distToStage>.075||speed()>.39||body.p.y-floorAt(body.p.x,body.p.z)>ballRadius+.11;
    if(!inUse)return;
    // The calendar still owns the same beat, but its virtual passing ball
    // cannot pull a real pup toward a stolen or out-of-sight red ball.
    f.ignoreBall=true;
    if(f.c.act==='fetch'||f.c.act==='sniff'){
      f.missingPass=true;
      for(const p of f.pair){
        p.hit=p.scoop=p.anticipation=p.invite=0;p.throwing=false;p.contest=null;
      }
    }
  }
  function update(f,dt,actors=null){
    elapsed+=dt;
    const held=roomActions.held?.kind==='ball'?roomActions.held:null;
    if(held){
      owner='held';body.previous=null;
      held.y=floorAt(held.x,held.z)+ballRadius+mix(held.lift,.041,ramp(performance.now()-held.movedAt,53,154));
      held.spin=grabbed?.spin||body.spin;
      f.ball={...held};ballAttention.sense(f,held,dt,held,0);return;
    }
    const stage=f.c.v?.ballStage;
    const exchange=!!stage&&f.phase!=='out'&&f.phase!=='restore'&&!f.ignoreBall&&displaced!==f.c;
    const reserved=exchange&&dist(body.p,stage.spot)<.075&&speed()<.39;
    if(reserved){
      if(carry&&carry.tag!==f.c)carry=null;
      owner=f.arrival===1?'exchange':'approach';
      if(f.arrival===1){
        const free=1-(f.ball.air||0);
        f.ball.x+=(body.p.x-stage.spot.x)*free;f.ball.z+=(body.p.z-stage.spot.z)*free;
        f.ball.y=max(f.ball.y,floorAt(f.ball.x,f.ball.z)+ballRadius);
        remember(f,f.c,dt);body.v.x=body.v.y=body.v.z=0;body.omega.fill(0);
        return;
      }
      body.v.x=body.v.y=body.v.z=0;body.omega.fill(0);body.previous=null;
      f.ball={...body.p,spin:body.spin};return;
    }
    if(carry)release();
    owner='floor';
    if(dt>0){
      const now=[pupSurfaces(f.pair[0],actors?.[0],body.p),pupSurfaces(f.pair[1],actors?.[1],body.p)];
      const doors=speed()||now[0]||now[1]?leaves():null;
      advanceSphere(body,dt,doors,now);bounces+=body.ricochet;
      if(body.impact>.52){
        collisions++;
        if(!inBackground){
          const soft=['cloth','grass','rug'].includes(body.bump?.material);
          foley?.play('ball',body.p,clamp(body.impact*(soft?.135:.226),.13,.951),soft?.87:1.019);
        }
      }
      publish();
      ballAttention.sense(f,body.p,dt,null,speed());
    }
    const bump=body.bump;
    f.ball={...body.p,spin:body.spin,pulse:bump&&body.elapsed-bump.time<.117?bump:null,age:body.elapsed};
  }
  function inspect(){
    return {owner,contacts,collisions,lastContact,elapsed,...snapshot(),center:{...body.p},speed:speed(),launch,bounces,
      settled:body.settled,finish:body.finish,travel:body.travel,slide:body.slide,impact:body.bump,strikes:body.strikes};
  }
  place(state.ball,state.ball.x===saved.ball?.x&&state.ball.z===saved.ball?.z?saved.ballMotion||{}:{});
  return {place,reset,update,prepare,inspect,snapshot,forecast,release,grab,nudge,cancelGrab,commit,
    get position(){return carry?.p||body.p},get moving(){return !!(speed()||!body.settled)}};
}
function retargetCalendarBall(){
  if(!redBall||!plan.length)return;
  const target=redBall.forecast();
  for(let i=1;i<plan.length;i++){
    const old=plan[i];
    if(!old.v.ballStage||dist(old.v.ballStage.spot,target)<.0001)continue;
    // Only rebuild the two walks which actually touch the changed station.
    // Rebuilding an entire day on every step would move the actors mid-walk.
    const c=planCue(old,plan[i-1].spots,state.day,i,0,false,target);
    c.enter=min(c.paths.duration,c.length*.64);plan[i]=c;
    const next=plan[i+1];
    if(next){
      next.paths=routePair(c.spots,next.spots);
      next.enter=min(next.paths.duration,next.length*.64);
    }
  }
}

