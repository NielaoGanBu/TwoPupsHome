// Inert in regular play. These inspectors never write rewards directly.
// #verify calls the same clock, picture test, interval union and settlement as
// tick(), only in small deterministic steps without redrawing every sample.
if(location.hash==='#verify'){
  function witness(seconds,options={}){
    const slice=options.dt||.103,report={evaluations:0,shown:0,missed:0,start:parcels.inspect().count,
      maxSeen:0,initial:state.minute,beats:[],phase:'',startJob:manual?.id,positions:[],reason:''};
    const stop=options.toEnd?manual:null;
    let hold=window.houseProof.hold,elapsed=0;
    window.houseProof.hold=true;
    parcels.clear();
    for(let t=0;t<seconds-1e-8;t+=slice){
      if(stop&&stop!==manual)break;
      const dt=min(slice,seconds-t);
      roomExposure.refresh();
      if(state.paused||holdingPanel()||document.hidden){
        parcels.clear();report.reason='frozen';break;
      }
      const f=current=manual?sampleExtra(manual):atClock();
      if(!stories.filmView(f)&&!outings.cameraMode(f)&&!studio.artCamera(f)&&!roomActions.holding)frameView(f,dt,!options.keepLens&&t===0);
      if(!options.keepLens&&!manual?.film&&view.mode==='free')setView('pair',true);
      if(t===0||floor(t*3)!==floor((t-slice)*3)){
        reveal(f,dt);camera.updateMatrixWorld();
      }
      parcels.frame(f);
      const seen=parcels.status();
      if(seen?.active)report.shown++;else report.missed++;
      report.maxSeen=max(report.maxSeen,seen?.seen||0);report.evaluations++;
      if(f.c.act==='story'&&!report.beats.includes(f.c.beat))report.beats.push(f.c.beat);
      if(report.evaluations%21===1)report.positions.push([+t.toFixed(2),seen?.active,f.phase,f.c.id]);
      parcels.advance(dt);advanceHouse(dt);elapsed+=dt;
    }
    const f=current=manual?sampleExtra(manual):atClock();
    if(!stories.filmView(f)&&!outings.cameraMode(f)&&!studio.artCamera(f)&&!roomActions.holding)frameView(f,0,!options.keepLens);
    parcels.frame(f);
    report.end=parcels.inspect().count;report.elapsed=elapsed;report.minute=state.minute;
    report.status=parcels.status();report.endJob=manual?.id;report.phase=f.phase;
    window.houseProof.hold=hold;return report;
  }
  function checkFits(){
    const sets=prizes.concat(initialWear).filter(item=>item.kind==='wearable');
    const before=characters.map(a=>({...a.tailor.chosen}));
    const summary={combinations:0,frames:0,heads:0,visibleBodies:0,duplicateSurfaces:0,
      toeDeviation:0,wrongFur:0,missingCollar:0,unexpectedHead:0,forepawDeviation:0,nonfinite:0,minHatEarClearance:10};
    const snapshots=[];
    const bodies=sets.filter(s=>s.slot==='body'),heads=sets.filter(s=>s.slot==='head'),bow=sets.find(s=>s.slot==='neck');
    const formats=Object.entries({eat:.37,drink:.331,dance:.457,hug:.45,sleep:.71,nap:.39,concert:.211,brush:.52,fetch:.381,shower:.517,book:.553,walk:null});
    const frames=formats.map(([act,u])=>{
      const c=plan.find(s=>s.act===(act==='walk'?'cook':act));
      return sampleCue(c,c.start+toMinutes(u==null?c.enter*.551:c.enter+u*(c.length-c.enter)),state.day);
    });
    for(let n=0;n<bodies.length;n++){
      const ids={body:bodies[n],head:heads[n%heads.length],neck:bow};
      for(const dog of characters){dog.tailor.apply(ids);summary.combinations++}
      const seen=[];
      for(const [k,f] of frames.entries()){
        for(const dog of characters)dog.update(f,realTime);
        pairContact(f);props.update(f,0);household(f);settlePlush(f);
        for(const [i,dog] of characters.entries()){
          const dressed=dog.tailor;
          const shape=dressed.shell;
          summary.frames++;
          const under=dressed.originals.find(q=>q.n.name.endsWith('_Coat'));
          const shirt=shape.find(s=>s.name==='TailoredTorso');
          if(under.n.visible===shirt.visible)summary.duplicateSurfaces++;
          if(shirt.visible)summary.visibleBodies++;
          if(i&&!dog.root.getObjectByName('J_Collar').visible)summary.missingCollar++;
          for(const {n,owner,mat,geo} of dressed.base){
            if(mat!==n.material||geo!==n.geometry)summary.wrongFur++;
            if(!n.matrixWorld.elements.every(Number.isFinite))summary.nonfinite++;
            if(/Leg/.test(owner)){
              const a=n.geometry.attributes.position.array,b=geo.attributes.position.array;
              for(let j=0;j<a.length;j++)summary.toeDeviation=max(summary.toeDeviation,abs(a[j]-b[j]));
            }
            if(!/Arm/.test(owner)||shape.length<2)continue;
            const sleeve=shape.find(o=>o.name==='Tailored_'+owner);
            if(n.visible===sleeve.visible)summary.duplicateSurfaces++;
            const a=sleeve.geometry.attributes.position,b=geo.attributes.position;
            for(let j=0;j<a.count;j++)if(b.getY(j)<-.218){
              const deviation=hypot(a.getX(j)-b.getX(j),a.getY(j)-b.getY(j),a.getZ(j)-b.getZ(j));
              summary.forepawDeviation=max(summary.forepawDeviation,deviation);
            }
          }
          const hat=dressed.wear.get('head');
          if(hat.visible){
            summary.heads++;
            if(f.pair[i].sleep>.16)summary.unexpectedHead++;
            const inv=dog.bones.Head.matrixWorld.clone().invert(),p=new V3();
            let left=99,right=-99;
            hat.traverse(m=>{
              if(!m.isMesh)return;
              const a=m.geometry.attributes.position;
              for(let j=0;j<a.count;j++){
                p.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
                if(p.y>.366){left=min(left,p.x);right=max(right,p.x)}
              }
            });
            for(const [side,ear] of [dog.bones.EarL,dog.bones.EarR].entries())ear.traverse(m=>{
              if(!m.isMesh)return;
              const a=m.geometry.attributes.position;
              for(let j=0;j<a.count;j++){
                p.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
                if(p.y<.409)continue;
                summary.minHatEarClearance=min(summary.minHatEarClearance,side?p.x-right:left-p.x);
              }
            });
          }
          if(!i)seen.push({act:formats[k][0],head:hat.visible,body:shirt.visible,neck:dressed.wear.get('neck').visible});
        }
      }
      snapshots.push({body:ids.body.id,head:ids.head.id,seen});
    }
    for(const [i,d] of characters.entries()){d.tailor.apply(before[i]);d.update(current,realTime)}
    pairContact(current);
    return {summary,snapshots};
  }
  Object.assign(window.houseProof,{witness,checkFits,
    odds:()=>prizeSets.map(s=>({name:s.name,weights:prizes.map(p=>ticketCount(s,p))})),
    studioRoute:()=>Object.fromEntries(['idle','prep','pillow','nook','couch'].map(key=>
      [key,routePair(stations[key],stations.art).map(p=>p.points)])),
    artNames:()=>studio.inspect().works.map(workName)
  });
}
if(location.hash==='#verify'){
  window.houseProof.checkContacts=function(){
    const result={},before=characters.map(d=>({...d.tailor.chosen}));
    const materialOutfits=[
      {body:prizesById.get('moon.robe'),head:prizesById.get('glaze.beret'),neck:prizesById.get('petal.bow')},
      {body:prizesById.get('petal.sailor'),head:prizesById.get('cider.chef')}
    ];
    characters.forEach((d,i)=>d.tailor.apply(materialOutfits[i]));
    const v=new V3(),w=new V3(),neighbor=new V3(),local=new V3();
    const totals={frames:0,vertices:0,minHead:9,overlapBefore:0,overlapAfter:0,groundError:0,minStep:9,
      maxSeamMotion:0,maxEarLift:0,roots:0,seconds:0};
    const make=()=>({points:0,gt2cm:0,worst:0,total:0,case:null});
    const groups={};
    const sample=(key,pass,depth,tag)=>{
      const row=groups[key]??={rest:make(),soft:make()};
      const m=row[pass];
      if(depth>m.worst){m.case=tag;m.worst=depth}
      m.total+=max(0,depth);m.points++;
      if(depth>.02)m.gt2cm++;
      if(depth>.037){if(pass==='rest')totals.overlapBefore++;else totals.overlapAfter++}
    };
    function pose(f,label){
      characters.forEach(d=>d.update(f,0));pairContact(f);observatory.draw(f);
      blanket(f);props.update(f,0);household(f);
      const start=performance.now();settlePlush(f);totals.seconds+=(performance.now()-start)/1000;
      const distHead=characters[0].headPos.distanceTo(characters[1].headPos);
      totals.minHead=min(totals.minHead,distHead);
      for(const [i,dog] of characters.entries()){
        const p=f.pair[i],id=(i?'J ':'B ')+label;
        const contact=dog.soft;totals.frames++;
        const head=dog.bones.Head.matrixWorld.clone().invert(),body=dog.bones.Body.matrixWorld.clone().invert();
        const other=characters[1-i].bones.Head.matrixWorld.clone().invert();
        const cloth=!!dog.tailor.chosen.body&&!dog.tailor.hidden;
        const fit=dog.tailor.shell[0];
        const legs=dog.feet;
        if(p.move>.041&&p.seat+p.hop+p.sleep<.001){
          totals.groundError=max(totals.groundError,abs(min(...legs.map(q=>q.delta))));
          totals.minStep=min(totals.minStep,legs[0].anchor.distanceTo(legs[1].anchor));
        }
        if(fit?.visible){
          const a=fit.geometry.attributes.position;
          for(let j=0;j<a.count;j+=31){
            fit.getVertexPosition(j,v);w.fromBufferAttribute(a,j);
            totals.maxSeamMotion=max(totals.maxSeamMotion,v.distanceTo(w));
          }
        }
        for(const [j,part] of [...contact.ears,contact.tail].entries()){
          const isEar=j!==2,sign=signOf(j);
          const m=part.node.matrixWorld;
          for(let k=0;k<part.a.count;k+=3){
            const u=part.ratios[k];
            if(u<.063){
              w.fromArray(part.original,k*3);v.fromBufferAttribute(part.a,k);
              totals.roots=max(totals.roots,v.distanceTo(w));
            }
            if(u<(isEar?(i?.51:.493):.624))continue;
            totals.vertices++;
            for(const pass of ['rest','soft']){
              if(pass==='rest')v.fromArray(part.original,k*3);else v.fromBufferAttribute(part.a,k);
              v.applyMatrix4(m);
              w.copy(v).applyMatrix4(head);
              local.copy(v).applyMatrix4(body);
              if(!isEar){
                sample('tail-body',pass,local.z-cocoonBack(local,cloth),id);
                if(!p.sleep&&!p.hop&&p.on!=='starloft')sample('tail-floor',pass,floorAt(v.x,v.z)-v.y,id);
              }else{
                sample(i?'drooping-head':'upright-head',pass,pearRadius(w.x,w.y,w.z,i)-w.x*sign,id);
                sample('ear-jacket',pass,cocoonX(local,cloth)-local.x*sign,id);
                neighbor.copy(v).applyMatrix4(other);
                sample('ear-friend',pass,pearRadius(neighbor.x,neighbor.y,neighbor.z,1-i)-abs(neighbor.x),id);
              }
            }
          }
        }
        totals.maxEarLift=max(totals.maxEarLift,contact.fields.earCorrection);
      }
    }
    const samples=[];
    for(const act of ['dance','shake','fetch','chase','eat','hug','lean','book','groom','flower','paws',
                        'atlas','serve','sleep','nap','brush','stretch','plants','concert','shower']){
      const c=plan.find(s=>s.act===act);
      for(const u of [.041,.172,.341,.578,.699,.86,.934])samples.push([sampleCue(c,c.start+toMinutes(c.enter+u*(c.length-c.enter)),state.day),act+' '+u]);
    }
    for(const act of ['brush','eat','cook','concert','atlas','plants','juice']){
      const c=plan.find(s=>s.act===act);
      for(let k=1;k<18;k++)samples.push([sampleCue(c,c.start+toMinutes(c.enter*k/18),state.day),'walk '+act+' '+k]);
    }
    let route=readyPursuit(atClock(),'foam',pos(-5.481,-4.013),9);
    aimPursuit(route,{x:-5.481,z:-4.013,y:.74,valid:true});
    for(let k=0;k<48;k++){
      if(k===14)aimPursuit(route,{x:-6.114,z:6.32,y:.724,valid:true});
      stepPursuit(route,.114);samples.push([samplePursuit(route),'moving bubbles '+k]);
    }
    for(const input of samples)pose(...input);
    for(const [i,dog] of characters.entries()){
      dog.tailor.apply(before[i]);dog.update(current,realTime);
    }
    pairContact(current);settlePlush(current);blanket(current);props.update(current,realTime);household(current);
    for(const group of Object.values(groups))for(const m of Object.values(group)){
      m.ratio=m.gt2cm/m.points;m.mean=m.total/m.points;delete m.total;
    }
    return {summary:totals,groups};
  };
}
