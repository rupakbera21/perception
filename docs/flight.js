// A stream of overlapping liquid volumes follows a perspective camera path.
// Points are specified in world space with positive distance from the lens.
function mercuryFlight(canvas){
 const c=canvas.getContext('2d'), metal=makeMetal();
 let w,h,d,image,pixels,curve,ridge,drift;
 function fit(){
  const s=Math.min(.85,Math.sqrt(380000/(W*H)));
  w=canvas.width=Math.round(W*s);h=canvas.height=Math.round(H*s);
  curve=new Float32Array(w+h);ridge=new Float32Array(w);drift=new Float32Array(w+h);
  d=new Float32Array(w*h);image=c.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);
 }
 function stamp(x,y,r){
  if(r<.65)return;
  const softness=.32*r;
  const x0=Math.max(1,Math.floor(x-r*1.29)),x1=Math.min(w-1,Math.ceil(x+r*1.29));
  const y0=Math.max(1,Math.floor(y-r*1.29)),y1=Math.min(h-1,Math.ceil(y+r*1.29));
  for(let j=y0;j<y1;j++){
   const dy=(j-y)*(j-y);
   for(let i=x0,k=j*w+i;i<x1;i++,k++){
    const dist=((i-x)*(i-x)+dy-r*r)/(2*r);
    if(dist<softness)d[k]=bond(d[k],dist,softness);
   }
  }
 }
 function spline(a,b,c,d,u){
  return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)));
 }
 return function fly(seconds,t,sw,sh){
  if(seconds>3.6){canvas.hidden=true;return}
  canvas.hidden=false;
  if(!w||Math.abs(w/h-W/H)>.006)fit();
  const lens=Math.min(w,h);
  const endX=sw*1.59*w/lens,endY=(-.025+sh*(-.477+.015*Math.sin(t*1.25)))*h/lens;
  const path=[
   [-1.67,.37,2.9],[-1.18,.35,1.92],[-.56,.053,1.12],[-.255,-.042,.65],
   [-.057,.035,.282],[.074,.042,.29],[.19,-.056,.47],
   [endX*.77,endY-.20,.94],[endX,endY,1]
  ];
  function point(u){
   const pos=clamp(u)*(path.length-1),i=Math.min(path.length-2,pos|0);
   const a=path[Math.max(i-1,0)],b=path[i],cc=path[i+1],dd=path[Math.min(i+2,path.length-1)];
   const v=pos-i;
   let X=spline(a[0],b[0],cc[0],dd[0],v),Y=spline(a[1],b[1],cc[1],dd[1],v);
   let Z=spline(a[2],b[2],cc[2],dd[2],v);
   const flutter=Math.sin(Math.PI*u);
   Y+=flutter*(.017*Math.cos(24*u+seconds*3)+.008*Math.sin(35*u-seconds*4));
   X+=flutter*.014*Math.sin(25*u+seconds*4);
   return [w*.5+X*lens/Z,h*.5+Y*lens/Z,lens/Z];
  }
  const head=seconds/2.33;
  d.fill(10000);pixels.fill(0);
  for(let j=40;j>=0;j--){
   const a=j/40,u=head-.51*a;
   if(u<0||u>1)continue;
   const [x,y,scale]=point(u);
   const roll=.069+.019*Math.cos(a*19+t*2)+.011*Math.sin(a*38-t*3)+.043*Math.exp(-a*16);
   const r=scale*roll*(1-ease((a-.71)/.29))*(1-.64*ease((u-.88)/.12))*ease(u/.08);
   stamp(x,y,r);
  }
  for(let i=0;i<14;i++){
   const u=head-.036*i-.026;
   if(u<=0||u>=1)continue;
   const [x,y,z]=point(u),angle=i*2.4+t*.42;
   const offset=(.117+.057*Math.cos(7*i))*Math.sin(Math.PI*u)*z;
   stamp(x+offset*Math.cos(angle),y+offset*Math.sin(angle),(.006+.008*(i%4)/3)*z*Math.sin(u*Math.PI));
  }
  // Surface gradients bend the reflected studio lights around the stream.
  for(let i=0;i<w+h;i++){
   curve[i]=.077*Math.cos(i*.033+t*2);
   drift[i]=.052*Math.cos((i-h)*.043+t*3);
   if(i<w)ridge[i]=.13*Math.sin(i*.027-t*2);
  }
  for(let y=1;y<h-1;y++){
   const sway=.14*Math.sin(y/lens*14+t*3);
   for(let x=1,k=y*w+1;x<w-1;x++,k++){
    if(d[k]>.6)continue;
    let nx=(d[k+1]-d[k-1])*.5,ny=(d[k+w]-d[k-w])*.5;
    const depth=Math.max(0,-d[k]);
    nx+=sway+curve[x+y];
    ny+=ridge[x]+drift[x-y+h];
    const inv=255/Math.sqrt(nx*nx+ny*ny+.006+depth*8/lens);
    const color=metal[((256+ny*inv|0)<<9)+(256+nx*inv|0)];
    pixels[k]=(color&0xffffff)|((255*clamp(.5-d[k]))<<24);
   }
  }
  c.putImageData(image,0,0);
 };
}

// Isolate the foreground pass from text and interaction rendering. Keep just
// the newest pending sample so slower devices never play a queue of stale frames.
function flyBy(canvas){
 if(!window.Worker||!window.OffscreenCanvas)return mercuryFlight(canvas);
 let worker;
 try{worker=new Worker('stream.js'+actorRevision)}catch{return mercuryFlight(canvas)}
 const ctx=canvas.getContext('2d');
 let fallback=null,busy=false,pending=null,running=false;
 function send(frame){busy=true;worker.postMessage(frame)}
 worker.onmessage=event=>{
  const img=event.data;
  if(running){
   if(canvas.width!==img.width||canvas.height!==img.height){
    canvas.width=img.width;canvas.height=img.height;
   }
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);
  }
  img.close();busy=false;
  if(pending){send(pending);pending=null}
 };
 worker.onerror=()=>{worker.terminate();fallback=mercuryFlight(canvas)};
 return (seconds,t,sw,sh)=>{
  if(fallback){fallback(seconds,t,sw,sh);return}
  running=seconds<=3.6;
  canvas.hidden=!running;
  if(!running){pending=null;return}
  const frame=[W,H,seconds,t,sw,sh];
  if(busy)pending=frame;else send(frame);
 };
}
