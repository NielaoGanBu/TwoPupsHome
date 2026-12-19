// The catalogue is queried by daily action, not by the order of this day's
// schedule. A dish can refer to a single course, or a whole meal.
const commonChoices=['morning.fetch','morning.hug','evening.dance','evening.paws','morning.book','morning.chase',
  'afternoon.bread','afternoon.juice','afternoon.plants','evening.concert','evening.flower','evening.lean','afternoon.atlas','quiet.stay'];
const actionIcon={fetch:'ball',sniff:'ball',dance:'music',concert:'music',bread:'bread',juice:'cup',flower:'flower',
  chase:'paw',hug:'heart',paws:'paw',tidy:'home',plants:'flower',book:'diary',atlas:'landscape',groom:'sun',
  nap:'moon',sleep:'moon',lean:'stars',idle:'sun',brush:'drop',wash:'drop',shower:'drop',shake:'drop',stretch:'sun',yawn:'moon',wake:'dawn'};
const activityWords={
  fetch:'玩球 抛球 花球 接球 传球 丢球',sniff:'找球 花球 玩球',dance:'跳舞 舞蹈 双人舞 唱片 音乐 编舞 领舞',
  chase:'追逐 追跑 赛跑',paws:'拍爪 击掌 拍手',hug:'亲近 拥抱 抱抱 贴贴',flower:'送花 雏菊',concert:'吉他 合奏 音乐 乐器',
  bread:'吃面包 分享',juice:'榨果汁 鲜橙 饮料',plants:'浇花 唱片机',book:'读书 看书 读绘本 沙发',atlas:'旅行 合照 看相册',
  nap:'午睡 休息',groom:'梳毛 顺毛',lean:'观星 看星星 夜空 望远镜',tidy:'整理 收拾 家务 打扫 扫地 叠毛巾',
  wash:'洗手 洗爪',brush:'刷牙 盥洗',shower:'冲凉 洗澡 淋浴 泡泡浴',shake:'擦干 吹毛 洗澡',idle:'休息 发呆 空闲 陪伴',
  sleep:'睡觉 睡眠 入睡 晚安',yawn:'晚安 上床 困了',wake:'醒来 起床',stretch:'伸展 伸懒腰 运动',
  cook:'做菜 做饭 烹饪',serve:'端菜 摆盘 上菜',bow:'饭前礼仪 坐好',eat:'吃饭 用餐',share:'分享 喂食',drink:'喝水 碰杯',clear:'收拾 碗碟',clean:'洗碗 洗盘子 洗餐具'
};
function mealFor(d){return d.sequence?menuKeys.indexOf(d.id.slice(5)):d.meal}
function categoryFor(d){
  if(mealFor(d)>=0)return 'food';
  if(['chase','fetch','sniff','paws','hug','flower','concert','dance','stretch'].includes(d.act))return 'games';
  if(['book','atlas','bread','juice','plants','groom','lean','tidy'].includes(d.act))return 'home';
  return 'rest';
}
function activityCaption(d){
  if(d.act==='lean')return scopeTitle(state.minute,state.day);
  return ({
    'morning.hug':'贴贴 · 靠近一点点','morning.fetch':'传球 · 把小球传给你','evening.dance':'跳舞 · 踩着拍子摇尾巴',
    'night.rinseJin':'给小金毛洗澡','night.rinseBai':'给小白洗澡','favorite.dance':'听唱片，跳支舞',
    'evening.concert':'吉他合奏','night.swap':'擦擦耳朵，换你啦','morning.book':'窝在沙发里读书',
    'quiet.stay':'自在相处','toy.visit':'一起来找花球'
  })[d.id]||d.title;
}
function matchesActivity(d,raw){
  const meal=mealFor(d),cat=categoryFor(d);
  const time=d.start==null?'':d.start<500?'清晨 早晨':d.start<685?'上午':d.start<835?'中午':d.start<1035?'下午 午后':'傍晚 夜里 晚上';
  const words=[d.title,activityCaption(d),activityWords[d.act],time,mealNames[meal],d.sequence?'整餐 一顿饭 做饭到洗碗':'',
    ['早饭','午饭','晚饭'][meal],({food:'三餐 吃饭',games:'玩耍',home:'居家',rest:'起居'})[cat]].join(' ');
  const chars=words.replace(/[，。·\s]/g,'');
  return raw.trim().split(/[，。·\s]+/).every(token=>{
    if(!token||chars.includes(token))return true;
    let pos=-1;
    for(const c of token){pos=chars.indexOf(c,pos+1);if(pos<0)return false}
    return true;
  });
}
function invitationRow(id){
  const d=library.get(id),meal=mealFor(d);
  const text=activityCaption(d);
  const prefix=meal>=0&&!d.sequence&&!text.includes(mealNames[meal])?mealNames[meal]+' · ':'';
  const seconds=Math.ceil(eventSteps(d).reduce((n,p)=>n+p.seconds,0)/state.playSpeed);
  return '<button type="button" class="invite-row" data-do="startEvent" data-id="'+id+'" aria-label="现在开始'+prefix+text+'">'+
    '<i>'+icon(actionIcon[d.act]||'meal')+'</i><span>'+prefix+text+(d.sequence?'<small>从做饭到洗碗 · 8 步</small>':d.act==='dance'?'<small>点一只带下一步，再点换步</small>':d.act==='lean'?'<small>白天看远景，晚上看星星</small>':'')+'</span>'+
    '<small>'+(d.loop?'直到结束':seconds+' 秒')+'</small><b>开始</b></button>';
}
function activityRows(){
  const query=uiSession.filter.trim(),all=[...library.values()];
  let parts=[],label='';
  if(query){
    const list=all.filter(d=>matchesActivity(d,query));
    const priority=d=>d.title.includes(query)||activityCaption(d).includes(query)?0:d.sequence?1:2;
    list.sort((a,b)=>priority(a)-priority(b));
    parts=[['',list.map(d=>d.id)]];
    label='找到 '+list.length+' 个活动';
  }else if(arrangeTab==='play'){
    const recent=state.recentActs.filter(id=>library.has(id)).slice(0,4);
    if(recent.length)parts.push(['最近玩过',recent]);
    parts.push(['常玩',commonChoices.filter(id=>!recent.includes(id))]);
    label='点一下开始，结束后接回日常';
  }else if(arrangeTab==='food'){
    parts=[['一起做完整顿饭',['meal.'+menuKeys[pickedMeal]]],['只做这一步',mealSteps(pickedMeal).map(c=>c.id)]];
    label='选整餐，或只做一步';
  }else{
    const scope=arrangeTab==='all'?['games','home','rest','food']:[arrangeTab];
    for(const cat of scope){
      const list=all.filter(d=>categoryFor(d)===cat);
      parts.push([({games:'玩耍和亲近',home:'在家做点事',rest:'起居和休息',food:'一起吃饭'})[cat],list.map(d=>d.id)]);
    }
    label=parts.reduce((n,p)=>n+p[1].length,0)+' 个活动 · 结束后接回日常';
  }
  const html=parts.map(([title,ids])=>(title?'<h3 class="part-title">'+title+'</h3>':'')+ids.map(invitationRow).join('')).join('');
  return {label,html:html||'<div class="empty-note">'+icon('glass')+'<b>没找到这个活动</b><p>试试「跳舞」「晚餐」或「睡觉」。</p>'+
    button('clearSearch','清空搜索',null,'查看全部活动')+'</div>'};
}
function updateActiveRow(){
  if(panel!=='arrange')return;
  const live=manual&&manual.id!=='resume'&&manual.t<manual.playEnd;
  for(const row of document.querySelectorAll('#sheet .invite-row')){
    const active=live&&manual.id===row.dataset.id;
    row.classList.toggle('running',!!active);
    if(active){row.setAttribute('aria-current','true');row.querySelector('b').textContent=manual.def.loop?'进行中':'再一轮'}
    else {row.removeAttribute('aria-current');row.querySelector('b').textContent='开始'}
  }
  const bar=$('#active-now');
  if(bar){
    bar.hidden=!live;
    if(live){
      bar.querySelector('strong').textContent=(state.paused?'已暂停 · ':'正在玩 · ')+manual.title;
      bar.querySelector('button span').textContent=manual.destination?'回家':manual?.live?.after?'回到刚才':'回日常';
    }
  }
}
function searchActivities(value){
  uiSession.filter=value;
  const results=activityRows(),section=$('#sheet .invites');
  section.innerHTML=results.html;section.scrollTop=0;
  $('#match-label').textContent=results.label;
  $('#search-clear').hidden=!value;
  $('.menu-tabs').hidden=!!value||arrangeTab!=='food';
  for(const t of document.querySelectorAll('.arrange-tabs button'))t.setAttribute('aria-pressed',String(!value&&t.dataset.section===arrangeTab));
  updateActiveRow();
}
function arrangeContent(){
  const tabs=[['play','常用'],['games','玩耍'],['home','居家'],['rest','起居'],['food','三餐'],['all','全部']];
  const results=activityRows();
  return '<div class="search-line">'+icon('glass')+'<input type="search" id="activity-search" autocomplete="off" maxlength="40" placeholder="搜 '+library.size+' 个活动，如洗澡、读书" aria-label="搜索全部活动">'+
    button('clearSearch','清除关键词','close','','id="search-clear" '+(uiSession.filter?'':'hidden'))+'</div>'+
    '<div class="arrange-tabs">'+tabs.map(([id,label])=>button('arrangeTab',label,null,label,'data-section="'+id+'" aria-pressed="'+(!uiSession.filter&&arrangeTab===id)+'"')).join('')+'</div>'+
    '<div class="menu-tabs" '+(arrangeTab==='food'&&!uiSession.filter?'':'hidden')+'>'+mealNames.map((name,n)=>button('chooseMeal',name,null,name,
       'data-index="'+n+'" aria-pressed="'+(pickedMeal===n)+'"')).join('')+'</div>'+
    '<div id="active-now" hidden><strong></strong>'+button('finishNow','结束当前活动','back','回日常')+'</div>'+
    '<div id="match-label" role="status">'+results.label+'</div><div class="invites">'+(arrangeTab==='play'&&!uiSession.filter?rug?.dance.log()||'':'')+results.html+'</div>';
}
function rememberActivity(id){
  if(library.has(id))state.recentActs=[id,...state.recentActs.filter(k=>k!==id)].slice(0,6);
}
function timelineContent(){
  const day=state.day;
  const warning=manual?'跳转会结束当前活动。':'想临时玩一次？到「陪玩」里选。';
  return '<p class="hint">'+warning+'</p><div id="seekbar">'+button('prevDay','前一天','left','前一天',day===1?'disabled':'')+
    '<b id="currentDay">第 '+day+' 天</b>'+button('nextDay','后一天','right','后一天',day>=99999?'disabled':'')+'</div>'+
    '<label for="scrub">拖动跳到 <strong id="seekLabel">'+clockText(state.minute)+'</strong></label>'+
    '<input aria-label="跳到指定分钟" id="scrub" type="range" min="0" max="1439" step="1" value="'+floor(state.minute)+'">'+
    '<div id="hours"><span>零点</span><span>早晨</span><span>中午</span><span>傍晚</span><span>午夜</span></div>'+
    '<div id="rate-options"></div><h3 class="part-title">今天的日程 · 点一下看这段活动</h3><div id="agenda">'+
    plan.map(c=>'<button type="button" data-do="jump" data-index="'+c.index+'"><time>'+clockText(c.start)+'</time><span>'+c.title+
      (state.trails?.mat&&c.id==='morning.free'?' · 看故事毯':state.trails?.book&&c.id==='afternoon.free'?' · 翻故事册':
       state.trails?.play&&c.id==='evening.concert'?' · 你的小曲':state.trails?.moves.length&&c.id==='evening.dance'?' · 编过的舞':'')+'</span>'+icon('right')+'</button>').join('')+'</div>';
}
function reflectRate(){
  const box=$('#rate-options');if(!box)return;
  const rate=manual?state.playSpeed:state.speed;
  box.innerHTML='<div class="rate-pick">'+(manual?inviteSpeeds:speeds).map(n=>button('pickRate',n+' 倍',null,n+'×','data-value="'+n+'" aria-pressed="'+(rate===n)+'"')).join('')+
    '</div><p class="hint">'+(manual?'只改变这次陪玩的速度。':'一天约 '+48/rate+' 分钟。'+(rate>2?'超过 2 倍不计观看奖励。':''))+'</p>';
}
function cameraContent(){
  const options=[['home','全屋','residence'],['pair','两只','arrange'],['bai','小白','bai'],['jin','小金毛','jin']];
  return '<div class="choose-view">'+options.map(([mode,label,art])=>'<button type="button" data-do="chooseView" data-view="'+mode+'">'+homeArt(art)+'<span>'+label+'</span></button>').join('')+'</div>'+
    '<h3 class="part-title">距离和角度</h3><div class="camera-grid">'+[['closer','放大','zoomIn'],['further','缩小','zoomOut'],['ccw','向左转','left'],['cw','向右转','right'],['lower','平视一点','down'],['higher','俯视一点','up']].map(([a,t,i])=>button('lensAdjust',t,i,t,'data-value="'+a+'"')).join('')+'</div>'+
    '<div class="setting-row">'+button('reset','复位镜头 (R)','reset','复位镜头')+button('close','保留当前镜头',null,'看这一幕','class="main-action"')+'</div>'+
    '<p>拖空地移动，滚轮或双指缩放。右键拖动旋转。双击小狗跟随，双击家具近看。</p>';
}
function diaryContent(){
  control('diary').classList.remove('fresh');
  const n=Object.keys(state.album).length,quick={flower:'evening.flower',tidy:'morning.tidy',plants:'afternoon.plants',fetch:'morning.fetch',chase:'morning.chase',hug:'morning.hug',eat:'lunch.eat',share:'lunch.share',clean:'lunch.clean',book:'morning.book',dance:'evening.dance',shower:'night.rinseJin',sleep:'night.sleep'};
  return '<div class="diary-stat"><strong>'+n+' / '+stamps.length+' 枚印章</strong><span>摸摸 '+state.pets+' 次</span></div><p>第一次见到就盖章。点空白印章去试试。</p><div id="album">'+
    stamps.map(([id,label,symbol])=>{
      const m=state.album[id];
      const tag=m?'div':'button';
      return '<'+tag+' class="memory '+(m?'seen':'')+'" '+(m?'':'type="button" data-do="'+(quick[id]?'startEvent':id)+'" data-id="'+(quick[id]||'')+'"')+'>'+
      icon(symbol)+'<b>'+label+'</b><small>'+(m?'第 '+m.day+' 天 · '+clockText(m.minute):id==='pet'?'去摸摸':id==='photo'?'拍一张':'去陪玩')+'</small></'+tag+'>';
    }).join('')+'</div>';
}
function soundContent(){
  return '<h3 class="part-title">小屋里的声音</h3><div class="switch-row"><b>生活音效</b>'+
   button('fx','生活音效开关',null,state.fx?'已开启':'已关闭','aria-pressed="'+state.fx+'"')+
   '</div><div class="sound-row">'+icon('sound')+'<input id="volume" aria-label="生活音量" type="range" min="0" max="100" value="'+Math.round(state.fxVolume*100)+'"><output id="volumeOut">'+Math.round(state.fxVolume*100)+'%</output></div>'+
   '<div class="switch-row"><b>短提示音</b>'+button('sound','提示音开关',null,state.sound?'已开启':'已关闭','aria-pressed="'+state.sound+'"')+'</div>'+
   '<h3 class="part-title">音乐</h3><div class="switch-row"><b>音乐盒</b>'+button('melody','音乐盒 (M)',null,musicEnabled?'已开启':'已关闭','aria-pressed="'+musicEnabled+'"')+'</div>'+
   '<div class="setting-row">'+button('vinyl','打开唱片机','music',records.playing?'换唱片或停止':'选唱片和音量')+'</div>'+
   '<p>唱片和音乐盒轮流播放。放唱片时，两只会跟着跳舞。</p>';
}
function leaveContent(){
  return '<div class="leave-art">'+homeArt('arrange')+'</div><div class="leave-choice">'+
    button('toDesktop','回到桌面，继续陪伴','home','回到桌面','class="main-action"')+
    '<p>收起小屋，挂件继续陪你。手动暂停会保留。</p>'+
    button('quitYes','保存并彻底退出','doorOut','保存并退出')+
    '<p>关闭游戏和挂件，时间停住。下次从日常继续。</p></div>';
}
function optionsContent(){
  return '<div class="switch-row"><b>减少动态效果</b>'+button('gentle','减少动态效果',null,motionReduced?'已开启':'已关闭','aria-pressed="'+motionReduced+'" '+(reduceMedia?.matches?'disabled':''))+'</div>'+
   '<p>'+(reduceMedia?.matches?'正在跟随设备的减少动态设置。':'缩短转场，开包直接看结果。')+'</p>'+
   '<div class="setting-row">'+button('save','立即保存','save','立即保存')+button('hide','静观','quiet','静观')+'</div>'+
   (homePort?'<h3 class="part-title">桌面陪伴</h3><p>关窗口会回到桌面，作息继续。彻底退出后时间停住。</p><div class="setting-row">'+button('toDesktop','收起窗口','home','回桌面')+button('quitHome','保存并彻底退出','doorOut','彻底退出')+'</div><div id="quit-check" hidden><p>先保存进度，结束这次陪玩并关闭挂件。</p><div class="setting-row">'+button('stayHome','不退出',null,'留下')+button('quitYes','保存并彻底退出',null,'保存并退出','class="main-action"')+'</div></div>':
   '<p>进度自动保存在本机浏览器。关闭此页即可退出。换电脑前请用「存档搬家」导出。</p>')+
   '<h3 class="part-title">在屋里玩</h3><dl class="howto"><dt>点一下</dt><dd>摸狗狗、开柜门，或点「找物件」。</dd><dt>拖花球</dt><dd>停住放下，甩出去让两只追。</dd><dt>双击</dt><dd>跟随小狗，或近看家具。</dd></dl>'+
   '<h3 class="part-title">常用按键</h3><dl class="howto"><dt>空格 / Esc</dt><dd>暂停或继续 / 返回</dd><dt>1 到 4 / R</dt><dd>全屋、两只、小白、小金毛 / 复位</dd><dt>G / I / B</dt><dd>陪玩 / 找物件 / 传球</dd><dt>C / W / L</dt><dd>开包 / 换装 / 家居</dd><dt>V / X</dt><dd>工作室 / 出游动作</dd><dt>P / A / E / J</dt><dd>拍照 / 相册 / 回忆 / 日记</dd><dt>T / N / H / M</dt><dd>跳时间 / 下一段 / 静观 / 音乐盒</dd></dl>';
}
function paperCommand(id,btn){
  const v=btn?.dataset;
  switch(id){
    case 'switchPage':switchPaperPage(v.page);break;
    case 'clearSearch':
      if(!uiSession.filter||btn.id!=='search-clear')arrangeTab='all';
      $('#activity-search').value='';searchActivities('');$('#activity-search').focus();break;
    case 'finishNow':showPanel('');endEvent();break;
    case 'pickRate':
      if(manual)state.playSpeed=+v.value;else state.speed=+v.value;
      updatePlay();save();$('#rate-options [aria-pressed=true]')?.focus({preventScroll:true});break;
    case 'camera':case 'options':case 'leave':showPanel(id);break;
    case 'chooseView':setView(v.view,true);showPanel('');break;
    case 'lensAdjust':
      if(v.value==='closer'||v.value==='further')zoom(v.value==='closer'?1.2:1/1.2);
      else{
        view.locked=false;resetPoseBridge();
        if(v.value==='ccw'||v.value==='cw')view.yaw=wrap(view.yaw+PI+(v.value==='cw'?.36:-.36),TAU)-PI;
        else view.pitch=clamp(view.pitch+(v.value==='higher'?.168:-.168),.188,1.348);
      }
      break;
    case 'gentle':
      state.gentle=!state.gentle;syncGentle();save();drawPanel();break;
    case 'toDesktop':if(homePort){showPanel('');postHome('retreat')}break;
    case 'quitHome':
      $('#quit-check').hidden=false;control('stayHome').focus();break;
    case 'stayHome':$('#quit-check').hidden=true;control('quitHome').focus();break;
    case 'quitYes':if(homePort&&['options','leave'].includes(panel))postHome('quit');break;
    default:return false;
  }
  return true;
}

