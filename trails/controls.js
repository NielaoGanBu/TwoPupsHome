// Home invitation, archive and the two small tool trays. Direct drawing lives
// in the room. The strip never advances a calendar or settles a work itself.
function stitchPicture(){
  return '<svg class="mini-quilt" viewBox="0 0 74 60" aria-hidden="true" stroke="#693f33" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4">'+
   '<g transform="rotate(-9 36 33)"><path fill="#88bca7" d="M8 10h58v39q-5 6-14 2L7 51Z"/><path fill="#ffedbc" d="M13 15h48v31H13Z"/>'+
   '<path fill="none" stroke="#b65c3d" stroke-dasharray="2 5" d="M17 37q10-18 18-8t18-8"/><path fill="#e96f50" d="m38 30 19 1-5 8H42Z"/>'+
   '<path fill="#fff9e9" d="m41 29 6-12 7 12Z"/><path fill="#f9b85e" d="M59 10q6-12 12 0v35q-5-8-12 0Z"/>'+
   '<circle cx="65" cy="45" r="6" fill="#ede0b6"/><circle cx="65" cy="45" r="2" fill="#a86b47" stroke="none"/></g>'+
   '<g fill="#fffdfa"><ellipse rx="9" ry="16" cx="18" cy="20"/><ellipse rx="16" ry="8" cx="18" cy="20"/><circle r="6" cx="18" cy="20" fill="#f3a82f"/></g></svg>';
}
function makeStitchControls(db){
  const home=$('#pup-home'),root=document.createElement('section'),note=document.createElement('aside');
  root.id='trail-play';root.hidden=true;
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','一起做故事毯');
  note.id='trail-note';note.hidden=true;note.className='paper';
  note.innerHTML='<button type="button" data-do="nextTrail">'+stitchPicture()+'<span></span></button>'+
    button('quietTrail','先不了，收起邀请，可在工作室重新开启','close');
  $('#controls').append(note);
  root.innerHTML='<div id="trail-bed" role="img" aria-label="故事毯，按住拖动绘制路线，点按也能留下记号"></div>'+
    '<div class="thread-return paper">'+button('putAside','保留草稿，回到日常','back','先收好')+'</div>'+
    '<div class="thread-corner paper">'+button('trailPause','暂停操作','pause','暂停')+button('trailSnap','拍照，放进相册','camera','拍照')+'</div>'+
    '<output class="thread-hint paper" aria-live="polite"></output>'+
    '<div class="thread-tray paper"></div>';
  home.append(root);
  const bed=$('#trail-bed'),tray=root.querySelector('.thread-tray'),hint=root.querySelector('output');
  let label='',mode='',hintKey='',bounds='',pause=null;
  function visible(active){
    home.classList.toggle('threading',active);root.hidden=!active;
    $('#controls').inert=active;
    if(active){pause=null;mode=hintKey=bounds='';control('putAside').focus({preventScroll:true})}
    else{tray.replaceChildren();if(!inBackground&&uiSession.keys)control('studio').focus({preventScroll:true})}
    syncPaperBack();
  }
  function invite(text,allow){
    if(note.hidden===allow)note.hidden=!allow;
    if(!allow||text===label)return;
    label=text;note.querySelector('span').textContent=text;
  }
  function matchBed(box,enabled){
    const {x,y,w,h}=box;
    const key=[x,y,w,h].map(v=>v.toFixed(2)).join('/');
    if(key!==bounds){
      bounds=key;Object.assign(bed.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    }
    if(bed.hidden===enabled)bed.hidden=!enabled;
  }
  function header(text,minor=''){
    const key=text+'/'+minor;
    if(key!==hintKey){
      hintKey=key;hint.innerHTML='<b>'+text+'</b>'+(minor?'<small>'+minor+'</small>':'');
    }
  }
  const partner=(key,name,detail)=>'<button type="button" class="partner '+key+'" data-do="'+key+'">'+homeArt(key==='trailGrow'?'bai':'jin')+
    '<span>'+name+'<small>'+detail+'</small></span></button>';
  const chip=(id,name,symbol,txt=name,attr='')=>button(id,name,symbol,txt,attr);
  function colorSet(n){
    return '<div class="thread-colors" role="group" aria-label="线与花的颜色">'+
      stitchBook.colors.map((color,i)=>chip('trailColor',stitchBook.names[i],null,'<i>'+icon('check')+'</i>',
        'style="--thread:'+color+'" data-value="'+i+'" aria-pressed="'+(n===i)+'"')).join('')+'</div>';
  }
  function tools(s,ready){
    const {d,route,finished,replace,confirm}=s;
    const which=!ready?'walking':replace?'replace':confirm?'confirm':s.music?'music':finished?'finish':d.kind;
    const key=[which,!!route,replace?.id,confirm,!!d.print,!!d.figure].join('/');
    if(pause!==state.paused){
      pause=state.paused;
      const b=control('trailPause');
      b.innerHTML=icon(pause?'play':'pause')+'<span>'+(pause?'继续':'暂停')+'</span>';
      b.setAttribute('aria-label',pause?'继续操作':'暂停操作');b.title=pause?'继续操作':'暂停操作';
      b.setAttribute('aria-pressed',String(pause));
    }
    if(mode!==key){
      mode=key;
      const prev=tray.contains(document.activeElement)?document.activeElement.dataset.do:null;
      tray.dataset.phase=which;root.dataset.phase=which;
      let html='';
      const redo=chip('changeThread','回到画线，保留路线','back','改路线');
      const swatches=colorSet(d.kind==='draw'?d.color:d.petal);
      if(which==='music'){
        html='<div class="tap-song" aria-label="你敲的音符"></div><div class="song-actions">'+
          chip('trySong','清掉这次录的音符','restore','重敲')+
          chip('otherVoice','换另一只带头','repeat','换领奏')+
          chip('finishSong','记下来，合奏时弹给我听','music','记住这段','class="thread-main"')+'</div>';
      }else if(which==='draw'){
        html='<div class="thread-pencils">'+swatches+
          '<div class="thread-actions">'+chip('helpThread','请两只画个开头，重复点可换样','paw',route?'换个样':'帮我起笔')+
          chip('undoThread','撤销上一笔','restore','撤销')+chip('clearThread','清空路线，重新画','reset','重画')+'</div></div>'+
          '<div class="thread-duo">'+partner('trailGrow','和小白','沿路种花')+partner('trailSail','和小金毛','放纸船')+'</div>';
      }else if(which==='garden'){
        html=redo+swatches+chip('nextFlower','浇下一颗芽','drop','浇下一颗','class="thread-main"');
      }else if(which==='boat'){
        html=redo+chip('sendWind','按住吹风，松手留下星星。键盘按一下送一阵风','leaf','按住吹风','class="thread-main"')+
          '<div class="breeze-meter" aria-label="纸船航程" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i>'+
          s.markers.map(at=>'<b style="left:'+at*100+'%">'+icon('spark')+'</b>').join('')+'</div>';
      }else if(which==='finish'){
        html=chip('changeThread','回到画线，可更换伙伴','restore','再改改')+
          chip('readTrail','夹进绘本，一起去读','story','夹进绘本')+
          chip('layTrail','把这张故事毯铺回客厅','home','铺回客厅','class="thread-main"');
      }else if(which==='replace'){
        html='<canvas class="replace-picture" width="960" height="540" role="img" aria-label="将被替换的故事毯"></canvas>'+
          chip('cancelReplace','不替换，留着草稿','back','返回')+chip('pickEarlier','换一张','left','上一张')+
          chip('pickLater','换一张','right','下一张')+
          chip('acceptReplace','确认替换选中的旧页','check','替换这张','class="thread-caution"');
      }else if(which==='confirm'){
        html=chip('keepMarks','返回，保留花和星星','back','先不改')+chip('editMarks','保留路线，重新选玩法','restore','保留线，重新玩','class="thread-caution"');
      }
      tray.hidden=!html;tray.innerHTML=html;
      if(replace){
        const thumb=trailPaper(replace,true);
        tray.querySelector('canvas').getContext('2d').drawImage(thumb.canvas,0,0);
        thumb.tex.dispose();
      }
      if(prev&&uiSession.keys)(tray.querySelector('[data-do="'+prev+'"]')||tray.querySelector('button')||control('putAside')).focus({preventScroll:true});
    }
    if(state.paused)header('歇一会儿','路线还在，点继续就能接上');
    else if(!ready)header('在客厅铺一块小毯子');
    else if(s.music){
      const m=s.music,a=m.active,index=m.notes.length,who=pawsSong.names[m.lead];
      const name=pawsSong.names[a?.who]||who;
      header(m.queue.length&&a?.who!==2?name+(m.mode==='ask'?'先敲了一句':'在接你的拍子'):
        index>=8?'小曲编好了':index>=3?'停一下，听两只接上':d.kind==='garden'?'点花朵，接一段自己的节拍':'点花灯，接一段自己的节拍',
        '点 3 到 8 下，或按 1–5 · '+who+'领奏');
      const score=tray.querySelector('.tap-song'),id=m.notes.map(x=>x.join('-')).join('/');
      if(score.dataset.id!==id){
        score.dataset.id=id;
        score.innerHTML=Array.from({length:8},(_,j)=>{
          const note=m.notes[j];return note?'<i style="background:'+stitchBook.colors[note[0]]+';margin-left:'+min(10,note[1])+'px">'+(note[0]+1)+'</i>':'<i></i>';
        }).join('');
        score.setAttribute('aria-label','你敲的音符 '+m.notes.map(a=>a[0]+1).join(' '));
        control('finishSong').disabled=index<3;
      }
      if(uiSession.keys&&document.activeElement===document.body)control('trySong').focus({preventScroll:true});
    }
    else if(replace)header('故事册已满 · 替换第 '+replace.id+' 张？','第 '+replace.day+' 天的「'+stitchBook.name(replace)+'」会被换下');
    else if(confirm)header('重新选一次玩法？','会留下路线，清掉这一回的花和星星');
    else if(finished){
      const stars=d.knots.filter(n=>n.star).length;
      const text=d.kind==='garden'?'小白种了 '+d.knots.length+' 朵花，小金毛引来蝴蝶':
        stars?'捞到 '+stars+' 盏灯，小白缝了星星':'纸船到岸了，小白留下了爪印';
      header(text,'放到家里，下次还能请另一只接力');
    }else if(which==='draw'){
      const carried=d.echo?'两只把上一条路倒过来走了':'';
      const from=[d.print&&workName(d.print),d.figure&&workName(d.figure)].filter(Boolean).join(' · ');
      header(route?'挑一只，陪你走这条路':'在毯子上画一条路',
        from?'带着「'+from+'」一起玩':route?route.helped?'两只补了头尾，还能接着画':carried||'可以接着画，也可以直接选小狗':'按住拖一笔，或轻点毯子让它们补完');
    }else if(which==='garden'){
      header('点黄芽，或划过它们浇水','还剩 '+(route.stops.length-d.knots.length)+' 颗 · 可随时换花色');
    }else if(which==='boat'){
      header('按住送风，靠近花灯就松手','松手捞到灯会留下星星，也能一直吹到岸边');
      const meter=tray.querySelector('.breeze-meter'),percentage=Math.round(d.distance/10);
      if(meter&&meter.getAttribute('aria-valuenow')!==String(percentage)){
        meter.setAttribute('aria-valuenow',String(percentage));meter.querySelector('i').style.transform='scaleX('+(d.distance/1000)+')';
        for(const [i,b] of [...meter.querySelectorAll('b')].entries()){
          b.classList.toggle('lit',d.knots.some(k=>k.star&&k.u===Math.round(s.markers[i]*1000)));
          b.classList.toggle('touching',abs(d.distance/1000-s.markers[i])<.084);
        }
      }
    }
    if(tray.inert!==state.paused)tray.inert=state.paused;
    if(tray.getAttribute('aria-disabled')!==String(state.paused))tray.setAttribute('aria-disabled',String(state.paused));
  }
  function paintChips(d){
    for(const b of tray.querySelectorAll('[data-do=trailColor]'))b.setAttribute('aria-pressed',String(+b.dataset.value===(d.kind==='draw'?d.color:d.petal)));
  }
  function studioIntro(message,discard){
    return '<div class="stitch-entry"><button type="button" data-do="beginTrail">'+stitchPicture()+
      '<span><b>'+message+'</b><small>画路线，和两只种花或放纸船</small></span>'+icon('right')+'</button>'+
      '<div>'+(db.pages.length?chip('openTrails','翻故事册','story','故事册 '+db.pages.length):'')+
      (db.pages.length?chip('makeTunes','给故事毯编曲','music',db.take?'接着编':'敲一曲'):'')+
      chip('toggleTrails','显示或收起客厅里的邀请',null,db.quiet?'显示客厅邀请':'收起客厅邀请','aria-pressed="'+!db.quiet+'"')+
      '</div>'+(db.draft?'<div class="draft-options">'+(discard?
        '<small>仅清空未完成的手作？</small>'+chip('keepTrace','保留未完成草稿',null,'保留')+chip('wipeTrace','确认清空手作草稿',null,'清空') :
        '<small>进度已留在草稿里</small>'+chip('discardTrace','清空故事毯草稿',null,'清空草稿'))+'</div>':'')+'</div>';
  }
  function gallery(i){
    const p=db.pages[i];
    if(!p)return '';
    const info=db.mat===p.id?'铺在客厅':'',read=db.book===p.id?'在绘本里':'';
    return '<section class="trail-leaf"><div class="leaf-nav">'+chip('closeTrails','回工作室','back','工作室')+
      '<b>故事册　'+(i+1)+' / '+db.pages.length+'</b>'+chip('earlierTrail','上一张','left','')+chip('laterTrail','下一张','right','')+'</div>'+
      '<canvas id="trail-print" width="960" height="540" role="img" aria-label="手绘作品 '+stitchBook.name(p)+'"></canvas>'+
      '<h3>'+stitchBook.name(p)+'</h3><p>第 '+p.day+' 天 · 和'+(p.kind==='garden'?'小白种花':'小金毛放船')+
      (p.from?' · 接着第 '+p.from+' 张':'')+'<br>'+[info,read].filter(Boolean).join('，')+'</p>'+
      '<div class="leaf-actions">'+chip('moveTrail','在客厅展示或收起','home',info?'收起地毯':'铺到客厅','data-spot="mat"')+
      chip('moveTrail','把作品夹到绘本或取出','story',read?'取出书页':'夹进绘本','data-spot="book"')+
      chip('remixTrail','沿这条路线接力','paw','接着画')+chip('cleanTrail','画一条新路线','crayon','另画一张')+
      chip('pageTune','敲响这张故事毯','music',p.song?'重新编曲':'敲一曲')+
      (p.song?chip('recallTune','合奏时使用这支曲子','play',db.play===p.id?'收起小曲':'换这支曲'):'')+
      (p.song&&db.play===p.id?chip('stepTrail','跟你编的小曲跳舞，点一只领舞','paw','跳这支舞','class="thread-main"'):'')+
      (db.draft?chip('beginTrail','回到上次未完成的手作','restore','接着做草稿','class="thread-main"'):'')+'</div>'+
      (p.song?'<p class="stitch-listen">'+pawsSong.names[p.song.lead]+'领奏 · '+p.song.notes.map(n=>n[0]+1).join(' ')+(db.play===p.id?' · 正在练':'')+'</p>':'')+
      '<p class="hint">第 '+p.id+' 张。点铺出的毯子能敲一支曲。共读时会翻到夹进绘本的那张。点「接着画」可以换另一只接力。</p></section>';
  }
  return {root,bed,tray,tools,visible,invite,matchBed,paintChips,studioIntro,gallery};
}
