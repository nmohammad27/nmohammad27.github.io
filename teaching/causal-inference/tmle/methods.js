// All probabilities on [0,1]. One treatment-specific mean, binary A and Y.
// N = enrolled, M = offered the intervention, S = events among those offered.
export const expit = x => 1 / (1 + Math.exp(-x));
export const logit = x => Math.log(x / (1-x));
export const sum = xs => xs.reduce((s,x) => s + x, 0);
export const mean = xs => sum(xs) / xs.length;
export const update = (q,g,e) => q.map((v,j) => expit(logit(v)+e/g[j]));
export function target({N,M,S,q,g}) {
  if (!N.length || ![M,S,q,g].every(a=>a.length===N.length) ||
    !N.every((n,i)=>n>=M[i] && M[i]>=S[i] && S[i]>=0 && g[i]>0 && g[i]<=1 && q[i]>0 && q[i]<1)
    || !sum(N) || !sum(M)) throw Error("Need treatment support and valid risks and counts.");
  const average = values => sum(N.map((n,j)=>n*values[j]))/sum(N);
  const score = e => sum(update(q,g,e).map((v,j)=>(S[j]-M[j]*v)/g[j]))/sum(N);
  const plug = average(q);
  const os = plug + score(0);
  let lo=-45, hi=45;
  for(let i=0;i<60;i++){
    const mid=(lo+hi)/2;
    if(score(mid)>0)lo=mid;else hi=mid;
  }
  const eps=sum(S)===0 ? -Infinity : sum(S)===sum(M) ? Infinity : (lo+hi)/2;
  const star=update(q,g,eps);
  return {score,average,plug,os,eps,star,tmle:average(star)};
}
// Population score under equal prevalence. Fractional counts represent probability mass.
export function population(deltaQ,deltaG){
  const p=[.30,.10], trueG=[.05,.55];
  const q=p.map(x=>x+deltaQ), g=[trueG[0]+deltaG,trueG[1]];
  const fit=target({N:[1,1],M:trueG,S:p.map((x,j)=>x*trueG[j]),q,g});
  return {...fit,q,g,bias:fit.tmle-mean(p)};
}
export function slice(u,mode,eps) {
  const v=5/7, p=expit(-3.2+2.2*u-v), q=expit(logit(p)+.15);
  const g=expit(-.8+2*u-.8*v);
  const h=mode==="HalfAll" ? g/2 : mode==="Tilt" ? expit(logit(g)+3*(u-.5)) : g;
  return {p,q,h,star:expit(logit(q)+eps/h)};
}
