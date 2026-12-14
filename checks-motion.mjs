// Reproject all four wheel centres onto an independent sample of the road.
// Includes branches, banked turns, inverted loops and the two ramp shoulders.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=['math','geometry','gl','paint','cars','routes','scenery','race','scene'].map(name=>readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8')).join('\n');
function check(){
 const errors=[[],[]],worst=[0,0],where=['',''];
 let corners=0,landings=0,flights=0,paths=0,inverted=0;
 const surfaces={poses:0,inverted:0,particles:0,launches:0,muted:0,frames:0};
 const shine=new Mesh(),dust=new Mesh(),sounds={event(){}};
 function checkSurface(road,a,q,landing=false){
   const r={route:road,a,particles:[],events:[]};
   if(landing){
     r.events=[{type:'land'}];
     Visuals.prototype.events(r,sounds,true);
     assert.equal(r.particles.length,0);surfaces.muted++;
     r.events=[{type:'land'}];
     Visuals.prototype.events(r,sounds,false);
     r.particles=r.particles.filter(p=>p.style==='surface')
   }else kickSurface(r,q);
   assert.equal(r.particles.length,landing?18:road.meta.id===5?1:4);
   const f=q.ground;
   surfaces.poses++;
   if(f.u[1]<-.5)surfaces.inverted++;
   const cam=camera(pos(f,0,4.25,9.3),f.p,61,1.4,f.u);
   const wheels=new Set();
   for(const p of r.particles){
     const k=q.feet.findIndex(point=>dist(p.base,mad(point,f.u,.057))<.00001);
     assert(k>=0&&(landing||k>=2));
     wheels.add(k);
     assert(dot(p.launch,f.u)>0);
     assert(p.ttl===p.life&&p.life>0&&p.life<.5);
     surfaces.particles++;
     for(const fraction of [.01,.25,.53,.87,.99]){
       p.ttl=(1-fraction)*p.life;
       shine.reset();dust.reset();
       scatterSurface(p,cam,dust,shine);
       assert(dust.v.every(Number.isFinite)&&shine.v.every(Number.isFinite));
       if(fraction===.01)assert(dust.i.length+shine.i.length>0);
       surfaces.frames++
     }
   }
   if(landing)assert.equal(wheels.size,4)
 }
 function checkGlow(road){
   const a=rider(cars[16],0,182,0);
   a.valid=true;a.v=59;a.drift=.87;a.yaw=-.78;
   const view=Object.create(Visuals.prototype),r={a,route:road,clock:13,events:[]};
   const output={},sink={g:{uniform4f(k,...v){
     assert(v.every(Number.isFinite));output[k]=v
   }},uni:{slipLight:'light',slipPose:'pose'}};
   for(const [type,flow] of [['silverFlow',2],['goldFlow',6],['link',6.21]]){
     a.flow=flow;a.yaw*=-1;
     const q=actionPose(road,a,false);
     emit(r,type);view.events(r,sounds,false);
     let last=0;
     for(let i=0;i<18;i++){
       r.clock+=1/60;
       const pulse=view.chainReward(r,q,false);
       assert(pulse&&pulse.radius>last&&pulse.gain>=0);last=pulse.radius;
       GPU.prototype.roadLamps.call(sink,q,a,false,0,pulse);
       assert(output.light[3]>0&&Math.sign(output.pose[1])===-Math.sign(a.yaw));
       assert.equal(output.pose[2],last)
     }
     r.clock+=.2;assert.equal(view.chainReward(r,q,false),null);
     emit(r,type);view.events(r,sounds,false);assert.equal(view.chainReward(r,q,true),null);
     GPU.prototype.roadLamps.call(sink,q,a,true,0,null);
     assert.equal(output.light[3],0);
     GPU.prototype.roadLamps.call(sink,q,a,false,1,null);
     assert.equal(output.light[3],0);
     a.valid=false;GPU.prototype.roadLamps.call(sink,q,a,false,0,null);
     assert.equal(output.light[3],0);a.valid=true
   }
 }
 function sample(road,start,end){
   paths++;
   const c=rider(cars[16],0,0,0);
   c.v=58;
   for(let s=start+.29;s<end;s+=3.719){
     c.s=s;
     const axes=road.at(s);
     if(axes.u[1]<-.5)inverted++;
     const slip=clamp(sin(s*.023)*1.12,-1,1);
     c.car=cars[[3,16,17,7,31][corners%5]];c.drift=abs(slip);c.yaw=slip;
     c.roll=slip*.109;c.pitch=.053*cos(s*.103);c.x=4.79*sin(.034*s);
     const q=actionPose(road,c,false);
     const basis=f=>[...f.p,...f.u,...f.r,...f.b].every(Number.isFinite);
     assert(basis(q.body)&&basis(q.ch));
     if(q.airborne){assert(!q.gear);continue}
     assert.equal(q.gear.length,4);
     if(corners%87===0||axes.u[1]<-.5&&corners%21===0)checkSurface(road,c,q);
     const base=ridePose(road,c);
     corners++;
     let i=0;
     for(let z of carAxles(c.car))for(let d of [-1,1]){
       const hub=q.gear[i++];assert(basis(hub));
       assert(abs(dist(q.feet[i-1],hub.p)-.412)<.00001);
       const centres=[pos(base.body,d*.945,.412,z),hub.p];
       for(let k=0;k<2;k++){
         const v=centres[k];
         // Two closest-point iterations, separate from the rendering solver.
         let t=s;
         for(let n=0;n<2;n++){
           const f=road.surface(t);
           const metres=dist(road.at(t-.25).p,road.at(t+.25).p)*2;
           t-=clamp(dot(sub(v,f.p),f.b)/max(.38,metres),-2.2,2.2)
         }
         const f=road.surface(t);
         const offset=sub(v,f.p),x=abs(dot(offset,f.r));
         const strip=.079*step(.435,.121,abs(x-2.4));
         const err=abs(dot(offset,f.u)-.412-strip);
         errors[k].push(err);
         if(err>worst[k]){worst[k]=err;where[k]=[road.meta.id,road.reverse,!!road.alternate,round(s),x.toFixed(2),err.toFixed(3)].join(' ')}
       }
     }
   }
   for(let j of road.flights){
     if(j.s<start||j.s>end)continue;
     c.x=c.roll=c.yaw=c.pitch=c.drift=0;c.spiral=true;
     const saved=c.car;c.car=cars[16];let phase=0;
     for(let i=1;i<120;i++){
       c.s=j.s+i*j.span/120;
       const q=actionPose(road,c,false);
       assert(q.airborne&&Number.isFinite(q.twist));
       if(i===35){
         const r={a:c,route:road,particles:[]};
         kickSurface(r,q);
         assert(!r.particles.length);surfaces.launches++
       }
       assert(abs(q.twist)>=phase-1e-7);phase=abs(q.twist)
     }
     assert(abs(phase-TAU*tornado.rolls)<1e-6);flights++;
     c.s=j.s+j.span+.15;c.spiral=false;
     c.landing=0;
     const base=actionPose(road,c,false);
     c.landing=.393;
     const compress=actionPose(road,c,false);checkSurface(road,c,compress,true);
     c.landing=.304;
     const rebound=actionPose(road,c,false);
     assert(dot(sub(compress.body.p,base.body.p),base.body.u)<-.027);
     assert(dot(sub(rebound.body.p,base.body.p),base.body.u)>.005);
     for(let k=0;k<4;k++)assert(dist(compress.gear[k].p,rebound.gear[k].p)<1e-5);
     c.car=saved;c.landing=0;landings++
   }
 }
 for(let id=0;id<tracks.length*2;id++){
   const r=getRoute(id%tracks.length,id>=tracks.length);
   checkGlow(r);sample(r,0,r.length);
   for(let g of r.branches)sample(g.path,g.start,g.end)
 }
 const pct=(list,k)=>list[floor(list.length*k)];
 for(let k of [0,1]){
   const data=errors[k].sort((a,b)=>a-b);
   console.log(k?'articulated':'rigid',data.length,'contacts; absolute vertical gap p50/p95/p99/max',
     ...[.5,.95,.99].map(p=>pct(data,p).toFixed(4)),worst[k].toFixed(4),'at',where[k])
 }
 console.log('surface response',surfaces);
 assert(surfaces.launches===flights&&surfaces.muted===landings&&surfaces.inverted>0);
 console.log('routes',paths,'ground poses',corners,'inverted',inverted,'flights',flights,'landings',landings);
 assert(paths===82&&flights>0&&inverted>0);
 assert(pct(errors[1],.95)<pct(errors[0],.95)*.35);
 assert(pct(errors[1],.99)<.064)
}
new Function('assert',"'use strict';\n"+source+'\n('+check.toString()+')()')(assert);
