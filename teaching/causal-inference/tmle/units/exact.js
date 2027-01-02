import {choice,slider,lines,array,stats,pct,fixed} from '../../../course/tools.js';

// Binomial weights are generated recursively for the ranges in this experiment.
export function risk(n,g,p,h=g){
 const empty=(1-g)**n;
 let prob=empty,c=0;
 for(let m=1;m<=n;m++){
  prob*=((n-m+1)/m)*(g/(1-g));
  c+=prob/m;
 }
 const v=p*(1-p);
 return q=>{
  const err=(q-p)**2;
  const os=g*(v+(1-g)*err)/(n*h*h)+(1-g/h)**2*err;
  const tmle=v*c+empty*err;
  return {os,tmle,empty,gap:tmle-os};
 };
}
export default {
 id:'exact',label:'One-step vs. TMLE',title:'When does one-step beat TMLE?',
 keywords:["one-step TMLE", "one-step estimator TMLE", "finite sample risk", "one-step better", "one-step win", "one-step MSE", "ওয়ান স্টেপ টিএমএলই"],
 story:'A small school runs a lottery for breakfast vouchers. Each student independently has a 5% chance of an offer. Among students with offers the probability of eating breakfast is 60%. A pilot gives a fixed forecast q. Should the school trust the observed fraction or correct the pilot estimate?',
 task:'Start with q equal to the truth. Move the pilot forecast away from the truth and find where the two curves cross. Change the offer probability.',
 controls:[choice('n','Students','100',{20:'20',100:'100',500:'500'}),choice('g','True offer probability','5',{1:'1%',5:'5%',20:'20%'}),choice('p','True outcome risk','60',{5:'5%',60:'60%'}),slider('q','Initial forecast',60,1,99,1,'%')],
 render({n,g,p,q}){
  const model=risk(+n,g/100,p/100), values=array(99).map(i=>model((i+1)/100)), v=values[q-1];
  return {chart:lines({title:'Exact MSE vs starting forecast (%)',labels:values.map((_,i)=>[1,25,50,75,99].includes(i+1)?i+1:''),series:[['TMLE',values.map(x=>x.tmle)],['One-step',values.map(x=>x.os)]],points:false,focus:q-1,tick:v=>fixed(v,v<.01?4:3)}),
   stats:stats(['TMLE MSE',fixed(v.tmle,6)],['One-step MSE',fixed(v.os,6)],['No offers',pct(v.empty,2)]),
   explanation:`${v.gap>0?'One-step':'TMLE'} has lower expected squared error here. ${q===+p?'The pilot is exact. Even then, a small random denominator can make the observed fraction noisy.':'Moving q changes the one-step residual and the cost of relying on q in empty samples.'}`,
   detail:'<p>Study 01 · Exact binomial calculation, no simulation noise. Risks are squared probability errors. All samples count, including those with zero offers.</p>'};
 },
 math:String.raw`With no covariates let M be the offer count and S the successes. M is binomial with parameters n,g. Given M, S is binomial with parameters M,p. The raw one-step uses known g and fixed q. The logistic score S−Mq*=0 gives q*=S/M when M>0. When M=0 keep q by convention.
$$O=q+\frac{S-Mq}{ng},\qquad T=\begin{cases}S/M&M>0\\q&M=0\end{cases}$$
Put v=p(1−p) and b=q−p. Conditional variance of S/M is v/M. For O the conditional mean error is b(1−M/ng) and its variance is Mv/(ng)². Average the squared conditional errors and variances over M.
$$R_T=v\sum_{m=1}^n\frac{P(M=m)}m+(1-g)^nb^2$$
$$R_O=\frac{v+(1-g)b^2}{ng}$$
One-step wins exactly when R_T−R_O is positive. A near-perfect q can favor one-step, while poor forecasts can favor targeting. This calculation assumes fixed q independent of the evaluation data. A normalized residual correction coincides with T in this one-group design.`,
 check:'Why does a smaller bias not settle the comparison?',answer:'With true g, O is unbiased. T has bias (1−g)ⁿ(q−p). Even so, the variance of O increases with the squared forecast error. At n=100, g=5%, p=60%, changing q from 60% to 30% reverses the MSE ranking.'
};
