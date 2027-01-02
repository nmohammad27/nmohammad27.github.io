import {target,update,mean,population} from '../methods.js';
import {lines,pct,stat,table} from '../plots.js';
import {slider,choice,array,f2,short} from '../../../course/tools.js';

export default {id:'target',label:'Logistic targeting',title:'Can one student move an entire prediction curve?',
 keywords:["TMLE", "targeted maximum likelihood estimation", "targeted learning", "clever covariate", "টিএমএলই"],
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
};
