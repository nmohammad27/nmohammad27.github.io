import {slider,choice,stats,table,lines,ticks,array,fixed,pct} from '../../../course/tools.js';
export default {
 id:'scores',label:'Scores and derivatives',title:'Which change in the timetable moves the mean?',
 keywords:["pathwise derivative", "score direction", "parametric submodel"],
 story:'Mina can reassign departures among three equally common trip lengths. One plan trades short trips for long ones. A second replaces medium trips with equal numbers of short and long trips. Both change the distribution. Does either leave the average alone?',
 task:'Choose a direction and shift the probabilities. Compare the mean with the chance of waiting over 25 minutes.',
 controls:[choice('path','Score direction','tilt',{tilt:'Shift toward long trips',spread:'Move toward both ends'}),slider('step','Path parameter × 100',20,-40,40)],
 render({path,step}){
  const s=path==='tilt'?[-1,0,1]:[1,-2,1], t=step/100, y=[10,20,30];
  const probs=t=>s.map(v=>(1+t*v)/3), derivative=(s[2]-s[0])*10/3;
  const xs=array(9).map(i=>i*10-40);
  return {chart:lines({title:'Probability mass by path parameter × 100',labels:ticks(xs,2),series:y.map((v,j)=>[v+' min',xs.map(x=>probs(x/100)[j])]),range:[0,.65],points:false,focus:(step+40)/10,tick:v=>pct(v,0)}),
   stats:stats(['Mean',fixed(20+derivative*t,2)+' min'],['Mean slope',fixed(derivative,2)],['Late',pct(probs(t)[2])]),
   explanation:`The average score is zero. The mean slope is (−10 × ${s[0]} + 10 × ${s[2]})/3. ${path==='spread'?'The two ends cancel for the mean, but the late-trip probability changes.':'The two ends reinforce each other for the mean.'}`,
   detail:table(['Time','Score S','New mass','(y − μ)S'],y.map((v,i)=>[v,s[i],pct(probs(t)[i]),(v-20)*s[i]]))};
 },
 math:String.raw`A score describes the relative speed of probability change. For bounded S with mean zero and small t, multiplying each mass by 1+tS gives a valid path. Differentiating the requirement that all probabilities sum to one explains centering.
$$p_t=p(1+tS),\quad S=\left.\partial_t\log p_t\right|_0,\quad E_P S=0$$
For a mean, differentiate the weighted sum. Subtracting μ from Y changes no slope because E[S]=0.
$$\dot\mu(S)=E[YS]=E[(Y-\mu)S]=\langle D,S\rangle_P$$
The inner product measures alignment. Square-integrable centered functions form the space L²₀(P). The closed span of allowed scores is the tangent space. A gradient represents the target derivative for every allowed score. The one inside this space is the efficient influence function (EIF).`,
 check:'Does a zero mean score imply a zero derivative for every target?',answer:'No. Every regular score is centered, but its product with the influence function can have nonzero mean. For (−1, 0, 1) the mean slope is 20/3 minutes. For (1, −2, 1) it is zero while the late probability has slope 1/3.'
};
