// Local inspection, available only when this same offline file is opened with #verify.
// The browser probe uses the production assets, choreography and view, with no test actors.
if(location.hash==='#verify'){
  function byAct(act,u,day=1,which=0){
    const cues=buildDay(day);
    const cue=cues.filter(c=>c.act===act)[which];
    return {cue,minute:cue.start+toMinutes(cue.enter+u*(cue.length-cue.enter))};
  }
  function look(){
    const pose=camera.matrixWorld.toArray();
    return {pose,projection:camera.projectionMatrix.toArray(),mode:view.mode,day:state.day,minute:state.minute,paused:state.paused,
      still:view.mode==='free'&&view.center.distanceToSquared(view.target)<1e-9&&abs(view.height-view.freeHeight/view.zoom)<1e-5,zoom:view.zoom,manual:manual?.t||null,tour:tour.active,ready:tour.ready,stop:tour.index,photo:tour.photo,
      activity:current.c.act,event:current.c.id,style:current.v.style,leader:current.v.leader,
      phase:current.phase,progress:current.progress,u:current.u,weight:current.weight,round:current.round,
      pos:current.pair.map(p=>({x:p.x,y:p.y,z:p.z,r:p.r,on:p.on,sleep:p.sleep,move:p.move,seat:p.seat})),
      contest:current.toyContest,reveal:unseal.inspect(),clothes:closet.inspect(),outings:outings.inspect(),post:parcels.inspect(),workroom:studio.inspect(),movie:stories.inspect(),record:records.inspect(),pursuit:manual?.live&&{kind:manual.live.kind,phase:manual.live.phase,segments:manual.live.segments,thrown:manual.live.thrown,clock:manual.t,goal:manual.live.goal,focus:manual.live.focus,velocity:manual.live.velocity,catches:manual.live.catches,bounces:manual.live.bounces,watch:current.pair.map((p,i)=>({...p.watch,head:characters[i].bones.Head.rotation.toArray().slice(0,3)})),after:manual.after?.id},
      scope:observatory.inspect(),exposure:roomExposure.inspect(),physics:redBall.inspect(),ball:props.ball.position.toArray(),ballHome:{...ballHome},held:roomActions.held,
      attention:ballAttention.inspect(),sleepLocked:ballAsleep(),eyes:current.pair.map((p,i)=>({watch:p.watch||null,expression:characters[i].expression,
        head:characters[i].bones.Head.matrixWorld.toArray(),paws:characters[i].paw.map(a=>a.toArray())})),
      ballCount:home.children.filter(o=>o.name==='Toy_Ball').length,ballUUID:props.ball.uuid,
      placedDishes:props.savedCovers.map(c=>({visible:c.pocket.visible,at:c.pocket.position.toArray()})),
      meal:props.plates.map(p=>({visible:p.dish.visible,size:p.dish.scale.x,at:p.dish.position.toArray()})),
      activeJob:manual&&{id:manual.id,title:manual.title,loops:manual.loops,playEnd:manual.playEnd,end:manual.end,t:manual.t,
        stages:manual.stages.map(c=>({id:c.id,act:c.act,enter:c.enter,seconds:c.seconds,at:c.at}))},
      cabinets:state.doors,apertures:reveal.trace(),fx:foley.inspect(),lamp:roomActions.lamp,spinning:roomActions.spinning,watered:state.watered,
      mounted:[...extras.mounted.keys()],wear:[...extras.worn.keys()],
      pageView:tour.photo>=0?printAt(tour.photo).piece:null,
      visible:home.children.filter(o=>o.visible).map(o=>o.name),
      pixels:renderer.getDrawingBufferSize(new THREE.Vector2()).toArray(),
      contacts:characters.map(d=>d.feet.map(p=>p.delta)),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  }
  function closestPad(leg,ground){
    // Re-read every mesh vertex in world space instead of consulting dog.feet,
    // and intersect the real carpet triangles along the world down vector.
    const low=new V3(0,Infinity,0),pt=new V3();
    leg.traverse(o=>{
      if(!o.isMesh)return;
      const a=o.geometry.attributes.position;
      for(let k=0;k<a.count;k++){
        pt.fromBufferAttribute(a,k).applyMatrix4(o.matrixWorld);
        if(pt.y<low.y)low.copy(pt);
      }
    });
    const hits=new THREE.Raycaster(new V3(low.x,.2,low.z),new V3(0,-1,0),0,.29).intersectObjects(ground,true);
    if(!hits.length)throw Error('Missing surface');
    return {delta:low.y-hits[0].point.y,point:low};
  }
  // Find the actual distal vertex of the rounded forepaw in the authored mesh.
  // This intentionally does not use aimPaw(), pawPoint() or dog.paw.
  function meshTip(dog,k){
    const arm=dog.bones[k?'ArmR':'ArmL'];
    let at=new V3(),low=Infinity;
    const local=new V3(),toLocal=arm.matrixWorld.clone().invert();
    arm.traverse(m=>{
      if(!m.isMesh)return;
      const vs=m.geometry.attributes.position;
      for(let j=0;j<vs.count;j++){
        local.fromBufferAttribute(vs,j).applyMatrix4(m.matrixWorld).applyMatrix4(toLocal);
        if(local.y<low){at.copy(local);low=local.y}
      }
    });
    return at.applyMatrix4(arm.matrixWorld);
  }
  function danceChecks(){
    const ground=['Carpet','Patch','Parquet'].map(n=>home.getObjectByName(n));
    const baseTime=byAct('fetch',.483),base=sampleDay(buildDay(1),baseTime.minute,1);
    const entries=[];
    const poses=(f)=>{
      characters.forEach(dog=>dog.update(f,55555));
      pairContact(f);
    };
    for(let serial=0;serial<4;serial++){
      const job=activity(base,'dance',0,serial);
      let minGround=1,maxSupport=0,minLift=0,maxLift=0,minGrip=999,maxGrip=0;
      let checks=0,grips=0,leadArm=0,replyArm=0,returnError=0,swapped=false,maxRoot=0,maxSlip=0;
      let earlier,ref,maxMeshGrip=0,offerHeight=[],replyHeight=[];
      function highestPaws(){
        return characters.map(d=>max(meshTip(d,0).y,meshTip(d,1).y));
      }
      const {style,leader}=job.v;
      const sample=u=>{
        job.t=job.start.duration+u*min(job.duration,phrases.dance);
        const frame=sampleExtra(job);
        poses(frame);return frame;
      };
      const start=sample(0).pair;
      for(const u of [.025,.08,.118,.161,.213,.275,.301,.357,.398,.441,.47,.5,.546,.611,.665,.718,.782,.827,.897,.955,.978]){
        const f=sample(u);
        if(u===.5)swapped=(f.pair[1].x-f.pair[0].x)*(start[1].x-start[0].x)<0;
        if(u===.118)offerHeight=highestPaws();
        if(u===.827)replyHeight=highestPaws();
        if(u===.118)leadArm=f.pair[leader].dance.solo-f.pair[1-leader].dance.solo;
        if(u===.827)replyArm=f.pair[1-leader].dance.solo-f.pair[leader].dance.solo;
        const result=[];
        for(const [i,dog] of characters.entries()){
          const support=[];
          maxRoot=max(maxRoot,abs(dog.root.position.y));
          for(const [k,suffix] of ['L','R'].entries()){
            const pad=closestPad(dog.bones['Leg'+suffix],ground);
            const track=f.pair[i].contacts[k];
            support.push(pad.delta);
            minGround=min(minGround,pad.delta);
            maxLift=max(maxLift,pad.delta);
            minLift=min(minLift,pad.delta-track.lift);
            checks++;
            result.push(pad.point.toArray());
          }
          maxSupport=max(maxSupport,abs(min(...support)));
        }
        if(f.pair[0].dance.hold>.999){
          for(const k of [0,1]){
            if(style%2&&signOf(k)!==job.v.side)continue;
            const d=characters[0].paw[k].distanceTo(characters[1].paw[1-k]);
            maxMeshGrip=max(maxMeshGrip,meshTip(characters[0],k).distanceTo(meshTip(characters[1],1-k)));
            minGrip=min(minGrip,d);maxGrip=max(maxGrip,d);grips++;
          }
        }
        if(u===.441)ref=result.flat();
      }
      // Continuous planted-phase check within the most demanding turn.
      for(let k=0;k<32;k++){
        const frame=sample(.408+k*.0036),points=[];
        for(let i=0;i<2;i++)for(let leg=0;leg<2;leg++){
          const contact=frame.pair[i].contacts[leg],at=characters[i].feet[leg].anchor;
          const old=earlier?.[i*2+leg];
          if(contact.planted&&old)maxSlip=max(maxSlip,old.distanceTo(at));
          points.push(contact.planted?at.clone():null);
        }
        earlier=points;
      }
      sample(.441);
      let seekError=0;
      characters.flatMap(d=>['LegL','LegR'].flatMap(n=>closestPad(d.bones[n],ground).point.toArray()))
        .forEach((x,j)=>seekError=max(seekError,abs(x-ref[j])));
      job.t=job.end;
      sampleExtra(job).pair.forEach((p,i)=>returnError=max(returnError,dist(p,base.pair[i])));
      entries.push({style,leader,checks,grips,leadArm,replyArm,swapped,minGround,maxSupport,maxLift,minLift,
        minGrip,maxGrip,maxMeshGrip,offerHeight,replyHeight,maxRoot,maxSlip,seekError,returnError});
    }
    const daily=plan.filter(c=>c.act==='dance').map(c=>{
      const samples=[];
      for(const u of [.133,.354,.5,.779,.861]){
        const f=sampleCue(c,c.start+toMinutes(c.enter+(c.length-c.enter)*u),state.day);
        poses(f);
        const support=characters.map(dog=>Math.min(...['LegL','LegR'].map(n=>closestPad(dog.bones[n],ground).delta)));
        samples.push({u,support,root:characters.map(d=>d.root.position.y),order:Math.sign(f.pair[1].x-f.pair[0].x)});
      }
      return {title:c.title,leader:c.v.leader,style:c.v.style,samples};
    });
    poses(current);
    return {entries,daily};
  }
  function screen(v){
    const p=v.clone().project(camera);
    return {x:(1+p.x)*viewport.width*.5,y:(1-p.y)*viewport.height*.5};
  }
  function updateProbe(snap=true){
    const s=current=manual?sampleExtra(manual):atClock();
    if(snap&&!studio.studyView()&&!stories.filmView(s)&&!outings.cameraMode(s)&&!studio.artCamera(s))frameView(s,0,true);
    return look();
  }
  function centerShot(x,y,z,yaw,pitch,h,distance=33.5){
    setView('free');
    view.center.set(x,y,z);view.target.copy(view.center);
    view.height=h;view.freeHeight=h;view.zoom=1;view.orbit=0;
    view.yaw=yaw;view.pitch=pitch;view.distance=distance;
    orientView(yaw,pitch);projectView();view.locked=true;
  }
  window.houseProof={
    hold:false,
    ballSight:(x,y,z)=>ballAttention.trace(x===undefined?props.ball.position:{x,y,z}),
    quilt(){
      const g=scene.getObjectByName('Bed quilt'),a=g.geometry.attributes.position.array;
      let checksum=0;
      for(let i=0;i<a.length;i++)checksum+=a[i]*(i%7+1);
      return {visible:g.visible,checksum,vertices:a.length/3};
    },
    screen:(x,z,y=floorAt(x,z))=>screen(new V3(x,y,z)),
    ballPoint:()=>screen(props.ball.position),pick:(x,y)=>{const p=pick(x,y);return {name:p.name,photo:p.photo?.i,id:p.id,dog:p.dog,hint:p.hint}},
    camera:centerShot,
    valid(x,z){const p={x,z};return {issue:validBall(p)||roomActions.cabinets.clearance(p),stage:groundStage(p)}},
    solve(){return updateProbe()},
    job(t,snap=true){if(!manual)throw Error('No manual job');manual.t=t;return updateProbe(snap)},
    pose(n,u){const c=manual.stages[n];manual.t=c.at+c.enter+c.seconds*u;return updateProbe()},
    advance(seconds,snap=true){if(!state.paused)advanceHouse(seconds);return updateProbe(snap)},
    doors(){return [...roomActions.cabinets.parts.values()].map(o=>({name:o.node.name,value:o.value,open:o.open,
      center:o.node.getWorldPosition(new V3()).toArray(),yaw:o.node.rotation.y,kind:o.node.userData.motion}))},
    movable(id){const o=home.getObjectByName(id);return {at:o.position.toArray(),rot:o.rotation.toArray().slice(0,3),scale:o.scale.toArray()}},
    toggleDoor(id){return roomActions.cabinets.toggle(id)},
    worldPoint(id){const t=extras.mounted.get(id);return screen(new THREE.Box3().setFromObject(t.node).getCenter(new V3()))},
    async readySounds(){await foley.decoded();return foley.inspect()},
    sheets(){
      return mountedPrints.map(p=>{
        const n=home.getObjectByName(p.piece),frame=mountedFrame(p),q=screen(frame.center);
        return {id:p.i,piece:p.piece,story:p.story,surface:p.source,at:frame.center.toArray(),
          normal:frame.normal.toArray(),dot:view.eye.dot(frame.normal),paper:screen(frame.center),
          centerHit:pick(q.x,q.y)?.photo?.piece,visible:visibleMesh(n),corners:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{
            const v=frame.center.clone().addScaledVector(frame.right,x*frame.width*.451).addScaledVector(frame.up,y*frame.height*.449);
            return screen(v)
          })};
      });
    },
    movement(){
      const solids=home.children.filter(n=>floorNames.has(n.name));
      const result={stride:[],pass:[],holds:[],playRounds:[],pairs:0,maxSupport:0,plantedSlip:0,
        highestToe:0,largestBallStep:0,minFloor:100,lowestHand:100,highestHand:0,maximumContactGap:0};
      const sample=sampleDay(plan,603.25,state.day);
      const job=activity(sample,'fetch',.211,0);
      const stage=job.stages[0];
      const brush=plan.find(c=>c.id==='morning.brush');
      const travel=brush.paths[0],t0=travel.delay+travel.out+.73;
      let prior=null;
      for(let j=0;j<32;j++){
        const t=t0+j*.029;
        const f=sampleCue(brush,brush.start+toMinutes(t*brush.enter/brush.paths.duration),state.day);
        const actor=characters[0];
        actor.update(f,realTime);
        const pose=f.pair[0];
        const feet=[0,1].map(k=>closestPad(actor.bones[k?'LegR':'LegL'],solids).delta);
        const tips=actor.feet.map(q=>q.anchor.clone());
        for(let k=0;k<2;k++)if(prior?.stance[k]&&pose.treads?.[k].planted&&pose.move>.997){
          const a=tips[k],b=prior.tips[k];
          result.plantedSlip=max(result.plantedSlip,hypot(a.x-b.x,a.z-b.z));
          result.pairs++;
        }
        result.maxSupport=max(result.maxSupport,abs(min(...feet)));
        result.highestToe=max(result.highestToe,...feet);
        prior={stance:[0,1].map(k=>pose.treads?.[k].planted),tips};
        if(j%5===0)result.stride.push({t,speed:pose.move,footHeight:feet});
      }
      for(const v of [.017,.316,.541,.816]){
        job.t=stage.at+stage.enter+v*stage.seconds;
        const f=sampleExtra(job);
        result.playRounds.push({index:f.round,style:f.v.style,leader:f.v.leader});
      }
      let prev=null;
      const duration=stage.seconds/4;
      for(let j=0;j<=126;j++){
        job.t=stage.at+stage.enter+j*duration/126;
        const f=sampleExtra(job),b=f.ball,spot=new V3(b.x,b.y,b.z);
        result.minFloor=min(result.minFloor,b.y-floorAt(b.x,b.z)-ballRadius);
        if(prev)result.largestBallStep=max(result.largestBallStep,spot.distanceTo(prev));
        prev=spot;
        if(j%21===0)result.pass.push({seconds:j*duration/126,ball:spot.toArray()});
        const i=f.pair.findIndex(p=>p.hit>.982);
        if(i<0)continue;
        for(const dog of characters)dog.update(f,realTime);
        pairContact(f);
        const hand=+(f.pair[i].nearSign>0);
        const tip=meshTip(characters[i],hand),gap=max(0,tip.distanceTo(spot)-ballRadius);
        result.maximumContactGap=max(result.maximumContactGap,gap);
        result.lowestHand=min(result.lowestHand,tip.y);result.highestHand=max(result.highestHand,tip.y);
        result.holds.push({j,i,tipHeight:tip.y,gap});
      }
      characters.forEach(d=>d.update(current,realTime));pairContact(current);
      return result;
    },
    footRead(){
      const floor=home.children.filter(n=>floorNames.has(n.name));
      return characters.map(d=>['LegL','LegR'].map(s=>closestPad(d.bones[s],floor).delta));
    },
    look,danceChecks,audio:()=>foley.inspect(),pinned:()=>!!home.getObjectByName('Print_Fridge').userData.pinned,
    sight(){
      const eye=camera.position.clone().sub(view.center).normalize();
      function ahead(p,ignore){
        const faces=new THREE.Raycaster(p,eye,.013,Math.max(.013,view.distance-.101))
          .intersectObjects(home.children.filter(o=>o.visible&&!ignore.includes(o.name)),true);
        const names=new Set();
        for(const h of faces){
          let top=h.object,found=false;
          while(top.parent&&top.parent!==home){if(!top.visible)found=true;top=top.parent}
          if(!found&&top.visible&&!reveal.clipped?.(h))names.add(top.name);
        }
        return [...names];
      }
      const paper=travelPrints.map(p=>{
        const n=home.getObjectByName(p.piece);
        return {name:n.name,visible:n.visible,blockedBy:ahead(n.getWorldPosition(new V3()),[n.name])};
      });
      const eyes=characters.map(dog=>ahead(dog.bones.Head.localToWorld(new V3(0,.046,.468)),['Bai','Jin']));
      return {paper,eyes};
    },
    jump(act,u=.37,day=1,which=0){
      if(tour.active)tour.close();
      const {minute}=byAct(act,u,day,which);
      state.paused=true;setView('pair',true);jump(minute,day);return look();
    },
    at(minute,day=1){state.paused=true;jump(minute,day)},
    dance(serial,u){
      const when=byAct('fetch',.483);
      state.paused=true;setView('pair',true);jump(when.minute);
      manual=activity(current,'dance',0,serial);
      manual.t=manual.start.duration+u*min(manual.duration,phrases.dance);
      current=sampleExtra(manual);
      frameView(current,0,true);
      return {style:manual.v.style,leader:manual.v.leader};
    },
    point(name){
      const n=home.getObjectByName(name);
      const point=new THREE.Box3().setFromObject(n).getCenter(new V3()).project(camera);
      return {x:(1+point.x)*viewport.width/2,y:(1-point.y)*viewport.height/2,visible:n.visible};
    },
    memory(i,j=-1){tour.enter(i,j,true)}
  };
}
