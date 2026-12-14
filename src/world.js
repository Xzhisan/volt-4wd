// A bridge or a tall tower may intersect the viewing cone with its bounding
// sphere even when the entire mesh is offscreen. Refine the sphere test with
// the four actual clip planes, including lens shift and an inverted camera.
// The independent light volume has two additional depth planes. A mesh
// outside the driver view can still cast a shadow on the road.
function updateSidePlanes(planes,vp){
 for(let i=0;i<planes.length;i++){
   const d=i&1?-1:1,j=i>>1,p=planes[i];
   for(let k=0;k<4;k++)p[k]=vp[k*4+3]+d*vp[k*4+j];
   for(let k=0;k<3;k++)p[k+4]=abs(p[k])
 }
}
function meshExtent(mesh){
 // Skip materials with mesh-dependent vertex animations. Other shader
 // movement is at most 2.4 world units (bubbles), covered after placement.
 const v=mesh.v;
 for(let i=11;i<v.length;i+=13){
   const k=v[i];
   if(k===M.wing||k===M.medusa||k===M.cetacean)return null;
   // Small bends of flags, petals and fish stay inside the normal
   // allowance. Fall back to the sphere for non-unit texture domains.
   if((k===M.flag||k===M.carp)&&abs(v[i-2])>1.001||k===M.petals&&abs(v[i-1])>1.001)return null
 }
 return mul(sub(mesh.max,mesh.min),.5)
}
// The deck and the supports of a single road segment can span hundreds
// of vertical metres. A visible pillar need not send an offscreen deck
// through the vertex shader. Keep one draw, trimming only its two ends.
// Track indices remain in their original order, including on the way back.
const sliceSize=132*3;
function meshSlices(m){
 const ids=m.i,v=m.v,n=ids.length;
 if(n<4*sliceSize)return null;
 const boxes=new Float32Array(6*ceil(n/sliceSize));
 for(let i=0,out=0;i<n;i+=sliceSize,out+=6){
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
   const end=min(n,i+sliceSize);
   for(let j=i;j<end;j++){
     const k=13*ids[j],x=v[k],y=v[k+1],z=v[k+2];
     x0=min(x0,x);y0=min(y0,y);z0=min(z0,z);
     x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)
   }
   boxes[out]=(x0+x1)*.5;boxes[out+1]=(y0+y1)*.5;boxes[out+2]=(z0+z1)*.5;
   boxes[out+3]=2.5+(x1-x0)*.5;boxes[out+4]=2.5+(y1-y0)*.5;boxes[out+5]=2.5+(z1-z0)*.5
 }
 return {boxes,n,first:0,count:n}
}
function sliceInView(planes,b,k){
 for(let i=0;i<planes.length;i++){
   const v=planes[i];
   if(b[k]*v[0]+b[k+1]*v[1]+b[k+2]*v[2]+v[3]+b[k+3]*v[4]+b[k+4]*v[5]+b[k+5]*v[6]<0)return false
 }
 return true
}
function staticVisible(cam,planes,s,detail){
 return visible(cam,s.p,s.r,s.far*detail)&&trimStatic(planes,s)
}
function trimStatic(planes,s){
 const p=s.p,h=s.extent,q=s.slices;
 if(!h)return true;
 let edge=false;
 for(let i=0;i<planes.length;i++){
   const v=planes[i],d=p[0]*v[0]+p[1]*v[1]+p[2]*v[2]+v[3],r=h[0]*v[4]+h[1]*v[5]+h[2]*v[6];
   if(d+r<0)return false;
   if(d<r)edge=true
 }
 if(q){
   if(!edge){q.first=0;q.count=q.n;return true}
   let lo=0,hi=q.boxes.length/6;
   while(lo<hi&&!sliceInView(planes,q.boxes,lo*6))lo++;
   if(lo===hi)return false;
   while(hi>lo+1&&!sliceInView(planes,q.boxes,hi*6-6))hi--;
   q.first=lo*sliceSize;q.count=min(q.n,hi*sliceSize)-q.first
 }
 return true
}

