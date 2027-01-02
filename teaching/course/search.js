// Build from the same public records as Teaching, Notes, Lab and Publications.
// No chat text, profile data, uploaded files or network calls enter this index.
const skip = new Set((
  'a an the and or if of at when what how is does do can why which by as has have be was were did would could should for in on from with to my me it its that this these their our your who '+
  'give about through using use show tell please help explain teach describe understand walk learn find open where like want need derive story example examples intuition stepwise mathematical question formula derivation theory problem solution check simple detailed '+
  'site website statlab course notes note lesson lessons interactive topic topics read resource resources practice paper publication slides slide article pdf lab study basic advanced '+
  'কি কী কেন কিভাবে কীভাবে আমাকে বুঝিয়ে বুঝিয়ে বলুন ব্যাখ্যা করুন একটি সহজ উদাহরণ দিয়ে দিয়ে আর ও এর'
).normalize('NFC').split(' '));

function normalize(value){
  return String(value || '').normalize('NFKC').toLowerCase()
    .replace(/['’]/g,'')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
function words(text){
  return normalize(text).split(' ').filter(t=>t.length>1 && /\p{L}/u.test(t) && !skip.has(t))
    .map(t=>/^[a-z]{4,}s$/.test(t)&&!/(ss|is|us|ias)$/.test(t)?t.slice(0,-1):t);
}
const unique=xs=>[...new Set(xs)];
const contains=(sentence,phrase)=>phrase && (' '+sentence+' ').includes(' '+phrase+' ');
const snippet=s=>String(s||'').trim().replace(/\s+/g,' ');
const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(id);

// Links are built solely from published IDs and paths. External resources and
// code downloads open their Teaching entry so visits and downloads stay optional.
function destination(path,root){
  if(typeof path!=='string'||!path||/^[./\\]|[\\:]|(?:^|\/)\.\.(?:\/|$)/.test(path))return null;
  const url=new URL(path,root);
  return url.origin===root.origin && url.href.startsWith(root.href)?url.href:null;
}
function clip(s,n){
  const value=String(s||'').trim();
  if(value.length<=n)return value;
  return value.slice(0,n-1).replace(/\s+\S*$/,'')+'…';
}

function entries(map,data,root){
  const list=[];
  const register=(item,path,fields,body,extra=[])=>{
    if(!item?.title||!validId(item.id)||item.excludeFromSearch===true)return;
    const href=destination(path,root);
    if(!href)return;
    const keywords=Array.isArray(item.keywords)?item.keywords:[];
    const keys=unique([item.title,...extra,...keywords].map(normalize).filter(Boolean));
    const primary=keys.join(' ');
    const ref={id:item.id,title:item.title,href,...fields,context:clip(fields.context,2800)};
    const bodyWords=words(body);
    const heading=new Set(words(primary));
    const terms=new Set([...heading,...bodyWords]);
    const anchors=keys.map(key=>({key,parts:unique(words(key))}));
    list.push({ref,anchors,heading,terms,text:bodyWords.join(' '),browse:normalize([primary,fields.section,fields.subject,fields.kind,item.topic,item.context,body].join(' '))});
  };

  for(const {lesson:l,group,subject,url} of map.catalog){
    const prompt=[
      'Illustrative course example. Use the student’s own inputs for their problem.',
      l.label+' — '+l.title,clip(l.story,550),clip(l.task,230),clip(l.math,1200),
      'Check understanding. '+clip(l.check,190),clip(l.answer,430)
    ].join('\n');
    register(l,url,{
      kind:'Lesson',course:true,lesson:l,name:l.label,desc:l.title,
      subject:subject.name,section:group.title,action:'Open interactive lesson',
      context:prompt
    },[l.story,l.task,l.check,l.answer,l.math].join(' '),[l.label]);
  }
  const notes=new Map([...(data.notes||[]),...map.shortNotes].map(r=>[r.id,r]));
  const resources=new Map([...(data.materials||[]),...map.supplemental].map(r=>[r.id,r]));
  for(const subject of map.subjects)for(const group of subject.groups){
    const section={subject:subject.name,section:group.title};
    for(const id of group.notes){
      const n=notes.get(id);
      if(!n)continue;
      const body=(n.paragraphs||[]).join('\n');
      register(n,'notes.html#'+id,{...section,kind:'Note',name:n.title,desc:snippet(n.paragraphs?.[0]),
        action:'Read the note',context:'Public study note. '+n.title+'\n'+body},body);
    }
    for(const id of group.extras){
      const r=resources.get(id);
      if(!r)continue;
      const indirect=r.download||/^https:\/\//i.test(r.url);
      const path=indirect?'teaching.html#'+id:r.url;
      const detail=snippet(r.description||r.context);
      register(r,path,{...section,kind:'Resource',name:r.title,desc:detail,
        action:indirect?'View teaching entry':/\.pdf$/i.test(path)?'Open PDF':'Open resource',
        context:'Resource description only. Do not claim to have read the linked file. '+r.title+'\n'+detail},
        [r.context,detail].join(' '),[r.id]);
    }
  }
  for(const p of data.publications||[]){
    const citation=[p.kind,p.venue,p.year,p.detail].filter(Boolean).join(' · ');
    const doi=p.links?.find(([name])=>name==='DOI')?.[1]||'';
    const body=snippet(p.summary);
    register(p,'publications.html#'+p.id,{
      kind:'Publication',name:p.title,desc:citation,section:citation,subject:'Research',action:'View publication',
      context:['Public publication record and summary only. Avoid inventing findings or causal claims.',p.title,
        (p.authors||[]).join(', '),citation,doi,body].filter(Boolean).join('\n')
    },[citation,body].join(' '),[doi]);
  }
  return list;
}

// Broad results for a student browsing the library, stronger evidence required
// before a passage can be added to a model request.
export function createIndex(map,data={},base='https://nmohammad27.github.io/'){
  const docs=entries(map,data,new URL(base));
  const count=new Map();
  for(const d of docs)for(const t of d.terms)count.set(t,(count.get(t)||0)+1);
  const weight=t=>Math.log(1+docs.length/(1+(count.get(t)||0)));
  function rank(raw,browsing){
    const q=normalize(raw),tokens=unique(words(q)),query=new Set(tokens);
    const requested=/\b(?:paper|publication|poster|journal)\b/.test(q)?'Publication':
      /\b(?:slides?|pdf|worksheet)\b/.test(q)?'Resource':/\bnotes?\b/.test(q)?'Note':'';
    const ranked=[];
    for(const {ref,anchors,heading,terms,text,browse} of docs){
      const exact=normalize(ref.title);
      const titled=exact===q||exact.length>=12&&contains(q,exact);
      let anchor=0;
      for(const {key,parts} of anchors){
        if(!parts.length)continue;
        const phrase=contains(q,key);
        if(phrase||parts.every(t=>query.has(t))){
          // Whole concept names outrank individual components of longer names.
          if(parts.length===1&&!phrase&&key.includes(' '))continue;
          anchor=Math.max(anchor,parts.length*10+(phrase?2:0));
        }
      }
      const strong=tokens.filter(t=>heading.has(t)),matched=tokens.filter(t=>terms.has(t));
      const distinct=matched.some(t=>count.get(t)<=Math.max(3,docs.length*.1));
      const support=distinct&&matched.length>=tokens.length*.4&&(
        matched.length>=3||matched.length>=2&&(contains(text,matched.join(' '))||
          strong.length>=2&&matched.some(t=>heading.has(t)&&count.get(t)<=3))
      );
      const prefix=browsing&&q&&browse.includes(q);
      if(!browsing&&!titled&&!anchor&&!support)continue;
      if(browsing&&q&&!prefix&&!anchor&&!titled&&
         (!matched.length||matched.length<Math.min(tokens.length,2)||matched.length<tokens.length*.5))continue;
      let score=(titled?500:0)+anchor*4+matched.reduce((sum,t)=>sum+weight(t)*(heading.has(t)?3:1),0);
      if(browsing&&prefix)score+=12;
      if(requested===ref.kind)score+=16;
      if(ref.kind==='Lesson')score+=1;
      if(ref.kind==='Publication'&&/\bposter\b/.test(q)&&/poster/i.test(ref.section))score+=80;
      ranked.push({ref,score,certain:!!(anchor||titled)});
    }
    return ranked.sort((a,b)=>b.score-a.score);
  }
  return {
    all:docs.map(d=>d.ref),
    search(raw){
      return raw.trim()?rank(raw,true).map(r=>r.ref):this.all;
    },
    match(raw){
      const [first,second]=rank(raw,false);
      if(!first||(!first.certain&&second&&first.score-second.score<3))return null;
      return first.ref;
    }
  };
}
