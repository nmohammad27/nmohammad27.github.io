import {beta} from '../comparisons.js';
import {choice,stats,bars,pct,fixed,table} from '../../../course/tools.js';
export default {
 id:'continuous',label:'Cross-fitted case study',title:'Does the result survive a more realistic prediction problem?',
 keywords:["continuous covariate", "cross fitted case"],
 story:'The district replaces its two neighborhoods with continuous travel and household scores plus a binary indicator. Mina can no longer use two cell averages. She tries five-fold logistic ridge predictions and compares corrections on exactly the same simulated registers.',
 task:'Compare known and learned access. Stress the assignment mechanism. Does clipping the raw answer or flooring fitted probabilities change your conclusion?',
 controls:[choice('n','Sample size','100',{100:'100',500:'500'}),choice('alpha','Outcome intercept','-2.5',{'-2.5':'−2.5 (lower risk)','-0.5':'−0.5 (higher risk)'}),choice('mode','Access','Original',{Original:'Original',Stress:'Poor overlap'}),choice('fit','Prediction scheme','FitBoth',{Oracle:'Both true',NearTrue:'Near risk, true access',NearFit:'Near risk, fitted access',FitTrue:'Fitted risk, true access',FitBoth:'Both fitted',FitFloor:'Both fitted, 5% floor'})],
 render({n,alpha,mode,fit}){
  const get=k=>beta[k+mode+alpha+n], r=get(fit);
  const v=['T_mse','OS_mse','Clip_mse','Norm_mse'].map((k,i)=>[['TMLE','One-step','Clipped','Normalized'][i],Math.sqrt(r[k]),i]);
  return {chart:bars('Root mean squared error',v,Math.max(...v.map(a=>a[1]))*1.04,x=>pct(x,2)),
   stats:stats(['True risk',pct(r.target,2)],['Effective n',fixed(r.ess,1)],['Raw outside [0,1]',pct(r.outsideOS)]),
   explanation:`The TMLE minus raw one-step MSE gap is ${fixed(r.gap,6)} with Monte Carlo SE ${fixed(r.mcse,6)}. ${Math.abs(r.gap)<=1.96*r.mcse?'The gap is small relative to simulation uncertainty.':'The smaller RMSE belongs to '+(r.gap>0?'raw one-step.':'TMLE.')} Boundary draws account for ${pct(r.boundary)}.`,
   detail:table(['Model','One-step MSE','TMLE MSE'],['FitTrue','FitBoth','FitFloor'].map((k,i)=>[['True g','Fitted g','5% floor'][i],fixed(get(k).OS_mse,6),fixed(get(k).T_mse,6)]))+'<p>Study 05 · 1,500 draws per setting. The table holds fitted outcomes fixed. A floor changes access weights. Clipping changes the final estimate.</p>'};
 },
 math:String.raw`Independent U and V follow Beta(2,5) and Beta(5,2), and Z is Bernoulli with probability 0.35. The true offered risk is p. Near adds 0.15 to its log-odds.
$$\operatorname{logit}p=\alpha-0.7+2.2U-V+0.7Z$$
$$\operatorname{logit}g=-0.8+2U-0.8V+0.6Z$$
$$\operatorname{logit}g_{stress}=-2.4+3U-1.2V+0.9Z$$
Fit on four folds and predict the fifth, rotating through all folds. Outcome training uses offered students. Access training uses everyone in the training folds. Learned access is restricted to [0.005,0.995] with an optional 0.05 floor. One pooled logistic targeting step uses all held-out predictions.
Compare estimators using squared error against the integrated risk, keeping empty and unanimous samples. A cross-fitted implementation still needs overlap. The next course section explains exactly what separating training from evaluation buys us.`,
 check:'Should we choose an estimator simply because it won one row?',answer:'No. Compare the target, design, nuisance fitting, overlap, boundary rule and Monte Carlo uncertainty. In the original lower-risk design with n=100 and both fits learned, TMLE MSE is about 0.00152 versus 0.00166 for raw one-step. A different design can reverse the ranking.'
};
