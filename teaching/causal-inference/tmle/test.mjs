// Node 24. Check against selected numerical checkpoints from the R simulation.
import assert from 'node:assert/strict';
import {lessons} from './lessons.js';
import {target,population,slice} from './methods.js';
import {studies,curves,overlap} from './studies.js';
const close=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,`${x} differs from ${y}`);
const register={N:[50,50],M:[1,21],S:[1,0],q:[.32,.12],g:[.5/49,31.5/53]};
const result=target(register);
close(result.tmle,.540619349425063);
close(result.os,.844);
close(result.score(result.eps),0);
close(target({...register,g:[.05,.55]}).tmle,.43719650542326);
close(target({...register,S:[0,0]}).tmle,0);
close(target({...register,S:register.M}).tmle,1);
assert.throws(()=>target({...register,g:[0,.55]}));
for(const dq of [-.08,0,.15,.30]){
  for(const dg of [-.04,0,.15,.45]){
    const fit=population(dq,dg);
    if(dq===0||dg===0)close(fit.bias,0);
    close(fit.bias,.5*dg/fit.g[0]*(fit.star[0]-.30));
  }
}
for(let i=0;i<=100;i++){
  close(slice(i/100,'True',curves.True.eps).star,slice(i/100,'HalfAll',curves.HalfAll.eps).star);
}
for(const runs of Object.values(studies)){
  assert.deepEqual(runs.map(r=>r.n),[100,500,2000]);
  for(const r of runs){
    close(r.T_rmse**2,r.T_bias**2+r.T_sd**2);
    close(r.gap,r.T_rmse**2-r.OS_rmse**2);
  }
}
for(const values of Object.values(overlap)){
  for(const r of values){
    close(r.g1+r.g2,.6);
    assert.ok(r.T_cover>=0&&r.T_cover<=1);
  }
}
for(const lesson of lessons){
  function test(idx,state){
    if(idx===lesson.controls.length){
      const result=lesson.render(state);
      for(const value of Object.values(result))assert.doesNotMatch(value,/NaN|undefined|Infinity/);
      return;
    }
    const c=lesson.controls[idx];
    for(const x of c.options?Object.keys(c.options):[c.min,c.value,c.max])test(idx+1,{...state,[c.id]:x});
  }
  test(0,{});
}
console.log("Passed R checkpoints, population identities, scaling, RMSE and interactive controls.");
