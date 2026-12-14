// Re-simulate whole races, then measure the cameras against an envelope
// enclosing all 40 chassis. These are CPU checks, not a display benchmark.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=['math','geometry','paint','cars','routes','race','scene','replay'].map(name=>
 readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8')).join('\n');
function checks(sample){
 const stats={races:0,clips:0,shots:0,projections:0,longestWait:0,seconds:0,byType:{},shortcuts:0};
 const bounds={x:0,y:0,minD:Infinity,delta:0,roll:0,minFill:1,maxFill:0},issues={};
 function peak(key,x,label){
   if(key==='minD'||key==='minFill'?x<bounds[key]:x>bounds[key]){bounds[key]=x;issues[key]=label}
 }
 const aspects=[440/956,382/580,951/669,956/440,844/303];
 function testCamera(r,q,c,id,prev){
   assert(c.vp.every(Number.isFinite));
   for(const v of [c.r,c.u,c.b])assert(abs(len(v)-1)<1e-5);
   const f=q.body,v=sub(f.p,c.p),d=-dot(v,c.b);
   assert(d>0);peak('minD',d,id);
   if(prev){
     peak('delta',dist(c.b,prev.b),id);peak('roll',dist(c.r,prev.r),id)
   }
   let low=1,high=-1;
   for(const x of [-1.59,1.59])for(const z of [-2.5,2.5])for(const y of [0,1.69]){
     const v=sub(pos(f,x,y,z),c.p),depth=-dot(v,c.b);
     assert(depth>.2);
     const sx=dot(v,c.r)*c.k/depth/c.aspect+c.shiftX,sy=dot(v,c.u)*c.k/depth+c.shiftY;
     peak('x',abs(sx),id);peak('y',abs(sy),id);
     low=min(low,sx);high=max(high,sx)
   }
   const fill=(high-low)*.5;
   peak('minFill',fill,id);peak('maxFill',fill,id);
   stats.projections++
 }
 function control(r,style){
   const a=r.a,road=r.route,track=a.path||road,s=mod(a.s,road.length);
   const turn=track.driftAt(a.s),next=turn||track.driftAt(a.s+22),u=noInput();
   u.gas=true;u.item=!!a.item&&!r.pressed.item;
   u.drift=style!==0&&!!(next||track.jumpAt(s,54)||a.fork||a.flow);
   u.nitro=style>0&&!r.pressed.nitro&&(inGold(a)||!a.spray&&a.nitro>=.28&&!a.pad&&!a.kick);
   if(style===2){
     u.nitro=!!(track.flights.find(f=>s<f.s&&f.s-s<65)&&a.nitro>0&&!a.boost&&!r.pressed.nitro);
     if(a.car.family===2&&a.charge>.62&&!a.wingTime)u.drift=false
   }
   let target=next*1.17;
   for(const g of road.forks){
     if(s>=g.start-116&&s<g.start+17)target=3.85*(style?(g.other&&a.lap===2?-g.side:g.side):0);
     if(s>g.end-75&&s<=g.end+14)target=next*.62
   }
   const relay=upcomingRelay(road,a,s,108);
   if(relay)target=relay.side*4.27;
   u.steer=clamp(((target-a.x-a.vx*.22)*3.9+(u.drift?1.48:3.42)*turn)/8,-1,1);
   return u
 }
 function run(id,back,mode,style,car){
   const road=getRoute(id,back),r=startRace(road,cars[car],mode,mode===1?1:2,null,117+id+style);
   const reel=new RaceReel();r.countdown=0;r.deferPlaces=true;
   let rescued=false;
   while(!r.finish&&r.clock<1550){
     if(id===0&&back&&mode===2&&!rescued&&r.clock>30){respawn(r,true);rescued=true}
     simulate(r,control(r,style),fixedStep);
     if(!r.finish)reel.capture(r);
     r.events.length=0;
     if(reel.recent.length>shotSamples||reel.picks.some(p=>p.length>5))assert.fail('reel memory bound')
   }
   assert(r.finish>0&&r.a.done===r.finish&&!r.result.rows);
   const raw=r.clock,end=r.a.s,laps=r.laps.slice(),ghost=r.bestGhost?.data.slice();
   assert.equal(laps.length,3);
   // Blocking and sliced adjudication must produce identical finish clocks,
   // order, bonus and winner even when items or assists are still in play.
   const immediate=finishField(r);immediate.result={...r.result};
   assert(finalPlaces(immediate));const f=finishField(r);
   let slices=0;
   while(!finalPlaces(r,-1)){
     slices++;assert(slices<8000);
     if(slices<120){
       f.clock+=fixedStep;advanceField(f,null,fixedStep);reel.capture(f)
     }
   }
   assert.deepEqual(r.result,immediate.result);
   stats.longestWait=max(stats.longestWait,slices);
   while(f.clock-r.clock<1.4){
     f.clock+=fixedStep;advanceField(f,null,fixedStep);reel.capture(f)
   }
   assert(f.a.s>end+16&&f.a.v>17);
   assert(!f.ghost&&!f.a.out);
   assert.equal(f.a.lap,3);
   assert.equal(f.a.record,r.a.record);assert.equal(f.a.credit,r.a.credit);
   assert.deepEqual(reel.clips.map(c=>c.kind).sort(),[0,1,2,3]);
   assert(!reel.recent&&!reel.picks);
   if(id===0&&mode===0&&!back){
     // If all jump candidates were invalidated by a reset, a fourth
     // angle is still available, without claiming a non-existent stunt.
     const alt=new RaceReel();
     alt.recent=reel.clips.at(-1).frames;
     for(const item of reel.clips)if(item.kind===0||item.kind===2)alt.picks[item.kind].push(item);
     alt.assemble(f);
     assert.deepEqual(alt.clips.map(c=>c.kind).sort(),[0,1,2,3]);
     assert.equal(alt.clips.find(c=>c.kind===1).title,'高位跟拍');
     assert.equal(alt.clips.at(-1).kind,3);
     assert.deepEqual(alt.clips.at(-1).frames,reel.clips.at(-1).frames);
   }
   const board=JSON.stringify(r.result);
   for(let j=0;j<4;j++){
     const clip=reel.clips[j],{frames,at,title,kind}=clip;
     assert.equal(frames.length,shotSamples);
     assert(frames[0].clock<=at&&at<frames.at(-1).clock);
     if(j)assert(frames[0].clock>reel.clips[j-1].frames.at(-1).clock);
     const mid=frames[shotHalf].list[0];
     if(!style)assert(!/连漂|漂移|完美氮气/.test(title));
     if(kind===1)assert(mid.airtime>0);
     if(title.includes('凌空三旋'))assert(mid.spiral);
     if(title==='弯心弧光')assert(mid.wingTime>0);
     if(title==='完美氮气')assert(mid.perfect>0);
     if(title==='贴身超越')assert(frames[shotHalf].list.some(c=>c.id&&c.path===mid.path&&c.s<=mid.s&&mid.s-c.s<9));
     if(title.includes('连漂'))assert(mid.flow>=6&&mid.valid);
     if(kind===3)assert(frames[0].list[0].s<r.total&&frames.at(-1).list[0].s>r.total);
     stats.clips++;stats.byType[title]=(stats.byType[title]||0)+1;
     const view=finishField(r);
     // Read keyframes back, including the correct branch reference and
     // the actual side of the divide on all paired and triple forks.
     for(let k=0;k<frames.length;k++){
       let l=0,h=1;
       for(let a=0;a<44;a++){
         const u=(l+h)*.5;
         if((u+.079*sin(TAU*u))*(frames.length-1)<k)l=u;else h=u
       }
       readShot(view,clip,h);
       for(const c of view.list){
         const b=frames[k].list[c.id];
         assert(abs(c.s-b.s)<.00001&&abs(c.x-b.x)<.00001&&abs(c.yaw-b.yaw)<.00001);
         assert.equal(c.path,b.path);assert.equal(c.fork,b.fork);
         if(c.path)stats.shortcuts++
       }
     }
     const last=aspects.map(()=>null);
     let clock=-1;
     for(let n=0;n<=207;n++){
       const phase=n/207;
       readShot(view,clip,phase);assert(view.clock>clock);clock=view.clock;
       const q=actionPose(road,view.a,false);
       for(let k=0;k<aspects.length;k++){
         const cam=shotCamera(view,q,aspects[k],view.clock,false);
         testCamera(view,q,cam,[id,back,mode,kind,n,k],last[k]);last[k]=cam
       }
       stats.shots++
     }
   }
   assert.equal(r.clock,raw);assert.equal(r.a.s,end);assert.deepEqual(r.laps,laps);
   assert.equal(JSON.stringify(r.result),board);assert.deepEqual(r.bestGhost?.data,ghost);
   stats.races++;stats.seconds+=raw
 }
 for(const id of sample?[0,7]:tracks.map(t=>t.id))for(const back of [false,true]){
   run(id,back,0,1,16);
   run(id,back,1,back?0:2,17);
   run(id,back,2,2,16)
 }
 console.log(JSON.stringify({stats,bounds,issues}));
 assert(bounds.x<.99&&bounds.y<.98&&bounds.minD>3.35,'车身裁切或镜头穿入');
 assert(bounds.delta<.24&&bounds.roll<.24,'同一镜头内视角突变');
 assert(stats.shortcuts>0);
}
new Function('assert','sample',"'use strict';\n"+code+'\n('+checks.toString()+')(sample)')(assert,process.argv.includes('--sample'));
