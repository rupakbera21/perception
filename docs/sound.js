// The Reaper and surface have separate envelopes from the music.
let audio,mix,enabled=false,timer,clickBuffer;
// Quietly preload the encoded layers. Only decode after opting into sound.
const clips={};
for(const name of ['undertow','mercury','gel']){
 const bytes=fetch('audio/'+name+'.mp3?v=15').then(r=>{
  if(!r.ok)throw Error('Missing audio: '+name);
  return r.arrayBuffer();
 }).catch(()=>null);
 clips[name]={bytes};
}
let reaper,wetGain,wetPan,wetFilter,wetPlayer,metalPlayer,metalStart=null;
let prevX,prevY,prevTime=-Infinity,travel=0,pressure=0,lastWet=0;
let reaperLevel=0;
// Undertow belongs to the figure. It follows the hand, builds as the
// surface opens and recedes independently of the submerged heartbeat.
function reaperSound(motion,depth){
 if(!reaper)return;
 const level=motion>0?Math.min(1.14,Math.pow(motion,.39)*(.84+.45*depth)):0;
 if(level===reaperLevel)return;
 const at=audio.currentTime;
 reaper.gain.setTargetAtTime(level,at,level>reaperLevel?.105:.37);
 reaperLevel=level;
}
function player(buffer,bus,gain,loop,offset=0){
 const channel=audio.createGain(),source=audio.createBufferSource();
 channel.gain.value=gain;source.buffer=buffer;source.loop=loop;
 source.connect(channel).connect(bus);source.start(audio.currentTime,offset);
 return source;
}
function joinPour(){
 if(metalPlayer||!enabled||metalStart===null||!clips.mercury.buffer)return;
 const elapsed=Math.max(0,(performance.now()-metalStart)*.001);
 if(elapsed<clips.mercury.buffer.duration){
  metalPlayer=player(clips.mercury.buffer,mix,.83,false,elapsed);
 }
}
function startPour(now){
 metalStart=now;
 joinPour();
}
function resetPour(){
 metalStart=null;
 if(metalPlayer){metalPlayer.stop();metalPlayer=null}
}
function startLayers(){
 reaper=audio.createGain();reaper.gain.value=0;reaper.connect(mix);
 wetGain=audio.createGain();wetGain.gain.value=0;
 wetFilter=audio.createBiquadFilter();wetFilter.type='lowpass';wetFilter.frequency.value=800;
 wetPan=audio.createStereoPanner?audio.createStereoPanner():audio.createGain();
 wetFilter.connect(wetGain).connect(wetPan).connect(mix);
 for(const [name,clip] of Object.entries(clips)){
  clip.bytes.then(async bytes=>{
   if(!bytes)return;
   clip.buffer=await audio.decodeAudioData(bytes);
   if(name==='undertow')player(clip.buffer,reaper,1,true);
   if(name==='gel')wetPlayer=player(clip.buffer,wetFilter,1,true);
   if(name==='mercury')joinPour();
  }).catch(()=>console.warn('Audio layer unavailable: '+name));
 }
}
// Measure travel per frame, independent of mouse polling frequency.
function dragSound(x,y,now){
 if(!enabled)return;
 const dist=Math.hypot(x-prevX,y-prevY);
 if(now-prevTime<3900&&dist<Math.max(innerWidth,innerHeight)*.38){
  // Slow trackpads and pens can deliver sparse updates between frames.
  travel+=dist*Math.min(1,Math.sqrt(140/Math.max(1,now-prevTime)));
 }else if(dist>0||!Number.isFinite(dist)){
  travel+=3;
 }
 prevTime=now;prevX=x;prevY=y;
}
function quietDrag(){
 travel=pressure=lastWet=0;prevTime=-Infinity;reaperSound(0,0);
 if(wetGain)wetGain.gain.setTargetAtTime(0,audio.currentTime,.038);
}
function jellySound(dt){
 if(!enabled){travel=0;return}
 const speed=1-Math.exp(-travel/(dt*490));
 travel=0;
 pressure+=(speed-pressure)*(1-Math.exp(-dt/(speed>pressure?.035:.083)));
 reaperSound(pressure<.004?0:pressure,water.volume);
 if(!wetPlayer||(pressure<.004&&!lastWet))return;
 const at=audio.currentTime;
 const amount=pressure<.004?0:Math.pow(pressure,.58)*(.53+.11*water.volume);
 // Smooth the touch but leave a short wet release after the pointer stops.
 wetGain.gain.setTargetAtTime(amount,at,amount>lastWet?.016:.048);
 wetPlayer.playbackRate.setTargetAtTime(.59+.42*pressure-.09*water.volume,at,.063);
 wetFilter.frequency.setTargetAtTime(650+1120*pressure+230*water.volume,at,.044);
 if(wetPan.pan)wetPan.pan.setTargetAtTime(.72*(prevX/innerWidth*2-1),at,.052);
 lastWet=amount;
}

