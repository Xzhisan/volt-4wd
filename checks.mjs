// Offline checks for the geometry and scoring model. These functions are
// deliberately outside build.mjs. The shipped game only reads real inputs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
const read=name=>readFileSync(new URL('src/'+name,import.meta.url),'utf8');
const lib=['math','paint','routes','race'].map(name=>read(name+'.js')).join('\n');
const timing=read('main.js').split('const pace=new RacePace()')[0];
const checks=()=>{
 assert.equal(cars.length,40);
 assert.equal(new Set(cars.map(car=>car.id)).size,cars.length);
 assert.equal(tracks.length,9);
 assert.equal(fixedStep,1/120);
 for(let i=0;i<cars.length;i++)assert(/^data:image\//.test(previews[i]));
 // Fuel is continuous. Test the same 120 Hz inputs that the race uses,
 // including presses that span several physics steps in a single frame.
 const fresh=(charge=.80)=>{
   const r=startRace(getRoute(0),cars[16],1);
   r.countdown=0;r.a.nitro=charge;r.a.v=42;return r
 };
 const run=(r,n,keys={})=>{
   const u={...noInput(),gas:true,...keys};
   for(let i=0;i<n;i++)simulate(r,u,fixedStep)
 };
 for(const [level,frames] of [[0,0],[.0001,1],[.01,6],[.2,120],[.33,198]]){
   const r=fresh(level);run(r,1,{nitro:true});
   if(frames>1){
     run(r,frames-2);assert(r.a.spray&&r.a.boost>0&&r.a.nitro>0);
     run(r,1)
   }
   assert(!r.a.spray&&!r.a.boost);
   if(level>0)assert.equal(r.a.nitro,0);
   assert.equal(r.events.filter(e=>e.type==='nitro').length,level?1:0)
 }
 for(const [tick,ok] of [[74,false],[75,true],[121,true],[122,false]]){
   const r=fresh();run(r,1,{nitro:true});run(r,tick-1);
   assert.equal(inGold(r.a),ok);run(r,1,{nitro:true});
   assert.equal(!!r.a.perfect,ok);assert.equal(!!r.a.spray,ok);
   if(ok){
      const remaining=r.a.nitro;run(r,60);assert(abs(remaining-r.a.nitro-.05)<1e-6);
      run(r,1,{nitro:true});assert(!r.a.perfect&&!r.a.spray);
      assert.equal(r.perfectCount,1)
   }
 }
 {
   const r=fresh(.2);run(r,1,{nitro:true});run(r,56);assert(inGold(r.a));
   addFuel(r.a,.25);assert(inGold(r.a));
   run(r,4,{nitro:true,nitroTap:true});assert.equal(r.perfectCount,1);
   assert(r.a.perfect>1.16);run(r,1);run(r,1,{nitro:true});assert(!r.a.spray&&!r.a.perfect);
   const coast=r.a.v;run(r,6,{gas:false});assert(r.a.v<coast&&r.a.v>coast-1);
   run(r,40,{nitro:true});assert(r.a.spray);run(r,1);assert(!r.a.spray);
   run(r,1,{nitro:true});respawn(r,true);assert(!r.a.perfect&&!r.a.boost&&!r.a.spray)
 }
 {
   const normal=fresh(),perfect=fresh();
   for(const r of [normal,perfect]){
     run(r,1,{nitro:true});run(r,79);run(r,1,{nitro:r===perfect});run(r,75)
   }
   const extra=(perfect.a.v-normal.a.v)*3.6;
   assert(extra>27&&extra<29&&perfect.a.nitro>normal.a.nitro);
   run(perfect,69);assert(perfect.a.perfect<.00001&&perfect.a.spray&&!inGold(perfect.a));
   console.log('Continuous nitro, coasting, holds, timing, refill and perfect boost passed. Extra km/h',extra.toFixed(2))
 }
 const drive=(r,choose)=>{
   const a=r.a,route=r.route,track=a.path||route,s=mod(a.s,route.length);
   const inside=track.driftAt(a.s),upcoming=inside||track.driftAt(a.s+22);
   const u=noInput();u.gas=true;
   u.drift=!!(upcoming||track.jumpAt(a.s,54)||a.fork||a.flow);
   let line=upcoming*1.17;
   for(const gate of route.forks){
     if(s>=gate.start-116&&s<gate.start+17)line=Array.isArray(choose)?choose[gate.id]*3.85:((choose>>gate.id)&1?3.78:-.63)*gate.side;
     if(s>gate.end-75&&s<=gate.end+14)line=upcoming*.62
   }
   const relay=upcomingRelay(route,a,s,108);
   if(relay)line=relay.side*4.27;
   u.steer=clamp(((line-a.x-a.vx*.22)*3.9+inside*1.48)/8,-1,1);
   return u
 };
 let shows=new Set();
 for(let meta of tracks)for(const back of [false,true]){
   const route=getRoute(meta.id,back),times=[];
   const long=!!meta.legs;
   const count=long?meta.legs.length:2;
   assert.equal(route.reverse,back);
   assert.equal(route.branches.length,count*(long?2:1));
   assert(previews['t'+meta.id].startsWith('data:image/webp;base64,'));
   assert.equal(route.forks.length,count);
   assert.equal(route.relays.length,route.loops.length*3);
   for(const g of route.branches){
     assert(g.length>900&&g.saved>=95);
     assert(previews['s'+g.scene].startsWith('data:image/webp;base64,'));
     assert(g.reveal>60&&g.reveal<g.length-281);
     assert.equal(g.triple,long);
     if(!back)shows.add(g.scene);
     const entry=route.forks.find(f=>f.id===g.id);
     assert(branchAt(entry,g.side*2.1)===g);
     assert(branchAt(entry,g.side*2.09)===null);
     for(let lap=1;lap<=3;lap++){
       assert(roadBit(g,lap)>0);
       assert(recordedBranch(entry,{lap,routeLog:roadBit(g,lap)})===g)
     }
     assert(g.path.drifts.filter(d=>d.start>g.start&&d.start<g.end).length>=3);
     assert(g.path.flights.filter(j=>j.s>g.start&&j.s<g.end).length===route.flights.filter(j=>j.s>g.start&&j.s<g.end).length);
     assert(!g.path.jumpAt(g.altGate,55)&&!route.jumpAt(g.mainGate,55));
     assert(g.d.every((d,i)=>!i||d>g.d[i-1]));
     for(const s of [g.start,g.end]){
       const a=route.at(s),b=g.path.at(s);
       assert(dist(a.p,b.p)<.001&&dot(a.u,b.u)>.999&&dot(a.b,b.b)>.999)
     }
   }
   for(let k=0;k<4;k++){
     const choices=long?meta.legs.map((_,j)=>[0,-1,1,j%2?1:-1][k]):k;
     const r=startRace(route,cars[16],1,1,null,119);
     while(!r.finish&&r.clock<(long?780:410)){
       simulate(r,drive(r,choices),fixedStep);r.events.length=0
     }
     const want=route.forks.reduce((s,g)=>s+(long?branchAt(g,4*choices[g.id])?.saved||0:(choices>>g.id)&1?g.saved:0),0);
     assert(r.finish>0);assert.equal(r.laps.length,3);assert(r.laps.every(t=>long?t>120&&t<250:t>60&&t<120));
     assert.equal(r.a.saved,3*want);
     assert.equal(r.a.flights,3*route.flights.length);
     assert.equal(r.a.gateHits,3*count);assert.equal(r.a.loopHits,route.relays.length*3);
     assert.equal(r.a.saves,0);assert.equal(r.a.credit,0);
     assert(r.bestGhost.data.every(Number.isFinite));assert.equal(r.bestGhost.data.length%3,0);
     assert(Math.abs(r.laps.reduce((a,b)=>a+b,0)-r.finish)<.001);
     times.push(r.finish)
   }
   assert(times[3]<times[0]&&times[1]<times[0]&&times[2]<times[0]);
   console.log(meta.name,back?'reverse':'forward',long?'main / left / right / mixed':'main / one / other / both','seconds per lap',times.map(t=>(t/3).toFixed(2)).join(' / '));
 }
 assert.equal(shows.size,32);
 for(let mode of [0,2]){
    const r=startRace(getRoute(5),cars[17],mode,1,null,179);
    while(!r.finish&&r.clock<410){
       const u=drive(r,3);u.item=!!r.a.item&&!r.pressed.item;
       simulate(r,u,fixedStep);r.events.length=0
    }
    assert(r.result&&r.result.rows.length===6);
    let previous=0,crowns=0;
    for(let v of r.result.rows){
      assert(v.net>=previous&&v.credit<=.20001*v.style);
      assert(Math.abs(v.raw-v.net-v.bonus)<.0001);
      assert(v.record<=v.style+.01);
      if(v.crown){crowns++;assert(v.record>=3)}
      previous=v.net
    }
    assert(crowns<=1&&r.a.style>0);
 }
 // Synthetic timestamps test cadence changes. They cannot measure a screen.
 for(const hz of [60,90,120]){
    const timing=new RacePace();let steps=0,left=fixedStep*.5;
    for(let i=0;i<hz*15;i++){
      const dt=(round((i+1)*1000/hz)-round(i*1000/hz))/1000;
      timing.observe(dt);timing.raceFrame(dt,1,true);
      for(left+=dt;left>=fixedStep;left-=fixedStep)steps++
    }
    assert.equal(timing.target,hz);assert.equal(steps,1800)
 }
 // Scheduling jitter is not the same as lost throughput. The controller
 // should keep a sharp picture through a long/short pair, respond when
 // frames really go missing, and recover as soon as there is headroom.
 for(const hz of [60,90,120]){
   const timer=new RacePace();timer.target=hz;
   let q=1;
   const stream=(seconds,gap,auto=true)=>{
     for(let i=0;i<hz*seconds;i++){
       const dt=gap(i)/hz;timer.observe(dt);
       q=timer.raceFrame(dt,q,auto);
       assert(q>=.662&&q<=1)
     }
   };
   stream(16,i=>[1,1.47,.53,1,1,1][i%6]);
   assert.equal(q,1);assert.equal(timer.target,hz);
   // A moderately late window surrounded by normal ones should not
   // repeatedly resize the canvas. Each block totals exactly two seconds.
   for(let i=0;i<12;i++){
     for(let j=0;j<hz*2-4;j++){
       const dt=(j<4?2:1)/hz;timer.observe(dt);
       q=timer.raceFrame(dt,q,true)
     }
     assert.equal(q,1)
   }
   stream(3,i=>i%8===5?2:1);
   assert(q<.94);
   stream(65,()=>1);assert.equal(q,1);
   stream(4,()=>1.5,false);assert.equal(q,1);
   timer.target=hz;timer.resetWindow();
   stream(1,i=>i%4===0?2:1);assert(q<=.93)
 }
 {
   const timing=new RacePace();timing.target=120;let q=1;
   for(let i=0;i<300;i++)q=timing.raceFrame(1/60,q,true);
   assert.equal(timing.target,60);assert.equal(q,1)
 }
 console.log('All route, race, drift, ghost and clock checks passed.')
};
new Script(lib+'\n'+timing+'\n('+checks.toString()+')()').runInNewContext({assert,console,previews:JSON.parse(read('previews.json'))});
