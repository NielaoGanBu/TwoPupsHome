// The offline build and fast deterministic tests use exactly these modules.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const sources=['runtime/world.js','duet.js','runtime/ball.js','runtime/rolling.js','life.js','runtime/stargaze.js','runtime/events.js','runtime/pursuit.js','runtime/toyplay.js','runtime/annex.js','runtime/steering.js'];
function code(){
  return 'const ROOM='+read('layout.json')+';\n'+sources.map(read).join('\n');
}
function forTest(){
  return new Function(code()+'\nreturn {DAY_SECONDS,CLOCK_RATE,toSeconds,toMinutes,buildDay,sampleDay,sampleCue,activity,sampleExtra,dist,inside,blocks,stations,encounter,dancePose,planCue,groundStage,setBallHome,groundBall,validBall,ballArea,makeJob,cancelJob,appendRound,poseAnchors,eventLibrary,mealSteps,walkPath,clearPath,isWalkable,perform,rooms,playTimes,readyPursuit,aimPursuit,stepPursuit,samplePursuit,releasePursuit,throwImpulse,playableLanding};')();
}
function checkScene(){
  const g=fs.readFileSync('home.glb');
  const info=JSON.parse(g.subarray(20,20+g.readUInt32LE(12)));
  assert.deepEqual(JSON.parse(info.nodes.find(n=>n.name==='Parquet').extras.layoutData),JSON.parse(read('layout.json')),
    'The saved GLB and layout.json differ. Rebuild the Blender assets first.');
  assert.equal(info.nodes.filter(n=>n.name==='Toy_Ball').length,1);
}
module.exports={read,sources,code,forTest,checkScene};
