// Run from the repository root with Node 24. No packages or server required.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {catalog,subjects,supplemental,shortNotes} from './map.js';
import {cells} from '../causal-inference/tmle/units/eif.js';
import {risk} from '../causal-inference/tmle/units/exact.js';
import {disjoint} from '../causal-inference/tmle/units/remainder.js';
import {intervals} from '../causal-inference/tmle/units/linearization.js';
import {pilot,paired,beta,noise} from '../causal-inference/tmle/comparisons.js';
import {heldOut} from '../causal-inference/dml/lessons.js';

const root=new URL('../../',import.meta.url);
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} differs from ${b}`);
const exists=path=>assert.ok(fs.existsSync(new URL(path,root)),path);
const {materials,notes}=vm.runInNewContext(fs.readFileSync(new URL('data/content.js',root),'utf8')+'\n;({materials,notes})');
const groups=subjects.flatMap(s=>s.groups);
for(const [resources,prop] of [[[...materials,...supplemental],'extras'],[[...notes,...shortNotes],'notes']]){
  const ids=groups.flatMap(g=>g[prop]);
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ids)assert.ok(resources.some(m=>m.id===id),id);
  for(const item of resources){
    if(item.id!=='tmle-bus')assert.ok(ids.includes(item.id),item.id+' has no section');
    const path=item.url||item.related?.[1];
    if(path&&!path.startsWith('https:'))exists(path);
  }
}
const ids=new Set();
let combinations=0;
for(const {lesson:l,url,group} of catalog){
  assert.match(l.id,/^[a-z][a-z0-9-]*$/);
  assert.ok(!ids.has(l.id),l.id);ids.add(l.id);
  exists(url.split('#')[0]+'index.html');
  for(const k of ['title','label','story','task','check','answer','math'])assert.ok(l[k]?.trim(),l.id+' '+k);
  assert.ok(l.math.includes('$$'));
  for(const id of Object.keys(group.breaks))assert.ok(group.items.some(v=>v.id===id),id);
  assert.equal(new Set(l.controls.map(c=>c.id)).size,l.controls.length);
  function test(i,values){
    if(i===l.controls.length){
      const result=l.render(values);
      for(const key of ['chart','stats','detail','explanation']){
        assert.equal(typeof result[key],'string',l.id+' '+key);
        assert.doesNotMatch(result[key],/NaN|undefined|Infinity/,l.id+' '+key);
      }
      combinations++;return;
    }
    const c=l.controls[i];
    if(c.options)assert.ok(Object.hasOwn(c.options,c.value),l.id+' '+c.id);
    else assert.ok(c.min<=c.value && c.max>=c.value && c.step>0);
    const options=c.options?Object.keys(c.options):[c.min,c.value,c.max];
    for(const x of options)test(i+1,{...values,[c.id]:x});
  }
  test(0,{});
}
const E=f=>cells.reduce((s,r)=>s+r.mass*f(r),0);
close(E(()=>1),1);close(E(x=>x.d1),0);close(E(x=>x.d0),0);
close(E(x=>x.d1**2),.6144); close(E(x=>x.ipw**2),1.0704);
close(E(x=>(x.d1-x.d0)**2),.8056);close(E(x=>x.d1*(x.ipw-x.d1)),0);
close(cells.find(x=>x.w*x.a*x.y===1).d1,1.84);
const model=risk(100,.05,.6);
close(model(.6).os,.048); close(model(.3).os,.0651);
assert.ok(model(.6).gap>0 && model(.3).gap<0);
const example=disjoint(.04,.125);
close(example.os,.20);close(example.tmle,.1776763432);close(example.score(example.eps),0);
for(const r of [...Object.values(pilot),...Object.values(paired),...Object.values(beta)])close(r.gap,r.T_mse-r.OS_mse);
for(const r of Object.values(paired)){
  close(r.gap,r.C3+r.C4);close(r.gap,r.cross+r.square);
}
for(const [key,r] of Object.entries(noise)){
  if(!key.endsWith('all'))continue;
  const bins=['zero','one','two','more'].map(b=>noise[key.slice(0,-3)+b]);
  close(bins.reduce((s,v)=>s+v.prob,0),1);
  close(bins.reduce((s,v)=>s+v.contribution,0),r.gap);
  for(const v of bins)close(v.gap*v.prob,v.contribution);
}
for(const n of [100,500,2000]){
  const base=intervals(n,'none');
  intervals(n,'edge').forEach((r,i)=>{
    close(r.se,base[i].se);
    close((r.center-base[i].center)*Math.sqrt(n),.5);
  });
}
for(const k of [2,4]){
  close(heldOut(0,k).m,.5);close(heldOut(0,k).l,0);close(heldOut(2,k).l,.5);
}
console.log(`Passed ${ids.size} lessons, ${combinations} control combinations, directory links and numerical checks.`);
