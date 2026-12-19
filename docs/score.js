// The sustained chord, bowed metal and percussion share a clock. Travel changes
// their balance, while the air and liquid follow actual camera speed.
let voices={},cueBank={},musicStarted=false,priorDistance=0,lastCue=-10,scoreOrigin=0;
function travelScore(){
 if(musicStarted||!audio)return;
 musicStarted=true;scoreOrigin=audio.currentTime;
 for(const name of ['orbit','flight','air','seal','plunge','leaf']){
  fetch('audio/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>{
   if(['seal','plunge','leaf'].includes(name)){cueBank[name]=buffer;return}
   const g=audio.createGain(),lp=audio.createBiquadFilter(),pan=audio.createStereoPanner?.()||audio.createGain();
   lp.type='lowpass';lp.frequency.value=360;g.gain.value=0;g.connect(lp).connect(pan).connect(mix);
   const source=player(buffer,g,1,true,(audio.currentTime-scoreOrigin)%buffer.duration);
   voices[name]={g,lp,source,pan}
  }).catch(()=>{})
 }
}
function cue(type){
 if(!enabled||!audio||document.hidden)return;
 const a=audio.currentTime;
 if(a-lastCue<.22)return;lastCue=a;
 if(type==='seal'&&cueBank.seal)player(cueBank.seal,mix,.84,false);
 if((type==='melt'||type==='release')&&clips.mercury.buffer){
  const fluid=player(clips.mercury.buffer,mix,.48,false,1.63);
  fluid.playbackRate.value=type==='release'?.78:1.24;
 }
 const hz={seal:73.42,melt:146.83,release:220,portal:55,return:293.66,paper:440}[type];
 voice(mix,hz*2.1,a,.82,.067,hz,.035);
 if(type==='paper'||type==='return'){
  voice(mix,hz*1.5,a+.07,1.15,.021,hz*1.495,.05,'sine',.55)
 }else{
  voice(mix,118,a+.06,1.66,.145,36,.13);
  [2,3,4.01,6].forEach((p,j)=>voice(mix,hz*p,a+.15+j*.065,2.12,.034,hz*p*.997,.08,'sine',j*.41-.62))
 }
}
function journeyAudio(x,speed,r){
 if(!enabled){priorDistance=x;return}
 if(x<.05&&priorDistance<.05)return;
 const a=audio.currentTime;
 const fade=(l,h)=>ease((x-l)/(h-l));
 // Trigger each pass only once on crossing, including reverse travel.
 for(const [mark,name,side] of [[7.89,'plunge',.62],[10.46,'leaf',-1],[12.11,'leaf',1]]){
  if((priorDistance<mark)===(x<mark)||!cueBank[name]||calm||Math.abs(x-priorDistance)>.72)continue;
  const forward=x>priorDistance?1:-1;
  const node=audio.createStereoPanner?.()||audio.createGain();
  if(node.pan){
   node.pan.value=-side*.36*forward;
   node.pan.linearRampToValueAtTime(side*.87*forward,a+.57);
  }
  node.connect(mix);
  const shot=player(cueBank[name],node,name==='plunge'?.91:.73,false);
  shot.playbackRate.value=forward>0?1:.79;
  shot.onended=()=>node.disconnect();
 }
 if(priorDistance<2.51&&x>=2.51&&x<2.95&&!calm){
  // A glass harmonic answers the decoding of the signature.
  voice(mix,659.25,a,.72,.023,657,.018,'sine',-.47);
  voice(mix,987.77,a+.097,1.17,.016,986,.035,'sine',-.21);
 }
 if(x>priorDistance){
  for(const [mark,id] of [[1.06,'melt'],[4.68,'melt'],[7.17,'seal'],[9.06,'portal'],[9.76,'paper'],[11.41,'paper'],[13.06,'paper']]){
   if(priorDistance<mark&&x>=mark){cue(id);break}
  }
 }
 priorDistance=x;
 const pass=fade(7.71,8.84)*(1-fade(8.93,9.6));
 const out=fade(.85,2.42),surge=fade(4.55,6.52)*(1-fade(9,10.3));
 const hover=approach(x).hover;
 const moving=clamp(Math.abs(speed)/1.78),duck=1-.7*r;
 if(x>1.02)exposureSound(.056+.24*out*(1-.65*surge)*(1-r));
 const bus=(name,gain,frequency,position)=>{
  const v=voices[name];if(!v)return;
  v.g.gain.setTargetAtTime(gain,a,.115);
  v.lp.frequency.setTargetAtTime(frequency,a,.14);
  if(v.pan.pan)v.pan.pan.setTargetAtTime(position,a,.08)
 };
 bus('orbit',out*(.76-.22*surge)*duck,460+out*4600*(1-.8*r),.2*Math.sin(x*2.86));
 bus('flight',(surge*.88+.28*fade(9.5,10.3))*duck*(1-.77*pass)*(1-.72*hover),800+notch(x)*6100,-.15*Math.sin(x*2.86));
 bus('air',out*(.044+.49*moving+.14*surge+.32*pass)*duck*(1-.65*hover),440+3800*moving+7100*pass,.64*Math.sin((x-2.86)*2.72)*(1-pass)+pass*.63*Math.sin(fade(7.72,9.25)*Math.PI*2));
 function notch(p){return .5+.5*Math.cos(p*3)}
 if(voices.air)voices.air.source.playbackRate.setTargetAtTime(.65+.55*moving+surge*.24+pass*.67,a,.08);
}
