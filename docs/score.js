// Musical transitions run on the AudioContext clock independently of animation.
const playlist=[
 {slug:'digitaldeath',join:177.6,fade:5,level:.46},
 {slug:'likeamelody',join:190,fade:6,level:.415},
 {slug:'loop',join:110.25,fade:3.4,level:.43}
];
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
function travelScore(){
 if(musicStarted||!audio)return;
 musicStarted=true;
 scoreBus=audio.createGain();scoreBus.gain.value=0;scoreBus.connect(mix);
 scoreFilter=audio.createBiquadFilter();scoreFilter.type='lowpass';
 scoreFilter.frequency.value=13000;scoreFilter.Q.value=.35;scoreFilter.connect(scoreBus);
 for(const name of ['air','seal','plunge']){
  fetch('audio/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>{
   if(name!=='air'){cueBank[name]=buffer;return}
   const g=audio.createGain(),lp=audio.createBiquadFilter(),pan=audio.createStereoPanner?.()||audio.createGain();
   lp.type='lowpass';g.gain.value=0;g.connect(lp).connect(pan).connect(mix);
   voices.air={g,lp,pan,source:player(buffer,g,1,true)}
  }).catch(()=>{})
 }
}
function cue(type,side=0){
 if(!enabled||!audio||document.hidden)return;
 const a=audio.currentTime;
 if(a-lastCue<.125)return;
 lastCue=a;
 if(type==='focus'||type==='return'){
  const f=type==='focus'?622.25:466.16;
  voice(mix,f,a,.49,.037,f*.999,.008,'sine',side);
  voice(mix,f*2.01,a+.043,.64,.014,f*2,.012,'sine',-side*.5);
  return
 }
 if(type==='eyes'){
  for(let j=0;j<2;j++){
   const at=a+.246*j;
   voice(mix,96,at,.61,.175,44,.042,'sine',j?.29:-.29);
   voice(mix,587,at,.35,.026,465,.007,'sine',j?-.34:.34)
  }
  return
 }
 if(type==='seal'&&cueBank.seal)player(cueBank.seal,mix,.67,false);
 if(type==='launch'&&cueBank.plunge){
  const pan=audio.createStereoPanner?.()||audio.createGain();
  if(pan.pan){pan.pan.value=-.66;pan.pan.linearRampToValueAtTime(.78,a+.69)}
  pan.connect(mix);player(cueBank.plunge,pan,.78,false).onended=()=>pan.disconnect();
 }
 if(type==='melt'&&clips.mercury.buffer)player(clips.mercury.buffer,mix,.42,false,1.6).playbackRate.value=1.16;
 const f={melt:130.81,seal:65.41,launch:49,enter:98,pluck:233.08,archive:155.56}[type];
 voice(mix,f*1.76,a,1.02,.092,f,.026);
 voice(mix,113,a+.035,1.22,.119,37,.11);
 for(const [i,p] of [2,3,4.01,6].entries()){
  voice(mix,f*p,a+.037*i,1.46,.038,f*p*.998,.009,'sine',.42*i-.64);
  voice(mix,f*p,a+.22+.037*i,2.1,.011,f*p,.055,'sine',.55-i*.37)
 }
}
function journeyAudio(x,speed,zoom){
 if(!enabled){priorDistance=x;return}
 const a=audio.currentTime;
 const fade=(l,h)=>ease((x-l)/(h-l));
 if(!calm&&x>priorDistance&&x-priorDistance<.8){
  for(const [mark,id] of [[1.06,'melt'],[2.51,'eyes'],[4.68,'melt'],[6.9,'seal'],[7.34,'pluck'],[7.92,'launch'],[9.78,'archive'],[11.87,'eyes']]){
   if(priorDistance<mark&&x>=mark){cue(id);break}
  }
 }
 priorDistance=x;
 const pass=fade(7.71,8.84)*fade(9.67,8.93),moving=calm?0:clamp(Math.abs(speed)/1.78);
 const depth=x<=1.02?Math.max(water.volume,pressure*.77):0;
 const hush=fade(11.38,11.96)*fade(12.65,12.21);
 const level=(.75+.21*pass)*(1-.73*depth)*(1-.42*zoom)*(1-.61*hush);
 if(Math.abs(lastGain-level)>.003){
  lastGain=level;
  scoreBus.gain.setTargetAtTime(level,a,.114);
  scoreFilter.frequency.setTargetAtTime(14600-12500*depth-5400*zoom-11800*hush,a,.135)
 }
 const v=voices.air;
 if(!v)return;
 v.g.gain.setTargetAtTime(fade(.75,2)*moving*(.35+.51*pass)*(1-zoom),a,.109);
 v.lp.frequency.setTargetAtTime(450+3800*moving+6500*pass,a,.15);
 if(v.pan.pan)v.pan.pan.setTargetAtTime(.68*Math.sin((x-2.86)*2.72),a,.08);
 v.source.playbackRate.setTargetAtTime(.67+.59*moving+pass*.62,a,.08)
}
