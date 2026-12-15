// Shared by the official home pages and garage. No third-party scripts.
// Only fixed counter names leave the browser, never a race, score or identifier.
function createPlayStats(){
 const host='https://xzhisan.github.io',base='/volt-4wd/';
 const endpoint='https://volt-4wd-stats.sean-wong0531.chatgpt.site/v1/count';
 const key='volt-4wd.open.1.counts',choice=key+'.enabled';
 const inert={available:false,enabled:()=>false,show(){},choose(){},start(){},finish(){}};
 try{
   if(location.origin!==host||!['','index.html','en/','en/index.html','play/','play/index.html'].some(p=>location.pathname===base+p)||
      window.top!==window||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1'||
      typeof fetch!=='function'||typeof AbortController!=='function')return inert;
   const storage=window.localStorage;
   storage.getItem(choice);
   const channel=new URLSearchParams(location.search).get('from')==='douyin'?'douyin':'other';
   const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
   let visiblePage='',disabled=false,pending=Promise.resolve(),request=null,generation=0;
   const counted=new WeakSet(),launched=new WeakMap();
   function enabled(){
     try{return !disabled&&storage.getItem(choice)==='yes'}catch{return false}
   }
   function cancel(){
     generation++;
     request?.abort()
   }
   function read(){
     try{return JSON.parse(storage.getItem(key))}catch{return null}
   }
   function refresh(){
     for(const control of document.querySelectorAll('[data-stats-switch]')){
       control.classList.toggle('on',enabled());
       control.setAttribute('aria-checked',String(enabled()));
       control.disabled=disabled
     }
     for(const label of document.querySelectorAll('[data-stats-status]')){
       const en=document.documentElement.lang.startsWith('en');
       label.textContent=disabled?(en?'Unavailable':'不可用'):enabled()?(en?'On':'开'):(en?'Off':'关')
     }
   }
   async function send(day,source,action,version){
     if(version!==generation||!enabled())return false;
     const controller=new AbortController();
     request=controller;
     const timer=setTimeout(()=>controller.abort(),4000);
     try{
       const response=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
         cache:'no-store',redirect:'error',keepalive:true,signal:controller.signal,
         headers:{'Content-Type':'text/plain;charset=UTF-8'},body:[day,source,action].join('|')});
       return response.status===204&&version===generation&&enabled()
     }catch{return false}
     finally{clearTimeout(timer);request=null}
   }
   // Keep the order of dependent increments without blocking loading or simulation.
   // Web Locks also serialize tabs. No background retries or persisted event queue.
   function enqueue(work){
     const version=generation;
     const task=()=>version===generation&&enabled()?work(version):undefined;
     pending=pending.then(()=>navigator.locks?.request?navigator.locks.request(key,task):task()).catch(()=>{})
   }
   function remember(state){
     try{storage.setItem(key,JSON.stringify(state));return true}
     catch{disabled=true;cancel();refresh();return false}
   }
   async function visit(day,garage,version){
     let state=read();
     if(state?.day!==day||!['other','douyin'].includes(state.source)||![0,1,2].includes(state.runs)||typeof state.garage!=='boolean'){
       state={day,source:channel,garage,runs:0};
       if(!remember(state))return;
       await send(day,channel,garage?'enter':'visit',version)
     }else if(garage&&!state.garage){
       state.garage=true;
       if(!remember(state))return;
       await send(day,state.source,'garage',version)
     }
     return version===generation&&enabled()?state:null
   }
   function observe(){
     if(!visiblePage||document.hidden||document.prerendering||!enabled())return;
     const day=today();
     enqueue(version=>visit(day,visiblePage==='garage',version))
   }
   function show(page){
     visiblePage=page;
     const chip=document.getElementById('statsControl');
     if(chip)chip.hidden=false;
     refresh();observe()
   }
   function choose(on){
     cancel();
     try{
       if(on)storage.setItem(choice,'yes');
       else{storage.removeItem(choice);storage.removeItem(key)}
     }catch{disabled=true}
     refresh();
     if(on)observe()
   }
   window.addEventListener('storage',e=>{
     if(e.key===choice||e.key===null){cancel();refresh();observe()}
   });
   window.addEventListener('pageshow',()=>{refresh();observe()});
   document.addEventListener('visibilitychange',observe);
   return {available:true,enabled,show,choose,
     start(race){
       if(!race||race.demo||counted.has(race))return;
       counted.add(race);
       if(!visiblePage||!enabled()||document.hidden)return;
       const day=today();
       enqueue(async version=>{
         const state=await visit(day,true,version);
         if(!state)return;
         const action=['first','second','again'][state.runs];
         state.runs=Math.min(2,state.runs+1);
         if(remember(state)&&await send(day,state.source,action,version))launched.set(race,{day,source:state.source,version})
       })
     },
     finish(race){
       if(!race||race.demo||!enabled()||!counted.has(race))return;
       enqueue(version=>{
         const start=launched.get(race);
         launched.delete(race);
         if(start?.version===version)return send(start.day,start.source,'finish',version)
       })
     }
   }
 }catch{return inert}
}
