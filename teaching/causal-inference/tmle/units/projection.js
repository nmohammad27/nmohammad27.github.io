import {cells} from './eif.js';
import {slider,stats,fixed,svg,path,text,dot} from '../../../course/tools.js';
export default {
 id:'projection',label:'Efficient projection',title:'Why do two analysts give the same record different weight?',
 keywords:["projection", "tangent space", "efficiency bound"],
 story:'The tutoring lottery probabilities are known. One analyst averages inverse-weighted successes. A second removes the noise from who happened to win the lottery. For one successful student the first influence is 3.64 and the second is 1.84. Which direction carries the missing 1.80?',
 task:'Slide from the raw inverse-weighted influence toward its projection. Then remove more than the full component. Watch the variance.',
 controls:[slider('removed','Assignment component removed',0,0,150,5,'%')],
 render({removed}){
  const k=1-removed/100;
  const E=f=>cells.reduce((s,r)=>s+r.mass*f(r),0);
  const a=E(r=>r.d1**2), b=E(r=>(r.ipw-r.d1)**2), s=175;
  const x=65+s*Math.sqrt(a),y=166-s*Math.sqrt(b)*k;
  return {chart:svg('Orthogonal components in L²',path('28 166H401','var(--muted)')+
    text(340,154,'Along EIF',undefined,13)+path(`${x} 38V232`,'var(--line)',1,'4 5')+
    path(`65 166L${x} ${y}`,'var(--c1)',3)+path(`65 166H${x}`,'var(--c0)',4)+
    path(`${x} 166V${y}`,'var(--c2)',3,'4 4')+dot(x,166)+dot(x,y,1)+text(127,190,'Efficient part','var(--c0)')+
    text(322,y<110?y+6:y-24,'Noise × '+fixed(k,2),'var(--c2)')+text(65,151,'0'),245),
   stats:stats(['Influence at 111',fixed(1.84+k*1.8,2)],['Variance',fixed(a+b*k*k,4)],['Excess',fixed(b*k*k,4)]),
   explanation:`Vector lengths represent standard deviations. The squared length is variance. The assignment term is perpendicular to the efficient component. Their inner product across the eight records is ${fixed(E(r=>r.d1*(r.ipw-r.d1)),4)}.`,
   detail:'<p>W=1, A=1, Y=1 is abbreviated 111. The picture spans two directions in a larger space of functions.</p>'};
 },
 math:String.raw`In the known-design model, holding g fixed rules out assignment-score directions. For the treated mean, subtract the efficient gradient from the inverse-weighted estimator’s influence curve.
$$D_{IPW}=AY/g-\theta_1=D_1^*+B,\qquad B=(A/g-1)m_1(W)$$
B depends only on A,W and has mean zero conditional on W. It is orthogonal both to any centered baseline score and to outcome scores centered given A,W. Projecting onto the tangent space removes B while preserving every allowed derivative.
$$\|D_1^*+kB\|^2=0.6144+k^2(0.4560)$$
The efficient gradient belongs to a target and model. An estimator’s influence curve comes from its sampling expansion. If assignment is unknown the tangent space is larger. The same EIF still works, but the known-g IPW expansion cannot simply be reused for a fitted g.`,
 check:'Does a smaller influence for one student prove efficiency?',answer:'No. Compare the full probability-weighted second moments. Here they are 1.0704 for known-g IPW and 0.6144 for the EIF. Their difference is the variance 0.4560 of the removed term.'
};
