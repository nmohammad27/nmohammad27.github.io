import {choice,slider,stats,lines,array,fixed,ticks,pct,table} from '../course/tools.js';
// Normal CDF approximation, absolute error below 8e-8.
export function cdf(x){
 const t=1/(1+.2316419*Math.abs(x));
 const tail=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return x<0?tail:1-tail;
}
export const lessons=[
{
 id:'coverage',label:'Bias and coverage',title:'Can more measurements make an interval less reliable?',
 keywords:["interval coverage", "coverage probability", "confidence interval", "আস্থা ব্যবধান"],
 story:'Every reading of a rainfall gauge is 0.2 mm too high on average. Independent measurement noise is normal with standard deviation 2 mm. The engineer reports a conventional 95% interval for the true monthly level from repeated measurements of the same quantity.',
 task:'Increase the sample size with bias fixed. Then calibrate the gauge to zero bias. Why does one coverage curve stay flat?',
 controls:[slider('count','Readings',100,10,1000,10),slider('bias','Bias',.2,0,.6,.01,' mm')],
 render({count,bias}){
  const coverage=n=>cdf(1.96-bias*Math.sqrt(n)/2)-cdf(-1.96-bias*Math.sqrt(n)/2);
  const xs=array(100).map(i=>(i+1)*10);
  return {chart:lines({title:'Interval coverage by readings',labels:xs.map(n=>n===10||n%200===0?n:''),series:[['Actual',xs.map(coverage)],['Nominal',xs.map(()=>.95)]],range:[0,1],points:false,focus:count/10-1,tick:v=>pct(v,0)}),
   stats:stats(['Coverage',pct(coverage(count))],['Bias / SE',fixed(bias*Math.sqrt(count)/2,2)],['Half-width',fixed(3.92/Math.sqrt(count),3)]),
   explanation:'The interval narrows around the biased center. A fixed calibration error consumes more standard errors as precision improves.',
   detail:table(['n','10','100','500','1,000'],[['Coverage',...[10,100,500,1000].map(n=>pct(coverage(n)))]])};
 },
 math:String.raw`Let Z be a standard normal variable and b the measurement bias. With known standard error s=2/√n, the estimate minus truth equals b+sZ. The interval covers if |Z+b/s|≤1.96.
$$P(\text{cover})=\Phi(1.96-b/s)-\Phi(-1.96-b/s)$$
This exact normal model illustrates why a remainder that merely tends to zero need not be negligible in inference. Compare its size to the standard error.`,
 check:'What happens if the bias shrinks exactly as 2/√n?',answer:'The ratio b/s stays at one. Coverage stays around 83% even as bias vanishes. Faster decay relative to the SE would restore nominal coverage here.'
},
{
 id:'clusters',label:'Intraclass correlation',title:'Should the survey visit another school?',
 keywords:["intraclass", "cluster sampling", "design effect", "ICC"],
 story:'A team can interview 240 pupils. Visiting fewer schools is cheaper, but students at one school share teachers and resources. Two plans with the same total head count may carry very different amounts of information.',
 task:'Increase the pupils per school while keeping 240 interviews. Try removing within-school correlation.',
 controls:[slider('rho','Within-school correlation × 100',15,0,90),choice('size','Pupils per school','4',['1','2','4','6','10','15','20','30'])],
 render({rho,size}){
  const sizes=[1,2,4,6,10,15,20,30],m=sizes[size],d=x=>1+(x-1)*rho/100;
  return {chart:lines({title:'Effective sample size by pupils per school',labels:sizes,series:[['Equivalent independent pupils',sizes.map(x=>240/d(x))]],focus:+size,range:[0,250],tick:v=>fixed(v,0)}),
   stats:stats(['Pupils per school',m],['Schools',240/m],['Effective n',fixed(240/d(m),1)]),
   explanation:'A school contributes '+m+' responses, but its repeated shared component does not average away. The standard error is multiplied by '+fixed(Math.sqrt(d(m)),2)+' relative to independent sampling.',
   detail:'<p>The horizontal positions are eight available survey plans. Schools are independent and equally sized.</p>'};
 },
 math:String.raw`Suppose each outcome has variance σ² and two pupils from the same school have covariance ρσ². Within a school of size m there are m diagonal terms and m(m−1) ordered pairs in the variance of the sum.
$$\operatorname{Var}(\bar Y)=\frac{\sigma^2}{240}[1+(m-1)\rho]$$
$$n_{eff}=240/[1+(m-1)\rho]$$
The formula assumes equal cluster sizes and exchangeable covariance. This effective size concerns clustering. The weighting-based effective size in the overlap lesson measures a different loss of information.`,
 check:'What if ten pupils share a school and ρ=0.15?',answer:'The variance multiplier is 1+9×0.15=2.35. The 240 interviews give the same variance for this mean as about 102 independent interviews. Sampling more schools would help if logistics allow.'
}
];