// Sectors are culled in 3-D. Bridges, vistas and tunnels can be seen from
// other sections of the course, including from above during long jumps.
class Terrain {
 constructor(gpu,pal){
   this.gpu=gpu;this.pal=pal;this.parts=[];this.moving=[];this.halos=[];this.owned=[];
   this.planes=Array.from({length:4},()=>new Float64Array(7));
   this.casterPlanes=Array.from({length:6},()=>new Float64Array(7));
   this.layers={opaque:[],window:[],rays:[]};this.grouped=null
 }
 register(part,half){
   const m=part.model;
   part.extent=half&&part.r>=11?half.map((x,i)=>2.5+(m?abs(m[i])*half[0]+abs(m[i+4])*half[1]+abs(m[i+8])*half[2]:x)):null;
   this.parts.push(part);
   (this.layers[part.kind]||this.layers.opaque).push(part)
 }
 put(m,range=1,kind='main',center,radius){
   if(!m.count)return;
   const b=this.gpu.buffer(m,false,true);this.owned.push(b);
   const half=!center&&b.radius>=11?meshExtent(m):null;
   const slices=half?meshSlices(m):null;
   this.register({b,p:center||b.p,r:radius||b.radius,far:range*this.pal.far,kind,slices},half);
   return b
 }
 // Reuse one set of vertices for repeated eaves, clocks and glacier towers.
 place(name,make,f,scale=1,range=1,kind='main'){
   const assets=this.assets||(this.assets=new Map());
   if(!assets.has(name)){
     const m=new Mesh();make(m);
     const b=this.gpu.buffer(m,false,true);this.owned.push(b);b.half=meshExtent(m);assets.set(name,b)
   }
   const b=assets.get(name),p=add(f.p,mul(orient(f,...b.p),scale));
   this.register({b,p,r:scale*b.radius,far:this.pal.far*range,kind,model:matrix(f,scale)},b.half)
 }
 dynamic(m,location,animate,range=.8,blend=false){
   const b=this.gpu.buffer(m,false,true);this.owned.push(b);this.moving.push({b,p:location,r:b.radius,animate,far:range*this.pal.far,blend})
 }
 light(p,r,c,k=.48){this.halos.push({p,r,c,k})}
 // Draw the repeated skyline in its original district, before foreground
 // landmarks. Bases follow roofs and latticework.
 groupDistricts(first,last){
   if(!this.assets||last<=first)return;
   const list=this.layers.opaque,shared=new Set(this.assets.values());
   const copies=new Map(),bases=[];
   for(let i=first;i<last;i++){
     const s=list[i];
     if(!s.model||!shared.has(s.b)){bases.push(s);continue}
     if(!copies.has(s.b))copies.set(s.b,{b:s.b,kind:s.kind,sites:[]});
     copies.get(s.b).sites.push(s)
   }
   const groups=Array.from(copies.values());
   groups.sort((a,b)=>(a.kind==='extra')-(b.kind==='extra'));
   this.matrices=new Float32Array(maxCopies*16);
   this.grouped=list.slice(0,first).concat(groups,bases,list.slice(last))
 }
 drawGroup(group,cam,detail){
   const g=this.gpu,m=this.matrices;
   let n=0,last;
   for(const s of group.sites){
     if(!staticVisible(cam,this.planes,s,detail))continue;
     last=s.model;m.set(last,n*16);
     if(++n===maxCopies){g.drawCopies(group.b,m,n);n=0}
   }
   if(n===1)g.draw(group.b,last);
   else if(n)g.drawCopies(group.b,m,n)
 }
 draw(cam,time,detail=1,anim=true,sky=null,blackout=0){
   const g=this.gpu;
   updateSidePlanes(this.planes,cam.vp);
   if(sky)g.maskSky();
   for(const s of this.grouped||this.layers.opaque){
    if(s.kind==='extra'&&detail<.51)continue;
    const f=s.kind==='main'?1:detail;
    if(s.sites){this.drawGroup(s,cam,f);continue}
    if(staticVisible(cam,this.planes,s,f))g.draw(s.b,s.model,s.slices)
   }
   // Opaque scenery has marked its samples. Shade the sky through the
   // remaining gaps, before additive lights or glass touch the colour.
   if(sky)g.fillSky(cam,sky,time,blackout);
   if(anim){
    for(let mode of [false,true]){
     if(mode)g.blend(2);
     for(let obj of this.moving){
       if(mode!==obj.blend)continue;
       if(obj.p&&!visible(cam,obj.p,obj.r,obj.far*detail))continue;
       const at=obj.animate(time);
       if(at&&(obj.p||visible(cam,at.p,obj.r,obj.far*detail)))g.draw(obj.b,matrix(at))
     }
     if(mode)g.blend(0)
    }
   }
   if(this.pal.id!==-1){
     for(const kind of ['rays','window']){
       let active=false;
       for(const s of this.layers[kind]){
         if(!staticVisible(cam,this.planes,s,detail))continue;
         if(!active){g.blend(kind==='rays'?2:1);active=true}
         g.draw(s.b,s.model,s.slices)
       }
       if(active)g.blend(0)
     }
   }
 }
 glow(cam,m,time,range){
   for(const q of this.halos)if(visible(cam,q.p,q.r,range))discLight(m,q.p,cam,q.r,q.c,q.k*(.875+.125*sin(time*3+q.p[2])))
 }
 free(){for(let b of this.owned)b.free();this.assets?.clear();this.grouped=null;this.matrices=null;for(const layer of Object.values(this.layers))layer.length=0;this.parts=[];this.owned=[];this.moving=[];this.halos=[]}
}
function stageGate(m,f,pal){
 const P=(...a)=>pos(f,...a),B=(...a)=>m.block(f,...a);
 for(const s of [-1,1]){
   const W=(x,y,z,w,h,d,c,mat=0,k=0)=>B(s*x,y,z,w,h,d,c,mat,k);
   W(8.96,2.94,0,1.37,10.19,2.31,steel);
   W(9.97,1.84,0,.89,8.98,1.496,navy);
   W(8.95,.49,0,2.385,3.11,3.38,pal.primary,M.lamp);
   W(8.95,.39,0,2.512,2.71,3.49,steel);
   W(8.118,4.28,.7,.229,4.8,.68,pal.secondary,M.lamp);
   for(let j=0;j<8;j++){
     W(8.92,2.33+j*.569,1.212,.876,.287,.133,j%3?pal.primary:pearl,M.lamp,j+.5);
     W(9.91,2.36+j*.59,.811,.674,.143,.126,alum)
   }
   m.beam(P(s*8.79,5.42,.29),P(s*5.5,8.49,.29),1.35,1.18,steel,0,0,f.b);
   m.beam(P(s*8.79,5.42,.919),P(s*5.5,8.49,.919),.185,.189,pal.primary,M.lamp,0,f.b);
   W(7.5,8.35,0,3.246,2.89,2.295,0x293348);
   W(7.5,8.35,1.167,3.22,2.49,.18,navy);
   for(let a=0;a<5;a++)for(let j=0;j<4;j++)if((j+a)%2)W(6.268+a*.617,7.44+j*.609,1.286,.591,.579,.026,pearl,M.lamp);
   W(7.4,9.86,.39,3.28,.134,1.72,pal.secondary,M.lamp);
   W(8.67,10.92,0,.108,2.4,.108,alum);
   W(8.67,12.153,0,.226,.32,.23,0xff1d35,M.lamp,1);
   m.panel(P(s*9.89,11.14,0),2.39,1.238,f,pal.primary,M.flag);
   m.stamp(P(s*9.89,11.14,.39),2.1,.85,f,36,navy)
 }
 B(0,8.549,0,12.493,3.087,2.68,steel);
 B(0,10.089,.69,12.54,.154,1.45,pal.primary,M.lamp);
 B(0,8.594,1.409,11.761,2.613,.23,navy);
 B(0,6.943,.5,13.39,.178,1.534,pal.secondary,M.lamp);
 B(0,6.178,.77,6.677,1.398,1.345,0x0d1221);
 for(let j=-2;j<=2;j++){
   const a=P(j*1.233,6.178,1.561);
   m.cyl(a,f.b,.545,.191,14,0x374265);
   m.cyl(mad(a,f.b,.113),f.b,.402,.068,19,0xff1436,M.lightbar,-(3-abs(j)));
   m.ring(mad(a,f.b,.154),f.b,.426,.095,.052,18,0x46ff84,M.fan)
 }
}
function startDetails(m,route){
 const pal=route.meta,f=route.at(0),P=(x,y,z)=>pos(f,x,y,z);
 stageGate(m,f,pal);
 for(let d of [-1,1]){
   m.quad(P(-7,.056,1.325*d),P(7,.056,1.325*d),P(7,.055,1.475*d),P(-7,.055,1.475*d),pal.primary,M.lamp)
 }
 m.quad(P(-7,.039,1.313),P(7,.039,1.313),P(7,.039,-1.313),P(-7,.039,-1.313),pearl,M.finish,0,[[0,0],[16,0],[16,3],[0,3]]);
 for(let j=0;j<6;j++){
   const x=lanes[j%3],frame=route.surface(-12-9*floor(j/3));
   m.block(frame,x,.036,-2.397,3.56,.021,.233,pearl);
   for(let d of [-1,1])m.block(frame,x+1.699*d,.037,-1.569,.154,.021,1.693,pearl)
 }
}
// Each signal has a load-bearing shoe, painted trim and a faceted optical
// unit. Even the widest fin stays outside the old 7.25 m inner envelope.
function railBeacon(m,near,f,d,x,pal,ink){
 const id=pal.id,lat=(dx,h,z=0)=>pos(f,d*(x+dx),h,z);
 const post=[0x233656,0x922640,0x203855,0x463037,0x363663,0x1a3458,0x19637a,0x672640,0x224264][id];
 const metal=[0x94abc9,0xf3b454,0x91c7d4,0xffa72c,0xb0b7eb,0xecaf3b,0xeaf6ff,0xf6c764,0xb9e6f7][id];
 const color=id===1?0xffac48:id===7?0xffc34f:ink;
 const sleeve=(start,end,c,k=M.flat,code=0)=>{
   const row=([h,half,depth,push=0])=>[lat(push-half,h,-depth),lat(push-half,h,depth),lat(push+half,h,depth),lat(push+half,h,-depth)];
   const a=row(start),b=row(end);
   for(let i=0;i<4;i++)m.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],c,k,code);
   return b
 };
 const shoe=[-.48,.311,.219],neck=[1.482,.228,.172],seat=[1.59,.317,.233];
 sleeve(shoe,neck,post);
 sleeve(neck,seat,metal,M.gun);
 near.block(f,d*(x-.275),.843,0,.075,.611,.16,color,M.beacon,1);
 near.block(f,d*x,1.279,0,.589,.057,.457,navy);
 // The lens profile varies from a capped lantern to a blade of ice.
 let top;
 if(id===1||id===7){
   const mid=[1.943,.358,.273],rim=[2.217,.249,.19];
   sleeve(seat,mid,color,M.beacon,2);
   sleeve(mid,rim,color,M.beacon,2);
   top=sleeve([2.204,.359,.281],[2.369,.119,.11],post);
   near.block(f,d*x,2.208,0,.719,.032,.567,metal);
   near.block(f,d*x,2.394,0,.141,.099,.116,metal,M.metal)
 }else if(id===2||id===8){
   const mid=[1.914,.344,.241,.052];
   sleeve(seat,mid,color,M.beacon,3);
   top=sleeve(mid,[id===8?2.698:2.445,.017,.057,.195],color,M.beacon,3);
   near.beam(lat(.361,1.556),lat(.508,2.084),.089,.13,metal,M.gun)
 }else if(id===5||id===6){
   const mid=[1.825,.292,.214,.091];
   sleeve(seat,mid,post);
   top=sleeve(mid,[2.41,.151,.127,.409],color,M.beacon,4);
   near.beam(lat(-.288,1.518),lat(-.306,2.203),.102,.096,metal,M.gun);
   near.beam(lat(-.305,2.241),lat(.048,1.885),.103,.101,color,M.beacon,4)
 }else{
   const ledge=[1.681,.349,.223],rim=[2.092,.341,.211,id===3?0:.116];
   sleeve(seat,ledge,navy);
   sleeve(ledge,rim,color,M.beacon,id===3?5:0);
   top=sleeve(rim,[2.183,.271,.181,rim[3]],post);
   near.block(f,d*(x+.056),1.885,0,.761,.043,.46,navy)
 }
 m.quad(...top,metal,M.gun);
}
// Freestanding induction fins follow the local up vector all the way
// around a vertical loop. No crosspiece enters the chase-camera corridor.
function coilGuide(m,f,d,pal,j){
 const id=pal.id,amber=id===7,storm=id===5;
 const shell=amber?0x742b32:storm?0x17223f:0x333353;
 const trim=amber?0xe7a448:storm?0xd7963b:0xb8bbd8;
 const ink=(j+d)%3?pal.primary:pal.secondary;
 const p=(x,h,z)=>pos(f,d*x,h,z);
 const profile=(x,h,w,s,z)=>[p(x-w,h,z-s),p(x-w,h,z+s),p(x+w,h,z+s),p(x+w,h,z-s)];
 const bottom=profile(8.283,-1.79,.387,.426,-.82);
 const shoe=profile(8.292,.651,.587,.805,-.109);
 const core=profile(8.321,1.461,.48,.689,0);
 const shoulder=profile(8.496,2.36,.417,.537,.153);
 const tip=profile(amber?8.53:9.022,storm?4.193:3.806,.102,.126,.703);
 function bridge(a,b,col,mat,k=0){
   for(let n=0;n<4;n++)m.quad(a[n],a[(n+1)%4],b[(n+1)%4],b[n],col,mat,k)
 }
 bridge(bottom,shoe,steel,0);bridge(shoe,core,shell,0);
 bridge(core,shoulder,ink,M.beacon,storm?4:amber?2:0);
 bridge(shoulder,tip,shell,0);m.quad(...tip,trim,M.metal);
 m.beam(p(7.501,.419,-.481),p(8.326,.313,-.539),.62,.52,shell);
 m.beam(p(7.81,1.345,.69),p(8.89,1.345,.69),.079,.136,trim,M.gun);
 m.beam(p(8.077,2.29,.698),mad(tip[1],f.b,.061),.097,.11,trim,M.metal);
 m.beam(p(8.866,2.345,.686),tip[2],.117,.14,ink,M.beacon,1);
 m.beam(p(8.097,2.349,-.394),tip[0],.066,.113,ink,M.beacon);
 if(j%3!==1){
   const point=p(8.337,.966,.785);
   m.cyl(point,f.b,.272,.108,9,steel,M.gun);
   m.ring(mad(point,f.b,.065),f.b,.203,.047,0,12,trim,M.metal);
   m.cyl(mad(point,f.b,.072),f.b,.117,.048,6,ink,M.beacon)
 }
 if(amber){
   m.beam(p(7.875,2.52,.219),p(9.07,2.52,.219),.997,.107,trim,M.gun);
   m.beam(p(9.053,2.499,.277),p(9.623,2.858,.331),.716,.093,trim,M.metal)
 }else if(storm){
   m.tri(p(8.651,1.86,.4),p(9.97,3.39,.203),p(8.739,2.853,.38),trim,M.metal);
   m.beam(p(8.907,2.413,.297),p(9.97,3.39,.203),.043,.046,ink,M.beacon)
 }else{
   m.beam(p(8.43,2.29,-.19),p(9.556,2.177,-.146),.346,.263,trim,M.gun);
   m.beam(p(9.488,2.177,-.146),p(9.645,3.174,.213),.14,.19,ink,M.beacon,1)
 }
}
function highway(m,near,r,s,t,index,glass,joint=null,ink=0){
 const pal=r.meta,f=r.surface(s),g=r.surface(t),mid=(s+t)*.5;
 // Use the same midpoint decision as buildRoad and buildTurnout. The
 // leading face belongs exactly to the last emitted cross section.
 if(!joint&&r.jumpAt(mid,5)){
   if(r.gap(mid+t-s))jumpLip(m,g,pal,true);
   if(r.gap(mid-t+s))jumpLip(m,f,pal,false)
 }
 const fork=r.junction(mid,41),tunnel=!r.alternate&&!joint&&!fork&&between(mid/r.length,pal.tunnels);
 const inner=fork?fork.side*(r.alternate?-1:1):0;
 // Only the wall between diverging roads grows out of the deck. Both
 // outer guard rails remain continuous. There is no end post or stop.
 const scale=u=>fork?step(0,35,min(abs(u-fork.start)-fork.open,abs(u-fork.end)-fork.merge)):1;
 const k0=scale(s),k1=scale(t);
 const p=(x,y,z=0)=>pos(f,x,y,z);
 const span=(x,y,X,Y,col,mat=0,k=0,uv=rectUV)=>{
    if(joint||!fork||((!fork.triple||r.alternate)&&(x*inner<=0||X*inner<=0))||mid<fork.start||mid>fork.end||max(y,Y)<=0)
       return railSpan(m,f,g,x,y,X,Y,col,mat,k,uv);
    const height=(h,z)=>h>0?h*z:h;
    m.quad(pos(f,x,height(y,k0)),pos(g,x,height(y,k1)),pos(g,X,height(Y,k1)),pos(f,X,height(Y,k0)),col,mat,k,uv)
 };
 const strip=(x,y,w,h,c,k=0,v=0)=>narrowStrip(m,f,g,x,y,w,h,c,k,v);
 const curve=r.driftAt((s+t)*.5),section=r.frames[floor((s+t)*.5)].sector;
 const surfaceKind=tunnel?1:between((s+t)*.5/r.length,pal.arches)?2:0;
 if(joint){
   const {side,lo,hi}=joint,wall=-side*7.24;
   const slab=(h,c,mat,k)=>m.quad(pos(f,wall,h),pos(g,wall,h),h?joint.b.back:joint.b.seam,h?joint.a.back:joint.a.seam,c,mat,k,[[wall,s],[wall,t],[hi,t],[lo,s]]);
   slab(0,0x6a82aa,M.road,10*curve);slab(-.86,steel,M.flat,0)
 }else{
   // A single diagonal across a tightly twisted 14 m surface can rise
   // above the tyres. Follow the lane seams on high-torsion sections.
   const twist=abs(dot(f.u,g.r));
   const seams=twist>.069?[-7.24,-4.8,-2.4,0,2.4,4.8,7.24]:twist>.022?[-7.24,-2.4,2.4,7.24]:[-7.24,7.24];
   for(let j=1;j<seams.length;j++){
     const l=seams[j-1],h=seams[j];
     span(l,0,h,0,0x6a82aa,M.road,(r.alternate?0:surfaceKind)+10*curve,[[l,s],[l,t],[h,t],[h,s]]);
     paintBoosts(m,r,s,t,l,h)
   }
   span(-6.2,-1.068,6.2,-1.068,steel)
 }
 for(const side of [-1,1]){
   if(joint&&side===joint.side)continue;
   const uv=[[s,0],[t,0],[t,1],[s,1]];
   const edge=ink||(side>0?pal.secondary:pal.primary);
   span(side*7.152,0,side*7.369,1.211,[0x7f95c3,0xb93838,0x487ba6,0x584047,0x7581cb,0x575888,0x28767a,0xad5a32,0x437797][pal.id],M.rail,side,uv);
   span(side*7.37,1.212,side*7.698,1.212,0x94a0ac);
   span(side*7.69,1.211,side*7.795,.847,edge,M.lamp,1);
   span(side*7.793,.85,side*7.791,-.58,0x293558);
   span(side*7.791,-.58,side*6.2,-1.068,0x313b53);
   span(side*7.794,-.33,side*7.794,-.51,pal.primary,M.lamp);
   span(side*7.17,.141,side*7.22,.328,0x121e39);
   span(side*7.308,.855,side*7.331,.98,curve===-side?0xffbd2b:edge,M.lamp,1);
   if(curve===-side){
      span(side*7.147,.174,side*7.258,.784,0xffbb17,M.apex,.44,uv);
      if(!fork&&section&&s<section.start+11&&index%2===0)near.block(f,side*7.29,.683,0,.266,1.729,.198,0xffaa06,M.lamp)
   }
   // Low plastic lane dividers. Their tapered shoulders are traversable.
   const u=side*2.4;
   if(!joint){
   span(u-side*.122,.008,u-side*.067,.091,0x94a6be);
   span(u-side*.067,.091,u+side*.067,.091,0xcbd8ea);
   span(u+side*.067,.091,u+side*.122,.008,0x576289);
   if(!fork&&index%5===0){
     near.block(f,side*7.55,.453,0,.928,1.811,.191,steel);
     near.block(f,side*7.129,.685,0,.149,.839,.27,edge,M.beacon,1);
     const bend=max(abs(r.bend(s-8)),abs(r.bend(s+8)));
     near.block(f,side*(7.496+step(.021,.027,bend)*.411),1.338,0,.74,.091,.25,edge,M.beacon,0);
     for(let x of [2.4,6.35])near.block(f,side*x,.021,0,.678,.023,.064,0x202945)
   }
   }
   if(!fork&&index%8===0&&!joint&&!r.nearLoop(s,3)){
     // Give the chase camera extra room across the outside of steep bends.
     const curve=max(abs(r.bend(s-8)),abs(r.bend(s)),abs(r.bend(s+8)),abs(r.bend(s+14)));
     const x=7.61+step(.014,.026,curve)*1.45;
     if(x>7.72)m.beam(p(side*7.501,.373),p(side*x,.612),.371,.369,steel);
     railBeacon(m,near,f,side,x,pal,edge);
   }
   if(index%4===0&&!tunnel&&!joint){
     m.block(f,side*6.55,-1.02,0,.873,.67,.913,navy);
     m.block(f,side*6.63,-1.36,0,.566,.104,.586,edge,M.lamp)
   }
 }
 if(tunnel){
   const glaze=pal.id===2||pal.id===6||pal.id===8,sections=glaze?16:12;
   for(let k=0;k<sections;k++){
     const a=k*PI/sections,b=(k+1)*PI/sections,R=10.56;
     const c=pal.id===2?0x103858:0x162144;
     if(glaze){
       railSpan(glass,f,g,R*cos(a),R*sin(a)-.75,R*cos(b),R*sin(b)-.75,0x2270b5,M.pane,0,[[s,0],[t,0],[t,1],[s,1]])
     }else span(R*cos(a),R*sin(a)-.75,R*cos(b),R*sin(b)-.75,k%3?tint(c,1.15):c,M.awning,k,[[s,0],[t,0],[t,1],[s,1]]);
     if(glaze?(k===1||k===5||k===11||k===15):k%2===1){
       span((R-.22)*cos(a),(R-.22)*sin(a)-.75,(R-.22)*cos(a+.02),(R-.22)*sin(a+.02)-.75,k%4===1?pal.primary:pal.secondary,M.lamp,1);
     }
     if(index%(pal.id===2?9:6)===0){
        const rib=v=>p((R-.39)*cos(v),(R-.39)*sin(v)-.75);
        m.beam(rib(a),rib(b),.616,.444,steel,0,0,f.b);
        if(k%3===1||index%18===0)m.beam(mad(rib(a),f.b,.338),mad(rib(b),f.b,.338),.135,.125,k%3?pal.primary:pearl,M.lamp,1,f.b);
        if(k%2===1)near.block(f,(R-.6)*cos(a),(R-.6)*sin(a)-.75,0,.498,.297,.831,0x6394b3)
     }
   }
 }
 if(!joint&&!fork&&!r.alternate&&index%24===0&&!r.nearLoop(s,12)&&f.u[1]>.51){
    const base=pal.base;
    const ground=frame([f.p[0],base,f.p[2]],unit([f.r[0],0,f.r[2]]),Y,unit([f.b[0],0,f.b[2]]));
    let canBuild=true;
    for(let q=0;q<r.length;q+=9){
     if(min(abs(q-s),r.length-abs(q-s))<33)continue;
     const pt=r.frames[q].p;
     if(pt[1]<f.p[1]&&hypot(pt[0]-f.p[0],pt[2]-f.p[2])<22){canBuild=false;break}
    }
    if(canBuild)for(const g of r.branches){
       for(let j=g.start;j<g.end;j+=6){
         const p=g.path.frames[j].p;
         if(p[1]<f.p[1]&&hypot(p[0]-f.p[0],p[2]-f.p[2])<23){canBuild=false;break}
       }
    }
    if(canBuild){
      m.block(f,0,-1.55,0,15.193,1.28,2.21,steel);
      for(const side of [-1,1]){
       const post=pos(ground,side*3.2,0),upper=p(side*3.2,-2);
       const q=pal.id===4?mad(upper,Y,-19):post;
       m.beam(q,upper,1.987,2.37,0x2a2f49);
       m.beam(mad(q,f.r,side*1.24),mad(upper,f.r,side*1.24),.26,.26,pal.primary,M.lamp);
       m.beam(mad(upper,Y,-5.6),p(side*6.8,-1.84),1.023,1.19,steel)
      }
    }
 }
}
// Copy the road's four exact vertices (and the same diagonal). LEQUAL
// overlays ink without a second height field, including where the approach
// pitches, twists or narrows. The fragment shader clips the strip at its UVs.
function paintBoosts(m,r,s,t,l,h){
 const source=m.count-4,v=m.v;
 const print=(x,w,at,length,c,jump=false)=>{
   const left=x-w/2;
   if(l>=left+w+.09||h<=left-.09)return;
   const a=(l-left)/w,b=(h-left)/w,y=(s-at)/length,z=(t-at)/length;
   const corner=i=>v.slice((source+i)*13,(source+i)*13+3);
   m.quad(corner(0),corner(1),corner(2),corner(3),c,M.boost,jump?0:w,[[a,y],[a,z],[b,z],[b,y]])
 };
 for(const q of r.pads)if(t>q.s&&s<q.s+q.len){
   print(q.x,q.width,q.s,q.len,r.meta.id===3?0x00eaff:0x16f4be)
 }
 for(const j of r.flights)if(t>j.s-17&&s<j.s-1){
   for(const x of lanes)print(x,3.832,j.s-17,16,0xff8d13,true)
 }
}
// Keep all solid hardware below the running surface. The inset markings
// terminate at the open edge and the directional lights stay outboard.
function jumpLip(m,f,pal,launch){
 const dir=launch?1:-1,c=launch?0xffb12b:0x4affdb;
 const p=(x,y,z=0)=>pos(f,x,y,dir*z);
 m.quad(p(-7.24,0),p(7.24,0),p(6.201,-1.07),p(-6.201,-1.07),0x1a243f);
 m.block(f,0,-.681,.091*dir,12.711,.473,.223,steel,M.metal);
 for(const side of [-1,1]){
   const u=x=>x*side;
   m.quad(p(u(6.2),-1.067),p(u(7.24),0),p(u(7.798),-.58),p(u(7.23),-.923),0x263456,M.gun);
   m.quad(p(u(7.15),0),p(u(7.368),1.214),p(u(7.698),1.214),p(u(7.792),-.58),steel,M.metal);
   m.block(f,u(7.498),.462,-.018*dir,.268,1.128,.097,side<0?pal.primary:pal.secondary,M.beacon,2);
   for(let i=0;i<9;i++){
     const x=.56+i*.717,z=-.017;
     m.quad(p(u(x-.253),-.111,z),p(u(x+.256),-.111,z),p(u(x+.166),-.319,z),p(u(x-.348),-.319,z),c,M.beacon,0);
     if(i>=4){
       m.quad(p(u(x-.262),.009,.03),p(u(x+.223),.009,.03),p(u(x+.326),.009,.264),p(u(x-.16),.009,.264),c,M.beacon,0)
     }
   }
 }
}
function flightGuide(m,q,side,pal,k){
 const x=side*8.643,c=k%2===0?pal.primary:0xffc74d;
 const u=(h,y,z=0)=>pos(q,x+side*h,y,z);
 const panel=[u(-.217,-.157),u(0,.957),u(.396,.631),u(.361,-.339),u(.038,-.971)];
 m.plate(panel,q.b,.339,steel,M.metal);
 m.tri(u(-.143,-.132,.179),u(.034,.789,.179),u(.239,.097,.179),c,M.beacon,2);
 m.tri(u(.239,.097,.179),u(-.143,-.132,.179),u(.064,-.748,.179),c,M.beacon,2);
 m.beam(u(.183,.689),u(.582,.99),.092,.127,c,M.lamp);
 m.beam(u(.154,-.617),u(.67,-1.296),.139,.164,c,M.lamp);
 for(let i=0;i<3;i++){
   const z=-.498-.428*i;
   m.block(q,x,.023,z,.163,.085,.26,c,M.lamp,1+i)
 }
}
function ramp(m,r,j){
 const f=r.at(j.s-(r.junction(j.s-40,10)?18:40)),pal=r.meta;
 const P=(x,y,z)=>pos(f,x,y,z);
 signBoard(m,f,0,8.855,0,10,2.269,51,0xffd62e,navy,pal.primary);
 for(let side of [-1,1]){
   m.beam(P(8.29*side,-1),P(8.29*side,9),.538,.68,steel);m.beam(P(8.29*side,9),P(4.91*side,9),.662,.51,steel);
   m.beam(P(8*side,1.5),P(8*side,8.956),.134,.121,0xffcd3f,M.lamp);
   for(let k=0;k<8;k++){
     const q=k/7,s=j.s+j.span*q;
     const F=ridePose(r,{s,x:0,yaw:0}).ch;
     flightGuide(m,F,side,pal,k)
   }
 }
 const end=r.surface(j.s+j.span+8);
 for(let d of [-1,1]){
   const p=(x,h,z=0)=>pos(end,d*x,h,z),accent=d<0?pal.primary:pal.secondary;
   m.plate([p(8.21,-1),p(8.39,5.87),p(9.69,9.43),p(9.89,3.84),p(9.227,-1)],end.b,.687,steel,M.metal);
   m.beam(p(8.39,.11,.373),p(8.697,5.722,.373),.178,.208,accent,M.lamp);
   m.beam(p(8.709,5.688,.373),p(9.66,8.657,.373),.166,.186,0x48fed2,M.lamp);
   for(let i=0;i<5;i++){
     const y=.696+i*1.071;
     m.beam(p(8.579+i*.067,y,.393),p(9.162+i*.121,y+.287,.393),.143,.36,0x57ffe2,M.beacon,1)
   }
   m.tri(p(9.08,5.99,.412),p(9.61,7.662,.412),p(9.73,5.517,.412),0x66ffe1,M.beacon,3);
   m.block(end,d*9.686,9.42,0,.473,.462,.574,accent,M.lamp,2)
 }
}
function driftPortal(m,r,turn){
 const {start,end,dir,size}=turn,ink=0xffc323;
 if(size<42)return;
 let s=start-12;
 if(r.jumpAt(s,27))s=start+13;
 if(r.junction(s,42)||r.jumpAt(s,19)||s<26||r.nearLoop(s,17))return;
 const f=r.surface(s);
 // Banked, self-contained gantry. Joints outside the racing lines.
 const tight=between(s/r.length,r.meta.tunnels)||between(s/r.length,r.meta.arches);
 const h=tight?6.87:7.427;
 const p=(x,y,z=0)=>pos(f,x,y,z);
 if(!tight){
    for(let d of [-1,1]){
      m.beam(p(d*7.946,.454),p(d*8.43,h-1.142),.243,.325,steel);
      m.beam(p(d*8.43,h-1.142),p(d*6.55,h+.05),.334,.44,navy);
      m.beam(p(d*8.35,h-1.253,.139),p(d*6.549,h-.095,.139),.084,.12,ink,M.lamp);
      m.beam(p(d*7.99,.58,.126),p(d*8.407,h-1.488,.126),.069,.119,ink,M.lamp,3);
      m.block(f,d*5.214,h,0,2.92,.329,.43,steel);
      m.block(f,d*6.048,h,.27,1.363,.079,.069,pearl,M.lamp)
    }
 }else m.block(f,0,h,-.071,15.38,.319,.271,steel);
 const accent=0xffc120,plate=0x141627;
 signBoard(m,f,0,h,0,6.296,1.571,53,ink,plate,accent);
 for(let d of [-1,1])signBoard(m,f,d*4.485,h,0,2.264,.669,dir>0?49:50,ink,plate);
 for(let i=0;i<3;i++){
   const a=s+1.98*i;
   if(r.jumpAt(a)||r.pads.some(p=>p.s-1<a&&a<p.s+p.len+.91))continue;
   for(let d of [-1,1]){
     const q=r.surface(a),c=i?0xffb523:pearl;
     m.block(q,4.209*d,.063,0,3.009,.024,.192,c,M.lamp);
     m.block(q,1.435*d,.062,0,1.302,.024,.184,c,M.lamp)
   }
 }
}
function trackSignals(m,course,i,s){
 const pal=course.meta,f=course.surface(s);
 if(pal.id===5&&s<131||course.junction(s,36)||course.jumpAt(s,49)||course.nearLoop(s,12)||s<34||s>course.length-29)return;
 const tunnel=between(s/course.length,pal.tunnels);
 const q=course.bend(s+12),drift=course.driftAt(s+6);
 if(abs(q)>.0048){
   const side=q<0?1:-1;
   const p=pos(f,side*(9.811+step(.015,.023,abs(q))*.859),2.531),face=tilted(frame(p,f.r,f.u,f.b),0,-side*.769);
   signBoard(m,face,0,0,0,4.67,1.22,q>0?49:50,drift?0xffc739:pal.id===1?0xffcb52:pal.primary,navy);
   const pole=9.88+step(.015,.023,abs(q))*.859;
   m.block(f,side*pole,1.43,0,.215,2.86,.219,steel);
   m.beam(pos(f,side*7.81,.14),pos(f,side*pole,.848),.16,.163,steel)
 }else if(!tunnel&&i%3===0){
   const side=i%2?1:-1,P=pos(f,side*12.4,3.5);
   m.block(f,side*12.64,1.1,0,.54,4.475,.737,steel);
   signBoard(m,tilted(frame(P,f.r,f.u,f.b),0,-side*.775),0,0,0,7.31,2.31,[42,pal.id>4?56:44+pal.id,54,57][floor(i/3)%4],pearl,navy,pal.secondary)
 }
 if(!tunnel&&pal.id!==1&&i%4===1)for(let d of [-1,1]){
   const p=(x,y)=>pos(f,x*d,y);
   m.beam(p(8.32,-1.36),p(9.41,6.786),.267,.266,alum);
   m.beam(p(9.41,6.789),p(6.575,7.81),.24,.242,steel);
   m.beam(p(8.76,6.885),p(6.575,7.685),.113,.137,pearl,M.lamp);
 }
}

