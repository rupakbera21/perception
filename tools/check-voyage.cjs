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
for(let i=0;i<=1700;i++){
 const p=ctx.choreography(data,i/100,i/60);
 assert.equal(p.bones.length,880);
 assert([...p.bones,...p.camera,...p.orbit,p.t].every(Number.isFinite));
 assert(p.t>=0 && p.t<=1);
 if(i<=510)assert.equal(p.t,0);
 if(i>=770)assert.equal(p.t,1);
 if(i>=800)assert(p.camera[3]>1 && p.camera[3]<2);
 const frame=ctx.frameIndex(i/100,0,false);
 assert(frame>=0&&frame<=383);
 assert(p.winding>=0 && p.winding<=1);
}
assert.equal(ctx.approach(9.28).hover,0);
assert.equal(ctx.approach(10.15).hover,1);
assert.equal(ctx.frameIndex(10,0,false),264);
for(const x of [11.88,13.31,14.72,16.5,17]){
 const pose=t=>ctx.choreography(data,x,t);
 for(const j of [3,6,10,29,47,51]){
  const joint=t=>pose(t).bones.slice(j*16,j*16+16);
  assert.notDeepEqual(joint(1),joint(2));
 }
 assert(ctx.frameIndex(x,0,false)>ctx.frameIndex(x-.1,0,false));
 assert.deepEqual(ctx.choreography(data,x,1,0,true),ctx.choreography(data,x,2,0,true));
}
for(const j of [3,10,12,29,31,47,48,51,52]){
 const motion=t=>ctx.choreography(data,8.88,t).bones.slice(j*16,j*16+16);
 assert.notDeepEqual(motion(0),motion(.6));
}
for(let i=0;i<=31;i++)assert(fs.statSync(root+'film/'+String(i).padStart(2,'0')+'.webp').size>0);
const works=vm.runInNewContext(read('archive.js')+'\nworks');
for(const work of works){
 assert(work.name && work.question && work.kind && work.brief);
 assert(fs.statSync(root+'art/covers/'+work.art+'.webp').size>0);
}
for(const f of ['seal','air','mercury','gel','space','plunge','scatter'])assert(fs.statSync(root+'audio/'+f+'.mp3').size>0);
console.log('Passed 4K texture, fonts, 14 coils, four meshes, visor rig, 1,701 poses, flight joints, 32 atlases and '+works.length+' projects.');

// Simulate the Web Audio clock across the loop. Check ordering and falloff
// without downloading the assets or having to listen through eight minutes.
const starts=[],voices=[],pages=read('index.html');
const graph={audio:{currentTime:0,decodeAudioData:async b=>b,
 createGain:()=>({connect(){return this},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}),
 createBufferSource(){
  const source={connect(g){return g},start(at){starts.push(at)},stop(at){this.stopTime=at}};
  voices.push(source);return source
 }},
 fetch:async path=>({ok:true,arrayBuffer:async()=>path}),document:{hidden:false},enabled:true};
const play=vm.runInNewContext(read('score.js')+'\n({schedule,playlist,active:()=>deck})',graph);
async function testAudio(){
 const order=['digitaldeath','likeamelody','loop','digitaldeath'];
 for(const [i,id] of order.entries()){
  const old=play.active();
  if(old){
   graph.audio.currentTime=old.join-35;
   play.schedule();await new Promise(setImmediate);
   assert.equal(play.active(),old);
   graph.audio.currentTime+=2;
  }
  play.schedule();play.schedule();await new Promise(setImmediate);
  const current=play.active();
  assert.equal(voices.length,i+1);
  assert.equal(current.track.slug,id);
  assert.equal(current.source.buffer,'audio/'+id+'.mp3');
  assert(fs.statSync(root+current.source.buffer).size>1000000);
  assert(pages.includes('https://ncs.io/'+id));
  if(old){
   assert.equal(starts[i],old.join);
   assert(Math.abs(old.source.stopTime-starts[i]-old.track.fade-.06)<.0001);
  }
 }
 graph.enabled=false;graph.audio.currentTime+=200;
 play.schedule();await new Promise(setImmediate);assert.equal(voices.length,4);
 console.log('Playlist order, overlap timing including Loop to Kim, credits and muted queue passed.');
}
testAudio().catch(e=>{console.error(e);process.exitCode=1});

