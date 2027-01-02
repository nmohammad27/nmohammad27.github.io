import {array,choice,slider,lines,ticks,stats,fixed,table} from '../../../course/tools.js';

export default {
 id:'influence',label:'Influence functions',title:'How much can one late bus change the average?',
 keywords:["influence function", "influence curve", "contamination weight", "ইনফ্লুয়েন্স ফাংশন"],
 story:'Mina’s morning register has trips of 10, 20 and 30 minutes, equally common. A driver reports a new delay. Before revising her schedule, she wants to know how sensitive three different summaries are to that trip.',
 task:'Predict what a 50-minute report does to the mean. Switch to variance and watch the tangent line as the new report gets less weight.',
 controls:[choice('kind','Quantity to estimate','mean',{mean:'Mean time',late:'Probability over 25 min',variance:'Variance'}),slider('y','New trip',50,5,60,1,' min'),slider('mass','Weight of report',10,1,30,1,'%')],
 render({kind,y,mass}){
  const delta=y-20, v=200/3;
  const [base,D,unit]=kind==='mean'?[20,delta,'min']:kind==='late'?[1/3,Number(y>25)-1/3,'prob.']:[v,delta**2-v,'min²'];
  const tangent=t=>base+t*D,actual=t=>tangent(t)-(kind==='variance'?t*t*delta**2:0);
  const t=mass/100, xs=array(31), out=actual(t);
  return {chart:lines({title:'Summary by weight of new trip (%)',labels:ticks(xs,6),series:[['Actual',xs.map(i=>actual(i/100))],['Tangent',xs.map(i=>tangent(i/100))]],points:false,focus:mass,tick:v=>fixed(v,kind==='late'?2:1)}),
   stats:stats(['Influence',fixed(D,2)],['Updated ('+unit+')',fixed(out,2)],['Secant slope',fixed((out-base)/t,2)]),
   explanation:`The initial value is ${fixed(base,2)}. A small weight t moves it by about t × ${fixed(D,2)}. ${kind==='variance'?'Moving the mean also changes the reference point for squared deviations.':'Here the tangent exactly matches the curve.'}`,
   detail:table(['Report','10 min','20 min','30 min'],[['Influence',...[10,20,30].map(y=>fixed(kind==='variance'?(y-20)**2-v:kind==='late'?Number(y>25)-1/3:y-20,2))]])};
 },
 math:String.raw`Start with a target Ψ that takes a distribution P as input. Give a point y a tiny mass t and proportionally reduce all old masses. The derivative at zero is the influence function along this contamination path.
$$P_t=(1-t)P+t\delta_y,\qquad D(y)=\left.\frac{d}{dt}\Psi(P_t)\right|_{t=0}$$
For the mean, the new mean is (1−t)μ+ty. Replacing time by an indicator gives the late-trip probability. For variance use the second moment minus the square of the moving mean.
$$D_{\mu}=y-\mu,\quad D_{\pi}=\mathbf1(y>25)-\pi$$
$$V(P_t)=V+t[(y-\mu)^2-V]-t^2(y-\mu)^2$$
The coefficient of t is the slope. Averaging each slope under the original distribution gives zero. For a new point outside the support, this mixture need not have an ordinary likelihood score. Next, change only the existing masses.`,
 check:'A fourth trip takes 50 minutes. Why is the new average 27.5, rather than 30?',answer:'The old mean is 20. The new trip has weight 1/4 in the expanded register. Its influence is 50 − 20 = 30, so the change is 30/4 = 7.5 minutes.'
};
