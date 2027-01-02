import {slider,stats,pp,pct,target,lines,array,ticks,table} from '../../../course/tools.js';
export function disjoint(error,access){
 const g=[.05,.55],p=[.30,.10],q=[.30,.10+error],h=[access,.55];
 return target({N:[1,1],M:g,S:g.map((v,i)=>v*p[i]),q,g:h});
}
export default {
 id:'remainder',label:'When targeting fails',title:'Can a solved score move a correct answer away from the truth?',
 keywords:["solved score", "solving an estimating equation", "wrong nuisance functions", "both nuisance models wrong", "targeting failure", "targeting counterexample", "targeting fails", "TMLE fail both models", "TMLE fails both models"],
 story:'Mina’s distant risk prediction is exactly right, but her estimate of distant access is wrong. Nearby she has the opposite problem. Her one-step answer happens to be exactly 20%. A colleague asks her to solve the targeting equation anyway.',
 task:'At 12.5% distant access and a nearby forecast four points too high, inspect the targeted risks. Then restore true access to 5%.',
 controls:[slider('access','Distant access used',12.5,2.5,25,.5,'%'),slider('error','Nearby risk error',4,-8,12,1,' pp')],
 render({access,error}){
  const xs=array(46).map(i=>2.5+i/2), runs=xs.map(h=>disjoint(error/100,h/100)), i=Math.round(2*(access-2.5)),r=runs[i];
  return {chart:lines({title:'Population bias (pp) by distant access used (%)',labels:ticks(xs,9),series:[['TMLE',runs.map(x=>100*(x.tmle-.2))],['One-step',runs.map(()=>0)]],points:false,focus:i,range:error===0?[-1,1]:undefined}),
   stats:stats(['One-step',pct(r.os,3)],['TMLE',pct(r.tmle,3)],['Remaining bias',pp(r.tmle-.2,3)]),
   explanation:`The population score is zero after targeting. The distant forecast changes from 30% to ${pct(r.star[0],2)}. ${Math.abs(r.tmle-.2)<1e-9?'The product remainder vanishes.':'That change places both errors in the same group.'}`,
   detail:table(['Group','Truth','Start','Targeted'],[['Distant','30%','30%',pct(r.star[0],2)],['Nearby','10%',pct(.1+error/100),pct(r.star[1],2)]])};
 },
 math:String.raw`Keep fitted functions fixed and integrate over the true law. The group masses are 1/2. True probabilities are p=(.30,.10) and g=(.05,.55). Define the remainder for any risk v by conditioning the weighted residual on W.
$$R(v,h)=E[(1-g/h)(v-p)]$$
$$O-\psi_0=R(q,h),\qquad T-\psi_0=R(q^*,h)$$
Initially each product is zero. In the distant group q=p. In the nearby group h=g. But a single logistic coefficient moves both forecasts to solve E[(g/h)(p−q*)]=0. Only the distant term remains in the new product.
$$T-0.20=\tfrac12(1-0.05/h_1)(q^*_1-0.30)$$
Neither initial nuisance function is correct everywhere. This example shows why correctness in different groups does not supply the usual double robustness guarantee. It is a population calculation with fixed errors, separate from finite-sample variance.`,
 check:'Can the error disappear by collecting more observations under these fixed fits?',answer:'At the default settings one-step is 0.20 and TMLE is approximately 0.177676. The limiting gap in squared errors is about 0.000498. Repairing distant access or the nearby risk removes it. More rows alone cannot repair fixed errors.'
};
