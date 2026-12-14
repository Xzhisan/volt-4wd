// Exercise reactive scenery independently of WebGL, including the complete
// GPU kit transforms and every animated wing, in both directions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8');
const source=['math','geometry','decor','paint','cars','routes','scenery','islands','byways','shows','world','race','scene'].map(read).join('\n');
function verify(ids){
 const report={sites:0,overflight:0,salutes:0,launchPoints:0,peakGateTriangles:0,frames:0,vertices:0,misses:0,minFlight:100,maxRadius:0};
 const solid=new Mesh(),alpha=new Mesh(),glow=new Mesh();
 const reset=()=>{solid.reset();alpha.reset();glow.reset()};
 let last;
 const gpu={buffer(m){
   last=m;
   const p=lerp(m.min,m.max,.5);
   return {p,radius:dist(m.min,p),free(){}}
 },draw(buffer,m){
   const f=frame(m.slice(12,15),m.slice(0,3),m.slice(4,7),m.slice(8,11));
   solid.paste(last,f)
 }};
 for(const key of ids){
   const route=getRoute(key%9,key>=9),L=route.length,world=new World(gpu,route);
   const a=rider(cars[16],0,0,0);
   const r=world.field={a,route,sinceStart:15,clock:0,countdown:0,driftView:0,driftCam:0,boostView:0,shake:0,camKick:0,touch:true};
   const cameraAt=(s,speed)=>{
     reset();a.s=s;a.v=speed;r.clock=s/speed;
     const f=ridePose(route,a);return chaseCamera(r,f,1.42,r.clock,false)
   };
   assert(world.encounters.length>=3);
   report.salutes+=world.salutes.length;
   let live=0;
   for(const site of world.encounters){
     assert(!route.junction(site.s,92)&&!route.jumpAt(site.s,36)&&!route.nearLoop(site.s,75));
     report.sites++;
     if(site.air)report.overflight++;
     let visibleSamples=0;
     for(const speed of [36,76]){
       a.flow=speed>50?6.2:0;
       for(let d=165;d>=-8;d-=5){
         const cam=cameraAt(site.s-d,speed);
         localEncounter(world,cam,solid,alpha,glow,speed>50?.82:.51);
         report.frames++;
         if(solid.count+alpha.count+glow.count)visibleSamples++;
         for(const b of [solid,alpha,glow]){
           for(let j=0;j<b.v.length;j+=13){
             const x=b.v[j],y=b.v[j+1],z=b.v[j+2];
             if(!Number.isFinite(x+y+z))assert.fail('invalid animation');
             if(b!==solid)continue;
             report.vertices++;
             const q=sub([x,y,z],site.p);
             if(site.air){
               const f=route.surface(site.s);
               const h=dot(sub([x,y,z],f.p),f.u);
               report.minFlight=min(report.minFlight,h);
               if(h<5.5)assert.fail('low crossing '+key+' / '+site.s+' / '+h);
             }else{
               const radius=hypot(q[0],q[2]);
               report.maxRadius=max(report.maxRadius,radius);
               if(radius>12.5||q[1]>16||q[1]<-11)assert.fail('sweep '+key+' / '+site.s+' / '+radius+' / '+q[1]);
             }
           }
         }
       }
     }
     if(!visibleSamples)report.misses++;
     else live++;
     const cam=cameraAt(site.s-54,60);
     world.calm=true;
     localEncounter(world,cam,solid,alpha,glow,1);
     assert.equal(solid.count+alpha.count+glow.count,0);
     world.calm=false;
     a.path=route.branches[0]?.path||route;
     localEncounter(world,cam,solid,alpha,glow,1);
     assert.equal(solid.count+alpha.count+glow.count,0);a.path=null;
   }
   assert(live>=3);
   // Two overlapping quads per lens. The green release follows the five
   // red lamps, then fades once the car has gone under the bridge.
   const launch=cameraAt(-21,36);
   const face=route.at(0);
   const grid=startRace(route,cars[16],0);
   const pose=actionPose(route,grid.a,false);
   for(const [w,h,touch] of [[951,669,true],[466,678,true],[956,440,true],[430,932,true],[568,320,true],[1440,900,false]]){
     grid.touch=touch;
     for(const calm of [false,true])for(const t of [1.86,1.57,1.19,1,.61,.32,0]){
       grid.countdown=t;
       const cam=chaseCamera(grid,pose,w/h,0,calm);
       for(const x of [-2.92,2.92])for(const y of [5.73,6.63]){
         const q=sub(pos(face,x,y,1.745),cam.p),k=-cam.k/dot(q,cam.b);
         const sx=.5+.5*(k*dot(q,cam.r)/cam.aspect+cam.shiftX);
         const sy=.5-.5*(k*dot(q,cam.u)+cam.shiftY);
         report.launchPoints++;
         assert(sx>.05&&sx<.95&&sy>.165&&sy<.338,'starting lights '+key+' / '+w+' / '+t+' / '+sx+' / '+sy)
       }
     }
   }
   for(const [stage,n] of [[0,0],[1,2],[2,4],[3,5],[4,5]]){
     glow.reset();finishSalute(world,launch,glow,.8,stage);
     assert.equal(glow.count,8*n);
     const hue=color(stage===4?0x14ff71:0xff1526);
     for(let k=0;k<glow.v.length;k+=13){
       assert.deepEqual(glow.v.slice(k+6,k+9),hue);
       const p=sub(glow.v.slice(k,k+3),face.p);
       assert(dot(p,face.u)>5 && glow.v[k+11]===M.glow)
     }
   }
   world.calm=true;glow.reset();finishSalute(world,launch,glow,1,4);
   assert.equal(glow.count,0);world.calm=false;
   for(const [s,n] of [[-110,0],[-96,1],[-85,3],[-35,5],[2,0]]){
     glow.reset();timingLenses(glow,route,4,s,route.meta.primary);
     assert.equal(glow.count,8*n)
   }
   assert.equal(stageMessage(route,-21,1,false),0);
   assert.equal(stageMessage(route,3*L,3,true),4);
   for(let lap=1;lap<=3;lap++){
     a.lap=lap;
     assert.equal(stageMessage(route,L*lap-118,lap,false),lap+1);
     let emitted=0;
     for(let d=160;d>=-24;d-=4){
       const cam=cameraAt(L*lap-d,64);
       finishSalute(world,cam,glow,.8);
       emitted+=glow.count;
       report.peakGateTriangles=max(report.peakGateTriangles,glow.i.length/3);
       assert(glow.v.every(Number.isFinite));
       world.calm=true;glow.reset();finishSalute(world,cam,glow,.8);
       assert.equal(glow.count,0);world.calm=false;
     }
     assert(emitted>0)
   }
   world.free();last=null;
 }
 console.log(report)
}
const ids=process.argv.slice(2).map(Number);
new Function('assert','ids',"'use strict';\n"+source+'\n('+verify+')(ids)')(assert,ids.length?ids:Array.from({length:18},(_,i)=>i));
