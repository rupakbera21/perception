// Public, write-only telemetry. No cookies, names, IPs or question text in the database.
const origins=new Set(['https://rupakbera.vercel.app','https://rupakbera21.github.io']);
const encoder=new TextEncoder();
async function digest(secret:string, source:string, windowId:number){
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=await crypto.subtle.sign('HMAC',key,encoder.encode('traffic:'+windowId+':'+source));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}

Deno.serve(async (req:Request)=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin)||req.method!=='POST')return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};
 const done=(status:number)=>new Response(null,{status,headers});
 const windowId=Math.floor(Date.now()/60000);
 if(/bot\b|crawl|spider|headlesschrome|preview\b/i.test(req.headers.get('user-agent')||''))return done(204);
 const source=(req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').pop()?.trim()||'unknown').slice(0,64);
 if(Number(req.headers.get('content-length'))>4096||!req.body)return done(413);
 try{
  let raw='',bytes=0;
  const decoder=new TextDecoder();
  for await(const chunk of req.body){
   if((bytes+=chunk.length)>4096)return done(413);
   raw+=decoder.decode(chunk,{stream:true});
  }
  const input=JSON.parse(raw+decoder.decode());
  if(!Array.isArray(input?.projects)||!Array.isArray(input?.links))return done(400);
  const id=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  if(!id.test(input.sid)||!id.test(input.visitor))return done(400);
  const num=(x:number,max:number)=>Math.max(0,Math.min(max,Math.round(Number(x)||0)));
  const list=(a:unknown[],rx:RegExp)=>[...new Set(a.filter(v=>typeof v==='string'&&rx.test(v)))].slice(0,50);
  const country=req.headers.get('cf-ipcountry')||'';
  const data={
   sid:input.sid,visitor:input.visitor,country:/^[A-Z]{2}$/.test(country)?country:'--',
   device:['Mobile','Desktop','Tablet'].includes(input.device)?input.device:'Other',
   browser:['Chrome','Safari','Edge','Firefox'].includes(input.browser)?input.browser:'Other',
   seconds:num(input.seconds,86400),progress:num(input.progress,100),load:num(input.load,120000),
   errors:num(input.errors,99),sound:input.sound===true,
   projects:list(input.projects,/^[a-z0-9-]{1,50}$/),links:list(input.links,/^(GitHub|Contact|Demo)$/)
  };
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const source_key=await digest(key,source,windowId);
  const res=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/collect_visit',{
   method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({data,source_key})
  });
  if(!res.ok)return done(503);
  return done((await res.json())===true?204:429)
 }catch{return done(400)}
});
