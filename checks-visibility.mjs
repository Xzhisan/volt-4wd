// Compare submitted static geometry against the old sphere test. No browser,
// GL context or image data is required. Exercise all roads in both directions.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8');
const lib=['math','geometry','gl','decor','paint','cars','routes','scenery','islands','byways','shows','world','race','scene'].map(read).join('\n');
function audit(){
 // Sky must respect every opaque sample, but must not erase moving
 // lights or glass. With no mask (fallback), draw only the geometry.
 {
   const cmd=[],cam=camera([0,0,8],O,52,1.42),sky={id:4},test=new Terrain({
     maskSky(){cmd.push('begin')},
     fillSky(view,pal,t,dark){
       assert.equal(view,cam);assert.equal(pal,sky);
       assert.equal(t,1.75);assert.equal(dark,.22);
       cmd.push('sky')
     },
     draw(b){cmd.push(b)},
     blend(mode){if(mode)assert(!cmd.includes('begin')||cmd.includes('sky'))}
   },{id:0});
   for(const kind of ['main','window','rays']){
     test.register({kind,b:kind,p:O,r:1,far:100})
   }
   for(const blend of [true,false]){
     test.moving.push({b:blend?'spark':'wing',p:O,r:1,far:100,blend,animate:()=>frame()})
   }
   test.draw(cam,1.75,1,true,sky,.22);
   assert.deepEqual(cmd,['begin','main','sky','wing','spark','rays','window']);
   cmd.length=0;test.draw(cam,1.75);
   assert.deepEqual(cmd,['main','wing','spark','rays','window'])
 }
 const original=meshSlices;let ranges=0;
 // Independently check every indexed vertex against its local bounds.
 meshSlices=m=>{
   const q=original(m);
   if(!q)return null;
   assert.equal(m.i.length,q.n);
   assert.equal(q.boxes.length,ceil(q.n/sliceSize)*6);
   assert.equal(q.n%3,0);assert.equal(sliceSize%3,0);
   ranges+=q.boxes.length/6;
   for(let i=0,b=0;i<q.n;i+=sliceSize,b+=6){
     const end=min(q.n,i+sliceSize),v=q.boxes;
     for(let k=i;k<end;k++){
       const j=m.i[k]*13;
       if(abs(m.v[j]-v[b])+2.45>v[b+3]||abs(m.v[j+1]-v[b+1])+2.45>v[b+4]||abs(m.v[j+2]-v[b+2])+2.45>v[b+5])assert.fail('Invalid slice bounds')
     }
   }
   return q
 };
 // Check that grouping preserves the exact list of visible transforms
 // per mesh at all detail levels, even across the 16-instance boundary.
 const grouped={samples:0,matrices:0,calls:0,full:0,tail:0};
 let batch,expected,index;
 const accept=(b,m,off=0)=>{
   assert.equal(batch.b,b);
   const model=expected[index++].model;
   for(let k=0;k<16;k++)assert.equal(m[off+k],model[k]);
   grouped.matrices++
 };
 const gpu={
   draw(b,m){grouped.calls++;grouped.tail++;accept(b,m)},
   drawCopies(b,m,n){
     assert(n>1&&n<=maxCopies);
     if(n===maxCopies)grouped.full++;
     grouped.calls++;
     for(let i=0;i<n;i++)accept(b,m,16*i)
   },
   buffer(m){
   const p=lerp(m.min,m.max,.5);
   return {p,radius:dist(m.min,p),min:m.min,max:m.max,tri:m.i.length/3,free(){}}
 }};
 const checkGroups=(world,cam,detail)=>{
   grouped.samples++;
   for(const q of world.grouped){
     if(!q.sites||q.kind==='extra'&&detail<.51)continue;
     batch=q;index=0;
     expected=q.sites.filter(s=>staticVisible(cam,world.planes,s,detail));
     const before=grouped.calls;
     world.drawGroup(q,cam,detail);
     assert.equal(index,expected.length);
     assert.equal(grouped.calls-before,ceil(index/maxCopies))
   }
 };
 const sunCounters={samples:0,triangles:0,skipped:0};
 const fakeLight={g:{enable(){},uniformMatrix4fv(){}},depthTarget:{w:1536},uni:{},bind(){},tex(){},use(){}};
 const shadowAt=(w,focus)=>{
   sunCounters.samples++;
   GPU.prototype.projectSun.call(fakeLight,focus,w.pal,inside=>{
     const planes=w.casterPlanes;
     updateSidePlanes(planes,fakeLight.shadowVP);
     assert.equal(planes.length,6);
     for(const part of w.layers.opaque){
       if(part.kind==='base'||!inside(part.p,part.r))continue;
       const tri=part.b.tri;
       sunCounters.triangles+=tri;
       const draw=trimStatic(planes,part),q=part.slices;
       const count=draw?(q?q.count/3:tri):0;
       if(count===tri)continue;
       sunCounters.skipped+=tri-count;
       if(!q){
         const p=part.p,e=part.extent;
         assert(!draw&&e&&planes.some(v=>dot(p,v)+v[3]+e[0]*v[4]+e[1]*v[5]+e[2]*v[6]<0));
         continue
       }
       const end=draw?q.first+q.count:0;
       for(let off=0,i=0;i<q.n;i+=sliceSize,off+=6){
         if(draw&&i>=q.first&&i<end)continue;
         const b=q.boxes;
         let out=false;
         for(const v of planes){
           const hi=v[0]*b[off]+v[1]*b[off+1]+v[2]*b[off+2]+v[3]+v[4]*b[off+3]+v[5]*b[off+4]+v[6]*b[off+5];
           if(hi<1e-8){out=true;break}
         }
         assert(out)
       }
     }
   })
 };
 let results=[];
 console.log('route samples trianglesSaved% drawsSaved% rangeOnly% animationMargin')
 for(const id of [7,8,0,1,2,3,4,5,6,16,17,9,10,11,12,13,14,15]){
   const r=getRoute(id%9,id>=9),w=new World(gpu,r);
   assert.equal(w.parts.length,Object.values(w.layers).reduce((n,a)=>n+a.length,0));
   if(id%9>=7){
     assert(w.grouped&&w.grouped.some(s=>s.sites));
     const pending=new Set(w.layers.opaque);
     for(const group of w.grouped){
       for(const s of group.sites||[group]){
         assert(pending.delete(s));
         assert.equal(s.kind,group.kind);
         assert.equal(s.b,group.b);
         if(group.sites){assert(s.model);assert(!s.slices)}
       }
     }
     assert(!pending.size)
   }else assert(!w.grouped);
   let n=0,tri=0,draw=0,after=0,calls=0,whole=0,slack=Infinity;
   for(const q of w.parts){
     if(!q.extent)continue;
     // The eight transformed corners must stay inside the box even with
     // the largest shader offset in world space.
     for(let i=0;i<8;i++){
       const [x,y,z]=q.p.map((_,j)=>(i&(1<<j)?q.b.max:q.b.min)[j]);
       for(let j=0;j<3;j++){
          const m=q.model||identity;
          const t=m[j]*x+m[4+j]*y+m[8+j]*z+m[12+j];
          slack=min(slack,q.extent[j]-abs(q.p[j]-t))
       }
     }
   }
   assert(slack>2.45);
   for(const branch of [null,...r.branches]){
    for(let s=branch?.start||0;s<(branch?.end||r.length);s+=11){
      const x=sin(.11*s)*4.58,drift=cos(.083*s),a={s,path:branch?.path,fork:branch,x,v:68,vx:0,yaw:drift*.56};
      for(const aspect of [.461,1.421,2.18]){
        const cam=chaseCamera({a,route:r,countdown:0,driftView:abs(drift),boostView:s%3?.02:1,driftCam:drift,shake:0,sinceStart:0,camKick:0,touch:true},ridePose(r,a),aspect,0);
        if(aspect===1.421)shadowAt(w,mad(ridePose(r,a).ch.p,cam.b,-22));
        updateSidePlanes(w.planes,cam.vp);n++;
        if(w.grouped&&n%13===0)checkGroups(w,cam,[.47,.77,1][n%3]);
        for(const q of w.parts){
          if(!visible(cam,q.p,q.r,q.far))continue;
          tri+=q.b.tri;draw++;
          const h=q.extent,p=q.p;
          const all=!h||w.planes.every(v=>p[0]*v[0]+p[1]*v[1]+p[2]*v[2]+v[3]+h[0]*v[4]+h[1]*v[5]+h[2]*v[6]>=0);
          if(all)whole+=q.b.tri;
          const drawIt=staticVisible(cam,w.planes,q,1),slice=q.slices;
          if(drawIt){
            assert(all);
            after+=slice?slice.count/3:q.b.tri;calls++
          }
          if(!all||!slice)continue;
          assert(!q.model);
          const end=drawIt?slice.first+slice.count:0;
          if(drawIt)assert(slice.first>=0&&slice.first%sliceSize===0&&slice.count>0&&end<=slice.n&&(end===slice.n||end%sliceSize===0));
          // Every skipped group must lie completely outside at least one plane.
          const b=slice.boxes;
          for(let j=0,i=0;j<slice.n;j+=sliceSize,i+=6){
             if(drawIt&&j>=slice.first&&j<end)continue;
             let out=false;
             for(const v of w.planes){
               const high=v[3]+v[0]*(b[i]+Math.sign(v[0])*b[i+3])+v[1]*(b[i+1]+Math.sign(v[1])*b[i+4])+v[2]*(b[i+2]+Math.sign(v[2])*b[i+5]);
               if(high<.000001){out=true;break}
             }
             assert(out)
          }
        }
      }
    }
   }
   assert(calls<draw&&after<tri);
   assert(after<whole);
   const v={id,n,tri,draw,whole,after,calls,slack};results.push(v);
   console.log(id,n,(100*(1-after/tri)).toFixed(2),(100*(1-calls/draw)).toFixed(2),(100*(1-after/whole)).toFixed(2),slack.toFixed(5));
   w.free();assert(!Object.values(w.layers).some(a=>a.length));assert(!w.grouped&&!w.matrices)
 }
 assert(grouped.matrices>grouped.calls&&grouped.full>0&&grouped.tail>0);
 console.log('Instanced scenery',grouped);
 assert(sunCounters.skipped>0);
 console.log('Shadow volumes',sunCounters);
 const total=k=>results.reduce((sum,item)=>sum+item[k],0);
 console.log('All directions checked',total('n'),'cameras',ranges,'bounds',total('tri')-total('after'),'off-screen triangles skipped',total('whole')-total('after'),'extra')
}
// Compile only these checked-in game sources. Never load the HTML or a save file.
new Function('assert', "'use strict';\n"+lib+'\n('+audit+')()')(assert)
