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
  const shine=11+221*softbox+211*strip+180*floor+183*side+213*rim
    +53*light(horizon-.185,.041)+55*light(depth+.79,.29)+19*(1-v);
  const red=158*light(horizon-.79,.062)+44*light(horizon-.85,.18)+75*light(u+.97,.078);
  const r=Math.min(255,shine*.985+red)|0,g=Math.min(255,shine+red*.035)|0,b=Math.min(255,shine*1.045+red*.11)|0;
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

 let previous=-1;
 return function pour(t,m,velocity,xp,yp,fill,hole=0){
  if(fill<=0){canvas.hidden=true;previous=-1;return}
  canvas.hidden=false;
  const box=scale/dpr;
  if(previous!==box){
   canvas.style.width=box*4+'px';canvas.style.height=box*2+'px';previous=box;
  }
  canvas.style.transform='translate(-50%,-50%) translateY('+(.015*box*Math.sin(t*1.25))+'px)';
  canvas.style.opacity=ease(fill/.018);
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
