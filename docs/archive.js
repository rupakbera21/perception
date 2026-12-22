// Add a work here and provide art/covers/<art>.webp. Demos are optional.
 const works=[
  {group:'Apps',demo:true,name:'NoticeSaathi',art:'notice',question:'How long do I have to reply?',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {group:'Apps',demo:true,name:'Clearday',art:'clear',question:'What did I breathe on the way here?',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {group:'Apps',demo:true,name:'ElectED',art:'elected',question:'What happens after I vote?',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'},
  {"name": "MediRadar", "art": "mediradar", "kind": "Supply simulation", "repo": "mediradar", "question": "Which facility needs stock first?", "brief": "MediRadar models medicine shortages across a simulated network of facilities.", "decision": "Compare stock, transfer times and priority classes before making a simulated allocation. All facilities and orders are synthetic.", "group": "Apps"},
  {"name": "CarbonLens", "art": "carbonlens", "kind": "Climate tools", "repo": "carbonlens-promptwars", "question": "Which habits leave the biggest footprint?", "brief": "A personal tracker for understanding carbon emissions from everyday activities.", "decision": "Start with an estimate of your footprint, then compare changes you could make to reduce it.", "group": "Apps"},
  {"name": "PitchPulse", "art": "pitchpulse", "kind": "Stadium experience", "repo": "PitchPulse", "question": "What does a match look like backstage?", "brief": "One World Cup stadium seen through the eyes of fans and the operations team.", "decision": "Fans can follow the schedule. A separate view gives the people running the event their own set of controls.", "group": "Apps"},
  {"name": "Lexplain", "art": "lexplain", "kind": "Document intelligence", "repo": "lexplain", "question": "What does this clause mean?", "brief": "A reading companion for legal documents that explains dense passages in plain language.", "decision": "Follow the language of the original document alongside an AI explanation of its terms.", "group": "Apps"},
  {"name": "Gatherly", "art": "gatherly", "kind": "Event planning", "repo": "gatherly", "question": "Where should the budget go?", "brief": "Describe a wedding, birthday or community event and turn it into a plan.", "decision": "Gemini extracts the details from a description. Budget calculations stay in code so that changing one allocation updates the totals.", "group": "Apps"},
  {"name": "Redrob Ranker", "art": "redrob-ranker", "kind": "Machine learning", "repo": "redrob-ranker-submission", "question": "Who fits the role?", "brief": "A two-stage candidate ranking system for a senior AI engineering position.", "decision": "The ranking combines sentence embeddings with more than 30 structured signals to compare experience with the requirements of the role.", "group": "Apps"},
  {"name": "Techfest 2026", "art": "techfest-2026", "kind": "Event website", "repo": "techfest-2026-landing", "question": "How do you introduce a festival?", "brief": "A landing page for Techfest 2026 at IIT Bombay.", "decision": "The opening screen sets the tone for the festival and gives visitors a place to start exploring the event.", "group": "Web"},
  {"name": "Perception", "art": "perception", "kind": "Interactive portfolio", "repo": "perception", "question": "Can distance change what you hear?", "brief": "The space portfolio you’re exploring brings the work together along a single descent.", "decision": "WebGL shapes liquid mercury, while the Web Audio mix responds to depth. Every stop on the spine shares its project data with the radial directory.", "group": "Web"},
  {"name": "Premier", "art": "premier", "kind": "Model agency", "repo": "Premier-Model-Agency", "question": "What makes a portrait stand out?", "brief": "A model agency website built around photography.", "decision": "CSS Grid and Flexbox let the portraits and type occupy different proportions of the page.", "group": "Web"},
  {"name": "Trendline", "art": "trendline", "kind": "Eyewear store", "repo": "Trendline", "question": "How does a frame change a face?", "brief": "An eyewear shopping page built with HTML and CSS.", "decision": "A flexible grid pairs product imagery with collection navigation at different screen widths.", "group": "Web"},
  {"name": "A Cotton Weave", "art": "a-cotton-weave", "kind": "Product design", "repo": "A-Cotton-Weave", "question": "How do you show texture on screen?", "brief": "A fashion shopping page that puts the material at the center of the composition.", "decision": "Product details sit next to a large photograph, with the layout adapting through Grid and Flexbox.", "group": "Web"},
  {"name": "Shop Jacket", "art": "shop-jacket", "kind": "Fashion store", "repo": "Shop-Jacket", "question": "What belongs beside the product?", "brief": "An online jacket shopping page exploring hierarchy and scale.", "decision": "A responsive HTML and CSS layout separates product information from editorial photography.", "group": "Web"},
  {"name": "Fashion Portfolio", "art": "fashion-portfolio", "kind": "Editorial design", "repo": "Fashion-Portfolio-Landing-Page", "question": "Where should the eye land first?", "brief": "A responsive fashion portfolio presented as a single landing page.", "decision": "Typography and image placement share a CSS grid that adapts as the viewport changes.", "group": "Web"},
  {"name": "Indian Cars", "art": "indian-cars", "kind": "Market analysis", "repo": "Indian-Cars", "question": "Which cars are people buying?", "brief": "An exploration of India’s passenger car market and the differences between models.", "decision": "The dataset contains 141 columns. Charts bring selected vehicle specifications and sales patterns into view.", "group": "Data"},
  {"name": "Fitbit", "art": "fitbit", "kind": "Activity analysis", "repo": "FitBit-Fitness-Tracker-Analysis", "question": "What makes an active day?", "brief": "A study of personal activity records shared by 30 Fitbit users.", "decision": "The analysis looks at survey participants’ recorded activity. The findings describe this sample of volunteers.", "group": "Data"},
  {"name": "Bike Buyers", "art": "bike-buyers", "kind": "Dashboard", "repo": "Bike-Buyers-Dashboard-Project", "question": "Who buys a bicycle?", "brief": "A Google Sheets dashboard for exploring purchase decisions across 1,000 customer records.", "decision": "Compare purchase outcomes with factors such as income and marital status using the same underlying data.", "group": "Data"},
  {"name": "World Bank Data", "art": "world-bank-data", "kind": "Data visualization", "repo": "World-Bank-Data", "question": "How do countries change over time?", "brief": "A visualization study inspired by Hans Rosling’s presentation of global statistics.", "decision": "Python charts compare measures including life expectancy, fertility and population across countries.", "group": "Data"},
  {"name": "Superstore Sales", "art": "superstore-sales", "kind": "Retail analysis", "repo": "Super-Store-Sales", "question": "Where do sales patterns repeat?", "brief": "Four years of transactions from a global retailer form the basis of this study.", "decision": "Exploratory analysis looks for relationships between sales, product groups and time.", "group": "Data"},
  {"name": "Data Cleaning", "art": "data-cleaning", "kind": "Data preparation", "repo": "Data-Cleaning", "question": "What needs fixing before analysis?", "brief": "Two data preparation exercises, including a dataset of Chipotle orders.", "decision": "The notebooks use pandas to inspect and clean values before further analysis.", "group": "Data"},
  {"name": "SQL Murder Mystery", "art": "sql-murder-mystery", "kind": "SQL investigation", "repo": "SQL_Murder_Mystery", "question": "Who did it in SQL City?", "brief": "A detective puzzle that starts with a crime report from January 15, 2018.", "decision": "Follow clues across tables, join records and narrow the list of suspects one query at a time.", "group": "Code"},
  {"name": "Book Scraper", "art": "book-scraper", "kind": "Web scraping", "repo": "Web-Scraping", "question": "How do pages become a dataset?", "brief": "A Python script that collects book information from multiple catalog pages.", "decision": "Requests retrieves the pages. BeautifulSoup extracts the book details and organizes them for analysis.", "group": "Code"},
  {"name": "Leap Froggies", "art": "leap-froggies", "kind": "Puzzle game", "repo": "Leap-Froggies-Game", "question": "Can the frogs trade places?", "brief": "Two groups of frogs share a single empty space in this console puzzle.", "decision": "Move forward one space or jump over a frog facing the other way. The goal is to swap the two groups.", "group": "Code"},
  {"name": "Simple Interest", "art": "simple-interest", "kind": "Calculator", "repo": "github-final-project", "question": "How much interest accrues?", "brief": "A calculator for simple interest given an initial amount, annual rate and duration.", "decision": "Multiply the principal by the annual rate expressed as a fraction and the number of years. The calculation uses the original principal throughout.", "group": "Code"},
  {"name": "Intro to Git", "art": "intro-to-git", "kind": "Version control", "repo": "jbbmo-Introduction-to-Git-and-GitHub", "question": "What goes into a first repository?", "brief": "An introductory Git and GitHub exercise built around a simple interest calculator.", "decision": "The repository documents the three inputs and the expected output so that a reader can check the calculation.", "group": "Code"}
 ];
// The flight and the interactive index use the very same DOM elements.
function archiveView(go,enter,depart){
 const room=$('archive'),wall=$('wall'),menu=$('menu'),dialog=$('detail'),sight=$('sight');
 const mode=$('mode'),portal=$('portal'),note=$('indexNote');
 const browseBar=$('browseWork'),prev=$('prevWork'),next=$('nextWork');
 let simple=false,lastSlot=-1;
 prev.onclick=()=>select(Math.max(0,target-1));
 next.onclick=()=>select(Math.min(n-1,target+1));
 $('viewWork').onclick=()=>open(target);
 function setMode(value){
  if(value===simple)return;
  if(value)go(Math.min(13.16,Math.max(10.61,voyage.position)));
  else if(simple&&voyage.position>10&&voyage.position<13.6)go(10.61+2.55*wrap(target)/Math.max(1,n-1),true);
  simple=value;room.classList.toggle('simple',simple);
  mode.textContent=simple?'3D gallery':'Category view';
  note.querySelector('span').textContent=simple?'Filter projects':'Browse projects';
  highlight(-1);dial.reset();
  if(!calm&&simple){
   room.animate([{opacity:.1},{opacity:1}],{duration:320});
   panes.forEach(({glass},i)=>glass.animate([
    {translate:(i%2?-1:1)*innerWidth*.2+'px 0',scale:.32,opacity:0},
    {translate:'0 0',scale:1,opacity:1}
   ],{duration:580,delay:i*10,fill:'backwards',easing:'cubic-bezier(.19,.84,.2,1)'}));
  }
 }
 mode.onclick=()=>{cue('fold');setMode(!simple)};
 $('exit').onclick=()=>{setMode(false);depart()};
 const n=works.length,wrap=i=>((i%n)+n)%n,pad=i=>String(i).padStart(2,'0');
 let target=0,position=0,drag=null,block=0,canOpen=false,hover=-1;
 const cover=w=>w.cover||'art/covers/'+w.art+'.webp';
 const src=w=>w.demo?'art/'+w.art+'.webp':cover(w);
 const create=(tag,parent,label)=>{
  const el=document.createElement(tag);parent.append(el);if(label)el.textContent=label;return el;
 };
 let dismissTimer;
 function highlight(i){
  clearTimeout(dismissTimer);
  if(hover===i)return;
  hover=i;dial.describe(simple?i:-1);
  sight.classList.toggle('lock',i>=0);
  panes.forEach((v,j)=>v.glass.classList.toggle('lit',j===i));
  if(i>=0)cue('focus',.65*(panes[i].glass.getBoundingClientRect().x/innerWidth*2-1));
 }
 function select(i,instant=false){
  i=wrap(i);
  if(!instant&&!simple)go(10.61+2.55*wrap(i)/Math.max(1,n-1));
  if(i!==target)cue('focus',Math.sign(i-target)*.54);
  highlight(-1);target=i;if(instant||calm)position=i
 }
 function open(i){
  if(!canOpen||performance.now()<block)return;
  if(!simple&&Math.abs(i-position)>.4){select(i);return}
  target=i;
  highlight(-1);enter();canOpen=false;
 }
 const panes=works.map((w,i)=>{
  const item=create('button',$('selector'),w.name);
  const thumb=create('img',item);thumb.loading='lazy';thumb.src=cover(w);thumb.alt='';item.prepend(thumb);
  item.onclick=()=>{menu.close();select(i,true);go(10.61+2.55*i/Math.max(1,n-1),true);highlight(i)};
  const glass=create('button',wall);
  glass.className='work '+w.art;
  glass.setAttribute('aria-label',w.name);
  const img=create('img',glass);img.fetchPriority='low';img.src=cover(w);img.decoding='async';img.alt='';img.draggable=false;
  const info=create('span',glass);info.className='info';
  create('small',info,pad(i+1)+'  /  '+pad(n));
  glass.style.setProperty('--type',Math.min(10,151/w.name.length)+'cqw');
  create('strong',info,w.name);create('span',info,w.kind);
  const more=create('span',info);more.className='more';
  create('span',more,w.question);
  create('small',more,w.live?'Live site   +   GitHub ↗':'GitHub ↗');
  glass.onpointerenter=e=>{if(canOpen&&!drag&&e.pointerType==='mouse')highlight(i)};
  glass.onpointerleave=()=>{
   if(hover!==i)return;
   if(simple)dismissTimer=setTimeout(()=>highlight(-1),145);
   else highlight(-1)
  };
  glass.onfocus=()=>{if(canOpen)highlight(i)};
  glass.onblur=glass.onpointerleave;
  glass.onclick=()=>open(i);
  return {glass,item}
 });
 const dial=directory(room,panes,highlight,create,label=>{
  cue('fold');setMode(false);
  if(label==='About')go(2.97,true);
  if(label==='Contact')go(endStop,true)
 });
 dial.pop.onpointerenter=()=>clearTimeout(dismissTimer);
 dial.pop.onpointerleave=()=>highlight(-1);
 dial.pop.onpointerdown=e=>e.preventDefault();
 dial.pop.onclick=()=>{if(hover>=0)open(hover)};
 $('jump').onclick=()=>{if(!menu.open){menu.showModal();menu.scrollTop=0}};
 // Opt in to a cross-document snapshot only for the owner shortcut.
 let ownerSheet;
 $('north').onclick=()=>{
  if($('north').disabled)return;
  $('north').disabled=true;cue('enter');
  const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(animate&&'onpagereveal' in window){
   ownerSheet=document.createElement('style');
   ownerSheet.textContent='@view-transition{navigation:auto}';
   document.head.append(ownerSheet)
  }
  location.assign(animate?'core.html#north':'core.html')
 };
 addEventListener('pageshow',()=>{ownerSheet?.remove();$('north').disabled=false});
 $('dismiss').onclick=()=>menu.close();
 $('ending').onclick=()=>{menu.close();go(endStop,true)};
 $('nextSheet').hidden=n<2;
 room.onpointerdown=e=>{
  if(simple||!canOpen||e.button!==0||browseBar.contains(e.target))return;
  drag={x:e.clientX,y:e.clientY,start:position,id:e.pointerId};
 };
 room.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
   drag.moved=true;room.setPointerCapture(e.pointerId);highlight(-1)
  }
  if(drag.moved&&n>1){
   position=Math.max(0,Math.min(n-1,drag.start-dx/Math.min(410,innerWidth*.48)));
   block=performance.now()+300;
  }
 };
 function endDrag(){
  if(drag?.moved){
   const d=position-drag.start;
   select(Math.max(0,Math.min(n-1,Math.round(drag.start)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))))));
   block=performance.now()+300
  }
  drag=null;
 }
 window.addEventListener('pointerup',endDrag);
 window.addEventListener('pointercancel',endDrag);
 room.addEventListener('wheel',e=>{
  if(!simple&&canOpen&&Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>12){
   e.stopPropagation();if(performance.now()>block){select(Math.min(n-1,Math.max(0,target+Math.sign(e.deltaX))));block=performance.now()+430}
  }
 },{passive:true});
 function browse(e){
  if(simple&&e.key==='Escape'){e.preventDefault();setMode(false);return true}
  if(!canOpen||!['ArrowRight','ArrowLeft'].includes(e.key))return false;
  e.preventDefault();
  const delta=e.key==='ArrowRight'?1:-1;
  if(simple){
   const list=dial.indices,k=list.indexOf(hover>=0?hover:target);
   select(list[(Math.max(0,k)+delta+list.length)%list.length]);
  }else select(Math.max(0,Math.min(n-1,target+delta)));
  if(simple)panes[target].glass.scrollIntoView({block:'nearest'});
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
  window.dispatchEvent(new CustomEvent('projectview',{detail:w.art}));
  dialog.style.setProperty('--heading',Math.min(9,113/w.name.length)+'vw');
  $('medium').textContent=pad(i+1)+'  /  '+w.kind;$('projectTitle').textContent=w.name;
  $('brief').textContent=w.brief;$('decision').textContent=w.contribution||w.decision||'';
  $('source').hidden=!w.repo;$('source').href='https://github.com/'+(w.repo?.includes('/')?w.repo:'rupakbera21/'+w.repo);
  $('demo').hidden=!w.live;if(w.live)$('demo').href=w.live;
  $('caseQuestion').textContent=w.question;
  const context={
   notice:'A taxpayer opening a notice needs to know three things first. What’s due, when is it due, and where does the notice say so? The breakdown keeps the original document in reach while you check each figure.',
   clear:'An air quality reading describes a place. A commute takes you through it. The example isolates time so you can see what a shorter trip changes at the same concentration.',
   elected:'Registration, polling and counting involve different decisions. Splitting them into stages lets a first-time voter start with the question they have today.'
  };
  $('challenge').hidden=!context[w.art];
  $('challenge').querySelector('p').textContent=context[w.art]||'';
  const related=$('related');related.replaceChildren();
  const peers=works.map((v,k)=>k).filter(k=>k!==i&&works[k].group===w.group&&(!simple||dial.indices.includes(k)));
  $('caseKind').textContent=peers.length?'More in '+w.group:w.kind;
  for(const k of peers.slice(0,3)){
   create('button',related,works[k].name+' ↗').onclick=()=>{select(k,true);show()}
  }
  $('studies').replaceChildren();
  $('studies').hidden=$('inspect').parentElement.hidden=!w.demo;
  if(w.demo)for(const side of ['left','right']){
   const crop=create('div',$('studies')),photo=create('img',crop);
   photo.src=src(w);photo.alt='';photo.style.objectPosition=side+' center'
  }
  reel(w);
  $('hush').textContent=enabled?'Sound on':'Sound off';
  $('nextSheet').textContent='Next · '+works[nextIndex()].name+' →';
  inspect(w);
  if(!dialog.open)dialog.showModal();
  const content=dialog.querySelector('article');
  if(!calm){
   content.getAnimations({subtree:true}).forEach(a=>{if(a.animationName==='develop'){a.cancel();a.play()}});
   for(const [i,el] of [ $('projectTitle'),$('medium'),$('brief'),$('caseQuestion') ].entries()){
    el.animate([{transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}],
      {duration:540,delay:i*66,fill:'backwards',easing:'cubic-bezier(.19,.81,.21,1)'})
   }
  }
  dialog.scrollTop=0;$('closeSheet').focus({preventScroll:true})
 }
 function nextIndex(){
  if(!simple)return wrap(target+1);
  const list=dial.indices;
  return list[(list.indexOf(target)+1)%list.length]
 }
 $('nextSheet').onclick=()=>{select(nextIndex(),true);show()};
 function restoreFocus(){
  if(!simple){
   go(10.61+2.55*wrap(target)/Math.max(1,n-1),true);
   mode.focus({preventScroll:true});
   return
  }
  if(simple)panes[wrap(target)].glass.scrollIntoView({block:'nearest'});
  panes[wrap(target)].glass.focus({preventScroll:true})
 }
 function reset(){
  setMode(false);room.hidden=portal.hidden=true;target=position=0;drag=null;canOpen=false;highlight(-1);
 }

 function itemState(i,current){
  panes[i].item.setAttribute('aria-current',String(current));
  if(current)$('viewWork').setAttribute('aria-label','View project · '+works[i].name);
 }
 function layout(x,t,dt,pull,exit,zoom,departure=null){
  const visible=x>9.9&&x<13.97;
  room.hidden=!visible;
  portal.hidden=x<10.3||x>13.49||zoom>0;
  if(!visible){if(simple)setMode(false);canOpen=false;if(lastSlot>=0)itemState(lastSlot,false);lastSlot=-1;return}
  const arrival=ease((x-9.9)/.63)*ease((13.97-x)/.64);
  canOpen=(simple||arrival>.77)&&!zoom;
  browseBar.hidden=simple||!canOpen;
  const slot=x<10.61?(x-10.61)*1.15:x>13.16?n-1+(x-13.16)*1.15:(x-10.61)*Math.max(1,n-1)/2.55;
  if(!drag?.moved&&!simple)position=departure===null?slot:clamp((departure-10.61)/2.55)*(n-1);
  if(departure!==null){portal.hidden=true;canOpen=false;browseBar.hidden=true}
  const index=Math.max(0,Math.min(n-1,Math.round(position)));
  if(!zoom&&!simple&&!drag?.moved&&index!==lastSlot){
   if(lastSlot!==-1)cue('focus',Math.sign(index-lastSlot)*.42);
   prev.disabled=index===0;next.disabled=index===n-1;
   if(lastSlot>=0)itemState(lastSlot,false);
   itemState(index,true);
   lastSlot=target=index;
  }
  const mobile=innerWidth<innerHeight;
  room.style.setProperty('--index',simple?1:0);
  note.style.visibility=!simple&&arrival<.77?"hidden":"";
  room.style.opacity=simple?1-ease((zoom-.72)/.28):1;
  room.style.transform='scale('+(1+.17*ease(zoom))+')';
  if(simple){
   dial.tick(dt);
   const list=dial.indices;
   const compact=innerWidth<830||innerHeight<540;
   for(const [j,i] of list.entries()){
    const el=panes[i].glass;
    el.style.filter='';el.style.setProperty('--light',1);el.inert=!canOpen;el.style.opacity=1;el.style.zIndex=i===hover?4:1;
    const [x,y]=placement(j,list.length);
    el.style.transform=compact?'none':'translate3d('+innerWidth*x+'px,'+innerHeight*y+'px,0) translate(-50%,-50%)';
   }
   return
  }
  const label=pad(index+1)+' / '+pad(n)+' ';
  if(note.firstChild.textContent!==label)note.firstChild.textContent=label;
  panes.forEach(({glass,item},i)=>{
   const offset=i-position,theta=offset*1.91;

   const depth=Math.cos(theta),near=Math.abs(offset);
   const locked=i===hover;
   if(glass.hidden!==(near>2.15))glass.hidden=near>2.15;
   if(glass.hidden)return;
   const appear=1-ease((near-1.24)/.85);
   const d=1/(1+.41*(1-depth));
   const drift=calm?0:.009*Math.sin(t*1.03+i);
   let X=.5+Math.sin(theta)*(mobile?.614:.514)*d+mx*.009;
   let Y=.474+offset*(mobile?.222:.247)+drift+1.42*(1-arrival);
   let size=d*(.32+.68*arrival),yaw=-Math.sin(theta)*43;
   // Follow the selected work out of the helix as the other planes fall away.
   const focus=ease(zoom),selected=i===target;
   if(selected){
    X+=(.5-X)*focus;Y+=(.5-Y)*focus;
    yaw*=1-focus;size+=(1.66-size)*focus
   }
   glass.style.opacity=appear*(selected?1:1-focus);
   const blur=calm||locked||quality.level===0?0:2.8*ease((near-.36)/1.12);
   glass.style.filter=blur>.1?'blur('+blur.toFixed(1)+'px)':'';
   glass.style.setProperty('--plane',String(Math.min(1,near)));
   glass.style.zIndex=Math.round(8+5*depth);
   glass.style.transform='translate3d('+X*innerWidth+'px,'+Y*innerHeight+'px,0) translate(-50%,-50%) perspective(1050px) rotateY('+yaw+'deg) rotateX('+(-my*4)+'deg) scale('+size+')';
   glass.inert=!canOpen||near>1.32;
   glass.style.setProperty('--light',locked?.94:.81-.24*(1-depth));
  });
 }
 return {browse,reset,layout,show,restoreFocus,get simple(){return simple}}
}
