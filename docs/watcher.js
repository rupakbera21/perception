// Model a shadowed face inside a folded cowl in local coordinates.
// The field stores light and depth, never text or a composited face image.
function makeWatcher(){
 const size=480, tones=new Float32Array(size*size),depth=new Float32Array(size*size);
 const gauss=(a,w)=>Math.exp(-(a*a)/(w*w));
 for(let j=0,k=0;j<size;j++){
  const y=j*3/size-1.04;
  for(let i=0;i<size;i++,k++){
   const x=i*3/size-1.5,u=Math.abs(x);
   const v=y+.04;
   const arch=Math.sqrt(u*u+Math.max(0,-v)**2*1.13);
   const fold=arch-.8-.12*y-.075*Math.sin(5*y+x)-.27*Math.max(0,y-.77);
   const peak=y+.59-.55*Math.pow(u,1.26);
   const opening=Math.min(peak,.625+.11*Math.sin(5*y+.45)+.06*y-u);
   const fringe=1-ease((fold-.2)/.26);
   const grain=.032*Math.cos(y*60+35*x)*Math.sin(47*x-6*y);
   let hood=.058+.51*gauss(opening,.05)+.32*gauss(opening+.105,.084)
     +.39*gauss(fold-.115,.077)+.24*gauss(fold-.21,.045)
     +.12*Math.sin(fold*42+y*4+x*2)+grain;
   hood*=fringe*(.7+.21*Math.sin(y*6+x*3)+.18*Math.sin(10*u+4*y));
   hood*=ease((1.78-y)/.6);
   // Cheekbones, brow ridges, narrow bridge, recessed eye sockets and jaw.
   const socket=Math.hypot((u-.267)/.205,(y+.29*(u-.267))/.155);
   const front=1-ease((Math.hypot(u/(.52-.13*ease(y/.6)),(y-.087)/.72)-.77)/.25);
   const bridge=gauss(u,.088)*gauss(y-.115,.24);
   const cheek=gauss(y-.21+.23*(u-.3),.063)*gauss(u-.34,.16);
   const brow=gauss(y+.125+.37*(u-.22),.075)*gauss(u-.26,.225);
   const mouth=gauss(y-.47+.29*u,.085)*gauss(u,.24);
   const hollow=gauss(u-.06,.064)*gauss(y-.25,.099);
   let skin=(.14+.14*Math.cos(7*x+1.8)+.24*gauss(y+.32,.17)+.53*cheek+.57*brow+.33*bridge+
      .31*mouth*(.63+.37*Math.cos(81*u))+.24*gauss(u-.34,.043)-.4*hollow+grain)*front;
   skin*=ease((socket-.76)/.39)*ease(peak/.32)*ease((.82-y)/.38);
   const weight=ease((opening+.02)/.055);
   tones[k]=clamp((hood*(1-weight)+skin*weight)*1.29);
   depth[k]=weight*front*(.35+.48*bridge+.24*brow+.18*cheek)+.1*hood;
  }
 }
 return {size,tones,depth};
}
