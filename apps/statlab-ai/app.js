(() => {
"use strict";
const $=id=>document.getElementById(id), D=document, root=D.documentElement;
const config=window.STATLAB_CONFIG||{}, api=(config.API_BASE_URL||"").replace(/\/+$/,"");
const MODELS={
  standard:{name:"IS-1 Flash",icon:"sparkles",desc:"Everyday questions and explanations"},
  reasoning:{name:"IS-2 Reasoning",icon:"brain-circuit",desc:"For multi-step reasoning and code"},
  is3:{name:"IS-3",icon:"sigma",desc:"Statistics · Cloudflare edition"}
};
let toolsOnly = false, nativeStories = false;
const STYLES={standard:"Story first",study:"Step by step",brief:"Concise",code:"Code first"};
const aboutStatLab="Who created StatLab AI? Where can I explore the teaching material?";
const prompts=[
  {label:"Explain a concept",icon:"lightbulb",color:"#d78a15",list:[
    StatTeaching.questions.compare,
    "Explain a p-value with a simple example, then show a common misinterpretation.",
    "Can a biased estimator be consistent? Give a counterexample and a short proof.",
    "Explain the intuition behind the efficient influence function and derive it for a population mean."]},
  {label:"Solve a problem",icon:"square-function",color:"#4865ec",list:[
    "Derive the maximum likelihood estimator for the upper endpoint of a uniform distribution. Check its bias.",
    "A fair coin is tossed eight times. Find the probability of at least three heads and explain the calculation.",
    "Derive the Gamma–Poisson posterior using the shape–rate convention, then check it with a numerical example."]},
  {label:"Write R or Python",icon:"code-xml",color:"#139379",list:[
    "Write reproducible R code to bootstrap a confidence interval for the median. Use a small simulated dataset.",
    "Show how to build a leak-free cross-validation pipeline in Python for an imbalanced classification problem.",
    "Help me debug my statistical code. Ask me for the code, expected output and error message first."]},
  {label:"Plan a study",icon:"flask-conical",color:"#9755db",list:[
    "Help me design a study. Start by asking about my research question, population and available data.",
    "Plan a simulation comparing TMLE and a one-step estimator across sample sizes. Include bias, MSE, coverage and Monte Carlo uncertainty.",
    "Help me choose a statistical test. Ask about my outcome, study design, assumptions and sample size."]}
];
function el(tag,cls,txt){const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function svg(k){return '<svg class="lucide" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+(window.StatIcons[k]||"")+'</svg>'}
function icon(n,k){n.innerHTML=svg(k)}
function button(label,fn,cls="secondary",symbol=""){
 const b=el("button",cls);b.type="button";if(symbol)icon(b,symbol);
 if(cls==="icon"){b.title=label;b.setAttribute("aria-label",label)}else b.append(D.createTextNode(label));
 b.onclick=fn;return b
}
const ib=(k,label,fn)=>button(label,fn,"icon",k);
D.querySelectorAll("[data-i]").forEach(n=>icon(n,n.dataset.i));
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)??"null")??fallback}catch{return fallback}};
function store(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
function uid(){return crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("")}
const legacy="statlab-ai-conversations-v1", KEY="statlab-ai-chats-v2", PREF="statlab-ai-preferences-v2", RECEIPTS="statlab-ai-review-receipts";
const defaults={theme:"system",collapsed:false,model:"standard",style:"standard"};
let prefs={...defaults,...get(PREF,{})};
if(!Object.hasOwn(MODELS,prefs.model)) prefs.model="standard";
if(!Object.hasOwn(STYLES,prefs.style)) prefs.style="standard";
let archived=get(KEY,null), oldVersion=archived===null;
let list=(oldVersion?get(legacy,[]):archived);
list=(Array.isArray(list)?list:[]).filter(c=>c&&typeof c.id==="string"&&Array.isArray(c.messages)&&c.messages.length).map(c=>{
  const messages=c.messages.filter(m=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string");
  return {...c,title:String(c.title||messages[0]?.content||"Conversation").slice(0,120),updatedAt:+c.updatedAt||Date.now(),messages,model:Object.hasOwn(MODELS,c.model)?c.model:"standard"}
}).filter(c=>c.messages.length);
function readReceipts(){
 const data=get(RECEIPTS,[]);return Array.isArray(data)?data.filter(r=>r?.expires>Date.now()&&typeof r.id==="string"&&typeof r.token==="string"):[]
}
let receipts=readReceipts(), available=["standard"], reviews=false;
// Keep the user's selection across reloads. Never send a saved IS-3 chat to a
// different provider just because the model was turned off or health is slow.
const currentModel=id=>Object.hasOwn(MODELS,id) ? id : "standard";
let catalogReady=false;
const modelOff=()=>catalogReady&&!available.includes(activeModel);
let chat=null, temporary=false, snapshot=false, activeModel=prefs.model, style=prefs.style, file=null, pending=null, recording=null;
const input=$("input"),thread=$("thread"),dialog=$("dialog"),content=$("dialogContent"),pop=$("popup"),mq=matchMedia("(max-width:800px)");
let toastTimer, anchor=null, menuVisible=false, draftMap=new Map();
function toast(text){
 const t=$("toast");clearTimeout(toastTimer);
 if(dialog.open){content.append(t);t.classList.add("inside")}else{D.body.append(t);t.classList.remove("inside")}
 t.textContent=text;t.hidden=false;toastTimer=setTimeout(()=>{t.hidden=true},3800)
}
// Merge unrelated sidebar changes when more than one StatLab tab is open.
let baseline=new Map(list.map(c=>[c.id,JSON.stringify(c)]));
function mergeTabs(){
 if(oldVersion)return;
 const latest=get(KEY,null);if(!Array.isArray(latest))return;
 const others=new Map(latest.filter(c=>c&&typeof c.id==="string"&&Array.isArray(c.messages)).map(c=>[c.id,c]));
 const next=[];
 for(const c of list){
  const external=others.get(c.id);
  if(!baseline.has(c.id)||baseline.get(c.id)!==JSON.stringify(c)||pending?.chat===c)next.push(c);
  else if(external){
   if(JSON.stringify(external)!==baseline.get(c.id))Object.assign(c,external);
   next.push(c)
  }
  others.delete(c.id)
 }
 for(const c of others.values())if(!baseline.has(c.id))next.push(c);
 list=next;baseline=new Map(latest.filter(c=>c?.id).map(c=>[c.id,JSON.stringify(c)]))
}
addEventListener("storage",e=>{
 if(e.key===RECEIPTS)receipts=readReceipts();
 if(e.key!==KEY||pending)return;
 const before=chat&&JSON.stringify(chat);mergeTabs();
 if(local(chat)&&!list.includes(chat)){fresh();toast("This chat was removed in another tab.");return}
 if(local(chat)&&before!==JSON.stringify(chat)){activeModel=currentModel(chat.model);topUI();render()}
 historyUI()
});
function persist(){mergeTabs();if(!store(KEY,list)){toast("Browser storage is full or unavailable. Export your chat before leaving.");return false}
 baseline=new Map(list.map(c=>[c.id,JSON.stringify(c)]));
 if(oldVersion){try{localStorage.removeItem(legacy)}catch{}oldVersion=false}return true}
function save(){persist();historyUI()}
function setPrefs(){store(PREF,prefs)}
function appearance(){
 const dark=prefs.theme==="dark"||(prefs.theme==="system"&&matchMedia("(prefers-color-scheme:dark)").matches);
 root.dataset.theme=dark?"dark":"light";icon($("theme"),dark?"sun":"moon");
 $("theme").title=dark?"Use light mode":"Use dark mode";
 D.querySelector('meta[name="theme-color"]').content=dark?"#15171d":"#ffffff";
 $("shell").classList.toggle("collapsed",!!prefs.collapsed)
}
function toggleTheme(){prefs.theme=root.dataset.theme==="dark"?"light":"dark";setPrefs();appearance()}
$("theme").onclick=toggleTheme;
matchMedia("(prefers-color-scheme:dark)").addEventListener("change",appearance);
function drawCurve(){
 let dots="",curves="";
 const fn=(x,mu,sd,amp)=>88-amp*Math.exp(-.5*((x-mu)/sd)**2);
 for(let i=0;i<47;i++)for(let j=0;j<12;j++){
   const x=16+i*6,y=11+j*6.7;
   const opacity=Math.max(0,.34*(1-((x-154)/145)**2-((y-52)/62)**2));
   dots+='<circle cx="'+x+'" cy="'+y+'" r=".82" fill="#718ce8" opacity="'+opacity+'"/>'
 }
 for(const [mu,sd,amp,color,id] of [[184,33,53,"#7b8efb","b"],[125,33,72,"#305eea","a"]]){
  let path="";for(let x=5;x<=305;x+=2)path+=(x===5?"M":"L")+x+" "+fn(x,mu,sd,amp).toFixed(2);
  const y=fn(mu,mu,sd,amp);
  curves+='<linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".21"/><stop offset="1" stop-color="'+color+'" stop-opacity=".025"/></linearGradient><path d="'+path+'L305 88H5Z" fill="url(#'+id+')"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round"/><path d="M'+mu+' '+y+'V88" stroke="'+color+'" stroke-width="1.1" stroke-dasharray="3 4" opacity=".73"/><circle cx="'+mu+'" cy="'+y+'" r="4" stroke="'+color+'" stroke-width="2" fill="var(--bg)"/>'
 }
 $("curve").innerHTML='<svg viewBox="0 0 310 100" aria-hidden="true">'+dots+'<path d="M3 88H307" stroke="#8099ee" stroke-width=".8"/>'+curves+'</svg>'
}
function mobileSide(open){$("shell").classList.toggle("opened",open);$("shade").hidden=!open;$("main").inert=!!open;
 if(open)$("hideSide").focus()}
function side(open){if(mq.matches)mobileSide(open);else{prefs.collapsed=!open;setPrefs();appearance();topUI()}}
$("hideSide").onclick=()=>side(false);$("showSide").onclick=()=>side(true);$("shade").onclick=()=>side(false);
mq.addEventListener("change",()=>{mobileSide(false);topUI()});
function fit(){
 const vp=window.visualViewport;
 const h=vp&&vp.scale===1?Math.round(vp.height):innerHeight;
 root.style.setProperty("--vh",h+"px");
 $("shell").classList.toggle("compact",h<460);
 $("shell").classList.toggle("tiny",h<265);
 if(vp&&vp.scale===1){$("shell").style.height=Math.round(vp.height)+"px";$("shell").style.transform="translateY("+vp.offsetTop+"px)"}
 $("jump").style.bottom=($("dock").offsetHeight+12)+"px"
}
function sizeInput(){input.style.height="auto";input.style.height=(input.scrollHeight+1)+"px";sendState();fit()}
function sendState(){
 const stop=!!pending&&pending.chat===chat;
 $("send").disabled=!stop&&(!input.value.trim()&&!file||!!pending);
 $("send").classList.toggle("stop",stop);
 const txt=stop?"Stop response":"Send message";
 $("send").title=txt;$("send").setAttribute("aria-label",txt);icon($("send"),stop?"square":"arrow-up")
}
function closeMenu(){
 if(!menuVisible)return;
 if(pop.hidePopover&&pop.matches(":popover-open"))pop.hidePopover();else pop.style.display="none";
 anchor?.setAttribute("aria-expanded","false");anchor=null;menuVisible=false
}
function menu(target,items,opts={}){
 const same=menuVisible&&anchor===target;closeMenu();if(same)return;
 anchor=target;menuVisible=true;target.setAttribute("aria-expanded","true");pop.replaceChildren();
 pop.className="popup"+(opts.models?" models":"");if(opts.title)pop.append(el("div","label",opts.title));
 for(const row of items.filter(x=>x!==null&&x!==false)){
  if(row==="-"){pop.append(el("hr"));continue}
  const [k,label,fn,extra,desc]=row;
  const b=button("",()=>{closeMenu();fn()},"item"+(extra==="danger"?" danger":""),k);
  const span=el("span");span.append(el(desc?"strong":"span","",label));if(desc)span.append(el("small","",desc));b.append(span);
  if(extra===true){const check=el("i","pick");icon(check,"check");b.append(check)}
  pop.append(b)
 }
 if(pop.showPopover)pop.showPopover();else pop.style.display="block";
 const r=target.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
 const below=r.bottom+7,above=r.top-h-7;
 const x=opts.left?r.left:r.right-w, y=opts.up&&above>6?above:below+h<innerHeight?below:above;
 pop.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+"px";pop.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+"px";
 pop.querySelector("button")?.focus({preventScroll:true})
}
D.addEventListener("pointerdown",e=>{if(menuVisible&&!pop.contains(e.target)&&!anchor?.contains(e.target))closeMenu()},true);
pop.onkeydown=e=>{if(!["ArrowDown","ArrowUp"].includes(e.key))return;e.preventDefault();const buttons=[...pop.querySelectorAll("button")],i=buttons.indexOf(D.activeElement);buttons[(i+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length].focus()};
function modal(title,wide=false){
 closeMenu();if($("toast").parentNode!==D.body){$("toast").hidden=true;D.body.append($("toast"))}
 content.replaceChildren();$("dialogTitle").textContent=title;dialog.classList.toggle("wide",wide);dialog.scrollTop=0;
 if(!dialog.open)dialog.showModal();return content
}
function done(){dialog.close()}
$("closeDialog").onclick=done;
dialog.addEventListener("close",()=>{const t=$("toast");if(content.contains(t)){D.body.append(t);t.classList.remove("inside")}});
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)done()}};
const para=text=>el("p","",text);
function actions(...items){const box=el("div","buttons");box.append(...items);return box}
function confirmAction(title,explain,label,fn,danger=false){
 const wrap=modal(title);wrap.append(para(explain),actions(button("Cancel",done),button(label,()=>{done();fn()},danger?"destructive":"primary")))
}
function field(value,placeholder,multi=false){
 const txt=el(multi?"textarea":"input","field");txt.placeholder=placeholder;txt.setAttribute("aria-label",placeholder);txt.value=value;return txt
}
function ask(title,value,label,cb,multi=false){
 const box=modal(title,multi),txt=field(value,title,multi);txt.maxLength=multi?12000:120;
 if(multi)txt.rows=7;
 const ok=button(label,()=>{if(txt.value.trim()){done();cb(txt.value.trim())}},"primary");
 txt.oninput=()=>ok.disabled=!txt.value.trim();txt.onkeydown=e=>{if(!multi&&e.key==="Enter"){e.preventDefault();ok.click()}};
 box.append(txt,actions(button("Cancel",done),ok));txt.focus();txt.select()
}
const sorted=()=>list.slice().sort((a,b)=>b.updatedAt-a.updatedAt);
function historyUI(){
 const h=$("history"),all=sorted().filter(c=>!c.archived);h.replaceChildren();
 $("archiveCount").textContent=list.length-all.length||"";
 for(const pinned of [true,false]){
  const group=all.filter(c=>!!c.pinned===pinned);if(pinned&&!group.length)continue;
  if(!group.length&&all.length)continue;
  const label=el("div","group",pinned?"Pinned":"Recent chats");
  if(pinned){const pin=el("i");icon(pin,"pin");label.prepend(pin)}
  h.append(label);
  if(!group.length&&!all.length)h.append(el("div","hint","Your conversations will appear here."));
  for(const c of group){
   const row=el("div","row"+(chat===c?" selected":""));
   const b=button(c.title,()=>openChat(c),"open");b.title=c.title;
   const dots=ib("ellipsis","Options for "+c.title,()=>chatMenu(dots,c));dots.classList.add("dots");dots.setAttribute("aria-haspopup","true");
   row.append(b,dots);h.append(row)
  }
 }
}
function rename(c){ask("Rename chat",c.title,"Save",v=>{c.title=v;save();topUI()})}
function archive(c){
 c.archived=!c.archived;c.pinned=false;save();
 if(chat===c&&c.archived)fresh();toast(c.archived?"Chat archived":"Chat restored")
}
function remove(c){
 confirmAction("Delete chat?",'“'+c.title+'” will be removed from this browser. Any snapshots already shared are separate.',"Delete",()=>{
  if(pending?.chat===c)pending.controller.abort();
  list=list.filter(x=>x!==c);draftMap.delete(c.id);if(chat===c)fresh();save();toast("Chat deleted")
 },true)
}
function chatMenu(target,c){
 if(!c)return;
 const local=!c.temporary&&!c.shared;
 const options=[["share","Share or export",()=>sharing(c)],["copy","Copy conversation",()=>copy(transcript(c))]];
 if(local&&reviews)options.push(["message-square","Send for review",()=>review(c,c.messages,0)]);
 if(local)options.push(["pencil","Rename",()=>rename(c)],[c.pinned?"pin-off":"pin",c.pinned?"Unpin":"Pin chat",()=>{c.pinned=!c.pinned;save();topUI()}],
 ["archive","Archive",()=>archive(c)],"-",["trash-2","Delete",()=>remove(c),"danger"]);
 else if(c.temporary)options.push(["trash-2","Discard chat",fresh,"danger"]);
 menu(target,options,{left:target===$("titleButton")})
}
function searchChats(onlyArchive=false){
 const wrapper=modal(onlyArchive?"Archived chats":"Search chats",true),q=field("","Search titles and messages"),results=el("div","dialog-list");
 wrapper.append(q,results);
 function show(){results.replaceChildren();const s=q.value.trim().toLowerCase();
 const found=sorted().filter(c=>(!onlyArchive||c.archived)&&(!s||c.title.toLowerCase().includes(s)||c.messages.some(m=>m.content.toLowerCase().includes(s))));
 if(!found.length)results.append(para(s?"No chats match your search.":onlyArchive?"No archived chats.":"No saved chats yet."));
 for(const c of found){
  const row=el("div","row");const b=button("",()=>{done();if(c.archived){c.archived=false;save()}openChat(c)},"item",c.archived?"archive-restore":c.pinned?"pin":"messages-square");
  const label=el("span","",c.title);label.append(el("small","",c.archived?"Open and restore":"Updated "+new Date(c.updatedAt).toLocaleDateString()));b.append(label);b.style.minWidth=0;
  row.append(b);if(c.archived)row.append(ib("trash-2","Delete "+c.title,()=>remove(c)));results.append(row)
 }}
 q.oninput=show;show();q.focus()
}
function promptDialog(category){
 const w=modal(category?.label||"Prompt library",true);
 w.append(para("Choose a starting point, then edit it before sending."));
 const results=el("div","dialog-list");
 const groups=category?[category]:[...prompts];
 if(!category&&activeModel==="is3"&&!toolsOnly)groups.unshift({label:"About StatLab",list:[aboutStatLab],icon:"book-open",color:"var(--blue)"});
 for(const x of groups){
  if(!category)results.append(el("div","section-label",x.label));
  for(const p of x.list){const b=button(p,()=>{
    done();mobileSide(false);if(snapshot)fresh();input.value=(input.value?input.value+"\n":"")+p;sizeInput();input.focus()
  },"prompt",x.icon);b.style.setProperty("--color",x.color);results.append(b)}
 }
 w.append(results)
}

