import {target,mean,population} from '../methods.js';
import {overlap} from '../studies.js';
import {lines,pct,pp,stat,table} from '../plots.js';
import {choice,sampleSize,truth,short} from '../../../course/tools.js';

export default {id:'overlap',label:'Overlap and coverage',title:'Why did the 95% interval miss so often?',
 keywords:["positivity", "poor overlap", "lack of overlap", "overlap", "পজিটিভিটি"],
 story:'A testing service offers a reminder before an exam. It reaches 30% of students overall, but almost all reminders go to nearby students. The analyst reports a narrow interval for the absence rate if everyone received one. How well did the service actually learn about distant students?',
 task:'Reduce access in the distant group without changing the overall 30% rate. Try the rare-event setting. Compare the nominal 95% with how often intervals contain the truth.',
 controls:[sampleSize,choice('rate','True absence risk','20',{'20':'20% overall','2':'2% overall'}),choice('level','Distant access','3',{'0':'30%','1':'10%','2':'2.5%','3':'1%'})],
 render({n,rate,level}){
  const rows=overlap[rate+'-'+n],d=rows[level], expected=+n*d.g1/2;
  return {
   chart:lines({title:'95% interval coverage by distant access',labels:['30%','10%','2.5%','1%'],series:[['Actual coverage',rows.map(x=>x.T_cover)],['Nominal',rows.map(()=>.95)]],focus:+level,tick:v=>pct(v,0),range:[0,1]}),
   stats:stat('Coverage',pct(d.T_cover))+stat('Empty group',pct(d.emptyCell))+stat('Effective n',d.ess.toFixed(1)),
   explanation:`At ${pct(d.g1,1)} access, expect ${short(expected)} distant recipients per register. A single distant recipient gets weight ${short(1/d.g1)}. ${pct(d.emptyCell)} of samples have at least one group without a recipient. A small reported SE can hide a lack of information.`,
   detail:table(['Group','Access','Risk if offered','Weight'],[['Distant',pct(d.g1),pct(+rate*.015),short(1/d.g1)],['Nearby',pct(d.g2),pct(+rate*.005),short(1/d.g2)]])+
    `<p>20,000 simulated registers. True access probabilities, initial risks 2 pp too high. ${pct(d.boundary)} of samples have zero recipients or identical outcomes among all recipients. All samples count toward coverage.</p>`
  };
 },
 math:String.raw`A treated student with an unexpected outcome contributes a large residual when access is rare. The efficient influence function (EIF) evaluated at the targeted fit combines that correction with the student’s predicted risk relative to the mean.
$$D_i=\frac{A_i}{h_i}(Y_i-q_i^*)+q_i^*-\hat\psi$$
$$\widehat{SE}=sd(D_i)/\sqrt{n},\quad CI=\hat\psi\pm1.96\,\widehat{SE}$$
The effective sample size shown is the average of (ΣH)²/ΣH² for H=A/h, counted as zero without recipients. For no recipients the simulation keeps the initial fit. For all-zero or all-one recipient outcomes it takes the logistic limit. Such cases can collapse the estimated SE. Cross-fitting reduces reuse of outcomes, but it cannot create observations where none exist.`,
 check:'If an offer is impossible for distant students, what happens?',answer:'The universal-offer risk is not identified from these data alone without additional assumptions. Consider changing recruitment, collecting support or narrowing the target population explicitly.'
};
