// Story prompts and tightly scoped, data-only visualizations for StatLab replies.
window.StatTeaching = (() => {
  const guide = 'For teaching questions, start with a short concrete story and a decision. Ask for a prediction. Work a tiny numerical example, show it visually, connect each quantity to a symbol, derive the formula with assumptions, and return to the decision with one check. For numerical comparisons use a Markdown table with labels in column one and plain numbers in other columns, units in headers. Mark simulated examples. Never claim TMLE always reduces error. Follow the learner’s language and any explicit format request.';
  const questions = {
    compare:'In Mina’s school, half the students live far away. Offers of bus passes reach 5% of distant and 55% of nearby students. Absence risks with an offer are 30% and 10%, without one 50% and 20%. Why do the crude comparison and the standardized effect differ?',
    weights:'Mina has 100 distant and 100 nearby students. Of 5 distant and 55 nearby pass recipients, 2 and 6 miss the exam. Show how one extra distant absence changes the inverse-weighted risk. What if we floor 5% at 10%?',
    target:'Walk me through TMLE for the risk of absence under universal bus pass offers. Two groups of 50 have 1 and 21 offers, 1 and 0 absences among recipients, initial risks 0.32 and 0.12, and known offer probabilities 0.05 and 0.55. Explain the score and the logistic update.',
    robustness:'Mina’s two equal distance groups have true risks under bus pass offers of 30% and 10%, access of 5% and 55%, and forecasts of 45% and 25%. Explain double robustness using correct access and then incorrect access of 20% and 55%.',
    samples:'For universal bus pass offers the true absence risk is 20%. In 20,000 simulations per n, with both risk forecasts too high by 25 percentage points and correct offer probabilities, TMLE bias in pp was −1.35, −0.35, −0.16 for n = 100, 500, 2000. Explain bias versus RMSE and when a larger sample cannot fix misspecification.',
    overlap:'Only 1% of distant and 59% of nearby students receive an exam reminder. With 100 students split equally in expectation, explain how an empty group affects the efficient influence function, the standard error and interval coverage.',
    curve:'In the bus pass story, why does halving all fitted propensities leave logistic clever-covariate TMLE invariant but change the raw one-step estimate? Explain with a risk curve and a small numerical example.'
  };

  function request(messages,style,native) {
    const last=messages.at(-1);
    const text=last.content;
    // Retain original conversation text in history and in any voluntary review.
    if(native || !['standard','study'].includes(style) || text.trimStart().startsWith('/'))return;
    const intro='[Teaching preference] '+guide+'\n\n[Question]\n';
    const length=messages.reduce((n,m)=>n+m.content.length,0);
    if(text.length+intro.length<=12000 && length+intro.length<=30000 &&
       new TextEncoder().encode(intro+text).length<=11500) last.content=intro+text;
  }
  function tag(name,text){
    const node=document.createElement(name);
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function plot(table) {
    const rows=Array.from(table.rows,r=>Array.from(r.cells,c=>c.textContent.trim()));
    const head=rows.shift();
    if(!head || head.length<2 || head.length>6 || rows.length<2 || rows.length>12 ||
       rows.some(row=>row.length!==head.length || !row[0] || row[0].length>60))return;
    const columns=[];
    for(let i=1;i<head.length;i++){
      const strings=rows.map(row=>row[i].replace(/−/g,'-'));
      if(!strings.every(s=>/^[+-]?(?:\d+\.?\d*|\.\d+)%?$/.test(s) && s.endsWith('%')===strings[0].endsWith('%')))continue;
      const data=strings.map(parseFloat);
      if(!data.every(Number.isFinite) || Math.max(...data.map(Math.abs))>1e12)continue;
      columns.push({label:head[i]||'Column '+(i+1),data,strings});
    }
    if(!columns.length)return;
    const fig=tag('figure'),caption=tag('figcaption','Compare values'), select=tag('select'),panel=tag('div');
    select.setAttribute('aria-label','Chart column');
    fig.className='story-chart';
    for(const c of columns)select.append(tag('option',c.label));
    caption.append(select);fig.append(caption,panel);
    function draw(){
      const {data,strings}=columns[select.selectedIndex];
      const min=Math.min(0,...data), max=Math.max(0,...data), span=max-min||1;
      panel.replaceChildren();
      data.forEach((v,i)=>{
        const row=tag('div'),track=tag('div'),fill=tag('b');
        track.style.setProperty('--zero',(-min/span)*100+'%');
        fill.style.left=(Math.min(v,0)-min)/span*100+'%';
        fill.style.width=Math.abs(v)/span*100+'%';
        if(v<0)fill.className='negative';
        track.append(fill);row.append(tag('span',rows[i][0]),track,tag('strong',strings[i]));panel.append(row);
      });
    }
    select.onchange=draw;draw();table.parentElement.after(fig);
  }
  function enhance(body,question,suggest=true) {
    for(const table of Array.from(body.querySelectorAll('table')).slice(0,2))plot(table);
    // IS-3 gets its links from the shared catalogue instead.
    if(!suggest)return;
    const topic=/orthogonal/i.test(question)?'orthogonality':
      /one.step.*(?:beat|win|mse)|finite.sample risk/i.test(question)?'exact':
      /efficient influence|\bEIF\b/i.test(question)?'eif':
      /influence (?:function|curve)/i.test(question)?'influence':
      /overlap|positivity/i.test(question)?'overlap':
      /sample size|rmse|misspecif/i.test(question)?'samples':/double robust/i.test(question)?'robustness':
      /propensit.*halv|halv.*propensit|risk curve/i.test(question)?'curve':
      /tmle|targeted maximum likelihood|clever covariate/i.test(question)?'target':
      /inverse.weight|ipw/i.test(question)?'weights':/confound|bus pass|causal inference/i.test(question)?'compare':null;
    if(topic){
      const a=tag('a','Try the related experiment in the TMLE lab →');
      a.href='../../teaching/causal-inference/tmle/#'+topic;
      a.target='_blank';a.rel='noopener noreferrer';a.className='story-link';body.append(a);
    }
  }
  return {questions,request,enhance};
})();
