import {noise} from '../comparisons.js';
import {choice,stats,pct,table,fixed,signed} from '../../../course/tools.js';
export default {
 id:'noise',label:'Sparse cells and noisy weights',title:'Do the rarest registers explain the whole gap?',
 keywords:["sparse cells", "noisy weights"],
 story:'A data-entry error perturbs the odds of a bus offer in just one neighborhood. Mina groups her 100-student registers by the number of distant students who received an offer. The worst group might also be uncommon.',
 task:'Switch between error within each group and its contribution to the total. Then move the noise to nearby students. Compare the gap with the change in TMLE’s own MSE.',
 controls:[choice('q','Starting risk','Near',{Oracle:'Truth',Near:'2 pp too high',Far:'25 pp too high'}),choice('where','Perturb access for','1',{1:'Distant students',2:'Nearby students'}),choice('size','Log-odds shock','0.7',{'0':'None','0.35':'±0.35','0.7':'±0.70','1.4':'±1.40'}),choice('scale','Show','contribution',{gap:'Within-group MSE gap',contribution:'Weighted contribution'})],
 render({q,where,size,scale}){
  const get=b=>noise[q+where+size+b],all=get('all'), rows=['zero','one','two','more'].map(get);
  return {chart:signed('MSE difference by distant offer count',rows.map((r,i)=>[i===3?'3 or more':i+' offered',r[scale],r[scale]>0?2:0]),v=>fixed(v,5)),
   stats:stats(['Total gap',fixed(all.gap,5)],['TMLE MSE change',fixed(all.deltaT,5)]),
   explanation:`${scale==='gap'?'These bars compare estimators within bins. Weight each bar by its bin frequency before adding.':'The signed bars sum to the overall gap up to rounding.'} Positive gaps favor one-step. The second number compares TMLE to itself with correct access.`,
   detail:table(['Count','Registers','Frequency','Within gap'],rows.map((r,i)=>[i===3?'3+':i,r.rows,pct(r.prob),fixed(r.gap,5)]))};
 },
 math:String.raw`Study 06 keeps the same 20,000 synthetic registers. True risk is 30% for distant students and 10% for others. Access is 5% and 55%. An independent fair sign Z changes one group’s fitted log-odds by ±a. This is a stress test.
$$\operatorname{logit}h_j=\operatorname{logit}g_j+aZ$$
For each register take the difference L of TMLE squared error minus raw one-step squared error. The law of total expectation weights the conditional losses by how often each bin B occurs.
$$E[L]=\sum_b P(B=b)E[L\mid B=b]$$
A smaller relative gap could arise because one-step got much worse. To measure damage to targeting itself, compare its loss at noisy h to its loss at true g on the same registers. The bins describe observed samples and do not identify a causal effect of group size.`,
 check:'What if 2% of registers have a gap of +0.1?',answer:'Their contribution is 0.02 × 0.1 = +0.002. A much smaller gap of −0.004 in the other 98% contributes −0.00392. The overall gap would favor TMLE.'
};
