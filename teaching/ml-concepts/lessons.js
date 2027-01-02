import {slider,choice,stats,array,ticks,lines,table,pct,fixed,mean,bars} from '../course/tools.js';
export const lessons=[
{
 id:'validation',label:'Validation error',title:'Should a route planner memorize yesterday’s delays?',
 keywords:["overfitting", "overfit", "underfitting", "underfit", "cross validation", "training error", "data leakage", "ওভারফিটিং"],
 story:'Four bus stops have long-run delays of 6, 8, 10 and 12 minutes. Yesterday there was a local disruption. A planner can follow every bump or shrink each observation toward nine minutes. Tomorrow’s measurements are already in a sealed envelope.',
 task:'Choose how strongly to follow yesterday before inspecting the errors. Compare training loss with tomorrow’s loss.',
 controls:[slider('mix','Follow yesterday',100,0,100,5,'%'),choice('shock','Tomorrow','new',{new:'New disruptions',repeat:'Yesterday repeats'})],
 render({mix,shock}){
  const y=[3,12,6,15], test=shock==='repeat'?y:[7,7,11,11],pred=t=>y.map(v=>9+t*(v-9)),loss=(t,z)=>mean(pred(t).map((v,i)=>(v-z[i])**2)),xs=array(21).map(i=>i*5);
  const errors=xs.map(x=>loss(x/100,test));
  return {chart:lines({title:'Mean squared error vs weight on yesterday (%)',labels:ticks(xs),series:[['Tomorrow',errors],['Training',xs.map(x=>loss(x/100,y))]],focus:mix/5,points:false}),
   stats:stats(['Training MSE',fixed(loss(mix/100,y),2)],['Tomorrow MSE',fixed(errors[mix/5],2)],['Best on grid',xs[errors.indexOf(Math.min(...errors))]+'%']),
   explanation:'Training error is minimized by memorization. Tomorrow’s result depends on whether the local disruptions recur. Repeatedly tuning against tomorrow turns it into validation data.',
   detail:table(['Stop','Yesterday','Prediction','Tomorrow'],pred(mix/100).map((v,i)=>[i+1,y[i],fixed(v,1),test[i]]))};
 },
 math:String.raw`Let t be the slider divided by 100. The constant predictor is the training mean. A convex combination moves each prediction toward that stop’s observation.
$$\hat y_i=9+t(y_i-9),\quad L(t;z)=\tfrac14\sum_{i=1}^4(\hat y_i-z_i)^2$$
Differentiate with respect to t. Divide the inner product of training deviations and validation deviations by the sum of squared training deviations and restrict the result to [0,1]. For the new disruptions this gives 12/90. The closest slider setting is 15%. Reserve a later period for a final evaluation.`,
 check:'If the validation loss is lowest at 15%, can we report it as unbiased test performance?',answer:'No. We selected 15% by inspecting this validation set. Evaluate the chosen weight on another untouched time period and consider whether the route conditions have changed.'
},
{
 id:'threshold',label:'Classification decisions',title:'Which pupils should get a reminder?',
 keywords:["classification threshold", "decision threshold", "false positive cost", "false negative cost"],
 story:'A teacher can send reminders to pupils predicted to miss a study session. Four risk groups each contain ten pupils. The teacher dislikes unnecessary messages, but missing a pupil who needs help costs more.',
 task:'Choose a threshold. Raise the cost of a missed case and compare the cheapest rule with the most accurate rule.',
 controls:[slider('t','Send at or above',50,0,100,5,'%'),slider('cost','Cost of missing a case',4,1,12)],
 render({t,cost}){
  const risks=[10,30,60,90], count=z=>risks.reduce(([fp,fn],p)=>p>=z?[fp+10-p/10,fn]:[fp,fn+p/10],[0,0]);
  const loss=z=>{const [a,b]=count(z);return a+cost*b}, xs=array(21).map(x=>5*x), [fp,fn]=count(t);
  return {chart:lines({title:'Total cost by threshold (%)',labels:ticks(xs),series:[['Cost on grid',xs.map(loss)]],focus:t/5}),
   stats:stats(['Unneeded',fp],['Missed',fn],['Cost',loss(t)],['Accuracy',pct(1-(fp+fn)/40)]),
   explanation:'Each unnecessary message costs one unit. Each missed case costs '+cost+'. The points show evaluated thresholds. Cross a group’s score to change who gets a reminder.',
   detail:table(['Risk','Absent / 10','Decision'],risks.map(p=>[p+'%',p/10,p>=t?'Send':'Skip']))};
 },
 math:String.raw`For a calibrated risk p, sending costs 1−p in expectation. Skipping costs cp when a false negative costs c. Equate the two conditional costs.
$$1-p\le cp\quad\Longleftrightarrow\quad p\ge1/(1+c)$$
The observed cost is FP+c×FN. When c=4, the threshold is 20%. This classification exercise treats labels as fixed. To ask who actually benefits from a reminder we need intervention effects and costs, not just predicted risk.`,
 check:'At c=4, what changes when the threshold falls from 50% to 20%?',answer:'The 30% group joins. Seven unnecessary messages cost 7, while three fewer misses save 12. Total cost falls by 5 although accuracy falls.'
},
{
 id:'calibration',label:'Calibration and ranking',title:'Can the best ranked forecast still mislead a school?',
 keywords:["calibration", "Brier score", "calibrated probabilities", "ROC AUC", "AUC"],
 story:'The same forty pupils are ranked by predicted risk. A new model pushes the low scores lower and the high scores higher. The order looks identical. The school uses the scores to budget for transport.',
 task:'Increase the confidence multiplier. Check whether the predictions still match the observed group proportions.',
 controls:[slider('power','Confidence multiplier × 10',20,2,35)],
 render({power}){
  const obs=[.1,.3,.6,.9],q=obs.map(x=>1/(1+((1-x)/x)**(power/10)));
  const error=mean(obs.map((p,i)=>(q[i]-p)**2));
  return {chart:bars('Predicted risk in each observed group',q.map((v,i)=>['Actual '+pct(obs[i],0),v,i])),
   stats:stats(['Predicted absences',fixed(40*mean(q),1)],['Observed','19'],['Excess Brier loss',fixed(error,4)]),
   explanation:'The ranking is unchanged. When the multiplier is one, each forecast equals its observed proportion. Overconfident and underconfident forecasts both add squared error.',
   detail:table(['Group','Predicted','Observed','Difference'],obs.map((p,i)=>[i+1,pct(q[i]),pct(p),fixed(q[i]-p)]))};
 },
 math:String.raw`For a risk group with observed fraction p and common forecast q, the average squared error of a binary label is
$$p(1-q)^2+(1-p)q^2=p(1-p)+(q-p)^2$$
The first term depends on variation within the group. The second measures calibration error here. The transform logit(q)=k logit(p) preserves order for positive k. A ranking statistic will miss this change. Evaluate calibration on new data before using risks as probabilities.`,
 check:'Why might this matter for a propensity model?',answer:'A ranking can stay identical while a fitted 10% probability falls to about 1.22% at multiplier two. Its inverse weight rises from 10 to 82. Treatment-effect estimation uses the probability itself.'
}
];
