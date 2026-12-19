// A small personal album, stored only in the browser. Capture at the end of a render frame.
function keepsakes(canvas) {
  const drawer=document.createElement('dialog');
  drawer.id='snapbook';
  drawer.setAttribute('aria-label','生活相册');
  drawer.innerHTML=paperTitle('生活相册','album','close','关闭相册')+navMarkup('stories','photos')+
    '<div class="album-caption"><b id="snap-count"></b>'+button('enlarge','切换大图','zoomIn','看大图')+'</div>'+
    '<section aria-label="我的照片"></section><output id="snap-status" role="status"></output>'+
    '<footer><span></span><div>'+button('pin','贴到冰箱',null,'贴到冰箱')+
      button('save','保存照片','save','保存照片')+button('remove','从相册移除照片',null,'移除')+
      button('keep','取消移除',null,'取消','hidden')+'</div></footer>';
  document.body.append(drawer);
  const album=drawer.querySelector('section'),caption=drawer.querySelector('footer span');
  const message=document.createElement('output');message.id='snap-msg';document.body.append(message);
  let msgTimer,db,photos=[],picked,pending=false,ready=false,changing=false,confirmId=null,failedAlbum=false;
  const local=drawer.querySelector('#snap-status'),find=id=>drawer.querySelector('[data-do="'+id+'"]');
  const temporary=new Set();
  function inform(text){local.textContent=text}
  function markTemporary(entry){temporary.add(entry.id);tell('这张仅在本页保留，请打开相册保存照片')}
  function albumUnavailable(){
    failedAlbum=true;
    if(drawer.open)paint(picked);
    tell('暂时读不到本机相册。新照片请单独保存。');
  }
  const fridge=home.getObjectByName('Print_Fridge');
  const original=fridge.material;
  let revision=0;
  // Every souvenir print in the house shares its underlying texture. Pinning a
  // picture replaces only this material, never overwrites the stored vacation.
  async function mountPhoto(entry,show=false){
    const request=++revision;
    if(!entry){
      if(fridge.material!==original){fridge.material.map.dispose();fridge.material.dispose()}
      fridge.material=original;delete state.fridgePhoto;delete fridge.userData.pinned;save();
      tour.refreshFridge();return;
    }
    const img=new Image();
    try{
      img.src=entry.url;await img.decode();
      if(request!==revision)return;
      const paper=document.createElement('canvas'),w=960,h=680;
      paper.width=w;paper.height=h;
      const g=paper.getContext('2d');g.fillStyle='#fff8e8';g.fillRect(0,0,w,h);
      const s=min(w/img.width,h/img.height),width=img.width*s,height=img.height*s;
      g.drawImage(img,(w-width)/2,(h-height)/2,width,height);
      const map=new THREE.CanvasTexture(paper);map.flipY=false;
      map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
      if(fridge.material!==original){fridge.material.map.dispose();fridge.material.dispose()}
      fridge.material=paperStock('Print_pinned',map);
      fridge.userData.pinned=true;state.fridgePhoto=entry.id;save();
      tour.refreshFridge();
      if(show&&drawer.open){drawer.close();tour.enter(4,3);notify('照片已贴到冰箱')}
    }catch{tell('照片暂时无法读取，原来的相纸已保留')}
  }
  function tell(text){
    if(drawer.open){inform(text);return}
    $('#notice').classList.remove('visible');
    message.innerText=text;message.hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>message.hidden=true,2420)
  }
  message.hidden=true;
  try{
    const req=indexedDB.open(albumStore,1);
    req.onerror=req.onblocked=albumUnavailable;
    req.onupgradeneeded=()=>req.result.createObjectStore('shots',{keyPath:'id'});
    req.onsuccess=()=>{
      db=req.result;
      db.onversionchange=()=>{db.close();db=null;ready=false;albumUnavailable()};
      const all=db.transaction('shots').objectStore('shots').getAll();
      all.onerror=albumUnavailable;
      all.onsuccess=()=>{
        photos=[...photos,...all.result].sort((a,b)=>b.id-a.id);ready=true;failedAlbum=false;
        window.dispatchEvent(new Event('puphome:albumReady'));
        if(state.fridgePhoto)mountPhoto(photos.find(p=>p.id===state.fridgePhoto));
        if(drawer.open)paint(photos[0]);
      };
    };
  }catch{albumUnavailable()}
  function paint(photo){
    const top=album.scrollTop;
    picked=photo;album.replaceChildren();confirmId=null;find('keep').hidden=true;
    drawer.classList.toggle('empty',!photos.length);
    drawer.querySelector('#snap-count').textContent=photos.length?photos.indexOf(picked)+1+' / '+photos.length+' 张':'还没有照片';
    for(const entry of photos){
      const b=document.createElement('button'),img=new Image();
      img.src=entry.url;img.alt=entry.caption;img.loading=entry===picked?'eager':'lazy';img.draggable=false;
      b.type='button';b.setAttribute('aria-label',entry.caption+'，点选或放大');b.append(img);b.dataset.shot=entry.id;
      b.setAttribute('aria-pressed',String(entry===picked));
      if(entry===picked)b.classList.add('chosen');
      if(entry.id===state.fridgePhoto)b.classList.add('pinned');
      b.onclick=()=>{
        if(changing)return;
        if(picked===entry){act('enlarge');return}
        paint(entry);album.querySelector('.chosen')?.focus({preventScroll:true});
      };
      album.append(b)
    }
    if(!photos.length){
      drawer.classList.remove('enlarge');
      album.innerHTML='<div class="empty-note">'+homeArt('arrange')+
        '<b>'+(failedAlbum?'本机相册暂时不可用':ready?'想把这一刻留下吗？':'正在翻开相册')+'</b>'+
        '<p>'+(failedAlbum?'新照片只会留在当前页面，可以单独保存。':'拍下眼前的画面，也可以把照片贴到冰箱。')+'</p>'+
        button('snapHere','拍下这一刻','camera','拍下这一刻','class="main-action"')+'</div>';
    }
    album.scrollTop=top;
    caption.textContent=picked?.caption||(homePort?'照片保存在这台电脑中':'照片保存在本机浏览器中');
    find('enlarge').hidden=photos.length<2;
    updateZoom();
    for(const el of drawer.querySelectorAll('footer button'))el.disabled=!picked;
    const pinned=picked&&picked.id===state.fridgePhoto;
    const pin=find('pin');
    pin.innerText=pinned?'从冰箱取下':'贴到冰箱';pin.setAttribute('aria-label',pin.innerText);
    pin.setAttribute('aria-pressed',String(!!pinned));
    find('remove').innerText='移除';
    inform(temporary.has(picked?.id)?'这张仅临时保留，请先保存照片。':'');
  }
  function updateZoom(){
    const zoomed=drawer.classList.contains('enlarge'),b=find('enlarge');
    b.innerHTML=icon(zoomed?'zoomOut':'zoomIn')+(zoomed?'看全部':'看大图');
    b.setAttribute('aria-label',b.textContent);
  }
  function cancelRemoval(){
    confirmId=null;find('keep').hidden=true;find('remove').textContent='移除';inform('');
  }
  function removeSelected(){
    if(!picked||changing)return;
    if(confirmId!==picked.id){
      confirmId=picked.id;find('remove').textContent='确认移除';find('keep').hidden=false;
      inform('从相册移除后无法恢复'+(state.fridgePhoto===picked.id?'，冰箱会换回原图。':'。'));return;
    }
    const del=picked,position=photos.indexOf(del);
    changing=true;
    const finish=()=>{
      changing=false;temporary.delete(del.id);
      if(del.id===state.fridgePhoto)mountPhoto(null);
      photos=photos.filter(p=>p!==del);paint(photos[min(position,photos.length-1)]);
      if(drawer.open){inform('已从相册移除');(album.querySelector('.chosen')||find('snapHere'))?.focus({preventScroll:true})}
    };
    const error=()=>{changing=false;cancelRemoval();inform('移除失败，照片还在。请稍后再试。')};
    if(temporary.has(del.id)){finish();return}
    try{
      const tx=db.transaction('shots','readwrite');tx.objectStore('shots').delete(del.id);
      tx.oncomplete=finish;tx.onabort=error;
    }catch{error()}
  }
  const music=makeMusicBox();
  function act(which){
    if(which==='sound'){
      if(records?.playing)records.stop();
      const on=music.switch();musicEnabled=on;
      tell(on?'音乐盒 · 开':'音乐盒 · 关')
    }
    if(which==='snap'&&!drawer.open) pending=true;
    if(which==='book'){
      message.hidden=true;
      if(drawer.open)drawer.close();
      else{
        uiSession.closeClick?.();roomActions.hide();showPanel('');roomExposure.changed();
        drawer.classList.remove('enlarge');paint(photos[0]);album.scrollTop=0;
        drawer.showModal();find('close').focus({preventScroll:true});syncPaperBack();
      }
    }
    if(which==='back'){
      if(confirmId!==null){cancelRemoval();return}
      if(drawer.classList.contains('enlarge')){drawer.classList.remove('enlarge');updateZoom();return}
      drawer.close();
    }
    if(which==='close')drawer.close();
    if(which==='enlarge'&&picked&&photos.length>1){cancelRemoval();drawer.classList.toggle('enlarge');updateZoom();album.querySelector('.chosen')?.scrollIntoView({block:'nearest'})}
    if(which==='snapHere'){drawer.close();takePhoto()}
    if(which==='keep'){cancelRemoval();find('remove').focus()}
    if(which==='pin'&&picked&&!changing){
      cancelRemoval();
      if(picked.id===state.fridgePhoto){mountPhoto(null);paint(picked);inform('照片已取下，冰箱换回原图。')}
      else{changing=true;inform('正在贴到冰箱…');mountPhoto(picked,true).finally(()=>changing=false)}
    }
    if(which==='remove')removeSelected();
    if(which==='save'&&picked){
      const a=document.createElement('a');a.href=picked.url;a.download='两只的家-'+picked.id+'.jpg';a.click();
      inform('已请求保存，请检查文件是否下载完成。')
    }
  }
  drawer.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]');
    if(b?.dataset.do==='switchPage'){switchPaperPage(b.dataset.page);return}
    if(b)act(b.dataset.do);
    if(e.target===drawer){
      const r=drawer.getBoundingClientRect();
      if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)drawer.close();
    }
  });
  drawer.addEventListener('close',()=>{roomExposure.changed();confirmId=null});
  drawer.addEventListener('cancel',e=>{e.preventDefault();act('back')});
  window.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select,[contenteditable=true]'))return;
    if(drawer.open&&e.code!=='KeyA'){
      e.stopImmediatePropagation();
      if(e.key==='Backspace'){e.preventDefault();act('back')}
      else if(picked&&!changing&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
        e.preventDefault();paint(photos[wrap(photos.indexOf(picked)+(e.key==='ArrowRight'?1:-1),photos.length)]);
        const active=album.querySelector('.chosen');active?.focus();active?.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if(e.repeat||stories?.active||desk?.open||studio?.viewing||rug?.active||roomActions.holding||$('#move-house')?.open)return;
    const op={KeyA:'book',KeyM:'sound'}[e.code];
    if(op){e.stopImmediatePropagation();e.preventDefault();act(op);if(op==='sound'&&panel==='more')drawPanel()}
  },true);
  albumAct=act;
  photoShelf=()=>ready?photos.slice():null;
  return frame=>{
    music.night=frame.minute>=1200||frame.minute<390;
    if(!pending||desk?.open)return;
    pending=false;
    const img=document.createElement('canvas'),ctx=img.getContext('2d');
    const scale=Math.min(1,1440/canvas.width,1280/canvas.height);
    const w=Math.round(canvas.width*scale),h=Math.round(canvas.height*scale),pad=Math.max(14,Math.round(w*.016));
    img.width=w+pad*2;img.height=h+pad*4;
    ctx.fillStyle='#fff9ec';ctx.fillRect(0,0,img.width,img.height);
    ctx.drawImage(canvas,pad,pad,w,h);
    const txt='第 '+frame.day+' 天   '+clockText(frame.minute)+'    '+(tour?.visible?tour.title:frame.c.title);
    ctx.font='600 '+Math.floor(pad*1.01)+'px "Microsoft YaHei", sans-serif';ctx.fillStyle='#704938';ctx.fillText(txt,pad,img.height-pad,w*.74);
    ctx.textAlign='right';ctx.fillText('两只的家',img.width-pad,img.height-pad,w*.21);
    const item={id:Date.now(),url:img.toDataURL('image/jpeg',.91),caption:txt};
    photos.unshift(item);
    if(drawer.open)paint(item);
    if(db&&ready){
      try{
        const tx=db.transaction('shots','readwrite');tx.objectStore('shots').put(item);
        tx.oncomplete=()=>tell('已收进生活相册 · 在「相册」里查看');
        tx.onabort=()=>markTemporary(item);
      }catch{markTemporary(item)}
    }else markTemporary(item);
    canvas.animate([{opacity:motionReduced?.91:.631},{opacity:1}],{duration:motionReduced?104:188,easing:'cubic-bezier(.21,.79,.31,1)'})
  }
}
function makeMusicBox(){
  let context,master,timer,step=0,when=0,enabled=false;
  const tune=[76,79,81,0,79,76,74,72,71,0,74,79,76,0,0,0,69,72,76,0,74,72,69,67,65,67,69,0,67,0,0,0,76,79,84,83,81,0,79,76,74,71,67,0,69,71,72,74,76,0,72,69,67,0,64,65,67,69,71,0,72,0,0,0];
  function tone(midi,gain,life){
    for(const [ratio,level] of [[1,1],[2.008,.19],[3.012,.041]]){
      const o=context.createOscillator(),g=context.createGain();
      o.frequency.value=440*2**((midi-69)/12)*ratio;
      g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain*level,when+.014);
      g.gain.exponentialRampToValueAtTime(.00001,when+life/ratio);
      o.connect(g).connect(master);o.start(when);o.stop(when+life/ratio+.01)
    }
  }
  function tick(){
    if(inBackground||document.hidden)return;
    when=Math.max(when,context.currentTime);
    while(when<context.currentTime+.18){
      const bass=[48,43,45,41,48,43,41,43][Math.floor(step/8)];
      const note=tune[step];
      if(note)tone(note-(box.night?12:0),.064,2.2);
      if(step%2===0)tone(bass+[0,7,16,7][step%8/2],.036,2.8);
      step=(step+1)%tune.length;when+=box.night?.48:.346;
    }
  }
  const box={night:false,switch(){
    if(!context){context=new AudioContext();master=context.createGain();master.gain.value=0;master.connect(context.destination)}
    enabled=!enabled;context.resume();
    master.gain.setTargetAtTime(enabled?.68:0,context.currentTime,.085);
    if(enabled){tick();timer=setInterval(tick,90)}else clearInterval(timer);
    return enabled
  }};
  musicSleep=sleep=>{
    if(!enabled||!context)return;
    if(sleep){clearInterval(timer);context.suspend().catch(()=>{})}
    else{context.resume().catch(()=>{});clearInterval(timer);timer=setInterval(tick,90)}
  };
  return box
}
let albumFrame,albumAct,musicSleep,photoShelf,musicEnabled=false;
function afterPicture(frame){
  if(!albumFrame)albumFrame=keepsakes(renderer.domElement);
  albumFrame(frame)
}
