(() => {
  const percent = x => (x*100).toFixed(1)+"%";
  function bars(target, values) {
    target.replaceChildren();
    for (const [label,p] of values) {
      const item=make("div","","prob-row");
      const track=make("div"), fill=make("span");
      fill.style.width=percent(p);
      track.append(fill);
      item.append(make("span",label),track,make("span",percent(p)));
      target.append(item);
    }
  }
  function adjust() {
    const s=+$("#severity").value/100, treated=.9-.4*s;
    $("#severe").textContent=Math.round(s*100)+"%";
    bars($("#rates"),[["Treated",treated],["Control",.7],["Treated · 50/50",.7],["Control · 50/50",.6]]);
    const gap=+(100*(treated-.7)).toFixed(1);
    $("#effect").textContent="Crude gap "+(gap>0?"+":"")+gap+" pp · Standardized +10 pp";
  }
  $("#severity").oninput=adjust;
  $("#balance").onclick=()=>{$("#severity").value=25;adjust()};
  adjust();

  const signal=x=>Math.sin(2*Math.PI*x)+.48*Math.cos(4*Math.PI*x);
  const n=24, base=x=>Array.from({length:20},(_,j)=>{
    const a=2*Math.PI*x*(1+Math.floor(j/2));
    return j%2?Math.cos(a):Math.sin(a);
  });
  let data;
  function sample(){
    data=Array.from({length:n},(_,i)=>signal(i/n)+1.65*(Math.random()-.5));
    fit();
  }
  function fit(){
    const lambda=+$("#penalty").value;
    $("#lambda").textContent=lambda;
    const mean=data.reduce((a,b)=>a+b)/n;
    const slopes=base(0).map((_,k)=>data.reduce((s,y,i)=>s+y*base(i/n)[k],0)/(n/2+lambda));
    const pred=x=>base(x).reduce((y,b,i)=>y+b*slopes[i],mean);
    const grid=Array.from({length:240},(_,i)=>i/240);
    const mse=(xs,f)=>xs.reduce((sum,x,i)=>sum+(f(x,i)-pred(x))**2,0)/xs.length;
    const train=mse(data.map((_,i)=>i/n),(_,i)=>data[i]);
    $("#errors").textContent="Training MSE "+train.toFixed(3)+" · Signal MSE "+mse(grid,signal).toFixed(3);
    const point=(x,y)=>[34+x*398,119-y*39];
    const path=fn=>"M"+[...grid,1].map(x=>point(x,fn(x)).join(" ")).join(" L");
    $("#fit").innerHTML=[-2,-1,0,1,2].map(y=>'<path d="M34 '+point(0,y)[1]+'h398" stroke="var(--line)"/><text x="5" y="'+(point(0,y)[1]+5)+'">'+y+'</text>').join("")+
      '<text x="32" y="234">0</text><text x="201" y="234">x = 0.5</text><text x="424" y="234">1</text>'+
      '<path fill="none" stroke="var(--muted)" stroke-dasharray="6 5" stroke-width="2" d="'+path(signal)+'"/>'+
      '<path fill="none" stroke="var(--blue)" stroke-width="2.6" d="'+path(pred)+'"/>'+
      data.map((y,i)=>{const [x0,y0]=point(i/n,y);return '<circle cx="'+x0+'" cy="'+y0+'" r="4" fill="var(--ink)"/>'}).join("");
  }
  $("#penalty").oninput=fit;
  $("#noise").onclick=sample;
  sample();

  const names=["positive","small","negative","uncertain","zero"];
  let probs;
  function update(){
    const t=+$("#temperature").value;
    $("#temp").textContent=t.toFixed(2);
    const logits=[2.2,1.6,1.3,.8,.3], max=Math.max(...logits);
    const weights=logits.map(z=>Math.exp((z-max)/t)), total=weights.reduce((a,b)=>a+b);
    probs=weights.map(w=>w/total);
    bars($("#prob"),names.map((word,i)=>[word+" · "+logits[i],probs[i]]));
    $("#completion").textContent="Sample a token from these probabilities.";
  }
  $("#sample").onclick=()=>{
    let r=Math.random(),i=0;
    while(i<probs.length-1 && r>=probs[i]) r-=probs[i++];
    $("#completion").textContent="The estimated treatment effect is "+names[i]+".";
  };
  $("#temperature").oninput=update;update();
})();
