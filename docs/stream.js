importScripts('fluid.js'+location.search,'flight.js'+location.search);
let W,H;
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const screenLayer=new OffscreenCanvas(1,1);
const drawStream=mercuryFlight(screenLayer);
onmessage=event=>{
 const [w,h,seconds,t,sw,sh]=event.data;
 W=w;H=h;drawStream(seconds,t,sw,sh);
 const frame=screenLayer.transferToImageBitmap();
 postMessage(frame,[frame]);
};
