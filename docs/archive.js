// Add a work here and provide art/<art>.webp. Demos are optional.
 const works=[
  {name:'NoticeSaathi',art:'notice',question:'How long do I have to reply?',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',question:'What did I breathe on the way here?',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',question:'What happens after I vote?',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
// The flight and the interactive index use the very same DOM elements.
function archiveView(go,enter){
 const room=$('archive'),wall=$('wall'),menu=$('menu'),dialog=$('detail'),sight=$('sight');
 const n=works.length,wrap=i=>((i%n)+n)%n,pad=i=>String(i).padStart(2,'0');
 let target=0,position=0,drag=null,block=0,canOpen=false,hover=-1;
 const src=w=>'art/'+w.art+'.webp';
 const create=(tag,parent,label)=>{
  const el=document.createElement(tag);parent.append(el);if(label)el.textContent=label;return el;
 };
 function highlight(i){
  if(hover===i)return;
  hover=i;
  sight.classList.toggle('lock',i>=0);
  panes.forEach((v,j)=>v.glass.classList.toggle('lit',j===i));
  if(i>=0)cue('focus',.65*(panes[i].glass.getBoundingClientRect().x/innerWidth*2-1));
 }
 function select(i,instant=false){
  if(i!==target)cue('focus',Math.sign(i-target)*.54);
  highlight(-1);target=i;if(instant||calm)position=i
 }
 function open(i){
  if(!canOpen||performance.now()<block)return;
  target+=i-wrap(target);
  highlight(-1);enter();canOpen=false;
 }
 const panes=works.map((w,i)=>{
  const item=create('button',$('selector'),w.name);
  item.onclick=()=>{menu.close();select(i,true);go(archiveStop,true);highlight(i)};
  const glass=create('button',wall);
  glass.className='work '+w.art;
  glass.setAttribute('aria-label',w.name);
  const img=create('img',glass);img.src=src(w);img.decoding='async';img.alt=w.alt||w.name;img.draggable=false;
  const info=create('span',glass);info.className='info';
  create('small',info,pad(i+1)+'  /  '+pad(n));
  create('strong',info,w.name);create('span',info,w.kind);
  const more=create('span',info);more.className='more';
  create('span',more,w.question);
  create('small',more,w.live?'Live site   +   GitHub ↗':'GitHub ↗');
  glass.onpointerenter=e=>{if(canOpen&&!drag&&e.pointerType==='mouse')highlight(i)};
  glass.onpointerleave=()=>{if(hover===i)highlight(-1)};
  glass.onfocus=()=>{if(canOpen)highlight(i)};
  glass.onblur=glass.onpointerleave;
  glass.onclick=()=>open(i);
  return {glass,item}
 });
 $('jump').onclick=()=>{if(!menu.open){menu.showModal();menu.scrollTop=0}};
 $('dismiss').onclick=()=>menu.close();
 $('ending').onclick=()=>{menu.close();go(endStop,true)};
 $('nextSheet').hidden=n<2;
 room.onpointerdown=e=>{
  if(!canOpen||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,start:position,id:e.pointerId};
 };
 room.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
   drag.moved=true;room.setPointerCapture(e.pointerId);highlight(-1)
  }
  if(drag.moved&&n>1){
   position=drag.start-dx/Math.min(410,innerWidth*.48);
   block=performance.now()+300;
  }
 };
 function endDrag(){
  if(drag?.moved){
   const d=position-drag.start;
   select(Math.round(drag.start)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))));
   block=performance.now()+300
  }
  drag=null;
 }
 window.addEventListener('pointerup',endDrag);
 window.addEventListener('pointercancel',endDrag);
 room.addEventListener('wheel',e=>{
  if(canOpen&&Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>12){
   e.stopPropagation();if(performance.now()>block){select(target+Math.sign(e.deltaX));block=performance.now()+430}
  }
 },{passive:true});
 function browse(e){
  if(!canOpen||!['ArrowRight','ArrowLeft'].includes(e.key))return false;
  e.preventDefault();
  if(n>1)select(target+(e.key==='ArrowRight'?1:-1));
  panes[wrap(target)].glass.focus({preventScroll:true});return true
 }
 // Each detail view can include a small hands-on example without changing the timeline.
 function inspect(w){
  const box=$('inspect');box.replaceChildren();
  const examples={
   notice:[['Amount','₹45,500','The amount requested in this sample demand.'],['Form','ASMT-10','A notice asking for clarification about a return.'],['Action','Review','Compare the discrepancies with the return, then prepare a response.']],
   clear:[['15 min','0.5×','Half the time in traffic.'],['30 min','1×','The reference commute.'],['60 min','2×','Twice as much time in traffic.']],
   elected:[['Register','01','Check that your name appears on the electoral roll.'],['Vote','02','Locate your assigned polling station and check the ID requirements.'],['Count','03','Follow the count through to the declared constituency result.']]
  };
  const options=Object.hasOwn(examples,w.art)?examples[w.art]:null;if(!options)return;
  create('small',box,{notice:'Sample notice  /  Select a field',clear:'Travel exposure  /  Fixed air concentration',elected:'Voting guide  /  Select a stage'}[w.art]);
  const bar=create('div',box),readout=create('p',box);
  function set(i){
   const [,value,explain]=options[i];
   readout.replaceChildren();create('b',readout,value+'  ');readout.append(explain);
   [...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  }
  options.forEach(([title],i)=>{create('button',bar,title).onclick=()=>{set(i);cue('focus',i*.45-.45)}});
  readout.setAttribute('aria-live','polite');set(0)
 }
 // A single cover is sufficient. Optional image or video entries extend the reel.
 function reel(w){
  const media=[{file:src(w),alt:w.alt||w.name},...(w.media||[])];
  const controls=$('reel'),image=$('preview'),video=$('clip');
  controls.replaceChildren();
  const expand=$('enlarge');
  function zoom(on){
   image.classList.toggle('zoomed',on);
   expand.setAttribute('aria-pressed',on);
   expand.setAttribute('aria-label',on?'Restore screenshot':'Enlarge screenshot')
  }
  expand.onclick=()=>zoom(!image.classList.contains('zoomed'));
  function display(index){
   const entry=media[index];
   video.pause();video.hidden=!entry.video;expand.hidden=!!entry.video;zoom(false);
   if(entry.video){
    video.src=entry.file;video.setAttribute('aria-label',entry.alt||w.name)
   }else{image.src=entry.file;image.alt=entry.alt||w.name}
   [...controls.children].forEach((b,j)=>b.setAttribute('aria-pressed',index===j))
  }
  if(media.length>1)media.forEach((m,i)=>{create('button',controls,pad(i+1)).onclick=()=>display(i)});
  display(0)
 }
 dialog.addEventListener('close',()=>$('clip').pause());
 function show(){
  const i=wrap(target),w=works[i];
  $('medium').textContent=pad(i+1)+'  /  '+w.kind;$('projectTitle').textContent=w.name;
  $('brief').textContent=w.brief;$('decision').textContent=w.contribution||w.decision||'';
  $('source').hidden=!w.repo;$('source').href='https://github.com/rupakbera21/'+w.repo;
  $('demo').hidden=!w.live;if(w.live)$('demo').href=w.live;
  $('caseQuestion').textContent=w.question;
  $('caseKind').textContent=w.kind;
  $('studies').replaceChildren();
  for(const side of ['left','right']){
   const crop=create('div',$('studies')),photo=create('img',crop);
   photo.src=src(w);photo.alt='';photo.style.objectPosition=side+' center'
  }
  reel(w);
  $('hush').textContent=enabled?'Sound on':'Sound off';
  $('nextSheet').textContent='Next · '+works[wrap(i+1)].name+' →';
  inspect(w);
  if(!dialog.open)dialog.showModal();
  const content=dialog.querySelector('article');
  if(!calm){content.getAnimations({subtree:true}).forEach(a=>{if(a.animationName==='develop'){a.cancel();a.play()}})}
  dialog.scrollTop=0;$('closeSheet').focus({preventScroll:true})
 }
 $('nextSheet').onclick=()=>{select(target+1,true);show()};
 function restoreFocus(){
  panes[wrap(target)].glass.focus({preventScroll:true})
 }
 function reset(){
  room.hidden=true;target=position=0;drag=null;canOpen=false;highlight(-1);
 }
 function layout(x,t,dt,pull,exit,zoom){
  room.hidden=pull<=0||exit>=1;
  if(room.hidden){canOpen=false;return}
  const mobile=W<=H,pi=Math.PI,step=(a,b,v)=>ease((v-a)/(b-a)),mix=(a,b,v)=>a+(b-a)*v;
  const spread=step(10.68,11.65,x),close=ease(zoom);
  if(zoom===1)position=target;
  else if(!drag?.moved&&zoom===0)position+=(target-position)*(calm?1:1-Math.exp(-dt*7));
  if(Math.abs(target-position)<.0005)position=target;
  canOpen=spread>.96&&exit<.12&&zoom===0;
  if(room.inert===canOpen)room.inert=!canOpen;
  const take=step(11.47,11.81,x)*step(.63,.03,exit)*step(.76,.06,close);
  if(!canOpen&&exit>.2&&!menu.open)highlight(-1);
  room.style.setProperty('--index',take);
  sight.style.transform='translate(-50%,-50%) scale('+(.3+.7*take)+') rotate('+(90*(1-take)+position*120)+'deg)';
  const spin=step(9.15,10.91,x)*pi*3.92;
  const M=Math.min(9,n);
  panes.forEach(({glass,item},i)=>{
   let delta=i-position;delta-=Math.round(delta/n)*n;
   const central=wrap(target)===i;
   if(item.getAttribute('aria-current')!==String(central))item.setAttribute('aria-current',central);
   glass.hidden=Math.abs(delta)>M/2;
   if(glass.hidden)return;
   const a=2*pi*delta/M+spin+.73;
   const back=(1-Math.cos(a))*.5;
   const fx=.5+pull*((mobile?.04:.125)+(mobile?.31:.241)*Math.sin(a)),fy=.4+pull*(.12*Math.cos(a)+.055*Math.sin(a));
   // Angles stay continuous at the wrap. Each tile springs from the same
   // moving point before coming to rest on an elliptical orbit.
   const phase=2*pi*delta/M-2.57;
   const k=step(11.36,11.81,x)*step(.78,0,exit)*(1-close);
   const r=k*(1+.23*Math.sin(k*pi));
   const par=(calm?0:.013)*(1+Math.sin(phase+1)*.32);
   const x1=.5+r*((mobile?.294:.313)*Math.cos(phase)+mx*par);
   const y1=.45+r*((mobile?.213:.204)*Math.sin(phase)+my*par+.007*Math.sin(t*.83+i));
   const gather=step(10.61,11.03,x);
   const tx=mix(fx,x1,gather),ty=mix(fy,y1,gather);
   const wide=Math.min(W*(mobile?.52:.335),H*.51)*(1-.57*back);
   const small=Math.min(W*(mobile?.36:.204),H*.261)*Math.min(1,Math.sqrt(4/M));
   const width=(wide*(1-gather)+small*k)*pull;
   const angle=(-58*Math.sin(a)+8*mx)*(1-spread);

   glass.classList.toggle('low',ty>.57);
   glass.style.setProperty("--thumb",width*.626/dpr+"px");
   glass.style.width=width/dpr+'px';
   glass.style.transform='translate3d('+tx*W/dpr+'px,'+ty*H/dpr+'px,0) translate(-50%,-50%) perspective(860px) rotateY('+angle+'deg) rotateZ('+(-9*Math.sin(a)*(1-spread))+'deg)';
   glass.style.setProperty('--depth',back*(1-spread));
   glass.style.opacity=step(0,.12,pull)*step(0,.06,width/small)*(1-step(.73,1,exit))*step(1,.69,close)*(n>M?step(M/2,M/2-.52,Math.abs(delta)):1);
   glass.style.zIndex=hover===i?30:Math.round(18-15*back);
   glass.tabIndex=canOpen?0:-1;
  });
  return {look:Math.sin(spin)}
 }
 return {reset,show,layout,browse,restoreFocus};
}
