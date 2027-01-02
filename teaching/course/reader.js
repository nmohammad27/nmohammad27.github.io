import {findLesson, sequence, pad, reading} from './map.js';

const byId=id=>document.getElementById(id);
const root=document.body.dataset.root;
const first=findLesson(document.body.dataset.start);
const course=sequence(first.subject.id);
const onPage=r=>r.url.split('#')[0]===first.url.split('#')[0];
const url=r=>onPage(r)?'#'+r.lesson.id:root+r.url;
const titles={tmle:'TMLE',dml:'DML'};
const chapters=byId('chapters');
let chapter;

for(const group of first.subject.groups){
  if(!group.items.length)continue;
  const groupEl=document.createElement('optgroup');
  groupEl.label=group.title;
  group.items.forEach((lesson,i)=>{
    groupEl.append(new Option(pad(i+1)+' · '+lesson.label,lesson.id));
  });
  chapters.append(groupEl);
}
chapters.onchange=()=>location.href=url(findLesson(chapters.value));

function show(){
  const id=location.hash.slice(1);
  if(chapter && (id==='top'||id==='main'))return;
  const row=course.find(r=>onPage(r)&&r.lesson.id===id)||first;
  const {lesson,subject,group,index}=row;
  if(chapter===lesson.id)return;
  const changed=chapter!=null;
  chapter=lesson.id;
  const i=course.indexOf(row),next=course[i+1],prev=course[i-1];
  const title=titles[group.id]||group.title;
  document.title=lesson.title+' | '+title+' · Nur Mohammad';
  chapters.value=lesson.id;
  byId('unit-link').textContent=subject.name;
  byId('unit-link').href=root+'teaching.html#'+group.id;
  byId('number').textContent=title+' · '+pad(index+1)+' of '+pad(group.items.length);
  byId('progress').style.width=(100*(index+1)/group.items.length)+'%';
  byId('ask').href=root+'apps/statlab-ai/?model=is3&lesson='+lesson.id;
  byId('memo').href=root+'notes.html#note-'+lesson.id;
  byId('back').textContent=prev?'← '+prev.lesson.label:'← Course outline';
  byId('back').href=prev?url(prev):root+'teaching.html#'+subject.id;
  const finish={causal:'causal',ml:'language',basic:'inference',advanced:'modeling'}[subject.id];
  byId('next').href=next?url(next):root+'teaching.html#'+finish;
  byId('next').textContent=next?'Next · '+next.lesson.label+' →':(subject.id==='causal'?'Review course':'More problems')+' →';
  const sources=byId('sources');
  sources.hidden=!reading[group.id];
  sources.replaceChildren('Further reading');
  for(const [name,href] of reading[group.id]||[]){
    const a=document.createElement('a');a.href=href;a.textContent=name;
    sources.append(' · ',a);
  }
  try{localStorage.setItem('nm-last-lesson',chapter)}catch{}

  byId('question').textContent=lesson.title;
  byId('story').textContent=lesson.story;
  byId('task').textContent=lesson.task;
  byId('check').textContent=lesson.check;
  byId('answer').textContent=lesson.answer;
  byId('reveal').open=false;
  byId('math').replaceChildren();
  for (const line of lesson.math.split('\n')){
    const equation=line.startsWith('$$'), el=document.createElement(equation?'div':'p');
    if(equation && window.katex){
      window.katex.render(line.slice(2,-2),el,{displayMode:true,throwOnError:false,trust:false});
    }else el.textContent=line;
    if(equation){
      const display=el.querySelector('.katex-display');
      if(display)display.tabIndex=0;
    }
    byId('math').append(el);
  }
  const box=byId('inputs');
  box.innerHTML=lesson.controls.map(c=>c.options?
    `<label>${c.label}<select id="ctl-${c.id}">${Object.entries(c.options).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></label>`:
    `<label>${c.label}<output id="out-${c.id}" for="ctl-${c.id}"></output><input type="range" id="ctl-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}"></label>`).join('');
  function refresh(){
    const state={};
    for(const c of lesson.controls){
      const input=byId('ctl-'+c.id);
      state[c.id]=c.options?input.value:+input.value;
      if(!c.options)byId('out-'+c.id).value=input.value+c.unit;
    }
    const view=lesson.render(state);
    for(const key of ['chart','stats','detail'])byId(key).innerHTML=view[key];
    byId('interpret').textContent=view.explanation;
    for(const el of document.querySelectorAll('.numbers')){
      el.tabIndex=0;
      el.setAttribute('role','region');
      el.setAttribute('aria-label','Values for '+lesson.label);
    }
  }
  box.oninput=refresh;
  function reset(){
    for(const c of lesson.controls)byId('ctl-'+c.id).value=c.value;
    refresh();
  }
  byId('reset-lab').onclick=reset;
  reset();
  if(changed){
    byId('question').focus({preventScroll:true});
    scrollTo(0,0);
  }
}
// Preserve a shareable lesson URL when the footer link returns to the top.
document.querySelector('footer a[href="#top"]').onclick=event=>{
  event.preventDefault();
  byId('chapters').focus({preventScroll:true});
  scrollTo(0,0);
};
window.addEventListener('hashchange',show);
show();
