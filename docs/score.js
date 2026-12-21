// Musical transitions run on the AudioContext clock independently of animation.
const playlist=[
 {slug:'digitaldeath',join:177.6,fade:5,level:.46},
 {slug:'likeamelody',join:190,fade:6,level:.415},
 {slug:'loop',join:110.25,fade:3.4,level:.43}
];
let delaySend,pressureLfo,pressureTone,beatLevel;
let introBus;
function stopIntro(){
 if(!introBus)return;
 const old=introBus;introBus=null;
 old.gain.setTargetAtTime(0,audio.currentTime,.012);
 setTimeout(()=>old.disconnect(),120)
}
function openingScore(){
 stopIntro();
 introBus=audio.createGain();introBus.connect(mix);
 const a=audio.currentTime;
 for(const gain of [delaySend,pressureTone,beatLevel])gain.gain.setTargetAtTime(0,a,.04);
 scoreFilter.Q.setTargetAtTime(.35,a,.06);
 hum.gain.setTargetAtTime(.34,a,.57);
 scoreFilter.frequency.setTargetAtTime(880,a,.28);
 scoreBus.gain.setTargetAtTime(.31,a,1.3);
 voice(introBus,105,a,.76,.13,39,.03);
 if(!calm){
  for(let j=0;j<18;j++){
   const at=a+6.72*(1-Math.pow(1-j/18,1.28));
   voice(introBus,165+8*j,at,.093,.026,60+5*j,.006,'triangle',Math.sin(j*.52)*.68)
  }
  voice(introBus,44,a+6.8,1.63,.16,93,.68)
 }
}
let voices={},cueBank={},musicStarted=false,priorDistance=0,lastCue=-10;
let scoreBus,deck,loadingSong=false,scoreFilter,lastGain=-1;
async function queueSong(index,failures=0){
 if(loadingSong||failures>=playlist.length)return;
 loadingSong=true;
 const track=playlist[index],prev=deck;
 try{
  const response=await fetch('audio/'+track.slug+'.mp3');
  if(!response.ok)throw Error(track.slug);
  const data=await audio.decodeAudioData(await response.arrayBuffer());
  const start=Math.max(audio.currentTime+.055,prev?.join||0);
  const g=audio.createGain(),source=audio.createBufferSource();
  const overlap=prev?prev.track.fade:2.2;
  source.buffer=data;source.connect(g).connect(scoreFilter);
  const gain=g.gain;
  gain.setValueAtTime(0,start);
  // Equal-power fades keep the atmospheric tail of each song audible.
  for(let i=1;i<=28;i++)gain.linearRampToValueAtTime(track.level*Math.sin(i*Math.PI/56),start+overlap*i/28);
  if(prev&&!prev.ended){
   prev.g.gain.setValueAtTime(prev.track.level,start);
   for(let i=1;i<=28;i++)prev.g.gain.linearRampToValueAtTime(prev.track.level*Math.cos(i*Math.PI/56),start+overlap*i/28);
   prev.source.stop(start+overlap+.06)
  }
  const current=deck={source,g,track,index,start,join:start+track.join,ended:false};
  source.onended=()=>{current.ended=true;source.disconnect();g.disconnect()};
  source.start(start);
  loadingSong=false
 }catch(e){
  loadingSong=false;
  console.warn('Could not play '+track.slug);
  if(prev)prev.retry=audio.currentTime+5;
  else return queueSong((index+1)%playlist.length,failures+1)
 }
}
function schedule(){
 if(!enabled||document.hidden||loadingSong)return;
 if(!deck)queueSong(0);
 else if(audio.currentTime>=Math.max(deck.join-34,deck.retry||0))queueSong((deck.index+1)%playlist.length);
}
// Sculpt a short moving air column from decorrelated noise. The material
// is continuous while scrubbing, the pressure release is a separate event.
function gateAcoustics(){
 const texture=audio.createBuffer(2,Math.floor(audio.sampleRate*2.4),audio.sampleRate);
 let seed=203;
 for(let side=0;side<2;side++){
  const data=texture.getChannelData(side);
  let low=0,body=0;
  for(let i=0;i<data.length;i++){
   seed=seed*16807%2147483647;
   const w=seed/1073741824-1;
   low+=.018*(w-low);body+=.16*(w-body);
   data[i]=.052*w+.56*body+1.87*low
  }
 }
 const g=audio.createGain(),tone=audio.createBiquadFilter(),pan=audio.createStereoPanner?.()||audio.createGain();
 tone.type='bandpass';tone.Q.value=.92;g.gain.value=0;
 tone.connect(g).connect(pan).connect(mix);
 const source=player(texture,tone,1,true);
 let last=-4;
 function cross(ascending){
  const now=audio.currentTime;
  if(now-last<1.08||document.hidden)return;
  last=now;
  const bus=audio.createGain(),cut=audio.createBiquadFilter();
  const flight=audio.createStereoPanner?.()||audio.createGain();
  const dur=ascending?1.72:1.23;
  cut.type='lowpass';cut.Q.value=.73;
  cut.frequency.setValueAtTime(ascending?240:3600,now);
  cut.frequency.exponentialRampToValueAtTime(ascending?8100:124,now+dur*.44);
  bus.gain.setValueAtTime(.0001,now);
  bus.gain.linearRampToValueAtTime(ascending?.47:.39,now+.092);
  bus.gain.exponentialRampToValueAtTime(.0001,now+dur);
  if(flight.pan){
   flight.pan.setValueAtTime(ascending?-.52:.43,now);
   flight.pan.linearRampToValueAtTime(ascending?.63:-.58,now+dur*.63)
  }
  cut.connect(bus).connect(flight).connect(mix);
  const gust=player(texture,cut,1,false);
  gust.onended=()=>flight.disconnect();
  voice(mix,ascending?49:97,now,.76,ascending?.15:.2,ascending?121:34,.044);
  voice(mix,ascending?105:58,now+.094,1.28,.089,ascending?43:31,.057);
  lateDucking=now+.53
 }
 function steer(a,position,velocity,duck,zoom){
  const p=passage(position,a,1);
  const draw=clamp(p.scale*1.25);
  const energy=draw*(.094+.15*velocity)+p.crossing*velocity*.21;
  const space=p.inner?.029:0;
  if(energy===0&&space===0&&position<6.85){g.gain.setTargetAtTime(0,a,.13);return}
  g.gain.setTargetAtTime((energy+space)*duck*(1-.88*zoom),a,.069);
  tone.frequency.setTargetAtTime((p.exit?620:260)+draw*440+p.crossing*(p.exit?2260:940),a,.12);
  source.playbackRate.setTargetAtTime(.54+.55*velocity+.24*p.crossing,a,.1);
  if(pan.pan)pan.pan.setTargetAtTime(2.35*p.dx,a,.11)
 }
 return {g,cross,steer}
}
function travelScore(){
 if(musicStarted||!audio)return;
 musicStarted=true;voices.gate=gateAcoustics();
 scoreBus=audio.createGain();scoreBus.gain.value=0;scoreBus.connect(mix);
 scoreFilter=audio.createBiquadFilter();scoreFilter.type='lowpass';
 scoreFilter.frequency.value=13000;scoreFilter.Q.value=.35;scoreFilter.connect(scoreBus);
 // Parallel filtered reflections and a slow resonant swell below the event horizon.
 const delay=audio.createDelay(),returnPath=audio.createGain(),damp=audio.createBiquadFilter();
 delay.delayTime.value=.213;returnPath.gain.value=.31;damp.frequency.value=860;
 delaySend=audio.createGain();delaySend.gain.value=0;
 scoreFilter.connect(delay).connect(damp).connect(returnPath).connect(delay);
 damp.connect(delaySend).connect(mix);
 pressureLfo=audio.createOscillator();pressureLfo.frequency.value=1.56;
 pressureTone=audio.createGain();pressureTone.gain.value=0;
 pressureLfo.connect(pressureTone).connect(scoreFilter.frequency);pressureLfo.start();
 beatLevel=audio.createGain();beatLevel.gain.value=0;beatLevel.connect(mix);
 for(const name of ['air','seal','plunge','scatter']){
  fetch('audio/'+name+'.mp3?v=15').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>{
   if(name!=='air'){cueBank[name]=buffer;return}
   const g=audio.createGain(),lp=audio.createBiquadFilter(),pan=audio.createStereoPanner?.()||audio.createGain();
   lp.type='lowpass';g.gain.value=0;g.connect(lp).connect(pan).connect(mix);
   voices.air={g,lp,pan,space:earlyReflections(g),source:player(buffer,g,1,true)}
  }).catch(()=>{})
 }
}
// No pitched chimes. Use the liquid recording, dry clicks and moving air.
let lastTexture=-1,lateDucking=0;
// Short unequal reflections keep the source local while the cavity opens up.
function earlyReflections(input){
 const send=audio.createGain();send.gain.value=0;input.connect(send);
 for(const side of [-1,1]){
  const time=audio.createDelay(),lp=audio.createBiquadFilter();
  const ear=audio.createStereoPanner?.()||audio.createGain();
  if(ear.pan)ear.pan.value=.78*side;
  time.delayTime.value=side>0?.083:.047;
  lp.frequency.value=side>0?1260:1710;
  send.connect(time).connect(lp).connect(ear).connect(mix)
 }
 return send
}
function cue(type,side=0){
 if(!enabled||!audio||document.hidden)return;
 const a=audio.currentTime;
 if(type==='focus'&&a-lastCue<.105)return;
 lastCue=a;
 const bus=audio.createStereoPanner?.()||audio.createGain();
 bus.connect(mix);
 if(bus.pan)bus.pan.value=side;
 if(type==='focus'||type==='eyes'){
  const focus=type==='focus';
  const source=player(clickBuffer,bus,focus?.12:.038,false);
  source.playbackRate.value=focus?.68:.25;
  source.onended=()=>bus.disconnect();
  for(let i=0;i<(focus?1:2);i++)
   voice(mix,focus?165:96,a+.245*i,focus?.105:.41,focus?.069:.185,focus?71:39,.008,'sine',side||.23*(i?1:-1));
  return;
 }
 const [name,gain,rate,pan,offset=0]=({
  melt:['mercury',.53,1.28,-.58,1.38],seal:['seal',.84,1,0],
  launch:['plunge',.92,1,-.52],return:['scatter',.47,1.42,.35],
  enter:['seal',.58,1.57,side],archive:['scatter',.77,.87,-.54],
  orbit:['plunge',.35,1.18,.84],reform:['mercury',.54,1.08,.35,3.05],
  fold:['scatter',.78,.59,.4],pulse:['seal',.64,.73,.11]
 })[type];
 const data=cueBank[name]||clips[name]?.buffer;
 if(!data){bus.disconnect();return}
 const s=player(data,bus,gain,false,offset);
 s.playbackRate.value=rate;
 if(bus.pan){
  bus.pan.setValueAtTime(pan,a);
  bus.pan.linearRampToValueAtTime(-pan,a+.88/rate)
 }
 s.onended=()=>bus.disconnect();
 lateDucking=a+(type==='launch'?.96:.47)
}
const accents=[[.44,'melt'],[2.28,'eyes'],[3.46,'orbit'],[4.88,'melt'],[5.91,'orbit'],[6.97,'seal'],
 [7.95,'launch'],[9.7,'submerge'],[10.75,'fold'],[11.42,'focus'],[12.94,'fold'],[13.89,'archive'],[14.37,'surface'],[15.29,'pulse'],[15.72,'reform']];
