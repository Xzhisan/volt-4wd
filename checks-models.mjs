// Exercise the production geometry without DOM, textures, or a WebGL device.
// A second mesh for the chase view must share the player's paint texture.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8');
const source=['math','geometry','gl','paint','coachwork','cars','scene'].map(read).join('\n');
function verify(){
 const live=new Set(),prints=new Set(),matCodes=new Set(Object.values(M));
 let faces=0,uploads=0,highest=0,worst=0,vehicles=0;
 const radii=new Map(),sides=new Map();
 const paint=()=>{const skin={};prints.add(skin);return skin};
 makeLivery=paint;
 const gpu={
   uni:{},
   g:{deleteTexture(t){assert(prints.delete(t),'unowned texture')}},
   buffer(m){
     const n=m.i.length;
     assert(n>0&&n%3===0);assert.equal(m.v.length,m.count*13);
     assert(m.v.every(Number.isFinite),'invalid vertex attribute');
     assert(m.i.every(i=>Number.isInteger(i)&&i>=0&&i<m.count),'index exceeds vertex count');
     const used=new Set();
     for(let j=11;j<m.v.length;j+=13)used.add(m.v[j]);
     for(let id of used)assert(matCodes.has(id),'unknown material '+id);
     const buf={n,used,min:m.min,max:m.max,vertices:m.v,free(){assert(live.delete(this),'double free')}};
     live.add(buf);uploads++;faces+=n/3;return buf
   },
   draw(b,t){
     // Include each wheel in its installed pose. For any yaw, a vertex
     // remains in the same horizontal disk as the car is turned on screen.
     const v=b.vertices;
     for(let i=0;i<v.length;i+=13){
       const x=v[i]*t[0]+v[i+1]*t[4]+v[i+2]*t[8]+t[12];
       const y=v[i]*t[1]+v[i+1]*t[5]+v[i+2]*t[9]+t[13];
       const z=v[i]*t[2]+v[i+1]*t[6]+v[i+2]*t[10]+t[14];
       const k=floor((y+.01)*20),r2=x*x+z*z;
       if(y<-.01||y>1.69||r2>(y>.81?2.25:2.58)**2)assert.fail('Garage bounds need to be resized');
       if(r2>(radii.get(k)||0))radii.set(k,r2);
       const box=inspectionBounds[y<.3?0:y<.8?1:2];
       if(abs(x)>box[0]||abs(z)>box[1])assert.fail('underside framing bounds');
       const band=floor(y*100);
       if(abs(x)>(sides.get(band)||0))sides.set(band,abs(x))
     }
   }
 };
 const tris=m=>(m.shell.n+m.tire.n*4)/3;
 for(let car of cars){
   const full=buildCar(gpu,car);
   full.draw(frame());
   const chase=buildCar(gpu,car,false,full.skin);
   const rival=buildCar(gpu,finishCar(car,1+car.id%4),true);
   assert.equal(prints.size,2);
   assert.equal(full.skin,chase.skin);
   assert(tris(rival)<tris(chase)&&tris(chase)<tris(full),car.cn+' tessellation');
   for(const model of [full,chase,rival]){
     assert(model.shell.used.has(M.lens)&&model.shell.used.has(M.rotor),car.cn);
     assert.equal(model.axles.length,2);
     for(let i of [1,2]){
       assert(model.tire.min[i]<-.392&&model.tire.max[i]>.392,car.cn+' wheel radius');
     }
     assert(model.shell.max[0]<1.59&&model.shell.min[0]>-1.59);
     assert(model.shell.min[1]>-.01,car.cn+' deck clearance');
     assert(model.shell.min[2]>-2.5&&model.shell.max[2]<2.5);
     vehicles++
   }
   highest=max(highest,tris(chase));worst=max(worst,tris(chase)/tris(full));
   chase.free();assert(prints.has(full.skin));
   rival.free();full.free();assert.equal(prints.size,0);assert.equal(live.size,0)
 }
 // Check every 1 cm cross-section of all forty installed cars, including
 // their wheels. At any roll, the lowest point lies at a corner of its box.
 let clearance=Infinity,settled=Infinity,checks=0;
 const ao=Object.create(GPU.prototype);
 ao.aoM=Float32Array.from({length:256},(_,i)=>i%4===3?(i%16===15?1:0):i%16>=12?0:sin(i*1.37));
 const original=ao.aoM.slice();
 for(let i=0;i<=240;i++){
   const u=i/240,{model:f,lift}=inspectionPose(u);
   assert(dist(pos(f,0,.667),[0,.667+lift,0])<1e-6);
   if(!i)assert(dist(f.u,Y)+dist(f.p,O)<1e-7);
   if(i===240)assert(dist(f.u,neg(Y))<1e-7);
   for(const [row,r] of sides){
     const y=(row+(f.u[1]<0?1:0))*.01;
     const h=f.p[1]+f.u[1]*y-abs(f.r[1])*r;
     clearance=min(clearance,h);checks++;
     if(i===240)settled=min(settled,h)
   }
   // A point and its baked shadow coordinates must stay in registration.
   ao.studioAO(f);
   const p=[.7,.11,-1.93],q=pos(f,...p);
   for(let a=0;a<256;a+=16)for(let j=a;j<a+3;j++){
     const dot4=(v,x)=>v[j]*x[0]+v[j+4]*x[1]+v[j+8]*x[2]+v[j+12];
     assert(abs(dot4(ao.posedAO,q)-dot4(ao.aoM,p))<.000002)
   }
 }
 ao.studioAO(null);assert.equal(ao.posedAO,null);assert.deepEqual(original,ao.aoM);
 assert(clearance>=-.01001&&settled>.29,'undercarriage inspection hits floor');
 let testViews=0;
 for(const [aspect,top,bottom] of [[.46,.107,.89],[.687,.161,.86],[1,.164,.87],[1.42,.149,.836],[2.138,.219,.74]]){
   for(let i=0;i<=20;i++)for(const alt of [.147,.386,.98,1.3]){
     const turn=i/20,body=inspectionPose(turn).model,state={inspect:true,inspectArea:{top,bottom},turn,zoom:1,alt};
     for(let a=0;a<24;a++){
       const {vp:m}=showroomCam(aspect,{...state,angle:a*PI/12},0);
       for(const [x,z,y0,y1] of inspectionBounds)for(const r of [-x,x])for(const y of [y0,y1])for(const b of [-z,z]){
         const p=pos(body,r,y,b),t=j=>p[0]*m[j]+p[1]*m[j+4]+p[2]*m[j+8]+m[j+12];
         const w=t(3),u=.5+.5*t(0)/w,v=.5-.5*t(1)/w;
         assert(u>.03&&u<.97&&v>top-.00001&&v<bottom+.00001);
         testViews++
       }
     }
   }
 }
 console.log('Turnover framing',testViews,'corner projections');
 console.log('Turnover',checks,'cross-section checks, inverted clearance',settled.toFixed(3));
 // Include outer and upright inner displays, narrower phones and
 // square windows. Sample both limits of each 5 cm body height slice.
 let projections=0,margin=1;
 for(const [aspect,top,bottom] of [[.46,.253,.758],[.54,.274,.697],[.602,.309,.657],[.687,.301,.655],[.75,.296,.665],[.78,.304,.668],[.8,.296,.741],[.9,.298,.73],[1,.302,.725]]){
   for(const alt of [.147,.218,.27,.386,.53,.682]){
     const room={top,bottom},state={room,angle:0,alt,zoom:1,inspect:false};
     let range;
     for(const time of [0,PI/.98,3*PI/.98]){
       const f=showroomCam(aspect,state,time),v=f.vp;
       const d=dist(f.p,[0,.667,0]);
       if(range)assert(abs(d-range)<1e-6);
       range=d;
       for(let j=0;j<80;j++){
         const dx=cos(j*TAU/80),dz=sin(j*TAU/80);
         for(const [row,r2] of radii){
           const x=sqrt(r2)*dx,z=sqrt(r2)*dz;
           for(let y of [.05*row-.01,.05*row+.04]){
             const w=v[3]*x+v[7]*y+v[11]*z+v[15];
             const u=.5+.5*(v[0]*x+v[4]*y+v[8]*z+v[12])/w;
             const h=.5-.5*(v[1]*x+v[5]*y+v[9]*z+v[13])/w;
             margin=min(margin,u,1-u,h-top,bottom-h);projections++
           }
         }
       }
     }
   }
 }
 assert(margin>=0,'wheel or spoiler outside the portrait display area');
 console.log('Portrait garage',projections,'projections, margin within safe area',margin.toFixed(6));
 console.log('OK',vehicles,'models',uploads,'buffers',faces,'source faces');
 console.log('Chase max',highest,'triangles, max',round(worst*1000)/10,'% of inspection, all resources released')
}
new Function('assert',source+'\n('+verify.toString()+')();')(assert);
