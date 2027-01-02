import {choice,slider,lines,table,array,stats,pp,pct,fixed,sum,mean,svg,text,path,dot,ticks,signed} from '../../course/tools.js';

const schools=[[0,0,0],[0,1,1],[0,0,0],[0,1,0],[1,0,1],[1,1,0],[1,0,1],[1,1,1]];
// Each pair is a fold. Fit exact group means on the other pairs.
export function heldOut(i,k){
 const [w,a,y]=schools[i], fold=j=>Math.floor(j/2)%k;
 const tr=schools.filter(([v],j)=>w===v&&fold(i)!==fold(j));
 const m=mean(tr.map(x=>x[1])), l=mean(tr.map(x=>x[2]));
 return {fold:fold(i),m,l,r:a-m,s:y-l};
}
export const lessons=[
{
 id:'partial',label:'Partialling out',title:'Does another hour of tutoring raise scores?',
 keywords:["partially linear", "partialling out", "partial linear regression"],
 story:'Students with more prior preparation both choose longer tutoring and score higher. Mina has six records. The raw slope compares very different pupils. She tries subtracting the usual hours and usual score within each preparation group.',
 task:'Switch between raw and residual coordinates. Increase the preparation advantage. Which slope changes?',
 controls:[choice('mode','Plot','raw',{raw:'Observed hours and score',net:'Residuals within groups'}),slider('bonus','Background advantage',12,0,25,1,' pts')],
 render({mode,bonus}){
  const data=[0,1].flatMap(w=>[-1,0,1].map(r=>[2+2*w+r,45+bonus*w+3*(2+2*w+r),w,r,3*r]));
  function slope(xs,ys){const u=mean(xs),v=mean(ys);return sum(xs.map((x,i)=>(x-u)*(ys[i]-v)))/sum(xs.map(x=>(x-u)**2))}
  const raw=slope(data.map(d=>d[0]),data.map(d=>d[1])), net=mode==='net';
  const x=h=>net?215+140*h:40+65*h,y=s=>net?105-21*s:182-3.3*(s-42);
  const ybar=mean(data.map(d=>d[1])), line=h=>net?3*h:ybar+raw*(h-3);
  const grid=net?[-1,0,1]:[1,2,3,4,5];
  return {chart:svg(net?'Residual score vs residual hours':'Exam score vs hours',path('43 10V180H400')+grid.map(h=>text(x(h),199,h)).join('')+(net?[-3,0,3]:[45,60,75,90]).map(v=>text(25,y(v)+5,v)+path(`44 ${y(v)}H400`)).join('')+path(grid.map(h=>[x(h),y(line(h))].join(' ')).join('L'),'var(--c2)',2.5)+data.map(([a,b,w,r,s])=>dot(x(net?r:a),y(net?s:b),w,w?4:8)).join(''),211),
   stats:stats(['Raw slope',fixed(raw,2)],['Residual slope','3.00'],['True slope','3.00']),
   explanation:'Teal and purple show different preparation groups. Each pair coincides after centering. This designed example uses known group means. In real data we need predictions for both variables.',
   detail:table(['Group','Hours','Score','Hours left','Score left'],data.map(([a,b,w,r,s])=>[w,a,b,r,s]))};
 },
 math:String.raw`Use a partially linear model Y=θA+f(W)+U with E[U|A,W]=0. Let ℓ(W)=E[Y|W] and m(W)=E[A|W]. Subtract the conditional means. Only variation in hours unexplained by W identifies the coefficient.
$$V=A-m(W),\qquad Y-\ell(W)=\theta V+U$$
$$\hat\theta=\frac{\sum V_i(Y_i-\hat\ell_i)}{\sum V_i^2},\quad V_i=A_i-\hat m_i$$
At the truth, perturbing ℓ contributes a term proportional to E[V|W]=0. Perturbing m produces terms proportional to E[U|W] and E[V|W], both zero. This is an orthogonal moment. A causal interpretation also needs a well-defined intervention, overlap, consistency and no unmeasured confounding given W.`,
 check:'What if every pupil in each group took exactly the same hours?',answer:'All residual hours would be zero. The numerator and denominator would both vanish. Even perfect prediction cannot identify the slope without variation in hours within groups.'
},
{
 id:'folds',label:'Cross-fitting',title:'Can a pupil grade their own forecast?',
 keywords:["cross fitting", "cross fit", "out of fold", "ক্রস ফিট", "ক্রস ফিটিং"],
 story:'Eight students are sorted by school W. A is a tutoring offer and Y is passing. A very flexible learner could memorize every A and Y and leave only zeros to regress. Mina puts pairs aside, fits school means on other pairs and brings back predictions for the hidden pair.',
 task:'Move the highlighted fold. Inspect the held-out predictions. Switch to memorization and watch the denominator disappear.',
 controls:[choice('mode','Prediction rule','honest',{honest:'Out of fold',memorize:'Memorize each row'}),choice('k','Number of folds','4',{2:'2 folds',4:'4 folds'}),slider('row','Follow student',1,1,8)],
 render({mode,k,row}){
  const runs=array(8).map(i=>heldOut(i,+k)), f=runs[row-1].fold, honest=mode==='honest';
  const den=honest?sum(runs.map(v=>v.r**2)):0,num=honest?sum(runs.map(v=>v.r*v.s)):0;
  return {chart:svg('Who trains the model for this student?',array(8).map(i=>{
    const active=honest&&runs[i].fold===f,x=33+i*52;
    return dot(x,55,active?1:0,i===row-1?21:15)+text(x,60,i+1,'var(--bg)')+text(x,98,'F'+(runs[i].fold+1),undefined,12)
  }).join('')+text(215,140,honest?'Teal trains · Purple held out':'Each row predicts itself'),160),
   stats:stats(['Σ V²',fixed(den,2)],['Σ V residual Y',fixed(num,2)],['Slope',den?fixed(num,3):'Undefined']),
   explanation:honest?'Repeat until every row has two held-out predictions. The slope pools all eight rows, so changing the highlighted student leaves it fixed.':'Training error is zero. Both residuals vanish for every student. This destroys the estimating equation.',
   detail:table(['Row','W','A','Y','m̂','ℓ̂'],schools.map(([w,a,y],i)=>[(i===row-1?'▸ ':'')+(i+1),w,a,y,fixed(honest?runs[i].m:a,2),fixed(honest?runs[i].l:y,2)]))};
 },
 math:String.raw`Assign each pair to a fold in turn. For each validation fold, exclude it completely while fitting both school means. Use only other students in that school. For student 1 in four-fold mode, training records 3 and 4 give m̂=1/2 and ℓ̂=0.
$$\hat V_i=A_i-\hat m_{-k(i)}(W_i),\quad R_i=Y_i-\hat\ell_{-k(i)}(W_i)$$
$$\sum_i\hat V_i(R_i-\theta\hat V_i)=0$$
Double machine learning (DML) combines this sample separation with an orthogonal score. Learn transformations and tune hyperparameters inside the training data. For clustered records split by independent units. This tiny constructed table teaches the mechanics and supplies no reliable large-sample interval.`,
 check:'Does cross-fitting guarantee an unbiased result?',answer:'No. It limits dependence on the row being scored. Poor nuisance fits, weak overlap and unmeasured causes remain. If the training fold has no examples of a school, a school mean cannot be learned for it.'
},
{
 id:'rates',label:'Product rates',title:'How fast must two prediction errors shrink?',
 keywords:["product rate", "rate double robustness", "nuisance rate", "remainder bound"],
 story:'Two teams improve the bus-pass forecasts as the sample grows. The risk team reports a learning rate n to the power −α. The access team reports n to the power −β. Mina needs their joint error to fade relative to the usual sampling scale.',
 task:'Try α=0.15 and β=0.40. Then set both to 0.25. Does matching the sampling scale make the residual negligible?',
 controls:[slider('a','Risk exponent × 100',15,5,55),slider('b','Access exponent × 100',40,5,55),slider('power','Sample size exponent (base 10)',4,2,7)],
 render({a,b,power}){
  const exp=.5-(a+b)/100, xs=[2,3,4,5,6,7];
  return {chart:lines({title:'Product relative to sampling scale by log₁₀ n',labels:xs,series:[['Scaled product',xs.map(x=>10**(exp*x))],['Reference',xs.map(()=>1)]],focus:power-2,tick:v=>fixed(v,2)}),
   stats:stats(['α + β',fixed((a+b)/100,2)],['n',Number(10**power).toLocaleString('en-US')],['Ratio',fixed(10**(exp*power),4)]),
   explanation:exp===0?'With these exact power laws the ratio stays at one. Matching rates alone does not imply a negligible remainder.':exp<0?'The normalized product shrinks. One fast learner can compensate for a slower one here.':'The normalized product grows. The bound no longer establishes a negligible error.',
   detail:'<p>These are illustrative deterministic rates with constants set to one. The ratio is a diagnostic for a bound, not measured bias.</p>'};
 },
 math:String.raw`For the treated mean, suppose fitted access h is at least c>0, and use L² norms over covariates. Apply Cauchy–Schwarz to the exact product remainder.
$$|E[(h-g)(q-p)/h]|\le c^{-1}\|h-g\|_2\|q-p\|_2$$
$$\sqrt n\, n^{-\alpha}n^{-\beta}=n^{1/2-\alpha-\beta}$$
A sum above 1/2 suffices for this product to be little-o of n⁻¹ᐟ² under the stated rates. At equality extra improvement may still suffice. Inference also needs control of empirical fluctuations, score convergence and a nondegenerate variance. For partialling out there is an additional squared treatment-model error. Check the specific score before reusing this rule.`,
 check:'Is it necessary that each learner beat n⁻¹ᐟ⁴?',answer:'For this product bound, no. Rates 0.15 and 0.40 sum to 0.55. The scaled product shrinks as n⁻⁰·⁰⁵. This can be painfully slow in realistic samples.'
},
{
 id:'estimands',label:'DML for treatment effects',title:'Why do two careful analyses report different effects?',
 keywords:["DML", "double machine learning", "debiased machine learning", "ডিএমএল"],
 story:'The school board wants the effect of universal offers. Two analysts adjust for distance. One reports the average treatment effect, the other a partially linear slope. Offers are much rarer far away, where the benefit is larger.',
 task:'Equalize offer chances. Then make the two effects equal. Which change makes the estimates agree?',
 controls:[slider('g','Distant offer chance',5,1,90,1,'%'),slider('benefit','Distant reduction',20,0,40,1,' pp')],
 render({g,benefit}){
  const v=g/100*(1-g/100), w=v/(v+.55*.45), f=-benefit/100;
  const ate=(f-.1)/2,plr=w*f-(1-w)*.1;
  return {chart:signed('Expected absence change',[['Distant',f,1],['Nearby',-.1,1],['ATE',ate,0],['Partial slope',plr,2]],x=>pp(x,1),.4),
   stats:stats(['Distant population','50%'],['Distant slope weight',pct(w)],['Difference',pp(plr-ate)]),
   explanation:'The partial slope emphasizes groups where assignment varies more. For a universal policy the board should average group effects over its intended population.',
   detail:table(['Group','Access','Weight in ATE','Slope weight'],[['Far',g+'%','50%',pct(w)],['Near','55%','50%',pct(1-w)]])};
 },
 math:String.raw`Under identification, write τ(W)=p₁(W)−p₀(W). For binary A, conditional treatment variance is v(W)=g(W)(1−g(W)). The population partialling-out slope averages effects with weights proportional to v.
$$\theta_{PLR}=\frac{E[v(W)\tau(W)]}{E[v(W)]},\qquad \psi_{ATE}=E[\tau(W)]$$
For the ATE form cross-fitted predictions q₁, q₀ and h, then average one augmented score per student.
$$F_1=q_1+\frac{A(Y-q_1)}h,\quad F_0=q_0+\frac{(1-A)(Y-q_0)}{1-h}$$
$$\hat\psi_{ATE}=P_n(F_1-F_0)$$
This DML score matches the two-arm raw one-step construction with the same held-out predictions. In contrast, TMLE targets the outcome predictions before averaging. A small standard error around the wrong estimand will not answer the board’s question.`,
 check:'At 5% and 55% access, which group dominates the slope?',answer:'The nearby group receives 0.2475/(0.2475+0.0475), about 84% of the slope weight. At the starting effects, the partial slope is about −11.61 pp and the population ATE is −15 pp.'
}
];
