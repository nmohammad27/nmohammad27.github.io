import {choice,stats,table,signed,fixed} from '../../../course/tools.js';
export const cells=[];
for(const w of [0,1]) for(const a of [1,0]) for(const y of [1,0]){
 const g=w?.25:.5, p1=w?.6:.2, p0=w?.3:.1, r=a?p1:p0;
 const mass=(w?.4:.6)*(a?g:1-g)*(y?r:1-r);
 const d1=a*(y-p1)/g+p1-.36,d0=(1-a)*(y-p0)/(1-g)+p0-.18;
 cells.push({w,a,y,g,p1,p0,mass,d1,d0,ipw:a*y/g-.36});
}
export default {
 id:'eif',label:'EIF for the mean and ATE',title:'Why does a student without an offer still count?',
 keywords:["EIF", "efficient influence function", "efficient influence curve", "দক্ষ প্রভাব"],
 story:'A second district records tutoring offers A and exam passes Y. Forty percent of students are in group W=1. Their offer chance is 25%, versus 50% in group 0. With tutoring the pass rates are 60% and 20% respectively. Without it they are 30% and 10%.',
 task:'Choose a record. Turn off the offer. Which term still carries information about the success rate under universal offers?',
 controls:[choice('w','Group W','1',{0:'0',1:'1'}),choice('a','Tutoring offer A','1',{0:'No',1:'Yes'}),choice('y','Passed Y','1',{0:'No',1:'Yes'}),choice('estimand','Target','arm',{arm:'Pass rate with offers',ate:'Offer effect (ATE)'})],
 render({w,a,y,estimand}){
  const i=cells.findIndex(x=>x.w==w&&x.a==a&&x.y==y), r=cells[i], ate=estimand==='ate';
  const mix=r.p1-.36-(ate?r.p0-.18:0), value=x=>x.d1-(ate?x.d0:0), d=value(r);
  return {chart:signed('Influence of this record',[['Outcome',d-mix,1],['Group mix',mix,2],['Combined',d,0]],v=>fixed(v,2),2.4),
   stats:stats(['Target',ate?'18 pp':'36%'],['EIF',fixed(d,2)],['E[D²]',fixed(cells.reduce((s,x)=>s+x.mass*value(x)**2,0),4)]),
   explanation:`The group mix contributes ${fixed(mix,2)}. ${!ate&&a==='0'?'This student teaches us how common their group is. The outcome correction is zero.':'The residual is divided by the chance of observing its arm.'} The eight rows below average to zero when weighted by mass.`,
   detail:table(['W A Y','Mass','D₁','D₀','D₁ − D₀'],cells.map((x,k)=>[(k===i?'▸ ':'')+[x.w,x.a,x.y].join(' '),fixed(x.mass,2),fixed(x.d1,2),fixed(x.d0,2),fixed(x.d1-x.d0,2)]))};
 },
 math:String.raw`Assume consistency, exchangeability given W, positivity and no interference for causal interpretation. Factor the observed law into W, A given W, then Y given A,W. Their scores add. The conditional scores have zero conditional means. Define mₐ as the arm-specific success chance and gₐ as the chance of observing that arm.
$$\theta_a=\sum_w P(w)m_a(w),\qquad S=S_W+S_A+S_Y$$
Differentiate the group weights first. Their contribution is E[(mₐ−θₐ)S_W]. Next differentiate each conditional mean. Multiply by the arm indicator divided by gₐ to average that conditional derivative over the full population.
$$\dot m_a(w)=E[(Y-m_a(w))S_Y\mid A=a,W=w]$$
$$D_a^*=\frac{1(A=a)}{g_a(W)}(Y-m_a(W))+m_a(W)-\theta_a$$
The conditional residual has mean zero given A,W. The mix term depends only on W. Both are orthogonal to the treatment score, matching a zero derivative when only assignment changes. Subtract arm gradients for the ATE.
$$D^*_{ATE}=D_1^*-D_0^*,\qquad 0.36-0.18=0.18$$
For an efficient asymptotically linear estimator under independent sampling, the leading variance is E[D²]/n. An individual influence is a slope, so it can exceed one.`,
 check:'For W=1, A=1, Y=1, how do we get 1.84?',answer:'The outcome residual contributes (1 − 0.60)/0.25 = 1.60. The group contributes 0.60 − 0.36 = 0.24. For the ATE subtract the other arm’s mix term 0.30 − 0.18, leaving 1.72.'
};