// Regression coverage for the three scene boundaries and the end of the film.
const js=read('voyage.js'),archive=read('archive.js');
assert(!js.includes('beam('));
assert(!js.includes('scale(-u'));
assert.equal(ctx.frameIndex(17,0,false),383);
assert.equal(ctx.choreography(data,17,0).t,1);
const anchors=[...js.matchAll(/\$\('([a-zA-Z]+)'\)/g),...archive.matchAll(/\$\('([a-zA-Z]+)'\)/g)];
for(const [,id] of anchors)assert(pages.includes('id="'+id+'"'),id);
const {route,end,accents}=vm.runInNewContext(read('chrome.js')+'\n'+read('actor.js')+'\n'+read('score.js')+'\n'+
 js.split('function journey(){')[1].split('const bg=')[0]+'({route,end,accents})',{works});
assert.equal(route.at(-1),end);
assert(route.every((value,i)=>!i||route[i-1]<value));
assert(accents.every(([x],i)=>x>0&&x<end&&(!i||accents[i-1][0]<x)));
console.log('Reversible route, sound cue order, character frames and markup passed.');

const column=fs.readFileSync(root+'rig/spine.bin'),count=column.readUInt32LE(0);
const faces=column.subarray(4+count*12);
assert(count>0&&count<65536&&faces.length>0&&faces.length%6===0);
for(let i=0;i<faces.length;i+=2)assert(faces.readUInt16LE(i)<count);
for(const name of ['glass','core','speaking','horizon','column','palms']){
 assert.equal(fs.readFileSync(root+'rig/'+name+'.webp').toString('ascii',8,12),'WEBP');
}
assert(pages.includes('tunetank.com')&&fs.statSync(root+'audio/space.mp3').size>0);
for(let i=0;i<works.length;i++)assert(route.includes(10.61+2.55*i/Math.max(1,works.length-1)));
console.log('Spine indices, software renders, ambience credit and individual archive stops passed.');

const groups=new Set(['Apps','Web','Data','Code']);
const art=new Set(),repos=new Set();
for(const w of works){
 assert(groups.has(w.group)&&w.repo&&w.decision);
 assert(!repos.has(w.repo)&&!art.has(w.art));
 art.add(w.art);repos.add(w.repo);
 const image=fs.readFileSync(root+'art/covers/'+w.art+'.webp');
 assert.equal(image.toString('ascii',8,12),'WEBP');
 if(w.demo)assert(fs.existsSync(root+'art/'+w.art+'.webp'));
}
const place=vm.runInNewContext(read('directory.js')+'\nplacement');
for(const group of ['All',...groups]){
 const list=works.filter(w=>group==='All'||w.group===group);
 const centres=list.map((_,i)=>place(i,list.length));
 for(const [i,[x,y]] of centres.entries()){
  assert(x>.04&&x<.96&&y>.14&&y<.84);
  assert(centres.slice(0,i).every(([a,b])=>Math.abs(x-a)>.062||Math.abs(y-b)>.105));
 }
}
console.log('Unique repository links, cover formats and desktop folder spacing passed.');

// Simulate isolated 100px wheel notches and the subsequent idle snap.
const input=read('scene.js'),wheel={catalogPending:true,goal:10.61,works,stage:2,$:()=>({open:false})};
let clock=0;
wheel.performance={now:()=>clock};
wheel.voyage={position:10.61,go:x=>wheel.goal=x};
vm.runInNewContext(input.slice(input.indexOf('function move(v)'),input.indexOf('hint.onclick='))+
 '\n'+js.slice(js.indexOf('function settleSlot')),wheel);