// Search published material locally. Opening a source or drafting a question
// should never submit an AI request or replace an unsent message.
async function courseDialog(){
 const wrap=modal("Find a lesson",true),finder=el("div","course-finder");
 const search=field("","Search topics");
 search.type="search";search.maxLength=180;
 const type=el("select","field");type.setAttribute("aria-label","Material type");
 for(const [value,title] of [["","All types"],["Lesson","Lessons"],["Note","Notes"],["Resource","Resources"],["Publication","Publications"]]){
   type.add(new Option(title,value))
 }
 const filters=el("div","course-filters"),count=el("div","course-count","Loading the course catalogue…"),results=el("div","course-results");
 count.setAttribute("role","status");
 filters.append(search,type);
 finder.append(filters,count,results);wrap.append(finder);search.focus();
 const index=await window.IS3Guide?.preload();
 if(!dialog.open||!finder.isConnected)return;
 if(!index){
   count.textContent="The catalogue could not load. Reload the page to try again.";
   const a=el("a","","Open the course outline ↗");a.href="../../teaching.html";a.target="_blank";a.rel="noopener";
   results.append(a);return;
 }
 function draw(){
   const rows=index.search(search.value).filter(r=>!type.value||r.kind===type.value);
   results.replaceChildren();
   count.textContent=rows.length?rows.length+" result"+(rows.length===1?"":"s")+" · Open a source or draft a question.":"No matches. Try a different topic or select All types.";
   for(const ref of rows){
     const card=el("div","course-entry"),info=el("div","course-info");
     info.append(el("small","",ref.kind+" · "+(ref.course?ref.section:ref.subject)));
     const link=el("a","",ref.course?ref.name:ref.title);
     link.href=ref.href;link.target="_blank";link.rel="noopener noreferrer";
     link.append(el("span",""," ↗︎"));info.append(link);
     if(ref.course)info.append(el("div","",ref.title));
     if(ref.kind==="Publication")info.append(el("div","",ref.section));
     const draft=button("Ask IS-3",()=>{
       if(input.value.trim()||file)return toast("Save or clear your current draft before choosing a lesson.");
       if(pending||snapshot||activeModel!=="is3"||toolsOnly)return toast("Start an IS-3 chat to use this question.");
       done();mobileSide(false);
       input.value=IS3Guide.draft(ref);
       sizeInput();input.focus();
     },"course-ask");
     draft.setAttribute("aria-label","Ask IS-3 about "+ref.name);
     card.append(info,draft);results.append(card);
   }
   results.scrollTop=0;
 }
 search.oninput=draw;type.onchange=draw;draw()
}
$("findLesson").onclick=courseDialog;

