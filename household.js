// Tactile links between a room and its routines. All state can be reconstructed
// from a clock jump, including the last record and the flower at breakfast.
function printMaterial(name){
  const node=home.getObjectByName(name);
  let map;node?.traverse(m=>{if(m.isMesh&&m.material?.map)map=m.material.map});
  if(!map)throw Error('相纸缺少贴图 '+name);
  map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
  return new THREE.MeshBasicMaterial({map,toneMapped:false,side:THREE.DoubleSide});
}
function albumTrack(){
  const root=group(scene);
  root.name='Bound album';
  const photos=['Print_Coast','Print_Rail','Print_Hill'].map(printMaterial);
  const sides=[];
  for(let k=0;k<2;k++){
    const side=signOf(k),page=group(root);
    page.rotation.z=side*.141;
    cube(page,0x985947,side*.274,0,0,.555,.041,.487);
    cube(page,0xffedc9,side*.265,.035,0,.533,.043,.463);
    const paper=shape(page,new THREE.PlaneGeometry(.459,.325),photos[k],side*.265,.059,0);
    paper.rotation.set(-PI/2,PI,0,'YXZ');
    for(let j=0;j<2;j++){
      cube(page,0xb68452,side*.263,.063,-.191+.035*j,.182+.102*j,.004,.014);
    }
    sides.push(paper);
  }
  const sheet=group(root,0,.062,0);
  cube(sheet,0xfff3d5,.261,0,0,.522,.012,.468);
  const flip=shape(sheet,new THREE.PlaneGeometry(.461,.327),photos[2],.268,.008,0);
  flip.rotation.set(-PI/2,PI,0,'YXZ');
  const reverse=shape(sheet,new THREE.PlaneGeometry(.461,.327),photos[1],.268,-.008,0);
  reverse.rotation.set(PI/2,0,0);
  for(let k=-2;k<3;k++)ring(root,0xad7a46,0,.057,k*.084,.044,.006).rotation.x=0;
  cube(root,0xdd7054,.01,.011,-.269,.044,.016,.177);
  return f=>{
    const {c,u,weight:w,pair:[a,b]}=f;
    root.visible=(c.act==='book'||c.act==='atlas')&&w>.007;
    if(!root.visible)return;
    const turn=pageTurn(f),idx=wrap(f.day+floor(u*(2+f.v.style%2))+(c.act==='atlas'?1:0),3);
    sides[0].material=photos[idx];sides[1].material=photos[(idx+2)%3];
    flip.material=photos[(idx+1)%3];reverse.material=photos[(idx+1)%3];
    if(c.act==='book'&&rug?.page){
      // Keep the travel plate on the facing page. The custom left print
      // becomes the verso of the lifted sheet when it reaches the left.
      sides[0].material=rug.page;reverse.material=rug.page;
    }
    root.scale.setScalar(w);
    root.position.set((a.x+b.x)*.5,a.y+.506+.019*sin(f.elapsed*3.08),(a.z+b.z)*.5+.421);
    root.rotation.set(-.183,.032*sin(f.elapsed*1.42),.024*cos(f.elapsed*1.46));
    sheet.rotation.z=.142+turn*(PI-.284);
    root.updateWorldMatrix(true,true);
    for(const i of [0,1]){
      const k=1-i,edge=root.localToWorld(new V3(signOf(i)*.281,.044,-.169));
      const target=sheet.localToWorld(new V3(.182,.028,-.167));
      const moving=(i===f.v.leader?sin(PI*turn):.033)*.68;
      aimPaw(characters[i],k,edge.lerp(target,moving),w);
    }
  };
}
function concertTrack(){
  const stored=home.getObjectByName('Cut_Guitar'),inst=stored.clone(true);
  inst.name='Played instrument';scene.add(inst);
  const shakers=[0,1].map(i=>{
    const g=group(scene);
    disc(g,0xac693e,0,.061,0,.02,.231);
    oval(g,i?0xf59d53:0x6caba4,0,.22,0,.092,.128,.092);
    ring(g,0xffefba,0,.224,0,.086,.014);
    ring(g,0xcf5141,0,.265,0,.078,.012);
    return g;
  });
  return f=>{
    const {weight:w,pair,elapsed:t}=f;
    const live=f.c.act==='concert'&&w>.01;
    inst.visible=live;stored.userData.loaned=live&&!(tour?.visible&&tour.index===3);
    shakers.forEach(g=>g.visible=live);
    if(!live)return;
    const p=pair[1],body=characters[1].root;
    const spot=body.localToWorld(new V3(-.132,.574,.324));
    inst.quaternion.copy(body.quaternion).multiply(new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-.164,.08,-1.224+.052*sin(t*3.623),'YXZ')));
    inst.scale.setScalar(.637*w);
    inst.position.copy(spot).sub(new V3(0,.552,0).multiplyScalar(.637*w).applyQuaternion(inst.quaternion));
    inst.updateWorldMatrix(true,true);
    const strum=f.duoTune?.pressed!=null?1-2*f.duoTune.pressed:sin(t*11.742);
    aimPaw(characters[1],0,inst.localToWorld(new V3(.169*strum,.492,.169)),w);
    aimPaw(characters[1],1,inst.localToWorld(new V3(-.064,1.204+.057*sin(t*4.3),.117)),w);
    for(const i of [0,1]){
      const g=shakers[i];
      g.scale.setScalar(w);
      g.position.copy(characters[0].paw[i]);
      g.rotation.set(.093,pair[0].r,(i?.24:.53)+.239*sin(t*7.13+i*PI),'YXZ');
    }
  };
}
function livedIn(){
  const book=albumTrack(),music=concertTrack();
  const platter=home.getObjectByName('Cut_Vinyl');
  const bouquet=home.getObjectByName('TableBlossom');
  const pins=['Cut_Minute','Cut_Hour'].map(name=>home.getObjectByName(name));
  const rainToSun=group(scene);
  for(let i=0;i<3;i++){
    const bud=group(rainToSun,(i-1)*.219,.089*sin(i*2.43),.151*cos(i*4.26));
    const petals=6;
    for(let j=0;j<petals;j++){
      const a=TAU*j/petals;
      oval(bud,0xfff7dd,.086*cos(a),.086*sin(a),0,.062,.035,.022).rotation.z=a;
    }
    oval(bud,0xf5ac42,0,0,.016,.051,.051,.021);
    disc(bud,0x5f925b,0,-.352,-.021,.013,.683);
  }
  rainToSun.position.set(-7.118,1.663,4.146);
  return f=>{
    const {minute:m,day,c}=f;
    book(f);music(f);
    for(let k=0;k<2;k++)pins[k].rotation.z=-TAU*(m/(k?720:60));
    const recordAt=clamp((m-935)/2,0,91)+(c.act==='plants'?f.active*.18:0);
    if(!roomActions?.spinning)platter.rotation.y=-recordAt*3.49;
    // The gifted white flower is kept on the table until the next evening.
    const hasGift=m>=1226||day>1&&m<1209;
    bouquet.userData.loaned=!hasGift;
    const watered=state.watered===day?1:bell(m,936,949,1330,1435);
    rainToSun.visible=watered>.001&&home.getObjectByName('Cut_Ficus').visible;
    rainToSun.scale.setScalar(watered);rainToSun.rotation.y=.096*sin(f.time*2);
  };
}
