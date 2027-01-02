import {subjects,findLesson,supplemental,shortNotes,pad,catalog} from './map.js';

const view=document.body.dataset.page;
const isNotes=view==='notes',isLab=view==='lab';
const library=document.querySelector('#directory'),list=document.querySelector('#syllabus');
const search=document.querySelector('#course-search'),status=document.querySelector('#match-count');
const tracks=document.querySelector('#subjects');
const resources=[...materials,...supplemental], memos=[...notes,...shortNotes];
const skipLab=new Set(['mouse-in-a-maze','p-value-concept','course-101-slides','data-tracker-table']);
const extra=id=>resources.find(m=>m.id===id);
const topic=id=>memos.find(m=>m.id===id);
const hash=()=>location.hash.slice(1);
const standalone=Array.from(document.querySelectorAll('[data-exercise]'));
const aliases={'tmle-bus':'tmle',demo:'mouse-maze'};
const chips=[
 '<path d="M5 17L12 5l7 12M6 18h12"/><circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/>',
 '<path d="M4 5l16 7L4 19m0-14 8 14V5L4 19"/><circle cx="4" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="12" cy="19" r="2"/>',
 '<path d="M3 20h18M6 16v-5m6 5V4m6 12V8" stroke-width="2.6"/>',
 '<path d="M2 19C8 19 7 4 12 4s4 15 10 15M2 19h20M12 5v14" />'
];
function small(t){return make('span',t,'course-small')}
function linkRow(id,url,name,description,number,kind,download){
 const a=link('',url);
 a.className='lesson-link';if(id)a.id=id;
 const box=make('span','','lesson-caption');
 box.append(make('strong',name));
 if(description)box.append(make('span',description));
 if(download)a.download='';
 const end=make('span',kind,'lesson-type');
 end.append(icon(download?'download':kind==='PDF'?'upRight':'arrow'));
 a.append(make('span',number,'lesson-no'),box,end);
 return a;
}
function makeNote(item){
 const d=note(item);
 d.classList.add('study-note');
 return d;
}
function entries(g){
 const result=[];
 for(const lesson of g.items){
  const {url,index}=findLesson(lesson.id);
  const id='note-'+lesson.id;
  result.push({
   key:lesson.id,search:[lesson.label,lesson.title,...(lesson.keywords||[]),lesson.story,lesson.task,lesson.check,lesson.answer,lesson.math].join(' '),
   draw:()=>isNotes?makeNote({id,topic:lesson.label,title:lesson.check,paragraphs:[lesson.story,lesson.answer],related:['See the worked problem',url]}):
    linkRow('topic-'+lesson.id,url,isLab?lesson.title:lesson.label,isLab?lesson.label:lesson.title,pad(index+1),'')
  });
 }
 if(isNotes){
  for(const id of g.notes){
   const n=topic(id);
   result.push({key:id,search:JSON.stringify(n),draw:()=>makeNote(n)});
  }
 }else{
  for(const id of g.extras){
   const m=extra(id);
   if(isLab&&(skipLab.has(id)||m.download||m.url.endsWith('.pdf')))continue;
   const kind=m.download?'R':m.url.endsWith('.pdf')?'PDF':m.url.startsWith('https:')?'Event':'';
   result.push({key:id,search:JSON.stringify(m),draw:()=>{
    const el=linkRow(id==='mouse-maze'?'maze-link':id,m.url,m.title,'','·',kind,m.download);
    const event=news.find(n=>n.slidesId===id);
    if(!event||isLab)return el;
    const docs=eventDocuments(event,m,false);
    if(!docs.childElementCount)return el;
    const row=make('div','','with-references');row.append(el,docs);return row;
   }});
  }
 }
 return result;
}
const sets=subjects.map(s=>({...s,units:s.groups.map(g=>({...g,rows:entries(g)})).filter(g=>g.rows.length)}));
function resolve(key){
 for(const s of sets){
  if(key===s.id)return [s,null];
  for(const g of s.units){
   if(g.id===key||g.extras.includes(key)||g.notes.includes(key)||g.items.some(l=>[l.id,'note-'+l.id,'topic-'+l.id].includes(key)))return [s,g];
  }
 }
 return [sets[0],null];
}
function section(s,g,results,open,searching){
 const d=make('details','','course-unit');
 d.id=g.id;
 d.open=open;
 const summary=make('summary');
 const title=make('span','','unit-title');
 title.append(make('strong',g.title));
 if(view==='teaching')title.append(make('span',g.description));
 const count=make('span',String(results.length),'unit-count');
 count.setAttribute('aria-label',results.length+' entries');
 summary.append(small(pad(s.units.indexOf(g)+1)),title,count,icon('plus'));d.append(summary);
 const body=make('div','','lesson-list');
 if(!searching)d.addEventListener('toggle',()=>{
   if(!d.isConnected)return;
   if(d.open && resolve(hash())[1]!==g)history.replaceState(null,'','#'+g.id);
   if(!d.open && resolve(hash())[1]===g)history.replaceState(null,'','#'+s.id);
 });
 for(const row of results){
  if(g.breaks[row.key]&&!searching)body.append(make('h4',g.breaks[row.key]));
  body.append(row.draw());
 }
 d.append(body);
 return d;
}
function render(){
 const key=Object.hasOwn(aliases,hash())?aliases[hash()]:hash();
 const current=standalone.find(el=>el.dataset.exercise===key);
 for(const el of standalone)el.hidden=el!==current;
 library.hidden=!!current;
 if(current){
  const back=current.querySelector('.catalog-back');
  back.href='#'+(key==='mouse-maze'?'chance':key==='adjust'?'foundations':key==='tokens'?'language':'generalization');
  scrollTo(0,0);return;
 }
 const [subject,focus]=resolve(key);
 const clean=s=>s.toLowerCase().replace(/[-‐‑–—]/g,' ').trim();
 const term=clean(search.value);
 const searching=!!term;
 list.replaceChildren();
 for(const a of tracks.querySelectorAll('a')) {
   if(!searching&&subject.id===a.hash.slice(1))a.setAttribute('aria-current','true');
   else a.removeAttribute('aria-current');
 }
 let total=0;
 for(const s of searching?sets:[subject]){
  const groups=[];
  for(const g of s.units){
   const matches=searching?g.rows.filter(r=>term.split(/\s+/).every(word=>clean(s.name+' '+g.title+' '+r.search).includes(word))):g.rows;
   total+=matches.length;
   if(matches.length)groups.push(section(s,g,matches,searching||g===focus,searching));
  }
  if(!groups.length)continue;
  const head=make('div','','subject-intro'),copy=make('div');
  copy.append(make('h2',s.name));
  if(!searching&&view==='teaching')copy.append(make('p',s.description));
  head.append(copy);
  if(view==='teaching'&&!searching){
    const start=link('Start course',catalog.find(r=>r.subject.id===s.id).url,'arrow');start.className='start-course';head.append(start)
  }
  list.append(head,...groups);
  if(!searching){
   const links=make('nav','','subject-links');
   links.setAttribute('aria-label','More in '+s.name);
   for(const [id,title] of [['teaching','Course outline'],['notes','Study notes'],['lab','Interactive lab']]){
     if(id!==view)links.append(link(title,id+'.html#'+s.id,'arrow'));
   }
   list.append(links);
  }
 }
 status.textContent=searching?total+' matches across all subjects':'';
 if(!total){
  const clear=make('button','Clear search','plain');clear.onclick=()=>{search.value='';render();search.focus()};
  list.append(make('h2','No matches'),clear)
 }
 if(!searching&&focus){
  const node=document.getElementById(key)||document.getElementById(focus.id);
  if(node?.tagName==='DETAILS')node.open=true;
  if(node)requestAnimationFrame(()=>node.scrollIntoView({block:'start'}));
 }
}
sets.forEach((s,i)=>{
 const a=link(s.name,'#'+s.id);
 const mark=make('span','','subject-mark');
 mark.innerHTML=`<svg viewBox="0 0 24 24" stroke="currentColor" fill="var(--bg)" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">${chips[i]}</svg>`;
 a.prepend(mark);
 a.onclick=()=>{if(a.hash===location.hash){search.value='';render()}};
 tracks.append(a);
});
try{
 const id=localStorage.getItem('nm-last-lesson'),recent=findLesson(id);
 if(recent&&view==='teaching'){
  const el=document.getElementById('resume');
  el.hidden=false;el.append(small('Last opened'),link(recent.lesson.label,recent.url,'arrow'));
 }
}catch{}
search.addEventListener('input',render);
window.addEventListener('hashchange',()=>{search.value='';render();if(sets.some(s=>s.id===hash()))scrollTo(0,0)});
render();
