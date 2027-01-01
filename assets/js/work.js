// Three teaching illustrations. The controls never navigate away from a diagram.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const color='currentColor', soft='var(--soft)', muted='var(--muted)';
  const dot=(x,y,r,fill=color,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
  const path=(d,w=1,attrs='')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" ${attrs}/>`;
  const label=(x,y,s,size=12,ink=color)=>`<text x="${x}" y="${y}" font-family="Inter, sans-serif" font-size="${size}" font-weight="560" text-anchor="middle" fill="${ink}">${s}</text>`;
  function player(id,description,stages,speed,build){
    const box=document.getElementById(id);
    const controls=box.nextElementSibling;
    const [toggle,step]=controls.querySelectorAll('button');
    const caption=controls.querySelector('span');
    box.innerHTML=`<svg viewBox="0 0 360 146" fill="none" role="img" aria-label="${description}"></svg>`;
    const paint=build(box.firstElementChild);
    let running=!reduced.matches, elapsed=0, last=0, frame, visible=false;
    function draw(){
      const t=elapsed/speed, index=Math.floor(t)%stages.length;
      const msg=paint(index,t%1,Math.floor(t/stages.length)) || stages[index];
      if(caption.textContent!==msg)caption.textContent=msg;
    }
    function tick(now){
      if(!last)last=now;
      if(now-last>=40){elapsed+=Math.min(now-last,120);last=now;draw()}
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);last=0;
      toggle.title=(running?'Pause ':'Play ')+description;
      toggle.setAttribute('aria-label',toggle.title);
      toggle.setAttribute('aria-pressed',String(running));
      toggle.replaceChildren(icon(running?'pause':'play'));
      if(running&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    toggle.onclick=()=>{running=!running;sync()};
    step.onclick=()=>{running=false;elapsed=(Math.floor(elapsed/speed)+1.5)*speed;draw();sync()};
    new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(box);
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',()=>{running=!reduced.matches;sync()});
    draw();sync();
  }

  // A deterministic miniature feedforward classifier. Recompute activations for each input.
  player('neural','neural signal',['Input → hidden layer','Combine weighted signals','Pass activations forward','Choose a class','Output'],1300,svg=>{
    const sizes=[3,5,6,4,2];
    const layers=sizes.map((count,i)=>Array.from({length:count},(_,j)=>[37+68*i,73+(j-(count-1)/2)*22]));
    const lines=[],nodes=[];
    let markup='';
    const weight=(i,j,k)=>Math.cos((i+1)*2.1+(j+1)*1.9+(k+1)*1.35)*1.65;
    layers.forEach((layer,i)=>layer.forEach(([x,y],k)=>{
      if(i)layers[i-1].forEach(([a,b],j)=>{
        markup+=path(`M${a} ${b}L${x} ${y}`,1,'opacity=".18"');
        lines.push({i,j,k,a,b,x,y});
      });
    }));
    markup+=lines.map(()=>dot(0,0,2.4,color,'class="signal" opacity="0"')).join('');
    layers.forEach((layer,i)=>layer.forEach(([x,y],k)=>{
      markup+=dot(x,y,6.8,soft,'stroke="currentColor" stroke-width="1.3"')+dot(x,y,4,color,'class="unit"');
      nodes.push({i,k});
    }));
    svg.innerHTML=markup+label(328,66,'A')+label(328,88,'B');
    const units=svg.querySelectorAll('.unit'), pulses=svg.querySelectorAll('.signal');
    let round,acts,winner;
    return (phase,t,cycle)=>{
      if(cycle!==round){
        round=cycle;
        acts=[[[1,.2,.05],[.1,.2,1],[.25,1,.35]][cycle%3]];
        for(let i=1;i<sizes.length;i++){
          const prev=acts[i-1];
          acts.push(layers[i].map((_,k)=>1/(1+Math.exp(-prev.reduce((s,v,j)=>s+(v-.5)*weight(i,j,k),0)))));
        }
        winner=acts[4][0]>=acts[4][1]?0:1;
      }
      const p=t*t*(3-2*t);
      lines.forEach(({i,j,k,a,b,x,y},idx)=>{
        const pulse=pulses[idx];
        if(i!==phase+1){if(pulse.getAttribute('opacity')!=='0')pulse.setAttribute('opacity','0');return}
        pulse.setAttribute('cx',a+(x-a)*p);pulse.setAttribute('cy',b+(y-b)*p);
        pulse.setAttribute('opacity',acts[i-1][j]*Math.min(1,Math.sin(t*Math.PI)*3));
        pulse.setAttribute('fill',weight(i,j,k)>0?color:'var(--counter)');
      });
      nodes.forEach(({i,k},index)=>{
        const el=units[index],v=acts[i][k];
        el.setAttribute('opacity',i<=phase ? .25+.75*v : i===phase+1 ? .12+.8*p*v : .12);
        el.setAttribute('r',i===4&&phase===4&&k===winner?8:i<=phase?2.2+3.5*v:2.5);
        el.setAttribute('fill',i===4&&phase===4&&k===winner?'var(--counter)':color);
      });
      if(phase===4)return 'Higher output → class '+(winner?'B':'A');
    }
  });

  const causalSteps=['Distance → pass offer','Distance → absence','Offer → absence','Set offer · cut incoming path'];
  player('causal','causal diagram',causalSteps,1850,svg=>{
    const edges=[[149,40,82,85],[211,40,278,85],[97,106,263,106]];
    const arrow=(j,active,cut)=>{
      const [x,y,a,b]=edges[j], angle=Math.atan2(b-y,a-x)*180/Math.PI;
      return `<g opacity="${cut ? .17 : active ? 1 : .48}">${path(`M${x} ${y}L${a} ${b}`,active?2.8:1.5,cut?'stroke-dasharray="4 5"':'')}<path transform="translate(${a} ${b}) rotate(${angle})" d="M-9 -5L1 0L-9 5" stroke="currentColor" stroke-width="1.8"/></g>`;
    };
    const nodes=[[180,26,'W','Distance'],[65,106,'A','Offer'],[295,106,'Y','Absence']];
    return (i,t)=>{
      const cut=i===3;
      let g=edges.map((e,j)=>arrow(j,j===i||cut&&j===2,cut&&j===0)).join('');
      nodes.forEach(([x,y,v,name],j)=>{
        const on=(i===0&&j!==2)||(i===1&&j!==1)||(i>=2&&j!==0);
        g+=dot(x,y,21,on?'var(--tint)':soft,'stroke="currentColor" stroke-width="'+(on?2:1)+'"');
        g+=label(x,y+5,cut&&j===1?'1':v,16)+label(x,y+37,name,12,muted);
      });
      if(cut)g+=path('M109 56l13 13m0-13-13 13',2.4,'style="color:var(--counter)"');
      const [x,y,a,b]=edges[Math.min(i,2)],p=t*t*(3-2*t);
      g+=dot(x+(a-x)*p,y+(b-y)*p,4.7,color);
      svg.innerHTML=g;
    }
  });

  player('series','illustrative BEAST decomposition',['Monthly readings','Isolate the seasonal cycle','Reveal the trend breaks','Recombine trend + season'],2600,svg=>{
    const n=146, xs=Array.from({length:n},(_,j)=>14+j*332/(n-1));
    const trend=j=>j<52?108-.22*j:j<101?61+.35*(j-52):46-.32*(j-101);
    const season=j=>14*Math.cos(j*Math.PI/6)+4*Math.sin(j*Math.PI/3);
    const noise=j=>6*Math.sin(42.74*j)+4*Math.cos(j*2.19);
    const series=(a,b,c)=>xs.map((x,j)=>(j?'L':'M')+x.toFixed(1)+' '+(77+a*(trend(j)-77)+b*season(j)+c*noise(j)).toFixed(1)).join('');
    const raw=series(1,1,1), base=series(1,0,0);
    const stages=[[1,1,1],[0,1,0],[1,0,0],[1,1,0]];
    return (i,t)=>{
      const p=Math.min(1,t*2),q=p*p*(3-2*p);
      const vals=stages[i].map((v,k)=>v*q+stages[(i+3)%4][k]*(1-q));
      const x=xs[Math.min(n-1,Math.floor(t*n))];
      svg.innerHTML=path(raw,1,'opacity=".28"')+
        path('M14 77H346',1,'opacity=".2"')+
        (i>=2?[52,101].map(j=>path(`M${xs[j]} 14V131`,1.4,'stroke-dasharray="3 4"')).join(''):'')+
        path(series(...vals),i===2?2.9:1.8,'stroke-linejoin="round"')+
        (i===3?path(base,2.6,'style="color:var(--counter)"'):'')+
        path(`M${x} 16V132`,1.4,'opacity=".55"')+
        label(42,14,'Illustration',11,muted);
    }
  });
})();
