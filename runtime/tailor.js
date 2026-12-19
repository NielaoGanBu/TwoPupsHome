// A fabric shell replaces the covered geometry. This avoids two overlapping
// copies of the same fur. Sleeves share the foreleg pivot and leave the end
// vertices unchanged even when IK stretches a paw to a plate or a brush.
const wardrobeSlots=['head','neck','body'];
const fabricNames={head:'头饰',neck:'领饰',body:'衣服'};
const bodyTones={stripe:0x4c9d94,sailor:0x496f94,overalls:0xb24b43,apron:0x397b6e,comet:0x514d87,porcelain:0x346a90,argyle:0xa65a3e,fireflies:0x63538d};
function bodyPrint(item,i){
  const out=fabric(1024,512,(c,W,H)=>{
    const line=(color,w,...p)=>{
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();
      for(const [x,y] of p)c.lineTo(x,y);
      c.stroke();
    };
    function ellipse(x,y,w,h,color){
      c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill();
    }
    function panel(color,x,y,w,h,r){
      c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
    }
    function stitch(color,y){c.setLineDash([7,5]);line(color,2,[0,y],[W,y]);c.setLineDash([])}
    function star(x,y,r,color){
      c.fillStyle=color;c.beginPath();
      for(let j=0;j<10;j++){
        const d=j%2?r*.443:r;
        c.lineTo(x+d*sin(j*PI/5),y-d*cos(j*PI/5));
      }
      c.closePath();c.fill();
    }
    const fabric=item.color;
    const edge='#fff1cb',metal='#f7c165',shade='#633e34';
    const type=item.shape;
    c.fillStyle=i?'#f6d29a':'#fffcf5';c.fillRect(0,0,W,H);
    c.lineCap='round';c.lineJoin='round';
    const y=i?211:201;
    const hem=type==='comet'?333:type==='overalls'?409:396;
    const base=({stripe:fabric,sailor:'#f6e9c8',overalls:'#fff1de',apron:'#f4d094',comet:fabric})[type]||fabric;
    c.fillStyle=base;c.fillRect(0,y-1,W,hem-y);
    if(type==='vest'){
      line('#ae6545',11,[425,201],[513,282],[600,201]);
      line('#fff3ce',8,[413,201],[512,292],[608,201]);
      line('#c98853',5,[512,282],[512,386]);
      for(const h of [289,322,357]){ellipse(516,h,9,9,'#814535');ellipse(516,h-2,6,5,'#b4653e')}
      for(const k of [-1,1]){
        const x=512+k*89;
        panel('#d48e50',x-33,320,66,43,11);
        line('#ffefc2',5,[x-33,323],[x+33,323]);
      }
    }
    if(type==='argyle'){
      for(let j=0;j<2;j++)for(let k=0;k<14;k++){
        const x=k*84-18+j*42,z=272+j*48;
        c.fillStyle=j?'#7b4940':'#f0c588';
        c.beginPath();c.moveTo(x,z-41);c.lineTo(x+38,z);c.lineTo(x,z+41);c.lineTo(x-38,z);c.closePath();c.fill();
      }
      c.setLineDash([4,4]);
      for(let k=0;k<15;k++)for(const s of [-1,1])line('#ffecba',2,[k*84-41,209],[k*84-41+s*137,379]);
      c.setLineDash([]);line('#713f36',15,[0,372],[W,372]);stitch(edge,371);
    }
    if(type==='fireflies'||type==='porcelain'){
      const night=type==='fireflies';
      for(let k=0;k<25;k++){
        const x=k*43+17,z=269+49*cos(k*2.391);
        if(night){
          ellipse(x,z,11,10,'#9280c2');ellipse(x,z,5,5,metal);
          line('#d3e4ae',2,[x,z-9],[x-8,z-19],[x,z-12],[x+9,z-21]);
        }else{
          for(let b=0;b<5;b++)ellipse(x+11*cos(b*TAU/5),z+12*sin(b*TAU/5),6,7,edge);
          ellipse(x,z,5,5,'#fac977');
        }
      }
      if(night){
        line('#fff0c3',18,[398,193],[546,355]);line('#dea267',7,[597,205],[503,305]);
        line('#ec9d7f',42,[0,351],[W,351]);line(metal,7,[0,351],[W,351]);
        for(const k of [-1,1])ellipse(512+24*k,349,26,18,'#ffe9af');
        ellipse(512,349,11,12,'#a34a4b');
      }else{
        line(edge,6,[423,194],[533,265],[554,279],[554,391]);
        for(let h=282;h<=367;h+=36){
          line('#ffc564',6,[534,h],[578,h]);
          ellipse(553,h,9,10,'#fce7ac');ellipse(554,h,5,5,'#ae7642');
        }
      }
    }
    if(type==='stripe'){
      for(let j=0;j<7;j++)line('#ecf0db',13,[0,226+j*25],[W,226+j*25]);
      panel('#39786b',528,275,61,44,14);
      line(edge,3,[531,285],[586,285]);star(559,301,9,metal);
    }
    if(type==='sailor'){
      c.fillStyle=fabric;c.fillRect(0,y,W,60);
      c.beginPath();c.moveTo(395,261);c.lineTo(512,337);c.lineTo(629,261);c.closePath();c.fill();
      line(edge,7,[0,247],[395,247],[512,315],[629,247],[1024,247]);
      line(edge,3,[0,233],[395,233],[512,301],[629,233],[1024,233]);
      for(const s of [-1,1])line('#ce6042',17,[512,316],[512+28*s,351]);
      ellipse(512,314,17,15,'#e06440');
      for(const y of [364,381])line(fabric,9,[0,y],[1024,y]);
      for(let x=77;x<988;x+=158)if(abs(x-512)>112)star(x,301,16,fabric);
    }
    if(type==='overalls'||type==='apron'){
      for(let j=0;j<7;j++)line(type==='apron'?'#e4bd81':'#e2ad7a',7,[0,227+j*18],[W,227+j*18]);
      if(type==='overalls'){
        panel(fabric,-28,317,1090,hem-317,9);stitch('#f4b5a1',329);
      }else{
        line(fabric,35,[0,297],[W,297]);
        line(edge,3,[0,308],[W,308]);
      }
      for(const s of [-1,1]){
        const a=512+s*88;
        line(fabric,26,[a+s*27,y-2],[a,280]);line(edge,2,[a+s*36,y],[a+s*9,272]);
      }
      panel(fabric,405,256,214,hem-258,23);
      for(const s of [-1,1]){
        ellipse(512+s*85,277,11,11,shade);ellipse(512+s*85,274,11,11,metal);
        ellipse(512+s*85-2,271,2.6,2.6,edge);
      }
      c.strokeStyle=edge;c.beginPath();c.roundRect(459,306,106,61,14);c.setLineDash([5,4]);c.lineWidth=3;c.stroke();c.setLineDash([]);
      if(type==='overalls'){
        ellipse(512,337,18,19,'#ffac7b');
        for(let j=0;j<6;j++)ellipse(512+sin(j*2.381)*(j+5),338+cos(j*2.381)*(j+5),2,2,edge);
        line('#477554',6,[498,319],[512,321],[528,316]);
      }else{
        for(let j=0;j<3;j++)ellipse(482+j*29,342-(j%2)*16,9,10,[edge,'#f99d70','#f5d045'][j]);
        for(const s of [-1,1])line(fabric,14,[457+s*141,323],[504+s*159,382]);
      }
      for(let j=0;j<3;j++){line(fabric,19,[80+j*431,261],[121+j*431,320])}
    }
    if(type==='comet'){
      for(let j=0;j<19;j++){
        const x=19+j*54;
        star(x,271+25*sin(j*2.397),j%2?8:14,j%3?metal:edge);
        ellipse(x,313,4,4,'#a8d7df');
      }
      ellipse(512,276,34,36,metal);ellipse(526,266,29,31,fabric);star(533,282,11,edge);
      c.fillStyle='#f5bf64';c.fillRect(0,hem-11,W,9);
    }
    if(type!=='comet'){
      const rim=type==='overalls'?'#983a38':type==='apron'?'#855537':type==='sailor'?'#365779':'#286c66';
      line(rim,12,[0,hem-5],[W,hem-5]);stitch('#ffe5b7',hem-5);
    }
    if(!i)line('#f3ae5e',10,[0,203],[W,203]);
    // Tail opening bound in a narrow darker thread at the back.
    for(const x of [0,W]){
      ellipse(x,355,54,32,'#64483d');ellipse(x,356,50,29,i?'#f6d29a':'#fffcf5');
    }
    const noise=paletteSeed(701+i);
    const pixels=c.getImageData(0,0,W,H);
    for(let j=0;j<pixels.data.length;j+=4){
      const row=floor(j/(4*W));if(row<y||row>hem)continue;
      const l=1+(.03*noise()-.015)+.011*sin(j*.719);
      for(let z=0;z<3;z++)pixels.data[j+z]=pixels.data[j+z]*l;
    }
    c.putImageData(pixels,0,0);
  });
  out.wrapS=THREE.RepeatWrapping;
  return out;
}
function tailor(actor,i){
  const prefix=i?'J_':'B_',root=actor.root,head=actor.bones.Head,body=actor.bones.Body;
  const coat=root.getObjectByName(prefix+'Coat'),collar=root.getObjectByName(prefix+'Collar');
  const base=[],wear=new Map();
  root.traverse(n=>{
    if(!n.isMesh||!/^Ink_(fffcf5|f6d29a|efc789)$/.test(n.material.name))return;
    let owner=n;
    while(owner&&!/^([BJ]_)(Arm|Leg|Face|Coat|Ear|Tail)/.test(owner.name))owner=owner.parent;
    base.push({n,owner:owner?.name||n.name,geo:n.geometry,mat:n.material,vis:n.visible});
  });
  const originals=base.filter(q=>q.n===coat||/Arm/.test(q.owner));
  const fur=i?0xf6d29a:0xfffcf5;
  const toFur={value:0},baseColor={value:new THREE.Color(fur)};
  let style='',chosen={},shellParts=[],muted=false,fold=0;
  function clean(){
    for(const part of shellParts){
      part.removeFromParent();
      if(part.material.map)part.material.map.dispose();
      part.geometry.dispose();part.material.dispose();
    }
    shellParts=[];
    for(const {n,geo,mat,vis} of base){
      if(n.material!==mat){n.material.dispose();n.geometry.dispose()}
      n.geometry=geo;n.material=mat;n.visible=vis;
    }
    for(const ref of wear.values()){
      ref.removeFromParent();
      ref.traverse(n=>{if(n.isMesh&&n.geometry!==orbGeo&&n.geometry!==cylinderGeo&&n.geometry!==boxGeo)n.geometry.dispose()});
    }
    wear.clear();if(collar)collar.visible=true;
  }
  function tailored(item,g){
    // Use the original parametric cross sections, including their slight
    // backwards centre shift. Expand only the dressed band by 1.6 to 2.7%.
    const geo=coat.geometry.toNonIndexed(),a=geo.attributes.position;
    if(geo.hasAttribute('color'))geo.deleteAttribute('color');
    const uv=new THREE.BufferAttribute(new Float32Array(a.count*2),2);
    const cape=item.shape==='comet';
    for(let k=0;k<a.count;k+=3){
      let lo=1,hi=0;
      for(let j=k;j<k+3;j++){
        const x=a.getX(j),y=a.getY(j),z=a.getZ(j);
        const local=(y+.044)/.478,center=-.017*local;
        const h=(y+.522)/.956,theta=wrap(.5+atan2(x/.406,(z-center)/.335)/TAU,1);
        lo=min(lo,theta);hi=max(hi,theta);
        uv.setXY(j,theta,h);
        const end=cape?-.156:-.314;
        const band=bell(y,end-.021,end+.013,.015,i?.062:.095);
        const az=cos(theta*TAU),back=ramp(az,.79,1)*ramp(-y,.076,.239);
        const coatSize=1+(cape?.036+.016*sin(theta*TAU*11):.022+.004*cos(theta*TAU*9))*band*(1-back);
        a.setXYZ(j,x*coatSize,y,(z-center)*coatSize+center);
      }
      if(hi-lo>.5)for(let j=k;j<k+3;j++)if(uv.getX(j)<.5)uv.setX(j,uv.getX(j)+1);
    }
    geo.setAttribute('uv',uv);
    // Relative morphs are sewn into the original surface, so there is no
    // floating skirt crossing the thighs. Both side seams and the hem move.
    const folds=[0,1,2,3].map(()=>new THREE.BufferAttribute(new Float32Array(a.count*3),3));
    for(let j=0;j<a.count;j++){
      const x=a.getX(j),y=a.getY(j),z=a.getZ(j);
      const sleeve=ramp(abs(x),.074,.345)*bell(y,-.406,-.285,.007,.092);
      const front=ramp(z,-.121,.239);
      const hem=bell(y,-.461,-.347,-.218,-.029);
      for(let k=0;k<2;k++){
        const pull=sleeve*+(signOf(k)*x>=0);
        folds[k].setXYZ(j,-x*.011*pull,.035*pull*(.681+.319*front),.009*pull*front);
      }
      folds[2].setXYZ(j,x*.016*hem,hem*front*.049,hem*front*.012);
      const lateral=1-ramp(abs(y+.176),.042,.219);
      folds[3].setXYZ(j,x*.006*lateral,.009*front*lateral,-.003*lateral);
    }
    geo.morphTargetsRelative=true;geo.morphAttributes.position=folds;
    geo.computeBoundingBox();geo.computeBoundingSphere();
    const m=new THREE.MeshStandardMaterial({map:bodyPrint(item,i),roughness:.91});
    m.name='Textile_'+item.shape;
    const node=put(g,new THREE.Mesh(geo,m));node.name='TailoredTorso';
    node.receiveShadow=node.castShadow=true;coat.visible=false;shellParts.push(node);
    if(!Object.hasOwn(bodyTones,item.shape)||['apron','overalls'].includes(item.shape))return;
    for(const {n,owner} of originals){
      if(n===coat)continue;
      const s=n.geometry.clone(),a=s.attributes.position;
      const colours=new THREE.BufferAttribute(new Float32Array(a.count*3),3),existing=s.attributes.color;
      const fabric=new THREE.Color(bodyTones[item.shape]),edge=new THREE.Color(0xffe8ae),tone=new THREE.Color();
      for(let j=0;j<a.count;j++){
        const y=a.getY(j),x=a.getX(j),z=a.getZ(j),v=clamp((y+.369)/.432);
        const amount=ramp(v,.537,.604);
        const c=1+.046*amount;
        const center=(owner.includes('ArmL')?-1:1)*.048;
        a.setXYZ(j,center+(x-center)*c,y,(z-.032)*c+.032);
        if(existing)tone.fromBufferAttribute(existing,j);else tone.setHex(fur);
        tone.lerp(fabric,amount);
        const cuff=bell(v,.523,.581,.618,.668)+(item.shape==='stripe'?bell(v,.701,.768,.809,.897):0);
        tone.lerp(edge,clamp(cuff));
        colours.setXYZ(j,tone.r,tone.g,tone.b);
      }
      s.setAttribute('color',colours);
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.914});
      mat.name='Cuffed_'+item.shape;
      const arm=put(n.parent,new THREE.Mesh(s,mat));arm.name='Tailored_'+owner;
      arm.receiveShadow=arm.castShadow=true;n.visible=false;shellParts.push(arm);
    }
  }
  function attachment(slot,item){
    const c=parseInt(item.color.slice(1),16),shape=item.shape;
    const g=group(slot==='head'?head:body);g.name='Wear_'+(i?'jin':'bai')+'_'+slot;
    if(slot==='head'){
      const full=shape==='beret'||shape==='baker';
      const x=full?0:i?.079:-.066,z=full?.027:.129;
      const radiusX=i?.287:.224,radiusZ=i?.242:.205;
      g.position.set(x,full?(i?.442:.456):.474,z);
      if(shape==='beret'){
        const trim=disc(g,0x955139,0,.018,0,radiusX*.853,.058);trim.scale.z=radiusZ*.839;
        oval(g,c,i?-.014:0,.085,.003,radiusX*1.097,.094,radiusZ*1.109).rotation.z=.077;
        disc(g,0x8f462e,-.021,.183,0,.024,.056);
        oval(g,0xffdd93,.093,.094,radiusZ,.041,.034,.015);
      }else if(shape==='baker'){
        const roll=disc(g,c,0,.053,0,radiusX*.816,.124);roll.scale.z=radiusZ*.79;
        const cord=disc(g,0xbb6645,0,.067,0,radiusX*.827,.031);cord.scale.z=radiusZ*.802;
        for(let k=0;k<6;k++){
          const a=TAU*k/6;
          oval(g,c,radiusX*.566*cos(a),.144+.011*sin(a),radiusZ*.54*sin(a),radiusX*.464,.115,radiusZ*.491);
        }
        oval(g,c,0,.193,0,radiusX*.702,.106,radiusZ*.682);
      }else if(shape==='sprout'){
        disc(g,0x598559,0,.081,0,.013,.198);
        for(const s of [-1,1])oval(g,c,s*.076,.187,0,.097,.043,.051).rotation.z=-.421*s;
      }else if(shape==='ribbon'){
        for(const s of [-1,1]){
          oval(g,c,.086*s,.061,0,.104,.071,.061).rotation.z=s*.404;
          oval(g,0xffdfac,.108*s,.047,.055,.041,.014,.012).rotation.z=s*.17;
          oval(g,c,.085*s,.018,.03,.043,.077,.031).rotation.z=s*.712;
        }
        oval(g,0xfec25e,0,.057,.062,.052);
      }else{
        for(let j=0;j<7;j++)oval(g,c,.093*cos(TAU*j/7),.076+.093*sin(TAU*j/7),.024,.066,.044,.04).rotation.z=j*TAU/7;
        oval(g,0xf6a33b,0,.076,.063,.059);
      }
    }else if(slot==='neck'){
      g.position.set(0,i&&shape==='scarf'?-.038:.021,i?.355:.351);
      if(shape==='bow'){
        for(const s of [-1,1]){
          oval(g,c,s*.089,0,.014,.102,.061,.04).rotation.z=-s*.182;
          oval(g,0xffdda8,s*.12,-.011,.053,.043,.008,.008);
        }
        oval(g,0xffca7d,0,0,.052,.046);
      }else{
        const scarf=ring(g,c,0,.006,-.341,.393,.048);
        scarf.scale.y=.893;
        for(const s of [-1,1]){
          const strip=cube(g,c,s*.057,-.089,.035,.094,.213,.039);
          strip.rotation.z=s*.21;
          cube(g,0xffe4b0,s*.078,-.153,.056,.091,.024,.021).rotation.z=s*.21;
        }
      }
    }
    g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});
    wear.set(slot,g);return g;
  }
  function apply(defs={}){
    const stamp=wardrobeSlots.map(n=>defs[n]?.id||'').join('/');
    if(stamp===style)return wear;
    style=stamp;chosen=defs;
    clean();
    if(chosen.body)tailored(chosen.body,attachment('body',chosen.body));
    // Blend the print to this dog's exact fur in the opaque shader. The
    // original torso returns only when the garment has no visible colour.
    // No coplanar overlays, no transparent triangles drawn twice.
    for(const part of shellParts){
      part.material.customProgramCacheKey=()=> 'pup-pullovers-v2';
      part.material.onBeforeCompile=shader=>{
        shader.uniforms.coatFade=toFur;shader.uniforms.furColor=baseColor;
        shader.fragmentShader='uniform float coatFade; uniform vec3 furColor;\n'+
          shader.fragmentShader.replace('#include <color_fragment>',
            '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,furColor,coatFade);');
      };
    }
    for(const key of ['head','neck'])if(chosen[key])attachment(key,chosen[key]);
    return wear;
  }
  function adapt(f,p){
    const shower=f.c.act==='shower'?ramp(f.weight,.015,.528):0;
    const change=max(ramp(p.sleep,.003,.142),shower);
    toFur.value=change;
    const protect=f.c.meal>=0||['making','story','brush','juice','bread','book','atlas','groom','hug','concert','fetch','call','tug','pinball','lean','nap'].includes(f.c.act)||!!f.toy;
    const fold=max(change,ramp(p.seat,0,.194),protect?ramp(f.weight,0,.419):0);
    if(wear.has('head')){
      const m=wear.get('head'),t=max(change,f.c.act==='nap'?ramp(p.invite,0,.151):0);
      m.scale.setScalar(max(.001,1-t));m.visible=t<.999;
    }
    if(wear.has('neck')){
      const m=wear.get('neck');m.visible=fold<.999;
      if(chosen.neck.shape==='scarf')m.scale.set(1,max(.001,1-fold),1);
      else m.scale.setScalar(max(.001,1-fold));
      if(collar)collar.visible=true;
    }
    // No extra shells between a blanket/foam and the animal. The outfit
    // returns when the dog rises. Original fur is never tinted or replaced by a palette.
    muted=change>.999;
    for(const part of shellParts)part.visible=!muted;
    if(shellParts.length)for(const {n} of originals)if(n===coat||shellParts.length>1)n.visible=muted;
  }
  const aimPoint=new V3(),armInverse=new THREE.Matrix4();
  function flex(f,p){
    const cloth=shellParts[0];fold=0;
    if(!cloth||!cloth.visible)return;
    const q=cloth.morphTargetInfluences;
    armInverse.copy(body.matrixWorld).invert();
    for(const k of [0,1]){
      aimPoint.copy(actor.paw[k]).applyMatrix4(armInverse);
      q[k]=ramp(aimPoint.y,-.246,.276);
    }
    q[2]=clamp(p.seat+.38*(p.scoop||0));
    q[3]=.5+.5*sin(2.3*f.time+.71*i);
    fold=max(q[0],q[1],q[2]);
  }
  return {apply,adapt,flex,wear,base,originals,get fold(){return fold},get chosen(){return chosen},get shell(){return shellParts},get hidden(){return muted}};
}
