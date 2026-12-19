// Compact art recipes in localStorage. The same line list supplies the animated
// tip, the framed finished drawing and every later close-up, including offline.
function copyArtRecipe(w){
  const {kind,artist,seed,subject,hue,day,id}=w;
  const recipe={kind,artist,seed,subject,hue,day,id,duet:!!w.duet};
  if(w.memory&&typeof littlePresents!=='undefined'){
    const detail=littlePresents.stamp(w.memory);
    if(detail)recipe.memory=detail;
  }
  return recipe;
}
function paletteSeed(n){
  let seed=n>>>0;
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function drawCrayon(work,finish=false,desk=false){
  const paths=crayonPaths(work),canvas=document.createElement('canvas');
  const scale=finish?2:desk&&view.height<2.924?1.25:1;
  canvas.width=480*scale;canvas.height=300*scale;
  const g=canvas.getContext('2d'),random=paletteSeed(work.seed^0x6674);
  g.lineCap='round';g.lineJoin='round';
  const width=canvas.width,height=canvas.height,stock=g.createImageData(width,height),paper=stock.data;
  const grain=paletteSeed(0xf31c5^work.subject);
  for(let y=0,at=0;y<height;y++){
    const rib=sin(y*2.93)*1.8;
    for(let x=0;x<width;x++,at+=4){
      const shade=rib+grain()*9+(x%5===0?1.2:0);
      paper[at]=255-shade;paper[at+1]=250-shade;paper[at+2]=235-shade;paper[at+3]=255;
    }
  }
  const mask=document.createElement('canvas');mask.width=96;mask.height=96;
  const teeth=mask.getContext('2d');
  teeth.fillStyle='#fff8e2';
  for(let n=0;n<1990;n++){
    teeth.globalAlpha=.14+random()**2*.65;
    teeth.fillRect(random()*96,random()*96,.64+random()*1.83,.7+random()*.75);
  }
  const tooth=g.createPattern(mask,'repeat');
  g.putImageData(stock,0,0);g.scale(scale,scale);
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  if(desk){tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter}
  const strokes=[];
  // Long bands use fewer samples per centimetre than outlines. The
  // continuous brush tip is found by binary search along timed spans.
  for(const [index,{c,w,points}] of paths.entries()){
    for(let j=1;j<points.length;j++)strokes.push({a:points[j-1],b:points[j],c,w,index});
  }
  // The tip needs time to lift and cross the page between unconnected
  // strokes. These motion spans never draw a stray diagonal or count as ink.
  const moves=[];
  let cursor=0;
  for(let i=0;i<strokes.length;i++){
    const prev=strokes[i-1],s=strokes[i];
    if(prev&&prev.index!==s.index){
      const d=hypot(prev.b[0]-s.a[0],prev.b[1]-s.a[1]);
      if(d>2){
        const ticks=clamp(d/6.3,5,61);
        moves.push({a:prev.b,b:s.a,index:i,start:cursor,end:cursor+ticks,up:true});
        cursor+=ticks;
      }
    }
    moves.push({a:s.a,b:s.b,index:i,start:cursor,end:cursor+1,up:false});cursor++;
  }
  const locate=t=>{
    let a=0,b=moves.length-1;
    while(a<b){const m=(a+b)>>1;if(moves[m].end<t)a=m+1;else b=m}
    return moves[a];
  };
  let at=0,lastUpload=-3,pending=false;
  function advance(u){
    const time=clamp(u)*cursor,span=locate(time),k=(time-span.start)/(span.end-span.start);
    const v=span.up?smooth(k):k;
    const next=span.index+(k>=1&&!span.up?1:0);
    const tip={a:span.a.map((x,i)=>mix(x,span.b[i],v)),lift:span.up?.083*sin(PI*v):0,c:strokes[span.index].c};
    if(next===at){
      if(pending&&(realTime-lastUpload>=.022||u>=1||state.paused)){tex.needsUpdate=true;pending=false;lastUpload=realTime}
      return tip;
    }
    if(next<at)lastUpload=-3;
    if(next<at){g.putImageData(stock,0,0);at=0}
    for(;at<next;at++){
      const {a,b,c,w,index}=strokes[at];
      const pressure=1+.066*sin(index*1.52+at*.417);
      const band=w*pressure,dark=c==='#56352c'||c==='#433038';
      g.beginPath();g.moveTo(...a);g.lineTo(...b);
      g.strokeStyle=c;g.lineWidth=band;g.globalAlpha=dark?.935:w>7.6?.736:.833;g.stroke();
      // A thin off-axis drag and broken edge, consistent between passes.
      g.lineWidth=band*.87;g.globalAlpha=dark?.29:.943;g.strokeStyle=tooth;g.stroke();
      const k=.46*band*sin(index*.41+at*.192);
      g.beginPath();g.moveTo(a[0]+k,a[1]-k);g.lineTo(b[0]+k,b[1]-k);
      g.lineWidth=max(.72,.136*band);g.strokeStyle=c;g.globalAlpha=.377;g.stroke();
    }
    // The tip and strokes advance every frame. The paper projects to about
    // 250 px at the ordinary bench, so coalesce GPU uploads on fast monitors.
    // Seeking backwards, the final stroke and static editions stay exact.
    g.globalAlpha=1;
    if(!desk||realTime-lastUpload>=.022||u>=1||u<=0||state.paused||window.houseProof?.hold){
      tex.needsUpdate=true;lastUpload=realTime;pending=false;
    }else pending=true;
    return tip;
  }
  return {tex,advance,canvas,get count(){return at},total:strokes.length};
}
function clearArtwork(node){
  if(!node)return;
  node.removeFromParent();
  node.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isInstancedMesh)o.dispose();
    if(o.material.userData.paper){o.material.map.dispose();o.material.dispose()}
    if(o.material.userData.patch)o.material.dispose();
    if(o.geometry!==orbGeo&&o.geometry!==boxGeo&&o.geometry!==cylinderGeo)o.geometry.dispose();
  });
}
