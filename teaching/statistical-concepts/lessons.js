import {slider,stats,lines,array,ticks,fixed,pct,table,bars} from '../course/tools.js';
export const lessons=[
{
 id:'sampling',label:'Spread and standard error',title:'Does timing more walks make the walk more predictable?',
 keywords:["standard error", "standard deviation", "sampling variability", "প্রমিত ত্রুটি"],
 story:'Rafi walks to campus on independent mornings. His journey takes 20 minutes on average, with a standard deviation of six minutes. He records more trips to decide when to leave.',
 task:'Quadruple the number of walks. Compare uncertainty in the mean with the variability of a single trip.',
 controls:[slider('n','Independent mornings',9,1,100),slider('sd','Trip standard deviation',6,1,12,1,' min')],
 render({n,sd}){
  const xs=array(100).map(i=>i+1);
  return {chart:lines({title:'Spread in minutes by number of walks',labels:xs.map(x=>x===1||x%20===0?x:''),series:[['Mean of n',xs.map(x=>sd/Math.sqrt(x))],['One walk',xs.map(()=>sd)]],points:false,focus:n-1}),
   stats:stats(['One walk',sd+' min'],['Mean SE',fixed(sd/Math.sqrt(n),2)+' min']),
   explanation:'More independent days stabilize the estimated average. Rafi should still allow for substantial variation on exam day.',
   detail:table(['Mornings','1','9','36','100'],[['SE (min)',...[1,9,36,100].map(x=>fixed(sd/Math.sqrt(x),2))]])};
 },
 math:String.raw`Each independent trip has variance σ². The variance of their sum is nσ². Dividing a random variable by n divides its variance by n².
$$\operatorname{Var}(\bar X)=\frac{n\sigma^2}{n^2},\qquad SE(\bar X)=\sigma/\sqrt n$$
The graph uses a known population spread. With observations we typically estimate it using the sample standard deviation. Positive serial correlation adds covariance terms and makes the independence shortcut optimistic.`,
 check:'How many independent walks give an SE of one minute if σ=6?',answer:'Solve 6/√n=1. It takes 36 walks. A single future walk still has standard deviation six minutes.'
},
{
 id:'bayes-counts',label:'Conditional probability',title:'How many flagged books really are overdue?',
 keywords:["base rate", "positive predictive value", "শর্তাধীন সম্ভাবনা"],
 story:'A library scanner flags 90% of overdue books but also flags 10% of books on time. Only a few books are overdue. The librarian sees a warning and wonders whether it is reliable.',
 task:'Imagine 1,000 returns. Predict how many alerts are false before changing the overdue rate.',
 controls:[slider('rate','Overdue rate',5,1,90,1,'%'),slider('falseRate','False alarm rate',10,0,50,1,'%')],
 render({rate,falseRate}){
  const tp=9*rate,fp=(1000-10*rate)*falseRate/100;
  return {chart:bars('Expected alerts per 1,000 returns',[['Overdue',tp,0],['On time',fp,2]],Math.max(tp,fp)*1.1,v=>fixed(v,1)),
   stats:stats(['Total alerts',fixed(tp+fp,1)],['Overdue if flagged',pct(tp/(tp+fp))]),
   explanation:'Restrict the denominator to all flagged books. Even a small false alarm rate can dominate when the on-time shelf is large.',
   detail:table(['Status','Books','Flagged'],[['Overdue',rate*10,tp],['On time',1000-rate*10,fixed(fp,1)]])};
 },
 math:String.raw`Let D mean overdue and F mean flagged. Split alerts into true and false alerts to obtain the denominator.
$$P(D\mid F)=\frac{P(F\mid D)P(D)}{P(F\mid D)P(D)+P(F\mid D^c)P(D^c)}$$
The scanner’s sensitivity P(F|D) answers a question about the overdue shelf. The librarian asks the reverse question about the flagged shelf.`,
 check:'At 5% overdue and 10% false alarms, is an alert more likely right or wrong?',answer:'Expect 45 true and 95 false alerts. Only 45/140 ≈ 32.1% of alerts correspond to overdue books.'
}
];
