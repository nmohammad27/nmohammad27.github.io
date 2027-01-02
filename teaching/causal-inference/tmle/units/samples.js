import {target,mean,population} from '../methods.js';
import {studies,overlap} from '../studies.js';
import {lines,pp,stat,table} from '../plots.js';
import {choice,sampleSize,truth,sizes,f2} from '../../../course/tools.js';

export default {id:'samples',label:'Bias and sample size',title:'Will a bigger register fix a bad forecast?',
 keywords:["misspecification", "misspecified", "sample size and bias", "বায়াস নমুনা"],
 story:'Mina wants to expand to more schools. A vendor’s forecast overstates both risks by 25 percentage points. The district can supply accurate offer probabilities. Her colleague suggests waiting until 2,000 students enroll. Is collecting more records enough?',
 task:'Compare 100, 500 and 2,000 students. Then change the offer model to a flat 30% and switch from bias to root mean squared error.',
 controls:[choice('q','Risk forecast','Far',{Far:'25 pp too high',Near:'2 pp too high',Oracle:'True risks',Train:'Separate training sample'}),choice('g','Offer model','True',{True:'True 5% and 55%',Flat:'Flat 30% for all',Train:'Separate training sample',Under:'2.5% and 55%'}),choice('metric','Show','bias',{bias:'Signed bias',rmse:'Root mean squared error'}),sampleSize,choice('scope','Plot range','all',{all:'All estimators',corrected:'Zoom to TMLE and one-step'})],
 render({q,g,metric,n,scope}){
  const data=studies[q+g], i=sizes.indexOf(+n), d=data[i], bias=metric==='bias';
  const fmt=x=>bias?pp(x):f2(x*100)+' pp';
  const estimators=[['TMLE','T'],['Plug-in','Plug'],['One-step','OS']];
  const series=estimators.filter(([,k])=>scope==="all" || k!=="Plug").map(([name,code])=>[name,data.map(v=>v[code+'_'+metric]*100)]);
  return {
   chart:lines({title:(bias?'Signed bias':'Root mean squared error')+' (pp) by sample size',labels:['100','500','2,000'],series,focus:i,tick:x=>x.toFixed(Math.max(...series.flatMap(v=>v[1].map(Math.abs)))<1?2:1)}),
   stats:estimators.map(([name,k])=>stat(name,fmt(d[k+'_'+metric]))).join(''),
   explanation:`TMLE bias changes from ${pp(data[0].T_bias)} at 100 to ${pp(data[2].T_bias)} at 2,000. At n = ${n}, TMLE has ${Math.abs(d.T_bias)<Math.abs(d.Plug_bias)?'less':'more'} absolute bias than the plug-in. Its RMSE is ${d.T_rmse<d.Plug_rmse?'lower':'higher'} than the plug-in’s. ${q==='Near'||q==='Oracle'?'Starting close to the truth leaves little room to improve, and targeting adds noise.':g==='Flat'&&q==='Far'?'The two persistent model errors leave a gap even in large samples.':'Look at the table before calling a small difference a trend.'}`,
   detail:table(['n',...estimators.map(x=>x[0])],data.map(d=>[d.n,...estimators.map(([,k])=>fmt(d[k+'_'+metric]))]))+
     `<p>20,000 simulated registers per setting. Monte Carlo SE for the selected TMLE bias is about ${(100*d.T_sd/Math.sqrt(20000)).toFixed(3)} pp. The three sample sizes are separate experiments.</p>`
  };
 },
 math:String.raw`In each register half the population lives far away in expectation. True risks are 30% and 10%, and the target is 20%. Fitted predictions use an independent register of equal size with half-count smoothing. All estimators use the same evaluation sample within each comparison. For B simulated registers define an error for each estimate.
$$e_b=\hat\psi_b-0.20,\quad \widehat{Bias}=B^{-1}\sum_b e_b$$
$$RMSE=\sqrt{B^{-1}\sum_b e_b^2}=\sqrt{\widehat{Bias}^2+SD_B^2}$$
Opposite errors can cancel in the bias column while both contribute to RMSE. When overlap holds, a product of two sufficiently small nuisance errors can shrink faster than either error alone. With cross-fitting, suitable regularity and both errors smaller in order than n⁻¹ᐟ⁴, their product is smaller in order than n⁻¹ᐟ². This is a sufficient rate condition, not a promise of monotone bias.`,
 check:'Which setting makes the plug-in hard to beat?',answer:'Use true risks with true offer probabilities. The plug-in then only needs to learn the mix of students. The other estimators still respond to noise in observed outcomes.'
};
