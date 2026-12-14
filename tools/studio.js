// Development only. Drive the same routes and draw the same vehicles as the
// game. The frames and card layout come from tools/shots.json. No server,
// third-party image host or network calls are needed.
function studioInput(r,style){
 const a=r.a,road=r.route,path=a.path||road,s=mod(a.s,road.length);
 const dir=path.driftAt(a.s),enter=dir||path.driftAt(a.s+22),u=noInput();
 u.gas=true;u.drift=!!enter||!!path.jumpAt(s,54)||!!a.fork||a.flow>0;
 u.item=a.item>0&&!r.pressed.item;
 if(style.endsWith('p'))u.nitro=!r.pressed.nitro&&(inGold(a)||!a.spray&&a.nitro>=.28&&!a.pad&&!a.kick);
 if(style.endsWith('t')){
   u.nitro=!!path.flights.find(f=>s<f.s&&f.s-s<65)&&a.nitro>0&&a.boost<=0&&!r.pressed.nitro;
   if(a.car.family===2&&a.charge>.62&&!a.wingTime)u.drift=false
 }
 let want=enter*1.17;
 for(const g of road.forks){
   if(s>=g.start-116&&s<g.start+17){
     const side=({L:-1,R:1,M:0})[style[4]];
     want=side!=null?3.85*side:(Number(style[4])&(1<<g.id)?3.78:-.63)*g.side
   }
   if(s>g.end-75&&s<=g.end+14)want=enter*.62
 }
 if(road.relays?.length){
   const relay=upcomingRelay(road,a,s,108);
   if(relay)want=relay.side*4.27
 }
 const e=want-a.x-a.vx*.22;
 u.steer=clamp((e*3.9+(u.drift?1.48:3.42)*dir)/8,-1,1);
 return u
}

function renderShot(job,size=null){
 const {kind,car,course,style,s,lens}=job;
 const [width,height,scale,quality]=size||(kind==='g'?[328,160,3,.836]:kind==='s'?[520,272,2,.815]:[576,328,2,.85]);
 const v=visual,g=v.gpu;
 const random=Math.random;let seed=716;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 try{
   if(G.race){v.leaveRace();G.race=null}
   Object.assign(opt,{quality:1,calm:false,paint:0,car,course,mode:1,level:1,auto:true,sound:false,music:false});
   G.touch=true;G.reverse=false;
   updateGarage(true);
   if(kind==='g'){
     screen('inspect');g.resize(width*scale,height*scale,4);
     Object.assign(v.orbit,{inspectArea:null,room:null,angle:job.angle,alt:job.alt,zoom:job.zoom});
     v.garage(.22)
   }else{
     const r=G.race=startRace(getRoute(course,false),selectedCar(),1,1,null,117);
     r.countdown=0;r.touch=true;r.forceFull=true;
     v.loadRace(r);screen('race');g.resize(width*scale,height*scale,4);
     if(lens)r.direct=(r,q,aspect)=>{
       const {x,y,z,fov,roll=0,sx=0,sy=0,h=.72}=lens;
       const f=q.ch,eye=pos(f,x,y,z);
       return camera(eye,pos(f,0,h,0),fov,aspect,rotate(f.u,f.b,roll),sx,sy,.11,1640)
     };
     let elapsed=0;
     v.race(r,0,0,false,1);
     while(r.a.s<s&&!r.finish){
       const show=s-r.a.s<=68;
       for(let k=0;k<(show?2:4);k++){
         simulate(r,studioInput(r,style),fixedStep);elapsed+=fixedStep;
         if(!show)r.events.length=0;
       }
       if(show){v.events(r,audioEngine,false);v.race(r,1/60,elapsed,false,1)}
       if(elapsed>700)throw Error('Route did not finish')
     }
     v.race(r,0,elapsed,false,1);
     if(kind==='s'&&v.world.show?.id!==+job.key.slice(1))throw Error('Missed '+job.key)
   }
   if(g.g.getError()!==0)throw Error('WebGL draw failed');
   const frame=document.createElement('canvas');
   frame.width=width;frame.height=height;
   const ctx=frame.getContext('2d',{alpha:false});
   ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,width,height);
   const url=frame.toDataURL('image/webp',quality);
   if(!url.startsWith('data:image/webp;base64,'))throw Error('Use a browser with WebP encoding');
   return url
 }finally{Math.random=random}
}
function startStudio(){
 const panel=document.createElement('section');
 panel.style.cssText='position:fixed;inset:0;background:#071326;color:white;z-index:9999;display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;font:17px/1.6 system-ui;';
 panel.innerHTML='<b>VOLT 4WD · Preview studio</b><img style="width:min(90vw,640px);height:45vh;object-fit:contain"><button type="button" style="color:#09101d;background:#ffdd33;padding:12px 20px">Render car and track cards</button><output aria-live="polite"></output>';
 document.body.appendChild(panel);
 const out=panel.querySelector('output'),go=panel.querySelector('button'),still=panel.querySelector('img');
 visual=new Visuals(canvas);
 window.renderShot=renderShot;
 go.onclick=async()=>{
   go.disabled=true;
   try{
     const result={};
     for(const row of shotList){
       out.textContent=Object.keys(result).length+' / '+shotList.length;
       still.src=result[row.key]=renderShot(row);
       await new Promise(f=>requestAnimationFrame(f))
     }
     if(new Set(Object.values(result)).size!==shotList.length)throw Error('Duplicate preview');
     const download=document.createElement('a');
     download.href=URL.createObjectURL(new Blob([JSON.stringify(result)+'\n'],{type:'application/json'}));
     download.download='previews.json';download.textContent='Save previews.json';
     download.style.cssText='color:#8ffbff;text-decoration:underline';
     out.replaceChildren(download);go.hidden=true
   }catch(e){out.textContent=e.message;go.disabled=false;console.error(e)}
 }
}
startStudio();