function journeyAudio(x,speed,zoom,skip=false){
 if(!enabled){priorDistance=x;return}
 const a=audio.currentTime;
 const fade=(l,h)=>ease((x-l)/(h-l));
 const inward=priorDistance<x;
 if(!skip&&!calm&&Math.abs(x-priorDistance)<.65){
  for(const [mark,id] of accents){
   if(id!=='submerge'&&id!=='surface')continue;
   if((priorDistance<mark)!==(x<mark))voices.gate.cross((id==='surface')===inward)
  }
 }
 if(!skip&&!calm&&x>priorDistance&&x-priorDistance<.65){
  for(const [mark,id] of accents)if(priorDistance<mark&&x>=mark&&id!=='submerge'&&id!=='surface'){cue(id);break}
 }
 if(!skip&&!calm&&priorDistance>x&&priorDistance-x<.65&&a-lastCue>.36){
  for(const [mark,id] of accents)if(priorDistance>=mark&&x<mark&&['launch','seal','archive','reform'].includes(id)){
   cue('return');break
  }
 }
 priorDistance=x;
 const pass=fade(7.65,8.74)*fade(9.74,9.03),moving=calm?0:clamp(Math.abs(speed)/.68);
 const depth=(.22*fade(7.9,9.53)+.78*fade(9.49,9.94))*(.84*fade(14.78,14.29)+.16*fade(15.4,14.15));
 const hush=fade(6.95,7.42)*fade(8.16,7.56)+fade(13.91,14.24)*fade(14.66,14.29);
 const transit=pass+fade(13.58,14.48)*fade(15.87,14.8);
 const duck=conversation.speaking?.19:1;
 voices.gate.steer(a,x,moving,duck,zoom);
 const orbit=fade(2.85,5.25)+fade(5.36,6.94);
 const rotation=Math.abs(Math.sin(Math.PI*orbit))*moving;
 const thrust=transit*moving;
 const submerge=depth*(.84+.16*moving);
 pressureLfo.frequency.setTargetAtTime(1.23+.54*submerge+.38*thrust,a,.24);
 const level=(.56+.18*fade(1.75,3.16)-.35*depth)*(1-.39*zoom)*(1-.6*hush)*(1-.11*rotation-.13*thrust)*(a<lateDucking?.65:1)*duck;
 // Logarithmic sweep preserves bass while the upper harmonics submerge.
 const cutoff=(11000+5200*fade(1.9,3.02))*Math.pow(.023,depth)*(1-.33*zoom)*(1-.42*hush);
 if(Math.abs(lastGain-level)>.003||Math.abs(lastTexture-cutoff)>4){
  lastGain=level;lastTexture=cutoff;
  scoreBus.gain.setTargetAtTime(level,a,a<lateDucking?.055:.24);
  scoreFilter.frequency.setTargetAtTime(cutoff,a,.19);
  scoreFilter.Q.setTargetAtTime(.32+3.8*depth,a,.22);
  pressureTone.gain.setTargetAtTime(138*depth,a,.23);
  delaySend.gain.setTargetAtTime((.032+.28*depth)*duck,a,.22);
  hum.gain.setTargetAtTime((.165+.44*depth)*duck*(1-.48*hush),a,.39);
  beatLevel.gain.setTargetAtTime(.21*depth*duck,a,.21)
 }
 if(depth>.06&&a>nextBeat){
  nextBeat=a+.89-.14*moving;
  for(const offset of [0,.164])voice(beatLevel,offset?76:84,a+offset,.32,offset?.32:.44,39,.028)
 }
 const v=voices.air;
 if(!v)return;
 const wind=fade(.15,1.83)*(.16*moving+.19*rotation+.46*thrust+.039*transit);
 v.g.gain.setTargetAtTime(wind*(1-zoom)*duck,a,wind>.24?.071:.22);
 v.space.gain.setTargetAtTime(.035+.21*depth+.078*rotation,a,.12);
 v.lp.frequency.setTargetAtTime((290+2280*moving+5200*thrust)*(1-.73*depth),a,.15);
 if(v.pan.pan)v.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,(.74*Math.sin(orbit*Math.PI*2)+.62*Math.sin((x-8.3)*3.1)*transit)*Math.sign(speed))),a,.12);
 v.source.playbackRate.setTargetAtTime(.57+.52*moving+thrust*.67+.18*rotation,a,.11)
}
let nextBeat=0;
