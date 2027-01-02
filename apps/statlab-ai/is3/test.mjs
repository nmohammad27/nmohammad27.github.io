// From the repository root, run node apps/statlab-ai/is3/test.mjs.
// Exercise the actual public data and IS-3 request path without a model or API.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as map from '../../../teaching/course/map.js';
import {createIndex} from '../../../teaching/course/search.js';

const root=new URL('../../../',import.meta.url);
const data=vm.runInNewContext(readFileSync(new URL('data/content.js',root),'utf8')+
  '\n;({notes,materials,publications})');
Object.assign(globalThis,data,{window:globalThis});
await import('../teaching.js');
await import('./guide.js');
const guide=window.IS3Guide;
const index=await guide.preload();
assert.ok(index);
const visible=items=>items.filter(x=>!x.excludeFromSearch);
const groups=map.subjects.flatMap(s=>s.groups);
const registered=(source,key)=>visible(source.filter(r=>groups.some(g=>g[key].includes(r.id))));
const expected={
  Lesson:visible(map.catalog.map(r=>r.lesson)),
  Note:registered([...data.notes,...map.shortNotes],'notes'),
  Resource:registered([...data.materials,...map.supplemental],'extras'),
  Publication:visible([...data.publications])
};
for(const [kind,items] of Object.entries(expected)){
  assert.deepEqual(index.all.filter(x=>x.kind===kind).map(x=>x.id).sort(),items.map(x=>x.id).sort(),kind);
}
for(const ref of index.all){
  const url=new URL(ref.href);
  assert.equal(url.origin,'https://nmohammad27.github.io');
  const local=new URL(url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':''),root);
  assert.ok(existsSync(local),ref.href);
  assert.ok(ref.context.length<=2800);
  assert.equal(index.match(ref.title)?.title,ref.title);
  if(ref.course)assert.equal(index.match(ref.name)?.id,ref.id,ref.name);
  const draft=guide.draft(ref);
  // A journal article and a conference poster can share a title.
  assert.equal((await guide.lookup(draft))?.href,ref.href,draft);
  const msg=[{role:'user',content:draft}];
  await guide.prepare(msg,'standard');
  assert.ok(msg[0].content.includes(ref.context),ref.id);
  assert.ok(msg[0].content.endsWith(draft));
}
for(const [question,id] of Object.entries({
  'one step estimator vs TMLE?':'exact',
  'Why does Neyman orthogonality fail?':'orthogonality',
  'স্কোর অর্থোগোনালিটি কী?':'orthogonality',
  'What is the efficient influence function for TMLE?':'eif',
  'Teach me about the influence function of the mean':'influence',
  'Does a larger sample size remove bias?':'samples',
  'What if both nuisance models are wrong?':'remainder',
  'Explain DML vs TMLE':'estimands',
  'How does cross-validation work?':'validation',
  'What are p-values?':'change-points',
  'Show the BEAST study of Dhaka air pollution':'air-pollution',
  'BEAST slides':'beast-slides',
  'What is the method of moments?':'random-sample-method-of-moments'
}))assert.equal((await guide.lookup(question))?.id,id,question);

for(const query of ['write a poem about rain','one step at a time',
  '/help TMLE','[File · example.txt] TMLE','']){
  assert.equal(await guide.lookup(query),null,query);
}
assert.equal((await guide.lookup('Who created StatLab AI?')).name,'StatLab AI');
assert.ok(index.search('TMLE').some(r=>r.id==='exact'));
assert.deepEqual(index.search('zzzxzz'),[]);
const sample='Why does score orthogonality fail?';
const history=[{role:'user',content:'Earlier question'},{role:'assistant',content:'Earlier answer'},{role:'user',content:sample}];
const copy=history.map(turn=>({...turn}));
await guide.prepare(copy,'standard');
assert.deepEqual(copy.slice(0,-1),history.slice(0,-1));
assert.equal(history.at(-1).content,sample);
assert.match(copy.at(-1).content,/ask what they predict/);
assert.equal(copy.at(-1).content.split('[StatLab reference]').length,2);
for(const content of ['/help TMLE','[File · data.csv] TMLE','mean of 4, 9, 12','TMLE '+'x'.repeat(9700)]){
  const msg=[{role:'user',content}];
  await guide.prepare(msg,'standard');
  assert.equal(msg[0].content,content);
}
const short=[{role:'user',content:'Explain TMLE in one sentence'}];
await guide.prepare(short,'standard');
assert.doesNotMatch(short[0].content,/ask what they predict/);

// Simulate later publications and a fresh page load. The new lesson has no keywords.
const row=map.catalog[0];
const future={id:'survival-curves',label:'Kaplan–Meier survival curves',title:'Which trees survived the drought?',
  story:'An orchard keeps a register of saplings. Account for right censoring.',task:'Predict the next step.',
  math:'S(t) is a survival probability.',check:'Which tree leaves the risk set?',answer:'The censored one.'};
function refresh(lesson){
  return createIndex({...map,catalog:[...map.catalog,{...row,lesson,url:'teaching/demo/#'+lesson.id}]},data);
}
const added=refresh(future);
assert.equal(added.match('Explain Kaplan Meier survival curves')?.id,future.id);
assert.equal(added.match('What is right censoring?')?.id,future.id);
assert.equal(added.search('orchard')[0].id,future.id);
const revised=refresh({...future,story:'A revised example.',keywords:['সারভাইভাল বিশ্লেষণ']});
assert.match(revised.match('সারভাইভাল বিশ্লেষণ কী?').context,/A revised example/);
assert.equal(revised.search('orchard').length,0);
assert.equal(refresh({...future,excludeFromSearch:true}).all.length,index.all.length);
assert.equal(refresh({...future,label:'Longitudinal TMLE'}).match('Explain longitudinal TMLE').id,future.id);
// Recognize new note text, material descriptions and research without touching the guide.
const additions={notes:[{id:'juniper-note',title:'When does the trial end?',paragraphs:['Use restricted mean survival time.']}],
  materials:[{id:'juniper-lab',title:'Survival worksheet',description:'Try a logrank comparison.',url:'teaching/demo.pdf'}],
  publications:[{id:'juniper-paper',title:'Growth in the orchard',summary:'Compare irrigation schedules in juniper seedlings.'}]};
const extended=createIndex({...map,catalog:[],subjects:[{name:'Future course',groups:[
  {title:'Study design',notes:['juniper-note'],extras:['juniper-lab']}]}]},additions);
assert.equal(extended.match('restricted mean survival time')?.id,'juniper-note');
assert.equal(extended.match('logrank comparison')?.id,'juniper-lab');
assert.equal(extended.match('juniper seedlings')?.id,'juniper-paper');
const draftNote={id:'unlisted',title:'Unlisted example',paragraphs:['Not in a public group.']};
const fake={...map,catalog:[],subjects:[{name:'Demo',groups:[{title:'Demo',notes:[],extras:['unsafe']}]}]};
for(const url of ['javascript:alert(1)','//elsewhere.invalid','../outside','data:text/html,unsafe']){
  const bad=createIndex(fake,{notes:[draftNote],materials:[{id:'unsafe',title:'Unsafe link',url}]});
  assert.equal(bad.all.length,0);
}
console.log('IS-3 source, draft, request and update tests passed for',index.all.length,'published entries.');
