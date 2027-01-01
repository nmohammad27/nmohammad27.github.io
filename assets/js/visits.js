// This script runs only on the published site. No cookies or visitor/session IDs.
// The page label is static HTML, never derived from a URL or a chat.
(() => {
  const page=document.currentScript?.dataset.label;
  if(!page || location.origin!=='https://nmohammad27.github.io' || navigator.doNotTrack==='1' ||
     navigator.globalPrivacyControl || navigator.webdriver || /bot|crawler|spider/i.test(navigator.userAgent))return;
  const server='https://statlab-ai-api.nmohammad.workers.dev';
  const options={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
  async function record(){
    try{
      if(localStorage.getItem('nm-no-count')==='yes')return;
      // Detect support during a staggered Worker rollout. Only cache a capability flag.
      if(sessionStorage.getItem('nm-counting-v1')!=='enabled'){
        const status=await fetch(server+'/health',options);
        if(!status.ok || !(await status.json()).pageCounts)return;
        sessionStorage.setItem('nm-counting-v1','enabled');
      }
      const width=innerWidth<640?'Small':innerWidth<1024?'Medium':'Large';
      await fetch(server+'/api/view',{...options,method:'POST',keepalive:true,body:page+'|'+width});
    }catch{ /* Network or storage unavailable. Never delay the page. */ }
  }
  if(document.visibilityState==='visible')record();
  else document.addEventListener('visibilitychange',function ready(){
    if(document.visibilityState==='visible'){
      document.removeEventListener('visibilitychange',ready);record();
    }
  });
})();
