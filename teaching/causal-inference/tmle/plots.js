// Pure SVG plots, with a shared vertical scale for every series in a comparison.
// Labels come only from the local teaching modules.
export const pct=(v,d=1)=>(100*v).toFixed(d)+'%';
export const pp=(v,d=2)=>(v>=.5*10**(-d-2)?'+':'')+(Math.abs(v)<.5*10**(-d-2)?0:100*v).toFixed(d)+' pp';
export const legend=(keys)=>'<div class="keys">'+keys.map((v,i)=>`<span style="--color:var(--c${i})">${v}</span>`).join('')+'</div>';
export const stat=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
export const table=(head,rows)=>`<div class="numbers"><table><thead><tr>${head.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;
export function bars(title,items,max=1,format=pct){
  return `<h3>${title}</h3><div class="bars">${items.map(([label,value,i])=>`<div><span>${label}</span><div><b style="background:var(--c${i});width:${Math.min(100,value*100/max)}%"></b></div><strong>${format(value)}</strong></div>`).join('')}</div>`;
}
// Equally spaced observations. Dense curves use an explicit grid and sparse tick labels.
export function lines({title,labels,series,tick=x=>x.toFixed(1),focus,range,points=true}){
  const ys=series.flatMap(s=>s[1]), min=Math.min(0,...ys), max=Math.max(0,...ys);
  const [low,high]=range||[min<0?min*1.14:0,max>0?max*1.14:0];
  const x=i=>61+362*i/(labels.length-1), y=v=>18+166*(high-v)/(high-low||1);
  let graph='';
  for(let i=0;i<=4;i++){
    const v=low+i*(high-low)/4;
    graph+=`<path d="M61 ${y(v)}H423" stroke="var(--line)"/><text x="53" y="${y(v)+4}" text-anchor="end">${tick(v)}</text>`;
  }
  if(low<0 && high>0)graph+=`<path d="M61 ${y(0)}H423" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
  if(focus!=null) graph+=`<path d="M${x(focus)} 16V184" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  labels.forEach((s,i)=>{if(s!=='')graph+=`<text x="${x(i)}" y="206" text-anchor="middle">${s}</text>`});
  for(const [k,[name,vs]] of series.entries()){
    const color=`var(--c${k})`;
    graph+=`<path d="${vs.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ')}" stroke="${color}" stroke-width="2.7" stroke-linejoin="round" fill="none" ${k===1?'stroke-dasharray="6 4"':''}/>`;
    vs.forEach((v,i)=>{
      if(points||i===focus) graph+=`<circle cx="${x(i)}" cy="${y(v)}" r="${i===focus?5.5:3.6}" fill="${color}" stroke="var(--soft)" stroke-width="1.4"><title>${name} · ${labels[i]} · ${tick(v)}</title></circle>`;
    });
  }
  return `<h3>${title}</h3>${legend(series.map(s=>s[0]))}<svg class="plot" viewBox="0 0 456 216" role="img" aria-label="${title}">${graph}</svg>`;
}
