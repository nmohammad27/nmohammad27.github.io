import {slider,choice,stats,pp,pct,table,signed,target} from '../../../course/tools.js';
export default {
 id:'one-step',label:'One-step correction',title:'Should Mina add the missed absences straight to the forecast?',
 keywords:["one-step estimator", "one-step update", "raw one-step"],
 story:'Return to the bus pass. Of 100 students, 50 live far away and 50 nearby. The model predicts 32% and 12% absence under an offer. There are 21 nearby offers with no absences and just one distant offer. Mina wants to correct her 22% forecast using those observations.',
 task:'Change the lone distant outcome. Then lower the estimated offer chance to 0.5%. Will a corrected probability always stay below 100%?',
 controls:[choice('event','Distant recipient','1',{0:'Attended',1:'Missed the exam'}),slider('h','Distant offer probability',5,.5,20,.5,'%')],
 render({event,h}){
  const far=(+event-.32)/h,near=-21*.12/55;
  const fit=target({q:[.32,.12],N:[50,50],M:[1,21],S:[+event,0],g:[h/100,.55]});
  const mass=1/h+21/55;
  return {chart:signed('Contributions to the corrected risk',[['Plug-in',.22,0],['Distant',far,1],['Nearby',near,1],['One-step',fit.os,2]],v=>pp(v,1)),
   stats:stats(['One-step',pct(fit.os,2)],['Normalized',pct(.22+(far+near)/mass,2)],['TMLE',pct(fit.tmle,2)]),
   explanation:`The single record moves the mean by ${pp(far,2)}. The nearby recipients contribute ${pp(near,2)}. ${fit.os<0||fit.os>1?'The raw correction leaves the probability scale.':'The raw answer is inside the probability range for these settings.'}`,
   detail:table(['Home','Offers','Absent','Forecast','Used h'],[['Distant',1,event,'32%',h+'%'],['Nearby',21,0,'12%','55%']])};
 },
 math:String.raw`Write Pₙ for an average over all students, q for predicted risk under an offer, h for fitted access and H=A/h. The mean of q−Pₙq is zero. Evaluating the estimated influence function at the plug-in therefore leaves just the weighted residual.
$$U=P_n[H(Y-q)],\qquad \hat\psi_{OS}=P_nq+U$$
Aggregating observed events S and offer counts M within each group gives a calculation anyone can reproduce.
$$U=\frac{1}{100}\left[\frac{S_1-0.32}{h_1}+\frac{0-21(0.12)}{0.55}\right]$$
A normalized version divides U by the empirical mean of H when positive. This is a different estimator. It reduces sensitivity to a common rescaling of the weights, but still lacks a general range guarantee. Logistic TMLE instead adjusts each probability before averaging.`,
 check:'At 5% access with one distant absence, what is the raw answer?',answer:'Start at 22%. Add 13.6 percentage points for the distant record and subtract 4.58 for nearby recipients. The answer is about 31.02%. The simulated population truth is 20%, so this particular correction moves away from it.'
};
