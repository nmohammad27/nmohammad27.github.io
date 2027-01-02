import {choice,slider,array,stats,ticks,lines,pp,fixed} from '../../../course/tools.js';
export default {
 id:'orthogonality',label:'Score orthogonality',title:'Why does a small mistake sometimes barely matter?',
 keywords:["Neyman orthogonality", "orthogonal score", "orthogonality", "Neyman score", "অর্থোগোনালিটি", "স্কোর অর্থোগোনালিটি"],
 story:'Mina changes two spreadsheet cells for distant students. At the truth their absence risk is 30% and access is 5%. Nearby predictions stay correct. Her colleague claims the correction makes every small forecasting mistake harmless.',
 task:'Compare a small joint perturbation with a broken correction. Halve the perturbation twice. Does the error shrink by about two or four each time?',
 controls:[choice('mode','Correction','correct',{correct:'Correct at the starting point',wrong:'Access stuck at 12.5%',half:'Only half the residual',direct:'Plug-in only'}),slider('t','Perturbation t × 100',20,-40,40,1)],
 render({mode,t}){
  const w={correct:1,wrong:1,half:.5,direct:0}[mode];
  const gap=x=>.5*.2*x*(1-w*.05/(mode==='wrong'?.125:.05+.04*x));
  const slope=.1*(1-w*.05/(mode==='wrong'?.125:.05));
  const xs=array(81).map(i=>i-40);
  return {chart:lines({title:'Population moment (pp) by perturbation × 100',labels:ticks(xs,20),series:[['Moment',xs.map(x=>100*gap(x/100))],['Tangent at zero',xs.map(x=>slope*x)]],focus:t+40,points:false,tick:v=>fixed(v,2)}),
   stats:stats(['Slope at 0',fixed(slope,3)],['Error at t',pp(gap(t/100),3)],['Error at t/2',pp(gap(t/200),3)]),
   explanation:slope===0?'The line through zero is flat. The two nuisance errors multiply, so very small joint changes have second-order effects. Larger errors can still matter.':'The tangent tilts. A first-order error remains along this direction. One counterexample is enough to reject orthogonality at this starting point.',
   detail:'<p>Only the working predictions change. The true data distribution stays fixed. The slope is in risk units per unit t.</p>'};
 },
 math:String.raw`Let p and g denote true treated risk and access. A nuisance function is needed for estimation even though it is not the final target. With ψ₀=E[p], the augmented moment at candidate functions q,h and residual multiplier c has expectation
$$M(q,h)=E[q+cA(Y-q)/h-\psi_0]=E[(q-p)(1-cg/h)].$$
For c=1, take q=p+tu and h=g+tv, keeping access bounded away from zero. The first-order derivative vanishes for every permitted direction u,v. This is Neyman orthogonality.
$$M(t)=t^2 E[uv/(g+tv)],\qquad M'(0)=0$$
Here u=0.20 and v=0.04 in the distant half only. If h is stuck at 0.125 the slope is 0.5×0.20×(1−0.05/0.125)=0.06. With c=0.5 the slope is 0.05 even at correct access. Changing the data law to derive an EIF and holding the law fixed to check a moment are different operations.
Double robustness concerns exact cancellation when either nuisance is correct. Orthogonality concerns the derivative locally. Neither by itself ensures a reliable small-sample interval.`,
 check:'If the access model stays wrong, has the mathematical score stopped being orthogonal at the truth?',answer:'No. Evaluation has moved to a different point. A small outcome error around that wrong access fit now enters linearly. Halving the residual actually changes the score and breaks cancellation at the truth itself.'
};
