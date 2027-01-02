import {mean,population} from '../methods.js';
import {bars,pct,pp,stat,table} from '../plots.js';
import {slider} from '../../../course/tools.js';

export default {
 id:'compare',label:'Confounding',title:'Did the bus pass prevent exam absences?',
 keywords:["causal inference", "confounding", "bus pass", "কার্যকারণ"],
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
};
