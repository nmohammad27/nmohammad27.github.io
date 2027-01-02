import {target,update} from '../methods.js';
import {bars,pp,stat,table} from '../plots.js';
import {slider,truth,f2} from '../../../course/tools.js';

export default {id:'weights',label:'Inverse weighting',title:'How many students does one absence represent?',
 keywords:["IPW", "IPTW", "inverse probability weighting", "inverse propensity weights"],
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
Here q is 32% for distant and 12% for nearby students. Later, targeting will update the probabilities themselves. A floor can trade variance for bias. Genuine zero access cannot be repaired by assigning a positive number in software.`,
 check:'Why does moving the floor from 1% to 4% have no effect?',answer:'Both actual offer probabilities already exceed the floor. Only values above 5% change the distant weight.'
};