class World extends Terrain{
 constructor(gpu,route){
   super(gpu,route.meta);
   this.route=route;this.rand=rng(2756+this.pal.id*391);
   // Index the clearance envelope once, including the two outer sheets.
   this.cells=new Map();
   for(const {p} of route.corridor){
     const key=floor(p[0]/72)*1024+floor(p[2]/72);
     if(!this.cells.has(key))this.cells.set(key,[]);
     this.cells.get(key).push(p)
   }
   this.buildRoad();
   this.buildLandscape();
   const first=this.layers.opaque.length;
   this.buildDistricts();
   const last=this.layers.opaque.length;
   buildLandmarks(this);programmeFinish(this);programmeEdges(this);this.cells=null;
   if(this.pal.id>=7&&gpu.drawCopies)this.groupDistricts(first,last)
 }
 buildRoad(){
   const {route:r,pal,gpu}=this;
   const n=ceil(r.length/2.4),joints=r.forks.flatMap(g=>[[g.start,g.start+g.open],[g.end-g.merge,g.end]]);
   for(let off=0;off<n;off+=33){
     const m=new Mesh(),near=new Mesh(),glass=new Mesh();
     for(let k=off;k<min(n,off+33);k++){
       const s=k*r.length/n,t=(k+1)*r.length/n,avg=(s+t)/2;
       if(r.gap(avg))continue;
       const gap=joints.find(([a,b])=>s<b&&t>a);
       if(gap){
          if(s<gap[0])highway(m,near,r,s,gap[0],k,glass);
          if(t>gap[1])highway(m,near,r,gap[1],t,k,glass);
          continue
       }
       highway(m,near,r,s,t,k,glass);
       if(k%8===0)trackSignals(m,r,k/8,s);
       if(k%6===0&&!r.junction(s,25)&&between(s/r.length,pal.arches)&&!r.jumpAt(s,35)&&!r.nearLoop(s,10))archGate(m,r.surface(s),pal,pal.id,k/6);
       if(k%24===0&&!r.junction(s,8)&&!r.jumpAt(s,6)){
         const f=r.surface(s);
         for(let d of [-1,1])this.light(pos(f,7.56*d,1.938),1.98,d>0?pal.primary:pal.secondary,.44)
       }
     }
     this.put(m);this.put(near,.279,'extra');this.put(glass,.61,'window')
   }
   for(const g of r.branches)buildTurnout(this,g);
   for(const node of r.relays)relayPlate(this,node);
   const line=new Mesh();startDetails(line,r);this.put(line);
   this.banners=[40,61,62,43,41].map(id=>{
     const a=new Mesh(),f=r.at(0);
     a.stamp(pos(f,0,8.594,1.54),10.93,2.263,f,id,pearl,true);
     const b=gpu.buffer(a);this.owned.push(b);return b
   });
   for(let j of r.flights){const m=new Mesh();ramp(m,r,j);this.put(m)}
   for(const turn of r.drifts){
     const m=new Mesh();driftPortal(m,r,turn);if(m.count)this.put(m)
   }
   for(const bounds of r.loops){
     const m=new Mesh();
     for(let s=bounds[0];s<=bounds[1];s+=16){
       const f=r.at(s);
       for(let d of [-1,1])coilGuide(m,f,d,pal,(s-bounds[0])/16)
     }
     this.put(m)
   }
 }
 // Keep props clear of every track span, not only of the nearest corner.
 clear(p,rad,height=0,depth=height){
   const reach=rad+13.9,x=p[0],z=p[2],low=p[1]-depth-22,high=p[1]+height+6;
   for(let i=floor((x-reach)/72);i<=floor((x+reach)/72);i++)for(let k=floor((z-reach)/72);k<=floor((z+reach)/72);k++){
     const cell=this.cells.get(i*1024+k);if(!cell)continue;
     for(const q of cell){
       if(q[1]<low||q[1]>high)continue;
       const dx=q[0]-x,dz=q[2]-z;
       if(dx*dx+dz*dz<reach*reach)return false
     }
   }
   return true
 }
 buildLandscape(){
   if(this.pal.id>=7)return longLandscape(this);
   const {pal,rand:r,route}=this,bottom=pal.base;
   const plate=new Mesh();
   if(pal.id!==4){
     plate.quad([-1600,bottom,1700],[1820,bottom,1700],[1820,bottom,-1700],[-1600,bottom,-1700],[0x104071,0x34648c,0x062942,0xff6722,0,0xbc8ea7,0x0394a2][pal.id],M.ocean);
     this.put(plate,1,'base')
   }
   if(pal.id===0){
    const m=new Mesh();wheelStructure(m,[-128,37,-171],74,.289,pal);this.put(m);
    const a=new Mesh();loopVista(a,[77,64,-164],49,-.354,pal,-.52);this.put(a);
    const b=new Mesh();wheelStructure(b,[581,78,245],79,-1.29,pal);this.put(b);
    const q=new Mesh();loopVista(q,[196,66,284],76,.47,pal,.55);this.put(q)
   }
   if(pal.id===1){
    const m=new Mesh();
    toriiTower(m,[136,-33,-249],2.48,r);toriiTower(m,[-25,53,-347],2.76,r);
    this.put(m);
    for(let i=0;i<11;i++){
      const a=route.at(r(0,route.length)),u=pos(a,r()<.5?-93:93,0),k=r(1.45,3.26);
      if(this.clear(u,k*17,k*40,k*23)){
        const m=new Mesh();toriiTower(m,u,k,r);this.put(m)
      }
    }
   }
   const xs=route.plan.map(q=>q[0]),zs=route.plan.map(q=>q[1]);
   const sX=min(...xs)-380,eX=max(...xs)+380,sZ=min(...zs)-380,eZ=max(...zs)+380;
   const span=180;
   for(let x=sX;x<eX;x+=span)for(let z=sZ;z<eZ;z+=span){
     const m=new Mesh(),cnt=[13,5,4,6,5,4,5][pal.id];
     for(let j=0;j<cnt;j++){
       const u=x+r(0,span),v=z+r(0,span),w=r(14,45),d=r(15,44),high=r(route.low-25,route.high+33);
       const p=[u,high,v];
       const reach=pal.id===1?w*1.18:pal.id===3?w*1.06:max(w,d)*.771;
       if(!this.clear(p,reach,pal.id===3?91:28,high-bottom))continue;
       if(pal.id===0){
         if(r()<.204)portTower(m,u,v,w,d,bottom,high-bottom,pal,r);
         else tower(m,u,v,w,d,bottom,high-bottom,pal,r,r()>.848?1:0)
       }else if(pal.id===1){
         const col=r()>.5?0x93557a:0x643d61;
         m.cyl([u,(high+bottom)/2,v],Y,w*1.24,high-bottom,10,col,M.rockface,0,w*.55,false);
         m.cyl([u,high,v],Y,w*.561,w*.139,9,0x924e74,M.rockface,0,w*.39,false);
         if(r()>.64)floweringTree(m,p,r,2.245,true)
       }else if(pal.id===2){
         m.cyl([u,(high+bottom)/2,v],Y,w*.81,high-bottom,9,0x195078,M.rockface,0,w*.36,false);
         crystal(m,p,r,r(10,33),2)
       }else if(pal.id===3){
         m.cyl([u,(high+bottom)/2,v],Y,w*.83,high-bottom,8,0x642938,M.rockface,0,w*.6,false);
         if(r()>.4)smokestack(m,u,v,high-2,r(22,85),w*.284,pal);
         for(let k=0;k<3;k++){
           const a=r(0,TAU),point=add(p,[cos(a)*w*.44,.19,sin(a)*w*.44]);
           m.beam(point,[point[0]*1.03,bottom,point[2]*1.035],r(.6,2.75),r(.8,2.23),0xff6716,M.lamp,k+1)
         }
       }else if(pal.id===4){
         p[1]+=r(-124,197);
         if(this.clear(p,w,w))asteroid(m,p,r(7,36),r,pal)
       }else if(pal.id===5){
         if((abs(u-32)<127&&v>-572&&v<60)||(u>-292&&u<-110&&v>-486&&v< -122))continue;
         const k=w*.716;
         const y=high*.716-r(28,66),a=[u,y,v];
         if(this.clear(a,k*1.27,33,y-bottom))cloudPillar(m,a,k,bottom,pal,r)
       }else{
         if(hypot(u-194,v+404)<163)continue;
         const k=w*1.35;
         const y=high*.81+sin(u/97)*47,a=[u,y,v];
         if(this.clear(a,k*1.16,25,y-bottom))karst(m,a,k,bottom,r,false)
       }
     }
     this.put(m,1.1,'vista')
   }
 }
 buildDistricts(){
   if(this.pal.id>=7)return longDistricts(this);
   const {route:r,pal,rand}=this,bottom=pal.base;
   for(let off=0;off<r.length;off+=108){
     const m=new Mesh(),near=new Mesh();
     for(let i=off;i<min(off+108,r.length);i+=18){
       if(r.jumpAt(i,18)||r.nearLoop(i,23)||between(i/r.length,pal.tunnels)||r.at(i).u[1]<.6)continue;
       const f=r.at(i);
       for(let side of [-1,1]){
         const top=pos(f,side*rand(20,42),rand(-24,12)),p=pos(f,side*rand(35,84),rand(-14,42));
         const idx=i/18;
         if(pal.id===0){
           if(idx%3===0&&this.clear(top,10,6,top[1]-bottom))tower(m,top[0],top[2],rand(11,18),rand(9,16),bottom,top[1]-bottom,pal,rand,1);
           if(idx%7===0&&!between(i/r.length,pal.arches)){
             const a=pos(f,side*13,.34);
             if(!this.clear(a,.6,16,4))continue;
             near.block(f,side*13,4.48,0,.197,13.8,.213,alum);
             const pp=pos(f,side*14.98,9.576);
             near.panel(pp,4.14,2.785,f,idx%2?pal.primary:pal.secondary,M.flag);
             near.stamp(mad(pp,f.b,.35),3.5,1.55,f,36,navy)
           }
         }else if(pal.id===1){
           const foot=pos(f,side*rand(21,27),rand(-6,1));
           if(this.clear(foot,5.5,16,foot[1]-bottom)){
             m.cyl([foot[0],(foot[1]+bottom)/2,foot[2]],Y,11.6,foot[1]-bottom,9,0x5e354b,M.rockface,0,7.86,false);
             floweringTree(m,foot,rand,rand(.97,1.437))
           }
           if(idx%4===1&&this.clear(p,11,1,p[1]-bottom)){
              m.cyl([p[0],(p[1]+bottom)/2,p[2]],Y,12,p[1]-bottom,9,0x654758,M.rockface,0,8,false);
              const q=add(p,[4,0,6]);
              waterCurtain(m,q,bottom,7.2,idx,false)
           }
         }else if(pal.id===2){
           if(idx%4===0&&this.clear(p,11,10,34))jelly(m,p,rand(3,8),rand);
           if(idx%2&&this.clear(top,17,27,11))crystal(m,top,rand,rand(4,14),2);
           if(idx%12===0&&side===1){
             const a=pos(f,-28,28,-51),fish=new Mesh();
             // Include the full swim and both wing tips in the clearance.
             let rises=0;while(!roadFree(this,a,34,10,11)&&rises++<18)a[1]+=9;
             if(rises>18)continue;
             manta(fish,O,21.3,atan2(f.b[0],f.b[2])-.46);
             this.dynamic(fish,a,t=>tilted(frame(add(a,[sin(t*.27)*16,2.2*cos(t*.66),sin(t*.19)*13])),.043*cos(t*.8),0,.15*sin(t*.89)),1)
           }
         }else if(pal.id===3){
           if(idx%5===1&&this.clear(p,15,42,p[1]-bottom))smokestack(m,p[0],p[2],bottom,p[1]-bottom,rand(5,11),pal);
           if(idx%7===0&&side===-1&&this.clear(top,19,23,26)){
             const gear=new Mesh();turbine(gear,O,18,pal);const a=atan2(f.b[0],f.b[2])-.7;
             this.dynamic(gear,top,t=>tilted(frame(top),0,a,t*.372),.78)
           }
           if(idx%3===0){
             const A=pos(f,side*15,-12),B=pos(r.at(i+52),side*15,-12);
             if(this.clear(A,1.37,6,6)&&this.clear(B,1.37,6,6))m.rod(A,B,2,0x773648,M.flat,10)
           }
         }else if(pal.id===4){
           if(idx%2===0&&this.clear(p,15,21,21)){
             const rock=new Mesh();asteroid(rock,O,rand(3,13),rand,pal);
             this.dynamic(rock,p,t=>tilted(frame(p),t*.13,i*.128+t*.05,0),.79)
           }
           if(idx%17===1&&side===1&&this.clear(p,26,26,26)){
             const ring=new Mesh();loopVista(ring,p,23,.45,pal,i);this.put(ring,.89)
           }
         }else if(pal.id===5){
           if(i>120&&i<1400)continue;
           if(idx%4===1&&this.clear(top,7.6,29,top[1]-bottom))inductor(m,top,5,bottom,i,pal);
           if(idx%9===2&&this.clear(p,15,32,p[1]-bottom))cloudPillar(m,p,12,bottom,pal,rand)
         }else{
           if(hypot(p[0]-194,p[2]+404)<137)continue;
           const radius=rand(8.8,19);
           if(idx%4===0&&this.clear(p,radius*1.31,18,p[1]-bottom)){
             karst(m,p,radius,bottom,rand,true);
             // Only every fourth station has a broad cliff. Use alternate
             // cliffs for streams, without changing the district's RNG.
             if(idx%8===4&&this.clear(p,radius*1.66,18,p[1]-bottom)){
               const delta=sub(f.p,p);
               streamFall(m,p,radius,bottom,rng(3571+i*33+side),atan2(delta[0],delta[2]))
             }
           }
           if(idx%7===3&&this.clear(top,5.7,9,top[1]-bottom))karst(near,top,5.55,bottom,rand,true)
         }
       }
     }
     this.put(m,.79,'vista');this.put(near,.47,'extra')
   }
 }
 drawScene(cam,t,detail,lap,finish=false,sky=null,blackout=0){
   this.draw(cam,t,detail,true,sky,blackout);
   const id=stageMessage(this.route,this.field?.a.s||0,lap,finish);
   if(visible(cam,this.banners[id].p,25,this.pal.far))this.gpu.draw(this.banners[id])
 }
}
function showroom(gpu){
 const pal={...tracks[0],ambient:0x737989,low:0x76578c,mid:0x233a77,high:0x06162f,fog:0x35436c,far:340,sun:[-.18,.312,-1],sunTint:0x6dd9ff};
 const scene=new Terrain(gpu,pal),r=rng(831);
 const m=new Mesh();m.cyl([0,-.35,0],Y,4.82,.7,128,0x18233a,M.stage);
 m.ring(O,Y,4.85,.092,.037,128,0x153855,M.metal);
 for(let i=0;i<16;i++){
   const angle=TAU*i/16,q=tilted(frame(),0,angle);
   m.ring([0,.016,0],Y,4.852,.062,.028,9,i%4?0x14a6de:0xd0eff7,M.lamp,0,angle+.013,TAU/16-.026);
   for(const d of [-1,1]){
     const p=pos(q,.21*d,.007,3.822);
     m.cyl(p,Y,.077,.021,10,0x08121e);
     m.cyl(mad(p,Y,.011),Y,.051,.017,6,alum,M.metal);
     m.cyl(mad(p,Y,.022),Y,.026,.006,6,0x060c17)
   }
 }
 m.ring([0,-.055,0],Y,5.013,.243,.201,128,steel);
 m.ring([0,-.194,0],Y,5.21,.069,.137,128,0x22779e,M.lamp);
 scene.floor=gpu.buffer(m);scene.owned.push(scene.floor);
 // The pit overlooks the night port. Sky geometry stays in a separate camera
 // so the turntable can be orbited without rotating the city or the UI.
 const city=new Mesh();
 for(let j=0;j<72;j++){
   const x=r(-223,216),z=r(-240,-98),w=r(6.5,18),h=r(13,109);
   tower(city,x,z,w,w*.81,-64,h,pal,r,j%9===0?1:0)
 }
 scene.put(city);
 const wheel=new Mesh();wheelStructure(wheel,[-38,16,-104],18,.35,pal);scene.put(wheel);
 const ring=new Mesh();loopVista(ring,[53,19,-114],28,-.26,pal,-.61);scene.put(ring);
 const bridge=new Mesh();
 for(let j=0;j<2;j++){
   const trackAt=x=>[x,6.2+j*2+9.3*sin(x*.029+j*2.5),-68+j*11+8.39*sin(.052*x+j)];
   // Faint moving windows in the soft-focus plate. Each car follows its
   // own section of the two inclined lines, including their vertical bend.
   const direction=j?-1:1,ink=j?0x3ee9ff:0xf63c7c;
   for(let k=0;k<3;k++){
     const carriage=shuttleBody(k===0,k===2,ink);
     scene.dynamic(carriage,null,t=>{
       const x=(mod(t*(j?10.13:7.81)+(j?76:135),285)-142-k*9.731)*direction;
       if(abs(x)>128)return null;
       const p=trackAt(x),tangent=sub(trackAt(x+direction*2.6),trackAt(x-direction*2.6));
       return facing(mad(p,Y,.834),tangent)
     },.67)
   }
   const points=[];
   for(let i=-35;i<=35;i++){
     points.push(trackAt(i*4))
   }
   for(let i=1;i<points.length;i++){
     let a=points[i-1],b=points[i];bridge.beam(a,b,5.28,1.3,0x141934);
     for(let h of [-.15,.79])bridge.beam(add(a,[0,h,2.89]),add(b,[0,h,2.89]),.156,.133,j?0x4de4ff:0xff3a79,M.lamp);
     if(i%6===0){
       bridge.box(mad(a,Y,-21.7),1.448,42,1.311,0x16233a);
       bridge.box(mad(a,Y,-1.47),3.814,1.213,4.89,0x263d59);
       for(let d of [-1,1])bridge.beam(add(a,[0,-4,.7]),add(a,[d*5.3,-1.25,.7]),.54,.55,0x254073)
     }
     for(let k=0;k<3;k++){
       const c=lerp(a,b,k/3);
       bridge.box(add(c,[0,.997,2.664]),.087,.975,.083,0x709bb9);
       if(k===0&&i%2===1)bridge.box(add(c,[0,1.42,2.689]),.27,.128,.14,0xffbd2a,M.lamp)
     }
     bridge.beam(add(a,[0,1.446,2.669]),add(b,[0,1.446,2.669]),.058,.057,0xc7edf8,M.lamp)
   }
 }
 scene.put(bridge);
 const wall=new Mesh();
 for(let d of [-1,1]){
   // Segmented overhead fixtures leave the centre of the skyline open.
   const q=(x,y,z)=>[x*d,y,z];
   for(let k=0;k<3;k++){
     const x=11.94+k*6.4,z=-19.2-k*5.47;
     wall.beam(q(x,-1.9,z),q(x+.33,9.41,z),.451,.682,0x13213a,M.gun);
     wall.beam(q(x-.12,7.54,z+.38),q(x-3.37,10.77,z+.38),.43,.39,steel);
     wall.beam(q(x-.12,7.411,z+.69),q(x-3.37,10.633,z+.69),.108,.077,0x6bc5ec,M.lamp);
     for(let j=0;j<6;j++){
       const p=q(x-.328,2.993+.129*j+.11*k,z+.161);
       wall.box(p,.262,.082,.26,k%2?0xff813a:0x1aabf6,M.lamp)
     }
   }
   for(let j=0;j<6;j++){
     const x=d*(9.85+11.01*j);
     wall.box([x,-1.24,-23],.39,8.2,.42,navy);
     wall.box([x,-.54,-22.692],.094,6.4,.127,j%2?0x4589bc:0x324b70,M.lamp);
   }
 }
 for(let i=-12;i<=12;i++){
  wall.box([i*2.44,-.37,-12],.24,2.863,.299,steel);
  if(i%3===0)wall.box([i*2.44,.88,-12],.21,.29,.31,0x9bedff,M.lamp)
 }
 wall.box([0,.64,-12],61,.122,.33,0x26334e);
 wall.box([0,.57,-11.82],61,.048,.12,0x4dcbff,M.lamp);
 wall.box([0,.072,-12],61,.081,.33,0x334054);
 // At the elevated inspection angle the near parapet spans both sides
 // of the turntable. Keep the service galleries visible below the railing.
 wall.box([0,-2,-12],61,3.3,.33,navy);
 for(let j=-10;j<10;j++){
   const x=(j+.5)*2.44;
   wall.box([x,-1.915,-11.779],2.17,2.31,.184,0x1d3047,M.gun);
   wall.box([x,-1.758,-11.628],1.984,1.628,.177,0x080f22);
   for(let k=0;k<5;k++){
     const y=-1.169-k*.288;
     wall.box([x,y,-11.499],1.918,.143,.155,0x375778,M.gun);
     wall.box([x,y+.057,-11.411],1.849,.032,.012,0x396784,M.lamp)
   }
   wall.box([x-.712,-.65,-11.519],.443,.102,.137,j%4?0x276d9d:0xff853d,M.lamp);
   wall.box([x+.143,-2.882,-11.619],1.616,.069,.148,0x235581,M.lamp)
 }
 wall.box([0,-3.332,-11.503],61,.061,.075,0x266d9a,M.lamp);
 scene.put(wall);
 return scene
}

