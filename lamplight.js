// Contact shadows in the plane of each support. Unlike a single baked floor map,
// these follow the associated cutaway and never reveal a hidden piece of furniture.
function makeRoomLight(){
  const shadows=[],lightPools=[];
  function shade(owner,x,z,w,d,y,opacity){
    const m=contact(scene,w,d,opacity);
    m.position.set(x,y,z);m.renderOrder=0;
    m.material.color.setHex(0x48333a);m.receiveShadow=false;
    shadows.push({m,owner:home.getObjectByName(owner)});
  }
  // Place a tighter shadow under each actual leg or plinth. The earlier
  // broad elliptical shade alone left the corner joins floating.
  for(const side of [-1,1]){
    for(const edge of [-1,1]){
      shade('Cut_Easel',A.atelier[0]+side*1.097,A.atelier[2]+edge*.393,.354,.311,.051,.413);
      shade('Cut_Tea',A.tea[0]+side*.681,A.tea[2]+edge*.412,.343,.329,.038,.466);
    }
  }
  shade('Cut_Sofa',6.138,sofaZ(1.769),4.69,1.28,.039,.297);
  shade('Cut_FloorLamp',A.lamp[0],A.lamp[2],.927,.931,.04,.46);
  shade('Cut_Worktop',K.counter[0],K.counter[1]+.533,5.064,.519,.021,.291);
  shade('Cut_Fridge',K.fridge[0],K.fridge[1]+.496,1.264,.452,.021,.384);
  for(const [name,x,z,w,d,y,alpha] of [
    ['Easel',A.atelier[0],A.atelier[2],3.33,1.584,.014,.297],
    ['ArtCase',A.cabinet[0],A.cabinet[2],3.66,1.22,.009,.277],
    ['Cart',...K.pastry,3.156,1.914,.023,.228],
    ['Bar',...K.bar,3.517,1.913,.024,.276],
    ...K.stools.map(([x,z],i)=>['Stool'+i,x,z,.978,.922,.014,.298]),
    ['Worktop',K.counter[0],K.counter[1]+.56,5.328,.936,.023,.264],
    ['Fridge',K.fridge[0],K.fridge[1]+.41,1.937,1.254,.023,.257],
    ['Pantry',-8.515,-5.995,4.471,1.195,.023,.256],
    ['Dining',tableX,tableZ+.079,3.793,2.486,.036,.207],
    ['Dining',tableX-D.places,chairZ+.042,1.305,1.469,.036,.213],
    ['Dining',tableX+D.places,chairZ+.042,1.305,1.469,.036,.213],
    ['Sofa',6.134,1.111,4.675,2.477,.041,.316],
    ['Tea',6.233,3.754,2.601,1.691,.039,.279],
    ['Poufs',7.983,3.61,1.496,1.493,.041,.349],
    ['Poufs',5.057,4.736,1.463,1.377,.041,.348],
    ['FloorLamp',8.425,1.317,1.166,1.185,.038,.344],
    ['Shelf',9.392,3.594,1.301,2.758,.007,.291],
    ['Console',8.45,-.638,3.54,1.42,.006,.259],
    ['Scope',A.telescope[0],A.telescope[2],1.153,1.129,.035,.191],
    ['Basket',2.592,6.241,1.738,1.476,.006,.328],
    ['Desk',-6.627,6.086,3.996,1.637,.007,.265],
    ['Desk',-6.688,5.472,1.284,1.143,.007,.289],
    ['Reading',-2.916,6.242,4.489,1.892,.006,.203],
    ['Ficus',-9.223,4.478,1.389,1.404,.005,.322],
    ['Music',-9.532,.245,1.401,3.491,.005,.317],
    ['EntryBench',-9.52,5.9,1.397,2.216,.005,.253],
    ['Suitcase',-8.552,6.326,1.433,1.12,.006,.303],
    ['Bed',6.537,-4.628,5.029,5.227,.004,.312],
    ['Closet',9.309,-4.972,1.588,4.314,.005,.289],
    ['Bath',-7.529,-6.186,1.856,1.472,.022,.293],
    ['Loo',-9.428,-3.287,1.16,1.08,.018,.321],
    ['Console',8.543,-.677,.836,.414,.997,.238],
    ['Console',9.42,-.731,.451,.432,.997,.327],
    ['Cart',K.pastry[0]+.084,K.pastry[1]+.077,1.389,.887,1.014,.276],
    ['Desk',-5.463,6.039,.391,.394,.994,.262],
    ['Dinner',tableX,tableZ-.516,.384,.351,.901,.291],
    ['Tea',6.138,3.669,.626,.488,.681,.315],
    ['Tea',5.732,3.875,.58,.54,.685,.308],
    ['Tea',6.751,3.871,.58,.54,.685,.308]
  ]){
    if(name==='EntryBench')shade('Cut_EntryBench',-8.662,4.231,2.221,1.397,y,alpha);
    else if(name==='Ficus')shade('Cut_Ficus',A.plant[0],A.plant[2],w,d,y,alpha);
    else if(name==='Scope')shade('Cut_Scope',A.telescope[0],A.telescope[2],w,d,y,alpha);
    else if(name==='Suitcase')shade('Cut_Suitcase',-3.522,4.382,w,d,y,alpha);
    else{
      const shift=({Desk:PLAN.map,Reading:PLAN.book,Bath:[PLAN.washX,0],Loo:[PLAN.washX,0],Console:[0,PLAN.bedHall]})[name]||
        (['Tea','Poufs','Shelf','Sofa','FloorLamp'].includes(name)?[0,PLAN.livingZ]:[0,0]);
      shade('Cut_'+(name==='Dinner'?'Dining':name),x+shift[0],z+shift[1],w,d,y,alpha);
    }
  }
  // Diffuse pools are anchored to windows, not the camera. The floor
  // boards still show through the warm sunny stripes.
  const sunWash=fabric(512,256,(g,w,h)=>{
    g.filter='blur(7px)';
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=27+i*116,y=14+93*j;
      const light=g.createLinearGradient(0,0,0,h);
      light.addColorStop(0,'#fff');light.addColorStop(.53,'#ffffffb8');light.addColorStop(1,'#ffffff08');
      g.fillStyle=light;g.fillRect(x,y,99,77);
    }
  });
  for(const [x,z,y,w,d] of [[-3.385,-4.311,.043,3.462,3.334],[-7.369,4.517,.041,3.287,3.741],
    [6.365,-2.928,.057,3.712,3.123],[2.444,4.964,.052,3.875,4.387],[-6.798,7.21,.04,3.687,4.271]]){
    const m=new THREE.MeshBasicMaterial({map:sunWash,transparent:true,color:0xfff2bd,
      blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
    const o=shape(scene,new THREE.PlaneGeometry(w,d),m,x,y,z);
    o.rotation.set(-PI/2,0,z>0?PI:.03);
    o.renderOrder=1;lightPools.push({o,x,z});
  }
  const edge=contact(scene,27.4,20.86,.284);
  edge.position.set(.071,-.693,.279);
  edge.material.color.setHex(0x734632);
  // A very soft fill catches the dark side of the muzzle at dusk.
  const bounce=put(scene,new THREE.DirectionalLight(0xffebd9,.35),-1.3,1.1,5.25);
  const halo=lampFeather();
  const cover=home.getObjectByName('Cut_BackBed');
  const sparkle=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),
    new THREE.MeshBasicMaterial({color:0xfff3ce,transparent:true,depthWrite:false}),132);
  sparkle.frustumCulled=false;scene.add(sparkle);
  const matrix=new THREE.Matrix4();
  const insets=[[-4.24,2.06,-7.087],[6.31,3.056,-7.087],
    [8.908,1.476,10.685],[-1.28,2.864,10.685],[-6.59,5.247,10.685]];
  const glassWalls=['Cut_BackKitchen','Cut_BackBed','Cut_Front4','Cut_Front1','Cut_Front0'].map(n=>home.getObjectByName(n));
  return frame=>{
    const m=frame.minute,day=bell(m,355,463,1046,1166);
    const rain=cloudCover(frame.day,m),wet=rain>.56;
    for(const {m,owner} of shadows)m.visible=!!owner?.visible;
    edge.visible=view.height>8;
    edge.material.opacity=.31*ramp(view.height,8,14);
    const dusk=bell(m,377,414,1307,1342);
    const blackout=stories?.dark||0;
    bounce.intensity=mix(.342+.193*dusk,.424,day)*(1-.88*blackout);
    halo(frame,day,rain,blackout);
    for(const {o,x,z} of lightPools){
      o.visible=day>.02&&rain<.995&&blackout<.985;
      if(!o.visible)continue;
      const offset=(m-720)/612;
      o.rotation.z=(z>0?PI:0)+.44*offset;
      o.position.x=x-offset*1.319;
      // Use a lighter touch on the white kitchen tiles and the studio mat.
      const falloff=x<-2?.098:.149;
      o.material.opacity=falloff*day*(.85+.63*abs(offset))*(1-blackout)*(1-rain);
    }
    sparkle.visible=day<.891&&!wet;
    if(sparkle.visible){
      let count=0;
      for(let j=0;j<insets.length;j++){
        const [x,w,z]=insets[j];
        const wall=glassWalls[j];
        if(!wall?.visible)continue;
        for(let i=0;i<22;i++){
          const s=.006+.0075*(.491+.491*sin(i*9.263+frame.time*1.874));
          const off=wrap(i*.618+j*.149,1)-.5;
          const y=2.269+.651*wrap(i*.41+j*.271,1);
          matrix.makeScale(s,s,.004);matrix.setPosition(x+w*off,y,z);
          sparkle.setMatrixAt(count++,matrix);
        }
      }
      sparkle.material.opacity=(1-day)*.908;sparkle.count=count;sparkle.instanceMatrix.needsUpdate=true;
    }
  };
}

