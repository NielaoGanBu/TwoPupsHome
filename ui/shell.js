// The room is the home screen. Sibling views replace each other. Timed
// invitations, game time and the desktop's background tick remain separate.
const roomTabs={
  play:[['toys','玩具','ball'],['arrange','陪玩','paw'],['studio','工作室','crayon'],['vinyl','唱片','music']],
  stories:[['photos','相册','album'],['diary','日记','diary'],['memories','回忆','story'],['clues','线索','cinema']],
  system:[['more','声音','sound'],['moveHouse','存档搬家','cases'],['options','设置','settings']]
};
const paneInfo={
  arrange:['安排陪玩','play','paw'],toys:['挑个玩具','play','ball'],studio:['创意工作室','play','crayon'],vinyl:['唱片机','play','music'],
  leave:['离开小屋','','doorOut'],timeline:['跳时间','','time'],camera:['调整镜头','','lens'],diary:['日记 · 第一次','stories','diary'],clues:['故事线索','stories','cinema'],
  more:['声音','system','sound'],options:['游戏设置','system','settings']
};
const uiSession={focus:null,keys:false,closeClick:null,filter:'',shift:0,rise:0,scale:1,framing:null,returning:false};
function navMarkup(group,active){
  return '<nav class="peer-nav" aria-label="'+({play:'一起玩',stories:'记录和故事',system:'系统'})[group]+'">'+
    roomTabs[group].map(([id,name,i])=>button('switchPage',name,i,name,'data-page="'+id+'" aria-pressed="'+(id===active)+'"')).join('')+'</nav>';
}
function paperTitle(title,symbol,close='close',name='关闭'){
  return '<header class="paper-title"><h2>'+icon(symbol)+title+'</h2>'+button(close,name,'close','关闭','class="close-sheet"')+'</header>';
}
function actionItem(id,title,aria){
  return '<button type="button" data-do="'+id+'" aria-label="'+(aria||title)+'" title="'+(aria||title)+'">'+homeArt(id)+'<span>'+title+'</span></button>';
}
function touchButtons(first=false){
  return button('pet','摸摸两只','paw',first?'摸摸领首包':'摸摸')+
    button('fetch','传球 (B)','ball','传球')+button('hug','贴贴','heart','贴贴');
}
function roomMarkup(){
  return '<div id="loading" role="status"><div>'+homeArt('arrange')+'<strong>两只的家</strong><small>正在铺好小地毯…</small></div></div>'+
   '<div id="controls">'+
    '<section id="clock-card" class="paper" aria-label="现在和时间控制">'+
     '<button type="button" id="moment" data-do="timeline" aria-label="跳时间，查看日程 (T)">'+
      '<i id="weather">'+icon('sun')+'</i><span class="stamp-time"><b id="clock"></b><small id="day"></small></span>'+
      '<span class="jump-text">跳时间'+icon('right')+'</span>'+
      '<span class="now"><span id="activity"></span><small id="witness" hidden></small></span></button>'+
     '<nav id="dock" aria-label="播放控制">'+button('pause','暂停 (空格)','pause','暂停')+
     button('speed','切换日程倍速',null,'1×')+button('next','下一段日常 (N)','next','下一段')+'</nav>'+
    '</section>'+
    '<nav id="tools" class="paper" aria-label="系统">'+button('hide','静观，收起操作 (H)','quiet','静观')+
      button('more','声音与音量','sound','声音')+button('moveHouse','存档搬家','cases','存档')+
      button('options','设置和操作说明','settings','设置')+
      (homePort?button('leave','收起小屋或退出游戏','doorOut','离开'):'')+'</nav>'+
    '<nav id="views" class="rail paper" aria-label="看房间和小狗">'+
      button('home','全屋 (1)','home','全屋')+button('follow','跟随两只 (2)','paw','跟随')+
      button('camera','镜头，缩放和转向','lens','镜头')+'<i></i>'+button('objects','找物件，打开互动地图 (I)','hand','找物件')+'</nav>'+
    '<nav id="journal" class="rail paper" aria-label="照片和故事">'+button('photo','拍照 (P)','camera','拍照')+
      button('photos','生活相册 (A)','album','相册')+'<i></i>'+button('diary','日记 (J)','diary','日记')+
      button('memories','回忆，屋里的八个故事 (E)','story','回忆')+button('clues','故事线索','cinema','线索')+'</nav>'+
    '<div id="play-shelf">'+
      '<nav class="paper" aria-label="陪伴">'+actionItem('toys','玩具')+actionItem('arrange','陪玩','安排陪玩 (G)')+actionItem('studio','工作室','工作室 (V)')+'</nav>'+
      '<nav class="paper" aria-label="物品">'+actionItem('mail','开包','开包与图鉴 (C)')+actionItem('wardrobe','换装','换装 (W)')+actionItem('residence','家居','家居与扩建 (L)')+'</nav>'+
    '</div>'+
    '<div id="quick" class="paper" role="group" aria-label="直接和两只玩">'+touchButtons(!saved.post?.hello)+'</div>'+
    '<section id="invite" class="paper" aria-label="当前活动" hidden><span></span>'+
      button('extendEvent','接着再玩一轮','repeat','再玩一轮')+button('endEvent','结束陪玩，回到日常','back','回日常')+'</section>'+
    '<aside id="sheet" class="paper" aria-labelledby="sheet-title" hidden></aside>'+
   '</div>'+
   '<button id="unhide" data-do="show" class="paper" title="恢复界面 (H)" hidden>'+icon('watch')+'显示操作</button>'+
   '<output id="notice" role="status" aria-live="polite"></output>';
}
function buildUI(){
  const hud=document.createElement('main');
  hud.id='pup-home';
  hud.innerHTML=roomMarkup();
  document.body.append(hud);
  hud.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-do]');
    if(!btn||btn.disabled||!ready||desktopClosing||btn.closest('[inert]'))return;
    if(roomActions.holding){notify('先松手，再选操作');return}
    handleButton(btn.dataset.do,btn);
    syncPaperBack();
  });
  const sheet=$('#sheet');
  new ResizeObserver(()=>{if(panel)syncFraming()}).observe(sheet);
  sheet.addEventListener('input',e=>{
    if(e.target.id==='activity-search'){
      if(!e.isComposing)searchActivities(e.target.value);return;
    }
    if(e.target.id==='recordVolume'){records.volume(+e.target.value);return}
    if(e.target.id==='volume'){
      state.fxVolume=clamp(Number(e.target.value)/100);foley.setLevel();
      $('#volumeOut').textContent=e.target.value+'%';save();return;
    }
    if(e.target.id==='scrub'){
      clockPreview=true;
      $('#seekLabel').textContent=clockText(Number(e.target.value));
    }
  });
  sheet.addEventListener('compositionend',e=>{if(e.target.id==='activity-search')searchActivities(e.target.value)});
  sheet.addEventListener('change',e=>{
    if(e.target.id==='volume'&&state.fx)foley.play('pickup',null,.75,1,true);
    if(e.target.id==='scrub'){
      jump(Number(e.target.value));clockPreview=false;markCue();notify('已跳到 '+clockText(state.minute));
    }
  });
  window.addEventListener('pointerdown',e=>{
    uiSession.keys=false;
    document.documentElement.removeAttribute('data-keys');
    if(e.target.closest('#pup-home,dialog'))uiSession.closeClick?.();
  },true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Tab')uiSession.keys=true;
    if(e.key!=='Shift'&&e.key!=='Control')document.documentElement.setAttribute('data-keys','');
    if(!ready||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Backspace'&&$('#move-house')?.open){e.preventDefault();pageBack();return}
    if(e.target.id==='activity-search'&&e.key==='Enter'&&!e.repeat){
      e.preventDefault();e.stopImmediatePropagation();
      $('#sheet .invite-row')?.click();
      return;
    }
    if(e.key==='Tab'&&!unseal?.active){
      const container=rug?.active?$('#trail-play'):studio?.viewing?$('#study-work'):stories?.filming?$('#screen-talk'):tour?.active?$('#memories'):panel?sheet:null;
      if(container&&!$('dialog[open]')&&cycleFocus(container,e)){e.preventDefault();e.stopImmediatePropagation()}
    }
  },true);
  bindPaperBack();
  updatePlay();refreshViewButtons();
}
function cycleFocus(root,e){
  const items=[...root.querySelectorAll('button:not([disabled]),input:not([disabled]),[tabindex="0"]')].filter(b=>b.getClientRects().length&&!b.closest('[inert]'));
  if(!items.length)return false;
  const direction=e.shiftKey?-1:1,i=items.indexOf(document.activeElement);
  if(i<0||i+direction<0||i+direction>=items.length){
    (direction<0?items.at(-1):items[0]).focus();return true;
  }
  return false;
}
function markStarter(){
  if(!ready||panel||document.activeElement===document.body)return;
  const e=document.activeElement;
  if(e.closest('#controls')&&e.closest('button'))uiSession.focus=e;
}
function backToStarter(fallback){
  const e=uiSession.focus;
  const target=e?.isConnected&&e.getClientRects().length?e:fallback;
  if(target?.isConnected&&target.getClientRects().length)target.focus({preventScroll:true});
  uiSession.focus=null;
}
function refreshViewButtons(){
  const mode=view.mode,follow=control('follow');
  control('home').setAttribute('aria-pressed',String(mode==='home'));
  follow.setAttribute('aria-pressed',String(['pair','bai','jin'].includes(mode)));
  follow.querySelector('span').textContent=({bai:'小白',jin:'小金毛'})[mode]||'跟随';
  follow.title=({pair:'跟随小白 (3)',bai:'跟随小金毛 (4)'})[mode]||'跟随两只 (2)';
  follow.setAttribute('aria-label',follow.title);
  for(const tab of document.querySelectorAll('#sheet [data-view]'))tab.setAttribute('aria-pressed',String(tab.dataset.view===mode));
}
function updatePlay(){
  const pause=control('pause'),label=state.paused?'继续':'暂停';
  pause.innerHTML=icon(state.paused?'play':'pause')+'<span>'+label+'</span>';
  pause.title=label+' (空格)';
  pause.setAttribute('aria-label',pause.title);pause.setAttribute('aria-pressed',String(state.paused));
  const speed=control('speed'),rate=manual?state.playSpeed:state.speed;
  speed.querySelector('span').textContent=rate+'×';
  speed.title=manual?'切换陪玩倍速':'切换日程倍速';
  speed.setAttribute('aria-label',speed.title+'，现在 '+rate+' 倍');
  const next=control('next');
  next.hidden=!!manual;
  $('#clock-card').classList.toggle('playing-now',!!manual);
  $('#controls').classList.toggle('busy',!!manual);
  if(panel==='timeline')reflectRate();
}
function updateUI(f){
  const time=clockText(state.minute), key=state.day+'/'+time;
  if(key!==lastClock){
    lastClock=key;$('#clock').textContent=time;$('#day').textContent='第 '+state.day+' 天';
    const m=state.minute, light=m<345||m>=1140?'moon':m<444||m>=1050?'dawn':'sun';
    const weather=$('#weather');
    if(weather.dataset.light!==light){weather.dataset.light=light;weather.innerHTML=icon(light)}
    if(panel==='timeline'&&!clockPreview){
      $('#scrub').value=floor(m);$('#seekLabel').textContent=time;$('#currentDay').textContent='第 '+state.day+' 天';
    }
  }
  const title=ballAttention?.label()||(f.missingPass?'在等花球':'')||f.duoTune?.title||rug?.dance.label(f)||(manual?(manual.id==='resume'||manual.t>=manual.playEnd?(manual.after?'回到刚才':'回到日常'):manual.title):f.c.title);
  updateInvite();
  if(lastTitle!==title){
    lastTitle=title;$('#activity').textContent=title;
    if(panel==='timeline')markCue();
    if(panel==='arrange')updateActiveRow();
  }
}
function notify(text){
  if($('#snap-msg'))$('#snap-msg').hidden=true;
  const notice=$('#notice');notice.textContent=text;notice.classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.classList.remove('visible'),text.length>20?4000:2550);
}
function showPanel(key){
  const el=$('#sheet'),was=panel;
  if(key&&(!paneInfo[key]||desk?.open||studio?.viewing||tour?.active||stories?.active||$('dialog[open]')))return;
  if(!was&&key)markStarter();
  panel=key===panel?'':key;clockPreview=false;
  if(was==='studio'||panel==='studio')rug?.enterPanel();
  if(!was&&!panel)return;
  el.hidden=!panel;
  $('#controls').classList.toggle('reading',!!panel);
  if(panel){
    $('#controls').hidden=false;$('#unhide').hidden=true;
    roomActions?.hide();
    $('#notice').classList.remove('visible');
    uiSession.closeClick?.();
    roomExposure.changed();
  }
  for(const id of Object.keys(paneInfo))control(id)?.setAttribute('aria-expanded',String(id===panel));
  if(panel==='arrange'&&was!=='arrange')uiSession.filter='';
  updateInvite();
  if(panel){
    drawPanel(false);
    syncFraming(true);
    el.querySelector('.close-sheet')?.focus({preventScroll:true});
  }else{
    el.replaceChildren();syncFraming();backToStarter(control(was));
  }
  syncPaperBack();
}
function markCue(){
  const index=sampleDay(plan,state.minute,state.day).c.index;
  for(const b of document.querySelectorAll('#agenda [data-index]'))b.setAttribute('aria-current',String(Number(b.dataset.index)===index));
}
function drawPanel(preserve=true){
  if(!panel)return;
  const el=$('#sheet'),[heading,group,symbol]=paneInfo[panel];
  const same=preserve&&el.dataset.mode===panel;
  const active=same&&el.contains(document.activeElement)?document.activeElement:null;
  const old=active?.dataset;
  const previous=same?el.querySelector('.sheet-body')?.scrollTop||0:0;
  const listScroll=same?el.querySelector('.invites')?.scrollTop||0:0;
  const contents={
    leave:leaveContent,timeline:timelineContent,studio:()=>studio.panel(),clues:()=>stories.clues(),toys:()=>toys.panel(),vinyl:()=>records.panel(),
    arrange:arrangeContent,diary:diaryContent,more:soundContent,options:optionsContent,camera:cameraContent
  };
  el.dataset.mode=panel;
  el.innerHTML=paperTitle(heading,symbol)+(group?navMarkup(group,panel):'')+
      '<div class="sheet-body">'+contents[panel]()+'</div>';
  el.querySelector('h2').id='sheet-title';
  if(panel==='studio'&&rug?.inAlbum)rug.renderGallery();
  el.querySelector('.sheet-body').scrollTop=previous;
  if(panel==='timeline'){
    reflectRate();markCue();const active=$('#agenda [aria-current="true"]');
    if(active)$('#agenda').scrollTop=max(0,active.offsetTop-55);
  }else if(panel==='arrange'){
    $('#activity-search').value=uiSession.filter;updateActiveRow();
    el.querySelector('.invites').scrollTop=listScroll;
  }else if(panel==='camera')refreshViewButtons();
  if(old){
    const b=active.id?document.getElementById(active.id):[...el.querySelectorAll('button')].find(b=>
       b.dataset.do===old.do&&['id','section','index','value','page','view','kind'].every(k=>old[k]===b.dataset[k]));
    (b&&!b.disabled?b:el.querySelector('.close-sheet')).focus({preventScroll:true});
  }
}
function switchPaperPage(id){
  if(id===panel||id==='photos'&&$('#snapbook')?.open||id==='moveHouse'&&$('#move-house')?.open)return;
  if(id==='memories'&&tour?.active){if($('#snapbook')?.open)$('#snapbook').close();return}
  if($('#move-house')?.open)$('#move-house').close();
  if($('#snapbook')?.open)$('#snapbook').close();
  if(tour?.active)tour.close();
  if(id==='photos'||id==='memories'||id==='moveHouse')showPanel('');
  if(id==='photos')albumAct('book');
  else if(id==='memories')tour.enter();
  else if(id==='moveHouse')openMoveHouse();
  else showPanel(id);
  syncPaperBack();
}
// Shift the projection only. Never alter the saved orbit or the pose used by
// the timeline, a snapshot, the studio, the tour or a held toy.
function syncFraming(entering=false){
  const {shift,rise,scale,framing}=uiSession;
  uiSession.shift=0;uiSession.rise=0;uiSession.scale=1;
  if(!camera||!viewport)return;
  const front=$('dialog[open]')||(desk?.open&&desk.tab!=='clothes'?$('#mail-room .post-book'):null)||(panel?$('#sheet'):null);
  if(front){
    const r=front.getBoundingClientRect(),free=viewport.width-r.width;
    if(free>190&&r.width<viewport.width*.72&&r.left>free*.78){
      uiSession.shift=-(viewport.width-r.left+6)/viewport.width;
      uiSession.scale=min(2.7,max(1,viewport.width/(free-30)*.82));
    }else if(panel&&viewport.width<=640&&viewport.height>500){
      const head=max(72,$('#sheet').offsetTop);
      uiSession.rise=1-head/viewport.height;
      uiSession.scale=clamp(viewport.width/(head*.97),1.11,3.85);
    }
  }
  if(entering&&front&&!document.documentElement.hasAttribute('data-keys')&&!motionReduced){
    uiSession.framing={shift,rise,scale,since:performance.now()};
  }else if(!front||shift!==uiSession.shift||rise!==uiSession.rise||scale!==uiSession.scale){
    uiSession.framing=null;
  }else uiSession.framing=framing;
  if(ready&&!tour?.active&&desk?.tab!=='clothes')projectView();
}
function framePapers(){
  if(!uiSession.shift&&!uiSession.rise||tour?.active||studio?.viewing||stories?.active)return;
  let {shift,rise,scale,framing}=uiSession;
  if(framing){
    const t=motionReduced?1:clamp((performance.now()-framing.since)/201);
    const k=1-(1-t)**3;
    shift=mix(framing.shift,shift,k);rise=mix(framing.rise,rise,k);scale=mix(framing.scale,scale,k);
    if(t>=1)uiSession.framing=null;
  }
  const dx=-shift*camera.right*scale,dy=-rise*camera.top*scale;
  camera.left=camera.left*scale+dx;camera.right=camera.right*scale+dx;
  camera.top=camera.top*scale+dy;camera.bottom=camera.bottom*scale+dy;
}
function activeLayer(){
  return !!(panel||rug?.active||desk?.open||tour?.active||roomActions?.mapping||studio?.viewing||stories?.filming||
    $('dialog[open]')||$('#controls')?.hidden);
}
function pageBack(oneStep=false){
  if($('#move-house')?.open){if(!$('#move-close').disabled)$('#move-house').close()}
  else if($('#snapbook')?.open)albumAct('back');
  else if(unseal?.active)unseal.key({key:'Escape'});
  else if(desk?.open)desk.key({key:'Escape'});
  else if(rug?.active)rug.stop();
  else if(panel==='studio'&&rug?.inAlbum)rug.command('closeTrails');
  else if(stories?.filming)stories.command('filmExit');
  else if(studio?.viewing)studio.command('endLook');
  else if(tour?.active){if(oneStep&&tour.index>=0)tour.key({key:'Backspace',target:document.body});else tour.close()}
  else if(panel)showPanel('');
  else if(roomActions?.mapping)roomActions.dismiss();
  else if($('#controls').hidden)toggleHUD(false);
  else return false;
  return true;
}
function syncPaperBack(){
  if(homePort||!uiSession.backReady||uiSession.backQueued)return;
  uiSession.backQueued=true;
  queueMicrotask(()=>{
    uiSession.backQueued=false;
    if(uiSession.returning)return;
    try{
      if(activeLayer()&&!history.state?.pupsLayer)history.pushState({pupsLayer:true},'');
      else if(!activeLayer()&&history.state?.pupsLayer){uiSession.returning=true;history.back()}
    }catch{uiSession.backReady=false}
  });
}
function bindPaperBack(){
  if(homePort)return;
  uiSession.backReady=true;
  addEventListener('popstate',()=>{
    if(!uiSession.returning&&!history.state?.pupsLayer&&activeLayer())pageBack(true);
    uiSession.returning=false;syncPaperBack();
  });
  window.addEventListener('puphome:ready',()=>{
    const observer=new MutationObserver(syncPaperBack);
    for(const selector of ['#controls','#memories','#mail-room','#special-delivery','#study-work','#find-ball','#screen-talk','#snapbook']){
      const e=$(selector);if(e)observer.observe(e,{attributes:true,attributeFilter:['hidden','open']});
    }
    syncPaperBack();
  },{once:true});
  document.addEventListener('close',syncPaperBack,true);
}

