// Suggested questions and typed queries use the same local responses.
const topics={
 bio:['Who are you?', 'I’m Rupak Bera, a creative designer and computer science student. I build interactive experiences for the web.', 'study','build'],
 build:['What do you build?', 'I build interactive websites and practical tools. Two questions behind my projects are “When do I need to reply to this notice?” and “What did I breathe on my commute?”', 'notice','clear'],
 space:['Why space?', 'Distance changes what you notice. From far away, the gate is a speck of light. Cross it and you can pick out individual projects suspended around the spine.', 'gate','spine'],
 tech:['How did you build this?', 'I used JavaScript to connect scrolling to the camera, WebGL to draw the liquid metal and stars, and Web Audio to change the music as you dive.', 'sound','metal'],
 contact:['How can we collaborate?', 'Open Let’s talk to find me on GitHub as @rupakbera21. For a project idea, tell me who it’s for and what you’d like them to do.', 'build','projects'],
 study:['What do you study?', 'I’m pursuing an M.Sc. in Computer Science at St. Xavier’s University in Kolkata. Here you can see how I bring programming and visual design together.', 'tech','data'],
 spine:['Why a spine?', 'The spine holds the collection together. As you descend, each turn brings a different project within reach. Drag sideways to look around one level.', 'simple','projects'],
 sound:['How does sound work?', 'As you cross the gate, a filter softens the high frequencies in the music. The low hum becomes clearer, like hearing a song from underwater. Listen for the treble returning on the way out.', 'gate','tech'],
 metal:['Why mercury?', 'I wanted one material to carry my identity through the journey. The silver in my initials travels up the character and returns to form the monogram here.', 'face','thread'],
 gate:['What’s inside the gate?', 'The violet light in the doorway fills the space around the archive. The little particles drifting past the spine help you feel how far you’ve moved.', 'spine','thread'],
 thread:['Why the red thread?', 'It gives you a landmark in open space. You can see the next bend light up before the camera reaches it.', 'space','metal'],
 face:['What’s under the glass?', 'Rub the portrait to reveal the machinery behind it. Stop moving and the glass slowly seals itself. With sound enabled, your browser can read these answers aloud.', 'sound','contact'],
 simple:['How do I browse faster?', 'Select Category view in the gallery. Tap a category or drag the center dot to it. Select 3D gallery to continue from the same project.', 'projects','spine'],
 projects:['How many projects are there?', 'There are '+works.length+' public projects in the archive. Ask about any one by name, or choose a starting point below.', 'apps','data'],
 apps:['Which apps can I try?', 'NoticeSaathi helps unpack GST notices. ElectED walks you through the Indian electoral process. Both have live versions linked from their projects.', 'notice','elected'],
 data:['Any data projects?', 'I’ve explored how daily activity varies in Fitbit records and how purchase patterns differ between groups of bike buyers.', 'fitbit','bike-buyers'],
 unknown:['', 'I can answer questions about my background, the effects here and the public projects in the archive. Try typing a project name.', 'bio','projects']
};
const starters=[
 ['bio','build','space','notice','tech','contact'],
 ['study','spine','clear','elected','sound','metal']
];
const details={decision:'How does it work?',question:'What inspired it?',related:'Any similar projects?'};
function labelFor(id){
 return topics[id]?.[0]||details[id]||'What’s '+(works.find(w=>w.art===id)?.name||'available')+'?'
}
function answer(text,previous=null,selected=null){
 const q=text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 if(!selected&&q)selected=Object.keys(topics).find(k=>topics[k][0].toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()===q);
 const compact=q.replaceAll(' ','');
 const find=art=>works.find(w=>w.art===art);
 let work=selected?find(selected):works.find(w=>compact.includes(w.name.toLowerCase().replace(/[^a-z0-9]/g,'')));
 let id=selected;
 if(!id&&!work){
  if(/gst|notice|tax/.test(q))work=find('notice');
  else if(/pollution|air quality|commute/.test(q))work=find('clear');
  else if(/vot|election/.test(q))work=find('elected');
  else if(/contact|reach|hire|github|email|work together|collab/.test(q))id='contact';
  else if(/how.*(build|make).*this/.test(q))id='tech';
  else if(/what do you (build|make)/.test(q))id='build';
  else if(/sound|music|audio|hear/.test(q))id='sound';
  else if(/thread|crimson|red line/.test(q))id='thread';
  else if(/mercury|metal|monogram/.test(q))id='metal';
  else if(/portrait|glass|face/.test(q))id='face';
  else if(/portal|gate/.test(q))id='gate';
  else if(/simple view|category view|3d gallery|browse|filter/.test(q))id='simple';
  else if(/spine|backbone/.test(q))id='spine';
  else if(/space|theme/.test(q))id='space';
  else if(/educat|study|college|university|background|student|degree/.test(q))id='study';
  else if(/data|analytics/.test(q))id='data';
  else if(/apps/.test(q))id='apps';
  else if(previous&&/similar|another|related|how|why|inspir|idea|problem|features?|tell me more|what else/.test(q))work=previous;
  else if(/design|inspir|stack|tool|code|built|tech|webgl/.test(q))id='tech';
  else if(/who|about you|yourself|name|hello|^hi\b|what do you do/.test(q))id='bio';
  else if(/work|project|portfolio|show/.test(q))id='projects';
  else id='unknown'
 }
 if(work||details[id]){
  work=work||previous;
  const mode=selected||(/similar|another|related|what else/.test(q)?'related':/why|idea|problem|inspir/.test(q)?'question':/how|feature|design|tell me more/.test(q)?'decision':'brief');
  if(mode==='related'){
   const others=works.slice(works.indexOf(work)+1).concat(works.slice(0,works.indexOf(work)));
   work=others.find(w=>w.kind===work.kind)||others.find(w=>w.group===work.group)||others[0]||work;
   return {text:work.name+' — '+work.brief,work,next:['decision','question']}
  }
  if(mode==='question')return {text:'The question behind '+work.name+' was “'+work.question+'”',work,next:['decision','related']};
  if(mode==='decision')return {text:work.decision,work,next:['question','related']};
  return {text:work.brief,work,next:['decision','question']}
 }
 const [,reply,...next]=topics[id]||topics.unknown;
 return {text:reply,work:null,next}
}
// The static site answers from its public project data. No microphone or remote requests.
function communicator(){
 const panel=$('contact'),toggle=$('toggleFace'),form=$('ask'),field=$('question'),reply=$('reply');
 const prompts=$('prompts'),asked=$('asked'),exchange=$('exchange'),more=$('moreQuestions');
 let active=false,amount=0,until=0,speaking=false;
 const synth=window.speechSynthesis;
 const nextSet=$('nextSet'),follow=$('followUps');
 let current=null,context=null,page=0;
 function choices(container,ids){
  const buttons=ids.filter(id=>topics[id]||details[id]||works.some(w=>w.art===id)).map(id=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=labelFor(id);
   button.onclick=()=>ask(button.textContent,id);
   return button
  });
  if(container===prompts)buttons.push(nextSet);
  container.replaceChildren(...buttons)
 }
 function showTopics(){
  choices(prompts,starters[page]);
  nextSet.textContent=page?'Previous topics':'More topics';
  prompts.scrollLeft=0
 }
 nextSet.onclick=()=>{
  page=(page+1)%starters.length;
  showTopics();prompts.firstElementChild.focus({preventScroll:true})
 };
 showTopics();
 function listen(){
  exchange.hidden=true;prompts.hidden=false;reply.textContent='Select a topic or enter a question.';
  asked.textContent='';follow.hidden=true;context=null;
 }
 more.onclick=()=>{stop();listen();prompts.querySelector('button').focus({preventScroll:true})};
 function stop(){
  current=null;if(speaking)synth?.cancel();
  until=0;speaking=false;
 }
 function switchTo(value){
  stop();active=value;water.seal();
  field.value='';page=0;showTopics();listen();
  $('faceSurface').hidden=value;
  toggle.setAttribute('aria-pressed',String(value));
  toggle.textContent=value?'Close Q&A':'Ask a question';
  form.hidden=!value;
  if(value&&matchMedia("(pointer:fine)").matches)field.focus({preventScroll:true});
  else if(document.activeElement===field)field.blur();
 }
 $('faceSurface').onclick=()=>toggle.click();
 toggle.onclick=()=>{cue('reform');switchTo(!active)};
 function ask(question,selection=null){
  if(!active||!question)return;
  stop();
  const result=answer(question,context,selection),text=result.text;
  context=result.work;
  asked.textContent=question;prompts.hidden=true;exchange.hidden=false;
  field.value='';reply.textContent=text;reply.scrollTop=0;
  choices(follow,result.next);follow.hidden=false;
  if(selection)follow.firstElementChild?.focus({preventScroll:true});
  if(matchMedia('(pointer:coarse)').matches)field.blur();
  until=performance.now()+Math.max(2200,text.length*57);
  if(enabled&&synth&&window.SpeechSynthesisUtterance){
   const line=new SpeechSynthesisUtterance(text);
   line.lang='en-IN';line.rate=.97;
   line.onend=line.onerror=()=>{if(current===line){speaking=false;current=null}};
   current=line;speaking=true;synth.speak(line)
  }
 }
 form.onsubmit=e=>{e.preventDefault();ask(field.value.trim())};
 function frame(x,t,dt){
  if(x<16.3&&active)switchTo(false);
  if(x<15.45){
   amount=0;panel.hidden=true;
   return [0,0,0,0]
  }
  if(!enabled&&speaking)stop();
  const mobile=W<H;
  const arrival=ease((x-15.88)/.97);
  panel.hidden=x<16.3;
  const settle=calm?1:ease((x-16.3)/.58);
  panel.style.clipPath='inset('+(100-100*settle)+'% 0 0)';
  panel.style.translate='0 '+(14-14*settle)+'vh';
  const delta=calm?1:dt/1.52;
  amount=clamp(amount+(active?delta:-delta));
  const face=ease((amount-.37)/.63);
  const morph=ease(amount/.55);
  const u=Math.min(W,H);
  const dx=mobile?0:W*.095,dy=mobile?-H*.085:-H*.07;
  const scaleEnd=Math.min(.69, .62*W/(3.1*scale));
  if(morph<1){
   pour(t,morph,0,mx,my,arrival);
   molten.style.transform='translate(-50%,-50%) translate('+dx/dpr+'px,'+(dy+H*.025)/dpr+'px) scale('+(scaleEnd*(1-morph))+')';

  }else molten.hidden=true;
  const talk=!calm&&(speaking||until>performance.now());
  return [dx/u,-dy/u,face*Math.min(.317,(mobile?.215:.29)*H/u),talk?.48+.32*Math.sin(t*21)+.18*Math.sin(t*37):0]
 }
 return {frame,stop,get active(){return active},get speaking(){return speaking}}
}
