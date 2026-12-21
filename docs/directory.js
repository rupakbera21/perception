// One draggable origin. Each spoke can also be tapped or focused independently.
function directory(room,panes,notify,create,navigate){
 const root=create('div',room);root.id='dial';
 const line=create('div',root);line.className='lead';
 const origin=create('button',root);origin.className='hub';
 origin.setAttribute('aria-label','Drag to filter or press for all projects');
 const legend=create('span',root);legend.className='legend';
 const pop=create('div',room);pop.id='dossier';pop.hidden=true;
 let active='All',held=null,choice=-1,phase=0,points=[],indices=[];
 const groups=[...new Set(works.map(w=>w.group))];
 const labels=['All',...groups,'Contact','About','3D gallery'];
 const compact=()=>innerWidth<830||innerHeight<540;
 const buttons=labels.map((label,i)=>{
  const b=create('button',root);create('span',b,label);b.onclick=()=>apply(i);
  b.onpointerenter=()=>preview(i);b.onpointerleave=()=>{if(!held)preview(-1)};
  b.onfocus=()=>preview(i);b.onblur=()=>preview(-1);
  return b
 });
 function preview(i){
  choice=i;
  buttons.forEach((el,k)=>el.classList.toggle('near',k===i));
  legend.textContent=i===-1?(held?'Select':'Drag to filter'):labels[i];
  if(i>=0&&i<=groups.length){
   const count=i===0?works.length:works.filter(w=>w.group===labels[i]).length;
   create('small',legend,count+' projects')
  }
 }
 function apply(i,animate=true){
  if(i>groups.length){preview(-1);navigate(labels[i]);return}
  active=i===0?'All':labels[i];notify(-1);indices=[];
  panes.forEach(({glass},k)=>{
   glass.hidden=active!=='All'&&works[k].group!==active;
   if(!glass.hidden)indices.push(k);
  });
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(animate){
   cue('focus');$('wall').scrollTop=0;
   if(!calm)indices.forEach((k,j)=>panes[k].glass.animate(
    [{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],
    {duration:330,delay:j*11,fill:'backwards',easing:'ease-out'}));
  }
  $('indexNote').firstChild.textContent=active+' / '+String(indices.length).padStart(2,'0')+' ';
  preview(-1);
 }
 origin.onclick=e=>{if(e.detail===0)apply(0)};
 origin.onpointerdown=e=>{
  if(e.button!==0||held)return;
  const box=root.getBoundingClientRect();
  held={x:box.x+box.width/2,y:box.y+box.height/2,id:e.pointerId,r:box.width/2};
  origin.setPointerCapture(e.pointerId);root.classList.add('dragging');
  line.style.width='0px';notify(-1);preview(-1);
 };
 origin.onpointermove=e=>{
  if(!held||held.id!==e.pointerId)return;
  const x=e.clientX-held.x,y=e.clientY-held.y,d=Math.hypot(x,y);
  const [index]=points.map(([a,b],i)=>[i,buttons[i].hidden?Infinity:Math.hypot(x-a*held.r,y-b*held.r)]).sort((a,b)=>a[1]-b[1])[0];
  const near=d>held.r*.42?index:-1;
  if(near!==choice){if(near>=0)cue('focus',x/Math.max(d,1)*.42);preview(near)}
  line.style.width=d+'px';line.style.transform='rotate('+Math.atan2(y,x)+'rad)';
 };
 function drop(e){
  if(!held||held.id!==e.pointerId)return;
  held=null;root.classList.remove('dragging');
  if(e.type==='pointerup'&&choice>=0)apply(choice);else preview(-1);
 }
 origin.onpointerup=origin.onpointercancel=origin.onlostpointercapture=drop;
 function tick(dt){
  const small=compact();
  if(!held&&!calm&&!root.matches(':hover,:focus-visible')&&!root.querySelector('button:hover,button:focus-visible'))phase+=dt*.102;
  points=buttons.map((b,i)=>{
   const sub=i>0&&i<=groups.length;
   b.hidden=small&&i>groups.length;
   const a=phase+(small?i*2*Math.PI/(groups.length+1):
    sub?(i-(groups.length+1)/2)*.49:i?(i-groups.length)*Math.PI/2:0);
   const r=!small&&sub?1.88:1;
   const x=Math.cos(a)*r,y=Math.sin(a)*r;
   b.style.left=50+50*x+'%';b.style.top=50+50*y+'%';
   b.style.transform='translate(-50%,-50%) rotate('+(a+Math.PI*.5)+'rad)';
   return [x,y];
  });
 }
 function describe(i){
  pop.hidden=i<0;
  if(i<0)return;
  const w=works[i],rect=panes[i].glass.getBoundingClientRect();
  pop.replaceChildren();
  create('small',pop,String(i+1).padStart(2,'0')+' / '+works.length);
  create('strong',pop,w.name);create('p',pop,w.brief);
  create('small',pop,w.kind);create('span',pop,'Open project ↗');
  const right=rect.x<innerWidth/2;
  pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,right?rect.right+18:rect.left-pop.offsetWidth-18))+'px';
  pop.style.top=Math.max(8,Math.min(innerHeight-pop.offsetHeight-16,rect.top-15))+'px';
 }
 return {pop,tick,describe,reset:()=>apply(0,false),get indices(){return indices}};
}

// Place files in two loose banks, preserving a clear space around the dial.
function placement(i,count){
 const rows=Math.ceil(count/2),rank=i>>1;
 const cols=rows>10?3:2,lines=Math.ceil(rows/cols);
 const row=Math.floor(rank/cols),col=(rank%cols+.5)/cols;
 const left=.025+.279*col+.009*Math.sin(7.2*rank+2*i);
 const y=.5+(row-(lines-1)/2)*Math.min(.235,.71/lines)+.016*Math.cos(i*3.94);
 return [i%2?1-left:left,y];
}
