import test from 'node:test';
import assert from 'node:assert/strict';
import {stripTypeScriptTypes} from 'node:module';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const origin='https://rupakbera.vercel.app';
function edge(name,fetch){
 let handler;
 const Deno={serve:fn=>handler=fn,env:{get:k=>k==='SUPABASE_URL'?'https://example.invalid':'stub'}};
 runInNewContext(stripTypeScriptTypes(read('core/'+name+'.ts')),{Deno,Response,Headers,URL,TextDecoder,TextEncoder,fetch,crypto});
 return (body,headers={},method='POST',file='')=>handler(new Request('https://example.invalid/'+name+'/'+file,{method,body,headers:{origin,...headers}}))
}
test('blocked origin, wrong method, large request and invalid event do not reach the database',async()=>{
 const run=edge('collect',()=>assert.fail('unexpected database call'));
 assert.equal((await run('{}',{origin:'https://example.invalid'})).status,403);
 assert.equal((await run(undefined,{},'GET')).status,403);
 assert.equal((await run('x'.repeat(4097))).status,413);
 assert.equal((await run('{}')).status,400)
});
test('rate decision shared across workers, no question text or raw address stored',async()=>{
 const rows=[];
 const rpc=async(url,opts)=>{
  assert(url.endsWith('/rpc/collect_visit'));
  rows.push(JSON.parse(opts.body));
  return Response.json(rows.length===1)
 };
 const sample={sid:crypto.randomUUID(),visitor:crypto.randomUUID(),projects:['test','test'],links:[],progress:140,question:'private'};
 const send=()=>edge('collect',rpc)(JSON.stringify(sample),{'cf-connecting-ip':'192.0.2.22'});
 const a=await send(),b=await send();
 assert.equal(a.status,204);assert.equal(b.status,429);
 assert.equal(a.headers.get('Access-Control-Allow-Origin'),origin);
 assert.match(rows[0].source_key,/^[a-f0-9]{64}$/);
 assert.equal(rows[0].data.progress,100);assert.deepEqual(rows[0].data.projects,['test']);
 assert(!JSON.stringify(rows).includes('192.0.2.22'));assert(!('question' in rows[0].data))
});
const file=crypto.randomUUID()+'.png';
const headers={'content-type':'image/png',authorization:'Bearer test'};
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
test('only verified owner can upload, hidden files never reach download',async()=>{
 const calls=[];
 const run=edge('media',async url=>{calls.push(url);return Response.json(false)});
 assert.equal((await run(png,{},'POST',file)).status,401);
 assert.equal((await run(png,headers,'POST',file)).status,403);
 assert.equal((await run(undefined,{},'GET',file)).status,404);
 assert.equal(calls.length,2);
 assert(calls.every(url=>url.includes('/rpc/')))
});
test('media signature, allowed type, size, and no overwrites',async()=>{
 const stored=[];
 const run=edge('media',async(url,options)=>{
  if(url.includes('/rpc/'))return Response.json(true);
  stored.push(options);return Response.json({})
 });
 assert.equal((await run('text',headers,'POST',file)).status,415);
 assert.equal((await run(png,{...headers,'content-type':'text/plain'},'POST',file)).status,415);
 assert.equal((await run(png,{...headers,'content-length':'41943041'},'POST',file)).status,413);
 assert.equal((await run(png,headers,'POST',file)).status,204);
 assert.equal(stored.length,1);
 assert.equal(stored[0].headers['x-upsert'],'false')
});
test('range requests stay playable and do not cache private files',async()=>{
 const run=edge('media',async(url,options)=>{
  if(url.includes('/rpc/'))return Response.json(true);
  assert.equal(options.headers.get('Range'),'bytes=0-3');
  return new Response('data',{status:206,headers:{'content-range':'bytes 0-3/200'}})
 });
 const r=await run(undefined,{range:'bytes=0-3'},'GET',file.replace('.png','.mp3'));
 assert.equal(r.status,206);assert.equal(r.headers.get('content-type'),'audio/mpeg');
 assert.equal(r.headers.get('content-range'),'bytes 0-3/200');
 assert.match(r.headers.get('cache-control'),/no-store/)
});
test('public and admin scripts self-hosted, no dynamic HTML injection, worker and sensors allowed',()=>{
 const cfg=JSON.parse(read('vercel.json'));
 assert.deepEqual(cfg.headers,JSON.parse(read('docs/vercel.json')).headers);
 const h=Object.fromEntries(cfg.headers[0].headers.map(x=>[x.key,x.value]));
 assert.match(h['Content-Security-Policy'],/frame-ancestors 'none'/);
 assert.match(h['Content-Security-Policy'],/worker-src 'self'/);
 assert.match(h['Permissions-Policy'],/gyroscope=\(self\)/);
 for(const name of ['index','core']){
  const html=read('docs/'+name+'.html');
  assert.match(html,/Content-Security-Policy/);
  for(const [tag,path] of html.matchAll(/<script[^>]*src="([^"?]+)[^"]*"><\/script>/g)){
   assert.match(path,/^[a-z0-9-]+\.js$/);
   assert.doesNotMatch(read('docs/'+path),/\.innerHTML\s*=|\beval\(|document\.write\(|insertAdjacentHTML|SUPABASE_SERVICE_ROLE_KEY/)
  }
 }
});
test('MFA requires challenge and a complete upgraded session',async()=>{
 const src=read('docs/core.js');
 const calls=[],ctx={session:{},touch(){},db:async(path,opts)=>{
  calls.push(path);
  if(path.endsWith('/challenge'))return {id:'test-id'};
  assert.equal(opts.body.challenge_id,'test-id');
  return {access_token:'short',refresh_token:'refresh'}
 }};
 const verify=runInNewContext(src.slice(src.indexOf('async function verifyFactor'),src.indexOf("$('change').onclick"))+';verifyFactor',ctx);
 await assert.rejects(verify('id','123'));
 await verify('id','123456');
 assert.deepEqual(calls,['/auth/v1/factors/id/challenge','/auth/v1/factors/id/verify']);
 assert.equal(ctx.session.access_token,'short');
 assert.doesNotMatch(src,/localStorage|sessionStorage|document.cookie/)
});
test('the isolated owner form matches standalone Core and retains no browser storage',()=>{
 const standalone=read('docs/core.html');
 const template=read('docs/index.html').split('<template id="ownerUI">')[1].split('</template>')[0];
 assert.equal(template.trim(),standalone.slice(standalone.indexOf('<canvas id="cosmic"'),standalone.indexOf('</body>')).trim());
 assert.doesNotMatch(read('docs/owner.js')+read('docs/core.js'),/sessionStorage|localStorage|indexedDB|document\.cookie/);
});
