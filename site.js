const find = id => document.getElementById(id);
function node(tag, text, cls) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (cls) element.className = cls;
  return element;
}
for (const m of materials) {
  const row = node('article', '', 'row');
  row.id = m.id;
  const copy = node('div');
  copy.append(node('h3',m.title), node('p',m.description));
  const link = node('a',m.action + (m.download ? ' ↓' : ' →'));
  link.href = m.url;
  if (m.download) link.download = '';
  link.setAttribute('aria-label',m.action + ' — ' + m.title);
  row.append(node('span',m.type,'type'),copy,link);
  find('resources').append(row);
}
for (const n of notes) {
  const a = node('details');
  a.id = n.id;
  const s = node('summary');
  s.append(node('span',n.topic,'type'),node('strong',n.title));
  a.append(s);
  const body=node('div','','note');
  for (const p of n.paragraphs) body.append(node('p',p));
  const links = node('div','','links');
  if (n.related) {
    const related = node('a',n.related.label + ' →');
    related.href=n.related.url;
    links.append(related);
  }
  const link=node('a','Link to this note');
  link.href='#'+n.id;
  links.append(link);
  body.append(links); a.append(body); find('articles').append(a);
}
function goToSection() {
  const el = find(location.hash.slice(1));
  if (!el) return;
  if (el.tagName === 'DETAILS') el.open = true;
  el.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',goToSection);
if(location.hash) requestAnimationFrame(goToSection);

const time = find('time');
function redraw(){
  const v = Number(time.value), values = [12,6,10,4,14,8,v];
  const mean = (54+v)/7;
  find('mins').textContent = v + ' min';
  time.setAttribute('aria-valuetext',v+' minutes');
  find('avg').textContent = Number(mean.toFixed(2)) + ' min';
  time.style.setProperty('--fill', ((v-16)/28*100)+'%');
  const y = n => 136-2.58*n;
  let svg='';
  for (const h of [0,10,20,30,40]) {
    svg+='<path d="M26 '+y(h)+'H420" stroke="#ccdad3"/><text x="0" y="'+(y(h)+4)+'" fill="#47645b">'+h+'</text>';
  }
  values.forEach((n,i)=>{
    const x = 41+i*56, color = i===6 ? '#c4532b' : '#277d70';
    svg+='<rect x="'+x+'" y="'+y(n)+'" width="28" height="'+(136-y(n))+'" rx="3" fill="'+color+'"/><text x="'+(x+14)+'" y="155" text-anchor="middle" fill="#103d34" font-weight="bold">'+n+'</text>';
  });
  for(const [n, c, d] of [[mean,'#102c25',''],[10,'#a33717','5 4']]){
    svg+='<path d="M26 '+y(n)+'H420" stroke="#fafffa" stroke-width="4"/><path d="M26 '+y(n)+'H420" stroke="'+c+'" stroke-width="2.1" stroke-dasharray="'+d+'"/>';
  }
  find('chart').innerHTML = svg;
}
time.addEventListener('input',redraw);
redraw();
