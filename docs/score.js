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
 for(const name of ['air','seal','plunge','scatter']){
  fetch('audio/'+name+'.mp3?v=15').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>{
   if(name!=='air'){cueBank[name]=buffer;return}
   const g=audio.createGain(),lp=audio.createBiquadFilter(),pan=audio.createStereoPanner?.()||audio.createGain();
   lp.type='lowpass';g.gain.value=0;g.connect(lp).connect(pan).connect(mix);
   voices.air={g,lp,pan,source:player(buffer,g,1,true)}
  }).catch(()=>{})
 }
}
// No pitched chimes. Use the liquid recording, dry clicks and moving air.
let lastTexture=-1,lateDucking=0;
function cue(type,side=0){
 if(!enabled||!audio||document.hidden)return;
 const a=audio.currentTime;
 if(type==='focus'&&a-lastCue<.09)return;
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
 if(bus.pan){bus.pan.value=pan;bus.pan.linearRampToValueAtTime(-pan,a+.88/rate)}
 s.onended=()=>bus.disconnect();
 lateDucking=a+(type==='launch'?.96:.47)
}
const accents=[[.44,'melt'],[2.28,'eyes'],[3.46,'orbit'],[4.88,'melt'],[5.91,'orbit'],[6.97,'seal'],
 [7.95,'launch'],[9.41,'archive'],[10.75,'fold'],[11.42,'focus'],[12.94,'fold'],[13.92,'eyes'],[15.29,'pulse'],[15.72,'reform']];
function journeyAudio(x,speed,zoom,skip=false){
 if(!enabled){priorDistance=x;return}
 const a=audio.currentTime;
 const fade=(l,h)=>ease((x-l)/(h-l));
 if(!skip&&!calm&&x>priorDistance&&x-priorDistance<.65){
  for(const [mark,id] of accents)if(priorDistance<mark&&x>=mark){cue(id);break}
 }
 priorDistance=x;
 const pass=fade(7.65,8.74)*fade(9.74,9.03),moving=calm?0:clamp(Math.abs(speed)/.68);
 const depth=x<=1.02?Math.max(water.volume,pressure*.77):0;
 const hush=fade(12.85,13.85)*fade(16.31,15.28);
 const shelf=fade(10.42,11.5)*fade(13.21,12.77);
 const intro=metalStart===null?1:ease(((performance.now()-metalStart)/1000-2.3)/3.4);
 const expand=fade(1.67,2.95);
 const level=(.50+.24*expand+.13*pass-.27*shelf)*(1-.88*depth)*(1-.39*zoom)*(1-.85*hush)*intro*(a<lateDucking?.66:1);
 const cutoff=520+(2700+12700*expand)*(1-.88*depth)*(1-.68*zoom)*(1-.967*hush)*(1-.53*shelf);
 if(Math.abs(lastGain-level)>.003||Math.abs(lastTexture-cutoff)>19){
  lastGain=level;lastTexture=cutoff;
  scoreBus.gain.setTargetAtTime(level,a,a<lateDucking?.047:.23);
  scoreFilter.frequency.setTargetAtTime(cutoff,a,.135)
 }
 const v=voices.air;
 if(!v)return;
 const forward=Math.sign(speed);
 v.g.gain.setTargetAtTime(fade(.15,1.83)*(.23*moving+.49*pass+.085*hush)*(1-zoom),a,.128);
 v.lp.frequency.setTargetAtTime(290+2750*moving+5700*pass,a,.15);
 if(v.pan.pan)v.pan.pan.setTargetAtTime(.66*Math.sin((x-2.86)*2.72)*forward,a,.12);
 v.source.playbackRate.setTargetAtTime(.57+.52*moving+pass*.67,a,.11)
}
