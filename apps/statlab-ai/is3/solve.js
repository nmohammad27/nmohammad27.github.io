// IS-3 local calculations. The fitted network proposes a task. A strict parser
// has to account for the inputs independently before a calculation can run.
window.IS3Solve=(()=>{
 let net;
 function predict(s){
   const {labels,params,hidden,tokens}=IS3Net;
   if(!net){
     const arrays=params.map(([scale,b64])=>Float32Array.from(atob(b64),c=>{
       const x=c.charCodeAt(0);return scale*(x<128?x:x-256)
     }));
     net={idx:new Map(tokens.map((t,i)=>[t,i])),arrays}
   }
   const [w,b,v,c]=net.arrays;
   const xs=(s.toLowerCase().match(/[a-z]+|[ঀ-ৣৰ-৾]+|[%+*\[\]]|\d+(?:\.\d+)?/g)||[]).map(x=>/^\d/.test(x)?'#':x);
   const keys=[...new Set(xs.concat(xs.slice(1).map((x,i)=>xs[i]+'_'+x)))].map(t=>net.idx.get(t)).filter(j=>j!==undefined);
   const activ=Array.from(b,(a,i)=>Math.max(0,keys.reduce((x,j)=>x+w[i*tokens.length+j],a)));
   const logits=Array.from(c,(bias,i)=>activ.reduce((x,t,j)=>x+t*v[i*hidden+j],bias));
   const mx=Math.max(...logits),prob=1/logits.reduce((x,t)=>x+Math.exp(t-mx),0);
   return {key:labels[logits.indexOf(mx)],prob};
 }
 const dec='[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
 const f=x=>Object.is(x,-0)?'0':Number(x.toPrecision(10)).toString();
 const prob=x=>x>=0&&x<=1;
 const numeric=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
 const noExtras=s=>!/\d|%/.test(s);
 const need=(desc,example)=>({text:'I need '+desc+' to calculate this reliably. Please label the inputs as in this example.\n\n`'+example+'`',ask:true});
 // Assignment is by explicit field name. No positional guesses.
 function fields(s,schema){
   const values={};
   for(const [name,pattern] of Object.entries(schema)){
     const re=new RegExp('(?:^|\\b)(?:'+pattern+')\\s*(?:(?:=|:|is|was|of)\\s*)?('+dec+')(?![\\d.]*\\d|[a-z])','g');
     const hits=[...s.matchAll(re)];if(hits.length!==1)return null;
     values[name]=Number(hits[0][1]);if(!numeric(values[name]))return null;
     s=s.replace(re,' ');
   }
   return noExtras(s)?values:null;
 }
 function table(labels,rows){
   return ['| '+labels.join(' | ')+' |','|---|'+labels.slice(1).map(()=>'---:|').join(''),...rows.map(row=>'| '+row.join(' | ')+' |')].join('\n')
 }
 function solve(raw,style='standard'){
   if(!raw||raw.length>900||style==='code'||raw.trim().startsWith('/')||!window.IS3Net)return null;
   let s=raw.trim().toLowerCase().replace(/[০-৯]/g,x=>String(x.charCodeAt(0)-2534)).replace(/[−–]/g,'-').replace(/\s+/g,' ');
   if(/(?:\b(?:standard deviation|median|prove|standard error|standardized|variance|risk difference|risk ratio|percent change|how much did|total cost|write r|in r|in stata)\b|\.\d+e[+-]?\d+|\d+(?:\.\d+)?\s*\/\s*\d+)/.test(s))return null;
   if(!/\d/.test(s)||/\b(?:python|sql|javascript|code|proof|simulate|bootstrap|confidence interval|p-value|log odds|weighted did|staggered|write a|disprove|translate|do not|don't|ignore|instead of|except|wrong answer|incorrect|critique|debug)\b|\[file ·|```/.test(s))return null;
   if(/\b(?:round(?:ed)?|significant figures|decimal places|different units|reversed|per cent|percentage|change from|how many more|weighted average|versus.+versus)\b/.test(s))return null;
   if(/\b(?:at most|under|within) \d+ words?\b/.test(s)){
     if(!s.includes('% weight')||Number(s.match(/\b(?:at most|under|within) (\d+) words?\b/)[1])<75)return null;
     s=s.replace(/\b(?:in |use )?(?:at most|under|within) \d+ words?\b/,'');
   }
   const bn=/[ঀ-৿]/.test(s);
   const point=/\b(?:answer only|number only|just (?:the )?(?:number|result|answer)|only (?:a |the )?(?:result|number)|one (?:decimal )?number|no explanation)\b|শুধু (?:সংখ্যা|উত্তর)/.test(s);
   const short=style==='brief'||/\b(?:briefly|concise|one sentence|short answer)\b/.test(s);
   const emit=(value,headline,...paragraphs)=>{
     const body=[headline,...paragraphs];
     // Put the story first when teaching. Preserve explicit output requests.
     if(body.length>1&&!bn)body.push(body.shift());
     return {value,text:point&&Number.isFinite(value)?f(value):short?headline:body.join('\n\n')};
   };
   const {key,prob:confidence}=predict(s);
   // Unambiguous field names may independently select an exact parser.
   const did=/\b(?:did\b.{0,16}(?:estimat|assumpt|effect|and|[.?:])|difference[- ]in[- ]differences?|diff[- ]in[- ]diff|treated (?:before|after|pre|post)|before treated|after treated)/.test(s);
   const classify=(k,explicit)=>(key===k&&confidence>=.70)||(explicit&&(key==='other'||confidence<.9));
   if(!bn&&classify('did',did)&&/\b(?:treated|treatment)\b/.test(s)&&/\b(?:control|comparison)\b/.test(s)&&/\b(?:before|after|pre|post)\b/.test(s)){
     if(!/\b(?:did\b|difference[- ]in[- ]differences?|diff[- ]in[- ]diff|how much larger is the change)/.test(s))return null;
     if(/control change minus (?:the )?treated|reverse (?:the )?contrast|adjusted|ratio|relative (?:risk|change)/.test(s))return null;
     const field=(a,b)=>'(?:'+a+'[ -]'+b+'|'+b+'[ -]'+a+')';
     const t='(?:treated|treatment)',c='(?:control|comparison)',pre='(?:before|pre)',post='(?:after|post)';
     const v=fields(s,{a:field(t,pre),b:field(t,post),c:field(c,pre),d:field(c,post)});
     if(!v)return need('exactly one before and one after value for each group, in the same units','DiD. Treated before 12, treated after 17, control before 11, control after 13.');
     const dt=v.b-v.a,dc=v.d-v.c,x=dt-dc;
     return emit(x,'**Difference in differences = '+f(x)+'** (treated change minus control change).',
       'Imagine two schools. Only the first adopts a new program. If both schools were already changing, how much of the first school’s change would you have expected anyway?',
       table(['Group','Before','After','Change'],[['Treated',v.a,v.b,f(dt)],['Control',v.c,v.d,f(dc)]]),
       'The comparison group supplies a change of '+f(dc)+'. Adding it to the treated baseline gives a predicted untreated outcome of '+f(v.a+dc)+'. Compare that with the observed '+f(v.b)+'.',
       '$$\\widehat{\\tau}=('+v.b+'-('+v.a+'))-('+v.d+'-('+v.c+'))='+f(x)+'.$$',
       'A causal reading requires parallel untreated trends, no anticipation or spillovers, and comparable group composition. Four numbers alone cannot establish those assumptions. If both groups changed equally, the estimate would be zero.');
   }
   if(!bn&&classify('binary',/\bbrier|\bauc\b/.test(s))&&/\bbrier|\bauc\b/.test(s)){
     if(/\b(?:multiclass|weighted|survival|macro|micro|confidence|average precision)\b/.test(s))return null;
     const read=pattern=>{
       const re=new RegExp('(?:'+pattern+')\\s*(?:(?:are|is|=|:)\\s*)?\\[([^\\]]+)\\]','g');
       const hits=[...s.matchAll(re)];if(hits.length!==1)return null;
       const entries=hits[0][1].trim().split(/\s*,\s*|\s+/);
       if(!entries.every(t=>new RegExp('^'+dec+'$').test(t)&&numeric(+t)))return null;
       s=s.replace(re,' ');return entries.map(Number)
     };
     const p=read('probabilities|probs|predictions|scores|forecasts'),y=read('outcomes|labels|truth|actuals|targets');
     const loss=/brier/.test(s),rank=/\bauc\b/.test(s);
     if(!p||!y||p.length!==y.length||!noExtras(s)||!y.every(v=>v===0||v===1)||(loss&&!p.every(prob)))return need('aligned lists of binary labels and scores, with probabilities in [0,1] for Brier loss','Brier and AUC. Scores [.1,.8,.6], labels [0,1,0].');
     const n=y.length,positive=y.reduce((a,v)=>a+v,0),pairs=positive*(n-positive);
     let wins=0,ties=0;
     const errors=p.map((a,i)=>(a-y[i])**2);
     const b=errors.reduce((a,v)=>a+v,0)/n;
     p.forEach((v,i)=>{if(y[i])p.forEach((u,j)=>{if(!y[j]){if(v>u)wins++;else if(v===u)ties++}})});
     const auc=pairs?(wins+ties/2)/pairs:null;
     const header=[rank?'**AUC = '+(auc===null?'undefined (one class)':f(auc))+'**':'',loss?'**Brier loss = '+f(b)+'**':''].filter(Boolean).join(' · ');
     const details=[rank?'For ranking, draw one positive and one negative. A higher positive score wins and a tie earns half credit. There are '+wins+' wins and '+ties+' ties in '+pairs+' pairs. '+(pairs?'So AUC = ('+wins+' + '+ties+'/2)/'+pairs+' = '+f(auc)+'.':'We need both classes to measure AUC.'):'',
       loss?'For probability accuracy, ask how far each forecast fell from its outcome. Square each difference so opposite errors cannot cancel. The mean squared difference is $$\\frac{1}{'+n+'}\\sum_i (p_i-y_i)^2='+f(b)+'.$$ Zero means every probability matched its observed outcome.':'',
       n<=10?table(loss?['Case','Score','Label','Squared error']:['Case','Score','Label'],p.map((v,i)=>[String.fromCharCode(65+i),v,y[i],...(loss?[f(errors[i])]:[])])):'',
       rank&&loss?'Change the probabilities while preserving their order and ties. The AUC stays fixed, while the Brier loss can change.':''].filter(Boolean);
     return emit(rank&&loss?null:rank?auc:b,header,...details);
   }
   if(!bn&&classify('mean',false)){
     const m=s.match(new RegExp('^(?:(?:compute|find|what is) (?:the )?)?(?:mean|average) (?:of )?('+dec+')(?: and |,\\s*)('+dec+')[?.!]*$'));
     if(m&&numeric(+m[1])&&numeric(+m[2])){
       const a=+m[1],b=+m[2],mean=(a+b)/2;
       return emit(mean,'**Mean = '+f(mean)+'**','If two people shared the total equally, each would have ('+a+' + '+b+') / 2 = '+f(mean)+'.');
     }
   }
   if(bn&&!/গ[ড়ড়]|গড়|গড়/.test(s))return null;
   if(bn&&/(?:ওজন|ভারযুক্ত|শতকরা|মধ্যক|বিচ্যুতি|আগের|নতুন|ব্যবধান|যোগ করলে|কত বেশি|বাদ|পার্থক্য|ভুল|%|\d+\s*(?:জন|টি|টা|বাক্য|দশমিক|শব্দ))/.test(s))return null;
   if(bn&&classify('mean',/নম্বর|মান|গড়|গড়/.test(s))){
     const v=[...s.matchAll(new RegExp(dec,'g'))].map(m=>+m[0]);
     if(!s.match(/নম্বর|গড়|গড়/)||v.length<2||v.length>15||!v.every(numeric)||/\d,\d{3}/.test(s))return null;
     if(!/নম্বর|স্কোর/.test(s)&&!/^[-০-৯0-9.\s,]+(?:ও|এবং)?\s*[\d .]+/.test(s))return null;
     const total=v.reduce((a,b)=>a+b,0),mean=total/v.length;
     const bd=n=>f(n).replace(/\d/g,x=>'০১২৩৪৫৬৭৮৯'[+x]);
     return emit(mean,'**গড় '+bd(mean)+'।**','সব নম্বর সমানভাবে ভাগ করে দিলে প্রত্যেকে পেত ('+v.map(bd).join(' + ')+') ÷ '+bd(v.length)+' = '+bd(total)+' ÷ '+bd(v.length)+' = '+bd(mean)+'।');
   }
   if(bn)return null;
   const sum=new RegExp('^(?:(?:what is|compute|add|find|calculate|evaluate|please|the sum of) )*('+dec+')\\s*(plus|minus|times|\\+|-|\\*)\\s*('+dec+')[? .!]*$');
   const z=s.split(/\b(?:reply with|respond with|return only|give just|answer only)/)[0].trim().match(sum);
   if(z&&numeric(+z[1])&&numeric(+z[3])){
     const a=+z[1],b=+z[3],op=z[2],x=['+','plus'].includes(op)?a+b:['-','minus'].includes(op)?a-b:a*b;
     if(Math.abs(x)>1e9)return null;
     return emit(x,'**'+a+' '+op+' '+b+' = '+f(x)+'**');
   }
   if(!/\d/.test(s))return null;
   const words='zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
   const count='(?:\\d+|'+words.slice(1).join('|')+')';
   if(classify('update',/averaged|new mean|updated (?:mean|average)/.test(s))&&!/%|\b(?:weight|weighted|replace|remov|median)/.test(s)){
     const part=new RegExp('\\b('+count+') (?:observations|values|scores|readings|rides|trips|journeys|tests|days|students|sales|records|numbers|exams) (?:(?:the )?(?:average|mean) was|averaged|had (?:an? )?(?:mean|average)(?: of)?|with (?:an? )?(?:mean|average)(?: of)?) ('+dec+')');
     const add=new RegExp('(?:new value|extra ride|new observation|new score|another|next (?:ride|trip|journey|score|value)|additional (?:trip|journey|score|value)|a (?:second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)|add (?:one |a )?(?:value |score |observation )?(?:of )?)(?: (?:took|takes|was|is|lasted|of))?\\s*('+dec+')');
     if(point&&!/(?:updated|new) (?:mean|average)/.test(s))return null;
     const m=s.match(part),r=s.match(add);
     if(m&&r&&noExtras(s.replace(part,' ').replace(add,' '))){
       const n=/^\d+$/.test(m[1])?Number(m[1]):words.indexOf(m[1]),mu=+m[2],x=+r[1],result=(n*mu+x)/(n+1);
       const ordinal='first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ').indexOf(r[0].split(' ')[1]);
       if((ordinal>=0&&ordinal!==n)||n<1||n>1e6||!numeric(mu)||!numeric(x)||(/\bhours?\b/.test(s)&&/\bminutes?\b/.test(s)))return null;
       return emit(result,'**New mean = '+f(result)+'** in the original units.',
         'The first '+n+' readings already contribute '+f(n*mu)+'. One more reading changes both the total and the count. Should the mean move all the way to '+x+'?',
         '$$\\bar x_{new}=\\frac{n\\bar x+x}{n+1}=\\frac{'+f(n*mu)+'+('+x+')}{'+(n+1)+'}='+f(result)+'.$$',
         'Another way to see the movement is '+f(x-mu)+' divided by '+(n+1)+'. The new reading gets weight 1/'+(n+1)+'. Check that the answer lies between '+mu+' and '+x+'.');
     }
   }
   if(classify('mix',/\bweight\b|contamination/.test(s))&&/mean|average/.test(s)&&s.includes('%')){
     const q=s.replace(/(?:bus |train )?(?:trip|ride) took ([\d.]+) minutes?\.?/,' ');
     const a=fields(q.replace(/% weight /,' weight '),{m:'mean|average',w:'adding|put|give',x:'weight (?:at|to|on)'})||
       fields(q.replace(/%\s*(?:[.?]|$)/,' '),{m:'mean|average',w:'contamination',x:'value'});
     if(point&&!/new (?:mean|average)|updated (?:mean|average)/.test(s))return null;
     if(a&&/\b(?:put|adding|give|contamination)\s*(?:[:=]\s*)?(?:\d+(?:\.\d+)?|\.\d+)%/.test(q)&&a.w>0&&a.w<=100){
       const first=s.match(/(?:trip|ride) took ([\d.]+) minutes?/);
       if(first&&Number(first[1])!==a.x)return null;
       const slope=a.x-a.m,y=a.m+slope*a.w/100;
       return emit(y,'**New mean = '+f(y)+'**. The influence is '+f(slope)+'.',
        (first?'Your bus trip took '+a.x+' minutes. ':'')+'Give '+a.w+'% of the final weight to '+a.x+'. Should the mean move the full distance?',
        'The path is μ(t)=(1−t)μ+t x. Its derivative is x−μ = '+f(slope)+'. At t='+f(a.w/100)+', the actual change is '+f(y-a.m)+'. Adding that to '+f(a.m)+' gives '+f(y)+'.');
     }
   }

   if(classify('eif',/\b(?:eif|influence)\b/.test(s))&&/(?:treated mean|mean under treatment|mean if treated|treatment.specific mean)/.test(s)){
     if(/\bate\b|effect contrast|variance|standard error/.test(s))return null;
     // If the user supplies the full symbolic formula, allow a repeated target only if equal.
     let q=s.replace(/m_?1(?:\(w\))?/g,'mu').replace(/g\(w\)/g,'g').replace(/ψ/g,'psi');
     const symbolic=new RegExp('a\\s*\\*\\s*\\(y\\s*-\\s*mu\\)\\s*/\\s*g\\s*\\+\\s*mu\\s*-\\s*('+dec+')');
     const duplicate=q.match(symbolic);q=q.replace(symbolic,' ');
     const schema={a:'a',g:'g|propensity',m:'mu|forecast',u:'psi|population mean(?: under treatment)?'};
     const v=fields(q,{...schema,y:'y'})||fields(q,schema);
     if(!v||![0,1].includes(v.a)||v.g<=0||v.g>1||v.a===1&&v.y===undefined||duplicate&&Number(duplicate[1])!==v.u||/\buntreated\b/.test(s)&&v.a===1)return need('a treatment indicator, a valid positive probability, a treated forecast, the target mean and the outcome if treated','Treated mean EIF. A=1, Y=1, g=.25, m1=.7, psi=.5.');
     const correction=v.a?(v.y-v.m)/v.g:0,part=v.m-v.u,d=part+correction;
     return emit(d,'**Influence contribution = '+f(d)+'.**',
       v.a?'A treated observation contributes its outcome surprise, weighted by how rare treatment was.':'This person did not receive treatment. Can their record still tell us who is in the target population?',
       '$$D=\\frac{A}{g(W)}(Y-m_1(W))+m_1(W)-\\psi.$$',table(['Component','Contribution'],[['Residual',f(correction)],['Population mix',f(part)],['Total',f(d)]]),
       'Their group forecast is '+v.m+' and the overall target is '+v.u+'. The difference is '+f(part)+'. '+(v.a?'Check the residual ('+v.y+' − '+v.m+') / '+v.g+'.':'The residual vanishes because A=0. The group composition term survives unless the two means coincide.')+' This is one contribution for a treated mean with unknown covariate distribution.');
   }
   if(/(?:treated mean|orthogonality|augmented)/.test(s)&&classify('slope',/orthogonality|score derivative/.test(s))&&/\bslope\b|derivative/.test(s)&&/\b(?:h|fitted chance)\s*(?:=|:|is)?\s*[\d.]/.test(s)){
     const v=fields(s,{g:'g|true chance',h:'h|fitted chance',c:'c|multiplier',u:'u|direction'});
     if(!v||!(v.h>0&&v.h<=1&&v.g>0&&v.g<=1))return need('both probabilities, the multiplier and a direction for one group','Treated mean score derivative. g=.3, h=.3, c=.8, u=2.');
     const evaluate=c=>[v.u,-v.u*c*v.g/v.h,v.u*(1-c*v.g/v.h)];
     const slope=evaluate(v.c)[2];
     return {experiment:{kind:"slope",initial:v.c,evaluate},...emit(slope,'**Directional derivative = '+f(slope)+'.**',
       'A school forecasts attendance under universal offers. Suppose the analyst moves the outcome forecast by t times '+v.u+' while keeping the register and access model fixed. Does the correction cancel that change?',
       'For this group, the expected augmented contribution is q + c g (p−q)/h. Replace q by q+tu. The direct term changes by tu and the correction changes by −ctug/h. Divide their sum by t.',
       '$$u(1-cg/h)='+v.u+'(1-('+v.c+')('+v.g+')/'+v.h+')='+f(slope)+'.$$',
       (slope===0?'The local slope is zero for this direction. A zero in one direction alone cannot prove full orthogonality.':'A nonzero slope exposes first-order sensitivity here.')+' For multiple groups, average these contributions with the group shares.')};
   }
   if(/(?:mse|mean squared error|expected squared error)/.test(s)&&!/(?:clipp|truncat|stabili|cross.fit|one.step minus|estimated propensity|covariates|risk ratio)/.test(s)&&classify('risk',/one.step.*tmle|tmle.*one.step/.test(s))&&/one.step/.test(s)&&/tmle/.test(s)&&/\b[ngpq]\s*(?:is|:|=)?\s*[\d.]/.test(s)){
     if(point&&!/gap|tmle minus|difference/.test(s))return null;
     const v=fields(s,{n:'n',g:'g',p:'p',q:'q'});
     if(!v||!(v.n>=1&&v.n<=1000&&Number.isInteger(v.n)&&v.g>=.0001&&v.g<1&&prob(v.p)&&prob(v.q)))return need('integer n from 1 to 1,000, known g from .0001 to below 1, and risks p and q between 0 and 1','Compare one-step and TMLE MSE. n=60, g=.1, p=.4, q=.35.');
     const {n,g,p,q}=v,sigma=p*(1-p),empty=(1-g)**n;
     let sum=0,logChoose=0;
     for(let i=1;i<=n;i++){logChoose+=Math.log(n+1-i)-Math.log(i);sum+=Math.exp(logChoose+i*Math.log(g)+(n-i)*Math.log1p(-g))/i}
     const evaluate=x=>[(sigma+(1-g)*(x-p)**2)/(n*g),sigma*sum+empty*(x-p)**2];
     const [os,tm]=evaluate(q),d=tm-os;
     return {experiment:{kind:"risk",initial:q,reference:p,evaluate},...emit(Math.abs(d)<1e-14?0:d,'**'+(Math.abs(d)<1e-14?'The risks agree to numerical precision':d>0?'Raw one-step has lower MSE':'TMLE has lower MSE')+'.** The gap (TMLE minus one-step) is '+f(Math.abs(d)<1e-14?0:d)+'.',
       'Imagine '+n+' students independently offered a voucher with probability '+g+'. Before the draw we expect '+f(n*g)+' offers. But what happens to the observed fraction if only one student is offered a voucher?',
       'Assume no covariates, a fixed external forecast q = '+q+', known assignment probability g and independent binary outcomes of risk p = '+p+' under an offer. Let M count offers and S count successes among them. Raw one-step uses q + (S−Mq)/(ng). The targeted fraction uses S/M when M is positive and keeps q for zero offers.',
       table(['Estimator','MSE'],[['Raw one-step',f(os)],['TMLE',f(tm)]]),
       'With v=p(1−p) and b=q−p, averaging the variance of the weighted residual gives $$R_O=\\frac{v+(1-g)b^2}{ng}.$$ For M drawn from Binomial(n,g), average conditional risks v/M for M>0 and b² for M=0.',
       '$$R_T=v\\sum_{m=1}^n \\frac{P(M=m)}{m}+(1-g)^n b^2.$$',
       'Probability of zero offers is '+f(100*empty)+'%. Try changing the pilot q while keeping p fixed. The ordering depends on this design and the starting forecast.')};
   }
   if((!point||s.includes('threshold'))&&classify('cost',/false (alarm|positive) cost/.test(s))&&/\b(?:cost|costs)\b/.test(s)&&/\b(?:miss|negative)\b/.test(s)){
     const v=fields(s,{f:'false (?:positive|alarm) cost',m:'(?:false negative|miss) cost',p:'probability|risk'});
     if(!v||v.f<=0||v.m<=0||!prob(v.p))return need('two positive costs and a risk between zero and one','Decision threshold. False alarm cost 2, miss cost 6, risk .3.');
     const a=v.f*(1-v.p),b=v.m*v.p,t=v.f/(v.f+v.m);
     return emit(t,'**Threshold = '+f(t)+'. '+(Math.abs(v.p-t)<1e-12?'Both actions tie':v.p>t?'Raise the alarm':'Skip the alarm')+'.**',
       'At the same risk of '+f(v.p*100)+'%, which mistake costs more on average?',
       table(['Action','Expected cost'],[['Alarm',f(a)],['No alarm',f(b)]]),
       'Alarm cost is '+v.f+'(1−p). Silence costs '+v.m+'p. Setting them equal gives $$p^*=\\frac{'+v.f+'}{'+v.f+'+'+v.m+'}='+f(t)+'.$$',
       'This assumes calibrated risk, fixed costs, no cost for correct decisions and an unchanged event probability. If misses become more costly, the threshold falls.');
   }
   return null;
 }
 return {predict,solve};
})();
