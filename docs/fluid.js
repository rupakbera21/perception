// Both rendering paths share this implicit liquid surface.
// Distances are negative inside the two extruded shapes.
function distanceToOutline(x,y,points){
 let near=Infinity,inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  let [a,b]=points[j],[c,d]=points[i],dx=c-a,dy=d-b;
  let f=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
  near=Math.min(near,(x-a-f*dx)**2+(y-b-f*dy)**2);
  if((b>y)!=(d>y)&&x<a+(y-b)*dx/dy)inside=!inside;
 }
 return Math.sqrt(near)*(inside?-1:1)-.016;
}
function bond(a,b,width){
 const neck=Math.max(0,width-Math.abs(a-b));
 return Math.min(a,b)-neck*neck*.25/width;
}
function makeMetal(){
 // Studio strips reflected on the normal hemisphere.
 const map=new Uint32Array(512*512);
 const light=(x,w)=>Math.exp(-(x*x)/(w*w));
 for(let i=0;i<map.length;i++){
  const x=(i%512-256)/256,y=((i>>9)-256)/256;
  const z=Math.sqrt(Math.max(0,1-x*x-y*y));
  // Reflect the view ray into a pair of large curved studio lights.
  const u=2*x*z, v=2*y*z, depth=2*z*z-1;
  const horizon=v+.14*Math.sin(3.2*u+.9*depth)+.09*u;
  const softbox=light(horizon+.52,.275)*(.65+.35*depth);
  const strip=light(horizon+.23,.059)+.68*light(horizon+.81,.115);
  const floor=light(horizon-.48,.13)*(.6+.4*Math.cos(4*u));
  const side=light(u+.845+.075*v,.084)+.9*light(u-.84+.12*v,.085);
  const rim=light(z-.19,.105);
  const white=.016+.73*softbox+1.07*strip+.76*floor+.85*side+.93*rim
    +.33*light(horizon-.185,.036)+.22*light(depth+.79,.27)+.045*(1-v)
    +.52*light(horizon+.423,.029)*(.58+.4*depth)+.24*light(u+.33*v-.47,.028);
  const shine=255*white/(.92+.22*white);
  const red=158*light(horizon-.79,.062)+44*light(horizon-.85,.18)+75*light(u+.97,.078);
  const arc=horizon+.58-.16*Math.cos(u*4.8+depth);
  const sky=light(arc,.083)*(.53+.42*depth)*95+light(arc-.028,.014)*(.61+.34*u)*241;
  const r=Math.min(255,shine*.985+red+sky*.69)|0,g=Math.min(255,shine+red*.035+sky*.83)|0,b=Math.min(255,shine*1.045+red*.11+sky)|0;
  map[i]=(255<<24)|(b<<16)|(g<<8)|r;
 }
 return map;
}
function fluidSurface(canvas){
 const c=canvas.getContext('2d'), map=makeMetal();
 // The moving meniscus and its final shape use separate sample budgets.
 const R=innerWidth<720?138:172,w=4*R,h=2*R,n=w*h;
 const still=finishedMetal(c,Math.min(425,Math.ceil(scale*1.15)),map);
 let resting=false;
 const left=new Float32Array(n), right=new Float32Array(n);
 const d=new Float32Array(n), smooth=new Float32Array(n);
 const image=c.createImageData(w,h),out=new Uint32Array(image.data.buffer);
 canvas.width=w;canvas.height=h;
 const L=[[-1.62,-.5],[-.2,-.5],[-.2,0],[-1.14,0],[-.2,.5],[-1.62,.5]];
 const B=[[.37,-.5],[1.62,-.5],[1.01,0],[1.62,.5],[.37,.5]];
 for(let i=0;i<n;i++){
  let x=(i%w)/R-2,y=(i/w|0)/R-1;
  left[i]=distanceToOutline(x,y,L);right[i]=distanceToOutline(x,y,B);
 }
 const sx=new Float32Array(w),sy=new Float32Array(h);
 const wx=new Float32Array(w),wy=new Float32Array(h),dxWave=new Float32Array(w),dyWave=new Float32Array(h),crest=new Float32Array(w);

 let previous=-1,inGate=false;const gate=softwareGate(c,map);
 return function pour(t,m,velocity,xp,yp,fill,hole=0,flow=null){
  if(flow){
   inGate=true;canvas.hidden=false;canvas.style.width=canvas.style.height="100%";
   gate(t,flow);
   const iris=flow.path[1];
   if(flow.likeness&&iris<.67){
    const size=canvas.height*(1.49+.96*ease((iris-.04)/.56));
    c.save();c.globalCompositeOperation='source-atop';
    c.translate(canvas.width*.5-(1-ease(iris/.106)-.97*ease((iris-.155)/.115))*(.86*canvas.width+canvas.height),.452*canvas.height);c.scale(-1,1);
    c.globalAlpha=.72;
    c.drawImage(flow.likeness,-size/2,-size/2,size,size);c.restore()
   }
   return;
  }
  if(inGate){
   canvas.width=w;canvas.height=h;inGate=false;previous=-1;resting=false;
  }
  if(fill<=0){canvas.hidden=true;previous=-1;return}
  canvas.hidden=false;
  const box=scale/dpr;
  if(previous!==box){
   canvas.style.width=box*4+'px';canvas.style.height=box*2+'px';previous=box;
  }
  canvas.style.transform='translate(-50%,-50%) translateY('+(.015*box*Math.sin(t*1.25))+'px)';
  if(fill===1&&m===0){
   still(canvas,t,xp,yp);resting=true;return;
  }
  if(resting){canvas.width=w;canvas.height=h;resting=false}
  let melt=ease(m/.79),push=ease(m/.68),body=ease((m-.36)/.64);
  let recoil=Math.sin((m-.49)*14)*Math.exp(-5*Math.abs(m-.49))*melt;
  let pulse=.045*Math.sin(2.32*t)+.14*recoil+.009*velocity;
  let drift=body*(xp*.095+.026*Math.sin(t*1.9));
  let A=-.97+push*.62+body*.085+drift;
  let Bx=.94-push*.585-body*.135+drift;
  let lift=body*yp*.09;
  let aY=lift+melt*(.06+.06*Math.sin(t*1.73));
  let bY=lift-melt*(.07+.052*Math.sin(t*1.73));
  let radius=.59+.045*body;
  let k=.045+push*.21+body*.30;
  const round=ease((m-.36)/.47);
  const gleam=.058*Math.sin(t*.93)-xp*.09,shine=.041*Math.cos(t*.77)-yp*.07;
  for(let i=0;i<w;i++)sx[i]=Math.sin((i/R-2)*5.8+t*1.45)*.024+Math.sin((i/R-2)*3.2-t*1.15)*.04;
  for(let j=0;j<h;j++)sy[j]=Math.sin((j/R-1)*5.2-t*1.65)*.024+Math.sin((j/R-1)*3.2+t*1.2)*.029;
  if(hole>0){
   // Evaluate the two shears once per row and column. The moving centre
   // stays continuous as the first dimple opens into a single passage.
   for(let i=0;i<w;i++){
    const x=i/R-2;
    wx[i]=.083*hole*Math.cos(x*4.7-t*.84);
    dxWave[i]=.036*Math.sin(x*5.8+t);
    crest[i]=.017*Math.cos(x*9+t*.8);
   }
   for(let j=0;j<h;j++){
    const y=j/R-1;
    wy[j]=.085*hole*Math.sin(y*4.8+t*.72);
    dyWave[j]=Math.cos(y*5.2-t);
   }
  }
  // Start at the high outer point of B. The two fronts meet at its spine.
  const reachB=clamp(fill/.61),reachR=clamp((fill-.427)/.573);
  const strand=ease((fill-.31)/.123);
  const link=ease((fill-.31)/.07)*(1-ease((fill-.462)/.095));
  const contained=1-ease(m/.2);
  const frontB=2.23*reachB,frontR=2.48*reachR;
  for(let j=0,i=0;j<h;j++){
   let y=j/R-1;
   let ql=R*(A+.97+sy[j]*melt),qr=R*(Bx-.94+sy[j]*melt);
   let il=Math.floor(ql),ir=Math.floor(qr),fl=ql-il,fr=qr-ir;
   for(let u=0;u<w;u++,i++){
    if(melt===1&&(u<.62*R||u>3.38*R)){d[i]=smooth[i]=1;continue}
    let x=u/R-2, X=x-sy[j]*melt,Y=y-sx[u]*melt;
    let dl=X-A,dr=X-Bx, yl=Y-aY,yr=Y-bY;
    // Quadratic interiors keep the normals continuous through each lobe's centre.
    const L2=dl*dl*(.88+pulse)+yl*yl*(1.03-pulse);
    const R2=dr*dr*(1.04-pulse)+yr*yr*(.94+pulse);
    let l=round===1?0:Math.sqrt(L2)-radius;
    let r=round===1?0:Math.sqrt(R2)-radius+.05;
    l+=( (L2-radius*radius)/(2*radius)-l)*round;
    r+=( (R2-(radius-.05)**2)/(2*(radius-.05))-r)*round;
    if(melt<1){
     let iL=i-il,iR=i-ir;
     let origL=u-il>0&&u-il<w?left[iL]*(1-fl)+left[iL-1]*fl:1;
     let origR=u-ir>0&&u-ir<w?right[iR]*(1-fr)+right[iR-1]*fr:1;
     l=origL+(l-origL)*melt;r=origR+(r-origR)*melt;
    }
    let f=bond(l,r,k);
    // A damped attraction across the gap draws two tips out before the flanks touch.
    if(m>.075&&m<.61&&Math.abs(x)<.66){
     const pull=ease((m-.075)/.25)*(1-ease((m-.35)/.26));
     const band=1+75*(y+.164+.048*Math.sin(t*2.6+x*4))**2;
     f-=.155*pull/(band*(1+8*x*x));
    }
    if(contained>0){
     const wall=f+contained*(.005+.15*sy[j]+.13*sx[u]);
     const leftSide=x<.085;
     const v=y+.49;
     const dist=leftSide?Math.max(0,-.19-x):Math.max(0,1.63-x);
     const across=Math.sqrt(dist*dist*.69+v*v*2.22);
     // Travel around the triangular cutouts, leaving no detached patches.
     const around=leftSide?1.085+Math.sqrt((x+1.11)**2+(y-.005)**2)*1.08
                           :1.015+Math.sqrt((x-.985)**2+(y+.01)**2)*1.14;
     const detour=ease((y+.14)/.31)*ease((x-(leftSide?-1.35:.64))/.41);
     const advance=across+(around-across)*detour;
     const travel=leftSide?frontR:frontB;
     const wave=(sx[u]*1.55+sy[j]*1.62)*ease(travel/.29);
     f=leftSide&&reachR===0?Math.max(wall,.24):-bond(-wall,travel-advance-wave,.119);
     if(link>0&&x>-.64&&x<.72&&y<.04){
      const center=-.32+.05*Math.cos(7*x+t*2.8)-.085*Math.sin(4.6*x+t);
      const end=.42-.69*strand;
      const strandD=Math.sqrt(Math.max(0,end-x,x-.42)**2+(y-center)**2)-link*(.062+.023*Math.sin(x*15+t*4));
      f=bond(f,strandD,.09*link);
     }
    }
    if(hole>0){
     const a=.84*X+wy[j],b=1.08*Y+wx[u];
     const radial=Math.sqrt(a*a+b*b+.0016)+hole*(dxWave[u]*dyWave[j]+crest[u]);
     const outer=f+hole*(radial-.728-f);
     f=-bond(-outer,radial+.52-.893*hole,.306);
    }
    d[i]=f;smooth[i]=f;
   }
  }
  // A larger neighbourhood for normals than silhouettes gives a rounded meniscus.
  for(let stride of hole>0?[]:[2,4,8,13,18]){
   for(let j=stride;j<h-stride;j++){
    for(let i=j*w+stride;i<(j+1)*w-stride;i++){
     if(d[i]>.09)continue;
     smooth[i]=(smooth[i]*2+smooth[i-stride]+smooth[i+stride]+smooth[i-w*stride]+smooth[i+w*stride])/6;
    }
   }
  }
  out.fill(0);
  for(let i=w+1;i<n-w-1;i++){
   if(d[i]>.004)continue;
   let x=i%w,y=i/w|0;
   let dx=(smooth[i+1]-smooth[i-1])*R*.5,dy=(smooth[i+w]-smooth[i-w])*R*.5;
   let depth=Math.max(.002,-d[i]),rim=1/(1+depth*9);
   let nx=dx*(.64+.43*rim)+sx[x]*.76+sy[y]*.52+gleam;
   let ny=dy*(.64+.43*rim)+sy[y]*.92-sx[x]*.84+shine;
   if(contained>0){
    const roll=contained*(1-.38*ease((fill-.85)/.15));
    nx+=roll*(1.8*sx[x]+.95*sy[y]);
    ny+=roll*(1.45*sy[y]-1.35*sx[x]);
   }
   let inv=255/Math.sqrt(nx*nx+ny*ny+.003+depth*1.98);
   let color=map[((256+ny*inv|0)<<9)+(256+nx*inv|0)];
   let alpha=Math.max(0,Math.min(255,126-d[i]*R*252));
   out[i]=(color&0xffffff)|((alpha|0)<<24);
  }
  c.putImageData(image,0,0);
 };
}

