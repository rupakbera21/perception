import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read=name=>readFileSync(new URL('../docs/'+name,import.meta.url),'utf8');
const core=read('core.js');
const media='https://demo.supabase.co/storage/v1/object/public/portfolio/';
const seed=()=>({works:[{art:'old',name:'Old',brief:'Details'}],playlist:[{slug:'old'}],topics:{projects:['Count?','{count} projects']},settings:{}});

test('GitHub field accepts repository links only',()=>{
 const parse=runInNewContext(core.slice(core.indexOf('function getRepo('),core.indexOf('function mediaField('))+';getRepo');
 assert.equal(parse('https://github.com/owner/project.git'),'owner/project');
 for(const url of ['http://github.com/a/b','https://github.com.example.org/a/b','https://github.com/a/b/issues','https://github.com/a/..'])assert.throws(()=>parse(url));
});

test('an unsuccessful save keeps the previous revision, stale saves report conflicts',async()=>{
 const release={revision:1,payload:seed()};
 let next,live=false;
 const context={release,busy:false,drawer:{open:false},tell(){},render(){},historyPath:'history',
  db:async(path,{body})=>{if(!live)throw Object.assign(Error(),{status:409});next=body;return [body]},
  coreCloud:{live:async()=>next}};
 const publish=runInNewContext(core.slice(core.indexOf('async function publish('),core.indexOf('function cover('))+';publish',context);
 const p=seed();p.works[0].hidden=true;
 await assert.rejects(publish(p),/at least one/);
 p.works[0].hidden=false;
 await assert.rejects(publish(p),/newer revision/);
 assert.equal(context.release,release);
 live=true;
 await publish(p);
 assert.equal(context.release.revision,2);
 assert.equal(next.payload,p);
});

test('a new release updates the arrays used by gallery, audio, credits and Q&A',async()=>{
 const p=seed();
 p.works.push({name:'New',art:'abc-1',brief:'Description',cover:media+'cover.png',live:'javascript:bad'});
 p.playlist.push({slug:'abc-2',file:media+'song.mp3',artist:'A',name:'Music',credit:'Test credit'});
 const stub=()=>({append(...children){this.content=children},replaceChildren(){},querySelector:stub,insertBefore(node){this.latest=node}});
 const credits=stub(),context={...seed(),AbortController,setTimeout(){},URL,document:{querySelector:()=>credits,createElement:stub},coreCloud:{live:async()=>({payload:p}),media}};
 const publication=runInNewContext(read('catalog.js')+';publication',context);
 publication.apply(await publication.ready);
 assert.equal(context.works[1].name,'New');
 assert.equal(context.works[1].live,undefined);
 assert.equal(context.playlist[1].file,media+'song.mp3');
 assert.equal(context.topics.projects[1],'2 projects');
 assert.equal(credits.latest.content.at(-1),'Test credit')
});
test('storage upload uses a new path and records the duration and join point',async()=>{
 const fragment=core.slice(core.indexOf('function mediaField('),core.indexOf('function editItem('));
 const calls=[],input={},ctx={fields:{},previewURL:null,coreCloud:{media},URL:{createObjectURL:()=>''},crypto,
  field:()=>input,el:()=>({getContext:()=>({fillRect(){}})}),
  OfflineAudioContext:class{decodeAudioData(){return {duration:140,getChannelData:()=>[.2]}}},
  db:(path,{body})=>calls.push({path,body})};
 const mediaField=runInNewContext(fragment+';mediaField',ctx);
 const upload=mediaField(true,null);
 const item={fade:5};
 await assert.rejects(upload(item),/Choose a file/);
 input.files=[new Blob(['invalid'],{type:'image/png'})];input.onchange();
 await assert.rejects(upload(item),/supported file/);
 assert.equal(calls.length,0);
 input.files=[new Blob(['stub'],{type:'audio/mpeg'})];input.onchange();
 await upload(item);
 assert.equal(item.join,135);assert.equal(item.duration,140);
 assert.match(calls[0].path,/^\/storage\/v1\/object\/portfolio\/[a-f0-9-]+\.mp3$/);
 assert.equal(item.file,media+calls[0].path.split('/').pop());
 assert.equal(calls[0].body,input.files[0]);
});