// The opening is a real Y with two separate decks and a flexible expansion
// joint. Only the outside rail of each arm is present until they clear.
function turnoutJoint(world,g,j){
 const road=world.route,m=new Mesh(),detail=new Mesh();
 const {side,root,sign,main}=j,steps=ceil(main/1.257);
 // One shared seam per cross section. Both meshes reference the exact
 // same vertices, even when entering on a steep camber. Once there is
 // space for two full-width roads each deck continues on its own.
 const sample=(t,branch,flank=side)=>{
   const s=root+sign*main*t,base=road.at(s),f=(branch?g.path:road).at(s);
   const inner=branch?-flank:flank;
   const width=fanOffset(t),offset=width*.5+forkThreshold*(1-step(.11,.742,t));
   const shared=pos(base,flank*offset),factor=step(14.51,branchWidth,width);
   const seam=lerp(shared,pos(f,inner*7.24),factor);
   const back=mad(seam,unit(lerp(base.u,f.u,factor)),-1.068);
   const x=dot(sub(seam,f.p),f.r);
   return {s,f,x,seam,back}
 };
 // The centre tongue of a three-way turnout shares both seams. Its top
 // is a single deck, with paint and no fence or nose in either opening.
 if(g.other){
   let old=[sample(0,false,-1),sample(0,false,1)];
   for(let k=1;k<=steps;k++){
     const next=[sample(k/steps,false,-1),sample(k/steps,false,1)];
     const [a,b]=sign>0?[old,next]:[next,old];
     const q=road.driftAt((a[0].s+b[0].s)*.5);
     m.quad(a[0].seam,b[0].seam,b[1].seam,a[1].seam,0x6a82aa,M.road,10*q,[a[0],b[0],b[1],a[1]].map(v=>[v.x,v.s]));
     m.quad(a[0].back,a[1].back,b[1].back,b[0].back,steel);
     for(let i of [0,1]){
       const stripe=(v,x)=>pos(v.f,v.x+(i?-x:x),.027);
       m.quad(stripe(a[i],.02),stripe(b[i],.02),stripe(b[i],.191),stripe(a[i],.191),0xffbe31,M.lamp,1)
     }
     old=next
   }
 }
 for(const branch of g.triple?[true]:[false,true]){
   const inner=branch?-side:side,r=branch?g.path:road;
   let last=sample(0,branch);
   for(let k=1;k<=steps;k++){
     const next=sample(k/steps,branch);
     const a=sign>0?last:next,b=sign>0?next:last;
     highway(m,detail,r,a.s,b.s,k,null,{side:inner,lo:a.x,hi:b.x,a,b},branch?g.color:0);
     const edge=(v,w)=>mad(lerp(v.seam,pos(v.f,-inner*7.24),w/max(4,7.24+inner*v.x)),v.f.u,.027);
     m.quad(edge(a,.019),edge(b,.019),edge(b,.188),edge(a,.188),branch?g.color:0xffbd28,M.lamp,1);
     if(k%6<4)m.quad(edge(a,.29),edge(b,.29),edge(b,.394),edge(a,.394),pearl,M.lamp);
     last=next
   }
 }
 world.put(m);if(detail.count)world.put(detail,.46,'extra')
}
function laneSignal(m,r,s,t,x0,x1,ink){
 const n=ceil(abs(t-s)/1.42);
 for(let k=0;k<n;k++){
   const a=mix(s,t,k/n),b=mix(s,t,(k+1)/n);
   if(r.jumpAt(a,5)||r.jumpAt(b,5)||r.pads.some(q=>a<q.s+q.len&&b>q.s))continue;
   const f=r.surface(a),g=r.surface(b);
   m.quad(pos(f,x0,.058),pos(g,x0,.058),pos(g,x1,.058),pos(f,x1,.058),ink,M.lineGuide,0,[[a,0],[b,0],[b,1],[a,1]])
 }
}
function turnoutDoor(world,g){
 const r=world.route,f=r.at(g.start-16),d=g.side,ink=g.color;
 const m=new Mesh(),p=(x,y,z=0)=>pos(f,x*d,y,z);
 // Two lane colours and a chevron stay legible when the track is banked.
 for(let side of [-1,1]){
   const q=side===1?ink:g.other?.color||0xffbf31;
   m.beam(p(side*8.817,.14),p(side*9,5.36),.586,.795,steel);
   m.beam(p(side*9,5.36),p(side*6.68,7.68),.779,1.09,steel);
   m.beam(p(side*8.71,1.49,.441),p(side*8.837,5.277,.441),.178,.169,q,M.lamp);
   for(let i=0;i<3;i++)m.beam(p(side*(8.88-i*.602),5.52+i*.62,.575),p(side*(8.61-i*.602),5.79+i*.62,.575),.292,.154,q,M.lamp);
   m.block(f,side*8.71,.051,0,2.58,.573,2.017,navy);
   m.block(f,side*8.71,1.39,0,.954,.174,1.251,alum)
 }
 m.block(f,0,7.358,0,13.896,1.629,1.066,navy);
 m.block(f,0,8.283,0,13.662,.244,1.097,steel);
 if(g.other){
   signBoard(m,f,0,7.343,.52,3.568,1.077,53,0xffca36,navy,0xffbc19);
   laneSignal(m,r,g.start-68,g.start,-1.74,1.74,0xffbd28);
   for(const v of [g,g.other]){
     signBoard(m,f,4.13*v.side,7.343,.52,3.569,1.077,58,v.color,navy,v.color);
     signBoard(m,f,6.42*v.side,7.343,.52,1.214,.638,v.side>0?49:50,v.color);
     laneSignal(m,r,g.start-104,g.start,2.72*v.side,6.295*v.side,v.color);
     for(let i=0;i<5;i++){
       const a=r.surface(g.start-14-i*15.2);
       m.block(a,7.51*v.side,1.81,0,.424,1.346,.436,navy);
       m.block(a,7.51*v.side,2.43,0,.453,.637,.461,v.color,M.lamp);
       world.light(pos(a,7.51*v.side,2.416,.12),1.742,v.color,.57)
     }
   }
   world.put(m);return
 }
 signBoard(m,f,-3.52*d,7.343,.52,4.93,1.077,53,0xffca36,navy,0xffbc19);
 signBoard(m,f,2.216*d,7.343,.52,5.57,1.08,58,ink,navy,ink);
 signBoard(m,f,6.142*d,7.343,.52,1.923,.64,d>0?49:50,ink);
 for(let k=0;k<4;k++){
   const a=r.surface(g.start-13-k*11);
   if(r.jumpAt(g.start-13-k*11,9))continue;
   m.block(a,7.51*d,1.84,0,.437,1.42,.424,steel);
   m.block(a,7.51*d,2.383,0,.483,.638,.472,ink,M.lamp);
   world.light(pos(a,7.51*d,2.383,.12),1.741,ink,.53)
 }
 laneSignal(m,r,g.start-84,g.start,2.72*d,6.295*d,ink);
 world.put(m)
}
function chargeGate(world,r,s,ink,cut){
 const f=r.at(s),m=new Mesh(),detail=new Mesh();
 const p=(x,y,z=0)=>pos(f,x,y,z);
 // Segmented induction coil. Insulators, bus bars, ceramic sleeves,
 // an illuminated timing strip, and two sets of field coils.
 const point=(a,r,z=0)=>p(cos(a)*(r+.92),sin(a)*(r+.92)*.956+.173,z);
 for(let d of [-1,1]){
   m.block(f,d*9.83,.615,0,2.02,2.511,2.889,0x29304c);
   m.block(f,d*9.91,1.315,.156,1.44,.123,2.921,ink,M.lamp);
   for(let k=0;k<4;k++)detail.block(f,d*9.91,.064+.25*k,1.505,1.292,.11,.12,k%2?ink:0x2a4465,k%2?M.lamp:M.flat)
 }
 for(let i=0;i<24;i++){
   const a=i*PI/24,b=(i+1)*PI/24;
   m.quad(point(a,8.76,.786),point(b,8.76,.786),point(b,8.76,-.986),point(a,8.76,-.986),steel);
   m.quad(point(a,8.76,.79),point(b,8.76,.79),point(b,9.87,.79),point(a,9.87,.79),i%6<2?0x364371:navy);
   m.quad(point(a,9.87,.79),point(b,9.87,.79),point(b,9.87,-.98),point(a,9.87,-.98),steel);
   m.quad(point(a,8.76,-.98),point(b,8.76,-.98),point(b,9.87,-.98),point(a,9.87,-.98),navy);
   m.quad(point(a,8.939,.809),point(b,8.939,.809),point(b,9.428,.809),point(a,9.428,.809),ink,M.chargeRing,s,[[i,0],[i+1,0],[i+1,1],[i,1]]);
   m.beam(point(a,8.493,-1.17),point(b,8.493,-1.17),.153,.152,ink,M.lamp,1,f.b);
   if(i%3===0){
     detail.beam(point(a,9.7,.837),point(a,9.7,-1.321),.56,.35,alum,0,0,f.u);
     detail.beam(point(a,8.39,.296),point(a,8.39,-1.4),.347,.4,0x71819e);
     for(let k=0;k<3;k++)detail.beam(point(a+.03*k,9.181,.939),point(a+.03*k+.012,9.181,.939),.569,.096,0x434b61,0,0,f.b)
   }
   if(i%6===2)world.light(point(b,9.12,.918),2.77,ink,.42)
 }
 signBoard(m,f,0,8.938,.997,5.221,1.152,cut?55:59,pearl,navy,ink);
 for(const d of [-1,1]){
   m.block(f,d*4.94,.11,0,4,.054,.136,ink,M.lamp);
   m.block(f,d*.97,.11,0,1.952,.054,.136,ink,M.lamp)
 }
 for(const lane of lanes)laneSignal(m,r,s-10,s-.2,lane-1.865,lane+1.865,ink);
 world.put(m);world.put(detail,.26,'extra')
}
function buildTurnout(world,g){
 const {route}=world,p=g.path;
 turnoutJoint(world,g,g.split);turnoutJoint(world,g,g.join);
 if(!g.secondary)turnoutDoor(world,g);
 const start=g.start+g.split.alt,end=g.end-g.join.alt;
 const count=ceil((end-start)/2.47);
 for(let off=0;off<count;off+=36){
   const m=new Mesh(),detail=new Mesh();
   for(let i=off;i<min(count,off+36);i++){
     const s=mix(start,end,i/count),t=mix(start,end,(i+1)/count);
     if(p.gap((s+t)*.5))continue;
     highway(m,detail,p,s,t,i,null,null,g.color);
     const a=p.surface(s),b=p.surface(t),open=p.junction((s+t)*.5,41);
     for(const d of [-1,1]){
       railSpan(m,a,b,6.28*d,.024,6.095*d,.024,g.color,M.lamp);
       railSpan(m,a,b,6.962*d,-1.05,6.338*d,-2.08,g.color,M.chargeRing,g.start,[[i,0],[i+1,0],[i+1,1],[i,1]]);
       if(!open&&i%5===0){
         m.block(a,d*6.698,-1.458,0,1.728,1.444,.643,navy);
         m.beam(pos(a,d*6.88,-1.21),pos(a,d*3.613,-3.154),.481,.466,steel);
         detail.block(a,d*7.781,.685,0,.518,.867,1.171,g.color,M.lamp)
       }
     }
     if(i%5===0)m.block(a,0,-2.241,0,7.789,1.946,.743,steel);
     if(!open&&i%9===3&&abs(s-g.altGate)>23&&!p.jumpAt(s,49)){
       const d=-Math.sign(a.bend)||1;
       const q=tilted(frame(pos(a,9.205*d,3.33),a.r,a.u,a.b),0,-d*.81);
       m.beam(pos(a,7.71*d,.716),q.p,.364,.33,steel);
       signBoard(m,q,0,0,0,5.484,1.181,d>0?50:49,g.color,navy)
     }
   }
   world.put(m);world.put(detail,.38,'extra')
 }
 for(const j of p.flights)if(j.s>start&&j.s<end){const m=new Mesh();ramp(m,p,j);world.put(m)}
 for(const turn of p.drifts){
   if(turn.start<start+65||turn.start>end-45||abs(turn.start-g.altGate)<81)continue;
   const m=new Mesh();driftPortal(m,p,turn);if(m.count)world.put(m)
 }
 if(!g.secondary)chargeGate(world,route,g.mainGate,0xffbe1f,false);
 chargeGate(world,p,g.altGate,g.color,true);
 buildCrossing(world,g);
 dressDetour(world,g)
}


