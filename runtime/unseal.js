// Tear the perforated edge, catch the three paw taps, then turn the card.
// The ticket is booked once when the seal breaks. Until the flip crosses
// edge-on, the DOM contains a single anonymous back and no rank or title.
function collectiblePlate(item){
  const src=CARD_ART[item.id];
  return src?'<img draggable="false" src="'+src+'" alt="'+item.label+'">':cardArt(item);
}
function createUnseal(){
  const book=parcels.db,host=document.createElement('section');
  host.id='special-delivery';host.hidden=true;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');
  host.setAttribute('aria-label','拆开一封小狗来信');
  const mail=$('#mail-room');$('#pup-home').append(host);
  let phase='',age=0,side=0,draw=null,stage=null,back=null,caption=null,forecast=null;
  let opened=[],remaining=0,grab=null,completed=0,preventTapUntil=0,stopAfter=false,returning=false;
  let batchCount=1,showAt=0;
  const phases=[],notes=[];
  const remove=()=>{mail.removeAttribute('inert');mail.removeAttribute('aria-hidden');host.hidden=true;host.replaceChildren();phase='';stage=back=caption=forecast=null;grab=null};
  function sound(kind,k=0){records.jingle(kind,k);notes.push(kind+'-'+k);if(notes.length>22)notes.shift()}
  function enter(key){
    phase=key;age=0;host.dataset.phase=key;
    phases.push(key);if(phases.length>20)phases.shift();
  }
  function dust(rank){
    const colors=['#fbd78a','#91e3bf','#f4b098','#fff4cb','#d7d2ff'];
    const paper=document.createElement('div');paper.className='paper-shower';
    if(!motionReduced){
      for(let i=0;i<14+rank*9;i++){
        const s=document.createElement('i');
        const a=i*TAU/17+.057*sin(i*3.413),r=121+156*wrap(i*.6139,1);
        const x=Math.round(cos(a)*r),y=Math.round(sin(a)*r);
        const active=i%4===0;
        s.innerHTML=active?icon(i%3?'stars':'paw'):'';
        const style=s.style;
        style.background=active?'transparent':colors[i%5];style.color=colors[i%5];
        style.setProperty('--x',x+'px');style.setProperty('--y',y+'px');style.setProperty('--roll',((i%2?-1:1)*(96+i*6))+'deg');
        style.animationDelay=(i%6)*.027+'s';
        paper.append(s);
      }
    }
    stage.append(paper);
  }
  function cover(){
    return '<div class="parcel-card reverse-card"><div class="postal-stripes"></div>'+
      '<div class="return-address">两 只 的 家</div><div class="secret-picture">'+postPups()+'</div>'+
      '<div class="sealed-dot">'+icon('paw')+'</div><b>有一份惊喜</b>'+
      '<div class="postal-stripes"></div></div>';
  }
  function front(result){
    const o=result.item,s=prizeSets[result.side];
    return '<div class="parcel-card prize-face level-'+o.rank+'"><div class="prize-edge"><small>NO. '+String(o.index+1).padStart(2,'0')+'</small>'+
      '<span>'+cardLevels[o.rank]+'</span></div><div class="art-window">'+collectiblePlate(o)+'</div>'+
      '<h2>'+o.label+'</h2><div class="post-sign">'+s.name+'　·　'+cardChance(s,o)+'</div><div class="foil-band"></div></div>';
  }
  function setup(resume=false){
    $('#notice').classList.remove('visible');returning=resume;host.hidden=false;host.scrollLeft=0;host.scrollTop=0;mail.setAttribute('inert','');mail.setAttribute('aria-hidden','true');
    host.innerHTML='<div class="letter-space"><div class="post-runner"></div>'+
      '<div class="delivery-banner"><span>'+icon('mail')+' 两只的家　/　'+(batchCount>1?'第 '+(opened.length+1)+' 封，共 '+batchCount+' 封':'特快来信')+'</span>'+
      '<div>'+button('unsealSkip','立即翻到结果',null,'跳过动画')+(remaining?button('unsealStop','这包之后停止',null,'停在这包'):'')+'</div></div>'+
      '<div class="delivery-stage"><div class="burst-ring"></div><div class="sealed-cover">'+postage(side)+'<div class="seal-tab" style="--clip:'+prizeSets[side].base+'"></div></div>'+
      '<div class="card-socket"><button class="turn-me" data-do="turnCard" aria-label="翻开卡片">'+cover()+'</button></div>'+
      '<div class="post-beats"><i>'+icon('paw')+'</i><i>'+icon('paw')+'</i><i>'+icon('paw')+'</i></div></div>'+
      '<div class="delivery-ticket" role="status"></div><div class="prize-controls"></div></div>';
    host.className='';stage=host.querySelector('.delivery-stage');back=host.querySelector('.turn-me');
    caption=host.querySelector('.delivery-ticket');forecast=host.querySelector('.post-beats');
    back.focus({preventScroll:true});completed=0;
    caption.textContent=resume?'刚才那封信，还在这里。':'嘘，信封里有声音。';
    enter(resume?'behind':'tear');
    if(!resume){sound('seal');foley.play('paper',null,.667,1.132,true)}
    showAt=0;
    if(!inBackground&&(book.fast||motionReduced))instant();
  }
  function start(n,count=1){
    if(phase||book.pending||!book.packs[n])return;
    side=n;opened=[];stopAfter=false;remaining=min(count,book.packs[n])-1;batchCount=remaining+1;
    notes.length=phases.length=0;
    draw=parcels.unpack(side);
    if(draw)setup();
  }
  function restore(){
    if(phase||!book.pending)return;
    side=book.pending.side;batchCount=1;remaining=0;opened=[];draw=null;stopAfter=false;setup(true);
  }
  function tapBeat(k){
    const m=forecast.children[k];m.classList.add('stamped');sound('paw',k);completed++;
  }
  function flip(){
    if(!['tear','behind'].includes(phase))return;
    if(phase==='tear')host.querySelector('.sealed-cover').hidden=true;
    enter('turning');sound('flip');caption.textContent='';back.style.transform='';
  }
  function unveil(skip=false){
    if(!book.pending)return;
    draw=parcels.reveal();opened.push(draw);
    const rank=draw.item.rank;
    enter('face');host.className='tone-'+rank+(skip?' snap-result':'');
    back.innerHTML=front(draw);back.setAttribute('aria-label',draw.item.label+' · '+cardLevels[rank]);
    host.querySelector('.sealed-cover').hidden=true;
    caption.innerHTML='<strong>'+(draw.duplicate?'重复卡 · 转成星砂':rank===3?'隐藏款！':rank===2?'珍稀款！':'新卡片！')+'</strong><span>+'+draw.bonus+' 颗星砂</span>';
    if(!skip){
      dust(rank);
      if(rank>=2){
        const emblem=document.createElement('div');emblem.className='postmark-wings';
        emblem.innerHTML=['left','right'].map((edge,i)=>'<div class="wing-'+edge+'"><i>'+icon(rank===3?'stars':'spark')+'</i><b>'+(i?'小金毛':'小白')+'</b><span>'+icon('paw')+'</span></div>').join('');
        stage.append(emblem);
      }
    }
    if(!book.fast)sound('prize',rank);else sound('paw',2);
    showAt=skip?.024:[.47,.58,.738,.914][rank];
  }
  function instant(){
    if(!phase)return;
    if(phase==='face'||phase==='result'){if(remaining)advanceBatch();else done();return}
    if(phase==='summary')return;
    unveil(true);done();
  }
  function advanceBatch(){
    if(!remaining||stopAfter||!book.packs[side]){remaining=0;done();return}
    remaining--;draw=parcels.unpack(side);
    if(draw)setup();
    else {remaining=0;done()}
  }
  function done(){
    if(!phase||phase==='summary')return;
    if(remaining&&!stopAfter){
      enter('result');caption.querySelector('span').textContent+='　·　还剩 '+remaining+' 包';
      return;
    }
    if(opened.length>1){summary();return}
    if(!draw)return;
    enter('result');
    const o=draw.item,verb=o.kind==='wearable'?'去试穿':o.shape==='phone'?'打电话':o.kind==='room'?'去玩':'去布置';
    host.querySelector('.delivery-banner>div').innerHTML=button('unsealClose','回到卡包','close','关闭');
    host.querySelector('.prize-controls').innerHTML=button('unsealClose','收进图鉴并返回卡包','stack','收好')+
      button('unsealUse',verb,o.kind==='wearable'?'hanger':'home',verb)+
      (book.packs[side]?button('unsealAgain','再拆一包','mail','再拆一包 · '+book.packs[side],'class="again"'):'');
  }
  function summary(){
    remaining=0;enter('summary');
    const list=opened.map((result,i)=>({i,result})).sort((a,b)=>b.result.item.rank-a.result.item.rank);
    host.innerHTML='<div class="delivery-summary"><span>小狗来信　/　'+list.length+' 封</span><h2>今天的收获</h2><div class="receipt-row">'+
      list.map(({i,result:o})=>'<button data-do="receiptView" data-n="'+i+'">'+front(o)+'<small>'+(o.duplicate?'重复':'已收藏')+'　+'+o.bonus+' 星砂</small></button>').join('')+
      '</div><div class="prize-controls">'+button('unsealClose','回到卡包','diary','收好')+'</div></div>';
  }
  function tick(dt){
    if(!phase||inBackground||document.hidden||dt<=0)return;
    if(returning&&phase==='behind'&&(book.fast||motionReduced)){instant();return}
    age+=dt;
    if(phase==='tear'&&age>.397){
      enter('behind');caption.textContent='点一下，看看是谁寄来的。';
    }else if(phase==='behind'){
      const beats=[.037,.267,.55];
      if(completed<3&&age>beats[completed])tapBeat(completed);
      if(age>.947)flip();
    }else if(phase==='turning'&&age>.178)unveil();
    else if(phase==='face'&&age>showAt)done();
    else if(phase==='result'&&remaining>0&&!stopAfter&&age>(book.fast?.181:.492))advanceBatch();
  }
  function close(){
    remove();parcels.clearResult();desk.show('packs');
    ($('#mail-room [data-do=unpack]')||$('#mail-room [data-do=earnPack]'))?.focus({preventScroll:true});
  }
  function command(id,btn){
    if(!phase){
      if(id==='tearNow'||id==='unpack'||id==='triple'){
        if(performance.now()>=preventTapUntil)start(+btn.dataset.side,id==='triple'?3:1);
        return true;
      }
      return false;
    }
    if(id==='unsealStop'){
      stopAfter=true;remaining=0;
      if(phase==='result')done();
      else if(btn)btn.hidden=true;
    }else if(id==='unsealSkip')instant();
    else if(id==='unsealAgain'&&phase==='result'){
      remove();start(side);
    }else if(id==='unsealClose'&&['result','summary'].includes(phase))close();
    else if(id==='turnCard')flip();
    else if(id==='unsealUse'&&phase==='result'){
      const result=draw;
      remove();desk.showDraw(result);parcels.useItem(result.item);
    }else if(id==='receiptView'&&phase==='summary'){
      const q=opened[+btn.dataset.n];remove();desk.show('cards');desk.command('card',{dataset:{id:q.item.id}});
    }
    return true;
  }
  function key(e){
    if(e.repeat)return;
    if(e.key==='Escape'){
      if(phase==='summary'||phase==='result'&&!remaining)close();
      else{remaining=0;stopAfter=true;instant()}
    }else if([' ','Enter'].includes(e.key)){
      const b=e.target.closest('button');
      if(b&&host.contains(b)&&b.dataset.do!=='turnCard')command(b.dataset.do,b);
      else if(phase==='result'&&!remaining)close();
      else if(phase==='behind')flip();
      else instant();
    }else if(e.key==='Tab'){
      const buttons=[...host.querySelectorAll('button:not([hidden])')];
      const index=buttons.indexOf(document.activeElement);
      buttons[wrap(index+(e.shiftKey?-1:1),buttons.length)]?.focus({preventScroll:true});
    }
  }
  // Real paper gestures do not spend a pack until the seam passes halfway.
  mail.addEventListener('pointerdown',e=>{
    const b=e.target.closest('.unseal-here');
    if(!b||phase||e.button!==0||grab||!e.isPrimary)return;
    const ref=b.querySelector('.packet');
    grab={key:e.pointerId,x:e.clientX,y:e.clientY,w:b.clientWidth,n:+b.dataset.side,b,ref,cut:0,distance:0};
    b.setPointerCapture(e.pointerId);b.classList.add('pulling');
  });
  mail.addEventListener('pointermove',e=>{
    if(!grab||e.pointerId!==grab.key)return;
    const {b,ref}=grab;
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
    const amount=clamp(max(abs(dx),abs(dy)*.831)/(grab.w*.661));
    const dir=dx<0?-1:1;
    grab.distance=amount;
    if(floor(amount*6)>grab.cut){grab.cut=floor(amount*6);sound('rip',grab.cut)}
    b.style.setProperty('--seal',Math.round(amount*100)+'%');
    if(!motionReduced)ref.style.transform='rotate('+(-6+dir*amount*7)+'deg) translate('+clamp(dx*.14,-21,21)+'px,'+clamp(dy*.1,-16,16)+'px)';
  });
  function release(e){
    if(!grab||e.pointerId!==grab.key)return;
    const {b,distance,ref,n}=grab;grab=null;
    b.classList.remove('pulling');ref.style.transform='';b.style.removeProperty('--seal');
    if(distance>.073||e.type!=='pointerup')preventTapUntil=performance.now()+192;
    if(distance>=.57&&e.type==='pointerup')start(n);
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])mail.addEventListener(event,release);
  const cancelTear=()=>{if(grab)release({type:'pointercancel',pointerId:grab.key})};
  window.addEventListener('blur',cancelTear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelTear()});
  host.addEventListener('pointermove',e=>{
    if(phase!=='result'||motionReduced||!back)return;
    const box=back.getBoundingClientRect();
    const x=clamp((e.clientX-box.left)/box.width,0,1)-.5;
    const y=clamp((e.clientY-box.top)/box.height,0,1)-.5;
    back.style.transform='rotateY('+x*21+'deg) rotateX('+(-y*14)+'deg)';
    const foil=back.querySelector('.foil-band');
    if(foil)foil.style.transform='translateX('+(x*87)+'%) rotate(-15deg)';
  });
  function releaseTilt(){
    if(!back||phase!=='result')return;
    back.style.transform='';
    const foil=back.querySelector('.foil-band');
    if(foil)foil.style.transform='';
  }
  for(const event of ['pointerleave','pointercancel'])host.addEventListener(event,releaseTilt);
  host.addEventListener('pointerup',e=>{if(e.pointerType==='touch')releaseTilt()});
  host.addEventListener('click',e=>{
    if(e.target.closest('button'))return;
    if(phase==='behind')flip();
  });
  return {start,restore,command,key,tick,get active(){return !!phase},
    inspect:()=>({phase,age,side,beats:completed,returning,batchCount,opened:opened.length,remaining,
      phases:[...phases],notes:[...notes],inDOM:!!host.querySelector('.prize-face'),saved:!!book.pending})};
}
