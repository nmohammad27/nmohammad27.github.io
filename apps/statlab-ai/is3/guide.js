// IS-3 only. Public course material and fitted method weights stay in this browser.
// The active Worker sees one ordinary request. Never submit an extra model call.
window.IS3Guide=(()=>{
 const home='https://nmohammad27.github.io/';
 const site=[
   ['Nur Mohammad','', 'Nur Mohammad created StatLab AI for learning statistics, statistical computing and research. He is a student tutor at the Institute of Applied Statistics and Data Science, University of Dhaka. The website lists an MS in progress and a B.S. in Applied Statistics.'],
   ['Research','research.html#tmle','His MS research studies targeted maximum likelihood estimation (TMLE). Other interests include Bayesian methods, machine learning, time series and statistical computing.'],
   ['Publications','publications.html','His Greater Dhaka study examines 146 months of six pollutants using Bayesian change-point analysis. Patterns alone do not establish causes. The Environmental Pollution paper has DOI 10.1016/j.envpol.2026.129696.'],
   ['StatLab AI','apps/#statlab','Nur built the app and its teaching tools. IS-1 Flash uses GLM-4.7 Flash, IS-2 Reasoning uses GPT-OSS 120B and IS-3 uses Mistral 7B Instruct v0.2 with a statistics LoRA plus separate calculation tools.'],
   ['Teaching','teaching.html','Use Teaching for course order, Notes for short answers and Lab for experiments. Causal inference includes foundations, TMLE and DML. Other subjects are machine learning, basic statistics and advanced statistics.'],
   ['Notes','notes.html','Study questions and answers.'],['Lab','lab.html','Interactive graphs and worked problems.'],['CV','cv.html','Academic CV.'],['Projects','projects.html','Research projects.']
 ];
 const topics=[
  ['paths',/collider|confounder|backdoor|causal (?:graph|dag)|কনফাউন্ড/],
  ['worlds',/counterfactual|potential outcome/],
  ['population',/transportability|target population|standardiz.*(?:causal|population)/],
  ['orthogonality',/orthogonal|neyman score|অর্থোগোনাল/],
  ['projection',/projection|tangent space|efficiency bound/],
  ['scores',/pathwise|score direction|parametric submodel/],
  ['eif',/\beif\b|efficient influence|দক্ষ প্রভাব/],
  ['influence',/influence (?:function|curve)|ইনফ্লুয়েন্স/],
  ['remainder',/targeting (?:fails|failure)|targeting counterexample|solved score|solv\w* (?:an? |the )?(?:estimating equation|score equation)|both nuisance (?:models|functions|fits).*(?:wrong|incorrect|misspecif)/],
  ['gap',/mse gap|cross term|squared shift/],
  ['noise',/sparse cells|noisy weights/],
  ['enumeration',/two.group enumeration/],
  ['exact',/one.step.*(?:beat|win|tmle|mse|better)|tmle.*one.step|finite.sample risk/],
  ['one-step',/one.step (?:correction|estimat)|raw one.step/],
  ['robustness',/doubl[ey] robust|ডাবল রোবাস্ট/],
  ['curve',/halv.*propensit|risk curves?/],
  ['samples',/misspecif|sample size.*bias|bias.*sample size|বায়াস.*নমুনা/],
  ['linearization',/asymptotic.*linear|linearization|influence.*inference/],
  ['overlap',/positivity|poor overlap|lack of overlap/],
  ['continuous',/cross.fitted case|continuous covariate/],
  ['partial',/partialling out|partial(?:ly)? linear/],
  ['folds',/cross.fitting|cross.fit |out.of.fold|ক্রস ফিট/],
  ['rates',/product rate|rate double robust|nuisance rate|remainder bound/],
  ['estimands',/\bdml\b|double machine learning|debiased machine learning|ডিএমএল/],
  ['weights',/\bipw\b|inverse probability weight/],
  ['compare',/confounding|bus pass|causal inference|কার্যকারণ/],
  ['target',/\btmle\b|targeted (?:maximum|learning)|clever covariate|টিএমএলই/],
  ['calibration',/calibration|calibrated probabilities|brier score/],
  ['threshold',/classification (?:threshold|decision)|false (?:positive|negative) cost/],
  ['validation',/overfit|underfit|cross.validation|training error|data leakage/],
  ['bayes-counts',/base rate|conditional probability|positive predictive value|শর্তাধীন সম্ভাবনা/],
  ['clusters',/intraclass|cluster sampl|design effect/],
  ['coverage',/interval coverage|coverage probability|confidence interval/],
  ['sampling',/standard error|standard deviation|sampling variability|প্রমিত ত্রুটি/]
 ];
 let courses;
 const catalog=()=>courses??=import('../../../teaching/course/map.js').then(m=>m.catalog).catch(()=>[]);
 function profile(q){
   if(!/nur moha(?:mm|m)ad|nmohammad27|নূর মোহাম্মদ|নুর মোহাম্মদ|(?:who|whose).{0,42}(?:made|created|built|founded|developed|creator|owner|author|behind).{0,32}(?:you|statlab|website|is-?3)|(?:your|this) (?:creator|developer|website|owner)|statlab ai|(?:this|the|your) (?:public )?site\b|(?:is-?3|তোমাকে|আপনাকে).{0,25}কে (?:বানিয়েছে|তৈরি)|এই ওয়েবসাইট/.test(q))return null;
   const index=/paper|publication|pollution|air quality|beast|প্রবন্ধ/.test(q)?2:/research|thesis|গবেষণা/.test(q)?1:/teach|course|lesson/.test(q)?4:/\bcv\b/.test(q)?7:/project/.test(q)?8:/statlab|model|created|built/.test(q)?3:0;
   const [name,path,desc]=site[index];
   const facts=[...new Set([0,index,1,2,3,4])].map(i=>site[i][2]).join(' ');
   return {name,desc,href:home+path,context:'Use these public website facts for a relevant question only. Never invent private details or current status. '+facts+' Link to '+home+path};
 }
 // Cosine similarity to BLB-1 training centroids. Never bind numeric roles from a prediction.
 function method(q){
   const model=window.IS3Methods;
   if(!model||!/\d/.test(q)||q.length>640||/\b(?:missing|unknown|unavailable|invent|forgot|absent|without|only know|no|paired records|remaining|forgotten)\b|don['’]t know/.test(q))return null;
   const {idf,weights,cards}=model;
   const keys=[...new Set(q.match(/[a-z]+/g))].filter(k=>Object.hasOwn(idf,k));
   if(keys.length<2)return null;
   const norm=Math.hypot(...keys.map(k=>idf[k]));
   const [[label,score],[,second]]=Object.entries(weights).map(([k,w])=>[k,keys.reduce((s,t)=>s+idf[t]*(Object.hasOwn(w,t)?w[t]:0),0)/norm]).sort((a,b)=>b[1]-a[1]);
   if(label==='ASK'||score<.50||score-second<.18)return null;
   // Do not present a special-case identity unless its assumptions are explicit.
   if(label==='moment'&&!/standard normal|n\(0, ?1\)/.test(q))return null;
   const [name,formula,caution]=cards[label];
   return {name,formula,caution,method:true};
 }
 async function lookup(raw){
   const q=raw.trim().toLowerCase().replace(/[–—]/g,'-');
   if(!q||q.startsWith('/')||q.includes('[file ·'))return null;
   const info=profile(q);
   if(info&&(!/\btmle\b|one.step|orthogonality|influence function/.test(q)||/research|thesis|publication/.test(q)))return info;
   const draft=Object.entries(window.StatTeaching?.questions||{}).find(([,text])=>text.toLowerCase().replace(/[–—]/g,'-')===q);
   const id=draft?.[0]||topics.find(([,pattern])=>pattern.test(q))?.[0];
   const rows=await catalog();
   const row=rows.find(r=>q.startsWith(r.lesson.label.toLowerCase()+' - ')||q.includes(r.lesson.title.toLowerCase()))||rows.find(r=>r.lesson.id===id);
   if(!row)return info||method(q);
   const l=row.lesson;
   return {name:l.label,desc:l.title,lesson:l,href:home+row.url,course:true,
     context:(info?'This course and StatLab AI were designed by Nur Mohammad. Lesson URL '+home+row.url+' ':'')+'Course example only. Keep the actual question and its inputs separate. '+l.title+' '+l.story+'\n'+l.math+'\nCheck: '+l.check+' '+l.answer};
 }
 const teaching="For a teaching question, give a worked explanation in the student's language. Start with a concrete problem and ask what they predict. Use small numbers or a comparison table. Define the symbols, show how the equation follows, and check the result. Change one assumption and explain what fails. End by answering the original question. Use only the steps relevant to the request.";
 const concise=q=>/\b(?:brief(?:ly)?|short answer|just (?:give |tell me )?(?:the )?(?:answer|result|number|formula)|one (?:sentence|line|word)|\d+ (?:words?|sentences?)|(?:answer|number|formula|letter) only|no explanation)\b|সংক্ষেপে|শুধু উত্তর/i.test(q);
 function shouldTeach(q,style,course){
   if(!['standard','study'].includes(style)||concise(q))return false;
   if(course)return true;
   const topic=/\b(?:statistics?|statistical|regression|correlation|causa\w*|p[- ]?values?|hypothesis|sample|sampling|effect|mean|median|variance|standard error|test|bias|estimat\w*|likelihood|gradient|learning|probabilit\w*|distribution|bayes\w*|neural|overfit\w*|validation|predict\w*|model\w*|sql|bootstrap|random forest|attention|clustering|classification|data science|auc|roc|analy[sz]\w*|covariance|risk|odds|forecast\w*|ml|svm|pca|sensitivity|specificity|confiden\w*|precision|recall|loss|sampling)\b|পরিসংখ্যান|সম্ভাবনা|রিগ্রেশন|পক্ষপাত|মেশিন লার্নিং|ভ্যারিয়েন্স/i;
   const explain=/\b(?:why|explain|derive|interpret|understand|difference|intuition|teach|walk me|how (?:can|do|does|is|should)|what (?:is|are|does)|compare|proof|prove|example|demonstrate)\b|কেন|কীভাবে|বোঝা|বুঝি|উদাহরণ|ব্যাখ্যা/i;
   if(/(?:forecast|time.series|predict\w* next).*(?:validat|splitt?|holdout|test set|backtest)|(?:validat|splitt?|holdout|test set|backtest).*(?:forecast|time.series|predict\w* next)/i.test(q)&&!/\b(?:explain|derive|proof|counterexample)\b/i.test(q))return false;
   return topic.test(q)&&(explain.test(q)||style==='study');
 }
 async function prepare(messages,style){
   const m=messages.at(-1),q=m.content;
   if(q.trimStart().startsWith('/')||q.includes('[File ·'))return;
   const ref=await lookup(q);
   // Never wrap a calculator input, a file or a fully drafted lesson twice.
   if(q.includes('Lesson context')||/(?:\b(?:mean|median|average|variance|sd|standard deviation)\b|গড়|মধ্যক)\s*(?:of|is|for|:)?\s*[:=]?\s*\[?[-+−.\d০-৯][\s,+−.\d০-৯\]-]*(?:and\s+[-+−.\d০-৯]+)?[?.।]?$/i.test(q.trim()))return;
   const detailed=shouldTeach(q,style,ref?.course);
   if(!ref?.context&&!detailed)return;
   const hint=ref?.context?'[StatLab reference]\n'+ref.context.slice(0,2800)+'\n':'';
   const instruction=detailed?teaching:'Answer in the language of the student. Respect the requested format.';
   const content=hint+instruction+'\n\n[Student question]\n'+q;
   if(new TextEncoder().encode(content).length<9700 && messages.reduce((s,v)=>s+v.content.length,0)-q.length+content.length<29500)m.content=content;
 }
 async function show(body,question,renderMarkdown,style='standard',short=false){
   const ref=await lookup(question);
   if(!ref||!body.isConnected)return;
   const block=document.createElement('aside');
   block.className='is3-reference';
   function add(tag,text,parent=block){
     const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
   }
   if(ref.method){
     // A reference card can be useful even if the input values are invalid.
     // No method prediction, training prompt or operands are sent to the model.
     const fold=add('details','');
     add('summary','Possible formula · '+ref.name,fold);
     add('p',ref.formula,fold);
     add('p','Check before using it. '+ref.caution+' This suggestion does not validate your inputs.',fold);
     body.append(block);return;
   }
   add('strong',(ref.course?'Try it yourself · ':'From the website · ')+ref.name);
   add('p',ref.desc);
   if(ref.course){
     const l=ref.lesson,exercise=add('details','');
     add('summary','Make a prediction',exercise);
     add('p',l.story,exercise);add('p',l.task,exercise);
     add('p',l.check,exercise);
     const expand=short&&shouldTeach(question,style,true)&&!/[ঀ-৿]/.test(question)&&!/\d/.test(question);
     if(expand){
       exercise.open=true;
       // Only the public lesson's own defaults enter this calculation.
       const state=Object.fromEntries(l.controls.map(c=>[c.id,c.value]));
       const result=l.render(state);
       add('small','Illustrative result · lesson defaults',exercise);
       const stats=add('dl','',exercise);
       const values=DOMPurify.sanitize(result.stats,{ALLOWED_TAGS:['div','span','strong'],ALLOWED_ATTR:[],RETURN_DOM_FRAGMENT:true});
       for(const row of values.querySelectorAll('div')){
         const label=row.querySelector('span'),value=row.querySelector('strong');
         if(label&&value){add('dt',label.textContent,stats);add('dd',value.textContent,stats)}
       }
       const plain=DOMPurify.sanitize(result.explanation,{ALLOWED_TAGS:[],RETURN_DOM_FRAGMENT:true});
       add('p',plain.textContent,exercise);
     }
     const reveal=add('details','',exercise);
     add('summary','Check the reasoning and derivation',reveal);
     const math=add('div','',reveal);
     reveal.addEventListener('toggle',()=>{
       if(reveal.open&&!math.hasChildNodes())renderMarkdown(math,l.math+'\n\n'+l.answer);
     });
     if(expand)reveal.open=true;
   }
   if(ref.href){
     const a=document.createElement('a');a.textContent=ref.course?'Open interactive lesson ↗':'Visit source ↗';
     a.href=ref.href;a.target='_blank';a.rel='noopener noreferrer';block.append(a);
   }
   const pane=body.closest('#thread');
   const atEnd=pane&&pane.scrollHeight-pane.scrollTop-pane.clientHeight<65;
   body.querySelector('.story-link')?.remove();body.append(block);
   if(atEnd&&block.querySelector('details[open]')){
     const article=body.closest('article');
     if(article)pane.scrollTop+=Math.min(0,article.getBoundingClientRect().top-pane.getBoundingClientRect().top-12);
   }
 }
 return {prepare,show,lookup,method,preload:catalog};
})();
