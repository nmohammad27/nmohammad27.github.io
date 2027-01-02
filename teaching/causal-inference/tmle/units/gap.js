import {paired} from '../comparisons.js';
import {choice,sampleSize,stats,pct,signed,fixed,table} from '../../../course/tools.js';
export default {
 id:'gap',label:'Where the MSE gap comes from',title:'Which part of the update cost us accuracy?',
 keywords:["MSE gap", "cross term", "squared shift"],
 story:'Mina compares the same 20,000 simulated registers twice. Her colleague sees a larger second-order remainder and blames it for every loss. Mina asks whether the update also counters some of the original sampling error.',
 task:'Start with true access and nearly correct predictions. Switch to poor predictions. Then choose the decomposition by source. Can TMLE lose when the product remainder is zero?',
 controls:[sampleSize,choice('q','Starting risk','Near',{Near:'2 pp too high',Far:'25 pp too high',Oracle:'True risks',Train:'Independent training'}),choice('g','Access used','True',{True:'True 5% and 55%',Under:'2.5% and 55%',Over:'12.5% and 55%',Train:'Independent training'}),choice('view','Decomposition','loss',{loss:'By change in loss',sources:'By error source'})],
 render({n,q,g,view}){
  const v=paired[q+g+n], z=v.mcse*1.96;
  const components=view==='loss'?[['Cross term',v.cross,1],['Squared shift',v.square,2]]:[['Empirical C₃',v.C3,1],['Product C₄',v.C4,2]];
  return {chart:signed('Contributions to paired MSE difference',components.concat([['Total',v.gap,0]]),v=>fixed(v,6)),
   stats:stats(['One-step MSE',fixed(v.OS_mse,6)],['TMLE MSE',fixed(v.T_mse,6)],['Gap',fixed(v.gap,6)]),
   explanation:`${Math.abs(v.gap)<z?'The Monte Carlo interval spans zero.':v.gap>0?'Raw one-step has smaller MSE in this setting.':'TMLE has smaller MSE in this setting.'} The approximate 95% Monte Carlo interval for the gap is [${fixed(v.gap-z,6)}, ${fixed(v.gap+z,6)}]. This describes simulation uncertainty.`,
   detail:table(['n','Gap','MC SE','Worse fit, better target'],[100,500,2000].map(n=>{const r=paired[q+g+n];return [n,fixed(r.gap,6),fixed(r.mcse,6),pct(r.worseQbetterTarget)]}))+'<p>Last column counts all draws in which updating worsened population prediction loss yet TMLE beat raw one-step on squared target error. Study 03, 20,000 paired draws per row.</p>'};
 },
 math:String.raw`For one register let e=O−ψ₀ be the one-step error, d=T−O the targeting difference and L the difference in squared errors. Square before averaging. The shift always contributes a nonnegative square. The cross term can outweigh it.
$$L=(e+d)^2-e^2=2ed+d^2$$
Define F(v)=v+A(Y−v)/h and R(v,h)=E[(1−g/h)(v−p)]. P evaluates each fitted function on fresh data. Since targeting solves the residual equation, T=PₙF(q*) and O=PₙF(q). Add and subtract P.
$$d_3=(P_n-P)[F(q^*)-F(q)],\quad d_4=R(q^*,h)-R(q,h)$$
$$d=d_3+d_4,\qquad C_j=\operatorname{average}[(2e+d)d_j]$$
Thus C₃+C₄ is the paired MSE gap. These are signed contributions, not independent causes. The simulation knows p,g and ψ₀. In real registers we cannot observe this decomposition directly. The paired Monte Carlo SE is the sample SD of L divided by the square root of the number of draws.`,
 check:'Why can one-step win with perfectly known access?',answer:'True access makes C₄ zero. Empirical imbalance can still interact with the fitted update. At n=100 with forecasts two points high, the cross term is about −0.00274 and the square is +0.00781. Their sum is +0.00508, favoring one-step.'
};
