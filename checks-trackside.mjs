// Check rail and jump hardware, static terrain, and landmarks against traffic,
// not just the lane that owns it. Includes overpasses, loops and return legs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8');
const source=['math','geometry','decor','paint','cars','routes','scenery','islands','byways','shows','world','race','scene'].map(read).join('\n');
function audit(ids){
 const cell=15,index=(x,y,z)=>x*1048576+y*1024+z;
 let scenery=false,shared=false;
 const gpu={buffer(m){return {mesh:shared?m:null,p:lerp(m.min,m.max,.5),radius:dist(m.min,m.max)*.5,n:m.i.length,free(){}}}};
 const counts={routes:0,sections:0,lights:0,scenery:0,triangles:0,overlap:0,jumps:0,lip:[0,0],guides:0,maxMark:0,pads:0,inkQuads:0};
 const original=railBeacon,originalLoop=coilGuide,guide=flightGuide,cap=jumpLip,jump=ramp;
 let grid,printed;
 const paint=paintBoosts;
 // The falls on the outer cliffs belong to the district. Do not count
 // the waterfall at the centre of the track as a roadside stream.
 const districts=World.prototype.buildDistricts,fall=streamFall;
 let streams=0;
 streamFall=function(...args){streams++;return fall(...args)};
 World.prototype.buildDistricts=function(){
   const start=streams;districts.call(this);
   if(this.pal.id===6)assert(streams>start,'no roadside cascades in Tidal Cascade');
   else assert.equal(streams,start);
   counts.streams=(counts.streams||0)+streams-start
 };
 const hits={};
 // Projected bounds alone are not sufficient on a pitched takeoff. Clip
 // the whole triangle to each of the six actual faces of the local box.
 function inside(points,w,lo,hi){
   for(const [i,k] of [[2,.795],[2,-.795],[0,w],[0,-w],[1,hi],[1,lo]]){
     const sign=i===1?k===hi?1:-1:Math.sign(k),next=[];
     let a=points.at(-1),da=(a[i]-k)*sign;
     for(const b of points){
       const db=(b[i]-k)*sign;
       if((da<0)!==(db<0))next.push(lerp(a,b,da/(da-db)));
       if(db<=0)next.push(b);
       a=b;da=db
     }
     if(!next.length)return false;
     points=next
   }
   return true
 }
 function check(m,start,name){
   if(m.i.length===start)return;
   if(scenery)counts.scenery++;else counts.lights++;
   const point=i=>{const v=m.i[i]*13;return [m.v[v],m.v[v+1],m.v[v+2]]};
   for(let i=start;i<m.i.length;i+=3){
     const a=point(i),b=point(i+1),c=point(i+2);counts.triangles++;
     const x1=min(a[0],b[0],c[0]),x2=max(a[0],b[0],c[0]);
     const y1=min(a[1],b[1],c[1]),y2=max(a[1],b[1],c[1]);
     const z1=min(a[2],b[2],c[2]),z2=max(a[2],b[2],c[2]);
     assert(Number.isFinite(x1+x2+y1+y2+z1+z2));
     for(let x=floor((x1-9)/cell);x<=floor((x2+9)/cell);x++)
     for(let y=floor((y1-9)/cell);y<=floor((y2+9)/cell);y++)
     for(let z=floor((z1-9)/cell);z<=floor((z2+9)/cell);z++){
       const near=grid.get(index(x,y,z));if(!near)continue;
       for(const obj of near){
         const {p,r,u,b:back}=obj.f;
         if(p[0]<x1-9||p[0]>x2+9||p[1]<y1-9||p[1]>y2+9||p[2]<z1-9||p[2]>z2+9)continue;
         const left=(a[0]-p[0])*r[0]+(a[1]-p[1])*r[1]+(a[2]-p[2])*r[2];
         const mid=(b[0]-p[0])*r[0]+(b[1]-p[1])*r[1]+(b[2]-p[2])*r[2];
         const right=(c[0]-p[0])*r[0]+(c[1]-p[1])*r[1]+(c[2]-p[2])*r[2];
         if(min(left,mid,right)>6.87||max(left,mid,right)<-6.87)continue;
         const a0=sub(a,p),b0=sub(b,p),c0=sub(c,p);
         const zA=dot(a0,back),zB=dot(b0,back),zC=dot(c0,back);
         if(min(zA,zB,zC)>.795||max(zA,zB,zC)<-.795)continue;
         const hA=dot(a0,u),hB=dot(b0,u),hC=dot(c0,u);
         if(min(hA,hB,hC)>5.181||max(hA,hB,hC)<.21)continue;
         const pts=[[left,hA,zA],[mid,hB,zB],[right,hC,zC]];
         const body=inside(pts,6.87,.21,2.212);
         if(!body&&!inside(pts,5.772,2.212,5.181))continue;
         const tag=name+' / '+m.v[m.i[i]*13+11];
         hits[tag]=(hits[tag]||0)+1;
         if(hits[tag]<4)console.error(tag,body?'car':'camera',obj.road,obj.s.toFixed(1),a.map(round));
         counts.overlap++
       }
     }
   }
 }
 railBeacon=function(m,n,...args){
   const a=m.i.length,b=n.i.length;
   original(m,n,...args);
   check(m,a,'lamp');check(n,b,'bracket')
 };
 coilGuide=function(m,...args){
   const a=m.i.length;originalLoop(m,...args);check(m,a,'flip')
 };
 // A light or a rail is checked for volume. Paint must instead coincide
 // with the same four road vertices and cover the exact timed region once.
 paintBoosts=function(m,r,s,t,l,h){
   const begin=m.count,base=begin-4;
   paint(m,r,s,t,l,h);
   for(let i=begin;i<m.count;i+=4){
     assert.equal(m.v[base*13+11],M.road);
     for(let j=0;j<4;j++)for(let k=0;k<3;k++)assert.equal(m.v[(i+j)*13+k],m.v[(base+j)*13+k]);
     const u=m.v[i*13+9],v=m.v[i*13+10],x=m.v[(i+2)*13+9],y=m.v[(i+2)*13+10];
     const q=m.v[i*13+12]?r.pads.find(q=>t>q.s&&s<q.s+q.len):r.flights.find(q=>t>q.s-17&&s<q.s-1);
     assert(q);
     const area=(clamp(x)-clamp(u))*(clamp(y)-clamp(v));
     printed.set(q,(printed.get(q)||0)+area);
     counts.inkQuads++
   }
 };
 jumpLip=function(m,f,pal,start){
   const a=m.i.length,b=m.v.length;
   cap(m,f,pal,start);counts.lip[+start]++;
   for(let j=b;j<m.v.length;j+=13){
     const delta=sub(m.v.slice(j,j+3),f.p);
     if(abs(dot(delta,f.r))<7)counts.maxMark=max(counts.maxMark,dot(delta,f.u))
   }
   check(m,a,'lip')
 };
 ramp=function(m,...args){
   const a=m.i.length;jump(m,...args);counts.jumps++;
   check(m,a,'ramp')
 };
 flightGuide=function(m,...args){counts.guides++;guide(m,...args)};
 // Preserve the indexed mesh of each reused building only once. Apply
 // its actual instance transform before testing against the route grid.
 // Animated objects, additive lights and the ocean floor are separate.
 const put=Terrain.prototype.put,place=Terrain.prototype.place;
 Terrain.prototype.put=function(m,range,kind='main',...args){
   if(scenery&&kind!=='rays'&&kind!=='base')check(m,0,kind);
   return put.call(this,m,range,kind,...args)
 };
 Terrain.prototype.place=function(name,make,f,scale=1,...args){
   shared=true;
   place.call(this,name,make,f,scale,...args);
   shared=false;
   if(!scenery)return;
   const instance=new Mesh();
   instance.paste(this.assets.get(name).mesh,f,scale);
   check(instance,0,name)
 };
 const roadMesh=World.prototype.buildRoad;
 World.prototype.buildRoad=function(){
   scenery=false;roadMesh.call(this);scenery=true
 };
 for(const id of ids){
   const r=getRoute(id%9,id>=9);
   grid=new Map();
   function lane(road,from,to,name){
     counts.routes++;
     for(let s=from;s<to;s+=1.5){
       const f=ridePose(road,{s,x:0,yaw:0}).ch;
       const key=index(...f.p.map(x=>floor(x/cell)));
       if(!grid.has(key))grid.set(key,[]);
       grid.get(key).push({f,s,road:id+'/'+name});counts.sections++
     }
   }
   lane(r,0,r.length,'main');
   for(let g of r.branches)lane(g.path,g.start,g.end,g.name);
   printed=new Map();new World(gpu,r).free();
   for(const g of [null,...r.branches]){
     const p=g?.path||r;
     for(const q of [...p.pads,...p.flights]){
       if(g&&(q.s<g.start||q.s>=g.end))continue;
       const want=q.span?3:1,area=printed.get(q)||0;
       if(abs(area-want)>1e-6)assert.fail([id,g?.name,q.s,area,want].join(" / "));
       if(!q.span)counts.pads++
     }
   }
 }
 console.log(counts,hits);
 assert.equal(counts.overlap,0);
 assert(counts.lights>0&&counts.scenery>0);
 assert.deepEqual(counts.lip,[counts.jumps,counts.jumps]);
 assert.equal(counts.guides,16*counts.jumps);
 assert(counts.maxMark<.010);
}
const ids=process.argv.slice(2).map(Number);
new Function('assert','ids',"'use strict';\n"+source+'\n('+audit+')(ids)')(assert,ids.length?ids:Array.from({length:18},(_,i)=>i));
