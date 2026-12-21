// Public, write-only telemetry. No cookies, names, IPs or question text in the database.
const origins=new Set(['https://rupakbera.vercel.app','https://perception-omega.vercel.app','https://rupakbera21.github.io']);
const limit=new Map<string,number>();
let minute=0;
Deno.serve(async (req:Request)=>{
 const origin=req.headers.get('origin')||'';
 if(!origins.has(origin)||req.method!=='POST')return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};
 const done=(status:number)=>new Response(null,{status,headers});
 const windowId=Math.floor(Date.now()/60000);
 if(minute!==windowId){limit.clear();minute=windowId}
 const source=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
 if(source){
  const count=limit.get(source)||0;
  if(count>=80)return done(429);
  limit.set(source,count+1)
 }
 if(Number(req.headers.get('content-length'))>4096||!req.body)return done(413);
 try{
  let raw='';
  const decoder=new TextDecoder();
  for await(const chunk of req.body){
   if(raw.length+chunk.length>4096)return done(413);
   raw+=decoder.decode(chunk,{stream:true});
  }
  const input=JSON.parse(raw+decoder.decode());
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
  const res=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/core_event',{
   method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({data})
  });
  await res.text();
  return done(res.ok?204:503)
 }catch{return done(400)}
});
