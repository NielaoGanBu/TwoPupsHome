// Plain local developer example. Paste in the console once the room is visible,
// or load this file in a development host after puphome:ready. All items are
// deliberately opt-in. Production startup does not grant or mount this pack.
function installWindowSeat(api=window.PupHome.v1){
  if(api.version!==1)throw Error('PupHome v1 is required');
  const items=[
    {id:'picnic.daisy',label:'夹在耳边的小雏菊',kind:'wearable',slot:'head',shape:'flower',color:'#ffb359',for:['bai']},
    {id:'picnic.ribbon',label:'薄荷蝴蝶结',kind:'wearable',slot:'head',shape:'ribbon',color:'#4b998e',for:['jin']},
    {id:'picnic.scarf',label:'冬天的小围巾',kind:'wearable',slot:'neck',shape:'scarf',color:'#548f91'},
    {id:'picnic.radio',label:'旅行收音机',kind:'furniture',shape:'radio',color:'#58a6a1',size:[.81,.559],action:'picnic.dial'},
    {id:'picnic.porch',label:'香草小露台',kind:'room',shape:'porch',color:'#629f8c'},
    {id:'picnic.basil',label:'罗勒苗',kind:'furniture',shape:'plant',color:'#e58957',size:[.667,.654]}
  ];
  for(const item of items)api.catalog.define({version:1,...item});
  const receipt={version:1,receipt:'demo.garden-day.01',items:items.map(d=>({id:d.id,qty:1}))};
  const rewards=api.rewards.grant(receipt);
  api.wardrobe.equip('bai','picnic.daisy');api.wardrobe.equip('jin','picnic.ribbon');
  const occupied=new Set(api.world.inspect().placed.map(m=>m.key));
  for(const [socket,id] of [['window','picnic.radio'],['door','picnic.porch'],['door.shelf','picnic.basil']]){
    if(!occupied.has(socket))api.world.place(socket,id);
  }
  const unsubscribe=api.world.registerInteraction('picnic.dial',({active})=>
    active?'收到了海边的天气预报，今天有风。':'把电台留在上次的频道。');
  return {rewards,receipt,unsubscribe};
}
