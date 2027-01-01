(() => {
  const initial=[19,18,17,16,15,14,13,12], ids="ABCDEFGH";
  const counts=initial.map((value,i)=>{
    const label=make("label","Teacher "+ids[i]),input=make("input");
    input.type="number";input.min=0;input.max=20;input.required=true;input.value=value;
    input.oninput=rank;
    label.append(input);$("#records").append(label);return input;
  });
  function evaluate(mask){
    let pmf=[1], names="";
    counts.forEach((input,j)=>{
      if(!(mask & (1<<j))) return;
      const p=input.valueAsNumber/20;
      names+=ids[j];
      pmf.push(0);
      // Descending order preserves the previous probability at k-1.
      for(let k=pmf.length-1;k>=0;k--)pmf[k]=(1-p)*pmf[k]+p*(pmf[k-1]||0);
    });
    const cost=pmf.reduce((s,w,k)=>s+w*(k*10+20*Math.max(5-k,0)),0);
    return {names:names||"None",cost:+cost.toFixed(10),coverage:pmf.slice(5).reduce((a,b)=>a+b,0)};
  }
  function rank(){
    const box=$("#best"),tbody=$("#choices");tbody.replaceChildren();
    if(counts.some(c=>!c.validity.valid)){box.textContent="Enter a whole number from 0 to 20 for every teacher.";return}
    const rows=Array.from({length:256},(_,i)=>evaluate(i)).sort((a,b)=>a.cost-b.cost||b.coverage-a.coverage);
    const best=rows[0], ties=rows.filter(r=>r.cost===best.cost).length;
    const describe=r=>[r.names,"$"+r.cost.toFixed(2),(100*r.coverage).toFixed(3)+"%"];
    const [who,cost,coverage]=describe(best);
    box.textContent="Invite "+who+" · "+cost+" expected cost · "+coverage+" full coverage. "+(ties>1?ties+" lists tie for minimum cost.":"Unique minimum.");
    for(const row of rows){
      const tr=make("tr");
      for(const cell of describe(row)) tr.append(make("td",cell));
      tbody.append(tr);
    }
  }
  $("#equal").onclick=()=>{counts.forEach(c=>c.value=16);rank()};
  $("#reset-records").onclick=()=>{counts.forEach((c,i)=>c.value=initial[i]);rank()};
  rank();
})();
