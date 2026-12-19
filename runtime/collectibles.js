// One draw, 10,000 equally likely tickets per packet. This table is also the
// source of the in-game probabilities and the printable odds sheet.
const cardLevels=['平常','精巧','珍稀','隐藏'];
const exchangeCost=[2,3,5,7];
const prizeSets=[
  {id:'day',name:'奶油日常包',mark:'sun',ink:'#9d5035',base:'#f5cb84',story:'摸摸、攒邮戳，或看完一段日常',odds:[1480,420,96,4]},
  {id:'pair',name:'双爪默契包',mark:'paw',ink:'#904034',base:'#f3a68b',story:'一起玩花球、拔河或安排陪玩',odds:[840,760,352,48]},
  {id:'field',name:'林间户外包',mark:'leaf',ink:'#25635c',base:'#8bccad',story:'放纸燕、吹泡泡或去草坪',odds:[300,300,300,300,1200,350,350,700,1850,350,2350,100,100,100,550,160,160,160,160,160]},
  {id:'art',name:'釉彩手作包',mark:'crayon',ink:'#315e88',base:'#9bc9e0',story:'蜡笔画、捏陶土或拜访新房间',odds:[320,560,760,360]},
  {id:'night',name:'月光隐藏包',mark:'stars',ink:'#55487c',base:'#c6b2e4',story:'完整目击小电影或合作款创作',odds:[120,300,780,800]}
];
const primaryWardrobe=[
  ['home.sprig','薄荷芽','head','sprout','#77ad65','小小的发芽别针'],
  ['home.stripes','薄荷条纹','body','stripe','#50a494','柔软的针织背心'],
  ['home.cream','奶油小马甲','body','vest','#f5cf83','胡桃木纽扣和两只口袋']
];
const letterBox=[
  ['petal.pin','樱桃蝴蝶结','head','ribbon','#e97276','绒面小蝴蝶结'],
  ['petal.daisy','奶酪小雏菊','head','flower','#fff2df','带一朵小花出门'],
  ['petal.bow','焦糖领结','neck','bow','#ba7348','两边缝着奶白卷边'],
  ['petal.sailor','海风水手衫','body','sailor','#4f83ae','藏蓝翻领和海鸥纹'],
  ['petal.tulips','木栏郁金香','furniture','tulips','#d88259','点花盆看花瓣轻摇','blossom'],
  ['cider.bib','草莓背带裤','body','overalls','#cf5a52','双扣、口袋和一颗草莓'],
  ['cider.toffee','焦糖学院衫','body','argyle','#b96b48','菱格针织与撞色袖边'],
  ['cider.phone','旋盘电话','furniture','phone','#cd5943','约一位小动物来家里玩','phone'],
  ['cider.wind','风车花箱','furniture','wind','#5ca587','点风车上弦，草坪开放后可移到门外','wind'],
  ['cider.chef','烤面包帽','head','baker','#fff1d0','香草滚边的软厨师帽'],
  ['glaze.lawn','门外草坪','room','lawn','#80b367','从玄关出去接飞盘，追蝴蝶','lawn'],
  ['glaze.apron','调色围裙','body','apron','#508c81','沾了几点彩釉的围裙'],
  ['glaze.ink','青花小褂','body','porcelain','#346a90','缀着盘扣和蓝白花的短衫'],
  ['glaze.beret','南瓜贝雷帽','head','beret','#df7548','秀气的毛呢画家帽'],
  ['glaze.bath','小鸟喷泉','furniture','bath','#86c5cb','点一下喷出水珠，草坪开放后可移到花园','bath'],
  ['moon.arcade','积木游戏房','room','arcade','#cb704a','沿南廊去玩双人弹珠台','arcade'],
  ['moon.loft','二层星阁','room','loft','#7386b1','登上木楼梯，点亮小小星座','loft'],
  ['moon.robe','银河斗篷','body','comet','#514d91','绣着月牙与金星的贴身短斗篷'],
  ['moon.dusk','萤火和风衫','body','fireflies','#6a589d','斜襟、蝶结和点点萤火'],
  ['moon.globe','环星小夜灯','furniture','planet','#8e83cb','点亮沙发旁的一圈星星','planet']
];
function collectible([id,label,slot,shape,color,about,socket],n=-1){
  const kind=['room','furniture'].includes(slot)?slot:'wearable';
  const def={version:1,id,label,kind,shape,color};
  if(kind==='wearable')def.slot=slot;
  if(kind==='furniture')def.size=({phone:[.861,.631],wind:[.617,.527],bath:[.668,.668],planet:[.576,.579],tulips:[.461,.462]})[shape];
  if(kind!=='wearable')def.action='home.'+shape;
  return {...def,slot,about,socket,rank:floor(n/5),index:n,def};
}
const prizes=letterBox.map(collectible),initialWear=primaryWardrobe.map(v=>collectible(v));
const prizesById=new Map([...initialWear,...prizes].map(o=>[o.id,o]));
function ticketCount(side,card){return side.odds.length===4?side.odds[card.rank]:side.odds[card.index]}
function pullTicket(side,ticket){
  if(!Number.isInteger(ticket)||ticket<0||ticket>=10000)throw Error('无效的邮票号码');
  for(const item of prizes){
    ticket-=ticketCount(side,item);
    if(ticket<0)return item;
  }
  throw Error('卡池权重未满');
}
function fairTicket(){
  // Reject the small overhang at the top of the 32-bit range.
  const q=new Uint32Array(1);
  do crypto.getRandomValues(q);while(q[0]>=4294960000);
  return q[0]%10000;
}
function cardChance(side,item){return (ticketCount(side,item)/100).toFixed(2)+'%'}
function levelChances(side){
  const byRank=[0,0,0,0];
  for(const c of prizes)byRank[c.rank]+=ticketCount(side,c);
  return byRank;
}
// Keep an ordered union of unique viewed intervals, independent of callbacks,
// playing the same time twice, changing speeds, saving and loading.
function markViewing(record,from,to){
  let a=clamp(from),b=clamp(to);
  if(!(b>a))return record.seen||0;
  const ranges=record.spans;
  let i=0;
  while(i<ranges.length&&ranges[i][1]<a-1e-7)i++;
  let j=i;
  while(j<ranges.length&&ranges[j][0]<=b+1e-7){
    a=min(a,ranges[j][0]);b=max(b,ranges[j][1]);j++;
  }
  ranges.splice(i,j-i,[a,b]);
  record.seen=clamp(ranges.reduce((acc,[x,y])=>acc+(y-x),0));
  return record.seen;
}
