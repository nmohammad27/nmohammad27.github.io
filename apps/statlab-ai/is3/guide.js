// IS-3 only. Search locally and pass at most one public excerpt with the question.
// The active Worker sees one ordinary request. Never submit an extra model call.
window.IS3Guide=(()=>{
 const home='https://nmohammad27.github.io/';
 const site=[
   ['Nur Mohammad','', 'Nur Mohammad created StatLab AI for learning statistics, statistical computing and research. He is a student tutor at the Institute of Applied Statistics and Data Science, University of Dhaka. The website lists an MS in progress and a B.S. in Applied Statistics.'],
   ['Research','research.html#tmle','His MS research studies targeted maximum likelihood estimation (TMLE). Other interests include Bayesian methods, machine learning, time series and statistical computing.'],
   ['Publications','publications.html','The Publications page lists papers and presentations with links to their sources.'],
   ['StatLab AI','apps/#statlab','Nur built the app and its teaching tools. IS-1 Flash uses GLM-4.7 Flash, IS-2 Reasoning uses GPT-OSS 120B and IS-3 uses Mistral 7B Instruct v0.2 with a statistics LoRA plus separate calculation tools.'],
   ['Teaching','teaching.html','Use Teaching for course order, Notes for short answers and Lab for experiments. Causal inference includes foundations, TMLE and DML. Other subjects are machine learning, basic statistics and advanced statistics.'],
   ['Notes','notes.html','Study questions and answers.'],['Lab','lab.html','Interactive graphs and worked problems.'],['CV','cv.html','Academic CV.'],['Projects','projects.html','Research projects.']
 ];
 // The same records power the public directories and the chat. Cache only in this tab.
 let pendingIndex;
 function library(){
   return pendingIndex??=Promise.all([
     import('../../../teaching/course/map.js'),import('../../../teaching/course/search.js')
   ]).then(([map,{createIndex}])=>createIndex(map,{
     notes:typeof notes==='undefined'?[]:notes,
     materials:typeof materials==='undefined'?[]:materials,
     publications:typeof publications==='undefined'?[]:publications
   },typeof document==='undefined'?home:new URL('../../',document.baseURI))).catch(()=>{
     pendingIndex=null;
     return null;
   });
 }
 const headingFor=ref=>(ref.course?ref.name:ref.section)+' — '+ref.title;
 function draft(ref){
   const start=headingFor(ref);
   const task=ref.course?'Begin with the story and ask me to predict what will happen. Show a small example, derive the formula and check the result.':
     ref.kind==='Publication'?'Explain the research question, method and limitations using the published summary.':
     'Teach the main idea with an example. Connect the story to the mathematics and help me check my understanding.';
   return start+'\n\n'+task;
 }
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
   if(info&&/(?:who|whose).{0,42}(?:made|created|built|founded|developed|creator|owner|author|behind)|(?:your|this) (?:creator|developer|owner)|কে (?:বানিয়েছে|তৈরি)/.test(q))return info;
   const index=await library();
   if(!index)return info||method(q);
   const preset=Object.entries(window.StatTeaching?.questions||{}).find(([,text])=>text.toLowerCase().replace(/[–—]/g,'-')===q);
   // A draft with an explicit lesson title takes precedence over words in its story.
   const item=preset&&index.all.find(r=>r.course&&r.id===preset[0]);
   const heading=q.split('\n\n')[0];
   const selected=heading.includes(' - ')&&index.all.find(r=>headingFor(r).toLowerCase().replace(/[–—]/g,'-')===heading);
   const match=selected||item||index.match(q);
   return match||info||method(q);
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
   const detailed=shouldTeach(q,style,ref?.course||ref?.kind==='Note');
   if(!ref?.context&&!detailed)return;
   const hint=ref?.context?'[StatLab reference]\n'+ref.context+'\n':'';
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
   if(ref.kind)add('small',ref.course?ref.subject+' · '+ref.section:ref.kind+' · '+ref.subject);
   add('strong',(ref.course?'Try it yourself · ':ref.kind?'':'From the website · ')+ref.name);
   if(ref.desc)add('p',ref.desc);
   if(ref.href){
     const a=document.createElement('a');a.textContent=(ref.action||'Visit source')+' ↗︎';
     a.href=ref.href;a.target='_blank';a.rel='noopener noreferrer';block.append(a);
   }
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
   const pane=body.closest('#thread');
   const atEnd=pane&&pane.scrollHeight-pane.scrollTop-pane.clientHeight<65;
   body.querySelector('.story-link')?.remove();body.append(block);
   if(atEnd&&block.querySelector('details[open]')){
     const article=body.closest('article');
     if(article)pane.scrollTop+=Math.min(0,article.getBoundingClientRect().top-pane.getBoundingClientRect().top-12);
   }
 }
 return {prepare,show,lookup,method,preload:library,draft};
})();
