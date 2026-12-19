// A glance anticipates a turn. The receiver listens, raises one ear and
// answers on a later beat. The score is evaluated from the cue, so pausing,
// scrubbing and restoring a scene do not depend on a running spring timer.
function faceIntent(f,p,i,glance,look,love,peer){
  const {c,u,weight,t,active}=f,act=c.act,sign=signOf(i);
  const w=(f.phraseWeight??1)*weight,awake=1-p.sleep;
  const lead=p.lead,sight=p.nearSign||-sign;
  const first=bell(u,lead?.009:.168,lead?.094:.27,lead?.233:.382,lead?.411:.627)*w;
  const second=bell(u,lead?.389:.488,lead?.532:.635,lead?.72:.846,lead?.877:.979)*w;
  const raised=bell(u,lead?.103:.365,lead?.231:.493,lead?.319:.636,lead?.513:.781)*w;
  const hush=act==='nap'?bell(u,.056,.167,.817,.967)*w:0;
  const quiet=max(p.sleep,hush);
  let warm=0,ask=0,blow=0,focus=0,tender=0,peak=0,curve=0,listen=0,blink=0;
  let gx=1.04*glance,gy=.043*slowWave(f,1.67,i),yaw=0,tilt=0,nod=0;
  const close=['hug','groom','nap'].includes(act);
  if(act==='idle'&&!f.souvenir){
    const at=lead?first:raised;
    // Bai studies its partner's face. Jin leans in with a quicker grin.
    ask=(i?.54:.92)*at;
    warm=clamp((i?.978:.72)*second+.217*raised);
    listen=lead?second:first;
    peak=raised*(i?.731:.332);
    gx+=look*(first*.77+second*.69);gy-=.235*first;
    yaw=look*.131*first-.126*glance;
    nod=-.132*(at+.722*second);
    tilt=sight*(i?.033:.084)*listen;
    blink=second*bell(u,.626+.047*i,.671+.047*i,.718+.047*i,.778+.047*i)*(i?.55:.365);
  }else if(act==='lean'&&p.observe){
    const a=p.observe;
    gx=mix(glance*.81+look*a.reply*.65,0,a.eye);gy=-.581*a.point;
    focus=a.eye;ask=a.adjust*.61;listen=a.reply*.91+a.point*.66;
    warm=a.reply*.89+a.point*.39;peak=a.point*.87;curve=a.reply*.48;
  }else if(close){
    const cuddled=bell(u,.151,.329,.721,.923)*w;
    tender=clamp(cuddled+(act==='nap'?0:second*.216));warm=.34*first+.51*tender;
    gx+=sight*.43*(first+second);gy=-.21*first+.226*tender;
    listen=(lead?second:first)*.69;curve=.613*tender;
  }else if(act==='flower'||act==='share'){
    const giving=act==='flower'?p.giver:i===(f.day+c.meal)%2;
    const wait=bell(u,.149,.266,.421,.566)*weight,delight=bell(u,.438,.572,.806,.949)*weight;
    ask=(giving?.192:1)*wait;
    warm=delight*(giving?.892:1)+.264*first;
    listen=wait;peak=delight*bell(u,.451,.546,.681,.799);
    gx+=sight*mix(.162,.645,delight);gy=.743*wait-.372*delight;
    nod=-.091*(ask+delight);curve=.764*delight;
  }else if(act==='dance'||act==='paws'||act==='concert'){
    const hit=p.hit||0;
    const accent=p.dance?.solo||p.ready||0;
    const pulse=(1+sin(active*(i?4.141:4.25)+.74*i))*.5;
    warm=clamp(w*(.381+.339*pulse)+accent*.661+.521*hit);
    gx+=.351*look*w;gy-=.312*accent;
    peak=clamp(hit*.85+accent*.63+.214*pulse*w);
    listen=accent;curve=accent;
  }else if(['fetch','chase','sniff','stretch','shake','wake'].includes(act)){
    focus=(p.scoop||p.anticipation||p.contest?.brace||0);
    if(act==='sniff'||act==='fetch'){
      const dx=f.ball.x-p.x,dz=f.ball.z-p.z;
      const gaze=turn(0,atan2(dx,dz)-p.r,1);
      gx=mix(gx,clamp(gaze-.27*glance,-1,1),w);
      gy=clamp((1.04-f.ball.y)/max(.61,hypot(dx,dz)),-.837,.837)*w;
      listen=(p.hit||0)*.76;ask=(act==='sniff'?first:0);
    }
    peak=(p.hit||0)*.62;warm=clamp((.47+.18*i)*w+.42*peak);
  }else if(act==='book'||act==='atlas'){
    const turn=pageTurn(f),pick=bell(turn,.035,.173,.497,.875);
    gx=.514*(1-2*turn)+sight*(.187+.307*pick);
    gy=.726-.513*pick;focus=.795*w;warm=pick*.601;listen=pick;
  }else if(act==='eat'||act==='drink'||act==='juice'||act==='bread'){
    const taste=act==='eat'?biteBeat(f,i):act==='drink'?cupBeat(f,i):first;
    blow=act==='drink'||act==='juice'?taste*.877:0;
    gy=.614-.547*taste;warm=.519*taste;curve=.539*taste;
    tender=.342*taste;
  }else if(act==='making'||act==='cook'||act==='wash'||act==='clean'||act==='plants'){
    focus=.943*w;gy=.694*w;warm=.313*second;gx+=.153*slowWave(f,3.8,.41*i)*w;
  }else if(p.mime){
    warm=.633*w;listen=first*.68;peak=.343*second;
    if(p.mime.ask)ask=w;
  }
  if(p.watch){
    const r=p.watch,k=r.seek;
    gx=mix(gx,clamp(turn(0,r.yaw-p.r,1)-glance*.278,-1,1),k);
    gy=mix(gy,clamp(r.elevation*1.081,-.8,.893),k);
    listen=clamp(listen+.687*r.cue);warm=clamp(warm+.43*k+.33*r.cue);
    ask=max(ask,r.cue*(r.lead?.38:.796));blow=r.purse||0;
    peak=max(peak,r.high||0);focus=max(focus,r.brace||0,r.squat||0);
  }
  if(p.feeling){
    const q=p.feeling,k=clamp((q.intent??1)*(f.fade??1));
    gx=mix(gx,q.lookX??gx,k);gy=mix(gy,q.lookY??gy,k);
    ask=mix(ask,q.ask||0,k);warm=mix(warm,q.smile??q.cheer??0,k);
    peak=mix(peak,q.cheer||0,k);focus=mix(focus,q.focus||0,k);
    listen=mix(listen,max(q.ask||0,q.cheer||0),k);blow=mix(blow,q.blow||0,k);
    yaw-=.083*glance*k;nod-=.051*k;
  }
  const pet=love*awake;
  gx=mix(gx,look*.89,peer);gy=mix(gy,-.276,peer);
  warm=clamp(warm+.48*peer+pet);listen=clamp(listen+.516*peer+pet);
  peak=clamp(peak+.552*pet);ask=clamp(ask+.761*peer)*(1-pet);
  const eyeTurn=clamp(gx,-1,1),v=clamp(gy,-1,1);
  const wink=clamp(pet*.94+(act==='dance'&&p.style%2?.782*bell(u,lead?.095:.776,lead?.132:.822,lead?.174:.88,lead?.225:.93)*w:0));
  const rest=(1-quiet)*awake;
  return {gx:eyeTurn*rest,gy:v*rest,ask:ask*rest,focus:clamp(focus)*rest,blow:clamp(blow)*rest,warm:warm*rest,
    peak:peak*rest,curve:curve*rest,tender,listen:listen*rest,quiet:clamp(quiet),wink,blink,
    nod:nod*rest,tilt:tilt*rest,yaw:yaw*rest,
    flutter:(.069+.056*i)*listen*rest*(.373+.627*slowWave(f,6.83,.347+i))};
}
// A continuous, transparent face panel follows the sculpted cheeks.
function makePortrait(dog,i){
  const b=dog.bones;
  b.Mouth.visible=false;b.EyeL.visible=false;b.EyeR.visible=false;
  const previous=b.Head.getObjectByName((i?'J_':'B_')+'Head_geo');
  if(previous)previous.visible=false;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320;
  const g=canvas.getContext('2d');
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const panel=new THREE.PlaneGeometry(1,1,48,32),pos=panel.attributes.position;
  for(let k=0;k<pos.count;k++){
    const x=pos.getX(k)*.784,y=.026+pos.getY(k)*.49;
    const u=(y-.083)/.421,co=sqrt(1-u*u);
    const w=(i?.516:.509)*co**.91*(1-.145*u-.038*u*u);
    const z=.028-.042*u+.422*co**.89*sqrt(max(0,1-(x/w)**2));
    pos.setXYZ(k,x,y,z+.004)
  }
  panel.computeVertexNormals();
  const skin=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const face=put(b.Head,new THREE.Mesh(panel,skin));face.renderOrder=2;
  const cocoa='#301d21',inner='#441f28';
  function oval(x,y,rx,ry,color,a=0){
    g.beginPath();g.ellipse(x,y,max(.01,rx),max(.01,ry),a,0,TAU);g.fillStyle=color;g.fill();
  }
  function curve(x,y,a,b,c,d,w,color=cocoa){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,c,d);g.stroke();
  }
  const blush=g.createRadialGradient(0,0,5,0,0,56);
  blush.addColorStop(0,i?'#f98068cf':'#ff9187ce');
  blush.addColorStop(.55,i?'#ff926788':'#ffa18c8d');blush.addColorStop(1,'#f9877200');
  let last='',lastDraw=-9,changed='',updates=0;
  return (f,p,eyes,jaw,love,glance,a,now,kinematic=false)=>{
    const {gx,gy,ask,peak,curve:squint,quiet,warm,wink,focus,blow,tender}=a;
    const yawning=f.c.act==='yawn'||f.c.act==='wake';
    const part=clamp(jaw*1.29-.047+.35*warm+.127*peak+love*.349);
    const opening=mix(part*(1-.64*tender),.077+.039*slowWave(f,2.21,i),quiet);
    const round=clamp(max(blow,ask*.878,quiet*.92,yawning?part:.04*focus));
    const attention=clamp(ask+.216*peak+.17*focus);
    const sparkle=clamp(.261+.386*warm+.266*ask+.249*peak);
    const fold=clamp(max(1-eyes,1.61*a.blink,quiet,.949*squint));
    const glow=clamp(.17+.614*warm+.267*tender+.213*peak+.186*blow);
    const q=(x,k)=>Math.round(x*k);
    const key=[q(gx,22),q(gy,14),q(fold,18),q(wink,14),q(attention,9),q(squint,12),
      q(round,15),q(opening,24),q(warm,10),q(glow,11),q(ask,13),q(blow,10),q(quiet,12),q(focus,8)].join('.');
    const cue=f.c.id+'/'+(f.phase||f.c.act);
    dog.expression={gx,gy,attention,fold,wink,opening,warm,ask,round,blow,glow,quiet,updates};
    if(kinematic)return;
    if(last===key)return;
    // Bound texture uploads on high-refresh screens. A changed shot, direct
    // touch, paused step or discontinuous sample is always drawn immediately.
    if(now-lastDraw>=0&&now-lastDraw<.023&&changed===cue&&!state.paused&&!window.houseProof?.hold&&love<.001)return;
    changed=cue;lastDraw=now;last=key;updates++;
    g.clearRect(0,0,512,320);g.lineCap='round';g.lineJoin='round';
    const center=256+gx*6,cy=(i?141:137)+gy*4;
    // Each eyelid is half of a continuous closed contour. Blink without
    // switching between a disc and a separate pair of line sprites.
    for(const side of [-1,1]){
      const cx=256+side*(i?113:119)+gx*22,ey=cy-5+gy*13-ask*4+side*gx*3;
      const cheekX=256+side*(i?172:177)+gx*7,cheekY=cy+47-6*warm-3*blow;
      g.save();g.translate(cheekX,cheekY);g.rotate(-side*.134);g.scale(.87+glow*.167,.44+glow*.258);
      g.globalAlpha=.65+.35*glow;g.fillStyle=blush;g.fillRect(-57,-57,114,114);g.restore();
      if(glow>.45){
        g.globalAlpha=.66*ramp(glow,.45,.98);
        for(const k of [-1,1])curve(cheekX+k*8+2,cheekY-7,cheekX+k*8,cheekY+2,cheekX+k*8-4,cheekY+7,5.1,i?'#df684e':'#ee8177');
        g.globalAlpha=1;
      }
      const smile=clamp(warm+.567*tender);
      const close=clamp(max(fold*(1-wink*.714),side===(p.observe?.eye?1:(i?-1:1))?wink:0));
      const lid=ramp(close,.114,.978),open=1-lid;
      const radius=(i?16.5:16)+attention*3.4;
      const w=mix(radius,28,lid),h=(17.8+attention*4.9-2.4*focus)*open;
      const bow=mix(15,-19,smile)*(1-quiet)+13*quiet;
      const y=ey+lid*(quiet?-2:3),apex=lid*bow;
      g.fillStyle=cocoa;g.strokeStyle=cocoa;g.lineWidth=9.4+lid*3.7;
      g.beginPath();g.moveTo(cx-w,y);
      const ax=w*mix(1,.283,lid);
      g.bezierCurveTo(cx-ax,y+(apex-h)*1.333,cx+ax,y+(apex-h)*1.333,cx+w,y);
      g.bezierCurveTo(cx+ax,y+(apex+h)*1.333,cx-ax,y+(apex+h)*1.333,cx-w,y);g.closePath();g.fill();g.stroke();
      if(open>.28){
        g.globalAlpha=ramp(open,.28,.84);
        oval(cx+1,ey+9*open,11*open,6*open,'#6e4038');
        oval(cx-5.8-gx*2,ey-6.1*open,4.1+sparkle*3.5,(4.1+sparkle*3.1)*open,'#fffef6');
        oval(cx+7.3,ey+7.1*open,2.15+sparkle*1.747,(2.15+sparkle*1.747)*open,'#ffe4b8');
        g.globalAlpha=1;
      }
      // Keep the line-art brow rare and asymmetric, as in a questioning
      // tilt or a concentrated tug. It vanishes before the answering grin.
      const brow=clamp(ask*1.16+focus*(p.contest?.48:.128)-quiet);
      if(brow>.085){
        g.globalAlpha=ramp(brow,.085,.9)*.928;
        const top=ey-42-ask*(side*gx>0?16:7);
        curve(cx-14*side,top+5*focus,cx,top-11*ask,cx+15*side,top+4*ask-6*focus,7.6);
        g.globalAlpha=1;
      }
    }
    const nose=cy+3.3,root=cy+27.8;
    // The nose is a plump rounded triangle. The central seam stays attached
    // while the two lobes lift or compress to pucker for bubbles and wind.
    g.beginPath();g.moveTo(center,nose+20);
    g.bezierCurveTo(center-30,nose+19,center-47,nose-17,center-10,nose-17.5);
    g.bezierCurveTo(center+46,nose-23,center+35,nose+13,center,nose+20);
    g.fillStyle=cocoa;g.fill();
    oval(center-8,nose-8,6.8,3.4,'#93645a',-.22);
    curve(center,nose+10,center-1,root-2,center,root+3,14);
    const wide=83+warm*13-focus*8,smileY=43+warm*3-10*focus;
    const base=root+4+8*round,excite=max(opening,.13*quiet);
    const mouthW=mix(32+30*excite,19+13*ask+5*excite,round);
    const begin=base+mix(11,7,round),depth=mix(4+74*excite,18+44*excite+11*ask,round);
    const opened=clamp(max(ramp(opening,.118,.334),round));
    if(opened>.002){
      g.save();
      g.translate(center,begin);g.scale(1,opened);
      g.beginPath();g.moveTo(-mouthW,0);
      g.bezierCurveTo(-mouthW*(1-.16*round),depth*1.324,mouthW*(1-.16*round),depth*1.324,mouthW,0);
      g.bezierCurveTo(mouthW*.88,-8-13*round,-mouthW*.88,-8-13*round,-mouthW,0);
      g.closePath();g.fillStyle=inner;g.fill();g.lineWidth=10.6;g.strokeStyle=cocoa;g.stroke();
      if(excite>.17&&blow<.91){
        g.clip();
        const lip=depth*(.777+.043*slowWave(f,7.47,i)),tw=mouthW*(.577+.167*warm),ty=depth*.318;
        oval(0,lip,tw,ty,'#fa8085');
        curve(0,lip-ty,2,lip-ty*.62,0,lip-ty*.356,4.7,'#cc535c');
        oval(-tw*.47,lip-ty*.294,tw*.19,ty*.147,'#ffb6a8',-.19);
      }
      g.restore();
    }
    for(const side of [-1,1]){
      const amp=1-round*.95,tipY=root+2-warm*9+focus*5;
      const mid=center+side*wide*.419*amp;
      const end=center+side*wide*amp;
      g.globalAlpha=1-ramp(round,.59,.986);
      curve(center,root,mid,root+smileY*amp,end,tipY,14.4);
      g.globalAlpha=1;
      if(blow>.16){
        g.globalAlpha=ramp(blow,.16,.74);
        curve(center+side*43,root+1,center+side*63,root+14,center+side*51,root+34,7.9);
        g.globalAlpha=1;
      }
    }
    map.needsUpdate=true;
  };
}
