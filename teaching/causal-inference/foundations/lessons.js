import {choice,slider,bars,stats,table,pp,pct,lines,ticks,array,svg,path,text,dot,signed} from '../../course/tools.js';

export const lessons=[
{
 id:'worlds',label:'Potential outcomes',title:'Would Rina have reached the exam without a pass?',
 keywords:["counterfactual", "potential outcome", "প্রতিকল্প"],
 story:'A teacher gives two of four students bus passes. Both recipients attend. One of the two other students misses the exam. The teacher credits the passes. Her register has only four outcomes. Can we tell what would have happened to those same students under the other policy?',
 task:'Choose a possible world. First look only at the observed register. Reveal the missing outcomes, then compare the conclusions across worlds.',
 controls:[choice('world','Unseen outcomes','help',{help:'World A',none:'World B',harm:'World C'}),choice('reveal','Show','observed',{observed:'Observed register',both:'Reveal both worlds'})],
 render({world,reveal}){
  const rows={help:[[1,0],[1,0],[1,0],[0,0]],none:[[0,0],[0,0],[1,1],[0,0]],harm:[[0,0],[0,0],[1,1],[0,1]]}[world];
  const both=reveal==='both', risk=a=>rows.reduce((s,r)=>s+r[a]/4,0);
  return {chart:bars('Fraction absent',both?[['Offer all',risk(1),0],['Offer none',risk(0),1]]:[['Got offer',0,0],['No offer',.5,1]]),
   stats:stats(['Observed difference','−50 pp'],['Causal effect',both?pp(risk(1)-risk(0),0):'Unknown']),
   explanation:both?'The unobserved outcomes determine the causal contrast. Every world reproduces all four observed records.':'A question mark is an unobserved outcome. We cannot label it zero. The register is identical across all three worlds.',
   detail:table(['Student','Offer','Y(0)','Y(1)'],rows.map((r,i)=>[['Rina','Joya','Nabil','Sami'][i],i<2?'Yes':'No',...r.map((v,j)=>both||j===Number(i<2)?v:'?')]))+'<p>Y=1 means absent. The additional outcomes are imagined for this exercise.</p>'};
 },
 math:String.raw`Define A as the offer of a pass before the exam, with one version of the offer and no interference between students. Let Y(1) and Y(0) be absence under the two policies. Consistency links the record to one potential outcome.
$$Y=AY(1)+(1-A)Y(0)$$
$$\text{Finite group effect}=\frac14\sum_{i=1}^4[Y_i(1)-Y_i(0)]$$
World A gives (−1−1−1+0)/4. World B gives zero. World C gives +1/4. To move from a register to a population effect we need an identification argument, such as random assignment with positive probabilities. Even then the individual missing outcomes remain unknown.`,
 check:'Does the −50 point observed difference prove the pass prevented absences?',answer:'No. In world C the policy causes one extra absence in four, even though every student observed receiving an offer attended. The observed comparison uses different students.'
},
{
 id:'paths',label:'Confounders and colliders',title:'Should Mina control for every variable on the form?',
 keywords:["collider", "confounder", "backdoor", "back door", "causal graph", "causal DAG", "কনফাউন্ডার", "কনফাউন্ডিং"],
 story:'In the first school, travel distance W affects both who is offered a pass A and who misses the exam Y. In a second school A and Y are independent fair binary variables. The office opens a file C for anyone who got an offer or missed the exam.',
 task:'Switch between schools. Before restricting the comparison, predict whether adjusting for the middle variable closes a path or opens it.',
 controls:[choice('type','School','fork',{fork:'Distance before the offer',collider:'File opened afterwards'}),choice('control','Comparison','all',{all:'All students',yes:'Adjust or select'})],
 render({type,control}){
  const fork=type==='fork', adjust=control==='yes', open=fork!==adjust;
  const color=open?'var(--c2)':'var(--muted)';
  const arrow=(x,y,u,v)=>{const a=Math.atan2(v-y,u-x);return path(`${x} ${y}L${u} ${v}`,color,2.6)+[-.5,.5].map(t=>path(`${u} ${v}l${-11*Math.cos(a+t)} ${-11*Math.sin(a+t)}`,color,2.6)).join('')};
  const graph=[73,357].map((x,i)=>{const b=215+(i?30:-30),e=x+(i?-29:29);return fork?arrow(b,60,e,121):arrow(e,121,b,60)}).join('');
  const observed=fork?(.07/.6-.565/1.4):0, gap=adjust?(fork?-.15:-.5):observed;
  return {chart:svg(fork?'Common cause':'Common effect',graph+(adjust?'<rect x="171" y="7" width="88" height="68" rx="8" fill="none" stroke="var(--c1)" stroke-width="2"/>':'')+[[73,140,'A','Offer'],[215,41,fork?'W':'C',fork?'Distance':'File'],[357,140,'Y','Absent']].map(([x,y,s,label])=>dot(x,y,1,21)+text(x,y+5,s,'var(--bg)',16)+text(x,y+43,label)).join('')+text(215,122,open?'Open path':'Blocked path',color)+ (fork?path('101 140H320l-9 -6M320 140l-9 6','var(--c0)',2):'')),
  stats:stats(['Comparison',pp(gap,1)],['True effect',fork?'−15 pp':'0 pp']),
  explanation:fork?'The direct teal arrow represents the pass effect. Standardizing over distance blocks the other route.':'Among students with a file, a student without an offer must have missed the exam. Selection manufactures an association.',
  detail:fork?table(['Distance','Offer chance','Risk if offered','Otherwise'],[['Far','5%','30%','50%'],['Near','55%','10%','20%']]):table(['A, Y','0, 0','0, 1','1, 0','1, 1'],[['File C',0,1,1,1],['Probability','¼','¼','¼','¼']])};
 },
 math:String.raw`At the first school, assume distance is sufficient for exchangeability. Each distance group represents half the population. Standardize both policies over that same distribution.
$$\psi=\tfrac12(0.30-0.50)+\tfrac12(0.10-0.20)=-0.15$$
At the second school the path A → C ← Y has a collider. The events A=1 and Y=1 are independent before selection. Keep only records with C=1 and three equally likely cells remain.
$$P(Y=1\mid A=1,C=1)=1/2,\quad P(Y=1\mid A=0,C=1)=1$$
Decide what to measure using timing and plausible causes. A highly predictive administrative field can introduce bias. No regression technique can infer the correct graph from these counts alone.`,
 check:'Why is a perfect file-opening predictor a poor adjustment variable?',answer:'The file is caused by both the offer and the outcome. Among open files the absence difference is −50 points even though the offer has zero effect. Restricting the data has opened a collider path.'
},
{
 id:'population',label:'Standardization and transport',title:'Would the same policy work at a different school?',
 keywords:["transportability", "target population", "causal standardization", "standardization"],
 story:'Mina finds that an offer cuts absence by 20 percentage points for distant students and 10 for nearby ones. Another school has many more distant students. Its head teacher asks whether Mina’s overall 15-point estimate applies there.',
 task:'Change the destination school’s mix of students. Then make access impossible in one group at the source. Which part now requires extrapolation?',
 controls:[slider('mix','Distant students at destination',80,0,100,1,'%'),choice('access','Source support','both',{both:'Both groups have offers',none:'No distant offers'})],
 render({mix,access}){
  const m=mix/100, missing=access==='none'&&m>0, u=array(11);
  return {chart:lines({title:missing?'Assumed absence risks (%) by distant share (%)':'Policy risks (%) by distant share (%)',labels:ticks(u.map(i=>i*10),2),series:[['Offer all',u.map(x=>10+2*x)],['Offer none',u.map(x=>20+3*x)]],focus:mix/10,points:false,range:[0,55]}),
   stats:stats(['With offers',pct(.10+.2*m)],['No offers',pct(.20+.3*m)],[missing?'Assumed effect':'Effect',pp(-.1-.1*m,1)]),
   explanation:missing?'The distant offer risk of 30% is now an assumption. The plotted result depends on that number and cannot be learned from source observations alone.':'The group effects stay fixed. Changing how much weight each group receives changes the destination effect.',
   detail:table(['Group','Weight','Weighted change'],[['Far',pct(m),pp(-.2*m)],['Near',pct(1-m),pp(-.1*(1-m))]])};
 },
 math:String.raw`Let r be the distant fraction in the destination. Assume group-specific potential outcome means transport across schools and the relevant groups and arms have support. At the source assume consistency, no interference and exchangeability given distance.
$$\psi_a^{dest}=\sum_w E_{source}[Y\mid A=a,W=w]P_{dest}(w)$$
$$\psi_1^{dest}-\psi_0^{dest}=r(-0.20)+(1-r)(-0.10)$$
A zero source offer chance leaves the distant treated mean unknown. If r is positive and that mean could be anywhere in [0,1], the possible effect spans an interval of width r. A small weight floor changes a calculation without supplying the missing data.`,
 check:'What does an 80% distant share mean for 500 pupils?',answer:'Under the transport assumptions, the risk under offers is 26% versus 44% without offers. The difference is −18 points, or 90 fewer expected absences among 500 pupils.'
}
];