function voice(bus,hz,at,len,gain,end=hz,attack=.048,type='sine',pan=0){
 const o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+len);
 v.gain.setValueAtTime(.00001,at);v.gain.exponentialRampToValueAtTime(gain,at+attack);
 v.gain.exponentialRampToValueAtTime(.00001,at+len);
 o.connect(v);
 if(pan&&audio.createStereoPanner){
  const position=audio.createStereoPanner();position.pan.value=pan;v.connect(position).connect(bus);
 }else v.connect(bus);
 o.start(at);o.stop(at+len+.04);
}
// The audio thread can keep time even if rendering skips a character.
function scheduleTyping(text,start,step){
 for(let i=0;i<text.length;i++){
  if(text[i].trim())typing(text[i],start+(i+1)*step);
 }
}
function typing(ch,at){
 const code=ch.charCodeAt(0);
 const click=audio.createBufferSource(),gain=audio.createGain();
 click.buffer=clickBuffer;click.playbackRate.value=.81+code%10*.04;
 gain.gain.value=.08;click.connect(gain).connect(mix);click.start(at);
 const f=680+(code%7)*81;
 voice(mix,f,at,.045,.039,f*.66,.002,'triangle');
 voice(mix,2.31*f,at,.028,.012,1.95*f,.002);
}
function startSceneSound(){
 if(!enabled)return;
 joinPour();lastGain=-1;
 clearInterval(timer);schedule();timer=setInterval(schedule,1000);
}
function sound(on){
 if(on&&!audio){
  try{
   audio=new AudioContext();mix=audio.createGain();mix.gain.value=0;const limit=audio.createDynamicsCompressor();limit.threshold.value=-8;limit.knee.value=5;limit.ratio.value=8;limit.attack.value=.004;limit.release.value=.22;mix.connect(limit).connect(audio.destination);
   clickBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.018),audio.sampleRate);
   const data=clickBuffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-8*i/data.length);
   startLayers();travelScore();
  }catch{on=false}
 }
 enabled=on;clearInterval(timer);
 if(audio){
  if(on)audio.resume().catch(()=>sound(false));
  mix.gain.setTargetAtTime(on?.82:0,audio.currentTime,on?.018:.043);
  if(on){
   if(stage===2)startSceneSound();
   else scoreBus.gain.setValueAtTime(0,audio.currentTime);
  }
  else{
   quietDrag();for(const v of Object.values(voices))v.g.gain.setTargetAtTime(0,audio.currentTime,.04);scoreBus.gain.setTargetAtTime(0,audio.currentTime,.025);lastGain=-1;
   if(metalPlayer){metalPlayer.stop(audio.currentTime+.24);metalPlayer=null}
  }
 }
 $('sound').setAttribute('aria-pressed',String(on));$('sound').querySelector('span').textContent=on?'Sound on':'Sound off';
}
document.addEventListener('visibilitychange',()=>{if(audio&&enabled){if(document.hidden){
  quietDrag();audio.suspend();
  if(metalPlayer){metalPlayer.stop();metalPlayer=null}
 }else{audio.resume();joinPour()}}});