// Chat lifecycle
function local(c){return c&&!c.temporary&&!c.shared}
function fresh(){openChat(null)}
function openChat(c,temp=false){
 if(pending&&pending.chat!==c)stopAnswer();
 stopVoice();closeMenu();mobileSide(false);$("toast").hidden=true;
 if(local(chat)&&list.includes(chat))draftMap.set(chat.id,{text:input.value,file});
 if(snapshot&&!c?.shared)history.replaceState(null,"",location.pathname+location.search);
 chat=c;temporary=temp||!!c?.temporary;snapshot=!!c?.shared;
 activeModel=currentModel(c?.model||prefs.model);
 const draft=draftMap.get(c?.id);input.value=draft?.text||"";setFile(draft?.file||null);
 topUI();historyUI();render();sizeInput();if(!mq.matches&&!snapshot)input.focus({preventScroll:true});
 if(snapshot){thread.scrollTop=0;$("jump").hidden=nearEnd()}else scrollEnd()
}
function topUI(){
 $("findLesson").hidden=activeModel!=="is3"||toolsOnly||snapshot;
 if(activeModel==="is3"&&!toolsOnly)window.IS3Guide?.preload();
 updateShortcuts();
 const empty=!chat?.messages.length;
 $("main").classList.toggle("empty",empty);$("main").classList.toggle("reading",snapshot);
 $("readOnly").hidden=!snapshot;$("temp").hidden=!empty;$("share").hidden=$("more").hidden=empty;
 $("title").textContent=temporary?"Temporary chat":chat?.title||(mq.matches||prefs.collapsed?"StatLab AI":"New chat");
 D.title=(empty?"":$("title").textContent+" · ")+"StatLab AI";
 $("temp").classList.toggle("active",temporary);$("temp").setAttribute("aria-pressed",temporary);
 $("greeting").textContent=temporary?"Temporary chat":toolsOnly&&activeModel==="is3"?"Try the IS-3 calculator":"What can I help you solve?";
 $("intro").hidden=!temporary;$("intro").textContent="This chat stays out of your history. Closing it or starting another chat clears it.";
 $("modelName").textContent=MODELS[activeModel].name+(modelOff()?" · Off":"");
 if(typeof input!=="undefined")input.placeholder=activeModel==="is3"?(toolsOnly?"Try /mean 8 12 16 or /help…":"Try “When does one-step beat TMLE?” or /help…"):"Ask StatLab AI about statistics, code, or research…";
 $("styleLabel").textContent=STYLES[style];
 $("style").classList.add("active");
 $("notice").textContent=modelOff()?"Model offline. Choose another model to continue.":temporary?"Temporary chat · Not saved in history.":activeModel==="is3"?(toolsOnly?"IS-3 tools only · No language model connected.":"IS-3 · Mistral LoRA · Check important results."):"StatLab AI can make mistakes. Check important results.";
 $("jump").hidden=true;sendState();fit()
}
$("model").onclick=()=>{
 const items=Object.entries(MODELS).filter(([id])=>available.includes(id)||(!catalogReady&&id==="reasoning")).map(([id,m])=>[m.icon,m.name,()=>{
  if(!available.includes(id))return toast("This model needs the updated StatLab Worker. Check the connection and try again.");
  activeModel=prefs.model=id;setPrefs();if(chat){chat.model=id;if(local(chat))save()}topUI()
 },activeModel===id,available.includes(id)?m.desc:"Unavailable on the connected server"]);
 menu($("model"),items,{models:true,up:true,title:"Choose a model"})
};
$("style").onclick=()=>menu($("style"),Object.entries(STYLES).map(([id,name],i)=>[["sparkles","graduation-cap","list-filter","code-xml"][i],name,()=>{style=prefs.style=id;setPrefs();topUI()},style===id]),{up:true,left:true,title:"Response style"});
$("newChat").onclick=$("quickNew").onclick=fresh;
$("temp").onclick=()=>{temporary=!temporary;topUI();input.focus()};
$("titleButton").onclick=()=>chat?chatMenu($("titleButton"),chat):menu($("titleButton"),[
 ["square-pen","New chat",fresh],["message-circle-dashed","Temporary chat",()=>{$("temp").click()},temporary],["settings","Settings",settings]],{left:true});
