// Only architecture can be opened up by the camera. Furniture, clothes, the
// bar, doors and props are always drawn, even when a dog is behind them.
function cutawayRoom(){
  const attached={
    Cut_Throw:'Cut_Sofa',Cut_Records:'Cut_Music',Cut_Vinyl:'Cut_Music',Cut_Needle:'Cut_Music',
    Cut_Hooks:'Cut_Partition-6',Cut_Toothcups:'Cut_Bath',Cut_CookDetails:'Cut_BackKitchen',
    Cut_Spices:'Cut_BackKitchen',Cut_BathTile:'Cut_BackBath',Cut_Mirror:'Cut_BackBath',
    Cut_Spray:'Cut_BackBath',Cut_Minute:'Cut_Clock',Cut_Hour:'Cut_Clock',
    Cut_Clock:'Cut_BackKitchen',Cut_OvenFrame:'Cut_BackKitchen',Cut_BathDetails:'Cut_Partition-6',
    Cut_Prints:'Cut_BackBed',Cut_Pictures:'Cut_BackBed',Cut_BedPapers:'Cut_Bed',
    Cut_BathSlider:'Cut_BathEntry',Cut_BedSlider:'Cut_BedEntry',
    Cut_Gallery:'Cut_BedWall',TableBlossom:'Cut_Dining'
  };
  const all=new Map(),facades=[],assemblies=new Map();
  home.updateMatrixWorld(true);
  home.traverse(o=>{
    if(o.parent!==home&&!o.userData.owner)return;
    if(o.userData.owner)attached[o.name]=o.userData.owner;
    if(o.userData.cabinet)attached[o.name]=o.userData.cabinet;
    all.set(o.name,o);
  });
  function base(n){while(attached[n])n=attached[n];return n}
  for(const [n,node] of all){
    const wall=base(n);
    if(/^Cut_(Back|Front|Left|Right|Door)/.test(n))facades.push(node);
    if(!/^Cut_(Partition|BedWall|BedEntry|BathEntry|ArtEntry|ArtPartition|LibraryArch)/.test(wall))continue;
    if(!assemblies.has(wall)){
      assemblies.set(wall,{name:wall,meshes:[],targets:[],fill:0,pending:0,
        center:{value:new V3()},direction:{value:new V3()},radius:{value:0}});
    }
    const e=assemblies.get(wall);
    node.traverse(m=>{
      if(!m.isMesh)return;
      const solid=m.material;
      // Preserve the rest of the panel and any mounted paper in the same
      // world-space aperture. The mesh is still present, including its shadow.
      const cut=solid.clone();
      cut.customProgramCacheKey=()=> 'local-wall-window-v4-'+solid.customProgramCacheKey();
      cut.onBeforeCompile=shader=>{
        solid.onBeforeCompile(shader);
        shader.uniforms.openCenter=e.center;shader.uniforms.openDirection=e.direction;shader.uniforms.openRadius=e.radius;
        shader.vertexShader='varying vec3 wallWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\nwallWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
        shader.fragmentShader='varying vec3 wallWorld; uniform vec3 openCenter,openDirection; uniform float openRadius;\n'+
          shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
            #include <clipping_planes_fragment>
            vec3 vWall = wallWorld-openCenter;
            float alongWall = dot(vWall,openDirection);
            float edgeWall = length(vWall-openDirection*alongWall);
            if(alongWall>.05 && edgeWall<openRadius) discard;
          `);
      };
      e.meshes.push({m,solid,cut});
      if(n===wall||n.endsWith('Slider'))e.targets.push(m);
    });
  }
  const probe=new THREE.Raycaster(),mark=new V3(),p=new V3(),direction=new V3();
  const insideWalls=[...assemblies.values()];
  const hideSide={front:true,back:false,left:false,right:true};
  const prefer=(k,val)=>hideSide[k]=val>(hideSide[k]?.008:.071);
  const isVisible=o=>o&&!o.userData.loaned&&!o.userData.unmounted;
  const trace=()=>insideWalls.filter(w=>w.radius.value>.015).map(w=>w.name);
  function draw(f,dt){
    direction.copy(view.eye);
    prefer('front',direction.z);prefer('back',-direction.z);
    prefer('right',direction.x);prefer('left',-direction.x);
    const visit=tour.visible;
    const protect=new Set((visit?tour.keep:[]).map(base));
    const subject=visit?tour.anchor:view.center;
    const close=!!subject&&!(view.mode==='home'||(visit&&tour.photo>=0))&&view.height<11.8;
    for(const o of facades){
      const name=o.name;
      const side=name.startsWith('Cut_Back')?'back':name.startsWith('Cut_Front')?'front':
        name.startsWith('Cut_Right')?'right':'left';
      // Once a garden or terrace exists, the west entrance is an interior
      // doorway, no longer an outer façade to peel away from the dollhouse.
      const passage=name==='Cut_Door'&&(extras?.mounted.has('door')||manual?.visit);
      o.visible=isVisible(o)&&(passage||!hideSide[side]||protect.has(name))?true:false;
    }
    for(const [n,o] of all){
      if(attached[n])o.visible=!!all.get(base(n))?.visible&&isVisible(o);
      else if(!facades.includes(o)&&(o.userData.loaned!==undefined||o.userData.unmounted!==undefined))o.visible=isVisible(o);
    }
    // The south gallery lintel folds with the front elevation above a low cut plane.
    const header=all.get('Cut_LibraryHeader');
    if(header){
      const crossesRug=subject?.z<7.286&&direction.z>.071;
      const playable=props?.ball?.position;
      const blocked=playable&&playable.z<7.324&&direction.z>.08&&
        (playable.y+(7.324-playable.z)*direction.y/direction.z<3.61)&&
        playable.x+(7.324-playable.z)*direction.x/direction.z> -3.346&&
        playable.x+(7.324-playable.z)*direction.x/direction.z<-.2;
      header.visible=!(crossesRug&&(close||roomActions?.held||blocked));
    }
    if(close)mark.copy(subject);
    // Use the view target, never an off-centre dog's ears, and test real
    // triangles. A line of sight through a doorway therefore keeps its frame.
    for(const w of insideWalls){
      let occluded=false;
      if(close&&!protect.has(w.name)){
        for(const [dx,dy] of [[0,0],[.36,.063],[-.36,.063],[0,-.36]]){
          p.copy(mark).addScaledVector(view.right,dx).addScaledVector(view.up,dy);
          probe.set(p,direction);probe.near=.055;probe.far=view.distance-.125;
          if(probe.intersectObjects(w.targets,false).length){occluded=true;break}
        }
      }
      if(occluded){
        w.pending=.235;
        w.center.value.copy(mark);w.direction.value.copy(direction);
      }else w.pending=close&&!protect.has(w.name)?max(0,w.pending-dt):0;
      const aim=w.pending>0?1:0;
      w.fill=motionReduced||!dt||visit||!close?aim:mix(w.fill,aim,1-exp(-dt*13));
      if(w.fill<.009)w.fill=0;
      const radius=clamp(view.height*.442,1.126,2.081);
      w.radius.value=radius*w.fill;
      for(const {m,cut,solid} of w.meshes)m.material=w.fill?cut:solid;
    }
  }
  draw.clipped=h=>{
    let root=h.object;
    while(root.parent&&root.parent!==home)root=root.parent;
    const w=assemblies.get(base(root.name));
    if(!w?.fill)return false;
    const d=h.point.clone().sub(w.center.value),t=d.dot(w.direction.value);
    return t>.05&&d.addScaledVector(w.direction.value,-t).length()<w.radius.value;
  };
  draw.trace=trace;
  draw.prime=()=>{
    // The local architectural cut uses a separate shader. Compile a material
    // variant through a temporary object, without changing wall visibility.
    const batch=new THREE.Group(),seen=new Set();
    for(const w of insideWalls)for(const {m,cut} of w.meshes){
      const key=cut.customProgramCacheKey()+'/'+cut.name;
      if(seen.has(key))continue;
      seen.add(key);batch.add(new THREE.Mesh(m.geometry,cut));
    }
    return renderer.compileAsync(batch,camera,scene);
  };
  return draw;
}
function surfaceDetails(){
  // Tri-planar fine cotton shading; every sample stays anchored to the rest mesh.
  const floor=home.getObjectByName('Parquet');
  function finish(node,wood){
    if(!node)return;
    node.traverse(o=>{
      if(!o.isMesh)return;
      const m=o.material=o.material.clone();
      m.customProgramCacheKey=()=>wood?'maple':'cotton';
      m.onBeforeCompile=s=>{
        s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
        s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n'+(wood?`
          float a=localP.z*140.+2.8*sin(localP.x*2.5+localP.z*19.)+.62*sin(localP.x*5.+localP.z*31.);
          float veins=sin(a*.44)+.74*sin(a*.91)+.36*sin(a*2.3);
          float pores=sin(a*3.4+10.4*veins)*.5+.5;
          float feature=1.-smoothstep(.004,.031,length(fwidth(localP.xz)));
          diffuseColor.rgb*=1.+.037*veins+.023*feature*(pores-.5);
          diffuseColor.rgb*=vec3(1.,.992,.982);
        `:`
          vec3 g=floor(localP*293.);
          float fleck=fract(sin(dot(g,vec3(39.71,19.13,53.01)))*2173.);
          float yarn=sin(localP.x*545.)*sin((localP.y-localP.z)*562.);
          diffuseColor.rgb*=1.+(.057*(fleck-.5)+.022*yarn)*(1.-smoothstep(.003,.009,length(fwidth(localP))));
        `));
      }
    })
  }
  finish(floor,true);
  for(const name of ['Bai','Jin','Cut_Sofa','Cut_Bed','Carpet','DiningRug','TeaRug','Clover','Cut_Reading','Cut_Throw'])finish(home.getObjectByName(name),false);
  // The mesh stores occlusion, not illumination. AO only affects the diffuse
  // fill, never direct sun, lamps or moving shadows. Keep shared prop
  // materials untouched and compose with the cloth and cutaway programs.
  const variants=new Map();
  home.traverse(node=>{
    if(!node.isMesh||node.geometry.getAttribute('color')?.itemSize!==4)return;
    if(!node.userData.localAO&&!node.parent?.userData.localAO)return;
    const original=node.material;
    if(!original.isMeshStandardMaterial||/^(Glass|Ink_|Print_)/.test(original.name))return;
    if(!variants.has(original)){
      const mat=original.clone();
      mat.customProgramCacheKey=()=> 'pocket-fill-1/'+original.customProgramCacheKey();
      mat.onBeforeCompile=shader=>{
        original.onBeforeCompile(shader);
        shader.vertexShader='varying float homeCrease;\n'+
          shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhomeCrease = clamp(1.0 - color.a, 0.0, 1.0);');
        shader.fragmentShader='varying float homeCrease;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a=1.0;').replace(
          '#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 - vec3(.64,.71,.79) * homeCrease;');
      };
      variants.set(original,mat);
    }
    node.material=variants.get(original);
  });
  dressLawn();
}
