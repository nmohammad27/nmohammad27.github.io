import {target,update,mean,population} from '../methods.js';
import {overlap} from '../studies.js';
import {lines,pct,pp,stat,table} from '../plots.js';
import {slider,truth,array} from '../../../course/tools.js';

export default {id:'robustness',label:'Double robustness',title:'What if the map of bus routes is wrong?',
 keywords:["doubly robust", "double robust", "ডাবল রোবাস্ট"],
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
};