$("share").onclick=()=>sharing(chat);$("more").onclick=()=>chatMenu($("more"),chat);
$("search").onclick=()=>searchChats();$("archives").onclick=()=>searchChats(true);$("library").onclick=()=>promptDialog();
function updateShortcuts(){
 const box=$("shortcuts"), mode=activeModel==="is3"?(toolsOnly?"tools":"lessons"):"chat";
 if(box.dataset.mode===mode)return;
 box.dataset.mode=mode;
 box.replaceChildren();
 const commands=[["Summary","/summary 2 4 6"],["95% interval","/ci 1.8 1.1"],["Fit a line","/ols 1 3 2 5 3 7"],["All tools","/help"]];
 const lessons=[
  ["One-step vs. TMLE","Compare raw one-step and TMLE MSE. n=100, g=.05, p=.6, q=.6. Use a story and derive both risks."],
  ["Score orthogonality","Derive the orthogonality slope for a treated mean. g=.2, h=.2, c=.8, u=2. Explain why cancellation fails."],
  ["Model validation","Use the bus stop story to explain overfitting. Why can training error fall while tomorrow’s error rises? Show the calculation and give me a prediction to test."],
  ["Find a lesson",null]
 ];
 prompts.forEach((x,index)=>{
   const [name,example]=(mode==="lessons"?lessons:commands)[index];
   const b=button(mode==="chat"?x.label:name,()=>{
     if(mode==="chat")return promptDialog(x);
     if(!example)return courseDialog();
     if(input.value.trim())return toast("Clear the draft to insert the example.");
     input.value=example; sizeInput(); input.focus();
   },"chip",mode==="lessons"&&!example?"book-open":x.icon);
   b.style.setProperty("--color",x.color);box.append(b);
 });
}
function scrollEnd(){thread.scrollTop=thread.scrollHeight;$("jump").hidden=true}
function nearEnd(){return thread.scrollHeight-thread.clientHeight-thread.scrollTop<80}
thread.onscroll=()=>{$("jump").hidden=nearEnd()};
$("jump").onclick=scrollEnd;
// Only adjust the preview. History, copying and the final render use the original reply.
function previewText(raw){
 // Keep code literal and wait for both delimiters before typesetting a formula.
 const tokens=/\x60{3}|~~~|\x60|\\\[|\\\(|(?<!\\)\$\$|(?<!\\)\$(?!\s)/g;
 const ends={"\\[":"\\]","\\(":"\\)"};
 let match;
 while((match=tokens.exec(raw))){
  const start=match[0],end=ends[start]||start,from=tokens.lastIndex;
  const stop=raw.indexOf(end,from);
  if(start==="\x60"||start==="$"){
   const newline=raw.indexOf("\n",from);
   if(newline>=0&&(stop<0||newline<stop))continue
  }
  if(stop<0){
   if(start.length===3)return raw+"\n"+end;
   if(start==="\x60")return match.index+1===raw.length?raw.slice(0,-1):raw+end;
   if(start==="$"&&/^\d/.test(raw.slice(from)))return raw;
   return raw.slice(0,match.index)+"…"
  }
  tokens.lastIndex=stop+end.length
 }
 // Avoid flashing a new heading, list or emphasis marker between chunks.
 const line=raw.slice(raw.lastIndexOf("\n")+1);
 if(/^\s*(?:#{1,6}|[-+*]|\d+\.)\s*$/.test(line))return raw.slice(0,-line.length);
 if(raw.endsWith("\\"))return raw.slice(0,-1);
 const tail=line.replace(/^\s*[*+-]\s+/,"").replace(/\x60[^\x60]*\x60/g,"X");
 const open=tail.match(/(?:^|[\s([>])(\*{1,2})([^*\s][^*]*?)?(\*?)$/);
 if(open&&!open[2])return raw.slice(0,-open[1].length);
 if(open&&open[1].length>open[3].length)return raw.trimEnd()+open[1].slice(open[3].length);
 return raw
}
function renderPreview(state){
 const body=state.body,text=previewText(state.m.content);
 if(!text.trim())return;
 const next=el("div");
 rich(next,text,state);
 body.classList.remove("pending");
 body.style.whiteSpace=next.style.whiteSpace;
 // Preserve completed paragraphs, horizontal scroll positions and code buttons.
 let old=body.firstChild;
 while(old&&next.firstChild&&old.isEqualNode(next.firstChild)){
  old=old.nextSibling;next.firstChild.remove()
 }
 while(old){const following=old.nextSibling;old.remove();old=following}
 while(next.firstChild)body.append(next.firstChild)
}
function schedulePreview(state){
 if(state.timer||state.frame)return;
 // Batch arriving tokens so long answers don't trigger a parse for every token.
 state.timer=setTimeout(()=>{
  state.timer=0;
  if(state!==pending)return;
  state.frame=requestAnimationFrame(()=>{
   state.frame=0;
   if(state!==pending||!state.body.isConnected)return;
   const stick=nearEnd();
   renderPreview(state);
   state.nextPaint=performance.now()+80;
   if(stick)scrollEnd();else $("jump").hidden=nearEnd()
  })
 },Math.max(0,(state.nextPaint||0)-performance.now()))
}
function rich(node,raw,live=null){
 try{
  const math=[],tag="STATMATH"+uid().replaceAll("-","")+"X";
  const markup=raw.replace(/~~~[\s\S]*?~~~|\x60\x60\x60[\s\S]*?\x60\x60\x60|\x60[^\x60\n]*\x60|\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\s)[^$\n]+?(?<!\s)\$(?!\d)/g,s=>{
   if(s.startsWith("~")||s.startsWith(String.fromCharCode(96)))return s;
   const d=s.startsWith("$$")||s.startsWith("\\["),n=d||s.startsWith("\\")?2:1;
   return tag+(math.push([s.slice(n,-n),d])-1)+"Z"
  });
  const output=DOMPurify.sanitize(marked.parse(markup,{gfm:true}),{
    ALLOWED_TAGS:"p h1 h2 h3 h4 h5 h6 a strong em b i u s del ul ol li table thead tr th td tbody pre code br hr blockquote sup sub".split(" "),
    ALLOWED_ATTR:["href","class","start"],ALLOW_DATA_ATTR:false,ALLOW_ARIA_ATTR:false,RETURN_DOM_FRAGMENT:true
  });
  node.replaceChildren(output);
  for(const n of node.querySelectorAll("[class]"))if(n.tagName!=="CODE"||!/^language-[\w+#-]{1,30}$/.test(n.className))n.removeAttribute("class");
  for(const a of node.querySelectorAll("a")){
    if(!/^https?:\/\//i.test(a.getAttribute("href")||""))a.removeAttribute("href");
    else{a.target="_blank";a.rel="noopener noreferrer nofollow"}
  }
  if(math.length){
   const walk=D.createTreeWalker(node,NodeFilter.SHOW_TEXT),nodes=[];while(walk.nextNode())if(walk.currentNode.data.includes(tag))nodes.push(walk.currentNode);
   for(const n of nodes){
    const chunks=n.data.split(new RegExp(tag+"(\\d+)Z","g"));const frag=D.createDocumentFragment();
    chunks.forEach((part,i)=>{if(i%2===0){frag.append(part);return}
      const [src,displayMode]=math[+part],key=(displayMode?"D":"I")+src;
      const cached=live?.formulas.get(key);
      if(cached){frag.append(cached.cloneNode(true));return}
      const span=el("span");
      katex.render(src,span,{displayMode,trust:false,throwOnError:false,strict:"ignore",maxExpand:400,maxSize:20});
      if(live&&live.formulas.size<128)live.formulas.set(key,span.cloneNode(true));
      frag.append(span)
    });n.replaceWith(frag)
   }
  }
  for(const t of node.querySelectorAll("table")){const wrapper=el("div","table");t.replaceWith(wrapper);wrapper.append(t)}
  for(const code of node.querySelectorAll("pre > code")){
    const rawCode=code.textContent,lang=code.className.slice(9),box=el("div","codebox"),bar=el("div","bar"),pre=code.parentElement;
    bar.append(el("span","",lang||"Code"),button("Copy code",()=>copy(rawCode),"","copy"));pre.replaceWith(box);box.append(bar,pre);
    if(!live&&lang&&window.hljs?.getLanguage(lang)&&rawCode.length<40000)code.innerHTML=hljs.highlight(rawCode,{language:lang,ignoreIllegals:true}).value
  }
 }catch{node.textContent=raw;node.style.whiteSpace="pre-wrap"}
}
function showMessage(c,m,i){
 const row=el("article","message "+m.role),user=m.role==="user",body=el("div","body"),tools=el("div","action-line");
 if(!user){
  const bar=el("div","bar"),logo=el("img");logo.src="assets/mark.svg";logo.alt="";
  const source=m.model==="is3"?({"is3-local":" · Local calculation","is3-tools":" · Tools","is3-r3":" · R3 model","is3-cf-lora":" · Mistral LoRA"})[m.source]||"":"";
  bar.append(logo,"StatLab AI",el("small","",(MODELS[m.model]?.name||"")+source));row.append(bar)
 }
 row.append(body);
 if(pending?.m===m){
  body.textContent="Thinking…";body.classList.add("pending");pending.body=body;
  if(m.content)renderPreview(pending);
  return row
 }
 if(user)body.textContent=m.content;else if(m.content){
   rich(body,m.content);
   if(!m.issue&&(m.source!=="is3-local"||m.content.includes("\n\n"))){
     const question=c.messages[i-1]?.content||"";
     StatTeaching.enhance(body,question,m.model!=="is3");
     if(m.model==="is3"&&m.source==="is3-local"){
       try{window.IS3Explore?.(body,question,m.content)}catch{ /* keep the full text calculation */ }
     }
   }
   if(!m.issue&&m.model==="is3"&&window.IS3Guide&&
      (m.source==="is3-cf-lora"||(m.source==="is3-local"&&m.content.includes("\n\n")&&!m.content.startsWith("I need "))))
     IS3Guide.show(body,c.messages[i-1]?.content||"",rich,m.responseStyle,m===c.messages.at(-1)&&m.content.trim().split(/\s+/).length<85).catch(()=>{});
 }
 if(m.issue)row.append(el("div","issue",m.issue));
 if(m.content)tools.append(ib("copy","Copy message",()=>copy(m.content)));
 if(!c.shared&&user)tools.append(ib("pencil","Edit in a new chat",()=>ask("Edit in a new chat",m.content,"Send",v=>branch(c,i,v),true)));
 if(!user){
  if(!c.shared&&i>0&&c.messages[i-1].role==="user")tools.append(ib("refresh-cw","Retry in a new chat",()=>branch(c,i-1,c.messages[i-1].content)));
  if(m.content&&reviews&&local(c))for(const r of [1,-1])tools.append(ib(r>0?"thumbs-up":"thumbs-down",r>0?"Helpful":"Needs improvement",()=>review(c,c.messages.slice(Math.max(0,i-1),i+1),r)));
  if(m.content&&"speechSynthesis" in window)tools.append(ib("volume-2","Read aloud or stop",()=>{
   if(speechSynthesis.speaking){speechSynthesis.cancel();return}
   const u=new SpeechSynthesisUtterance(body.innerText);u.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")toast("Voice playback is unavailable.")};speechSynthesis.speak(u)
  }));
  if(m.content)tools.append(ib("share","Share this exchange",()=>sharing({...c,title:"StatLab AI exchange",messages:c.messages.slice(Math.max(0,i-1),i+1)})))
 }
 row.append(tools);return row
}
function render(){$("messages").replaceChildren(...(chat?.messages||[]).map((m,i)=>showMessage(chat,m,i)))}
function branch(c,i,value){
 const copyChat={id:uid(),title:c.title.slice(0,104)+" · Revision",model:activeModel,messages:c.messages.slice(0,i),temporary:!!c.temporary};
 openChat(copyChat);input.value=value;sizeInput();send()
}
function setFile(f){
 file=f;const chip=$("fileChip");chip.hidden=!f;chip.replaceChildren();
 if(f){const sym=el("i");icon(sym,"file-text");chip.append(sym,el("span","",f.name+" · "+f.text.length+" characters"),ib("x","Remove attachment",()=>setFile(null)))}
 sizeInput()
}
$("attach").onclick=()=>$("file").click();
async function attach(f){
 const before=chat;if(!f)return;
 if(!/\.(csv|tsv|txt|r|rmd|json|md|sql|js|py)$/i.test(f.name)||f.size>48000)return toast("Use a small UTF-8 text, code or CSV file.");
 try{
  const text=await f.text();if(chat!==before)return;
  if(!text.trim()||text.includes("\0")||text.length+f.name.length>11950)return toast("Use a smaller text file. The complete message must fit in 12,000 characters.");
  setFile({name:f.name,text});toast("Sending will include the full file as text. Remove sensitive data first.")
 }catch{toast("Could not read the file.")}
}
$("file").onchange=e=>{attach(e.target.files[0]);e.target.value=""};
$("composer").ondragover=e=>{e.preventDefault();$("composer").classList.add("drag")};
$("composer").ondragleave=()=>$("composer").classList.remove("drag");
$("composer").ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();attach(e.dataTransfer.files[0])}$("composer").classList.remove("drag")};
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
function stopVoice(){if(recording){recording.abort();recording=null;$("mic").classList.remove("recording")}window.speechSynthesis?.cancel()}
function dictate(){
 const rec=recording=new Speech();rec.lang=navigator.language||"en-US";rec.interimResults=false;
 rec.onresult=e=>{if(recording===rec){input.value=(input.value+" "+e.results[0][0].transcript).trim().slice(0,12000);sizeInput()}};
 rec.onerror=e=>{if(e.error!=="aborted")toast("Dictation unavailable. Check microphone access.")};
 rec.onend=()=>{if(rec===recording)stopVoice()};
 try{$("mic").classList.add("recording");rec.start()}catch{stopVoice();toast("Could not start dictation.")}
}
$("mic").hidden=!Speech;
$("mic").onclick=()=>recording?stopVoice():confirmAction("Dictate a message?","Your browser may send audio to its speech service. Review the transcript before sending.","Start dictation",dictate);

// Limit recent context to complete exchanges within the Worker's input budget.
function context(history){
 const result=[],last=history.at(-1);result.push({role:"user",content:last.content});let chars=last.content.length;
 for(let i=history.length-2;i>0&&result.length<=10;i--){
  const a=history[i],q=history[i-1];if(a.role!=="assistant"||!a.content||a.issue||q.role!=="user")continue;
  const answer=a.content.length>12000?a.content.slice(0,11972)+"\n[Earlier answer shortened]":a.content;
  chars+=q.content.length+answer.length;if(chars>30000||q.content.length>12000)break;
  result.unshift({role:"user",content:q.content},{role:"assistant",content:answer});i--
 }
 return result
}
async function stream(answer,state){
 if(!answer.ok)throw Error((await answer.json().catch(()=>({}))).error||"The server could not start a reply.");
 if(!answer.body)throw Error("This browser could not read a streaming reply.");
 const reader=answer.body.pipeThrough(new TextDecoderStream()).getReader();
 let rest="";
 try{
  while(true){
   const {done,value}=await reader.read();if(state!==pending)return;
   const lines=(rest+(value||"")).split(/\r?\n/);rest=done?"":lines.pop();
   for(const line of lines){
    if(!line.startsWith("data:"))continue;
    const data=line.slice(5).trim();if(!data)continue;
    if(data==="[DONE]")return;
    const e=JSON.parse(data);
    if(e.type==="response.failed"||e.error)throw Error(e.error?.message||"Reply interrupted.");
    if(e.type==="response.output_text.delta"&&typeof e.delta==="string"){
     state.m.content+=e.delta;
     schedulePreview(state)
    }
   }
   if(done)throw Error("Connection closed early. Try again.")
  }
 }finally{reader.cancel().catch(()=>{})}
}
function finish(state,err){
 if(state!==pending)return;pending=null;
 clearTimeout(state.timer);cancelAnimationFrame(state.frame);
 const stick=nearEnd();if(err)state.m.issue=err;
 if(local(state.chat))save();
 if(chat===state.chat){render();sendState();if(stick)scrollEnd();else $("jump").hidden=nearEnd()}
}
function stopAnswer(){if(pending){pending.controller.abort();finish(pending,"Response stopped.")}}
async function send(){
 if(snapshot||pending)return;
 const question=input.value.trim(),text=(question+(file?"\n\n[File · "+file.name+"]\n"+file.text:"")).trim();
 if(!text)return;
 if(text.length>12000)return toast("Shorten the message and attachment to 12,000 characters in total.");
 if(!available.includes(activeModel))return toast("This model is unavailable. Select another model or reconnect.");
 stopVoice();closeMenu();
 if(!chat)chat={title:(question||file.name).replace(/\s+/g," ").slice(0,78),id:uid(),messages:[],temporary};
 chat.model=activeModel;chat.updatedAt=Date.now();draftMap.delete(chat.id);
 chat.messages.push({role:"user",content:text});
 const payload={messages:context(chat.messages),model:activeModel,style};
 const guideAllowed=activeModel==="is3"&&!toolsOnly&&!file&&window.IS3Guide;
 if(activeModel!=="is3"||!guideAllowed)StatTeaching.request(payload.messages,style,nativeStories);
 if(local(chat)){if(!list.includes(chat))list.push(chat);save()}
 const m={role:"assistant",model:activeModel,content:""};
 if(activeModel==="is3")m.responseStyle=style;
 const state=pending={chat,m,controller:new AbortController(),formulas:new Map()};chat.messages.push(m);
 input.value="";setFile(null);topUI();render();sizeInput();scrollEnd();
 try{
  if(guideAllowed){
    let worked;
    try{worked=window.IS3Solve?.solve(text,payload.style)}catch{ /* optional calculator */ }
    if(worked){
      m.source="is3-local";m.content=worked.text;
      finish(state,"");return;
    }
    const copy=payload.messages.map(m=>({...m}));
    try{
      const ready=await Promise.race([IS3Guide.prepare(copy,payload.style).then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1800))]);
      if(ready)payload.messages=copy;
    }catch{ /* optional study references never block the conversation */ }
    if(pending!==state||state.controller.signal.aborted)return;
  }
  const ans=await fetch(api+"/api/chat",{method:"POST",signal:state.controller.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  if(m.model==="is3"&&ans.ok){
    const route=ans.headers.get("X-StatLab-Route");
    if(!["is3-cf-lora","is3-tools"].includes(route)){
      await ans.body?.cancel();
      throw Error("Could not verify the IS-3 route. Update the StatLab Worker and refresh.");
    }
    m.source=route;
  }
  await stream(ans,state);
  finish(state,m.content?"":"No answer was returned. Try again or change models.")
 }catch(e){finish(state,e instanceof TypeError?"Could not reach StatLab AI. Check your connection and try again.":e.message)}
}
$("composer").onsubmit=e=>{e.preventDefault();if(pending)stopAnswer();else send()};
input.oninput=sizeInput;
input.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!mq.matches){e.preventDefault();send()}};

// Snapshot links contain text in a fragment. No transcript is uploaded to create a link.
async function copy(value){
 try{await navigator.clipboard.writeText(value);toast("Copied to clipboard")}
 catch{
  const t=field(value,"Select and copy",true);t.readOnly=true;
  modal("Copy text",true).append(t);t.rows=7;t.focus();t.select()
 }
}
function download(name,value){
 const a=el("a");a.href=URL.createObjectURL(new Blob([value],{type:"text/plain;charset=utf-8"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function clean(messages){return messages.filter(m=>m.content).map(m=>({role:m.role,content:m.content,...(m.role==="assistant"&&Object.hasOwn(MODELS,m.model)?{model:m.model,...(m.model==="is3"&&["is3-local","is3-tools","is3-r3","is3-cf-lora"].includes(m.source)?{source:m.source}:{})}:{})}))}
function transcript(c){
 return "# "+c.title+"\n\n"+clean(c.messages).map(m=>"## "+(m.role==="user"?"You":"StatLab AI"+(m.model?" · "+MODELS[m.model].name+(m.source==="is3-local"?" · Local calculation":m.source==="is3-tools"?" · Tools":m.source==="is3-r3"?" · R3 model":m.source==="is3-cf-lora"?" · Mistral LoRA":""):""))+"\n\n"+m.content).join("\n\n")
}
function shareURL(c){
 if(!/^https?:$/.test(location.protocol))return "";
 const pack=new TextEncoder().encode(JSON.stringify({title:c.title,messages:clean(c.messages)}));
 if(pack.length>17500||c.messages.length>120)return "";
 return location.origin+location.pathname+"#share="+btoa(String.fromCharCode(...pack)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")
}
function sharing(c){
 const w=modal("Share conversation",true),url=shareURL(c),text=transcript(c);
 w.append(para("Check the snapshot below for private information, including file contents. Anyone with a copy can read it. A shared copy cannot be revoked."),el("pre","preview-text",text));
 if(url)w.append(button("Copy read-only link",()=>copy(url),"item","link-2"));
 else w.append(para("A link is unavailable for this chat. Download the conversation or copy the text."));
 w.append(button("Copy conversation",()=>copy(text),"item","copy"),
 button("Download Markdown",()=>download("StatLab-chat.md",text),"item","download"));
 if(navigator.share)w.append(button("Share via device",()=>navigator.share({title:c.title,...(url?{url}:{text})}).catch(e=>{if(e.name!=="AbortError")toast("Try copying the conversation instead.")}),"item","share"));
 if(reviews&&local(c))w.append(el("hr","section-rule"),button("Send to Nur Mohammad for review",()=>review(c,c.messages,0),"item","message-square"))
}
function readLink(){
 if(!location.hash.startsWith("#share=")){fresh();return}
 try{
  const data=location.hash.slice(7);if(data.length>24000)throw Error();
  const obj=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(data.replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0))));
  if(typeof obj.title!=="string"||!Array.isArray(obj.messages)||!obj.messages.length||obj.messages.length>120||!obj.messages.every(m=>["user","assistant"].includes(m.role)&&typeof m.content==="string"&&m.content.trim()&&m.content.length<=17500))throw Error();
  openChat({title:obj.title.slice(0,120),shared:true,messages:clean(obj.messages),model:prefs.model})
 }catch{fresh();toast("This shared link is incomplete or invalid. Ask for a new copy.")}
}
$("continue").onclick=()=>{
 if(!snapshot)return;
 const c={id:uid(),title:chat.title,messages:clean(chat.messages),model:prefs.model,updatedAt:Date.now()};
 list.push(c);save();openChat(c)
};
addEventListener("hashchange",readLink);
async function post(route,obj){
 const res=await fetch(api+"/api/"+route,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(obj)});
 const data=await res.json();if(!res.ok)throw Error(data.error||"Request failed.");return data
}
function review(c,msgs,rating){
 const w=modal("Send for review",true),messages=clean(msgs),note=field("","Optional feedback for Nur Mohammad",true);
 const model=messages.findLast(m=>m.model)?.model||c.model;
 const payload={messages,model,rating,consent:true};
 if(new TextEncoder().encode(JSON.stringify(payload)).length>73000||messages.length>60){
  w.append(para("This snapshot is too long. Use the share icon below an individual answer to send a shorter exchange."));return
 }
 note.maxLength=800;
 w.append(para("Nur Mohammad can read these messages and your note to improve StatLab AI. Leave out personal or sensitive data. A copy is kept for up to 30 days in the review inbox. You can withdraw it from Privacy on this browser."),
 el("pre","preview-text",(rating===1?"Helpful\n\n":rating===-1?"Needs improvement\n\n":"")+transcript({title:MODELS[model].name,messages})),note);
 const label=el("label","confirm"),check=el("input");check.type="checkbox";label.append(check,"I agree to share this snapshot and my feedback with Nur Mohammad.");
 const ok=button("Send review",async()=>{
  if(!check.checked||ok.disabled)return;ok.disabled=true;check.disabled=note.disabled=true;
  try{
   const receipt=await post("review",{...payload,note:note.value});
   receipts.push(receipt);
   if(!store(RECEIPTS,receipts)){
    try{await post("withdraw",receipt);toast("Review withdrawn because this browser could not store the receipt.")}catch{toast("Review sent. Keep this tab open to withdraw it from Privacy.")}
    return
   }
   if(dialog.open&&ok.isConnected)done();toast("Review sent. Use Privacy to withdraw it.")
  }catch(e){toast(e.message);ok.disabled=check.disabled=note.disabled=false}
 },"primary");ok.disabled=true;check.onchange=()=>ok.disabled=!check.checked;
 w.append(label,actions(button("Cancel",done),ok))
}
function privacy(){
 const w=modal("Privacy and data",true);
 w.append(el("h3","","Learning and statistics"),para("Story first asks for an example, a visual comparison, then the mathematics. Charts use the numbers in the response. Check them before relying on them."),para("For anonymous page counts, see the academic website’s Privacy page."),el("h3","","Chat history"),para("Saved chats live in this browser profile. Other people using the same profile can see them. Temporary chats skip history. Clearing site data removes local history and review withdrawal receipts."),
 el("h3","","How answers work"),para("IS-3 searches the public course catalogue in your browser. When you send a question, a matching lesson excerpt, note or summary may be included with it. Browsing the catalogue sends no chat request. IS-3 first checks for supported calculations on this device. Local calculations skip the chat API for that turn. They can be included in follow-up context or reviews you choose to send. Other requests send your message, attached text and recent context to the StatLab API. For IS-3, the Worker can answer supported calculations and forecast checks directly. Tools mode declines other questions. With the adapter enabled, IS-3 sends open questions and recent context to Mistral with a statistics adapter on Cloudflare Workers AI. Switching models in a chat can send earlier messages to the new provider. Start a new chat to keep the contexts separate. The other model choices use Cloudflare Workers AI. Avoid confidential material. Rate limits use your IP address transiently. Your browser may use external speech services for voice features. The StatLab app does not add regular chat text to the owner dashboard."),
 el("h3","","Usage and feedback"),para("When enabled, usage counts include temporary requests and are grouped by date and model. Only snapshots you explicitly send for review go to the owner inbox. Deleting a local chat leaves submitted snapshots intact. Withdrawals remove the inbox copy. People may already have read or copied it."),
 el("h3","","Shared links"),para("A shared link contains the chat itself. It can appear in browser history and be forwarded. Anyone with it can read the snapshot."));
 if(receipts.length){
  w.append(el("h3","","Your submissions"));
  for(const r of receipts){
   const bar=el("div","bar");bar.append(el("span","","Review "+r.id.slice(0,6)+" · expires "+new Date(r.expires).toLocaleDateString()),button("Withdraw",async e=>{
    const b=e.currentTarget;b.disabled=true;
    try{await post("withdraw",r);receipts=receipts.filter(i=>i.id!==r.id);store(RECEIPTS,receipts);if(bar.isConnected)privacy();toast("Review removed.")}
    catch{b.disabled=false;toast("Could not withdraw. Try again later.")}
   }));w.append(bar)
  }
 }
}
function settings(){
 const w=modal("Settings"),theme=el("select","field");theme.setAttribute("aria-label","Appearance");
 for(const id of ["system","light","dark"]){const opt=el("option","",id[0].toUpperCase()+id.slice(1));opt.value=id;theme.append(opt)}
 theme.value=prefs.theme;theme.onchange=()=>{prefs.theme=theme.value;setPrefs();appearance()};
 w.append(el("h3","","Appearance"),theme,el("h3","","Data controls"),para("History is saved in this browser. You can download a copy, including archived conversations."),
 button("Privacy and review submissions",privacy,"item","shield-check"),
 button("Export all chats as JSON",()=>download("StatLab-history.json",JSON.stringify(list,null,2)),"item","download"),
 button("Clear saved chats",()=>confirmAction("Clear saved chats?","All saved chats and archives will be deleted from this browser. Review receipts will stay available.","Clear chats",()=>{fresh();list=[];draftMap.clear();save()},true),"item danger","trash-2"),
 el("h3","","About StatLab AI"),para("A statistics and research assistant by Nur Mohammad. The most recent complete exchanges are included when they fit the context limit. Responses may contain errors. Check calculations and code before use."))
}
$("privacy").onclick=privacy;$("settings").onclick=settings;
D.addEventListener("keydown",e=>{
 if(dialog.open)return;
 if(e.key==="Escape"){
  if(menuVisible){const a=anchor;closeMenu();a?.focus()}
  else if(recording)stopVoice();else if($("shell").classList.contains("opened"))mobileSide(false);else if(pending)stopAnswer()
 }
 if(e.ctrlKey||e.metaKey){
  if(e.key.toLowerCase()==="k"){e.preventDefault();searchChats()}
  if(e.shiftKey&&e.key.toLowerCase()==="o"){e.preventDefault();fresh()}
 }
});
addEventListener("resize",()=>{closeMenu();sizeInput()});
window.visualViewport?.addEventListener("resize",fit);window.visualViewport?.addEventListener("scroll",fit);
appearance();drawCurve();readLink();
// An explicit model link applies to this new chat only. Preserve the saved preference.
if(!snapshot&&!chat&&new URLSearchParams(location.search).get("model")==="is3"){
 activeModel="is3";topUI();
}
const lesson=new URLSearchParams(location.search).get("lesson");
if(!snapshot && activeModel!=="is3" && Object.hasOwn(StatTeaching.questions,lesson)){
 style="standard";input.value=StatTeaching.questions[lesson];topUI();sizeInput();
 history.replaceState(null,"",location.pathname);
}else if(lesson && !snapshot && !input.value){
 // Only local course records may draft a question. Sending still requires a user action.
 const originalURL=location.href;
 import("../../teaching/course/map.js").then(({findLesson})=>{
  const row=findLesson(lesson);
  if(!row||input.value||pending||snapshot||chat||location.href!==originalURL)return;
  const l=row.lesson;
  style="standard";
  input.value=activeModel==="is3"&&window.IS3Guide?IS3Guide.draft({course:true,name:l.label,title:l.title}):[l.label+" — "+l.title,l.story,l.task,"Work through the following question using the lesson's assumptions. Explain the reasoning visually, derive the formula and check the numbers.",l.check,"Lesson context",l.math].join("\n\n");
  topUI();sizeInput();history.replaceState(null,"",location.pathname);
 }).catch(()=>toast("The lesson could not load. You can still type a question."));
}
if(oldVersion){if(list.length)persist();else oldVersion=false}
fetch(api+"/health",{cache:"no-store"}).then(r=>r.json()).then(data=>{
 if(Array.isArray(data.models)&&data.models.some(id=>Object.hasOwn(MODELS,id))){
   available=Object.keys(MODELS).filter(id=>data.models.includes(id));
   toolsOnly=data.is3Mode==="tools";nativeStories=data.storyTeaching===true;
   MODELS.is3.desc=toolsOnly?"Calculators only · Try /help":"Statistics, ML & course examples";
   catalogReady=true;
   if(available.length===1&&available[0]==="is3")prefs.model=activeModel="is3";
   closeMenu();topUI();
 }
 reviews=data.reviews===true;
 if(reviews&&local(chat)&&!pending){const stick=nearEnd();render();if(stick)scrollEnd()}
}).catch(()=>{});
})();