const unit=2.55/(works.length-1);
wheel.steer(100/810);
assert.equal(wheel.goal,10.61);
wheel.catalogPending=false;
for(const sign of [1,-1]){
 for(let j=1;j<works.length;j++){
  clock+=500;
  wheel.steer(sign*100/810);
  const slot=wheel.settleSlot((wheel.goal-10.61)/unit,sign>0);
  assert.equal(slot,sign>0?j:works.length-1-j);
  wheel.goal=wheel.voyage.position=10.61+unit*slot;
 }
}
console.log('Wheel traversal of every project in both directions passed.');

// Trace strokes through the real gel simulation, including an untouched
// patch between two strokes and sealing the layer on exit.
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const surfaces=[];
const documentStub={createElement:()=>{
 const surface={getContext:()=>({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:p=>surface.last=p.data
 })};
 surfaces.push(surface);return surface
}};
const veil=vm.runInNewContext(read('water.js')+'\nwaterSurface()',{document:documentStub,calm:false,ease,clamp});
veil.resize(1024,720,1.8);
const cut=()=>veil.cutout({save(){},restore(){},drawImage(){}});
let tm=0;
function sweep(y,deep){
 veil.tick(tm,.016,deep);
 for(let turn=0;turn<4;turn++)for(let i=0;i<9;i++){
  tm+=16;veil.target(160+(turn%2?8-i:i)*47,y,tm);veil.tick(tm,.016,deep);
 }
 cut()
}
const opacityAt=(x,y)=>surfaces[0].last[4*veil.at(x,y)+3];
sweep(150,false);
assert.equal(veil.volume,0);
veil.seal();
sweep(150,true);
sweep(530,true);
assert.equal(opacityAt(400,530),255);
assert.equal(opacityAt(400,350),0);
assert.equal(opacityAt(840,530),0);
veil.seal();cut();
assert.equal(opacityAt(400,530),0);
sweep(150,true);veil.tick(tm+7100,.016,true);cut();
assert.equal(opacityAt(400,150),0);
console.log('Circuit layer is local to rubbing, clears on exit and settles after inactivity.');

const {answer,labelFor,topics,starters}=vm.runInNewContext(
 read('lettering.js')+'\n({answer,labelFor,topics,starters})',{works});
const questions=starters.flat();
assert.equal(questions.length,12);
assert.equal(new Set(questions.map(labelFor)).size,12);
assert.equal(new Set(questions.map(id=>answer(labelFor(id),null,id).text)).size,12);
function checkOptions(result){
 assert(result.text&&result.text!==topics.unknown[1]);
 assert.equal(new Set(result.next).size,2);
 for(const id of result.next){
  const next=answer(labelFor(id),result.work,id);
  assert(next.text&&next.text!==result.text&&next.text!==topics.unknown[1],id);
  assert.equal(answer(labelFor(id),result.work).text,next.text,labelFor(id))
 }
}
for(const id of Object.keys(topics))if(id!=='unknown')checkOptions(answer(labelFor(id),null,id));
for(const w of works){
 const first=answer('What is '+w.name+'?');
 assert.equal(first.text,w.brief,w.name);checkOptions(first);
 const how=answer('How does it work?',first.work);
 assert.equal(how.text,w.decision);checkOptions(how);
 const why=answer('What inspired it?',how.work);
 assert(why.text.includes(w.question));checkOptions(why);
 assert.notEqual(answer('Any similar projects?',why.work).work,w);
 assert.equal(answer('How does sound work?',why.work).text,topics.sound[1]);
}
console.log('Twelve starters, typed queries and contextual follow-ups for all projects passed.');

