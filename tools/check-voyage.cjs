const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname+'/../docs/',read=f=>fs.readFileSync(root+f,'utf8');
const data=JSON.parse(read('rig/bones.json')),ctx={};
vm.runInNewContext(read('chrome.js')+'\n'+read('actor.js'),ctx);
assert.deepEqual(Object.keys(data.files),['person','alloy','strands','visor']);
assert(ctx.choreography(data,8.9,0).camera[3]>0);
assert(ctx.choreography(data,9.7,0).camera[3]>0);
assert.equal(ctx.choreography(data,4.4,0).winding,0);
assert(ctx.choreography(data,5.22,0).winding>.3);
assert.equal(ctx.choreography(data,6.5,0).winding,1);
const strands=fs.readFileSync(root+'rig/strands.bin'),seeds=new Set();
for(let i=0;i<data.files.strands;i++){
 const tag=strands.readUInt16LE(12*data.files.strands+4*i+2)/65535;
 if(tag<.305)seeds.add(Math.round(tag/.013));
}
assert.deepEqual([...seeds].sort((a,b)=>a-b),Array.from({length:14},(_,i)=>10+i));
for(const texture of ['skin','veins'])assert(fs.statSync(root+'rig/'+texture+'.webp').size>0);
const skin=fs.readFileSync(root+'rig/skin.webp');
assert.equal(skin.toString('ascii',12,16),'VP8 ');
assert.deepEqual([26,28].map(i=>skin.readUInt16LE(i)&16383),[4096,4096]);
for(const family of ['space-grotesk','dm-mono']){
 assert(fs.statSync(root+'fonts/'+family+'.ttf').size>0);
 assert(read('fonts/'+family+'-OFL.txt').includes('OPEN FONT LICENSE'));
}
assert.equal(data.joints.length,55);
for(const [i,parent] of data.parent.entries())assert(parent<i);
for(const [name,n] of Object.entries(data.files)){
 const bytes=fs.readFileSync(root+'rig/'+name+'.bin');
 const indices=bytes.subarray(n*30);
 assert(indices.length>0 && indices.length%6===0);
 for(let i=0;i<indices.length;i+=2)assert(indices.readUInt16LE(i)<n);
 for(let j=0;j<n;j++){
  if(name==='visor'){
   assert.equal(bytes[16*n+j*4],6);
   assert.equal(bytes[20*n+j*4],255);
  }
  let weight=0;
  for(let l=0;l<4;l++){
   assert(bytes[16*n+j*4+l]<55);weight+=bytes[20*n+j*4+l];
  }
  assert(Math.abs(weight-255)<=2);
 }
}
for(let i=0;i<=1330;i++){
 const p=ctx.choreography(data,i/100,i/60);
 assert.equal(p.bones.length,880);
 assert([...p.bones,...p.camera,...p.orbit,p.t].every(Number.isFinite));
 assert(p.t>=0 && p.t<=1);
 if(i<=510)assert.equal(p.t,0);
 if(i>=770)assert.equal(p.t,1);
 if(i>=800){
  const x=i/100,view=ctx.approach(x);
  assert(view.eye?p.camera[3]===-1:p.camera[3]>1 && p.camera[3]<2);
  const frame=ctx.frameIndex(x,0,false);
  assert(frame>=0&&frame<=384);
  if(frame>=216)assert.equal(ctx.approach(8.91+(frame-216)*4.39/168).eye,view.eye);
 }
 assert(p.winding>=0 && p.winding<=1);
}
assert.equal(ctx.choreography(data,10,0,1).t,0);
for(const stop of [10,11.65,13.3]){
 const hover=ctx.approach(stop-.35);
 assert.equal(hover.hover,1);
 assert.equal(hover.eye,false);
 assert.equal(ctx.approach(stop).hands,1);
 assert.equal(ctx.approach(stop-.73).hover,0);
 assert.equal(ctx.choreography(data,stop,0).camera[3],-1);
 assert.equal(ctx.frameIndex(stop,1,false),407);
 for(const j of [3,10,12,29,31,47,48,51,52]){
  const motion=t=>ctx.choreography(data,stop-.71,t).bones.slice(j*16,j*16+16);
  assert.notDeepEqual(motion(0),motion(.6));
 }
}
for(let i=0;i<=33;i++)assert(fs.statSync(root+'film/'+String(i).padStart(2,'0')+'.webp').size>0);
for(const f of ['notice','clear','elected'])assert(fs.statSync(root+'art/'+f+'.webp').size>0);
for(const f of ['seal','air','orbit','flight','mercury','gel','undertow','plunge','leaf'])assert(fs.statSync(root+'audio/'+f+'.mp3').size>0);
console.log('4K texture, fonts, 14 coils, continuous chase camera, four meshes, head-mounted visor, rig weights, 1,331 poses, three hover and FPV approaches, joint motion, project release, 34 fallback atlases, screens and sound assets passed.');