// Cache the smooth slopes, leaving the liquid highlights and edges alive.
// This path also works on browsers with hardware acceleration turned off.
function finishedMetal(ctx,R,map){
 const w=R*4,h=R*2,image=ctx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const idx=new Int32Array(w*h),depth=new Float32Array(w*h),nx=new Float32Array(w*h),ny=new Float32Array(w*h);
 const sx=new Float32Array(w),sy=new Float32Array(h);
 function wall(x,y,r){
  const top=-bond(.5+y,.5-y,r);
  if(x<.085){
   const sides=-bond(1.62+x,-.2-x,r);
   const cut=bond(y,(.531915*(x+1.14)-y)*.882,r);
   return -bond(bond(-sides,-top,r),-cut,r)-.015;
  }
  const wedge=(x-1.01+1.22*bond(y,-y,r))*.634;
  return -bond(bond(x-.37,-top,r),-wedge,r)-.015;
 }
 let count=0;
 for(let j=0;j<h;j++){
  const y=j/R-1;
  if(Math.abs(y)>.56)continue;
  for(let u=0;u<w;u++){
   const x=u/R-2,v=wall(x,y,.02);
   if(v>.031)continue;
   const eps=.006,k=.345;
   depth[count]=v;idx[count]=j*w+u;
   nx[count]=(wall(x+eps,y,k)-wall(x-eps,y,k))/(2*eps);
   ny[count]=(wall(x,y+eps,k)-wall(x,y-eps,k))/(2*eps);
   count++;
  }
 }
 return (canvas,t,xp,yp)=>{
  if(canvas.width!==w){canvas.width=w;canvas.height=h}
  const a=.058*Math.sin(t*.93)-xp*.09,b=.041*Math.cos(t*.77)-yp*.07;
  for(let i=0;i<w;i++)sx[i]=Math.sin((i/R-2)*5.8+t*1.45)*.024+Math.sin((i/R-2)*3.2-t*1.15)*.04;
  for(let j=0;j<h;j++)sy[j]=Math.sin((j/R-1)*5.2-t*1.65)*.024+Math.sin((j/R-1)*3.2+t*1.2)*.029;
  for(let k=0;k<count;k++){
   const i=idx[k],x=sx[i%w],y=sy[i/w|0];
   const d=depth[k]+.003+.16*y+.143*x;
   if(d>1/R){pixels[i]=0;continue}
   const z=Math.max(.001,-d),f=.61+.48/(1+9*z);
   const ax=nx[k]*f+1.89*x+1.23*y+a,ay=ny[k]*f+1.81*y-1.66*x+b;
   const inv=255/Math.sqrt(ax*ax+ay*ay+.002+z*1.94);
   const rgb=map[((256+ay*inv|0)<<9)+(256+ax*inv|0)];
   pixels[i]=d<-.7/R?rgb:(rgb&0xffffff)|(clamp(.5-d*R*.76)*255<<24);
  }
  ctx.putImageData(image,0,0);
 };
}
// The same cross section on Canvas 2D. Cache the ripples by column and
// stop scanning once only the boots and the lower surface are in view.
function softwareGate(c,map){
 let w,h,field,image,pixels;
 return (t,{path,frame,contact})=>{
  const [scale,iris,collect,drain]=path,[span,height,ex,ey]=frame;
  const [lx,ly,rx,ry]=contact;
  const f=Math.min(1,Math.sqrt(460000/(W*H)));
  if(w!==Math.round(W*f)||h!==Math.round(H*f)||c.canvas.width!==w||c.canvas.height!==h){
   c.canvas.width=w=Math.round(W*f);c.canvas.height=h=Math.round(H*f);
   field=new Float32Array(w*h);image=c.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);
  }
  const res=Math.min(w,h),mix=ease(iris/.19);
  const {sin,cos,sqrt,max,min}=Math;
  const limit=(iris*1.51-.25)*max(span,height);
  const tide=ease(collect/.42)*(1-ease((collect-.42)/.53));
  const floor=1.19*height-.08*height*tide+.48*height*collect*collect;
  const retreat=.31*(1-ease((collect-.28)/.5)),wind=t*2.2+collect*5;
  function feed(y,x0,y0,side){
   const z=y-y0+.084*drain,k=clamp(z*2.6);
   return [x0+side*(.135*k+(.012+.034*k)*sin(17*z+wind*side)),(min(0,z)*.85)**2,
    (.017+.006*cos(27*z-wind*1.6+side)+.038*k)*(1-drain)-.009*drain,z-.82*(1-drain),side*.052*sin(z*27+wind),min(0,z+.014)**2];
  }
  function branch(x,f){
   const dx=x-f[0],rad=f[2]+.009*drain;
   const tip=sqrt(dx*dx+f[1])-rad,twin=sqrt((dx-f[4])**2+f[5])-.42*rad;
   return max(min(tip,twin)+.009*drain,f[3]);
  }
  const first=iris<.89?0:max(0,(min(floor-.44*height-.16,ly-.32,ry-.32)*res)|0);
  const ripple=new Float32Array(w),wave=new Float32Array(w);
  for(let i=0;i<w;i++){
   let x=(i-w*.5)/res;
   ripple[i]=-.42*height*ease((Math.abs(x)/span-.26)/.36)+.044*sin(x*8.3-t*1.1)+.022*cos(14*x+t*.75)+.009*sin(25*x+t*1.3);
   wave[i]=.024*sin(x/scale*5.8+t*1.45)+.04*sin(x/scale*3.2-t*1.15);
  }
  pixels.fill(0);
  for(let j=first;j<h;j++){
   const y=j/res,py=(y-.475*height)/scale,wy=.024*sin(py*5.2-t*1.65)+.029*sin(py*3.2+t*1.2);
   const left=feed(y,lx,ly,1),right=feed(y,rx,ry,-1);
   for(let i=0,k=j*w;i<w;i++,k++){
    const x=(i-w*.5)/res;
    const slit=limit-sqrt(((x-ex)*.88)**2+((y-ey)*1.29+ripple[i]+.42*height*ease((Math.abs(x)/span-.26)/.36))**2);
    let d=bond(slit,floor+ripple[i]-y,.185);
    if(collect>.28){
     const a=branch(x,left),b=branch(x,right);
     d=bond(d,min(a,b)+retreat,.046);
    }
    if(mix<1){
     const X=x/scale-wy-.026*sin(t*1.9),Y=py-wave[i];
     const l=((X+.265)**2*.88+(Y-.06-.06*sin(t*1.73))**2*1.03-.635**2)/1.27;
     const r=((X-.22)**2*1.04+(Y+.07+.052*sin(t*1.73))**2*.94-.585**2)/1.17;
     d=mix*d+(1-mix)*scale*bond(l,r,.555);
    }
    field[k]=d;
   }
  }
  for(let j=first;j<h;j++){
   const y=j/res,py=(y-.475*height)/scale;
   const wy=.024*sin(py*5.2-t*1.65)+.029*sin(py*3.2+t*1.2);
   for(let i=0,k=j*w;i<w;i++,k++){
    let d=field[k];if(d>1/res)continue;
    let x=(i-w*.5)/res;
    let X=wave[i]+mix*.1*sin(x*7+t+y*11),Y=wy+mix*.075*cos(x*12-.7*t+y*22);
    const depth=max(.0001,-d/(1+(scale-1)*(1-mix))),rim=.61+.48/(1+9*depth);
    const dx=(field[k+(i<w-1?1:0)]-field[k-(i?1:0)])*res*(i&&i<w-1?.5:1);
    const dy=(field[k+(j<h-1?w:0)]-field[k-(j>first?w:0)])*res*(j>first&&j<h-1?.5:1);
    const nx=dx*rim+1.36*X+.98*Y+.062*sin(t*.93),ny=dy*rim+1.52*Y-1.18*X+.043*cos(t*.77);
    const unit=255/sqrt(nx*nx+ny*ny+.002+depth*1.94);
    const rgb=map[((256+ny*unit|0)<<9)+(256+nx*unit|0)];
    pixels[k]=(rgb&0xffffff)|((255*clamp(.5-d*res))<<24);
   }
  }
  c.putImageData(image,0,0);
 };
}
