// Everything in the binder is driven by the same collection as the world.
const itemMarks={
  sprout:'<path d="M12 21V10M12 13Q1 15 3 5q9 1 9 8Zm0-3Q11 1 21 2q0 9-9 8Z"/>',
  ribbon:'<path d="M10 10Q0 0 2 12t8 2l-4 7m8-11q10-10 8 2t-8 2l4 7"/><circle cx="12" cy="12" r="3"/>',
  bow:'<path d="m9 10-7-4v12l7-4m6-4 7-4v12l-7-4"/><rect x="9" y="9" width="6" height="6" rx="2"/>',
  baker:'<path d="M6 14a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v6H6Zm3-3 1 4m5-4-1 4M6 17h12"/>',
  beret:'<path d="M3 16Q-1 8 11 5c12-2 15 9 7 11H3Zm8-11-2-3M4 16q7 6 14 2v-2"/>',
  apron:'<path d="M8 7a4 4 0 0 1 8 0m-9 0h10q0 6 3 7l1 7H3l1-7q3-1 3-7Zm2 7h6v4H9Z"/>',
  overalls:'<path d="M7 3v6h10V3M5 4v6L3 21h7l2-4 2 4h7l-2-11V4M9 13h6"/>',
  sailor:'<path d="M3 7l6-4 3 5 3-5 6 4-2 4h-2v10H7V11H5Zm4-1 5 8 5-8M7 17h10"/>',
  comet:'<path d="M9 4 5 10 2 19q9 4 20 0l-4-9-3-6q-3 2-6 0Zm-2 4 5 4 5-4m-5 4v5m-2-2h4"/>',
  stripe:'<path d="M3 7l6-4q3 7 6 0l6 4-2 4h-2v10H7V11H5Zm4 5h10M7 16h10"/>',
  tulips:'<path d="m6 14 2 7h8l2-7Zm6 0V9m-4-7 4 3 4-3v3a4 4 0 0 1-8 0Zm4 12Q4 14 4 8q6 0 8 6Zm0 0q6 0 8-6-7 0-8 6Z"/>',
  wind:'<path d="M12 11V2l-5 3 5 6h9l-3-5-6 5v9l5-3-5-6H3l3 5Zm0 0L9 22h6Z"/>',
  phone:'<path d="M2 10V7C2 1 22 1 22 7v3h-5L16 7H8l-1 3Zm5 2h10l4 6v3H3v-3Z"/><circle cx="12" cy="16" r="2.4"/>',
  bath:'<path d="M3 10h18q-1 6-9 6t-9-6Zm9 6v5m-6 0h12M9 8Q5 0 3 6m12 2q4-8 6-2m-9 2V2"/>',
  lawn:'<path d="M2 19h20M5 19q0-9-3-11 5 0 8 6Q8 4 13 2q3 4 1 11 5-6 8-5-3 5-3 11"/>',
  arcade:'<path d="M4 9h16l2 10H2Zm4 4h4m-2-2v4m8-2h.2m-2 2h.2M8 9V6"/><circle cx="8" cy="4" r="2"/>',
  loft:'<path d="M2 12 12 2l10 10M5 10v11h14V10M6 19h4v-3h4v-3h4"/><circle cx="12" cy="8" r="1"/>',
  planet:'<circle cx="12" cy="12" r="7"/><ellipse transform="rotate(-27 12 12)" cx="12" cy="12" rx="11" ry="3"/><path d="M18 3h4m-2-2v4"/>'
};
function cardArt(item){
  const {shape,slot,color}=item;
  const art=itemMarks[shape]||icons[shape]||(slot==='body'?itemMarks.stripe:icons.paw);
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art+'</svg>';
}
function postPups(){
  return '<svg class="post-pups" viewBox="0 0 184 116" aria-hidden="true" stroke="#57372f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+
    '<g transform="translate(87 8) rotate(9 42 52)"><path fill="#f3c07c" d="M12 79q-13-25 3-50Q32 3 60 14c22 8 31 45 19 61l-2 21H16Z"/>'+
    '<path fill="#edb56e" d="M13 29C-6 37-3 72 7 69Q18 69 23 41m46-16q18 11 16 33T65 47"/><path fill="none" stroke="#bd5843" stroke-width="5" d="M13 73q30 10 64-1"/>'+
    '<path fill="#ee9877" stroke="none" d="M20 51q8-7 14 0-7 7-14 0m33 0q7-7 14 0-7 7-14 0"/>'+
    '<path d="M32 42h1m19 0h1m-12 2h3m-7 5q4 4 6-1 2 5 7 0" fill="none"/></g>'+
    '<g transform="translate(17 23) rotate(-8 42 51)"><path fill="#fffbef" d="M12 64Q0 44 11 30C-1 15 14 2 26 12Q45 1 61 12C74 1 91 15 77 31q9 20-3 34l3 29H11Z"/>'+
    '<path d="M30 39h1m23 0h1m-14 3h3m-10 5q6 4 8-2 4 7 10 1M3 29l7 4m66-3 6-6" fill="none"/>'+
    '<path d="M17 48q7-6 13 0-7 7-13 0m40 0q7-6 13 0-7 7-13 0" fill="#ffc4b1" stroke="none"/></g>'+
    '<g transform="rotate(-8 90 90)"><rect x="58" y="72" width="65" height="39" rx="5" fill="#fff2d3"/><path d="m60 76 28 19 32-19" fill="none"/>'+
    '<path fill="#cf5c47" stroke="none" d="M89 102Q73 85 89 90q15-8 0 12"/></g>'+
    '<ellipse cx="56" cy="88" rx="9" ry="7" fill="#fffbed"/><ellipse cx="124" cy="84" rx="9" ry="7" fill="#f2b96a"/></svg>';
}
function postage(side,small=false){
  const s=prizeSets[side];
  return '<div class="packet'+(small?' thumb':'')+'" style="--stamp:'+s.ink+';--tint:'+s.base+'"><i>'+icon(s.mark)+'</i>'+
    (small?'':'<small>两只的家　 /　0'+(side+1)+'</small><b>'+s.name+'</b>'+postPups()+
    '<span class="post-seam">'+Array.from({length:side+1},()=>'<em>✦</em>').join(' ')+'</span>')+'</div>';
}
function createBinder(){
  const shell=$('#pup-home'),modal=document.createElement('section'),db=parcels.db,api=window.PupHome.v1;
  modal.id='mail-room';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-label','小屋收藏册');shell.append(modal);
  let tab='',side=0,sub='',selected=null,lastGoal=null,sourceFocus=null,filter='all',scroll=0,ack=0;
  const tabs=[['packs','开包','mail'],['cards','图鉴','stack'],['clothes','换装','hanger'],['rooms','家居','home'],['journal','奖励','paw']];
  const titles={packs:'我的卡包',cards:'收藏图鉴',clothes:'换装',rooms:'家居与扩建',journal:'陪伴奖励'};
  const pageOffsets={};
  let originCard='',houseFocus='';
  const owned=o=>api.inventory.count(o.id)>0;
  function open(to='packs'){
    if(!ready||tour.active||stories.active||roomActions.holding||studio.viewing||$('dialog[open]'))return;
    if(tab&&!sub)pageOffsets[tab]=modal.querySelector('.book-pages')?.scrollTop||0;
    if(!tab){
      sourceFocus=document.activeElement;
      if(!sourceFocus.closest('#controls button')||sourceFocus.closest('#sheet,#find-ball'))sourceFocus=control(({cards:'mail',clothes:'wardrobe',rooms:'residence'})[to]||'mail');
      roomActions.hide();showPanel('');
      for(const k of Object.keys(pageOffsets))delete pageOffsets[k];
      shell.classList.add('open-binder');modal.hidden=false;
      $('#notice').classList.remove('visible');
    }
    if(tab==='clothes'&&to!=='clothes')closet.stop(true);
    if(tab!=='clothes'&&to==='clothes')closet.open();
    if(to==='packs'&&!db.packs[side])side=max(0,db.packs.findLastIndex(v=>v>0));
    tab=to;sub='';selected=null;scroll=pageOffsets[tab]||0;originCard='';
    render();
    if(parcels.db.pending)unseal?.restore();
  }
  function close(){
    if(!tab)return;
    closet.stop();
    tab='';sub='';selected=null;
    modal.hidden=true;modal.replaceChildren();shell.classList.remove('open-binder','changing');
    if(sourceFocus?.isConnected&&sourceFocus.getClientRects().length)sourceFocus.focus?.({preventScroll:true});
    else control('mail').focus({preventScroll:true});
    roomExposure.changed();parcels.clearResult();
  }
  function tryItem(item){
    open('clothes');closet.tryOn(item.id);render();modal.querySelector('.garments [aria-pressed=true]')?.focus({preventScroll:true});
  }
  function eventInfo(){
    const s=parcels.status(),marks=[1,2,3].map(n=>'<i class="'+(db.marks>=n?'inked':'')+'">'+icon('paw')+'</i>').join('');
    return '<section class="stamp-row"><div>'+marks+'</div><span><b>邮戳 '+db.marks+' / 3</b><small>'+
      (s?s.name+' · 已看 '+Math.floor(100*s.seen)+'%':'集齐三枚，寄来一份日常包')+'</small></span>'+
      (tab==='journal'?'':button('mailTab','领奖规则','right','规则','data-tab="journal"'))+'</section>';
  }
  function packs(){
    const r=prizeSets[side],q=db.packs[side];
    let a='<div class="pack-page"><div class="mail-stage">'+(q?'<button class="unseal-here" data-do="tearNow" data-side="'+side+'" aria-label="撕开'+r.name+'">'+postage(side)+'<span class="zip-guide">←　沿封口撕开　→</span></button>':postage(side))+
      '<div class="pack-explain"><strong>'+(q?r.name+' × '+q:!db.hello?'第一包在等你':'还没有'+r.name)+'</strong><small>'+(!db.hello&&!q?'摸摸两只，先领一包奶油日常包':r.story)+'</small></div><div class="pack-bottom">';
    if(q)a+=button('unpack','拆开一个'+r.name,'mail','拆一包','class="main-action" data-side="'+side+'"');
    else a+=button('earnPack',db.hello?'邀请小狗一起玩':'摸摸两只，收到第一包','paw',db.hello?(side===4?'去看线索':side===3?'去工作室':'去玩玩具'):'摸摸领首包','class="main-action"');
    if(q>=3)a+=button('triple','连续拆三包',null,'拆三包','data-side="'+side+'"');
    a+=button('odds','查看本包概率表',null,'概率')+'</div></div><div class="my-mail"><div class="speed-header"><h3>还有 '+parcels.count()+' 包</h3>'+
      button('fastDraw','调整开包动画',null,motionReduced?'已减少动态':db.fast?'快速揭晓':'标准揭晓','aria-pressed="'+(db.fast||motionReduced)+'" '+(motionReduced?'disabled':''))+'</div><div class="pack-list">';
    for(const [n,s] of prizeSets.entries()){
      a+='<button data-do="packSide" data-side="'+n+'" aria-label="'+s.name+'，还有 '+db.packs[n]+' 包" aria-pressed="'+(side===n)+'">'+
        postage(n,true)+'<span>'+s.name+'<small>'+s.story+'</small></span><em>'+['日常','默契','户外','手作','月光'][n]+'</em><b>'+db.packs[n]+'</b></button>';
    }
    a+='</div>'+eventInfo()+'</div></div>';
    return a;
  }
  function odds(){
    const r=prizeSets[side],chances=levelChances(r);
    return '<div class="back-row">'+button('binderBack','返回卡包','left','回卡包')+'<h3>'+r.name+' · 一包一张</h3></div>'+
      '<p>所有奖品在每种包里都能抽到。每次开包得到 1 颗星砂，重复卡额外给 1 至 4 颗，图鉴里能指定兑换。</p><div class="chance-table">'+
      cardLevels.map((level,index)=>'<div class="level-'+index+'"><h4>'+level+'<span>'+(chances[index]/100).toFixed(2)+'%</span></h4>'+
        prizes.filter(c=>c.rank===index).map(c=>'<div>'+c.label+'<b>'+cardChance(r,c)+'</b></div>').join('')+'</div>').join('')+'</div>';
  }
  function revealCard(o,result=null){
    const has=owned(o),types={head:'头饰',neck:'颈饰',body:'衣服',room:'扩建',furniture:'家具'};
    const cost=exchangeCost[o.rank];
    const title=result?(result.exchanged?'已兑换':result.duplicate?'遇见老朋友':'新卡片！'):'卡片详情';
    const verb=o.kind==='wearable'?'去试穿':o.kind==='room'?'出发去玩':o.shape==='phone'?'邀请小伙伴':'去布置';
    const usable=has?button('useCard',verb,o.kind==='wearable'?'hanger':'home',verb,'class="main-action" data-id="'+o.id+'"'):
      button('trade','兑换这张卡',null,'用 '+cost+' 颗星砂兑换','data-id="'+o.id+'" class="main-action" '+(db.stars<cost?'disabled':''));
    return '<div class="back-row">'+button('binderBack','返回'+titles[tab],'left',tab==='rooms'?'回家居':tab==='packs'?'回卡包':'回图鉴')+'<h3>'+title+'</h3></div>'+
      '<div class="reward-page '+(result?'new-letter':'')+'"><article class="reward-paper level-'+o.rank+'"><div><small>NO. '+String(o.index+1).padStart(2,'0')+'</small><span>'+cardLevels[o.rank]+'</span></div>'+
      '<div class="card-stamp" style="--art:'+o.color+'">'+collectiblePlate(o)+'</div><h3>'+o.label+'</h3><small>'+types[o.slot]+'</small></article>'+
      '<div class="letter-side"><h3>'+o.label+'</h3><p>'+o.about+'</p><p>'+
      (result&&!result.exchanged?(result.duplicate?'重复转成星砂':'已收进图鉴')+'　+'+result.bonus+' 颗星砂':
        result?.exchanged?'已使用 '+result.spent+' 颗星砂':has?'已拥有'+(o.kind==='wearable'?' · 两只都能穿':''):db.stars<cost?'还差 '+(cost-db.stars)+' 颗星砂。每拆一包至少得 1 颗。':'星砂够了，可以兑换')+
      '</p><div class="letter-actions">'+usable+(!has&&db.stars<cost?button('mailTab','去开包','mail','去开包','data-tab="packs"'):'')+(result&&!result.exchanged&&db.packs[side]?button('unpack','再拆一包',null,'再拆一包','data-side="'+side+'"'):'')+'</div></div></div>';
  }
  function cards(){
    const filters=[['all','全部'],['wearable','装扮'],['room','扩建'],['furniture','家具'],['missing','未收集']];
    return '<div class="album-top"><h3>已收集 '+prizes.filter(owned).length+' / '+prizes.length+'</h3><div class="index-filter">'+
      filters.map(([id,t])=>button('cardFilter',t,null,t,'data-filter="'+id+'" aria-pressed="'+(filter===id)+'"')).join('')+
      '</div></div><p class="catalog-note">点卡片查看用途。缺的款式可以用星砂兑换。</p><div class="card-album">'+prizes.filter(o=>filter==='all'||filter===o.kind||filter==='missing'&&!owned(o)).map(o=>
        '<button data-do="card" data-id="'+o.id+'" class="level-'+o.rank+(owned(o)?' has-card':'')+'"><i>'+collectiblePlate(o)+'</i><b>'+o.label+
        '</b><small>'+cardLevels[o.rank]+'　'+(owned(o)?'已收集':exchangeCost[o.rank]+' 星砂')+'</small></button>').join('')+'</div>'+
      (filter==='missing'&&prizes.every(owned)?'<div class="empty-note">'+homeArt('arrange')+'<b>都收集齐了</b>'+button('mailTab','去布置我家','home','去布置','data-tab="rooms"')+'</div>':'');
  }
  function journal(){
    const q=parcels.status();
    return '<div class="post-summary"><article><h3>三枚邮戳换一包</h3>'+eventInfo()+
      '<p>陪玩约 2 秒、看到 25% 和 60% 时各盖一枚。看过至少 90% 并看到结尾，另送一包。</p>'+
      '<p>翻页时，看得见至少一只就能继续累计。两只都被挡住、全屏切换、暂停、离开、找物件或超过 2 倍速时不计。</p>'+
      (q&&q.rate>2?'<p>当前超过 2×，请把速度调低。</p>':'')+
      '<b>完整看过 '+db.completed+' 次，拆过 '+db.opened+' 包</b>'+
      '<div class="letter-actions">'+button('postClue','不剧透的线索','stars','找线索')+button('postAtelier','查看作品册','crayon','去工作室')+'</div></article>'+
      '<article><h3>最近收到</h3><div class="post-log">'+db.log.map(e=>'<div><span><b>'+e.what+'</b><small>第 '+e.day+' 天 · '+e.from+'</small></span><strong>'+Math.round(e.seen*100)+'%</strong></div>').join('')+
      (!db.log.length?'<p>先去摸摸两只。你的第一封信已经在路上了。</p>':'')+'</div></article></div>'+
      '<h3>拆包与兑换</h3><div class="draw-log">'+(!db.draws.length?'<p>拆开第一包后，得到的卡会记在这里。</p>':'')+db.draws.map(e=>'<span>第 '+e.day+' 天　'+(e.exchanged?'兑换':prizeSets[e.side].name)+' · '+prizesById.get(e.id).label+(e.duplicate?'　重复':'')+'</span>').join('')+'</div>';
  }
  let previousCounts='',previousProgress='',nextCheck=0;
  function counts(){return db.packs.join('/')+'/'+db.completed+'/'+db.marks+'/'+db.log.length}
  function syncProgress(){
    if(!tab||sub||unseal?.active||realTime<nextCheck||!['journal','packs'].includes(tab))return;
    nextCheck=realTime+.19;
    // The pack button may be in the middle of a drag. Wait for release
    // before rebuilding it. Never replace an unfinished reveal or a draft.
    if(previousCounts!==counts()&&!modal.querySelector('.pulling,:active')){render(true);return}
    const s=parcels.status();
    const line=s?s.name+' · 已看 '+floor(s.seen*100)+'%':'集齐三枚，寄来一份日常包';
    if(line===previousProgress)return;
    const field=modal.querySelector('.stamp-row small');
    if(field)field.textContent=line;
    previousProgress=line;
  }
  function render(keep=false){
    if(!tab)return;
    previousCounts=counts();previousProgress='';roomExposure.changed();
    const previous=keep?modal.querySelector('.book-pages')?.scrollTop||0:scroll;
    const clothesScroll=modal.querySelector('.garments')?.scrollTop||0;
    const focus=modal.contains(document.activeElement)?document.activeElement.dataset:null;
    const page=sub==='odds'?odds():selected?revealCard(selected,sub==='result'?parcels.result:null):
      ({packs,cards,rooms:()=>outings.panel(),clothes:()=>closet.panel(),journal})[tab]();
    shell.classList.toggle('changing',tab==='clothes');
    const switching=!!modal.firstElementChild;
    const title=titles[tab];
    modal.setAttribute('aria-label',title);
    modal.innerHTML='<article class="paper post-book"><header class="paper-title"><h2>'+icon(tabs.find(t=>t[0]===tab)[2])+title+'</h2>'+
      '<span class="star-amount" title="每包都有星砂，可在图鉴里兑换">'+icon('stars')+'<em>'+db.stars+'</em> 星砂</span>'+
      button('mailClose','关闭'+title,'close','关闭','class="close-sheet"')+'</header>'+
      '<nav class="peer-nav" aria-label="我的物品">'+tabs.map(([n,t,i])=>button('mailTab',t,i,t,'data-tab="'+n+'" aria-pressed="'+(tab===n)+'"')).join('')+
      '</nav><div class="book-pages" data-tab="'+tab+'">'+page+'</div></article>';
    if(switching)modal.firstElementChild.style.animation='none';
    const pages=modal.querySelector('.book-pages');pages.scrollTop=previous;scroll=0;
    if(focus){
      const same=[...modal.querySelectorAll('button')].find(b=>b.dataset.do===focus.do&&
        ['id','tab','side','dog','slot','filter'].every(k=>b.dataset[k]===focus[k]));
      const use=same&&!same.disabled?same:modal.querySelector('[data-do=binderBack]')||modal.querySelector('nav [aria-pressed=true]');
      use?.focus({preventScroll:true});
    }else modal.querySelector('[data-do=mailClose]').focus({preventScroll:true});
    if(tab==='rooms'&&!sub&&houseFocus){showHouseSection(houseFocus);houseFocus=''}
    if(tab==='clothes'){
      closet.refresh();const rack=modal.querySelector('.garments');
      if(rack){rack.scrollTop=clothesScroll;rack.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
    }
  }
  function showHouseSection(place){
    const block=modal.querySelector('[data-house="'+place+'"]');
    if(!block)return;
    block.scrollIntoView({block:'start',behavior:'instant'});
    const item=block.querySelector('button:not([disabled])');
    if(uiSession.keys)item?.focus({preventScroll:true});
  }
  function showGuests(){houseFocus='guest';open('rooms')}
  function back(){
    if(!sub){close();return}
    selected=null;sub='';scroll=lastGoal||0;parcels.clearResult();render();
    const origin=originCard?modal.querySelector('[data-do=card][data-id="'+originCard+'"]'):modal.querySelector('[data-do=odds]');
    origin?.focus({preventScroll:true});
  }
  function key(e){
    if(!tab)return false;
    if(e.key==='Escape'){back();return true}
    if(e.key==='Tab'){
      const buttons=[...modal.querySelectorAll('button:not([disabled])')].filter(el=>el.offsetWidth>0);
      if(e.shiftKey&&document.activeElement===buttons[0]){buttons.at(-1)?.focus();return true}
      if(!e.shiftKey&&document.activeElement===buttons.at(-1)){buttons[0]?.focus();return true}
      return false;
    }
    return !['Enter',' '].includes(e.key)||!e.target.closest('button');
  }
  function command(id,btn){
    if(id==='mail'||id==='wardrobe'||id==='residence'){open(id==='mail'?'packs':id==='residence'?'rooms':'clothes');return true}
    if(!tab)return false;
    const vals=btn?.dataset||{};
    switch(id){
      case 'mailClose':close();break;
      case 'mailTab':open(vals.tab);break;
      case 'houseSection':showHouseSection(vals.section);break;
      case 'getClothes':filter='wearable';open('cards');break;
      case 'binderBack':back();break;
      case 'packSide':side=+vals.side;render();break;
      case 'odds':sub='odds';lastGoal=modal.querySelector('.book-pages').scrollTop;render();break;
      case 'postClue':close();showPanel('clues');break;
      case 'postAtelier':close();showPanel('studio');break;
      case 'cardFilter':filter=vals.filter;render();break;
      case 'card':
        lastGoal=modal.querySelector('.book-pages').scrollTop;
        originCard=vals.id;sub='card';selected=prizesById.get(vals.id);render();break;
      case 'earnPack':
        if(!db.hello){
          pet();side=0;render();
          if(!writeBlocked&&!desktopDirty){
            $('#notice').classList.remove('visible');
            const receipt=modal.querySelector('.pack-explain small');
            receipt.setAttribute('role','status');receipt.textContent='收到第一包了，点「拆一包」看看';
          }
          modal.querySelector('[data-do=unpack]')?.focus({preventScroll:true});
          break;
        }
        close();
        if(side===3)showPanel('studio');
        else if(side===4)showPanel('clues');
        else showPanel('toys');
        break;
      case 'fastDraw':db.fast=!db.fast;save();render(true);break;
      case 'trade':{
        if(performance.now()-ack<166)return true;
        const result=parcels.exchange(vals.id);
        if(result){
          ack=performance.now();selected=result.item;sub='result';
          lastGoal=lastGoal||0;
          render();
        }
        break;
      }
      case 'useCard':parcels.useItem(prizesById.get(vals.id));break;
      default:
        if(tab==='clothes')closet.command(id,vals);
        if(tab==='rooms')outings.command(id,vals);
    }
    return true;
  }
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  function showDraw(item){tab='packs';side=item.side;selected=item.item;sub='result';lastGoal=0;render()}
  return {key,command,show:open,showGuests,showDraw,close,render,tryItem,syncProgress,get open(){return !!tab},get tab(){return tab}};
}