// Small material-specific details. The grass pattern and pool under the tree
// belong to the removable lawn mesh. The glow never shadows or picks a wall.
function dressLawn(){
  const lawn=home.getObjectByName('Add_Lawn');
  lawn?.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material=o.material.clone();
    m.customProgramCacheKey=()=> 'orchard-linen-2';
    m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 orchard;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norchard=position;');
      s.fragmentShader='varying vec3 orchard;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 uv=orchard.xz;
        if(orchard.y<.017 && orchard.y>-.044 && diffuseColor.g>diffuseColor.r){
          float edge=1.-smoothstep(2.36,3.145,max(abs(uv.x+3.266),abs(uv.y)));
          vec2 delta=uv+vec2(5.74,2.361);
          float tree=exp(-1.42*dot(delta,delta));
          float mottled=sin(uv.x*6.15+sin(uv.y*8.))*cos(uv.y*5.6+.74*sin(uv.x*4.14));
          float tufts=sin(uv.x*140.+2.7*sin(uv.y*46.4))*cos(uv.y*153.);
          float shade=mix(.684,1.,edge)-.31*tree+.044*mottled;
          diffuseColor.rgb*=vec3(.985,1.018,.947)*(shade+.049*tufts*(1.-smoothstep(.004,.021,length(fwidth(uv)))));
        }
        if(orchard.y<.27 && orchard.y>.017){
          diffuseColor.rgb*=.779+.221*smoothstep(.014,.272,orchard.y);
        }`);
    };
  });
}
function lampFeather(){
  const texture=fabric(192,192,(g,w,h)=>{
    const grad=g.createRadialGradient(96,96,0,96,96,96);
    for(const [x,a] of [[0,.99],[.16,.71],[.43,.314],[.75,.076],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+a+')');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  });
  function bloom(parent,x,y,z,w,h){
    const mat=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:true,
      toneMapped:false,color:0xffbb69,blending:THREE.AdditiveBlending});
    const sprite=put(parent,new THREE.Sprite(mat),x,y,z);
    sprite.scale.set(w,h,1);sprite.renderOrder=1;return sprite;
  }
  const glow=bloom(scene,A.lamp[0],1.92,A.lamp[2],1.86,1.62);
  const rugSpot=contact(scene,3.224,2.853,.2);
  rugSpot.position.set(A.lamp[0]-.178,.041,A.lamp[2]+.37);
  rugSpot.material.color.setHex(0xffb654);rugSpot.material.blending=THREE.AdditiveBlending;
  const owner=home.getObjectByName('Cut_FloorLamp');
  const garden=group(scene,-10,0,ROOM.sockets.door.at[2]);garden.name='Orchard night lights';
  const fireflies=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({
    color:0xffeda1,transparent:true,depthWrite:false,toneMapped:false}),16);
  fireflies.frustumCulled=false;garden.add(fireflies);
  const m=new THREE.Matrix4();
  const row=[];
  for(const [x,y,z] of [[-5.71,1.057,-2.103],[-.23,.829,-1.901],[-.23,.829,1.961]]){
    const lamp=libraryModel('Prop_WishLight',garden);
    lamp.position.set(x,y,z);lamp.visible=true;lamp.scale.setScalar(.964);
    lamp.traverse(n=>{
      if(n.isMesh&&n.material.name==='Ink_ffedaa'){
        n.material=n.material.clone();n.material.emissive.setHex(0xffd66b);row.push(n.material);
      }
    });
    if(x<-1)disc(garden,0x7a563d,x,y+.429,z,.007,.36);
  }
  const evening=bloom(garden,-5.71,1.141,-2.101,1.467,1.446);
  const pools=[[-5.56,-2.087],[-.64,-1.811],[-.603,1.91]].map(([x,z])=>{
    const o=contact(garden,2.862,2.341,0);
    o.material.color.setHex(0xffca6d);o.material.blending=THREE.AdditiveBlending;
    o.position.set(x,.014,z);return o;
  });
  return (f,day,wet,dark)=>{
    const lamp=(state.lamp==null?1-day:+state.lamp)*(1-dark);
    glow.visible=rugSpot.visible=lamp>.008&&owner.visible;
    glow.material.opacity=.223*lamp;rugSpot.material.opacity=.197*lamp;
    const terrace=extras?.mounted.get('door');
    garden.visible=terrace?.item.shape==='lawn'&&terrace.node.visible;
    if(!garden.visible)return;
    const dusk=(1-day)*(1-dark);
    for(const m of row)m.emissiveIntensity=.084+dusk*1.6;
    evening.material.opacity=.513*dusk;evening.visible=dusk>.01;
    for(const p of pools){p.visible=dusk>.01;p.material.opacity=.277*dusk}
    const lampLight=terrace.glow;
    lampLight.visible=true;lampLight.color.setHex(0xffca77);lampLight.distance=5.57;
    lampLight.position.set(-4.093,1.977,-1.058);lampLight.intensity=4.283*dusk;
    fireflies.visible=wet<.5&&dusk>.193;
    if(fireflies.visible){
      const time=motionReduced?0:f.time;
      fireflies.material.opacity=dusk*.904;
      for(let i=0;i<16;i++){
        const phase=i*.627,r=.013+.01*sin(time*2.52+phase);
        m.makeScale(r,r,r);m.setPosition(-5.971+wrap(i*.487,1)*5.071+.174*sin(time*.67+phase),
          .423+.332*sin(time*.807+i*1.448),i%2?-2.533+.277*sin(time*.617+phase):2.414+.309*cos(time*.715+phase));
        fireflies.setMatrixAt(i,m);
      }
      fireflies.instanceMatrix.needsUpdate=true;
    }
  };
}
