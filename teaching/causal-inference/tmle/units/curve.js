import {mean,population,slice} from '../methods.js';
import {curves} from '../studies.js';
import {lines,pct,stat,table} from '../plots.js';
import {slider,choice,truth,array,f2,short} from '../../../course/tools.js';

export default {id:'curve',label:'Risk curves',title:'Did the prediction get better everywhere?',
 keywords:["risk curve", "halving propensities", "halving fitted propensities"],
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
};
