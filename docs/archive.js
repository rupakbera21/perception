// Add a work here and provide art/<art>.webp. Demos are optional.
 const works=[
  {name:'NoticeSaathi',art:'notice',question:'How long do I have to reply?',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',question:'What did I breathe on the way here?',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',question:'What happens after I vote?',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
// The windows keep their slots on a curved plane. Only the nearest few decode.
function archiveView(go,enter){
 const room=$('archive'),wall=$('wall'),menu=$('menu'),caption=$('caption'),dialog=$('detail');
 const n=works.length,wrap=i=>((i%n)+n)%n,pad=i=>String(i).padStart(2,'0');
 let target=0,position=0,visible=false,drag=null,block=0,last='',canOpen=false;
 const src=w=>'art/'+w.art+'.webp';
 const create=(tag,parent,label)=>{
  const el=document.createElement(tag);parent.append(el);if(label)el.textContent=label;return el;
 };
 function select(i,instant=false){
  if(n<=2)i=wrap(i);
  if(i!==target)cue('focus',Math.sign(i-target)*.54);
  wall.querySelector('.lit')?.classList.remove('lit');
  target=i;
  if(instant||calm)position=i;
 }
 function open(){
  if(!canOpen||performance.now()<block)return;
  enter();canOpen=false
 }
 const panes=works.map((w,i)=>{
  const item=create('button',$('selector'),w.name);
  item.onclick=()=>{menu.close();select(i,!visible);go(archiveStop,true)};
  const glass=create('button',wall);
  glass.className='glass '+w.art;
  glass.setAttribute('aria-label',w.name);
  const img=create('img',glass);img.alt=w.alt||w.name;img.draggable=false;
  const light=create('i',glass);light.className='signal';
  if(w.art==='clear'&&!calm){
   // Wind parts the haze around the point of interest.
   for(let j=0;j<46;j++){
    const grain=create('b',light);
    grain.style.cssText='top:'+(8+(j*37)%86)+'%;animation-delay:-'+(j*.68)+'s;animation-duration:'+(4+j%5)+'s';
   }
   glass.onpointermove=e=>{
    const box=glass.getBoundingClientRect();
    light.style.setProperty('--breath',(e.clientX-box.left)/box.width*100+'% '+(e.clientY-box.top)/box.height*100+'%');
   }
  }
  create('span',glass,pad(i+1)+'   /   '+w.name);
  const choose=()=>{
   if(drag||!canOpen||performance.now()<block)return;
   if(i!==wrap(target))select(Number(glass.dataset.slot));
  };
  // Keep previews stationary on hover. Click, keys or drag turn the wall.
  glass.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||!canOpen||drag||i===wrap(target))return;
   const w=works[i];$('workName').textContent=w.name;$('question').textContent=w.question||w.kind;
   $('ordinal').textContent='ARCHIVE   /   '+pad(i+1)+' — '+pad(n);
   glass.classList.add('lit');cue('focus',.48*Math.sign(Number(glass.dataset.slot)-target));
   last='';
  };
  glass.onpointerleave=()=>{glass.classList.remove('lit');light.style.removeProperty('--breath');last=''};
  glass.onclick=()=>{if(i===wrap(target))open();else choose()};
  return {glass,img,item};
 });
 $('jump').onclick=()=>{if(!menu.open){menu.showModal();menu.scrollTop=0}};
 $('dismiss').onclick=()=>menu.close();
 $('ending').onclick=()=>{menu.close();go(endStop,true)};
 $('prev').onclick=()=>select(target-1);
 $('next').onclick=()=>select(target+1);
 $('explore').onclick=open;
 $('prev').hidden=$('next').hidden=$('nextSheet').hidden=n<2;
 room.onpointerdown=e=>{
  if(!canOpen||e.target.closest('#caption')||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,start:target,id:e.pointerId};
 };
 room.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
   drag.moved=true;room.setPointerCapture(e.pointerId)
  }
  if(drag.moved&&n>1){
   position=drag.start-dx/Math.min(410,innerWidth*.48);
   block=performance.now()+300;
  }
 };
 function endDrag(e){
  if(drag?.moved){
   const d=position-drag.start;
   select(drag.start+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))));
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
  e.preventDefault();if(n>1)select(target+(e.key==='ArrowRight'?1:-1));return true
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
  reel(w);
  $('hush').textContent=enabled?'Sound on':'Sound off';
  $('nextSheet').textContent='Next · '+works[wrap(i+1)].name+' →';
  inspect(w);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$('closeSheet').focus({preventScroll:true})
 }
 $('nextSheet').onclick=()=>{select(target+1,true);show()};
 function reset(){
  room.hidden=true;target=position=0;last='';drag=null;canOpen=visible=false;
 }
 function layout(x,t,dt,pull,exit,zoom){
  visible=pull>0&&exit<1;
  room.hidden=!visible;
  if(!visible){
   if(canOpen)wall.querySelector('.lit')?.classList.remove('lit');
   canOpen=false;return
  }
  const mobile=W<=H,u=Math.min(W,H);
  if(!drag?.moved)position+=(target-position)*(calm?1:1-Math.exp(-dt*8));
  if(Math.abs(target-position)<.0005)position=target;
  canOpen=pull>.92&&exit<.08&&zoom===0;
  if(room.inert===canOpen)room.inert=!canOpen;
  const active=wrap(target),w=works[active];
  if(last!==w.name&&!wall.querySelector('.lit')){
   $('ordinal').textContent='ARCHIVE   /   '+pad(active+1)+' — '+pad(n);
   $('workName').textContent=w.name;$('question').textContent=w.question||w.kind;
   last=w.name
  }
  const depth=.03+.97*pull,tilt=exit*Math.PI;
  const cx=W*(.5+((mobile?0:.069)+mx*.012)*depth),cy=H*(mobile?.34:.42)+u*.012*my;
  const scale=Math.min(W*(mobile?.72:.445),H*(mobile?.60:.74))*depth;
  const grow=ease(zoom);
  const spread=mobile?.58:.376;
  caption.style.opacity=ease((pull-.72)/.28)*(1-ease(exit*4))*(1-ease(zoom*3));
  caption.style.transform='translateY('+(1-pull)*70+'px)';
  wall.style.opacity=(1-ease(exit*2-1))*ease(pull*5);
  let aim;
  panes.forEach(({glass,img,item},i)=>{
   let delta=i-position;
   if(n>2)delta-=Math.round(delta/n)*n;
   const abs=Math.abs(delta),central=wrap(target)===i;
   if(item.getAttribute('aria-current')!==String(central))item.setAttribute('aria-current',central);
   glass.hidden=abs>1.95;
   if(glass.hidden)return;
   if(!img.hasAttribute('src'))img.src=src(works[i]);
   if(glass.dataset.slot!==String(Math.round(position+delta)))glass.dataset.slot=Math.round(position+delta);
   const weight=ease(1-Math.min(1,abs));
   const width=scale*(.52+.48*weight)*(1+exit*1.15);
   const dx=W*spread*delta*depth;
   const fx=cx+Math.cos(tilt)*dx+W*exit*.85+(cx-W*.5)*exit;
   const fy=cy-u*(.05*(1-weight)+exit*.14);
   const lens=central?grow:0;
   const tw=width*(1-lens)+W*(mobile?.88:.54)*lens;
   const tx=fx*(1-lens)+W*(mobile?.5:.672)*lens+Math.sign(delta)*grow*W*(central?0:.66);
   const ty=fy*(1-lens)+H*.12*lens+tw*.30*lens;
   const angle=(Math.max(-1,Math.min(1,delta))*-32+tilt*180+mx*3)*(1-lens);
   glass.style.width=tw/dpr+'px';glass.style.height=tw*.6/dpr+'px';
   glass.style.transform='translate3d('+tx/dpr+'px,'+ty/dpr+'px,0) translate(-50%,-50%) perspective('+Math.max(350,W/dpr*.76)+'px) rotateY('+angle+'deg) rotateX('+(-my*3*(1-lens))+'deg)';
   glass.style.setProperty('--strength',weight);
   glass.style.opacity=1-ease((abs-1.05)/(n===3?.44:.86));
   glass.style.zIndex=Math.round(weight*10);
   glass.tabIndex=abs<1.24?0:-1;
   if(glass.getAttribute('aria-current')!==String(central))glass.setAttribute('aria-current',central);
   if(central||glass.classList.contains('lit')){
    if(!aim||!central)aim={X:tx-tw*(mobile?.42:.5),Y:ty+tw*(mobile?.3:.12),look:Math.max(-1,Math.min(1,(tx/W-.5)*2))};
   }
  });
  return aim||{X:cx,Y:cy,look:0}
 }
 return {reset,show,layout,browse};
}
