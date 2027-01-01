import {lessons} from './lessons.js';

const byId=id=>document.getElementById(id);
const pad=i=>String(i+1).padStart(2,'0');
const chapters=byId('chapters');
chapters.innerHTML=lessons.map((l,i)=>`<a href="#${l.id}" id="${l.id}"><span>${pad(i)}</span> ${l.label}</a>`).join('');
let chapter;

function show(){
  const i=Math.max(0,lessons.findIndex(l=>l.id===location.hash.slice(1)));
  const lesson=lessons[i], next=lessons[(i+1)%lessons.length];
  const changed=chapter!=null && i!==chapter;
  chapter=i;
  for(const a of chapters.children){
    if(a.id===lesson.id)a.setAttribute('aria-current','step');
    else a.removeAttribute('aria-current');
  }
  document.title=lesson.title+' | TMLE · Nur Mohammad';
  byId('number').textContent=`Problem ${pad(i)} of ${String(lessons.length).padStart(2,"0")}`;
  byId('question').textContent=lesson.title;
  byId('story').textContent=lesson.story;
  byId('task').textContent=lesson.task;
  byId('check').textContent=lesson.check;
  byId('answer').textContent=lesson.answer;
  byId('reveal').open=false;
  byId('ask').href='../../../apps/statlab-ai/?lesson='+lesson.id;
  byId('next').textContent=i===lessons.length-1?'Start again →':'Next · '+next.label+' →';
  byId('next').href='#'+next.id;
  byId('back').hidden=!i;
  if(i)byId('back').href='#'+lessons[i-1].id;
  byId('math').replaceChildren();
  for (const line of lesson.math.split('\n')){
    const equation=line.startsWith('$$'), el=document.createElement(equation?'div':'p');
    if(equation && window.katex){
      window.katex.render(line.slice(2,-2),el,{displayMode:true,throwOnError:false,trust:false});
    }else el.textContent=line;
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
    requestAnimationFrame(()=>chapters.scrollIntoView({block:'start'}));
  }
}
window.addEventListener('hashchange',show);
show();
