// Automatic framing follows motion, not a succession of hard-coded cuts.
// Manual orbit, a held pointer, the album and a timeline seek remain exact.
let lensTrack=null;
function resetPoseBridge(){lensTrack=null}
function capturePoseLens(){
  return {orientation:camera.quaternion.clone(),center:view.center.clone(),height:view.height,distance:view.distance};
}
function writePoseLens(a){
  view.center.copy(a.center);view.height=a.height;view.distance=a.distance;
  view.eye.set(0,0,1).applyQuaternion(a.orientation);
  view.up.set(0,1,0).applyQuaternion(a.orientation);
  view.right.set(1,0,0).applyQuaternion(a.orientation);
  projectView();
}
function composeCamera(f,dt,instant=false){
  if(studio?.studyView()){resetPoseBridge();return}
  const follow=['pair','bai','jin'].includes(view.mode);
  const held=roomActions.holding||roomActions.placing;
  if(held&&!stories?.active){resetPoseBridge();return}
  if(!instant&&view.locked&&lensTrack?.span&&lensTrack.mode===view.mode){
    // Freeze the exact in-flight composition. Resume from this same point.
    writePoseLens(lensTrack.display);return;
  }
  // A previous automatic shot has a displayed pose and an unfiltered goal.
  // Never feed a partially blended frame back into a fixed shot's solver.
  const eligible=follow&&!instant&&!motionReduced&&!view.locked;
  const prev=eligible&&lensTrack?.mode===view.mode?lensTrack:null;
  if(prev?.span)writePoseLens(prev.goal);
  const scene=stories?.filmView(f)?'film':outings?.cameraMode(f)?'visit':studio?.artCamera(f)?'making':rug?.cameraShot(f)?'cloth':'follow';
  if(scene==='follow')frameView(f,dt,instant);
  const aim=capturePoseLens();
  if(!eligible||held||!['pair','bai','jin'].includes(view.mode)){
    resetPoseBridge();return;
  }
  const tag=[scene,f.c.id,f.c.beat||'',f.phase||'daily',f.arrival===1?'action':'travel'].join('/');
  const model={tag,mode:view.mode,goal:aim,display:aim,span:0};
  if(prev){
    if(prev.tag!==tag){
      const angle=prev.display.orientation.angleTo(aim.orientation);
      const pan=prev.display.center.distanceTo(aim.center);
      const zoom=abs(Math.log(prev.display.height/aim.height));
      const depth=abs(prev.display.distance-aim.distance);
      if(angle>.019||pan>.052||zoom>.017||depth>.25||scene!==prev.scene){
        model.start=prev.display;model.age=0;
        model.span=clamp(.347+.164*angle+.05*pan+.186*zoom,.357,.83);
      }
    }else if(prev.span){
      model.start=prev.start;model.age=prev.age;model.span=prev.span;
    }
    if(model.span){
      model.age+=dt;
      const u=clamp(model.age/model.span);
      if(u<1){
        const a=model.start,k=u*u*u*(10+u*(-15+6*u));
        const d=a.center.distanceTo(aim.center);
        const widening=min(1.074,d*.165)*sin(PI*k);
        model.display={
          center:a.center.clone().lerp(aim.center,k),
          height:exp(mix(Math.log(a.height),Math.log(aim.height),k))+widening,
          orientation:a.orientation.clone().slerp(aim.orientation,k),
          distance:exp(mix(Math.log(a.distance),Math.log(aim.distance),k))
        };
        writePoseLens(model.display);
      }else model.span=0;
    }
  }
  model.scene=scene;lensTrack=model;
}
// Weight the sine values, never the clock. Re-entering a frozen invitation
// can be minutes away in phase. A time lerp would rattle the ears and tail.
function slowWave(f,frequency,offset=0){
  const b=sin(f.time*frequency+offset);
  return f.restoreClock===undefined?b:mix(sin(f.restoreClock*frequency+offset),b,f.resumeAmount);
}
function blinkWave(f,i){
  const at=t=>1-bell(wrap(t+i*2.2,3.75+.49*i),0,.067,.094,.18);
  return f.restoreClock===undefined?at(f.time):mix(at(f.restoreClock),at(f.time),f.resumeAmount);
}
