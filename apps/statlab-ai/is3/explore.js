// Mini-experiments start at the student's values. Sliders never edit the chat.
window.IS3Explore=(body,question,content)=>{
  if(!content.includes('\n\n')||!/(?:orthogonality|derivative|one.step)/i.test(question))return;
  const result=window.IS3Solve?.solve(question);
  if(!result?.experiment||result.text!==content)return;
  const {kind,initial,evaluate,reference}=result.experiment;
  const risk=kind==='risk';
  if(!risk&&(initial<0||initial>2))return;
  const top=risk?1:2;
  const series=risk?['Raw one-step','TMLE']:['Direct change','Correction','Net slope'];
  const tag=(name,text)=>{const e=document.createElement(name);if(text)e.textContent=text;return e};
  const pane=tag('section');pane.className='is3-reference is3-experiment';
  const title=tag('strong',risk?'What if the pilot forecast changes?':'Can you make the slope vanish?');
  const note=tag('p',risk?'Keep the true risk p = '+reference+' fixed. Before you move q, predict which estimator will have lower mean squared error.':'Move the multiplier c. Watch the correction work against the direct change. A slope of zero means cancellation in this direction.');
  const label=tag('label',risk?'Pilot risk q':'Residual multiplier c'),readout=tag('b');
  const slider=tag('input');slider.type='range';slider.min='0';slider.max=String(top);slider.step='any';slider.value=String(initial);
  const reset=tag('button','Reset');reset.type='button';
  const set=tag('button',risk?'Set q = p':'Set c = 1');set.type='button';
  const controls=tag('div');controls.append(set,reset);
  label.append(readout,slider);
  const plot=tag('div');plot.className='is3-values';
  const status=tag('p');status.setAttribute('aria-live','polite');
  const rows=series.map((text,i)=>{
    const row=tag('div'),name=tag('span',text),track=tag('span'),bar=tag('i'),value=tag('b');
    row.append(name,track,value);plot.append(row);track.append(bar);
    return {bar,value};
  });
  const extrema=[...evaluate(0),...evaluate(top),...evaluate(risk?reference:1),0];
  const lo=Math.min(...extrema),width=Math.max(...extrema)-lo||1;
  plot.style.setProperty('--origin',(-lo/width*100)+'%');
  const fmt=x=>Math.abs(x)<1e-13?'0':String(Number(x.toPrecision(5)));
  function draw(x){
    const ys=evaluate(x);
    readout.textContent=fmt(x);
    rows.forEach(({bar,value},i)=>{
      const v=ys[i];
      bar.style.left=(Math.min(0,v)-lo)/width*100+'%';
      bar.style.width=Math.abs(v)/width*100+'%';
      value.textContent=fmt(v);
    });
    const d=risk?ys[1]-ys[0]:ys[2];
    status.textContent=risk?(Math.abs(d)<1e-13?'The two risks tie to numerical precision.':(d>0?'Raw one-step':'TMLE')+' has lower MSE by '+fmt(Math.abs(d))+'.'):
      (Math.abs(d)<1e-13?'The two changes cancel for this direction.':'The slope is '+fmt(d)+'. A small positive perturbation '+(d>0?'raises':'lowers')+' the expected score.');
  }
  function move(v){slider.value=String(v);draw(v)}
  slider.oninput=()=>move(Math.round(+slider.value*1000)/1000);
  slider.onkeydown=e=>{
    const delta={ArrowLeft:-.01,ArrowDown:-.01,ArrowRight:.01,ArrowUp:.01}[e.key];
    if(typeof delta==='number'){
      e.preventDefault();move(Math.min(top,Math.max(0,Math.round((+slider.value+delta)*1000)/1000)));
    }
  };
  reset.onclick=()=>move(initial);set.onclick=()=>move(risk?reference:1);
  pane.append(title,note,label,controls,plot,status);draw(initial);
  // Replace a generic bar chart when the same table now has an experiment.
  const generic=body.querySelector('.story-chart');
  if(generic)generic.remove();
  const link=body.querySelector('.story-link');
  if(link)link.before(pane);else body.append(pane);
};