const budget=vm.runInNewContext(input.slice(input.indexOf('function frameBudget()'),input.indexOf('const quality='))+'\nframeBudget()');
const samples=(n,time)=>{for(let frame=0;frame<n;frame++)budget.sample(time)};
samples(10,3); // Ignore time spent in a background tab.
assert.equal(budget.level,2);
samples(45,1/29);assert.equal(budget.level,1);
samples(6,.3);assert.equal(budget.level,0);
samples(310,1/60);assert.equal(budget.level,0);
samples(85,1/60);assert.equal(budget.level,1);
samples(380,1/60);assert.equal(budget.level,2);
for(const id of ['skip','browseWork','prevWork','nextWork','viewWork','related']){
 assert.equal(pages.split('id="'+id+'"').length,2);
}
for(const font of ['geist','geist-mono']){
 assert.equal(fs.readFileSync(root+'fonts/'+font+'.woff2').toString('ascii',0,4),'wOF2');
 assert.match(read('fonts/'+font+'-OFL.txt'),/SIL OPEN FONT LICENSE/i);
}
console.log('Adaptive quality, navigation controls and local font files passed.');

// Test the real passage and the camera's ability to pass entirely through
// each opening, in both directions and across extreme aspect ratios.
const frameData=fs.readFileSync(root+'rig/gate.bin'),vertices=frameData.readUInt32LE();
const offset=4+vertices*13+(vertices&1);
assert.equal(vertices,11471);
assert.equal((frameData.length-offset)/6,8093);
for(let k=offset;k<frameData.length;k+=2)assert(frameData.readUInt16LE(k)<vertices);
for(const name of ['gate','gate-still','gate-sun','tunnel'])
 assert.equal(fs.readFileSync(root+'rig/'+name+'.webp').toString('ascii',8,12),'WEBP');
const clamp21=v=>Math.max(0,Math.min(1,v)),ease21=v=>clamp21(v)**2*(3-2*clamp21(v));
const passage=vm.runInNewContext(read('gate.js')+'\npassage',{ease:ease21,clamp:clamp21});
for(const aspect of [1,1.77,2.2,3.2]){
 let transitions=0,prev=passage(0,2,aspect);
 for(let i=7000;i<=15000;i++){
  const x=i/1000,p=passage(x,2,aspect);
  assert([p.dx,p.dy,p.scale,p.yaw,p.roll,p.crossing].every(Number.isFinite));
  if(prev.inner!==p.inner){
   transitions++;
   assert(prev.scale*.14>aspect*.5&&Math.abs(prev.dx)+Math.abs(prev.dy)<.001);
   assert.equal(p.scale,0);
  }
  if(x>=10&&x<=13.2)assert(p.inner&&!p.scale);
  prev=p
 }
 assert.equal(transitions,2)
}
const crossingEvents=[];
const env={ease:ease21,clamp:clamp21,enabled:true,calm:false,conversation:{},audio:{currentTime:1}};
const parameter={setTargetAtTime(v){assert(Number.isFinite(v))}};
env.parameter=parameter;env.record=ascending=>crossingEvents.push(ascending);
const mixAt=vm.runInNewContext(read('score.js')+`
voices.gate={steer(){},cross:record};
pressureLfo={frequency:parameter};
hum=pressureTone=scoreBus=beatLevel=delaySend={gain:parameter};
scoreFilter={Q:parameter,frequency:parameter};
cue=voice=()=>{};journeyAudio`,env);
for(const dir of [1,-1])for(let i=0;i<=800;i++){
 env.audio.currentTime+=.02;
 mixAt((dir===1?7+i/100:15-i/100),dir*.5,0)
}
assert.deepEqual(crossingEvents,[false,true,false,true]);
mixAt(10,1,0,true);mixAt(9.6,-1,0,true);
assert.equal(crossingEvents.length,4);
console.log('Gate mesh, full aperture coverage, forward/reverse cues and skipped crossings passed.');

