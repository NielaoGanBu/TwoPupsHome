// The free-time response is reconstructed from the displayed object. Visiting a
// clock time never consumes a greeting and an automatic visit cannot teach itself.
function lifeWithStitches(f,mat,book){
  if(!f||f.arrival<1||f.c.act!=='idle')return f;
  const id=f.c.id,round=f.round,reading=id==='afternoon.free'&&round===1;
  const slot=reading?book:mat;
  if(!slot||(!reading&&!(id==='morning.free'&&(round===2||round===5)||id==='noon.free'&&round===2||id==='night.free')))return f;
  const {page,idea}=slot,boat=page.kind==='boat',u=f.u,t=f.active;
  const lead=idea.leader^(round===5||id==='night.free'?1:0),names=['小白','小金毛'];
  const weight=f.weight*(f.phraseWeight??1);
  const reveal=bell(u,.014,.122,.873,.997);
  const action=reading?'翻开你的故事':boat?(idea.visited?'学放你的纸船':'捧起你的纸船'):(idea.visited?'学着送花':'捧来你种的花');
  const title=names[lead]+action;
  // Do not rewrite the calendar slot, invitation library, day income or
  // neighbour paths. Change the actor's actual intention for this phrase.
  f={...f,c:{...f.c,title,act:reading?'book':'idle'},v:{...f.v,leader:lead},weight,
    pair:f.pair.map(p=>({...p})),souvenir:{page:page.id,kind:page.kind,reading,lead,weight:reveal*weight,idea}};
  if(reading){
    for(const [i,p] of f.pair.entries()){
      p.lead=i===lead;
      p.invite=bell(u,.07+i*.03,.238,.739,.98);
      p.feeling={focus:.82,lookY:.6,cheer:.6*bell(u,.399,.501,.629,.879),intent:1};
    }
    return f;
  }
  // One pup offers, the other leans in and receives. The direction, lag and
  // final gesture are encoded by the last stop and who made the piece.
  const pass=ramp(u,.326,.578),turn=sin(PI*pass);
  const lift=bell(u,.051,.154,.702,.916);
  const point=idea.route.at(lead?1-pass:pass);
  const shape=(point[1]-270)/270,scroll=(point[0]-480)/480;
  const {pair:[a,b]}=f;
  const cx=(a.x+b.x)*.5,cz=(a.z+b.z)*.5,cy=(a.y+b.y)*.5;
  const wave=(idea.variation+2)*TAU;
  const raised=bell(u,.631,.734,.789,.907);
  const where={x:cx+signOf(lead)*mix(.229,-.229,pass)+.085*scroll*turn,
    y:cy+.496+.166*lift+.093*raised+(boat?.16-.103*shape:.051)*turn+.013*sin(t*3.38),
    z:cz+.411+(boat?.172+.097*shape:.021)*turn+.022*sin(PI*u*4)};
  Object.assign(f.souvenir,{pass,turn,lift,point:where,spin:.136*sin(wave*u)*lift+idea.side*turn*.28});
  for(const [i,p] of f.pair.entries()){
    p.lead=lead===i;
    const s=-signOf(i),giver=i===lead;
    const notice=bell(u,giver?.038:.089,giver?.129:.215,.325,.469);
    const receive=giver?1-ramp(u,.411,.626):ramp(u,.212,.5);
    const joy=bell(u,giver?.42:.543,giver?.561:.688,.795,.941);
    const show=bell(u,.714,.796,.868,.963);
    const flare=idea.visited&&giver&&idea.variation%2?sin(2*PI*ramp(u,.113,.307)):0;
    const arms=[-.233,-.233];
    arms[i]-=giver?.44*notice:.87*joy;
    arms[1-i]-=1.18*receive;
    p.mime={opacity:weight*reveal,arms,spread:[.046,.046],
      yaw:s*(.236+.105*notice+.214*joy)+.116*scroll*turn,tilt:s*(.154*notice+.099*joy)+.116*flare,
      nod:.123*notice-.143*joy-.116*show+(boat?.124*shape*turn:.068*turn),
      roll:s*.065*joy+.075*flare,ear:(i?.173:.113)*joy+.09*flare,
      pitch:.091*notice-.066*joy,bob:(i?.057:.024)*joy-.034*notice,
      jaw:.36*joy+.101*notice,blink:bell(u,giver?.709:.758,giver?.736:.788,giver?.761:.803,giver?.819:.87)*.93};
    p.feeling={intent:weight*reveal,cheer:joy,ask:notice*(giver?.32:.91),lookX:s*(.56+.22*joy),
      lookY:mix(.64,-.186,joy),focus:notice,blow:boat?(giver?bell(u,.175,.273,.348,.426):show):0};
  }
  return f;
}
function stitchTogether(f,stage){
  if(!stage||f.arrival<1)return;
  const {t,d,route,hover,wind,impact}=stage;
  const eventTime=t-impact.at,point=hover||impact.at>=0&&impact.point||[480,306];
  const sailing=d.kind==='boat',garden=d.kind==='garden';
  const target=sailing&&route?route.at(d.distance/1000):stage.aim||point;
  const pressure=wind||0,drift=sin(2.46*t),partner=stage.music?stage.writer:garden?0:sailing?1:stage.writer;
  const settled=stage.finished;
  for(const [i,p] of f.pair.entries()){
    const s=-signOf(i),lead=i===partner;
    const delay=lead?0:.234;
    const get=bell(eventTime-delay,.002,.216,.396,.871);
    const gesture=bell(eventTime-delay,.022,.213,.467,1.181);
    const answer=bell(eventTime-delay,.293,.52,.781,1.476);
    const nod=bell(eventTime-delay,.159,.319,.411,.599);
    const peek=bell(wrap(t+(i?-.721:.05),5.86),.14,.51,1.075,1.51);
    const check=clamp(.784*answer+.769*peek*(1-pressure)*(hover?.236:1));
    const x=(target[0]-(i?664:296))/470, y=(target[1]-270)/270;
    const blow=sailing&&!settled?pressure*(i?.98:.23):0;
    const perk=clamp(.78*get+.458*check+.314*pressure+(settled?.436:0));
    const lift=clamp((lead?.833:.364)*gesture+blow*.65+.275*peek+(settled?.26:0));
    const arms=[-.239,-.239],spread=[.034,.034];
    arms[1-i]-=lift*(i?1.75:1.37)+.051*drift;spread[1-i]+=.177*lift;
    arms[i]-=(i?.68:.47)*gesture+(settled?.681:0)+.235*check;
    if(settled)spread[i]+=.19+.053*sin(t*5.7+i*1.3);
    const w=ramp(f.elapsed,0,.379);
    p.lead=lead;p.style=stage.mood||0;
    p.mime={opacity:w,arms,spread,ear:(i?.195:.131)*get-.093*nod+.123*blow,
      yaw:mix(clamp(.367*x-s*.08,-.445,.445),s*.43,check),nod:.045-.072*y-.159*check-.099*get+.074*nod-(settled?.152:0),
      tilt:(i?.068:.126)*s*drift+s*(i?-.126:.147)*check+.092*x,
      roll:clamp(-x*.061,-.112,.112)+s*.063*gesture,
      pitch:.032+.084*blow-.08*get+.034*nod,twist:x*.073,
      bob:(i?.069:.034)*gesture-.044*nod+.023*pressure*sin(t*6),
      jaw:.412*get+.229*answer+.165*peek,
      blink:(i?.863:.688)*bell(eventTime-delay,.523,.576,.61,.731)};
    p.feeling={intent:w,lookX:mix(clamp(x,-1,1),s,check),lookY:mix(.573-.218*y,-.343,check),
      cheer:perk,focus:1-perk,blow,ask:check*(settled?.093:garden&&i||sailing&&!i?.91:.34),
      smile:settled?.981:undefined};
  }
  if(stage.music)pawsSong.reshape(f,stage);
}
