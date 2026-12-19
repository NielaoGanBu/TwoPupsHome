// South windows share one continuous, hand-drawn landscape in world
// coordinates. Recessed foreground cottages, glass and jambs are in the GLB.
// The far layers have successively smaller apparent camera motion.
function createObservatory(){
  const yoke=home.getObjectByName('Scope_Yoke'),tube=home.getObjectByName('Scope_Tube'),focus=home.getObjectByName('Scope_Focus');
  const eye=new V3(),ocular=new V3(),objective=new V3(),wheel=new V3();
  const axis=new V3(1,0,0),rotation=new THREE.Quaternion();
  const twilight={value:0},sun={value:1},wet={value:0},clock={value:0},shift={value:0};
  const panorama=new THREE.ShaderMaterial({
    name:'South valley',uniforms:{twilight,sun,wet,clock,shift},
    side:THREE.DoubleSide,toneMapped:false,
    vertexShader:`
      varying vec2 vista;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vista=p.xy;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec2 vista;
      uniform float twilight,sun,wet,clock,shift;
      float hash(vec2 p){
        vec3 k=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        k+=dot(k,k.yzx+33.33);
        return fract((k.x+k.y)*k.z);
      }
      float disk(vec2 p,float r,float aa){
        return 1.-smoothstep(r-aa,r+aa,length(p));
      }
      float light(vec2 p,float r,float aa){
        vec2 xy=abs(p);
        float d=pow(sqrt(xy.x)+sqrt(xy.y),2.);
        return 1.-smoothstep(r-aa*2.,r+aa*2.,d);
      }
      float puff(vec2 p,float s,float aa){
        p/=s;
        return max(max(disk(p*vec2(1.,2.9),.21,aa),disk((p-vec2(-.194,-.018))*vec2(1.,2.6),.145,aa)),
          max(disk((p-vec2(.185,-.01))*vec2(1.,2.4),.132,aa),disk((p-vec2(-.041,.033))*vec2(1.,1.52),.155,aa)));
      }
      float birds(vec2 p,float aa){
        float x=abs(p.x);
        float d=abs(p.y-(.04-5.3*(x-.089)*(x-.089)));
        return (1.-smoothstep(.005,.008+aa,d))*(1.-smoothstep(.103,.154,x));
      }
      float stars(vec2 p,float aa,float seed){
        vec2 g=floor(p),s=fract(p)-.5;
        float k=hash(g+seed);
        vec2 local=s+.66*(vec2(hash(g.yx+23.9*seed),hash(g+61.3*seed))-.5);
        float size=.011+.034*pow(k,5.);
        float pulse=.73+.255*sin(6.283*k+clock*(.91+1.74*hash(g+seed+2.)));
        return step(.62,k)*pulse*(disk(local,size,aa)+.19*disk(local,size*2.46,aa*2.));
      }
      void main(){
        float aa=clamp(length(fwidth(vista))*.515,.0014,.029);
        vec2 p=vista;
        float x=p.x,y=p.y,h=smoothstep(.75,3.245,y);
        float dark=1.-sun;
        vec3 top=mix(vec3(.016,.032,.146),vec3(.196,.568,.842),sun);
        vec3 base=mix(vec3(.252,.316,.52),vec3(.97,.891,.651),sun);
        top=mix(top,vec3(.359,.287,.481),twilight*.94);
        base=mix(base,vec3(1.,.53,.293),twilight);
        vec3 c=mix(base,top,smoothstep(.15,.92,h));
        float haze=pow(max(0.,1.-abs(y-2.371-.195*sin(x*.97)+x*.092)*1.087),3.);
        c+=dark*vec3(.061,.042,.13)*haze;
        c=mix(c,vec3(.218,.313,.422)*(.462+.538*sun),wet*.54);
        float glow=(stars(p*4.49,aa*4.49,3.4)+.71*stars(p*8.71,aa*8.71,7.2));
        vec2 moon=p-vec2(2.217,2.592);
        float crescent=disk(moon,.194,aa)*(1.-disk(moon-vec2(.089,.052),.169,aa));
        c+=vec3(.201,.142,.073)*exp(-6.*length(moon))*dark;
        c+=glow*dark*(1.-.74*wet)*vec3(1.,.906,.643);
        c=mix(c,vec3(1.,.876,.491),crescent*dark*(1.-wet*.72));
        for(int i=0;i<10;i++){
          float j=float(i),v=hash(vec2(j,5.));
          vec2 at=vec2(1.614+j*.557,2.117+.738*v);
          if(i==2)at=vec2(2.866,1.866);
          if(i==3)at=vec2(2.721,2.004);
          vec2 q=p-at;
          float beam=.75+.24*sin(clock*1.332+v*5.);
          float star=light(q,.045+.041*v*beam,aa)+.73*disk(q,.009,aa);
          c+=vec3(1.,.834,.451)*dark*(1.-wet*.456)*(star+.168*exp(-27.*length(q)));
        }
        vec2 cloud=vec2(x+.14*shift+.146*sin(clock*.079),y);
        float fog=max(max(puff(cloud-vec2(1.718,2.181),1.23,aa),puff(cloud-vec2(4.49,2.42),1.536,aa)),
          max(puff(cloud-vec2(6.243,2.078),.918,aa),puff(cloud-vec2(3.234,2.707),.697,aa)));
        c=mix(c,mix(vec3(.338,.413,.601),vec3(.999,.939,.839),sun),fog*(.137+.712*sun+.137*wet));
        for(int i=0;i<3;i++){
          vec2 b=vec2(2.729+.326*float(i),2.026+.093*float(i));
          c=mix(c,vec3(.102,.197,.222),sun*birds((cloud-b)*1.34,aa));
        }
        float farX=x+.162*shift;
        float y1=1.444+.172*sin(farX*1.874)+.106*sin(farX*3.79)+.036*cos(farX*6.82);
        c=mix(c,mix(vec3(.122,.181,.347),vec3(.278,.516,.589),sun),1.-smoothstep(y1-aa,y1+aa,y));
        float midX=x+.091*shift;
        float y2=1.238+.113*sin(midX*2.978+2.3)+.069*cos(midX*5.562);
        c=mix(c,mix(vec3(.055,.132,.235),vec3(.165,.437,.353),sun),1.-smoothstep(y2-aa,y2+aa,y));
        // Warm glints on the far bank and a pale ribbon of water below.
        float bank=1.096+.039*cos(midX*4.393);
        vec2 cells=vec2(midX*13.,(y-bank)*34.);
        vec2 cell=floor(cells);
        float lamp=step(.687,hash(cell))*disk(fract(cells)-.53,.164,aa*16.);
        c+=vec3(.83,.491,.147)*dark*lamp*step(0.,cells.y)*step(cells.y,2.)*step(y,y2);
        vec3 river=mix(vec3(.086,.217,.327),vec3(.282,.664,.659),sun);
        float water=step(.79,y)*(1.-smoothstep(bank-aa,bank+aa,y));
        c=mix(c,river+vec3(.081,.113,.115)*step(.857,hash(floor(vec2(x*4.21+clock*.141,y*61.)))),water);
        vec2 tower=p-vec2(3.429+.085*shift,1.18);
        float hut=max(abs(tower.x)*1.16,abs(tower.y)*.388);
        if(hut<.071)c=mix(vec3(.151,.111,.214),vec3(.941,.681,.419),sun);
        if(abs(tower.x)+abs(tower.y-.184)*.673<.097&&tower.y>.144)c=vec3(.456,.157,.155);
        c+=vec3(1.,.731,.26)*disk(tower-vec2(0.,.113),.026,aa);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  for(const name of ['Cut_Front2','Cut_FrontBay'])home.getObjectByName(name).traverse(m=>{
    if(!m.isMesh||m.material.name!=='Ink_81beda')return;
    m.material=panorama;m.castShadow=false;m.receiveShadow=false;
  });
  let last=null;
  const P=new V3(...A.telescope);
  const focusCenter=new V3(0,-.26,-.677);
  const world=(node,x,y,z,out)=>out.set(x,y,z).applyQuaternion(node.quaternion).add(node.position);
  const anchor=new V3();
  const readingLamp=put(scene,new THREE.PointLight(0xffdfb1,0,5.89,1.4),3.56,2.54,7.873);
  function draw(f){
    sun.value=scopeLight(f.minute);
    wet.value=cloudCover(f.day,f.minute);
    twilight.value=bell(f.minute,322,383,431,491)+bell(f.minute,998,1090,1103,1196);
    shift.value=view.eye.x;
    clock.value=motionReduced?0:f.time;
    const a=f.scope;
    readingLamp.intensity=(1-sun.value)*(1-(stories?.dark||0))*3.1;
    if(!a&&!last)return;
    const w=a?.fade??(a?1:0);
    const yaw=mix(-.813,a?.yaw??-.813,w),pitch=mix(.279,a?.elevation??.279,w);
    const y=mix(P.y,a?.height??P.y,w);
    tube.position.set(P.x,y,P.z);
    tube.rotation.set(-pitch,yaw,0,'YXZ');
    yoke.position.copy(tube.position);yoke.rotation.set(0,yaw,0);
    // Rotate both knobs around their own axle. The optical centre remains
    // fixed when a paw turns the pinion.
    rotation.setFromAxisAngle(axis,w*(a?.wheel||0));
    focus.quaternion.copy(tube.quaternion).multiply(rotation);
    focus.position.copy(focusCenter).applyQuaternion(tube.quaternion).add(tube.position)
      .sub(anchor.copy(focusCenter).applyQuaternion(focus.quaternion));
    if(!a){last=null;return}
    const observer=characters[a.viewer],other=characters[1-a.viewer];
    const k=0,l=a.lens;
    world(tube,0,0,tube.userData.ocular,ocular);
    world(tube,0,0,tube.userData.objective,objective);
    world(tube,signOf(k)*.242,-.262,-.733,wheel);
    const head=observer.bones.Head;
    eye.set(l.x,l.y,l.z).applyMatrix4(head.matrixWorld);
    const amount=a.leanIn*w;
    if(amount>0){
      // Final few millimetres of alignment account for breathing and the
      // two face profiles. Never pull the dog across the floor for a closeup.
      const target=anchor.set(0,0,-.055).applyQuaternion(tube.quaternion).add(ocular);
      const local=head.parent.worldToLocal(target.clone()).sub(head.parent.worldToLocal(eye.clone())).clampLength(0,.056);
      head.position.addScaledVector(local,amount);
      head.updateWorldMatrix(false,true);observer.headPos.setFromMatrixPosition(head.matrixWorld);
      eye.set(l.x,l.y,l.z).applyMatrix4(head.matrixWorld);
    }
    aimPaw(observer,k,wheel,a.adjust*w);
    const i=1-a.viewer,hand=0;
    const shoulder=other.root.localToWorld(anchor.set(signOf(hand)*.488,.89,.391));
    shoulder.y+=.213+.041*sin(5.2*f.active);
    aimPaw(other,hand,shoulder,a.point*w);
    const axisWorld=objective.clone().sub(ocular).normalize(),ray=ocular.clone().sub(eye);
    const gap=ray.dot(axisWorld);
    const through=objective.clone().addScaledVector(axisWorld,(10.738-objective.z)/axisWorld.z);
    last={viewer:a.viewer,q:a.q,daylight:a.daylight,look:amount,adjust:a.adjust*w,point:a.point*w,
      eye:eye.toArray(),ocular:ocular.toArray(),objective:objective.toArray(),wheel:wheel.toArray(),
      palm:observer.paw[k].toArray(),reach:observer.paw[k].distanceTo(wheel),height:y,
      axis:axisWorld.toArray(),through:through.toArray(),gap,radial:ray.addScaledVector(axisWorld,-gap).length()};
  }
  return {draw,inspect:()=>last};
}