// Exercise the production journey, including the distance limits and auto-settle
// logic. Stub render targets, keeping the actual camera and rig calculations.
{
 const noop=()=>{},nodes=new Map();
 const drawing=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
 const element=id=>{
  if(!nodes.has(id)){
   const children=[0,1].map(()=>({style:{setProperty:noop}}));
   nodes.set(id,{children,firstElementChild:children[0],lastElementChild:children[1],
    getContext:()=>drawing,style:{setProperty:noop},classList:{add:noop,remove:noop},
    dataset:{},querySelector:()=>children[0]});
  }
  return nodes.get(id)
 };
 const test={Image:class{},$:element,works,fetch:async()=>({json:async()=>data}),
  archiveView:()=>({layout:noop,reset:noop}),testCast:()=>(...args)=>test.pose=args,
  journeyAudio:noop,pour:noop,quietDrag:noop,sceneNow:()=>7000,performance:{now:()=>7000},
  mx:0,my:0,start:0,goal:0,dpr:1,swiping:false,hint:element('hint'),field:element('field'),
  molten:element('fluid'),calm:false,stage:2,clamp:clamp21,ease:ease21,data};
 const story=vm.runInNewContext(['chrome.js','actor.js','gate.js'].map(read).join('\n')+
  '\n'+js.replace('let bind;','let bind=data;').replace('actor=cast(', 'actor=testCast(')+'\njourney()',test);
 const lines=new Map([[0,'From a distance,'],[2.52,'Look'],[5.22,'What you see'],
  [7.4,'Let me show you'],[8.82,'Every creation'],[10.13,'These'],[14,'Now, take'],
  [15.31,'You’ve seen'],[16.08,'Now, meet the']]);
 for(const [W,H,calm] of [[1280,720,false],[390,844,false],[840,390,true]]){
  Object.assign(test,{W,H,calm,innerWidth:W,scale:Math.min(W*(W<H?.253:.191),H*.32)});
  let time=8100;
  for(const stops of [route,[...route].reverse()]){
   for(const target of stops){
    story.go(target);
    for(let frames=0;frames<100;frames++){
     story.paint(time+=100,.1);
     assert(test.pose.every(Number.isFinite),'Invalid camera at '+story.position);
     if(Math.abs(story.position-target)<1e-8)break;
    }
    assert(Math.abs(story.position-target)<1e-8,"Failed to settle at "+target);
    const line=element('perspective');
    if(lines.has(target)){
     assert(!line.hidden);
     assert.equal(line.firstElementChild.textContent,lines.get(target));
    }
    if(target>=10.61&&target<=13.16){
     assert(line.hidden);assert.equal(test.pose[2],-1);
    }
   }
  }
 }
 console.log('Story stops, FPV handoff and camera values passed forward and backward on desktop, mobile and reduced motion.');
}

// The portrait belongs behind the liquid. Sampling it on the metal too
// produces a second, translucent face just before the aperture opens.
{
 assert.doesNotMatch(js,/poseAtlas\(/);
 assert.doesNotMatch(read('chrome.js'),/sampler2D\s+reflection/);
 assert.doesNotMatch(read('fluid.js'),/drawImage\(flow\.likeness/);
 const W=96,H=188;
 let pixels;
 const surface={canvas:{},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:image=>{pixels=image.data}};
 const render=vm.runInNewContext(read('fluid.js')+'\nsoftwareGate(surface,map)',
  {W,H,clamp:clamp21,ease:ease21,surface,map:new Uint32Array(512*512)});
 const alpha=(x,y)=>pixels[4*(y*W+x)+3];
 for(const x of [1.72,1.94,2.05,2.14,2.19,2.32,2.52,2.32,2.14,1.94,1.72]){
  const iris=ease21((x-1.72)/1.23)**1.52;
  const aim=.218+.187*ease21((x-2.27)/.64);
  render(6+x,{path:[1.62*H/W,iris,0,0],frame:[1,H/W,0,H*aim/W],contact:[-.06,1.65,.06,1.65]});
  if(x<=2.14){
   for(let j=0;j<H*.67;j++)for(let i=0;i<W;i++)assert.equal(alpha(i,j),255);
  }
  if(x>=2.32)assert.equal(alpha(W/2,Math.floor(.218*H)),0);
 }
 console.log('Mercury occlusion and visor reveal passed in both directions.');
}

