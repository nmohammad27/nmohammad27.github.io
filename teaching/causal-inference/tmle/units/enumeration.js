import {choice,stats,pp,pct,signed,fixed,table} from '../../../course/tools.js';
import {pilot} from '../comparisons.js';
const cases=[[.3,.1],[.1,.3],[.2,.1],[.1,.2]];
export default {
 id:'enumeration',label:'Two-group enumeration',title:'Can moving the higher risk reverse the winner?',
 keywords:["two-group enumeration"],
 story:'Ten pupils live far away and ten live nearby. Pass offers reach 10% and 50% respectively. Mina tries to generalize the one-school result. She swaps which group has the higher risk while keeping the population mean fixed within each pair.',
 task:'Start with the smoothed pilot. Compare the first two rows. Then change the comparator from raw to normalized one-step.',
 controls:[choice('q','Initial forecast','Pilot',{Pilot:'Smoothed within sample',Oracle:'True risks',Near:'2 pp too high',Far:'25 pp too high'}),choice('g','Distant access used','True',{True:'10% (true)',Under:'5%',Over:'25%'}),choice('other','Compare with','OS_mse',{OS_mse:'Raw one-step',Norm_mse:'Normalized correction',Clip_mse:'Clipped one-step'})],
 render({q,g,other}){
  const runs=cases.map(([a,b])=>pilot[q+g+a+b]), labels=cases.map(([a,b])=>100*a+'% / '+100*b+'%');
  const diff=runs.map(r=>r.T_mse-r[other]);
  return {chart:signed('TMLE minus comparator MSE',diff.map((v,i)=>[labels[i],v,v>0?2:0]),v=>fixed(v,5)),
   stats:stats(['States per row','4,356'],['Lower TMLE error',diff.filter(x=>x<0).length+' of 4']),
   explanation:'Each label gives distant risk first, nearby risk second. Positive bars favor the comparator. Swapping risks changes how often a rare recipient carries a large residual.',
   detail:table(['Risks','TMLE','Other','Boundary'],runs.map((r,i)=>[labels[i],fixed(r.T_mse,5),fixed(r[other],5),pct(r.boundary)]))};
 },
 math:String.raw`In group j, possible offer counts range from 0 to 10. With m offers there are m+1 possible event counts. This gives 66 states per group and 66² combinations. The groups are independent. Multiply binomial probabilities across groups.
$$P(m,s)=\prod_{j=1}^2 b(m_j;10,g_j)b(s_j;m_j,p_j)$$
For each state fit both estimators. The pilot uses (S+0.5)/(M+1). Normalization divides the residual correction by the mean weight when positive. Clipping bounds the raw result to [0,1]. For no offers keep the plug-in for TMLE and normalization. For unanimous offered outcomes use the logistic limit.
$$\Delta=\sum_{m,s}P(m,s)\{(T-\psi)^2-(O-\psi)^2\}$$
Study 02 evaluates this sum with numerical score roots. There is no Monte Carlo sampling. Swapping p values preserves ψ but changes the outcome distribution where weights are largest.`,
 check:'What happens in the first two rows for the pilot with true access?',answer:'The raw-comparator gaps are about +0.000832 and −0.000829. The sign switches. The normalized gaps are both positive. The comparator definition changes the question.'
};
