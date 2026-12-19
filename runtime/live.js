// Invitations may be suspended by a real-time toy or a short film. Do not
// copy a growing stack of interruptions or revive an earlier ball exchange.
function rootInvitation(job=manual){
  let q=job;
  while(q?.after)q=q.after;
  return q;
}
function resumableJob(job=manual){
  const q=job?.live?job.after:job?.id==='resume'?job.after:job;
  if(!q||q.t>=q.playEnd||q.film)return null;
  return q;
}
function startPursuit(kind,point,holding=false){
  if(kind==='ball')return false;
  ballAttention?.clear();
  const after=resumableJob(manual);
  const wasPaused=rootInvitation()?.paused??state.paused;
  const floor=point?.valid?point:nearestPlayFloor(point||ballHome,.89)||{...ballHome};
  const tray=manual?.tray||props.packDishes(current);
  const source={...current};
  releaseActors();
  manual=readyPursuit(source,kind,floor,state.plays++,atClock(),wasPaused);
  manual.after=after;manual.live.after=!!after;manual.tray=tray;
  state.paused=false;
  if(!holding){
    releasePursuit(manual,{...floor,y:kind==='glider'?1.61:kind==='foam'?1.24:.688});
    setView('pair',true);
  }
  updatePlay();updateInvite();save();
}
function launchPursuit(point){
  const kind=manual.live.kind;
  releasePursuit(manual,point);
  foley.play(kind==='foam'?'glass':kind==='glider'?'paper':'pickup',point,.79);
}
function advancePursuit(dt){
  const j=manual,h=j.live;
  advanceClock(dt);h.minute=state.minute;h.day=state.day;
  const previous=j.t;
  stepPursuit(j,dt*(h.held?1:state.playSpeed));
  const leadIn=j.release;
  if(previous<leadIn+.138&&j.t>=leadIn+.138)records.voice('call',h.leader);
  if(previous<leadIn+.426&&j.t>=leadIn+.426)records.voice('reply',1-h.leader);
  if(h.impact){foley.play(h.impact==='catch'?'catch':'ball',h.focus,.91);h.impact=false}
  if(h.done)leavePursuit(true);
}
function abandonPursuit(){
  const j=manual;
  if(!j?.live)return;
  j.base=atClock();manual=j.after||null;
  if(manual){manual.base=j.base;planReturn(manual)}
}
function leavePursuit(completed){
  const j=manual;
  if(!j?.live)return;
  const frame=samplePursuit(j);
  if(!completed)foley.stop();
  const base=atClock();
  if(j.after){j.after.base=base;planReturn(j.after)}
  const resume=j.after?sampleExtra(j.after):base;
  const back=cancelJob(frame,{base:resume,serial:j.serial,paused:j.after?false:j.paused});
  back.after=j.after;back.tray=j.tray;back.fromToy=true;
  manual=back;current=sampleExtra(manual);
  if(completed)parcels?.clear();
  updatePlay();updateInvite();save();
}
function makePlaythings(){
  const root=group(scene);root.name='Duo • toys';
  const plane=group(root),loop=group(root),knot=group(root);
  // Folded paper: ridge, inner fold, wing and two upturned tips.
  for(const s of [-1,1]){
    const points=[0,.016,.46,0,.186,-.353,.111*s,.019,-.37,
      0,.016,.46,.111*s,.019,-.37,.521*s,.068,-.327,
      .521*s,.068,-.327,.328*s,.048,-.031,.454*s,.143,-.313];
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geometry.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({color:s<0?0xffedc6:0xfff9e2,side:THREE.DoubleSide,roughness:.81});
    const wing=shape(plane,geometry,mat,0,0,0);wing.castShadow=true;
    const flag=oval(plane,s>0?0xe47960:0x3b908b,s*.238,.066,-.174,.082,.016,.079);
    flag.rotation.z=s*.14;
    const seam=disc(plane,0xf1895e,s*.053,.109,-.15,.016,.36);
    seam.rotation.x=PI*.55;
  }
  const ripples=[];
  for(let j=0;j<2;j++){
    const h=ring(loop,j?0xffcc79:0xee7c70,.02,.129,0,j?.166:.218,.022);
    h.rotation.x=0;
  }
  disc(loop,0x549f99,.02,-.247,0,.044,.411);
  oval(loop,0xffcb66,.02,-.441,0,.072,.082,.072);
  const suds=fabric(128,128,c=>{
    const gloss=c.createRadialGradient(63,61,2,63,61,61);
    for(const [k,v] of [[0,'#fffde218'],[.71,'#d2fffe48'],[.86,'#92e4f566'],[.95,'#ffc6edbf'],[1,'#fbffffee']])gloss.addColorStop(k,v);
    c.fillStyle=gloss;c.beginPath();c.arc(63,61,60,0,TAU);c.fill();
    c.strokeStyle='#fffdf3';c.lineWidth=6;c.lineCap='round';
    c.beginPath();c.arc(62,63,47,3.45,4.54);c.stroke();
    c.beginPath();c.arc(63,61,53,.45,1.22);c.stroke();
  });
  for(let i=0;i<27;i++){
    const m=new THREE.SpriteMaterial({map:suds,transparent:true,depthWrite:false,toneMapped:false});
    const ref=put(root,new THREE.Sprite(m));ref.renderOrder=5;
    ripples.push({ref,at:new V3(),start:-1});
  }
  const center=group(knot);
  for(let j=0;j<6;j++){
    const tumble=ring(center,j%2?0xd35a4a:0xfad476,0,0,0,.117,.047);
    tumble.rotation.set(j*PI*.17,0,.6);
  }
  const links=Array.from({length:2},(_,i)=>Array.from({length:12},(_,k)=>
    oval(knot,[0xf9d49a,0xe07058,0x489791][(i+k)%3],0,0,0,.047,.05,.077)));
  const shadow=contact(root,1.161,.737,.29),wingTrail=[];
  for(let k=0;k<8;k++)wingTrail.push(oval(root,0xffecb9,0,0,0,.029,.031,.082));
  const dir=new V3(0,0,1),previous=new V3(),at=new V3(),toward=new V3();
  const handles=[0,1].map(i=>{
    const g=group(knot);
    oval(g,i?0xffd987:0x5eb4ab,0,0,0,.077,.071,.09);
    disc(g,0xfff0ca,0,0,0,.078,.039).rotation.x=PI*.5;
    return g;
  });
  let last=null,swish=-1,stamp=-1;
  function begin(kind){
    if(!Object.hasOwn(playthings,kind))return;
    showPanel('');roomActions.hide();
    if(kind==='ball'){requestPlay('fetch');return}
    const [a,b]=current.pair;
    const near=nearestPlayFloor({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5+.487},1.87);
    const stage=toyStage(kind,near||{x:1.237,z:3.668},null,2.296)||toyStage(kind,{x:1.237,z:3.668});
    startPursuit(kind,{...stage.spot,valid:true,stage});
    if(kind==='foam')stories.signal('foam');
    notify(playthings[kind].hint);
  }
  function bubbles(h,k){
    const t=h.age,clasp=h.blend;
    for(const [j,a] of ripples.entries()){
      const m=a.ref;
      m.visible=false;
      if(!loop.visible)continue;
      // Each bubble starts at the opening, then keeps its own launch position
      // while the wand changes hands. The leading pearl meets the other paw.
      const period=clasp>.62?2.856:1.946,repeat=clasp>.62;
      const time=repeat?h.cycle*period:t;
      const launch=repeat?.426+(j%9)*.073+floor(j/9)*.134:.081*j;
      const phase=floor((time-launch)/period),age=wrap(time-launch,period);
      const key=(repeat?'breath':'trail')+phase;
      const hero=repeat&&j===0;
      const life=hero?.935:1.171+.167*(j%4);
      if(a.start!==key){
        a.start=key;a.popped=false;
        a.at.set(.02,.129,0);loop.localToWorld(a.at);
        a.velocity=new V3(.037,0,.008);
        a.hand=h.giver^1;
        a.valid=age<.267&&t>.097&&(!repeat||phase>=0);
        if(repeat){
          const s=signOf(a.hand)*(h.flipped?-1:1);
          const x=cos(h.angle),z=sin(h.angle);
          const b=(.503+.177*sin(j*3.179))*s;
          a.velocity.set(x*b-z*.226*cos(j*3.57),.791+.363*cos(j*4.2),z*b+x*.226*cos(j*3.57));
        }else a.velocity.set(.579*sin(j*8.71),.791+.163*cos(j*4.2),.474*cos(j*9.41));
      }
      if(!a.valid||a.popped||age>life)continue;
      const z=age/life;
      m.position.copy(a.at).addScaledVector(a.velocity,age);
      const gentle=.112*sin(z*4.36+j*1.62)*z;
      m.position.x+=gentle;m.position.y+=.097*sin(z*PI);
      if(hero){
        const tap=h.contacts.find(c=>c.mode==='pop');
        if(tap){
          const hand=characters[tap.dog].paw[tap.hand];
          m.position.lerp(hand,ramp(z,.391,.998));
        }
      }
      const radius=hero?.228:.119+.088*(.5+.5*sin(j*3.31))+.057*z;
      m.scale.setScalar(radius*k*(.4+.6*ramp(z,0,.147)));
      m.material.opacity=bell(z,0,.116,.789,1)*.923;m.visible=true;
      if(z>.254)for(const dog of characters)if(dog.paw.some(p=>p.distanceTo(m.position)<.106+radius*.51)){
        a.popped=true;m.visible=false;
        if(hero||j%5===0)records.voice('pop',+(j%2));
        break;
      }
    }
  }
  function update(f){
    const h=f.toy;
    const fading=h&&f.phase==='out'&&!manual?.live;
    root.visible=!!h&&h.kind!=='ball'&&!tour?.active&&(!!manual?.live||fading);
    if(!root.visible){last=null;return}
    const kind=h.kind,t=h.age;
    loop.visible=kind==='foam';plane.visible=kind==='glider';knot.visible=kind==='tug';
    if(last!==kind||t<stamp){
      last=kind;swish=-1;stamp=-1;
      for(const a of ripples)a.start=-1;
      previous.set(h.x,h.y,h.z);
      for(const m of wingTrail)m.position.copy(previous);
    }
    const release=fading?(f.fade??1):1;
    const k=max(.001,h.fade*(fading?ramp(release,0,.412):1));
    at.set(h.x,h.y,h.z);
    if(fading)at.y+=.274*(1-release);
    else at.y-=.174*(1-ramp(t,0,.265));
    const grips=[];
    for(const contact of h.contacts||[]){
      const {dog,hand,x,y,z,mode}=contact;
      const weight=contact.weight*release;
      aimPaw(characters[dog],hand,new V3(x,y,z),weight);
      if(mode==='grip'){
        const paw=characters[dog].paw[hand];
        grips[dog]={paw,weight};
        // Match handle to the measured short paw, not an infinitely long arm.
        if(!knot.visible){
          const shift=toward.copy(paw).sub(new V3(x,y,z)).clampLength(0,.095);
          at.addScaledVector(shift,ramp(weight,.437,.998));
        }
      }
    }
    shadow.position.set(at.x,floorAt(at.x,at.z)+.009,at.z);
    shadow.material.opacity=k*.308*(1-clamp(at.y*.371));
    loop.position.copy(at);loop.rotation.set(h.pitch,h.yaw,h.roll,'YXZ');loop.scale.setScalar(k);
    bubbles(h,k);
    if(plane.visible){
      plane.position.copy(at);plane.scale.setScalar(k*.747);
      plane.rotation.set(h.pitch,h.yaw,h.roll,'YXZ');
      if(h.blend>.73&&h.q>.267&&h.q<.67&&floor(h.cycle)>swish){
        swish=floor(h.cycle);foley.play('paper',at,.721,1.182);
      }
    }
    for(let j=7;j>=0;j--){
      const m=wingTrail[j];m.visible=plane.visible;
      if(!m.visible)continue;
      if(t>stamp)m.position.lerp(j?wingTrail[j-1].position:previous,1-exp(-max(.001,t-stamp)*24));
      m.scale.setScalar(.019*(1-j*.11)*k*sin(PI*h.pass));
    }
    previous.copy(at);stamp=t;
    if(knot.visible){
      center.position.copy(at);center.scale.setScalar(k);
      center.rotation.y=.326*sin(3.83*t);center.rotation.z=.52*h.force;
      for(let i=0;i<2;i++){
        const side=signOf(i)*(h.flipped?-1:1);
        const along=new V3(cos(h.angle),0,sin(h.angle));
        const end=at.clone().addScaledVector(along,side*.281*k);
        const w=grips[i]?.weight||0;
        end.y-=k*.147;
        if(grips[i])end.lerp(grips[i].paw,w);
        const rope=toward.copy(end).sub(at),len=rope.length();
        const sag=(.026+.093*(1-w)+.066*clamp(.361-len))*k;
        const point=(v,u)=>{
          v.copy(at).lerp(end,u);v.y-=sag*sin(PI*u);
        };
        const a=new V3(),b=new V3();
        for(const [j,m] of links[i].entries()){
          point(a,j/12);point(b,(j+1)/12);
          m.position.copy(a).lerp(b,.5);
          m.quaternion.setFromUnitVectors(dir,rope.copy(b).sub(a).normalize());
          m.scale.set(.047*k,.047*k,max(.023*k,a.distanceTo(b)*.929));
        }
        const node=handles[i];
        node.position.copy(end);node.quaternion.setFromUnitVectors(dir,rope);
        node.scale.setScalar(k);
      }
    }
  }
  const panel=()=>'<p class="hint">点一种就开始。按住画面拖动，松手看它们接力。</p><div class="toy-list">'+
    Object.entries(playthings).map(([id,m])=>'<button type="button" data-do="chooseToy" data-id="'+id+'">'+homeArt(id)+'<span><b>'+
      ({ball:'花球传接',glider:'纸飞机 · 纸燕',foam:'吹泡泡',tug:'绳结拔河'})[id]+'</b><small>'+m.hint+'</small></span>'+icon('right')+'</button>').join('')+
    '</div><p>直接点红球会轻推一下。拖到眼前，谁看见谁追。睡着时不会叫醒它们。</p><div class="setting-row">'+button('placeBall','去全屋摆小球','ball','摆小球')+button('objects','标出房间里的物件','hand','找物件')+'</div>'+
    '<p>找不到球？点「摆小球」，再点一块空地。</p>';
  function label(job){
    const h=job.live;
    return h.phase==='held'?'一起玩吧':h.phase==='approach'?'正走过来':
      (viewport.width<=740?'拖动 · ':'按住画面拖动 · ')+max(0,Math.ceil((h.seconds-h.linger)/state.playSpeed))+' 秒';
  }
  function command(id,btn){
    if(id==='toys'){showPanel('toys');return true}
    if(id==='chooseToy'){begin(btn.dataset.id);return true}
    return false;
  }
  return {update,label,command,panel,begin};
}
