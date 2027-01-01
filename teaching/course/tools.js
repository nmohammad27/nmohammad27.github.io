export const slider=(id,label,value,min,max,step=1,unit='')=>({id,label,value,min,max,step,unit});
export const choice=(id,label,value,options)=>({id,label,value,options});
export const sampleSize=choice('n','Students per study','100',{'100':'100','500':'500','2000':'2,000'});
export const truth=.20;
export const array=n=>Array.from({length:n},(_,i)=>i);
export const sizes=[100,500,2000];
export const f2=x=>x.toFixed(2);
export const short=x=>Number(x.toFixed(4)).toString();

export {pct,pp,lines,bars,stat,table,legend} from '../causal-inference/tmle/plots.js';
export {mean,sum,expit,logit,target,update} from '../causal-inference/tmle/methods.js';
export const fixed=(v,k=3)=> (Math.abs(v)<.5*10**-k?0:v).toFixed(k);
export const stats=(...rows)=>rows.map(([label,v])=>`<div><span>${label}</span><strong>${v}</strong></div>`).join('');
export const ticks=(xs,spacing=5)=>xs.map((x,i)=>i%spacing===0?x:'');
// Signed bars use one baseline and one scale, including when all values have the same sign.
export function signed(title,items,format=v=>fixed(v),scale=0) {
 const extent=Math.max(scale,1e-12,...items.map(([,v])=>Math.abs(v)));
 return `<h3>${title}</h3><div class="signed">${items.map(([name,v,c=0])=>{
    const length=50*Math.abs(v)/extent;
    return `<div><span>${name}</span><i><b style="background:var(--c${c});left:${v<0?50-length:50}%;width:${length}%"></b></i><strong>${format(v)}</strong></div>`
 }).join('')}</div>`;
}
export function svg(title,inner,height=202){
 return `<h3>${title}</h3><svg class="lesson-figure" viewBox="0 0 430 ${height}" role="img" aria-label="${title}">${inner}</svg>`;
}
export const text=(x,y,t,c='var(--text)',size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${t}</text>`;
export const path=(points,c='var(--line)',width=2,dash='')=>`<path d="M${points}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
export const dot=(x,y,c=0,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--c${c})"/>`;