// Flush amber and ice-blue induction tiles. A matching light mast stays
// outside the guide wall, so there is never solid geometry over the driver.
function relayPlate(world,node){
 const {s,side:d,ink}=node,r=world.route,f=r.at(s);
 const m=new Mesh(),detail=new Mesh(),x=4.46*d;
 const p=(a,h,z=0)=>pos(f,a*d,h,z);
 laneSignal(m,r,s-39,s-6,2.67*d,6.22*d,ink);
 const point=(t,z,y)=>pos(r.surface(s+t),x+z,y);
 const stripe=(a,b,u,v,y,c,material=M.flat)=>{
   m.quad(point(a,u,y),point(b,u,y),point(b,v,y),point(a,v,y),c,material)
 };
 for(let i=-6;i<4;i++){
   stripe(i,i+1,-2.233,2.233,.044,navy);
   for(const sign of [-1,1]){
     stripe(i,i+1,1.88*sign,2.089*sign,.068,ink,M.lamp);
     stripe(i,i+.67,1.55*sign,1.727*sign,.069,i%2===0?pearl:ink,M.lamp)
   }
   if(i%3===0)for(const z of [-1.442,1.442])
     m.quad(point(i,z,.077),point(i+.97,0,.077),point(i+1.88,0,.076),point(i+.84,z,.076),ink,M.lamp)
 }

 for(const k of [-1,1]){
   const q=r.at(s+6*k);
   m.block(q,8.63*d,.48,0,1.95,1.74,1.11,steel);
   m.block(q,8.33*d,1.74,0,.55,1.45,.68,ink,M.lamp)
 }
 m.beam(p(9.03,-1),p(9.03,5.42),1.26,1.62,navy);
 m.beam(p(8.439,.33,.711),p(8.439,5.45,.711),.228,.311,ink,M.lamp);
 m.beam(p(8.811,5.37,0),p(7.08,6.112,0),.912,.986,steel);
 for(let i=0;i<3;i++)m.block(f,(7.712+i*.743)*d,6.533,.53,.528,.242,.286,i<=node.index?ink:0x192335,i<=node.index?M.lamp:M.flat);
 const q=pos(f,d*8.64,4.49,1.03);
 m.cyl(q,f.b,1.827,.554,24,navy);
 m.ring(mad(q,f.b,.301),f.b,1.634,.211,.138,28,ink,M.lamp);
 m.panel(mad(q,f.b,.411),2.416,2.126,f,pearl,M.billboard,d===1?18:19);
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   detail.cyl(pos(f,d*8.64+cos(a)*1.851,4.49+sin(a)*1.851,1.23),f.b,.115,.195,7,alum,M.metal)
 }
 for(let i=0;i<5;i++){
   detail.block(f,d*9.109,2.245-i*.397,.93,.763,.131,.253,steel);
   detail.block(f,d*9.109,2.181-i*.397,1.025,.457,.083,.162,i%2?pearl:ink,M.lamp)
 }
 world.light(mad(q,f.b,.61),3.13,ink,.45);
 world.put(m,.69);world.put(detail,.21,'extra')
}
