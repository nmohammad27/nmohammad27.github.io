// Orthographic projection of an isotropic bivariate normal mixture.
(() => {
  const canvas = document.querySelector("#density"), ctx = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const spin = $("#rotate"), info = $("#explain"), spread = $("#spread");
  let means = [[-1.25, .3, .49, .71], [1.25, -.65, .34, .72], [1.65, 1.55, .17, .64]];
  let angle = -.32, playing = !motion.matches, visible = true, frame = 0, last = 0, drag;
  let points = [], peak = 0;
  const n = 84;
  function sample() {
    peak = 0;
    const scale = +spread.value / 100;
    points = Array.from({length:n+1}, (_,j) => Array.from({length:n+1}, (_,i) => {
      const x = 7*(i/n-.5), y = 7*(j/n-.5);
      let z = 0;
      for(const [cx,cy,w,s] of means) {
        const v = (s*scale)**2;
        z += w * Math.exp(-((x-cx)**2+(y-cy)**2)/(2*v)) / (2*Math.PI*v);
      }
      peak = Math.max(peak,z);
      return {x,y,z};
    }));
  }
  function draw(){
    const light = document.documentElement.dataset.theme === "light";
    const dusk = document.documentElement.dataset.palette === "dusk";
    const c=Math.cos(angle),s=Math.sin(angle), width=canvas.width;
    ctx.setTransform(width/600,0,0,width/600,0,0);
    ctx.clearRect(0,0,600,420);
    function project(x,y,z) {
      return [300+54*(x*c-y*s),284+21*(x*s+y*c)-202*z];
    }
    const line=(p,q)=>{ctx.moveTo(...p);ctx.lineTo(...q)};
    ctx.beginPath();
    for(let i=-3;i<=3;i++){
      line(project(-3.65,i,0),project(3.65,i,0));
      line(project(i,-3.65,0),project(i,3.65,0));
    }
    ctx.lineWidth=.65;
    ctx.strokeStyle=light?"#33607a44":"#92d2ff39";ctx.stroke();
    // Scan along the more distant axis so the near ridges occlude the far ones.
    const swap=Math.abs(s)>Math.abs(c);
    const ordered=(i,j)=>{
      let u=(swap?c:s)<0?n-i:i,v=(swap?s:c)<0?n-j:j;
      return swap?points[u][v]:points[v][u];
    };
    const base=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    for(let j=0;j<=n;j++){
      const row=[];
      for(let i=0;i<=n;i++){
        const p=ordered(i,j);
        p.xy=project(p.x,p.y,p.z/peak);
        row.push(p);
      }
      if(j){
        ctx.beginPath();
        for(const p of row)ctx.lineTo(...p.xy);
        for(let i=n;i>=0;i--)ctx.lineTo(...ordered(i,j-1).xy);
        ctx.closePath();ctx.fillStyle=base;ctx.fill();
      }
      const g=ctx.createLinearGradient(60,0,530,0);
      const colors=dusk?["#ffb298","#ea84fc","#9974fc"]:light?["#00877f","#008da2","#5254da"]:["#48ffbc","#35dce9","#8172ff"];
      colors.forEach((col,i)=>g.addColorStop(i*.5,col));
      ctx.strokeStyle=ctx.fillStyle=g;
      if(j){
        ctx.beginPath();
        row.forEach((p,i)=>line(ordered(i,j-1).xy,p.xy));
        ctx.lineWidth=.56;ctx.globalAlpha=.54;ctx.stroke();
      }
      ctx.globalAlpha=.86;
      ctx.beginPath();
      for(const p of row)ctx.lineTo(...p.xy);
      ctx.lineWidth=j%4===0?1.12:.65;ctx.stroke();
      ctx.globalAlpha=1;
      if(j%3===0)row.forEach((p,i)=>{
        if(i%3===0){
          ctx.beginPath();ctx.arc(...p.xy,.8+p.z/peak*.65,0,Math.PI*2);ctx.fill();
        }
      });
    }
    // Label each dimension at the exposed edges of the rotating base.
    ctx.font="italic 15px Georgia";ctx.textAlign="center";
    ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--muted");
    ctx.fillText("x₁",...project(0,c>0?4.12:-4.12,0));
    ctx.fillText("x₂",...project(s>0?4.12:-4.12,0,0));
  }
  function loop(t){
    if(t-last>48){angle+=Math.min(t-last,80)*.000115;last=t;draw()}
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    spin.replaceChildren(icon(playing?"pause":"play"));
    spin.title=playing?"Pause rotation":"Start rotation";
    spin.setAttribute("aria-label",spin.title);
    spin.setAttribute("aria-pressed",String(playing));
    if(playing && visible && !document.hidden)frame=requestAnimationFrame(loop);
  }
  const turn=step=>{playing=false;sync();angle+=step;draw()};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;turn(0)};
  canvas.onpointermove=e=>{if(drag!=null){angle+=(e.clientX-drag)*.009;drag=e.clientX;draw()}};
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();turn(e.key==="ArrowLeft"?-.15:.15)}};
  spin.onclick=()=>{playing=!playing;sync()};
  $("#shuffle").onclick=()=>{
    means=means.map(([x,y,w,s])=>[Math.random()*3.5-1.75,Math.random()*3.5-1.75,w,s]);
    sample();draw();
  };
  info.onclick=()=>{
    const box=$("#fig-info");box.hidden=!box.hidden;
    info.setAttribute("aria-expanded",String(!box.hidden));
  };
  spread.oninput=()=>{sample();draw()};
  sample();
  new ResizeObserver(()=>{
    canvas.width=Math.floor(Math.max(1,canvas.clientWidth)*Math.min(devicePixelRatio,2));
    canvas.height=Math.ceil(canvas.width*.7);draw();
  }).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["data-palette","data-theme"]});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener("visibilitychange",sync);
  motion.onchange=()=>{playing=!motion.matches;sync()};
  draw();sync();

  // Illustrations, not measured data.
  const graphic=(id,markup)=>{
    $(id).innerHTML='<svg aria-hidden="true" viewBox="0 0 360 130" fill="none" stroke="currentColor" stroke-width="1">'+markup+'</svg>';
  };
  let edges="",nodes="";
  const layers=[3,5,7,5,3].map((count,i)=>Array.from({length:count},(_,j)=>[60+i*60,65+(j-(count-1)/2)*17]));
  layers.forEach((layer,i)=>layer.forEach(([x,y],k)=>{
    nodes+='<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="var(--soft)"/><circle cx="'+x+'" cy="'+y+'" r="1" fill="currentColor"/>';
    if(i)layers[i-1].forEach(([a,b],j)=>edges+='<path opacity="'+((j+k)%4===0 ? .67 : .22)+'" d="M'+a+' '+b+'L'+x+' '+y+'"/>');
  }));
  graphic("#neural",edges+nodes);
  graphic("#causal",'<path stroke-width="1.6" d="M158 39 101 79m8-16-9 17 20-4m82-37 57 40m-8-16 9 17-20-4M105 95h149m-12-7 13 7-13 7"/>'+
    [[80,95,"A"],[180,29,"W"],[280,95,"Y"]].map(([x,y,v])=>'<circle r="21" cx="'+x+'" cy="'+y+'" fill="var(--soft)"/><circle r="26" cx="'+x+'" cy="'+y+'" stroke-dasharray="2 4" opacity=".6"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="20" fill="currentColor" stroke="none">'+v+'</text>').join(""));
  let trace="",trend="";
  for(let i=0;i<158;i++){
    const x=20+i*2, y=(i<60?97-i*.12:i<110?59+(i-60)*.28:41-(i-110)*.17);
    trace+=(i?"L":"M")+x+" "+(y+13*Math.sin(i*.45)+9*Math.cos(i*2.3)+6*Math.sin(i*4.9));
    trend+=(i?"L":"M")+x+" "+y;
  }
  graphic("#series",'<path d="M140 12v108M240 12v108" stroke-dasharray="4 4" opacity=".7"/><path d="'+trace+'" opacity=".75"/><path d="'+trend+'" stroke-width="2.6"/>');
})();
