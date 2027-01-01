import {target,update,mean,population,slice} from './methods.js';
import {studies,overlap,curves} from './studies.js';
import {lines,bars,pct,pp,stat,table} from './plots.js';

const slider=(id,label,value,min,max,step=1,unit='')=>({id,label,value,min,max,step,unit});
const choice=(id,label,value,options)=>({id,label,value,options});
const sampleSize=choice('n','Students per study','100',{'100':'100','500':'500','2000':'2,000'});
const truth=.20;
const array=n=>Array.from({length:n},(_,i)=>i);
const sizes=[100,500,2000];
const f2=x=>x.toFixed(2);
const short=x=>Number(x.toFixed(4)).toString();

export const lessons=[
{
 id:'compare',label:'Confounding',title:'Did the bus pass prevent exam absences?',
 story:'Mina organizes exam transport in Dhaka. Half the students live far from school. Only 5% of them get an offer, compared with 55% of nearby students. Her register shows far fewer absences among students with an offer. Should she credit the whole difference to the pass?',
 task:'Move the passes toward distant students. Can the crude comparison reverse even when a pass helps in both groups?',
 controls:[slider('remote','Distant offer rate',5,1,99,1,'%'),slider('near','Nearby offer rate',55,1,99,1,'%')],
 render({remote,near}){
  const r=remote/100,s=near/100, treated=(.30*r+.10*s)/(r+s), control=(.5*(1-r)+.2*(1-s))/(2-r-s);
  const gap=treated-control;
  return {
   chart:bars('Expected exam absence rate',[['Offered',treated,1],['No offer',control,1],['Offer everyone',.20,0],['Offer nobody',.35,0]],.55),
   stats:stat('Crude difference',pp(gap,1))+stat('Standardized effect','−15.0 pp'),
   explanation:`Distant students make up ${pct(r/(r+s))} of those offered a pass. ${gap>0?'The register now makes a helpful pass look harmful.':Math.abs(gap+.15)<.0001?'The two comparisons agree here.':'The register mixes the effect of distance with the effect of the offer.'} With the same 50/50 mix, universal offers would prevent 15 absences per 100 students on average.`,
   detail:table(['Home','Offer','No offer','Difference'],[['Distant','30%','50%','−20 pp'],['Nearby','10%','20%','−10 pp']])
  };
 },
 math:String.raw`Let W be distance, A the offer and Y absence. The path A ← W → Y mixes the groups. For a causal interpretation assume a well-defined offer, consistency, no interference, conditional exchangeability given W and positive probability of both options in each group.
$$Q_0(a,w)=E[Y\mid A=a,W=w]$$
$$\psi_a=E_W[Q_0(a,W)],\quad ATE=\psi_1-\psi_0$$
Averaging each column with equal weights gives 20% and 35%. We observe one outcome per student. These are expected rates in a synthetic population. In the next problems we estimate just the first column’s population mean, ψ₁. A treatment effect would also need ψ₀.`,
 check:'Set the two sliders equal. Who gets the pass then?',answer:'Distance no longer predicts the offer. Both observed groups have the same half-distant, half-nearby composition.'
},
{
 id:'weights',label:'Weighting',title:'How many students does one absence represent?',
 story:'The school has 100 distant and 100 nearby students. Mina offers passes to 5 distant students and 55 nearby students. Two of the five distant recipients miss the exam. One more calls in sick. How much can a single phone call move the result?',
 task:'Change the number of absences, then raise the minimum propensity used for weighting. The register stays fixed when you change the weights.',
 controls:[slider('events','Distant absences among 5 offers',2,0,5),slider('floor','Minimum propensity',5,1,30,1,'%')],
 render({events,floor}){
  const g=Math.max(.05,floor/100), w=1/g, ipw=(events*w+6/.55)/200,mass=5*w+55/.55;
  const fit=target({N:[100,100],M:[5,55],S:[events,6],q:[.32,.12],g:[g,.55]});
  return {
   chart:bars('Population share absent if everyone has an offer',[['Observed offers',(events+6)/60,1],['IPW',ipw,2],['One-step',fit.os,3],['TMLE',fit.tmle,0],['Known truth',truth,1]],.65),
   stats:stat('Distant weight',f2(w)+'×')+stat('One event adds to IPW',pp(w/200,1)),
   explanation:`Each distant absence counts as ${f2(w)} weighted absences, each nearby absence as 1.82. Together the weights stand for ${mass.toFixed(1)} students. ${g>.05?'The floor reduces leverage but underrepresents distant students.':'The total matches enrollment here because offer counts equal their expectations.'}`,
   detail:table(['Home','Offered','Absent','Weight'],[['Distant',5,events,f2(w)],['Nearby',55,6,'1.82']])
  };
 },
 math:String.raw`Use g(W) for the probability of an offer and h for the probability used in the analysis. The clever covariate for this one arm is H = A/h(W). The plug-in averages predictions q(W) under an offer. The one-step estimator adds a weighted residual to that average.
$$\hat\psi_{IPW}=\frac{1}{n}\sum_i\frac{A_iY_i}{h(W_i)}$$
$$\hat\psi_{OS}=\frac{1}{n}\sum_i\{q(W_i)+H_i[Y_i-q(W_i)]\}$$
Here q is 32% for distant and 12% for nearby students. The next problem shows how TMLE instead updates these probabilities. A floor can trade variance for bias. Genuine zero access cannot be repaired by assigning a positive number in software.`,
 check:'Why does moving the floor from 1% to 4% have no effect?',answer:'Both actual offer probabilities already exceed the floor. Only values above 5% change the distant weight.'
},
{
 id:'target',label:'Targeting',title:'Can one student move an entire prediction curve?',
 story:'A second school sends Mina a tiny register. Only one distant student received a pass, and that student missed the exam. Nearby, all 21 recipients attended. The old forecast says 32% and 12% will be absent. Which forecast will the targeting step move further?',
 task:'Slide from the initial forecast to the fitted update. Watch the weighted residual approach zero. Switch registers to see the direction change.',
 controls:[choice('draw','Register','1',{'1':'One distant offer','2':'Two distant offers','3':'Three distant offers'}),choice('g','Offer probabilities','train',{train:'Estimated separately',known:'Known probabilities'}),slider('progress','Fraction of fitted update',0,0,100,1,'%')],
 render({draw,g,progress}){
  const [N,M,S,h]=[
   [[50,50],[1,21],[1,0],[.5/49,31.5/53]],
   [[46,54],[2,33],[0,5],[1.5/58,26.5/49]],
   [[48,52],[3,36],[1,6],[2.5/38,31.5/64]]
  ][draw-1];
  const q=[.32,.12],prop=g==='train'?h:[.05,.55];
  const fit=target({N,M,S,q,g:prop}), e=fit.eps*progress/100;
  const risk=update(q,prop,e);
  const grid=array(101).map(i=>update(q,prop,fit.eps*i/100));
  return {
   chart:lines({title:'Predicted absence as the update advances',labels:grid.map((_,i)=>i%25?'':i+'%'),series:[['Distant',grid.map(a=>a[0])],['Nearby',grid.map(a=>a[1])]],tick:x=>pct(x,0),range:[0,1],focus:progress,points:false}),
   stats:stat('Current mean',pct(fit.average(risk),2))+stat('Score',short(fit.score(e)))+stat('Final TMLE',pct(fit.tmle,2)),
   explanation:`At ε = ${short(e)}, the distant log-odds move by ${f2(e/prop[0])} and nearby log-odds by ${f2(e/prop[1])}. The plug-in is ${pct(fit.plug)} and the one-step estimate is ${pct(fit.os)}. ${progress===100?'The score is zero, yet the true population risk is 20%. A solved score does not guarantee small error in one sample.':'Move to 100% to solve the score. The denominator is smaller for distant students.'}`,
   detail:table(['Home','N','M','S','h','q*'],N.map((n,i)=>[i?'Nearby':'Distant',n,M[i],S[i],pct(prop[i],2),pct(risk[i],2)]))
  };
 },
 math:String.raw`The offset is the initial log-odds. A single coefficient ε moves the log-odds most where an offer was rare. For group j, N counts students, M counts offers, S counts absences among recipients, h is the offer probability and q* is the updated risk.
$$q_\epsilon(w)=\operatorname{expit}\left(\operatorname{logit} q(w)+\epsilon/h(w)\right)$$
$$U(\epsilon)=\frac{1}{n}\sum_j\frac{S_j-M_jq_\epsilon(w_j)}{h(w_j)}=0$$
$$\hat\psi_{TMLE}=\frac{1}{n}\sum_j N_j q_{\hat\epsilon}(w_j)$$
The score decreases with ε. We bisect the interval until we find its root. This targets a mean, so a better score can coexist with worse predictions for a group. These are three simulated samples of 100, using either the true propensities or smoothed estimates from separate training data.`,
 check:'Why can the one-step estimate be negative in register 2?',answer:'It adds a residual correction directly to the mean. That correction can exceed the starting risk in magnitude. Logistic targeting averages probabilities, keeping the final answer between zero and one.'
},
{
 id:'robustness',label:'Two models',title:'What if the map of bus routes is wrong?',
 story:'The planning team gives Mina two spreadsheets. One forecasts absences. The other estimates how often a pass reaches each area. A broken formula adds the same error to both absence forecasts. An old route map overstates access in distant areas. Which spreadsheet should she repair first?',
 task:'Set either error to zero, then make both wrong. This is the population calculation, with sampling noise removed.',
 controls:[slider('dq','Error in both risk forecasts',15,-8,30,1,' pp'),slider('dg','Error in distant offer probability',15,-4,45,1,' pp')],
 render({dq,dg}){
  const fit=population(dq/100,dg/100), a=array(50).map(i=>population(dq/100,(i-4)/100));
  return {
   chart:lines({title:'Limiting bias (pp) by error in distant access (pp)',labels:a.map((_,i)=>[0,10,20,30,40].includes(i-4)?i-4:''),series:[['TMLE',a.map(d=>d.bias*100)],['Plug-in',a.map(d=>100*(d.plug-truth))]],focus:dg+4,points:false,tick:x=>x.toFixed(1),range:dq===0?[-1,1]:undefined}),
   stats:stat('Plug-in bias',pp(fit.plug-truth))+stat('TMLE bias',pp(fit.bias))+stat('Correct risk','20%'),
   explanation:`The targeting step moves ${pct(fit.plug)} to ${pct(fit.tmle)}. ${dq===0?'The outcome forecast is correct, so the population score already vanishes.':dg===0?'Correct access probabilities make the score equation balance the average risk error.':'Both errors enter the remaining bias. More students alone will not fix those persistent errors.'}`,
   detail:table(['Home','True g','Used h','Initial q','Targeted q'],fit.q.map((q,i)=>[i?'Nearby':'Distant',i?'55%':'5%',pct(fit.g[i]),pct(q),pct(fit.star[i])]))
  };
 },
 math:String.raw`Write p for true treated risk and g for true access. A population root satisfies E[(g/h)(p−q*)] = 0. Add that zero to E[q*−p] to obtain the exact identity
$$\psi^*-\psi_{true}=E\left[\frac{h-g}{h}(q^*-p)\right].$$
The target here is the true treated mean. If h=g the first error vanishes. If q=p the fitted population update is zero. This is double robustness under identification, overlap and regularity assumptions. A zero product can also arise by cancellation. The property alone gives neither a finite-sample guarantee nor a universal rate of bias reduction.`,
 check:'Can these two models fix a missing confounder?',answer:'No. If distance or another common cause is unmeasured, the observed-data target may fail to identify the causal quantity even with perfect prediction.'
},
{
 id:'samples',label:'Sample size',title:'Will a bigger register fix a bad forecast?',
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
},
{
 id:'overlap',label:'Uncertainty',title:'Why did the 95% interval miss so often?',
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
},
{
 id:'curve',label:'Risk curves',title:'Did the prediction get better everywhere?',
 story:'A district now models absence using a continuous travel score. Only four of 34 pass recipients missed the exam. The team targets a population mean. A teacher wants to know whether the updated curve is more accurate for students with a long commute.',
 task:'Move along the travel scale and compare predictions to the simulated truth. Then halve every propensity. Watch what changes and what stays fixed.',
 controls:[choice('mode','Access used for targeting','True',{True:'True access',HalfAll:'Halve every probability',Tilt:'Tilt by travel score'}),slider('u','Travel score × 100',65,0,100)],
 render({mode,u}){
  const d=curves[mode], vals=array(101).map(i=>slice(i/100,mode,d.eps)), v=vals[u];
  return {
   chart:lines({title:'Absence risk along one slice of the population',labels:vals.map((_,i)=>i%25?'':i/100),series:[['Targeted',vals.map(x=>x.star)],['Initial',vals.map(x=>x.q)],['Truth',vals.map(x=>x.p)]],range:[0,.35],points:false,focus:u,tick:x=>pct(x,1)}),
   stats:stat('Here · truth',pct(v.p,2))+stat('Initial',pct(v.q,2))+stat('Targeted',pct(v.star,2)),
   explanation:`At score ${f2(u/100)}, the probability used for access is ${pct(v.h)}. Targeting pushes the local forecast ${Math.abs(v.star-v.p)>Math.abs(v.q-v.p)?'farther from':'closer to'} the truth. The table below averages over all 100 students, not just this slice.`,
   detail:table(['Access','ε','One-step','TMLE'],Object.entries(curves).map(([key,row])=>[key,short(row.eps),pct(row.OS,2),pct(row.T,2)]))+
    `<p>Initial mean ${pct(d.plug,2)} · population truth ${pct(d.truth,2)}. One simulated sample, 100 students, 34 offers and 4 absences among recipients.</p>`
  };
 },
 math:String.raw`For this simulation U and V are independent Beta(2,5) and Beta(5,2) scores. Z is an independent Bernoulli indicator with probability 0.35. The graph holds V=5/7 and Z=0. The fit uses all observations.
$$\operatorname{logit} p=-3.2+2.2U-V+0.7Z$$
$$\operatorname{logit} g=-0.8+2U-0.8V+0.6Z$$
We add 0.15 to the true log-odds for the initial forecast. Tilt adds 3(U−0.5) to the log-odds of access. Multiplying every h by a common positive constant c, within valid probability bounds, rescales the fitted coefficient to cε. The ratio ε/h is unchanged. The raw one-step residual instead scales by 1/c. Tilting can change the shape because it changes relative weights.`,
 check:'Can one sample prove that targeting always harms prediction?',answer:'No. The sample shows a possible failure of that intuition. Return to the sample-size problem to judge repeated performance and keep prediction error separate from error in a population mean.'
}
];
