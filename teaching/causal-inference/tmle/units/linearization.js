import {cells} from './eif.js';
import {array,choice,sampleSize,stats,svg,path,text,dot,pct,pp,fixed} from '../../../course/tools.js';

// A fixed stream per register keeps comparisons paired. Larger n extends each sample.
function register(n,i){
  let seed=70121+i*104729, total=0, squares=0;
  for(let j=0;j<n;j++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    let u=seed/4294967296;
    const r=cells.find(c=>(u-=c.mass)<0)||cells.at(-1);
    total+=r.d1;
    squares+=r.d1**2;
  }
  return {average:total/n,se:Math.sqrt((squares-total*total/n)/(n*(n-1)))};
}
export function intervals(n,mode){
  const shift={none:0,fast:.5/n,edge:.5/Math.sqrt(n),fixed:.04}[mode];
  return array(24).map(i=>{
    const {average,se}=register(n,i),center=.36+average+shift;
    const lo=center-1.96*se,hi=center+1.96*se;
    return {lo,hi,center,average,se,shift,covers:lo<=.36&&hi>=.36};
  });
}
export default {
 id:'linearization',label:'From influence to inference',title:'How can a vanishing error spoil a confidence interval?',
 keywords:["asymptotic linearity", "asymptotically linear", "linearization", "influence function inference"],
 story:'Return to the tutoring district. Universal offers give a true pass rate of 36%. Mina draws 24 school registers from the eight possible student records. A colleague adds a small upward correction to each estimate. It gets smaller as the schools grow. Is that enough for accurate intervals?',
 task:'Compare no extra shift with a shift of 0.5/√n. Increase the school size. Watch the shift in standard errors and count which intervals miss the vertical line.',
 controls:[sampleSize,choice('mode','Added shift','none',{none:'None',fast:'0.5/n',edge:'0.5/√n',fixed:'Fixed at 4 pp'})],
 render({n,mode}){
  const runs=intervals(+n,mode),r=runs[0],x=v=>25+380*v;
  const missed=runs.filter(r=>!r.covers).length;
  const axis=[0,.2,.4,.6,.8,1].map(v=>text(x(v),277,pct(v,0),undefined,13)).join('');
  const chart=svg('24 approximate 95% intervals',path('25 256H405')+axis+
    path(`${x(.36)} 23V256`,'var(--muted)',1.75,'3 3')+text(x(.36),15,'Truth · 36%')+
    runs.map(({center,lo,hi,covers},i)=>{
      const y=29+9.5*i,c=covers?0:3;
      return path(`${x(lo)} ${y}H${x(hi)}`,`var(--c${c})`,1.7)+dot(x(center),y,c,3.1);
    }).join(''),286);
  return {chart,stats:stats(['Cover truth',(24-missed)+' of 24'],['Added shift',pp(r.shift)],['Shift / true SE',fixed(r.shift*Math.sqrt(n/.6144),2)]),
    explanation:`Each row is one synthetic school. ${missed} intervals miss 36%. For the first school, the average influence is ${pp(r.average)}. Adding it and the shift to 36% gives ${pct(r.center,2)}, with estimated SE ${pp(r.se)}.`,
    detail:'<p>The same random draws are reused across shifts. A larger sample extends each register. These 24 intervals illustrate variability. Use the larger overlap study for a coverage estimate.</p>'};
 },
 math:String.raw`Let D be the treated-mean EIF from the eight-record tutoring example. Its mean is zero and its variance is 0.6144. With true risks and offer probabilities, the one-step estimator is exactly 0.36 plus the sample average of D. In the experiment we deliberately add a known shift rₙ to this benchmark.
$$\hat\psi-\psi_0=\frac1n\sum_{i=1}^n D(O_i)+r_n$$
A regular asymptotically linear estimator has a remainder negligible on the sampling scale. For an efficient estimator the leading term uses the EIF. Multiply through by √n. With independent identically distributed observations and finite positive variance the central limit theorem applies to the first term.
$$\sqrt n(\hat\psi-\psi_0)=n^{-1/2}\sum_i D(O_i)+\sqrt n\,r_n$$
If √n rₙ converges in probability to zero, the limit is centered normal with variance 0.6144. The interval uses the sample standard deviation of the influences divided by √n. With estimated nuisance functions we also need a consistent variance estimate and control of the extra estimation errors.
$$\hat\psi\pm1.96\,s_D/\sqrt n$$
A shift of 0.5/√n tends to zero, yet √n times the shift stays at 0.5. The limit is off center. A shift of 0.5/n disappears even after scaling. These shifts illustrate remainders. They are not measured TMLE biases.`,
 check:'At n=100 and n=2,000, what fraction of a standard error is 0.5/√n?',
 answer:'Divide by √(0.6144/n). The sample size cancels, leaving 0.5/√0.6144 ≈ 0.64 in both schools. This is why consistency alone cannot justify the usual confidence interval.'
};
