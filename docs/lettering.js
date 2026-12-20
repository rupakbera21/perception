// The static site answers from its public project data. No microphone or remote requests.
function communicator(){
 const panel=$('contact'),toggle=$('toggleFace'),form=$('ask'),field=$('question'),reply=$('reply');
 const prompts=$('prompts'),asked=$('asked'),exchange=$('exchange'),more=$('moreQuestions');
 let active=false,amount=0,until=0,speaking=false;
 const synth=window.speechSynthesis;
 let current=null,restoreAt=0;
 function listen(){
  exchange.hidden=true;prompts.hidden=false;reply.textContent='Ask away.';
  asked.textContent='';
 }
 more.onclick=()=>{stop();listen();prompts.querySelector('button').focus({preventScroll:true})};
 function stop(){
  current=null;if(speaking)synth?.cancel();
  until=0;speaking=false;
 }
 function switchTo(value){
  stop();active=value;water.seal();
  field.value='';listen();
  $('faceSurface').hidden=value;
  toggle.setAttribute('aria-pressed',String(value));
  toggle.textContent=value?'Return to RB':'Ask Rupak';
  form.hidden=!value;
  if(value&&matchMedia("(pointer:fine)").matches)field.focus({preventScroll:true});
  else if(document.activeElement===field)field.blur();
 }
 $('faceSurface').onclick=()=>toggle.click();
 toggle.onclick=()=>{cue('reform');switchTo(!active)};
 function answer(text){
  const q=text.toLowerCase();
  if(/why space|why.*theme/.test(q))return 'Distance changes what you notice. From far away you see a spiral. Fly closer and each turn becomes a project you can explore.';
  if(/what do you (build|make)/.test(q))return 'I build interactive websites and tools. NoticeSaathi helps people read GST notices, and Clearday explores how a daily commute changes exposure to air pollution.';
  if(/how.*(build|make).*this/.test(q))return 'I use WebGL to bend the starlight and Web Audio to muffle the music as you dive. Rub the glass over my face to see what’s underneath.';
  const work=works.find(w=>q.includes(w.name.toLowerCase())||(w.art==='notice'&&q.includes('notice')));
  if(work)return /how|feature|design/.test(q)?work.decision:work.brief;
  if(/gst|tax/.test(q))return works[0].brief;
  if(/pollution|air quality/.test(q))return works[1].brief;
  if(/vot|election/.test(q))return works[2].brief;
  if(/contact|reach|hire|github|email|work together|collab/.test(q))return 'Use Let’s talk to find my GitHub profile, @rupakbera21.';
  if(/design|inspir|perception|stack|tool|code|built|tech/.test(q))return 'I built Perception with WebGL, JavaScript and Web Audio. As you dive deeper, the stars bend and the music loses its high frequencies.';
  if(/educat|study|college|university|background|student|degree/.test(q))return 'I study computer science at St. Xavier’s University in Kolkata.';
  if(/who|about you|yourself|name|hello|^hi\b|what do you do/.test(q))return 'I’m Rupak Bera, a creative designer and computer science student. I build interactive experiences for the web.';
  if(/work|project|portfolio|show/.test(q))return 'There are '+works.length+' projects on the spine. Try asking about NoticeSaathi, Clearday or ElectED.';
  return 'I can answer questions about my work, background and this site. Try “How did you build Perception?”'
 }
 function ask(question){
  if(!active||!question)return;
  stop();
  const fromPrompt=prompts.contains(document.activeElement);
  const text=answer(question);
  asked.textContent=question;prompts.hidden=true;exchange.hidden=false;
  field.value='';reply.textContent=text;reply.scrollTop=0;
  if(fromPrompt)more.focus({preventScroll:true});
  if(matchMedia('(pointer:coarse)').matches)field.blur();
  until=performance.now()+Math.max(2200,text.length*57);
  restoreAt=Math.max(until+1600,performance.now()+7200);
  if(enabled&&synth&&window.SpeechSynthesisUtterance){
   const line=new SpeechSynthesisUtterance(text);
   line.lang='en-IN';line.rate=.97;
   line.onend=line.onerror=()=>{if(current===line){speaking=false;current=null}};
   current=line;speaking=true;synth.speak(line)
  }
 }
 form.onsubmit=e=>{e.preventDefault();ask(field.value.trim())};
 for(const button of prompts.querySelectorAll('button'))button.onclick=()=>ask(button.textContent);
 function frame(x,t,dt){
  if(x<16.3&&active)switchTo(false);
  if(x<15.45){
   amount=0;panel.hidden=true;
   return [0,0,0,0]
  }
  if(!enabled&&speaking)stop();
  const mobile=W<H;
  const arrival=ease((x-15.45)/1.13);
  panel.hidden=x<16.3;
  panel.style.opacity=ease((x-16.3)/.58);
  const delta=calm?1:dt/1.52;
  amount=clamp(amount+(active?delta:-delta));
  const face=ease((amount-.37)/.63);
  const morph=ease(amount/.55);
  const u=Math.min(W,H);
  const dx=mobile?0:W*.095,dy=mobile?-H*.085:-H*.07;
  const scaleEnd=Math.min(.69, .62*W/(3.1*scale));
  if(morph<1){
   pour(t,Math.max(morph,1-arrival),0,mx,my,arrival);
   molten.style.transform='translate(-50%,-50%) translate('+dx/dpr+'px,'+(dy+H*.025)/dpr+'px) scale('+(scaleEnd*(1-morph*.79))+')';
   molten.style.opacity=1-ease((morph-.78)/.22)
  }else molten.hidden=true;
  const talk=!calm&&(speaking||until>performance.now());
  if(!exchange.hidden&&!speaking&&performance.now()>restoreAt){
   const focused=document.activeElement===more;
   listen();
   if(focused)prompts.querySelector('button').focus({preventScroll:true});
  }
  return [dx/u,-dy/u,face*Math.min(.317,(mobile?.215:.29)*H/u),talk?.48+.32*Math.sin(t*21)+.18*Math.sin(t*37):0]
 }
 return {frame,stop,get active(){return active},get speaking(){return speaking}}
}
