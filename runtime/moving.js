// Voluntary, local export. The selected JSON never contains a file path or
// browser profile. A fresh album must commit before its new slot is activated.
const moveFormat='two-pups.home/transfer-1',moveLimit=256*1024*1024;
function moveSummary(s,count){
  const parcels=(s.post?.packs||[]).reduce((n,k)=>n+k,0);
  const work=s.workroom?.works?.length||0;
  const n=Array.isArray(s.trails?.pages)?s.trails.pages.length:0;
  return '第 '+s.day+' 天 · '+clockText(s.minute)+'　'+parcels+' 包 · '+work+' 件作品 · '+count+' 张照片'+(n?' · '+n+' 张故事毯':'');
}
function checkMovingFile(text){
  const invalid=msg=>{throw new Error(msg||'这份搬家文件不完整，请重新导出。')};
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x),num=n=>Number.isSafeInteger(n)&&n>=0;
  let transfer;
  try{transfer=JSON.parse(text)}catch{invalid('看不懂这份文件，请选「两只的家」导出的 JSON。')}
  if(!object(transfer)||transfer.format!==moveFormat)invalid('请选「两只的家」导出的搬家文件。');
  const {state:s,photos,favorites}=transfer;
  if(!object(s)||!Number.isInteger(s.schema)||s.schema<1||s.schema>5||!num(s.day)||s.day<1||s.day>99999||
    !Number.isFinite(s.minute)||s.minute<0||s.minute>=1440||!object(favorites)||!Array.isArray(photos))invalid();
  if(!object(s.post)||!Array.isArray(s.post.packs)||s.post.packs.length!==5||!s.post.packs.every(num)||
    !object(s.collection)||!Array.isArray(s.collection.definitions)||!Array.isArray(s.workroom?.works)||s.workroom.works.length>48)invalid();
  const validate=(o,depth=0)=>{
    if(depth>25)invalid();
    if(typeof o==='number'&&!Number.isFinite(o))invalid();
    if(typeof o==='string'&&(/[<>\u0000-\u0008]/.test(o)||o.length>65536))invalid('存档里有不能导入的内容。');
    if(o&&typeof o==='object')for(const [key,v] of Object.entries(o)){
      if(['__proto__','prototype','constructor'].includes(key)||/[<>"'\u0000-\u001f]/.test(key))invalid();
      validate(v,depth+1);
    }
  };
  validate(s);validate(favorites);
  if(!s.collection.definitions.every(d=>object(d)&&typeof d.id==='string'&&typeof d.label==='string'&&!/["']/.test(d.label)))invalid();
  if(JSON.stringify({state:s,favorites}).length>8*1024*1024)invalid('进度文件超过 8 MiB。');
  const ids=new Set();
  for(const p of photos){
    if(!object(p)||!num(p.id)||!p.id||ids.has(p.id)||typeof p.caption!=='string'||p.caption.length>400||
       typeof p.url!=='string'||p.url.length>9*1024*1024||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(p.url))
      invalid('相册里有损坏的照片，请重新导出或取消「一起带上照片」。');
    // Canvas exports baseline JPEG. Reject outsize frames before allocating pixels.
    let ok=false;
    try{
      const raw=atob(p.url.substring(23)),u=i=>raw.charCodeAt(i),word=i=>u(i)*256+u(i+1);
      if(raw.endsWith('\xff\xd9'))for(let i=2;i+10<raw.length;){
        if(u(i)!==255)break;
        const k=u(i+1),len=word(i+2);
        if(k===192||k===194){ok=word(i+5)>0&&word(i+7)>0&&word(i+5)<=1600&&word(i+7)<=1600;break}
        if(len<2)break;
        i+=2+len;
      }
    }catch{}
    if(!ok)invalid('照片尺寸或格式不符合游戏的相册格式。');
    ids.add(p.id);
  }
  if(!ids.has(s.fridgePhoto))delete s.fridgePhoto;
  return {state:s,favorites,photos};
}
function storeMovedAlbum(slot,photos){
  if(!photos.length)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const error=()=>reject(Error('相册写入失败，请检查空间，或只迁移进度。'));
    const req=indexedDB.open('home-album-v1-'+slot,1);
    let created=false;
    req.onupgradeneeded=()=>{req.result.createObjectStore('shots',{keyPath:'id'});created=true};
    req.onerror=error;req.onblocked=error;
    req.onsuccess=()=>{
      const db=req.result;
      if(!created){db.close();error();return}
      try{
        const tx=db.transaction('shots','readwrite',{durability:'strict'});
        tx.oncomplete=()=>{db.close();resolve()};
        tx.onabort=()=>{db.close();error()};
        const store=tx.objectStore('shots');
        for(const {id,url,caption} of photos)store.add({id,url,caption});
      }catch{db.close();error()}
    };
  });
}
let movingSummary=null;
function syncMovingSummary(){
  if(!movingSummary?.isConnected||!movingSummary.closest('dialog').open)return;
  const key=state.day+'/'+floor(state.minute)+'/'+parcels.count()+'/'+state.workroom.serial;
  if(key===movingSummary.dataset.at)return;
  movingSummary.dataset.at=key;
  const photos=photoShelf?.();
  movingSummary.textContent=moveSummary(state,photos?.length||0)+(photos?'':'（正在读取相册）');
}
function openMoveHouse(){
  if(!ready)return;
  if(unseal?.active||desk?.open||studio.viewing||rug?.active||stories.active||tour.active||$('#snapbook')?.open){
    notify('请先关闭当前画面，再点右上角「存档」。');return;
  }
  if($('#move-house')?.open)return;
  showPanel('');roomActions?.hide();roomExposure.changed();uiSession.closeClick?.();
  $('#notice').classList.remove('visible');
  const box=document.createElement('dialog');
  box.id='move-house';box.setAttribute('aria-labelledby','move-title');
  box.innerHTML='<header class="paper-title"><h2 id="move-title">'+icon('cases')+'存档搬家</h2><button type="button" class="close-sheet" id="move-close" aria-label="关闭存档">'+icon('close')+'关闭</button></header>'+
    navMarkup('system','moveHouse')+'<div class="move-pages">'+
    '<section><div class="move-heading"><h3>当前小屋</h3><button id="move-now-save">'+icon('save')+'立即保存</button></div><p id="move-now"></p>'+
    '<label><input type="checkbox" checked id="move-album">带上照片和冰箱相纸</label>'+
    '<button id="move-save" class="primary">'+icon('cases')+'导出搬家文件</button>'+
    '<p>包含日常进度、收藏、装扮和作品。临时活动不会带走。含照片的文件请妥善保管。</p></section>'+
    (homePort?'<section><h3>导入另一间小屋</h3><p>选择从网页或客户端导出的文件。导入会新建独立小屋，原来的家仍可切回。</p>'+
    '<input id="move-file" type="file" accept="application/json,.json" hidden><button id="move-select">选择搬家文件</button></section>'+
    '<section><h3>我的小屋</h3><div id="move-list"></div></section>':
    '<section><h3>想去桌面陪伴？</h3><p>打开「两只的家.exe」，单击小狗进屋。点「存档」，选择刚导出的文件，核对后再确认。</p></section>')+
    '</div><div class="move-foot"><output aria-live="polite" id="move-message"></output>'+
    (homePort?'<div><button id="move-cancel" hidden>取消</button><button id="move-start" class="primary" hidden>确认住进新家</button></div>':'')+'</div>';
  document.body.append(box);
  const find=id=>box.querySelector('#move-'+id),say=text=>find('message').textContent=text;
  const lock=b=>{for(const e of box.querySelectorAll('button,input'))e.disabled=b};
  let working=false,transfer=null,chosen='';
  box.oncancel=e=>{if(working)e.preventDefault()};
  movingSummary=find('now');
  box.onclose=()=>{if(movingSummary===find('now'))movingSummary=null;box.remove();transfer=null;roomExposure.changed()};
  find('close').onclick=()=>box.close();
  find('now-save').onclick=()=>{
    if(homePort){say('正在保存进度…');save(true)}
    else {save();say(writeBlocked?'浏览器存储不可用，请导出搬家文件。':'已保存在这台设备，关闭后用同一浏览器和路径打开。')}
  };
  box.addEventListener('click',event=>{
    const peer=event.target.closest('[data-page]');
    if(peer&&!working)switchPaperPage(peer.dataset.page);
  });
  const count=photoShelf?.()?.length;
  find('now').textContent=moveSummary(state,count||0)+(count==null?'（正在读取相册）':'');
  if(count==null){
    const refresh=()=>{find('now').textContent=moveSummary(state,photoShelf?.()?.length||0)};
    window.addEventListener('puphome:albumReady',refresh,{once:true});
    box.addEventListener('close',()=>window.removeEventListener('puphome:albumReady',refresh),{once:true});
  }
  find('save').onclick=()=>{
    const withAlbum=find('album').checked,photos=withAlbum?photoShelf?.():[];
    if(!photos){say('暂时读不到相册，请稍后再试，或取消带上照片。');return}
    const progress=snapshotState();
    if(!withAlbum)delete progress.fridgePhoto;
    try{
      save();
      const payload={format:moveFormat,created:new Date().toISOString(),state:progress,favorites:getFavourites()};
      const body=[JSON.stringify(payload).slice(0,-1),',"photos":['];
      for(const [n,p] of photos.entries())body.push(n?',':'',JSON.stringify({id:p.id,url:p.url,caption:p.caption}));
      body.push(']}');
      const blob=new Blob(body,{type:'application/json'});
      if(blob.size>moveLimit){say('备份已超过桌面版每次迁入的 256 MiB 上限。可另导出一份不带照片的进度。')}
      else say('已请求保存文件，请确认下载完成。共 '+photos.length+' 张照片。');
      const a=document.createElement('a');a.download='两只的家-第'+state.day+'天-'+Date.now()+'.json';a.href=URL.createObjectURL(blob);
      box.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }catch{say('导出失败，请检查磁盘空间，或选择不带照片。')}
  };
  if(homePort){
    const resetChoice=()=>{
      transfer=null;chosen='';find('start').hidden=true;find('cancel').hidden=true;say('');
    };
    find('cancel').onclick=()=>{resetChoice();find('select').focus()};
    find('select').onclick=()=>{find('file').value='';find('file').click()};
    find('file').onchange=async()=>{
      const file=find('file').files[0];resetChoice();
      if(!file)return;
      if(file.size>moveLimit){say('文件超过 256 MiB，请先导出不带照片的一份。');return}
      try{
        working=true;lock(true);say('正在核对进度和相册…');
        transfer=checkMovingFile(await file.text());
        say('即将迁入　'+moveSummary(transfer.state,transfer.photos.length));
        find('start').textContent='确认住进新家';find('start').hidden=find('cancel').hidden=false;
      }catch(e){say(e.message)}finally{
        working=false;lock(false);
        find(transfer?'start':'select').focus();
      }
    };
    for(const s of deskSeed.slots){
      const b=document.createElement('button');b.type='button';b.className='move-slot';
      const here=s.id===deskSeed.slot;
      b.textContent=s.name+(here?'　· 当前':'　· 切换');b.setAttribute('aria-current',String(here));
      b.onclick=()=>{
        if(here)return;
        chosen=s.id;transfer=null;
        find('start').hidden=find('cancel').hidden=false;find('start').textContent='保存当前进度并切换';
        say('将切换到「'+s.name+'」。临时邀约会结束，现有存档仍可切回。');
        find('start').focus();
      };
      find('list').append(b);
    }
    find('start').onclick=async()=>{
      if(!transfer&&!chosen)return;
      working=true;lock(true);
      try{
        if(homePort&&desktopDirty)throw Error('请先确认本机可以保存进度，或导出当前进度。');
        if(transfer){
          const slot='s'+crypto.randomUUID().replaceAll('-','');
          const {state,favorites,photos}=transfer;
          say('正在安放行李…');
          await storeMovedAlbum(slot,photos);
          if(desktopClosing)return;
          detachHome();postHome('switch',{slot,record:JSON.stringify({state,favorites})});
        }else{
          detachHome();postHome('switch',{slot:chosen});
        }
      }catch(e){working=false;lock(false);say(e.message)}
    };
    const resume=e=>{
      if(e.data==='saved')say('已保存到这台电脑。');
      if(e.data==='error')say('保存失败，请检查可用空间，或先导出搬家文件。');
      if(e.data==='stay'&&working){working=false;lock(false);say('原存档仍保留。这次没能搬家，请检查存储空间。')}
    };
    homePort.addEventListener('message',resume);
    box.addEventListener('close',()=>homePort.removeEventListener('message',resume),{once:true});
  }
  box.showModal();find('close').focus({preventScroll:true});syncPaperBack();
}
