// The finishing order is immutable once published. Only the two render
// copies run after that point. A replay never calls simulate or saveResults.
const reelDelay=5;
// An optional offline entry goes straight to the finish. Run actual inputs
// on a separate grid without consuming a player's seed, settings or records.
function previewFinish(){
 showBoot('正在准备霓虹天港示范局…');
 const r=startRace(getRoute(0,false),cars[16],0,1,null,117),a=r.a;
 const reel=new RaceReel(),input=noInput();
 r.countdown=0;r.demo=true;r.deferPlaces=true;r.touch=G.touch;
 input.gas=input.drift=true;
 function prepare(){
   try{
     if(document.hidden||visual.gpu.g.isContextLost()){requestAnimationFrame(prepare);return}
     const deadline=performance.now()+13;
     for(let step=0;!r.finish;step++){
       if(step%96===0&&performance.now()>=deadline){requestAnimationFrame(prepare);return}
       if(r.clock>360){home();requestAnimationFrame(frameLoop);return}
       const ramp=r.route.jumpAt(a.s+52)&&!a.airtime;
       input.nitro=!r.pressed.nitro&&(inGold(a)||!a.spray&&!a.kick&&!a.pad&&(a.nitro>=.32||ramp&&a.nitro>.175));
       simulate(r,input,fixedStep);
       if(!r.finish){reel.capture(r);r.events.length=0}
     }
     G.race=r;G.reel=reel;
     visual.select(a.car);visual.loadRace(r);resize();
     visual.events(r,audioEngine,opt.calm);
     endRace(r);last=0;requestAnimationFrame(frameLoop)
   }catch(e){panic(e)}
 }
 requestAnimationFrame(prepare)
}
function resultTable(s){
 const rows=s.rows.map((c,i)=>{
   const who='<span>'+c.car.cn+'</span>'+(c.id?'':'<em>你</em>');
   const best=(c.crown?icon('crown'):'')+c.record.toFixed(2);
   return '<tr'+(c.id?'':' class="you"')+'><td>'+(i+1)+'</td><td><div>'+who+'</div></td><td>'+c.road+'</td><td>'+best+'</td><td>−'+c.bonus.toFixed(2)+'</td><td>'+clockText(c.net)+'</td></tr>'
 }).join('');
 return '<table class="scoreTable" aria-label="综合排名"><thead><tr><th>名次</th><th>赛车</th><th>冲线</th><th>最长连漂</th><th>抵时</th><th>综合用时</th></tr></thead><tbody>'+rows+'</tbody></table>'
}
function resultDetails(r){
 const s=r.result,tt=r.mode===1;
 let sum=0;
 const laps=s.laps.map((t,i)=>{
   const before=round(sum*1000);sum+=t;
   const split=(round(sum*1000)-before)/1000;
   return '<div><span>第 '+(i+1)+' 圈</span>'+(t===s.best?'<em>最快圈</em>':'')+'<b>'+clockText(split)+'</b></div>'
 }).join('');
 const metric=(k,v)=>'<div><small>'+k+'</small><b>'+v+'</b></div>';
 const label=tt?'最高时速':'冲线第 '+s.road+' 名';
 const bonus=tt?metric('有效漂移',s.style.toFixed(2)+' s'):metric(s.crown?'含 5 秒奖励':'漂移抵时','−'+s.bonus.toFixed(3)+' s');
 const marks=metric(label,tt?s.peak+' km/h':clockText(s.time))+bonus+metric(s.crown?'全场最长连漂':'最长连漂',s.record.toFixed(2)+' s');
 const pb=records[courseKey(r.route.meta.id,r.route.reverse)+'-'+r.mode]?.time;
 const pbText=r.demo?'示范局不记成绩':s.newBest?'刷新三圈纪录':'三圈最佳 '+clockSmall(pb);
 const stats=pbText+'　·　'+(r.a.saved?'少跑 '+r.a.saved+' m':'飞跃 '+s.flights+' 次')+'　·　'+(tt?'复位 '+s.saves+' 次':'极速 '+s.peak+' km/h');
 return '<div class="detailInfo"><div class="summaryData">'+marks+'</div><div class="lapData">'+laps+'</div><div class="extraData">'+stats+'</div></div>'
}
function showBoard(details=false){
 const r=G.race,s=r.result,tt=r.mode===1,p=G.post;
 p.details=details||tt;
 const title=tt?'计时完成':p.details?'个人成绩':'综合排名';
 const standing=tt?'<strong class="timeTitle">'+(s.newBest?'个人最佳':'三圈完成')+'</strong>':
    '<strong class="placeNum">'+s.rank+'</strong><b> / '+s.rows.length+'</b><em>'+(s.rank===1?'冠军':'第 '+s.rank+' 名')+'</em>';
 const switcher=tt?'':p.details?action('places','总排名','flag'):action('summary','个人成绩','timer');
 const track=courseTitle(r.route.meta.id,r.route.reverse),mode=r.demo?'示范局':modes[r.mode].name;
 const buttons=r.demo?switcher+action('home','进入车库','home',true):
   action('home','车库','home')+switcher+action('restart','再跑一场','restart',true);
 const panel=el('boardPanel');
 panel.innerHTML='<header>'+icon('flag')+'<h2>'+title+'</h2><small>'+track+' · '+mode+'</small></header>'+
   '<div class="podiumTitle"><div>'+standing+'</div><div><small>'+(tt?'三圈用时':'综合用时')+'</small><strong>'+clockText(s.net)+'</strong></div></div>'+
   '<div class="boardData">'+(p.details?resultDetails(r):resultTable(s))+'</div>'+
   '<div class="boardButtons">'+buttons+'</div>';
 panel.classList.toggle('solo',tt);
 el('boardView').hidden=false;el('lineCall').hidden=true;el('filmView').hidden=true;
 syncWatch();fitPodium()
}
function fitPodium(){
 const p=G.post;if(!p)return;
 const f=p.field,vertical=f.boardPortrait=innerHeight>=innerWidth;
 f.touch=G.touch;f.forceFull=opt.quality===1;
 const box=el('boardView').hidden?null:el('boardPanel');
 // Position the car in the remaining glass, including on a folded phone.
 f.boardX=box?clamp((box.offsetLeft+box.offsetWidth)/innerWidth,.30,.65):.46;
 f.boardY=box?clamp(1-box.offsetTop/innerHeight-.065,.29,.63):.46;
 if(p.view){p.view.touch=f.touch;p.view.forceFull=f.forceFull}
}
function syncWatch(){
 const p=G.post,b=el('watchReel'),auto=p.auto>0;
 el('skipAuto').hidden=!auto;
 b.hidden=!p.reel.clips?.length;
 b.classList.toggle('waiting',auto);
 b.querySelector('strong').textContent=p.played?'重看集锦':'精彩集锦';
 b.querySelector('span').hidden=!auto;
 p.lastCount=-1;watchTick(p)
}
function watchTick(p){
 if(p.auto<=0)return;
 const left=ceil(p.auto);
 if(left!==p.lastCount){
   p.lastCount=left;$('#watchReel span').textContent=left+' s'
 }
 $('#watchReel i').style.transform='scaleX('+(p.auto/reelDelay)+')'
}
function endRace(r){
 screen('results');
 const field=finishField(r);
 field.particles=r.particles;field.trails=r.trails;
 field.boardSide=r.a.x>0?-1:1;field.direct=paradeCamera;
 G.post={field,reel:G.reel,auto:0,left:0,ready:false,view:null,played:false,autoSkipped:false,shot:0,phase:0};
 el('lineCall').hidden=false;el('boardView').hidden=el('filmView').hidden=true;
 $('#lineCall b').textContent=r.demo?'示范冲线':'冲线';
 $('#filmView .onAir').textContent=r.demo?'示范集锦':'精彩集锦';
 $('#lineCall span').textContent=clockText(r.finish);
 el('afterRace').classList.toggle('quiet',opt.calm);
 fitPodium()
}
function nextShot(i){
 const p=G.post,clips=p.reel.clips;
 if(i>=clips.length){skipReel();return}
 p.shot=max(0,i);p.phase=0;
 const clip=clips[p.shot];
 p.view=finishField(G.race);
 const v=p.view;v.direct=shotCamera;v.flash=0;v.shake=0;v.camKick=0;
 v.sinceStart=0;v.forceFull=opt.quality===1;v.touch=G.touch;
 readShot(v,clip,0);
 el('shotCount').textContent=String(p.shot+1).padStart(2,'0')+' / '+String(clips.length).padStart(2,'0');
 $('#shotInfo small').textContent=courseTitle(v.route.meta.id,v.route.reverse)+'  /  第 '+clip.lap+' 圈';
 $('#shotInfo strong').textContent=clip.title;
 $('#shotInfo em').textContent=opt.calm?clip.detail.replace('空中三转  ·  ',''):clip.detail;
 el('filmView').dataset.lens=clip.kind===0&&clip.title==='黄金连漂'?'gold':clip.kind;
 for(const [j,b] of p.segments.entries()){
   b.setAttribute('aria-current',String(j===p.shot));
   b.firstChild.style.transform='scaleX('+(j<p.shot?1:0)+')'
 }
 visual.resetTrails();audioEngine.event('cut')
}
function playReel(){
 const p=G.post;
 if(!p?.ready||!p.reel.clips?.length||p.view)return;
 p.auto=0;p.played=true;
 el('boardView').hidden=true;el('filmView').hidden=false;
 el('shotTrack').innerHTML=p.reel.clips.map((s,i)=>'<button aria-label="镜头 '+(i+1)+' · '+s.title+'" data-act="shot" data-id="'+i+'"><i></i></button>').join('');
 p.segments=$$('#shotTrack button');nextShot(0)
}
function skipReel(){
 const p=G.post;
 if(!p)return;
 p.auto=0;p.autoSkipped=true;
 if(p.view){
   p.view=null;
   el('filmView').hidden=true;el('boardView').hidden=false;
   visual.resetTrails();fitPodium()
 }
 if(p.ready)syncWatch()
}
function resultKeys(e){
 const p=G.post,k=e.code;
 if(!p)return;
 if(k==='Tab'){if(p.auto)skipReel();return}
 if(['Enter','Space'].includes(k)&&e.target.closest?.('button'))return;
 if(!['Escape','KeyP','Space','Enter','ArrowLeft','ArrowRight'].includes(k))return;
 e.preventDefault();
 if(k==='Escape'||k==='KeyP'){
   if(p.view||p.auto||!p.ready)skipReel();else home()
 }else if(k==='Space'||k==='Enter'){
   if(p.view)skipReel();else playReel()
 }else if(p.view)nextShot(p.shot+(k==='ArrowLeft'?-1:1))
}
function shotFrame(p,dt){
 p.phase+=dt/shotSeconds;
 if(p.phase>=1){
   const remainder=p.phase-1;
   nextShot(p.shot+1);if(!p.view)return 0;
   p.phase=remainder
 }
 const clip=p.reel.clips[p.shot],v=p.view;
 const before=v.clock,prev=v.a.flow,air=v.a.airtime;
 readShot(v,clip,p.phase);
 if(!opt.calm){
   if(v.a.flow>=6&&prev<6||v.a.flow>=2&&prev<2)emit(v,v.a.flow>=6?'goldFlow':'silverFlow');
   if(air&&!v.a.airtime)emit(v,'land');
   if(clip.kind===3&&before<clip.at&&v.clock>=clip.at)spawnSpray(v,ridePose(v.route,v.a),'confetti',124);
   if(v.events.length)visual.events(v,audioEngine,false)
 }
 p.segments[p.shot].firstChild.style.transform='scaleX('+p.phase+')';
 return max(0,v.clock-before)
}
function finishFrame(dt,t,quality){
 const r=G.race,p=G.post,f=p.field;
 if(!r.result.rows&&finalPlaces(r,performance.now()+1.4)&&!r.demo)saveResults(r);
 p.left+=dt;
 while(p.left>=fixedStep){
   f.sinceStart+=fixedStep;f.clock+=fixedStep;p.left-=fixedStep;
   advanceField(f,null,fixedStep);
   f.boostView=damp(f.boostView,0,4.2,fixedStep);
   f.driftView=damp(f.driftView,0,6,fixedStep);
   f.driftCam=damp(f.driftCam,0,5,fixedStep);
   for(const k of ['shake','camKick','flash'])f[k]=max(0,f[k]-fixedStep);
   if(!p.reel.clips)p.reel.capture(f)
 }
 if(!p.ready&&r.result.rows&&p.reel.clips&&f.sinceStart>=1.08){
   p.ready=true;p.auto=p.autoSkipped?0:reelDelay;
   showBoard();
   if(r.demo&&!p.autoSkipped)playReel()
 }else if(p.auto>0){
   p.auto=max(0,p.auto-dt);
   if(p.auto)watchTick(p);else playReel()
 }
 const stepTime=p.view?shotFrame(p,dt):dt;
 const view=p.view||f;
 visual.race(view,stepTime,p.view?view.clock:t,opt.calm,quality);
 audioEngine.frame(r,true,view)
}
