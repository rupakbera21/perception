// Add a work here and provide art/<art>.webp. Demos are optional.
 const works=[
  {name:'NoticeSaathi',art:'notice',question:'How long do I have to reply?',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',question:'What did I breathe on the way here?',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',question:'What happens after I vote?',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
// The flight and the interactive index use the very same DOM elements.
function archiveView(go,enter){
 const room=$('archive'),wall=$('wall'),menu=$('menu'),dialog=$('detail'),sight=$('sight');
 const mode=$('mode'),portal=$('portal'),note=$('indexNote');
 let simple=false,lastSlot=-1;
 function setMode(value){
  const start=panes.map(v=>v.glass.getBoundingClientRect());
  if(value)go(voyage.position);
  simple=value;room.classList.toggle('simple',simple);
  mode.textContent=simple?'← Back to spine':'Enter simple view';
  note.querySelector('span').textContent=simple?'Choose a project':'Scroll to descend';
  highlight(-1);
  if(!calm&&!room.hidden){
   requestAnimationFrame(()=>requestAnimationFrame(()=>panes.forEach(({glass},i)=>{
    const from=start[i],to=glass.getBoundingClientRect();
    const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
    glass.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],{duration:650,easing:'cubic-bezier(.19,.79,.21,1)'})
   })))
  }
 }
 mode.onclick=()=>{cue('fold');setMode(!simple)};
 $('exit').onclick=()=>{setMode(false);go(14.38,true)};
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
  if(!instant&&!simple)go(10.61+2.55*wrap(i)/Math.max(1,n-1));
  if(i!==target)cue('focus',Math.sign(i-target)*.54);
  highlight(-1);target=i;if(instant||calm)position=i
 }
 function open(i){
  if(!canOpen||performance.now()<block)return;
  if(!simple&&Math.abs(i-position)>.4){select(i);return}
  target+=i-wrap(target);
  highlight(-1);enter();canOpen=false;
 }
 const panes=works.map((w,i)=>{
  const item=create('button',$('selector'),w.name);
  item.onclick=()=>{menu.close();select(i,true);go(10.61+2.55*i/Math.max(1,n-1),true);highlight(i)};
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
  if(simple||!canOpen||e.button!==0)return;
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
  if(simple&&e.key==='Escape'){e.preventDefault();setMode(false);return true}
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
  if(!simple)go(10.61+2.55*wrap(target)/Math.max(1,n-1),true);
  panes[wrap(target)].glass.focus({preventScroll:true})
 }
 function reset(){
  room.hidden=portal.hidden=true;setMode(false);target=position=0;drag=null;canOpen=false;highlight(-1);
 }

 function layout(x,t,dt,pull,exit,zoom){
  const visible=x>9.9&&x<13.97;
  room.hidden=!visible;
  portal.hidden=x<10.3||x>13.49||zoom>0;
  if(!visible){if(simple)setMode(false);canOpen=false;lastSlot=-1;return}
  const arrival=ease((x-9.9)/.63)*ease((13.97-x)/.64);
  canOpen=(simple||arrival>.77)&&!zoom;
  const slot=(x-10.61)*Math.max(1,n-1)/2.55;
  if(!drag?.moved&&!simple)position=slot;
  const index=Math.max(0,Math.min(n-1,Math.round(position)));
  if(!zoom&&!simple&&!drag?.moved&&index!==lastSlot){
   if(lastSlot!==-1)cue('focus');
   lastSlot=target=index;
  }
  const mobile=innerWidth<innerHeight;
  room.style.setProperty('--index',simple?1:0);
  room.style.opacity=1-ease((zoom-.72)/.28);
  room.style.transform='scale('+(1+.17*ease(zoom))+')';
  const label=simple?'Selected work ':pad(index+1)+' / '+pad(n)+' ';
  if(note.firstChild.textContent!==label)note.firstChild.textContent=label;
  panes.forEach(({glass,item},i)=>{
   const offset=i-position,theta=offset*1.91;
   const arc=2*Math.PI*i/n-2.61;
   const depth=Math.cos(theta),near=Math.abs(offset);
   const locked=i===hover;
   const appear=arrival*(1-ease((near-1.24)/.85));
   const d=1/(1+.41*(1-depth));
   const drift=calm?0:.009*Math.sin(t*1.03+i);
   let X=.5+Math.sin(theta)*(mobile?.614:.514)*d+mx*.009;
   let Y=.474+offset*(mobile?.222:.247)+drift;
   let size=d*(.32+.68*arrival),yaw=-Math.sin(theta)*43;
   if(simple){
    X=.5+Math.cos(arc)*(mobile?.32:.34)+mx*.024;
    Y=.49+Math.sin(arc)*(mobile?.225:.262)+drift+my*.023;
    size=locked?1.18:1;yaw=mx*6;
   }
   glass.style.opacity=simple?1:appear;
   glass.style.zIndex=simple?(locked?15:2):Math.round(8+5*depth);
   glass.style.transform='translate3d('+X*innerWidth+'px,'+Y*innerHeight+'px,0) translate(-50%,-50%) perspective(1050px) rotateY('+yaw+'deg) rotateX('+(-my*4)+'deg) scale('+size+')';
   glass.inert=!canOpen||(!simple&&near>1.32);
   glass.style.setProperty('--light',simple||locked?.78:.47-.22*(1-depth));
   item.setAttribute('aria-current',String(index===i))
  });
 }
 return {browse,reset,layout,show,restoreFocus,get simple(){return simple}}
}
