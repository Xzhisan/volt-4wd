// Route shows are scenery only. They have no collision volume, never
// capture steering, and use race time so a pause freezes the reveal.
function activeScene(r){
 const a=r.a,g=a.fork;
 if(!a.path||!g||r.finish||a.out)return null;
 const y=forkDistance(g,mod(a.s,r.route.length));
 const id=g.scene;
 const trigger=r.reveal;
 const age=trigger?.g===g&&trigger.lap===a.lap?r.clock-trigger.at:-1;
 const dark=(id===0||id===30)?step(-1,49,y-g.reveal)*step(347,290,y-g.reveal):0;
 return {g,id,y,age,dark}
}
const duskGlow={low:0xff9764,mid:0x6c295c,high:0x210835,sunTint:0xffb554,ambient:0x694062,fog:0xac4a5d,deck:0x412a4a};
const indigoPass={low:0x354999,mid:0x281368,high:0x080b2f,sunTint:0xba8df2,ambient:0x684987,fog:0x494fa6,deck:0x2a2860};
const detourLighting={
 14:duskGlow,15:duskGlow,16:{...duskGlow,low:0x971636,mid:0x350e3a,fog:0x873250,ambient:0x572451},
 17:{...duskGlow,low:0xf97d17,mid:0x971438},18:indigoPass,19:{...duskGlow,mid:0xdd4141},
 20:{...duskGlow,low:0xb61319,mid:0x66182c,high:0x070325,fog:0x981932},21:duskGlow,
 22:{...indigoPass,low:0x063b64,mid:0x0c1750,high:0x01062d,fog:0x303e78},
 23:{...indigoPass,mid:0x044870,low:0x50a6db,fog:0x1d8abf},
 24:indigoPass,26:{low:0xbfcce8,mid:0xe1f3f5,high:0x7797bd,sunTint:0xcca8ea,ambient:0x7495ac,fog:0xbacbe9,deck:0x495f89},
 28:indigoPass,29:{...indigoPass,mid:0x662596},31:{...indigoPass,low:0x6c2855,mid:0x1b063d,high:0x03091f,fog:0x422357},
 6:{low:0xa9e9ff,mid:0x245996,high:0x071938,sunTint:0x62e1fe,ambient:0x678fa5,fog:0x72b8d5,deck:0x3b5771},
 7:{low:0xff6926,mid:0x9a2b2b,high:0x250c30,sunTint:0xff6f14,ambient:0xb04c45,fog:0xf26339,deck:0x503e4a},
 8:{low:0x271662,mid:0x021a31,high:0x010719,sunTint:0x275ced,ambient:0x5476aa,fog:0x351d72,deck:0x152248},
 9:{low:0x642857,mid:0x230c42,high:0x070514,sunTint:0xe67e32,ambient:0x825881,fog:0x813360,deck:0x331537},
 11:{low:0x63409e,mid:0x161c48,high:0x050922,sunTint:0x4c77ff,ambient:0x4a6389,fog:0x515696,deck:0x252952}
};
function showLight(base,fx){
 const look=fx&&detourLighting[fx.id];if(!look)return base;
 const dy=fx.y-fx.g.reveal,amount=step(-74,52,dy)*step(363,241,dy);
 if(amount<=0)return base;
 const p={...base};
 for(const k in look)p[k]=lerp(color(base[k]),color(look[k]),amount);
 if(fx.id===26)p.far=mix(base.far,172,amount);
 if(fx.id===9||fx.id===31)p.eclipse=[amount,step(-26,124,dy)];
 return p
}
function cutFrame(g,meters){return g.path.at(forkPosition(g,meters))}
function showPlace(g,meters,x=0,y=0,z=0){
 const f=cutFrame(g,meters);
 return frame(pos(f,x,y,z),f.r,f.u,f.b)
}
function shutterMouth(world,g,y,exit){
 const m=new Mesh(),ink=exit?0xffb512:0x53ffea;
 for(let k=0;k<6;k++){
   const f=cutFrame(g,y+4.21*k),u=k/5;
   const point=(i,r,z=0)=>pos(f,cos(i)*r,.47+sin(i)*r,z);
   const phase=exit?1-u:u,R=10.6+2*(1-phase);
   for(let j=0;j<12;j++){
      const a=j*PI/12,b=a+PI/12-.015;
      const A=point(a,R),B=point(b,R);
      m.beam(A,B,1.19,1.16,j%2?0x121d36:0x2d3453,M.flat,0,f.b);
      m.beam(point(a,R-.623,.348),point(b,R-.623,.348),.119,.231,j%3?ink:pearl,M.lamp,1,f.b);
      if(j%2===0){
        m.beam(point(a,R-.14,.69),point(a,R+1.346,.69),.51,.27,steel,M.flat,0,f.b);
        m.beam(point(a,R+.159,.864),point(a,R+1.065,.864),.19,.13,0xff4794,M.lamp,1,f.b)
      }
      if(k<5){
        const next=cutFrame(g,y+4.21*(k+1));
        const p=t=>pos(next,cos(t)*(R+(exit?.4:-.4)),.47+sin(t)*(R+(exit?.4:-.4)));
        m.quad(A,B,p(b),p(a),j%3?0x101421:0x18243b)
      }
   }
   for(const d of [-1,1])m.block(f,d*R,0,0,1.644,3.08,1.837,navy)
 }
 world.put(m,.73)
}
function blackoutRails(fx,cam,glow,t,calm){
 const {g,dark,y}=fx;
 if(!dark)return;
 // A constant luminous edge marks the apex. Only the slim companion
 // strips pulse. Their peaks chase one another instead of flashing the view.
 const wave=calm?0:t*24;
 let from=floor((y-18)/2)*2,F=cutFrame(g,from);
 for(let n=0;n<89;n++){
   const z=from+2,B=cutFrame(g,z),distance=z-y;
   const fall=step(157,86,distance)*dark;
   if(fall<.001)break;
   for(const d of [-1,1]){
     const h=calm?0:pow(.5+.5*sin(.134*(z+wave)+d*.833),6);
     const c=fx.id===30?lerp(color(0x12ffe7),color(0x6048ff),.46+.38*cos(.024*z+d*.59)):lerp(color(d<0?0x00cfff:0xff1a7d),color(0xab4cff),.36+.36*sin(.028*z+d*.69));
     const k=fall*(1+.59*h),uv=[[from*.21,0],[z*.21,0],[z*.21,1],[from*.21,1]];
     const band=(x,H,w,c,amp,dy=0)=>{
       const L=p=>pos(p,(x-w)*d,H-dy),R=p=>pos(p,(x+w)*d,H+dy);
       glow.quad(L(F),L(B),R(B),R(F),c,M.stream,amp,uv)
     };
     band(6.938,.169,.162,c,k);
     band(7.106,.647,.033,c,k*.336,.711);
     band(7.118,1.207,.083,c,k*(.878+h*.38),.077);
     if((n+floor(from*.375))%3!==1)band(6.521,.139,.052,c,k*.847);
     if(h>.872&&n%2===0)discLight(glow,pos(B,d*7,1.168),cam,3.58,c,(h-.84)*1.892*fall);
   }
   F=B;from=z
 }
}
function dressDetour(world,g){
 if(g.scene>=14)return scenicSpan(world,g);
 if(world.pal.id===6&&!g.id)carveCascade(world,g);
 if(world.pal.id===0&&g.id)skyRail(world,g);
 if(world.pal.id===1&&!g.id)lanternGrove(world,g);
 if(world.pal.id===2&&!g.id)seaBells(world,g);
 if(world.pal.id===2&&g.id)breachingPod(world,g);
 if(world.pal.id===3&&!g.id)compressorBank(world,g);
 if(world.pal.id===3&&g.id)foundryLine(world,g);
 if(world.pal.id===4&&!g.id)warpChute(world,g);
 if(world.pal.id===5&&!g.id)cloudSerpent(world);
 if(world.pal.id===5&&g.id)inductionTowers(world,g);
 if(world.pal.id===0&&!g.id){
   shutterMouth(world,g,g.reveal-12,false);shutterMouth(world,g,g.reveal+333,true)
 }
}
function routeEffects(world,fx,cam,solid,alpha,glow,t,detail,calm){
 if(fx.id>=14)return enduranceShow(world,fx,cam,solid,alpha,glow,t,detail,calm);
 if(fx.id===0)blackoutRails(fx,cam,glow,t,calm);
 if(fx.id===1)trainWake(world,fx,cam,glow,calm);
 if(fx.id===2)blossomTide(world,fx,cam,solid,glow,detail,calm);
 if(fx.id===3)firebirdPass(fx,cam,solid,glow,detail,calm);
 if(fx.id===4)coralSchool(world,fx,cam,solid,glow,detail,calm);
 if(fx.id===5)whalePlume(world,fx,cam,solid,glow,detail,calm);
 if(fx.id===6)expansionCloud(fx,cam,solid,alpha,glow,detail,calm);
 if(fx.id===7)forgePour(fx,cam,solid,alpha,glow,detail,calm);
 if(fx.id===8)openIris(world,fx,cam,solid,glow,detail,calm);
 if(fx.id===9)meteorFall(fx,cam,solid,glow,detail,calm);
 if(fx.id===10)serpentBody(fx,cam,solid,glow,detail,calm);
 if(fx.id===11)conductingArc(world,fx,cam,glow,detail,calm);
 if(fx.id===12)fallingBasalt(world,fx,cam,solid,alpha,glow,detail,calm);
 if(fx.id===13)surgeChannel(fx,cam,solid,alpha,glow,detail,calm)
}

// Cut banks and waterfalls stand vertically even on a road with heavy camber.
function bankFrame(g,y){
 const f=cutFrame(g,y),r=unit(cross(Y,f.b));
 return frame(f.p,r,Y,cross(r,Y))
}
function shard(m,p,axis,right,up,c,mat=M.rockface){
 const a=add(p,axis),b=sub(p,mul(axis,.76)),l=sub(p,right),h=add(p,right),u=add(p,up),d=sub(p,up);
 m.tri(a,l,u,c,mat);m.tri(a,h,d,c,mat);m.tri(b,l,d,c,mat);m.tri(b,h,u,c,mat);
 m.tri(a,u,h,c,mat);m.tri(a,d,l,c,mat);m.tri(b,d,h,c,mat);m.tri(b,u,l,c,mat)
}
function carveCascade(world,g){
 const seed=rng(937813),pieces=[],cols=21,rows=6,src=[];
 const sill=17.4,depth=4.79,z0=g.reveal+31;
 for(let i=0;i<=cols;i++){
   const z=z0+i*12.23,f=bankFrame(g,z),pts=[];
   for(let j=0;j<=rows;j++){
     const h=j*10.8-18+seed(-3.61,3.61);
     const x=sill+seed(-2.47,2.89)+3*cos(.77*i+.45*j)+max(0,h*.077);
     pts.push(pos(f,max(14.2,x),h,seed(-3.74,3.74)))
   }
   src.push(pts)
 }
 for(let i=0;i<cols;i++){
    const z=z0+i*12.23,mid=z+6.115,m=new Mesh();
    const f=bankFrame(g,mid),L=bankFrame(g,z),R=bankFrame(g,z+12.23);
    // A clear drop, a broken lava shelf, and a fern-covered overhang.
    const H=s=>32+7*sin(s*.072)+4.8*cos(s*.211);
    const rim=(fr,v,z,h)=>pos(fr,28+v+2.2*cos(z*.18),h);
    const lt=H(z),rt=H(z+12.23);
    const edge=(v,h=0)=>[rim(L,v,z,lt+h),rim(R,v,z+12.23,rt+h)];
    const [a,b]=edge(0),[c,d]=edge(-4.5,2.7),[e,h]=edge(11,7.1);
    m.quad(a,b,d,c,0x496465,M.rockface);
    m.quad(c,d,h,e,0x498758,M.rockface);
    m.quad(pos(L,39,-32),pos(R,39,-32),h,e,0x1e4659,M.rockface);
    for(let j=0;j<4;j++){
      const s=seed(),o=lerp(c,d,s);
      m.sphere(o,seed(1.92,5.13),seed(1.3,3.17),seed(1,3.39),j%2?0x7ec447:0x3cb259,M.flat,0,6,3,false);
      if(j===0&&i%2)palmFan(m,o,seed(5.53,12),seed,false);
      if(j>1)continue;
      const v=seed(.73,1.42),x=mad(lerp(a,b,s),Y,-4);
      m.rod(o,x,v,0x47514f,M.rockface,6,v*.51)
    }
    let lp=a,rp=b;
    for(let j=1;j<=6;j++){
       const t=j/6,s=-(.46+4.73*t)*sqrt(t);
       const A=rim(L,s,z,mix(lt,-31,t)),B=rim(R,s,z+12.23,mix(rt,-31,t));
       const u=t*8;
       m.quad(lp,rp,B,A,0x6ce1ff,M.waterfall,i,[[.012,-u+8/6],[.988,-u+8/6],[.988,-u],[.012,-u]]);
       lp=A;rp=B
    }
    if(i%4===1)m.rod(pos(f,25,-37,0),pos(f,26,lt-6,0),4.84,0x316269,M.rockface,7,1.778);
    world.put(m,.77);
    for(let j=0;j<rows;j++){
       let corners=[src[i][j],src[i+1][j],src[i+1][j+1],src[i][j+1]];
       if(seed()<.5)corners.push(corners.shift());
       for(let n=0;n<2;n++){
          const v=n?[corners[2],corners[3],corners[0]]:corners.slice(0,3);
          const p=mul(add(v[0],add(v[1],v[2])),1/3);
          const back=mad(mad(p,f.r,depth+seed(.1,2.71)),Y,seed(-1.64,1.65));
          const local=x=>sub(x,p),verts=v.concat([back]).map(local);
          const c=tint(j===5?0x517659:0x52667b,seed(.68,1.33));
          pieces.push({z:mid,p,verts,f,c,r:seed(-1.51,1.51),pitch:seed(-1.12,1.12),
           kick:seed(.22,1.85),rise:seed(.5,6.23),lag:(mid-z0-115)/54+seed(-.32,.269)+.055*j,
           h:j,v})
       }
    }
 }
 world.basalt=pieces
}
function fallingBasalt(world,fx,cam,solid,alpha,glow,detail,calm){
 if(fx.y>fx.g.reveal+336)return;
 for(const q of world.basalt){
   const distance=q.z-fx.y;
   if(distance<-29||distance>244||!visible(cam,q.p,47,236))continue;
   // Keep the shock front within sight at both race and recovery speeds.
   const seconds=fx.age<0?-2:min(fx.age+min(0,q.r*.24),clamp(fx.age-q.lag,(125-distance)/56,(178-distance)/49));
   const age=max(0,seconds),f=q.f,k=calm?.48:1;
   const drop=age*(age*12.71-q.rise);
   if(drop>92)continue;
   let a=q.v[0],b=q.v[1],c=q.v[2],d;
   if(age>0){
     const axis=tilted(frame(),q.pitch*age*k,age*q.r*k,q.r*age*k);
     const anchor=mad(mad(q.p,f.b,age*q.r*1.94),Y,-drop);
     const translate=v=>{
       const p=add(anchor,orient(axis,...v));
       const outward=dot(sub(p,f.p),f.r);
       return mad(p,f.r,max(11.82-outward,-age*q.kick*k))
     };
     a=translate(q.verts[0]);b=translate(q.verts[1]);c=translate(q.verts[2]);d=translate(q.verts[3])
   }
   if(visible(cam,lerp(a,c,.5),19,218)){
      solid.tri(a,b,c,q.c,M.rockface);
      if(age>0||distance<79){
        d=d||add(q.p,q.verts[3]);
        solid.tri(b,a,d,0x2c4356,M.rockface);solid.tri(c,b,d,0x455869,M.rockface);
        solid.tri(a,c,d,0x295069,M.rockface)
      }
      if(seconds>-.311&&seconds<.371){
         const x=step(-.311,-.024,seconds)*step(.371,.057,seconds)*k;
         const bright=0x69efff,dir=mul(f.r,-.074);
         solid.rod(add(a,dir),add(b,dir),.025+.094*x,bright,M.lamp,3,.115*x);
         if(x>.17)discLight(glow,lerp(a,b,.5),cam,5.65,bright,.293*x)
      }
   }
   if(seconds<=0||age>2.62||q.h>4||distance>139)continue;
   const haze=step(0,.28,age)*step(2.62,.8,age),drift=sin(q.z)*age;
   const dust=mad(mad(q.p,Y,age*(q.rise*.76-2.9)),f.r,-1.5-age*1.87);
   alpha.panel(dust,11+age*8,11+age*5,cam,0xc7dfda,M.smoke,.239*haze*k);
   if(q.h===1&&age>1.49&&age<2.62){
     const dt=age-1.49;
     const base=pos(f,17.43,-5.7+9.4*dt-6.8*dt*dt,drift);
     glow.panel(base,21,11,cam,0x89ecff,M.froth,q.z);
     for(let i=0;i<(detail>.67?9:4);i++){
       const t=mod(dt+.062*i,.91),dx=3.84*cos(i+q.z);
       const top=pos(f,16.2-dx*t,-6+t*(28+q.r*3-24*t),sin(q.z+i*3.6)*t*8.7);
       glow.panel(top,1.62,2.36,cam,0x9effff,M.froth,i);
       solid.rod(top,mad(top,Y,-.18-.45*t),.046,0xdadcff,M.lamp,3,.013)
     }
   }
   if(q.h!==1&&detail>.57&&age<2.089&&!calm){
     const p=mad(mad(dust,Y,age*(7.33-10*age)),f.b,drift*6);
     const size=.179+q.kick*.261;
     if(dot(sub(p,f.p),f.r)>10.45)shard(solid,p,mul(rotate(f.r,Y,q.r+age*5),size),mul(rotate(f.b,Y,q.r+age*5),size*.64),mul(Y,size*1.38),q.c)
   }
 }
}

// The bow wave rolls away from the centre line. Even at full curl the
// nearest lip is far above the driver and the chase camera.
function surgeChannel(fx,cam,solid,alpha,glow,detail,calm){
 const {g,y,age}=fx;
 if(age<0||y>g.reveal+294)return;
 const T=calm?0:age,span=detail>.64?3.5:5;
 const steps=detail>.64?13:8;
 for(const side of [-1,1]){
   let last=null;
   for(let i=0;i<ceil(257/span);i++){
     const s=g.reveal+11+i*span,d=s-y;
     if(d<-22||d>162)continue;
     const f=bankFrame(g,s),v=i*span;
     const z=step(0,34,v)*step(254,209,v)*step(0,.91,age)*step(145,39,d);
     const q=s*.112-T*1.678+side*1.991,fall=.37+.63*step(141,24,d);
     const h=(21.32+4.81*sin(q)+2.94*sin(q*.473))*z;
     const x=12.7+6.23*z+1.65*sin(q*.633);
     const row=[];
     for(let j=0;j<=steps;j++){
       const u=j/steps,curl=step(.58,1,u),w=sin(q*2.66+u*5.23)*.647;
       const p=pos(f,side*(x+4.5*sin(PI*u)-z*curl*(9.36+1.89*sin(q))+w),-7+u*(h+6.1)+h*.049*sin(6*u+q*2),.433*w);
       row.push(p);
       if(last&&j){
         const r=(j-1)/steps,d1=v*.27,d0=(v-span)*.27;
         solid.quad(last[j-1],row[j-1],p,last[j],side>0?0x15cdec:0x16e8d0,M.breaker,side,[[d0,r],[d1,r],[d1,u],[d0,u]])
       }
     }
     last=row;
     if(z<.043)continue;
     const top=row[steps];
     if(!calm){
       const plume=pos(f,side*10.47,.76*sin(q),0);
       alpha.panel(plume,7.18,3.1+z*1.9,cam,0x9ee0ed,M.smoke,z*fall*.397);
       if(i%2===0)glow.panel(plume,5.44,3.9,cam,0x448baa,M.froth,i);
       glow.panel(top,6.45,4.1,cam,0x6699bb,M.froth,i);
       for(let j=0;j<(detail>.58?6:3);j++){
         const u=mod(.7*T+j*.256+i*.394,1),a=j+i*1.13+side;
         const o=add(top,orient(f,-side*u*(5.93+3*sin(a)),u*(11.2+sin(a*1.65)*6.51-8*u),cos(a)*u*9));
         const w=.032+.113*(1-u)*z;
         const lateral=dot(sub(o,f.p),f.r);
         if(o[1]-f.p[1]<14&&abs(lateral)<10.3)continue;
         solid.rod(o,mad(o,Y,w*3.14),w,0xccffff,M.lamp,4,w*.224);
         if(j%3===0)glow.panel(o,w*9,w*9,cam,0x78aacc,M.froth,j)
       }
     }
   }
 }
}

// An express climbs across the racetrack and banks into a second overpass.
// Sample its own arclength so coupled cars keep their spacing in corners.
function skyRail(world,g){
 const path=[],blue=0x31dbff,amber=0xffb018;
 let length=0,prev;
 for(let u=-130;u<=400;u++){
   const road=bankFrame(g,u+g.reveal),fade=step(273,400,u);
   const a=step(64,141,u),b=step(200,278,u);
   const x=12.19-24.7*a+26.18*b+fade*27;
   const h=1.15+8.43*step(54,84,u)*step(151,118,u)-3.43*step(116,148,u)*step(220,191,u)+8.59*step(190,223,u)+fade*78+step(-15,-124,u)*44;
   const p=pos(road,x,h);
   if(prev)length+=dist(p,prev);
   path.push({p,s:length,bank:.143*(a-b)-.137*b+.11*sin(.055*u)});
   prev=p
 }
 const at=s=>{
   let lo=0,hi=path.length-1;
   while(hi-lo>1){const j=(lo+hi)>>1;if(path[j].s<=s)lo=j;else hi=j}
   const a=path[lo],b=path[hi],v=clamp((s-a.s)/(b.s-a.s));
   const head=path[min(hi+3,path.length-1)].p,rear=path[max(0,lo-3)].p;
   return tilted(facing(lerp(a.p,b.p,v),sub(head,rear)),0,0,mix(a.bank,b.bank,v))
 };
 const tip=fx=>{
   if(fx?.id!==1||fx.age<0)return -1;
   const t=fx.age;
   return path[147].s+78.6*t+min(13,t*t*.32)
 };
 let m=new Mesh(),A=at(0);
 for(let i=1;i<path.length;i+=3){
   const B=at(path[i].s),r=(x,y,w,h,c,mat=0)=>m.beam(pos(A,x,y),pos(B,x,y),w,h,c,mat,0,unit(add(A.u,B.u)));
   r(0,-.65,3.24,1.017,0x243253);r(0,-1.25,1.74,.26,0x091833);
   for(let d of [-1,1]){
     r(d*1.59,-.23,.235,.415,alum);
     r(d*1.647,-.71,.12,.19,d===-1?blue:amber,M.lamp);
     r(d*.893,-1.24,.144,.135,0x919eff,M.lamp)
   }
   if(i%12===1){
     m.block(A,0,-1.36,0,3.3,.254,.455,steel);
     m.block(A,0,-1.507,0,1.936,.115,.231,pearl,M.lamp)
   }
   if(i%57===1||i+3>=path.length){world.put(m,.85);m=new Mesh()}
   A=B
 }
 const spacing=10.43,count=6;
 for(let n=0;n<count;n++){
    const body=shuttleBody(n===0,n===count-1,0xff2a29);
    for(let d of [-1,1]){
       body.box([1.319*d,.129,-.13],.34,.35,8.74,0x171d48);
       body.box([1.472*d,.121,-.16],.11,.127,8.17,blue,M.lamp);
       body.box([1.6*d,1.37,n===0?1.18:n===count-1?-1.18:0],.054,.206,n===0||n===count-1?6.88:9.64,0xff2a19,M.lamp)
    }
    world.dynamic(body,null,()=>{
       const s=tip(world.show)-spacing*n;
       if(s<0||s>length)return null;
       return at(s)
    },.81)
 }
 world.express={at,tip,length,spacing,count}
}
function trainWake(world,fx,cam,glow,calm){
 const {at,tip,length,spacing,count}=world.express,front=tip(fx),end=front-(count-1)*spacing;
 if(front<0||end>length)return;
 for(let n=0;n<count;n++){
   const s=front-spacing*n;
   if(s<0||s>length)continue;
   const f=at(s);
   if(!visible(cam,f.p,8,139))continue;
   for(let d of [-1,1]){
      discLight(glow,pos(f,d*1.595,.74),cam,3.9,0x0aa7ff,.54);
      if(n===count-1){
        discLight(glow,pos(f,d*.971,1.04,5.11),cam,2.61,0xff4329,.78);
        if(!calm){
          let a=pos(f,d*1.41,.82,4.5);
          for(let k=0;k<6;k++){
            const b=pos(at(max(0,s-8-k*3.3)),d*1.41,.82);
            const p=mul(f.u,.174-.018*k);
            glow.quad(add(a,p),add(b,p),sub(b,p),sub(a,p),0xff477a,M.stream,1-k*.153);
            a=b
          }
        }
      }
   }
 }
}

// Lanterns rise from branches in pairs, with petals driven by the slipstream.
function lanternGrove(world,g){
 const seed=rng(26015);
 for(let i=0;i<15;i++){
   const m=new Mesh(),z=g.reveal+17+i*16.4;
   for(let d of [-1,1]){
     const f=bankFrame(g,z+(d<0?seed(0,9):0));
     const p=(x,y,t=0)=>pos(f,d*x,y,t);
     const root=p(seed(16,21),-4.7),bend=p(seed(11.66,15.25),seed(6,11),seed(-5,5)),tip=p(seed(4.31,9.11),seed(14.15,19.26),seed(-5,3));
     m.rod(mad(root,Y,-28),root,2.14,0x702940,M.rockface,6,1.34);
     m.rod(root,bend,1.582,0x4c203e,M.flat,7,.66);m.rod(bend,tip,.72,0x6c3345,M.flat,6,.342);
     for(let j=0;j<6;j++){
       const base=lerp(bend,tip,seed(.336,1)),o=add(tip,[d*seed(-4.676,8.83),seed(-.99,4.2),seed(-8.47,8.47)]);
       m.rod(base,o,.293,0x632739,M.flat,5,.133);
       blossomSpray(m,o,j,seed(2.564,4.12),seed,j!==0);
       if(j%2===0){
         const n=mad(o,Y,seed(.17,2));
         blossomSpray(m,n,j+3,seed(2.12,4.08),seed,true)
       }
     }
     blossomSpray(m,p(16,5),i,3.82,seed,false);
     if(i%2===0){
       const a=p(11.917,2.02,3),b=p(10.847,5.32,-2);
       m.rod(bend,b,.342,0x501c41,M.flat,6,.171);
       m.rod(b,a,.059,0xffc344,M.metal,5,.059);
       m.sphere(a,.638,.801,.64,0xff593a,M.lantern,0,10,6);
       m.rod(mad(a,Y,-.691),mad(a,Y,-.881),.354,0x592436,0,8,.359);
       world.light(a,2.817,0xff8929,.531)
     }
   }
   world.put(m,.706)
 }
}
function blossomTide(world,fx,cam,solid,glow,detail,calm){
 const {g,y,age}=fx;if(age<0||y>g.reveal+378)return;
 const a=world.field.a,t=age*(calm?.38:1),flick=a.drift*(calm?0:1);
 const density=detail>.69?12:7;
 const palette=[0xffc2cf,0xff5098,0xffe1f5,0xfffbee,0xff986e];
 for(let i=0;i<=66;i++){
    const s=g.reveal+i*4.69,ds=s-y;
    if(ds<-13||ds>111)continue;
    const f=cutFrame(g,s),power=step(.01,.77,age)*step(115,40,ds)*step(310,261,i*4.69);
    if(power<=.005)continue;
    // Lantern frames are rigid. The petals use two folds around their spine.
    if(i%3===0){
      const wind=step(78,-9,ds),side=i%2?-1:1;
      for(let d of [side,-side]){
        const p=pos(f,d*(10.78+sin(t*1.7+i)+.92*wind),1.936+wind*(9.51+2.82*sin(i+d))+.44*sin(t*1.999+i),d*1.89);
        solid.lathe(p,Y,[[-.762,.299],[-.456,.478],[.364,.621],[.721,.486]],6,d<0?0xff5130:0xffa447,M.lantern);
        solid.rod(mad(p,Y,-.73),mad(p,Y,-.816),.327,0x640f1c,M.flat,6,.35,true);
        discLight(glow,p,cam,2.739,0xff873e,.68*power)
      }
    }
    if(calm)continue;
    const cluster=rng(7312+i*813);
    for(let k=0;k<8;k++){
       const d=k%2?1:-1,p=cluster(.57,6.22),speed=cluster(.84,1.4);
       const flung=step(25*speed,4,ds)*(1+flick*.45);
       const x=mix(p,8.47+cluster(0,.55),min(1,flung)),wind=step(7.4,8.412,x);
       const F=cutFrame(g,s+cluster(-1.92,1.916));
       const center=pos(F,d*x,.096+wind*(.64+2.96*flung)*cluster(.373,1.24));
       const size=(.156+.233*wind)*power*cluster(.72,1.44);
       const angle=cluster(0,TAU)+t*wind*4.7;
       const L=mul(rotate(F.r,F.u,angle),size*.61);
       const v=mul(rotate(rotate(F.b,F.u,angle),unit(L),.08+wind*(.58+sin(t*2))),size);
       const root=sub(center,v),top=add(center,v),h=mad(center,F.u,size*.21);
       const ink=palette[(i+k)%5];
       solid.tri(root,add(h,L),top,ink,M.flat);solid.tri(root,top,sub(h,L),tint(ink,.88));
       if(wind>.313&&k%3===0)discLight(glow,center,cam,2.28,0xff6790,.38*power)
    }
    for(let j=0;j<density;j++){
       const d=j%2?-1:1,w=mod(cluster()+t*cluster(.117,.232),1);
       const h=sin(PI*w),tail=step(44,-6,ds);
       const phase=cluster(0,TAU),q=phase+1.82*t;
       const angle=.44*sin(q)+a.yaw*tail*.26;
       const x=d*(7.76+cluster(.82,5.54)-h*cluster(2.91,11.64)+sin(phase+t)*1.72);
       const height=.711+7.13*h+2.318*sin(q*.67)+flick*1.81*tail;
       const p=pos(f,x,max(abs(x)<8.86?6.76:.1,height),2.327*cos(q)+cluster(-1.51,1.51));
       const size=cluster(.176,.576)*power*(flick*.39+1);
       const wing=tilted(f,t*3.26+phase,angle+q,angle+t*2.5+d*phase);
       const L=mul(wing.r,size*.68),H=mul(wing.u,size),crest=mad(p,wing.b,size*.48);
       const ink=palette[(i+j)%5],tip=add(p,H),base=sub(p,H);
       solid.tri(tip,add(crest,L),base,ink);
       solid.tri(tip,base,sub(crest,L),tint(ink,.858));
       if(j%6===0)discLight(glow,p,cam,size*4.6,ink,.469*power)
    }
 }
}

// A folded-paper firebird. Its elbow and wrist lead the fanned primaries,
// while long gilt streamers follow the actual curve of the bridge.
function firebirdPass(fx,cam,solid,glow,detail,calm){
 const {g,y,age}=fx,z=y-g.reveal;
 if(age<0||z>343)return;
 const u=step(0,1.01,age)*step(340,266,z);
 if(u<.012)return;
 const t=age*(calm?.51:1),s=y+38+14*step(51,233,z),track=cutFrame(g,s);
 const flap=sin(3.31*t-.74),wrist=sin(3.31*t-1.5);
 const offset=-7.2*cos(t*1.41)-8*(1-u),H=10.456+.82*flap+8.3*(1-u)+1.187*max(0,-wrist-flap);
 const p=pos(track,offset,H);
 const f=tilted(frame(p,track.r,track.u,track.b),.189+.059*flap,.26*cos(t*1.236),.178*sin(t*1.41));
 const P=(x,h,z)=>{
    const v=pos(f,x*u,h*u,z*u);
    return mad(v,track.u,max(0,7.89-dot(sub(v,track.p),track.u)))
 };
 const snow=fx.id===27,sun=fx.id===15;
 const ruby=snow?0x0acfee:sun?0xffb61b:0xf82e33,amber=snow?0xd2fff7:sun?0xffed8a:0xffb300,ink=snow?0x1c298e:0x8c1343;
 const plume=snow?0x3472ed:sun?0xef4c0d:0xb2182b,rimLight=snow?0x2afff1:sun?0xffc05a:0xff5829;
 const quill=(root,tip,side,w,h,c0,c1)=>{
    const center=lerp(root,tip,.442);
    const left=mad(center,side,w),right=mad(center,side,-w),rib=mad(center,f.u,h);
    solid.tri(root,left,rib,c0,M.paint);solid.tri(root,rib,right,ink);
    solid.tri(left,tip,rib,c1,M.lamp);solid.tri(right,rib,tip,c0,M.flat);
    solid.tri(left,mad(left,side,-w*.206),tip,amber,M.lamp)
 };
 const up=P(0,1.57,-.39),tail=P(0,-.58,3.96),head=P(0,1.37,-4.987);
 for(let d of [-1,1]){
    const flank=P(d*1.161,0,0),base=P(0,-1.127,-.653);
    solid.tri(tail,flank,up,amber,M.paint);solid.tri(flank,base,tail,ink);
    solid.tri(up,flank,head,ruby);solid.tri(base,head,flank,snow?plume:0xd54615);
    quill(head,P(d*1.072,3.285,-1.749),f.r,.44*u,.318*u,ruby,amber);
    const shoulder=P(d*3.37,1.717+flap*.872,-1.89),elbow=P(d*6.162,2.287+flap*2.4,-.787);
    const rim=P(d*10.008,2.645+flap*2.278+wrist*2.318,-2.749);
    solid.quad(up,shoulder,elbow,flank,ruby);
    solid.tri(shoulder,elbow,rim,amber,M.lamp);
    solid.tri(flank,elbow,tail,snow||sun?plume:0xf0282a,M.paint);
    solid.rod(up,shoulder,.152*u,amber,M.lamp,4,.13*u);
    solid.rod(shoulder,rim,.128*u,snow?amber:0xffd558,M.lamp,4,.04*u);
    for(let j=0;j<11;j++){
      const a=j/10;
      const root=a<.45?lerp(flank,elbow,a/.45):lerp(elbow,rim,(a-.45)/.55);
      const tip=P(d*(2.134+11.95*a),.22+1.758*a+(flap*2.291+wrist*(2.11+sin(j*.19+t*4)*.618))*a,5.2-8.821*pow(a,2.928));
      quill(root,tip,unit(add(mul(f.r,d),mul(f.b,a*.966))),u*(.8+.518*a),.41*u,j%2?ruby:plume,j%3?rimLight:snow?iceViolet:0xffca36);
      if(j%3===1&&!calm)discLight(glow,tip,cam,1.94*u,snow?iceLight:0xff5019,.41*u)
    }
 }
 for(let j=-2;j<=2;j++){
    const line=[tail],len=j===0?26:j%2?20:16;
    for(let k=1;k<=12;k++){
       const v=k/12,F=cutFrame(g,s-v*len*u-3.3);
       const x=offset+u*(j*1.93*step(0,.68,v)+v*1.61*sin(t*3-v*5+j*.34));
       line.push(pos(F,x,max(8.411,H-1.4+1.76*sin(t*3-v*7+j*.57)*u)))
    }
    const col=snow?(j===0?0xafffff:j%2?0x3cbefa:iceViolet):sun?(j%2?sunGold:0xff6a17):j===0?0xffda39:j%2?0xff4b15:0xfe163b;
    let left,right;
    for(let k=0;k<line.length;k++){
       const p=line[k],r=mul(f.r,(1-k/line.length)*.397*u);
       const a=add(p,r),b=sub(p,r);
       if(k)solid.quad(left,right,b,a,col,M.lamp);
       left=a;right=b
    }
    ionRibbon(glow,cam,line,(j?.866:1.29)*u,col,.68,.91);
    if(detail>.55)ionRibbon(glow,cam,line,.107*u,snow?0xbaffff:0xffe98f,1)
 }
 discLight(glow,p,cam,8.86*u,snow?iceLight:0xff8324,.189*u)
}

// Translucent-looking fluted bells with articulated, trailing filaments.
function seaBells(world,g){
 const seed=rng(99871);
 for(let i=0;i<15;i++){
   const s=g.reveal+19+i*21.731,side=i%2?-1:1,f=bankFrame(g,s);
   const scale=seed(.74,1.463),p=pos(f,side*seed(17.12,25.54),seed(5.6,14));
   const m=new Mesh(),sides=24,ink=i%3===1?0xff6ba8:i%3?0xa356d2:0x2188ff;
   const P=(x,y,z)=>[x*scale,y*scale,z*scale];
   const rings=[[.118,3.789],[2.04,3.18],[3.543,1.822],[4.217,.382],[4.282,-.483],[3.686,-.907],[2.252,-.427],[.33,.091]];
   const body=rings.map(([r,h],k)=>Array.from({length:sides},(_,j)=>{
      const t=j*TAU/sides,bump=.166*sin(t*6);
      return P((r+bump)*cos(t),h+(k===4||k===5?bump*2.62:0),(r+bump)*sin(t))
   }));
   m.loft(body,(j,k)=>k===5?0x62e3fb:ink,M.medusa,i,true,false,.86);
   for(let j=0;j<12;j++){
      const t=j*TAU/12,d=seed(5.18,13.3),x=cos(t),z=sin(t);
      let a=P(2.621*x,-.26,2.621*z);
      for(let n=1;n<=6;n++){
         const u=n/6,q=2.621+1.899*u*sin(t*4+n*1.048),b=P(q*x,-d*u,q*z+u*1.77);
         m.rod(a,b,(.107-.084*u)*scale,j%2?0x65bdff:0xff83ce,M.medusa,4,.089*scale*(1-u),false,i);
         a=b
      }
   }
   world.dynamic(m,p,t=>tilted(frame(mad(p,Y,2.16*sin(.761*t+i))),.128*sin(.4*t+i),t*.146,i*.061-.34),.584);
   world.light(p,12.7,ink,.257)
 }
}
function coralSchool(world,fx,cam,solid,glow,detail,calm){
 const {g,y,age}=fx;if(age<0||y-g.reveal>356)return;
 const t=age*(calm?.46:1),a=world.field.a,power=step(0,.8,age)*step(351,279,y-g.reveal);
 const ink=a.perfect>0?0xffac27:0x34faff;
 for(let i=0;i<60;i++){
   const v=mod(i*5.91-t*22.17,351);
   const s=g.reveal+v,ds=s-y;
   if(ds<-15||ds>130)continue;
   const f=cutFrame(g,s),sign=i%2?-1:1,h=v*.044+t*.312+(i%2)*PI;
   const x=12.39*cos(h),alt=4.7+10.61*sin(h);
   const dx=sin(h)*1.348,dh=-cos(h)*.531;
   const strength=step(0,18,v)*step(351,302,v)*power;
   const color=i%3?ink:0xff5fa9;
   if(strength<.021)continue;
   const seed=rng(1326+i*7119);
   for(let j=0;j<(detail>.62?8:5);j++){
     const o=x+seed(-2.67,2.67),z=seed(-2.76,2.76);
     const height=alt+seed(-2.48,2.48);
     if(abs(o)<9.47&&height<7.811)continue;
     const p=pos(f,o,height,z);
     const fish=facing(p,orient(f,dx+.074*sin(t*7+j),dh,1),f.u);
     const len=seed(.717,1.867)*strength,U=mul(fish.u,.284*len),R=mul(fish.r,.252*len);
     const tip=mad(p,fish.b,-.878*len),stem=mad(p,fish.b,.679*len);
     const tail=mad(mad(stem,fish.b,.47*len),R,1.33*sin(t*10+i+j));
     solid.tri(tip,add(p,U),add(p,R),color,M.lamp);
     solid.tri(tip,sub(p,R),add(p,U),0x83dcef,M.metal);
     solid.tri(tip,sub(p,U),sub(p,R),0x2195d2,M.metal);
     solid.tri(tip,add(p,R),sub(p,U),0x2a73bd);
     for(let d of [-1,1]){
       const shoulder=mad(p,R,d);
       solid.tri(shoulder,add(p,U),stem,color,M.lamp);
       solid.tri(shoulder,stem,sub(p,U),0x2079a8,M.flat)
     }
     solid.tri(stem,add(tail,U),sub(tail,U),j%3?0xffbc47:color,M.lamp);
     if(j===0||j===4)discLight(glow,p,cam,1.776*len,color,.461)
   }
   if(!calm){
     for(let j=0;j<4;j++){
        const v=mod(i*.731+j*.236+t*.222,1),p=pos(f,sign*(10.68+j*.917),16*v-.778,3*j);
        const w=(j%2?.72:.356)*strength;
        glow.panel(p,w,w,cam,0x4ad7ff,M.bubbles,i)
     }
   }
 }
}

// Humpback pair. The keel, throat pleats, swept pectorals, dorsal hump and
// separated flukes are independent surfaces. Tail flex is evaluated in local space.
function humpback(size,id,arctic=false){
 const m=new Mesh(),sea=arctic?0x6dd9ec:0x15508a,aqua=arctic?0x3885d9:0x337eaf,white=arctic?0xe4ffff:0xb6dde7,ink=0x072b60;
 const P=(x,y,z)=>[size*x,size*y,size*z];
 const cuts=[[-16.3,.53,.48,.64],[-15.72,1.54,.73,.57],[-14,2.53,1.27,.34],[-11.56,3.016,2.08,.07],[-9,3.38,2.93,0],[-5.43,3.61,3.46,-.14],[-1.789,3.19,3.17,-.036],[1.44,2.556,2.72,.211],[4.22,1.79,2.056,.226],[6.93,1.266,1.516,.046],[10,.744,1.11,-.48],[12,.711,.893,-.822],[13.6,1.318,.583,-.776],[14.9,.52,.22,-.73]];
 const n=32,rows=cuts.map(([z,w,h,y])=>Array.from({length:n},(_,i)=>{
   const a=TAU*i/n;
   return P(w*sin(a),y+h*cos(a),z)
 }));
 m.loft(rows,(i,j)=>i>=10&&i<22&&j<=9?white:i>=8&&i<24?aqua:i===0||i===31?0x235986:sea,M.cetacean,id,true,true,.88);
 for(let d of [-1,1]){
   const R=(x,y,z)=>P(d*x,y,z);
   // Arched gape and prominent sensory tubercles on the snout.
   for(let i=1;i<5;i++){
     const q=rows[i-1][mod(8*d,n)],p=rows[i][mod(8*d,n)];
     m.rod(q,p,.093*size,ink,M.cetacean,5,.089*size,false,id);
     m.sphere(mad(p,Y,.223*size),.181*size,.203*size,.187*size,sea,M.cetacean,id,6,4)
   }
   m.sphere(R(3.456,.536,-7.471),.155*size,.19*size,.311*size,0x07142d,M.cetacean,id,8,6);
   m.sphere(R(3.59,.599,-7.512),.051*size,.075*size,.087*size,0xadfaff,M.lamp,id,6,3);
   const fin=[[2.43,-.434,-6.61],[4.361,-1.09,-6.07],[7.918,-2.241,-3.299],[10.51,-3.13,.874],[11.693,-3.49,3.24],[10.267,-3.06,2.753],[6.126,-2,.16],[2.27,-1.653,-1.372]];
   const tail=[[.19,-.733,12.43],[3.263,-.594,12.84],[6.274,.144,14.727],[7.213,.577,16.759],[4.417,-.268,15.76],[2.717,-.591,15.573],[.937,-.761,15.201],[.086,-.824,14.64]];
   for(const [pts,cap,col] of [[fin,R(5.4,-1.396,-2.135),white],[tail,R(2.87,-.224,14.532),aqua]]){
      for(let j=0;j<pts.length;j++){
        const a=R(...pts[j]),b=R(...pts[(j+1)%pts.length]);
        m.tri(a,b,cap,j<2?sea:col,M.cetacean,id);
        m.tri(a,b,mad(cap,Y,-.471*size),white,M.cetacean,id)
      }
   }
 }
 m.plate([P(0,2.46,.62),P(0,3.047,3.27),P(0,3.77,4.78),P(0,2.81,4.56),P(0,1.81,5.73)],X,.315*size,sea,M.cetacean,id);
 return m
}
function breachingPod(world,g){
 world.pod=[];
 for(let j=0;j<2;j++){
   const h=j?.64:1,side=j?-1:1,f=bankFrame(g,g.reveal+(j?261:151));
   const pose=fx=>{
     if(fx?.id!==g.scene||fx.age<0)return null;
     const t=fx.age-(j?3.39:1.847);
     if(abs(t)>2.29)return null;
     const x=side*t*29.33,H=(j?16.01:17.1)+(g.scene===23?4.86:0)-t*t*9.17;
     const p=pos(f,x,H,-7*t);
     return tilted(facing(p,orient(f,side*29.33,-t*18.34,-7)),.114*sin(1.6*t),0,side*(-.348+.193*t))
   };
   world.pod.push({f,pose,h,side});
   world.dynamic(humpback(h,j,g.scene===23),null,()=>pose(world.show),.814)
 }
}
function whalePlume(world,fx,cam,solid,glow,detail,calm){
 for(const q of world.pod){
   const {f,pose,h,side}=q,b=pose(fx);
   if(!b||!visible(cam,b.p,h*28,223))continue;
   if(!calm){
     const spout=pos(b,0,3.1*h,-7.16*h),lift=step(-.948,-.44,b.b[1])*step(.32,-.12,b.b[1]);
     if(lift>0){
       const seed=rng(7991);
       for(let j=0;j<(detail>.58?46:22);j++){
          const t=mod(seed()+fx.age*seed(.746,1.326),1),speed=seed(21,32);
          const p=add(spout,[t*seed(-4,4),t*(speed-19.1*t),t*seed(-4,4)]);
          glow.panel(p,1.63*h*lift,2.21*h*lift,cam,0xbfffff,M.froth,4+j)
       }
     }
     for(let j=0;j<33;j++){
        const t=mod(fx.age*.876+j*.117,1),a=j*2.36;
        const p=pos(b,h*(1.61+3.03*t)*cos(a),h*(1.241+3.34*t)*sin(a),h*(5.61+25*t));
        const w=h*(.196+.52*t);
        glow.panel(p,w,w,cam,0x8bfff3,M.bubbles,j)
     }
   }
   const dt=fx.age-(side>0?1.847:3.39);
   for(let n of [-1,1]){
      const t=dt-n*1.425;
      if(t<0||t>1.556)continue;
      const r=n*side,p=pos(f,r*42,-7,-9*n);
      const strength=step(0,.344,t)*step(1.538,.613,t);
      for(let j=0;j<(detail>.59?24:12);j++){
        const a=j*TAU/24,dh=18+6*sin(6.46*j),v=mod(j*.176+fx.age,1);
        const o=add(p,orient(f,cos(a)*(7+6*v),strength*(4+v*(dh-18*v)),sin(a)*(4+9*v)));
        glow.panel(o,6*strength,9*strength,cam,0x89dfff,M.froth,j)
      }
   }
 }
}

// Counter-rotating expansion fans and pressure vents on the cold line.
function compressorBank(world,g){
 coldServiceLine(world,g);
 const frost=0x6befff,stainless=0x749ab1;
 for(let i=0;i<3;i++){
    const z=g.reveal+62+i*95,axis=showPlace(g,z,0,2.75);
    const m=new Mesh(),rotor=new Mesh();
    const rim=(a,r,z)=>pos(axis,r*cos(a),r*sin(a),z);
    m.ring(axis.p,axis.b,20.44,2.11,5.31,48,steel,M.metal);
    m.ring(axis.p,axis.b,10.79,.885,4.39,48,stainless,M.metal);
    for(let d of [-1,1]){
       const face=pos(axis,0,0,d*2.718);
       m.ring(face,axis.b,20.53,.225,.214,48,frost,M.lamp);
       m.ring(face,axis.b,19.627,.51,.584,48,navy);
       m.ring(face,axis.b,10.329,.413,.729,48,0x2d405f);
       m.ring(face,axis.b,10.542,.157,.813,48,0x97f9ff,M.lamp);
       for(let q of [0,.5,1])m.cyl(pos(axis,d*(18+q*4),-16,0),axis.u,1.123,34.8,8,q===.5?stainless:steel,M.metal);
    }
    for(let n=0;n<24;n++){
       const a=n*TAU/24,b=a+TAU/24;
       const V=(a,r,z)=>[cos(a)*r,sin(a)*r,z],c=n%2?0x477191:0x739fbb;
       const u=V(a,10.914,1.291),v=V(a+.156,10.923,-1.436),p=V(b+.426,19.413,-1.49),q=V(b+.22,19.416,1.44);
       rotor.quad(u,v,p,q,c,M.metal);rotor.tri(u,q,V(a+.309,15.19,1.331),0x1f3654);
       rotor.beam(u,q,.092,.157,n%3?stainless:frost,n%3?M.metal:M.lamp,0,Z);
       const ab=tilted(axis,0,0,a);
       m.block(ab,20.831,0,2.999,2.73,.761,1.36,0x152a3b);
       m.block(ab,20.888,0,3.751,1.346,.248,.204,n%6?0x24c7ff:0xffaa26,M.lamp);
       m.rod(rim(a,10.533,2.716),rim(a,11.487,2.791),.173,navy,0,6,.192)
    }
    world.put(m,.916);
    world.dynamic(rotor,axis.p,t=>{
       const q=world.show,elapsed=q?.id===6&&q.age>0?q.age:0;
       const spin=(i%2?-1:1)*(.157*t+(world.calm?.16:2.318)*max(0,elapsed-.49*i)*step(0,.674,elapsed));
       return tilted(axis,0,0,spin)
    },.923);
 }
 for(let i=0;i<18;i++){
    const z=g.reveal+19+i*15.691,f=cutFrame(g,z),m=new Mesh();
    for(let d of [-1,1]){
      const o=pos(f,d*10.977,-.58);
      m.lathe(o,f.u,[[-14,1.03],[-2.76,1.27],[-2.327,2.05],[-.64,2.01],[.055,1.581]],10,steel,M.metal);
      m.cyl(o,f.u,1.453,.623,12,navy);m.ring(o,f.u,1.465,.191,.827,12,frost,M.lamp);
      for(let j=0;j<3;j++)m.block(f,d*10.971,-.216,(j-1)*.631,2.42,.116,.22,alum);
      m.beam(pos(f,d*7.639,-2.894),pos(f,d*10.82,-5.361),.92,.924,steel)
    }
    world.put(m,.625)
 }
}
function expansionCloud(fx,cam,solid,alpha,glow,detail,calm){
 const {g,y,age}=fx;if(age<0||y>g.reveal+329)return;
 const T=age*(calm?.382:1),seed=rng(9936);
 for(let i=0;i<18;i++){
    const s=g.reveal+19+i*15.691,ds=s-y;
    const active=step(118,32,ds)*step(0,.681,age);
    if(ds<-18||active<.01)continue;
    const f=cutFrame(g,s);
    for(let d of [-1,1]){
       const h=active*(13.3+5.1*sin(i*1.91+T*3.19+d));
       const p=u=>pos(f,d*(10.876+1.391*u*sin(u*2.6+i)),u*h,1.937*u*cos(T+i));
       const path=[p(0),p(.25),p(.5),p(.75),p(1)];
       ionRibbon(glow,cam,path,1.57,0x5cdffe,.808*active);
       ionRibbon(glow,cam,path,.396,0xfaffff,.76*active);
       for(let j=0;j<7;j++){
         const t=mod(j/7+.882*T+.093*i,1),w=1.73+t*5;
         alpha.panel(p(t),w,w*1.38,cam,0x95ddf3,M.smoke,.493*active*step(1,.63,t))
       }
       if(calm)continue;
       for(let j=0;j<(detail>.61?15:8);j++){
         const t=mod(j*.0666+.633*T+i*.126,1),a=5.32*j+T*2;
         const size=(.049+seed()*.224)*active;
         const o=pos(f,d*(10.941+2.139*sin(a)),.596+t*(h+8.147),cos(a)*2.8);
         const v=mul(rotate(f.r,f.b,a),size),u=mul(rotate(f.u,f.b,a),size*.59);
         solid.quad(add(o,v),add(o,u),sub(o,v),sub(o,u),0x7affff,M.lamp);
         if(j%4===0)discLight(glow,o,cam,size*9,0x5fcfff,.38)
       }
    }
 }
}

function coldServiceLine(world,g){
 const seed=rng(774);
 for(let i=0;i<18;i++){
   const s=g.reveal+7+i*16.27,m=new Mesh(),fine=new Mesh(),f=cutFrame(g,s);
   for(let d of [-1,1]){
     const p=(x,h,z=0)=>pos(f,d*x,h,z);
     const tower=p(17.19,5);
     m.cyl(tower,f.u,4.219,28.23,12,0x41617e,M.metal,0,3.46);
     m.ring(p(17.19,11),f.u,3.95,.44,.49,12,0x4acbf7,M.lamp);
     m.ring(p(17.19,15),f.u,3.67,.32,.14,12,0x67e4ff,M.lamp);
     m.cyl(p(17.19,19.81),f.u,3.17,1.376,12,navy,M.metal);
     m.cyl(p(17.19,20.93),f.u,2.93,.739,12,0x518eb0,M.metal);
     for(let j=0;j<6;j++){
       m.block(f,d*12.91,4+j*.714,0,.249,.26,2.764,j%3?steel:0x2c87a4,M.metal);
       if(j%2===0)m.rod(p(12.614,-1.164,j-2),p(12.614,7,j-2),.178,j===0?0xffbf20:alum,M.metal,6)
     }
     let A=f;
     for(let j=1;j<=4;j++){
       const B=cutFrame(g,s+j*4.0675);
       for(let n=0;n<3;n++){
         const x=(11.06+n*.889)*d,h=8.47+n*.84;
         m.rod(pos(A,x,h),pos(B,x,h),n?.47:.286,n?alum:0x54dafa,n?M.metal:M.lamp,7);
         if(j===1)m.cyl(pos(B,x,h),B.b,n?.57:.376,.583,8,steel)
       }
       const x=10.74+seed(0,1);
       fine.rod(pos(B,d*x,8.57),pos(B,d*(x-.617),seed(4.206,7.44)),seed(.179,.593),0x86caea,M.metal,5,.014);
       A=B
     }
   }
   world.put(m,.64);world.put(fine,.262,'extra')
 }
}

// Cast iron sluices and streams of liquid metal outside the hairpin.
function foundryLine(world,g){
 const lava=0xff5312,shield=0x291e28,brick=0x71332c;
 for(let i=0;i<13;i++){
   const m=new Mesh(),s=g.reveal+13+i*22.733,f=bankFrame(g,s);
   for(let d of [-1,1]){
      const v=(x,y,z=0)=>pos(f,d*x,y,z);
      m.cyl(v(17,-27),Y,6.474,47,10,shield,M.rockface,0,5.2,false);
      m.lathe(v(17,-4),Y,[[-2,5.33],[-1.23,6.19],[-.83,5.87],[0,6.79],[.727,6.81],[.8,4.18]],12,brick,M.metal);
      m.cyl(v(17,-3.651),Y,4.77,.677,12,lava,M.lamp);
      if((i+(d===1?1:0))%3===0){
         // Slotted overflow at the crown of a furnace.
         m.cyl(v(28,3),Y,7.9,63,12,brick,M.metal,0,4.19,false);
         m.cyl(v(28,30.55),Y,5.33,9.28,12,shield,M.flat);
         for(let j=0;j<7;j++){
            const y=4.716*j;
            m.ring(v(28,y),Y,6.32-.301*j,1.03,1.26,12,steel,M.metal);
            m.ring(v(28,y),Y,6.27-.301*j,1.23,.383,12,j%2?0xffb82a:lava,M.lamp)
         }
         for(let j=0;j<4;j++){
            m.block(f,d*22,17.21+j*1.157,0,8.91,.761,6.68,j===3?lava:steel,j===3?M.lamp:M.metal)
         }
         m.block(f,d*18.773,20,0,2.63,1.2,5.183,lava,M.lamp);
         for(let side of [-1,1]){
            m.block(f,d*22,20.74,side*3.094,9.524,1.527,.864,shield);
            m.beam(v(18.106,16.29,side*2.39),v(24,9.11,side*2.39),1.21,1.87,steel);
            m.rod(v(24,-4,side*5.641),v(24,30.4,side*5.641),.797,0x575366,M.metal,8,.644)
         }
      }else{
         const p=v(17.11,-6.727),a=v(21.9,12.65,5.8),b=v(21.76,12.77,-5.8);
         m.beam(p,a,1.37,3.42,steel,M.metal);m.beam(p,b,1.37,3.42,steel,M.metal);
         m.beam(a,b,2.47,2.36,brick);
         m.rod(v(20.39,12.69,-5.7),v(20.39,12.69,5.91),.27,lava,M.lamp,5)
      }
      world.light(v(16,-2.17),6.32,lava,.391)
   }
   world.put(m,.838)
 }
}
function forgePour(fx,cam,solid,alpha,glow,detail,calm){
 const {g,y,age}=fx;
 if(age<0||y-g.reveal>336)return;
 for(let i=0;i<13;i++){
   const s=g.reveal+13+i*22.733,f=bankFrame(g,s),ds=s-y;
   if(ds<-29||ds>177)continue;
   for(let d of [-1,1]){
     const sec=age-.122*i-.16*d;
     const power=step(151,91,ds)*step(0,.74,sec);
     if(power<.001)continue;
     const seed=rng(i*613+d*28+31681),v=(x,h,z=0)=>pos(f,d*x,h,z);
     const open=(i+(d>0?1:0))%3===0;
     if(open){
        let A=v(17.847,20.756,-2.57),B=v(17.847,20.756,2.57);
        for(let j=1;j<=10;j++){
           const t=j*.1*power,x=17.87-3.172*t,h=20.76-25*t*t;
           const r=2.57+.437*sin(2.77*j+2.33*age);
           const C=v(x,h,-r),D=v(x,h,r);
           solid.quad(A,B,D,C,0xff5913,M.waterfall,i,[[0,-(j-1)*.32],[1,-(j-1)*.32],[1,-j*.32],[0,-j*.32]]);
           A=C;B=D
        }
        discLight(glow,v(16.5,15),cam,6.81,0xfe5016,power*.26)
     }
     const up=step(126,32,ds)*step(.03,.758,age)*power;
     if(up<=0)continue;
     const h=up*(open?15:24)*(1+.31*sin(i*2.73+d+age*2.8));
     const origin=v(15.917,-3);
     const width=3.71+1.22*sin(s*2.6);
     glow.panel(mad(origin,Y,h*.438),width*1.643,h,cam,0xff7602,M.plasma,-.53);
     discLight(glow,v(14,1.02),cam,5.629,0xff3707,.283*up);
     const count=calm?5:detail>.61?23:12;
     for(let j=0;j<count;j++){
       const t=mod(age*seed(.397,.961)+seed(),1);
       const x=16.91+t*seed(-5.317,9.07),z=seed(-8,8)*t;
       const p=v(x,-3.617+4*t*(1-t)*h*seed(.379,1.49),z);
       const radius=(1-.65*t)*seed(.073,.461)*up;
       const side=mul(f.r,radius),tip=mul(Y,radius*1.937);
       solid.quad(add(p,tip),add(p,side),sub(p,tip),sub(p,side),j%3?0xff7617:0xffe370,M.lamp);
       if(j%3===0){
          discLight(glow,p,cam,radius*6.87,0xff530e,up*.484);
          if(!calm)glow.quad(add(p,side),sub(p,side),v(x-.177,p[1]-f.p[1]+4*(2*t-1),z-.19),v(x+.177,p[1]-f.p[1]+4*(2*t-1),z+.19),0xff7226,M.stream,.64*up)
       }
     }
     for(let j=0;j<4;j++){
        const u=mod(.343*age+j*.25+seed(),1);
        const p=v(16+u*4,2+25*u,5*cos(u*4+i));
        alpha.panel(p,7+u*7,9+u*8,cam,j%2?0x321522:0x67272b,M.smoke,.69*up*step(1,.618,u))
     }
   }
 }
}

// The warp chute follows the rail spline. Its shutter leaves stop outside
// the lane even with the tunnel closed. The star shell only draws on this route.
function warpChute(world,g){
 const shell=new Mesh(),n=32;
 let last;
 for(let i=0;i<=40;i++){
    const dz=6*i,f=showPlace(g,g.reveal+33+dz,0,1.9),row=[];
    const r=25.939+9*step(23,0,dz)+9*step(213,240,dz);
    for(let j=0;j<=n;j++){
       const a=TAU*j/n;
       row.push(pos(f,r*cos(a),r*sin(a)));
       if(j&&i){
          const u=j/n,v=(j-1)/n;
          shell.quad(last[j-1],last[j],row[j],row[j-1],0x542fc9,M.starlane,1,[[v,dz-6],[u,dz-6],[u,dz],[v,dz]])
       }
    }
    last=row
 }
 const center=lerp(shell.min,shell.max,.5);
 world.dynamic(shell,center,()=>world.show?.id===8&&!world.calm?frame():null,.985);
 world.irises=[];
 for(let i=0;i<3;i++){
    const z=g.reveal+33+i*120,f=showPlace(g,z,0,1.9),m=new Mesh();
    const c=i===1?0xff58f0:0x54ecff;
    world.irises.push({z,f,c});
    for(const d of [-1,1]){
      m.ring(pos(f,0,0,d*1.716),f.b,20.61,1.35,1.818,48,0x4c4d99,M.metal);
      m.ring(pos(f,0,0,d*2.694),f.b,20.444,.17,.478,48,c,M.lamp)
    }
    for(let k=0;k<16;k++){
       const a=tilted(f,0,0,TAU*k/16);
       m.block(a,19.89,0,0,4.144,2.554,6.296,0x151630);
       m.block(a,19.976,0,3.256,3.82,.682,.29,c,M.lamp);
       m.block(a,19.976,0,-3.256,3.82,.682,.29,0x273267);
       for(let j=0;j<4;j++)m.block(a,18.916+j*.647,0,3.426,.186,.92,.159,steel)
    }
    world.put(m,.845)
 }
}
function openIris(world,fx,cam,solid,glow,detail,calm){
 const {y,age,g}=fx;if(y<g.reveal-223||y>g.reveal+311)return;
 const a=world.field.a;
 for(const [index,iris] of world.irises.entries()){
    const {z,f,c}=iris,dist=z-y;
    if(dist<-25||dist>189)continue;
    const open=step(98,17,dist),n=16,outer=18.826,R=mix(10.41,16.261,open);
    const A=(index%2?-1:1)*(open*.494+(calm?0:.26*max(0,age)));
    const p=(v,r,Z)=>pos(f,r*cos(v),r*sin(v),Z);
    for(let j=0;j<n;j++){
       const v=TAU*j/n+A,d=TAU/n*.976,dz=j%2?0:.048;
       const tilt=.266-.22*open;
       const hi=p(v,outer,0),end=p(v+d,outer,0),low=p(v+tilt,R,.566+dz),next=p(v+tilt+d,R,.566+dz);
       solid.quad(hi,end,next,low,j%2?0x36416b:0x6a5397,M.metal);
       solid.quad(low,next,p(v+tilt+d,R,-.65),p(v+tilt,R,-.65),0x303059);
       solid.quad(low,next,p(v+tilt+d,R+.343,.602+dz),p(v+tilt,R+.343,.602+dz),c,M.lamp);
       const h=lerp(low,hi,.75),k=lerp(next,end,.75);
       solid.tri(mad(h,f.b,.139),mad(k,f.b,.139),mad(lerp(low,next,.5),f.b,.174),j%4?0x202a4b:c,j%4?0:M.lamp);
       if(open>.02&&j%2===0)discLight(glow,low,cam,4.461,c,.768*open)
    }
 }
 if(age<0||calm)return;
 const gain=step(.23,.898,age)*step(304,232,y-g.reveal);
 const count=detail>.6?44:22;
 for(let i=0;i<count;i++){
   const u=mod(i*.821-age*(a.boost?.904:.461),1);
   const s=y+109*u;
   const angle=i*2.38+.228*age;
   const r=10.76+6.371*mod(i*.149,1),x=cos(angle)*r,H=sin(angle)*r+2.81;
   const path=[];
   for(let j=0;j<4;j++)path.push(pos(cutFrame(g,s+(4.616+4.11*world.field.boostView)*j),x,H));
   ionRibbon(glow,cam,path,.073+(a.boost?.064:0),a.perfect?0xffb845:i%3?0x52d7ff:0xee7cff,gain)
 }
}

function meteorFall(fx,cam,solid,glow,detail,calm){
 const {g,y,age}=fx;
 if(age<0||y>g.reveal+327)return;
 const t=age*(calm?.38:1),seed=rng(615207);
 const dim=step(0,.513,age)*step(321,242,y-g.reveal);
 for(let i=0;i<(calm?24:detail>.63?102:59);i++){
   const z=g.reveal+seed(43,342),duration=seed(1.26,2.64),phase=mod(seed()+t/duration,1);
   const x=seed(-92,7),alt=seed(33,67),vx=seed(47,98),vz=seed(-34,-5);
   const size=seed(.31,1.581)*dim*step(0,.174,phase)*step(1,.875,phase);
   if(z<y+3||z>y+226||size<.031)continue;
   const f=bankFrame(g,z);
   const p=q=>{
     const s=x+vx*q;
     const h=max(alt-q*(23+18*q),13.7-22*step(9,29,abs(s)));
     return pos(f,s,h,vz*q)
   };
   const o=p(phase);
   if(!visible(cam,o,35,215))continue;
   const col=i%4?0xff7528:0x68cfff;
   const q=p(phase-.261),dir=unit(sub(o,q));
   shard(solid,o,mul(dir,size),mul(Y,.719*size),mul(f.b,.65*size),0x4c2538,M.rock);
   const path=[o,p(phase-.049),p(phase-.179),q];
   ionRibbon(glow,cam,path,size*1.55,col,1.12);
   ionRibbon(glow,cam,path,size*.47,0xfff2bf,.91);
   discLight(glow,o,cam,size*6.51,col,.876)
 }
}

// The small flying head is the same casting as the giant dragon above the
// first loop. Each vertebra follows the preceding tangent through the bank.
function dragonSpine(fx,calm){
 if(!fx||fx.id!==10&&fx.id!==17||fx.age<0||fx.age>8.16)return null;
 if(fx.vertebrae)return fx.vertebrae;
 const {g,y,age}=fx,front=g.reveal+197-27.81*age;
 if(y>front+189)return null;
 const t=age*(calm?.43:1),spine=[];
 for(let i=0;i<=41;i++){
    const z=front+i*3.72,phase=(z-g.reveal)*.042+t*.248;
    const f=cutFrame(g,z);
    const x=sin(phase)*10.638+1.98*sin(phase*1.656);
    const overRamp=fx.id===17?0:step(366,446,z)*step(556,496,z);
    const h=13.69+2.917*sin(phase*1.32+.46)+step(0,1.454,1.454-age)*26.62+23.6*overRamp;
    spine.push({p:pos(f,x,h),up:f.u,roll:.236*cos(phase),r:3.28*(1-.926*pow(i/41,1.763))})
 }
 for(let i=0;i<spine.length;i++){
    const v=spine[i],tangent=sub(spine[min(41,i+1)].p,spine[max(0,i-1)].p);
    v.f=tilted(facing(v.p,tangent,v.up),0,0,v.roll)
 }
 fx.vertebrae=spine;
 return spine
}
function cloudSerpent(world){
 const m=thunderHead(world,frame([0,-2.49,0]),.247,true);
 if(world.pal.id===7)for(let k=6;k<m.v.length;k+=13){
   if(m.v[k+2]>m.v[k]+.08){
     const light=m.v[k+2]>.64;
     m.v[k]=light?1:.643;m.v[k+1]=light?.711:.079;m.v[k+2]=light?.247:.084
   }
 }
 world.dynamic(m,null,()=>dragonSpine(world.show,world.calm)?.[0].f||null,.84)
}
function serpentBody(fx,cam,solid,glow,detail,calm){
 const bones=dragonSpine(fx,calm);
 if(!bones)return;
 const ember=fx.id===17;
 const n=detail>.64?14:10,cyan=ember?0xff8932:0x4aeaff;
 const face=bones[0].f;
 for(let d of [-1,1])discLight(glow,pos(face,d*2.526,1.314,4.016),cam,2.49,cyan,.629);
 let last;
 const fin=[],plumes=[[],[]];
 for(let j=0;j<bones.length;j++){
   const {f,r}=bones[j],curr=[];
   const crown=pos(f,0,r*1.6,-r*.19);
   fin.push(crown);
   const paint=(.882+.108*sin(j*3.1));
   for(let i=0;i<=n;i++){
     const t=i/n*TAU;
     const v=orient(f,sin(t),cos(t),0),p=mad(f.p,v,r);
     curr.push({v,p});
     if(last&&i){
       const a=last[i-1],b=last[i],c=curr[i-1];
       const mat=i/n>.355&&i/n<.734?0xffcc66:ember?(i%2?0xc01319:0xf5510e):i%2?0x1363aa:0x1197ae;
       const start=(i-1)/n,end=i/n,Z=j*1.8;
       solid.quad(a.p,b.p,p,c.p,tint(mat,paint),M.scaleMail,0,[[start,Z-1.8],[end,Z-1.8],[end,Z],[start,Z]],[a.v,b.v,v,c.v])
     }
   }
   if(last){
     const a=last[0].p,b=curr[0].p;
     solid.tri(a,b,crown,stormGold,M.metal);
     if(j%2===1){
       solid.rod(a,crown,.101,0xffbd4b,M.lamp,4,.067);
       const v=lerp(a,b,.332);solid.tri(v,crown,b,ember?0xff6321:stormCyan,M.lamp)
     }
   }
   for(let d of [-1,1]){
     const a=pos(f,d*r*.919,r*.326,0),b=pos(f,d*r*1.62,r*.552,-r*1.825);
     if(j%2===1){
       solid.tri(a,b,pos(f,d*r*.63,r*.78,-r*.41),stormGold,M.metal);
       solid.tri(a,b,pos(f,d*r*.818,r*.16,-r*.917),ember?0xff952e:0x50cfff,M.lamp)
     }
     plumes[d===1?1:0].push(mad(a,f.r,d*.083))
   }
   last=curr
 }
 for(const line of plumes)ionRibbon(glow,cam,line,.369,cyan,.94,.43);
 ionRibbon(glow,cam,fin,.369,0xffad19,.77,.77);
 const end=bones.at(-1).f;
 for(let d of [-1,0,1]){
    const p=pos(end,d*1.87,d?1.76:3.19,-6.3);
    solid.tri(pos(end,-.51),p,pos(end,.51),d?stormGold:cyan,M.lamp)
 }
}

// Arching discharge from the cloud deck to a row of copper coils. Only
// a thin, local filament changes intensity. Never flash the full screen.
function inductionTowers(world,g){
 world.discharge=[];
 for(let i=0;i<9;i++){
   const z=g.reveal+29.4+34.6*i,f=bankFrame(g,z),m=new Mesh();
   const pair=[];
   for(let d of [-1,1]){
      const L=14.21,foot=pos(f,d*L,0),height=12.28+3.3*sin(i*1.27+1.31*d);
      const p=(h,x=0,z=0)=>pos(f,(L+x)*d,h,z),ice=d===1?0x67ffff:0xe295ff;
      m.lathe(foot,Y,[[-32,2.41],[-3.23,2.867],[-2.77,3.634],[-.77,3.63],[.01,2.126],[1.25,2.77],[1.86,2.798],[2.321,1.63],[height-2,1.246],[height,.614]],12,0x273963,M.metal);
      for(let k=0;k<12;k++){
         const w=k/12,h=2.376+(height-4.6)*w,r=2.327-.504*w;
         m.cyl(p(h),Y,r,.311,12,0xa05d32,M.metal,0,r-.237);
         m.ring(p(h+.114),Y,r+.074,.132,.156,12,k%3?stormGold:ice,k%3?M.metal:M.lamp)
      }
      m.sphere(p(height),3.97,1.717,3.971,alum,M.metal,0,14,7);
      m.ring(p(height),Y,3.966,.128,.281,16,ice,M.lamp);
      m.cyl(p(height+2.17),Y,.989,2.74,10,0x564588,M.metal,0,.255);
      m.sphere(p(height+3.597),.746,.746,.746,ice,M.lamp,0,8,6);
      for(let k of [-1,1]){
          m.rod(p(-1.79,-1.14,k*2.613),p(5,1.212,k*2.67),.236,alum,M.metal,7);
          m.beam(p(-2,1.12,k*3.27),p(-5,4.661,k*5.641),.86,.94,steel)
      }
      world.light(p(height+3.597),5.6,ice,.373);
      pair.push(p(height+3.597))
   }
   world.discharge.push({pair,f,z});
   world.put(m,.711)
 }
}
function conductingArc(world,fx,cam,glow,detail,calm){
 const {age,y}=fx;if(age<0)return;
 const a=world.field.a,energy=calm?.486:1+.316*a.drift+.239*world.field.boostView;
 const bolt=(A,B,seed,w,ink,k,n,fork)=>{
   const rand=rng(seed),chain=[A];
   for(let j=1;j<n;j++){
      const c=lerp(A,B,j/n),amp=w*(3.3+6.38*sin(j*1.926+seed));
      const p=add(c,[rand(-1,1)*amp,rand(-1,1)*amp*.532,rand(-1,1)*amp]);
      chain.push(p);
      if(fork&&j%6===3&&j<n-2&&detail>.43){
         const b=mad(p,[rand(-1,1),-.94,rand(-1,1)],11),c=mad(b,[rand(-1,1),-.88,rand(-1,1)],7);
         ionRibbon(glow,cam,[p,b,c],w*.72,ink,k*.93)
      }
   }
   chain.push(B);
   ionRibbon(glow,cam,chain,w*2.496,ink,k*.63,.07);
   ionRibbon(glow,cam,chain,w*.494,0xd2ffff,k*1.149,.093)
 };
 for(let i=0;i<world.discharge.length;i++){
   const {pair,f,z}=world.discharge[i],ds=z-y;
   if(ds<-47||ds>167)continue;
   const lit=step(151,62,ds)*step(.041,.619,age)*step(-32,8,ds);
   if(lit<.002)continue;
   const d=i%2,ink=a.perfect?0xffb335:d?0x789aff:0x33f1ff;
   const hot=step(139,72,ds)*step(19,57,ds),seed=i*8752+92;
   const sky=pos(f,41*cos(i*2.25),89+sin(i)*11,17);
   bolt(pair[d],pair[1-d],seed,.193,ink,lit*energy,14,false);
   for(const p of pair)discLight(glow,p,cam,5.6,ink,lit*.793);
   if(!calm&&hot>.01){
     bolt(sky,pair[d],seed+61,.46,ink,lit*hot*energy,24,true);
     discLight(glow,pair[d],cam,10.96,ink,hot*.592);
     if(i+1<world.discharge.length&&a.drift>.111){
        const next=world.discharge[i+1].pair[d];
        bolt(pair[d],next,seed+92,.216,0xffac2c,hot*a.drift,17,false)
     }
   }
 }
}

// Endurance detours. Distances below follow the curves of each individual
// track. Every moving object uses race time or the car's actual passage.
function scenicSpan(world,g){
 const id=g.scene;
 if(id===17)cloudSerpent(world);
 if(id===23)breachingPod(world,g);
 if(id===30){
   shutterMouth(world,g,g.reveal-12,false);
   shutterMouth(world,g,g.reveal+333,true)
 }
 if(id===14){
   for(let i=0;i<12;i++){
     const y=g.reveal+26+i*24.56;
     const f=cutFrame(g,y);
     for(let d of [-1,1]){
       const q=frame(pos(f,14.71*d,7.14),f.r,f.u,f.b);
       world.place('bronzeBell',m=>{
         m.block(frame(),3,.94,0,.68,20.71,.68,redwood);
         m.block(frame(),0,8.198,0,8.53,.802,.807,sunDark);
         m.block(frame(),0,8.62,0,8.691,.224,1.042,sunGold,M.lamp);
         m.ring([0,6.19,0],Z,1.482,.358,.417,13,sunGold,M.metal);
         m.lathe(O,Y,[[-2.67,3.74],[-2.37,3.89,sunGold,M.lamp],[-1.73,3.16],[-1.54,3.12,sunGold,M.metal],
           [2.73,2.658],[3.22,2.623,sunGold,M.metal],[4.865,1.41],[5.18,.424,redwood]],16,0x985724,M.metal);
         m.lathe(O,Y,[[-2.65,3.734],[-2.36,3.41,0x462034],[-.44,.11]],12,0x392345);
         m.sphere([0,-2.56,0],.741,.964,.741,0xff7438,M.lamp,1.172,7,5);
         for(let j=0;j<10;j++){
           const s=tilted(frame(),0,TAU*j/10);
           m.plate([pos(s,0,2.04,2.77),pos(s,.43,.84,2.9),pos(s,0,-.47,3.086),pos(s,-.43,.84,2.9)],s.b,.12,sunGold,M.lamp)
         }
       },d>0?q:tilted(q,0,PI),1,.77)
     }
   }
 }
 if(id===16||id===19){
   for(let j=0;j<14;j++){
     const f=bankFrame(g,g.reveal+16+22*j);
     for(let d of [-1,1]){
       const p=pos(f,d*(22+4*cos(j*1.94)),-3);
       if(!world.clear(p,7,19,7))continue;
       if(id===16){
         world.place('festival',m=>{
           m.cyl([0,3,0],Y,.359,19,7,redwood);
           m.box([0,12.19,0],8.676,.387,.411,sunDark);
           for(let k of [-1,0,1]){
              const h=k?9.6:6.981;
              m.rod([k*3,h,0],[k*3,12.24,0],.053,sunGold,0,4);
              templeLantern(m,frame(),k*3,h,0,k?.993:1.34,k?0xff4a14:0xff9622)
           }
         },levelFrame(f,p),1,.61)
       }else{
         world.place('ginkgo'+(j%3),m=>{
           const rand=rng(j+188);
           m.rod([0,-16,0],[0,10,0],1.18,sunDark,M.rock,7,.559);
           for(let h=0;h<11;h++){
             const a=h*2.396,v=h%4+2.15,top=[v*sin(a),rand(9,16),v*cos(a)];
             m.rod([0,3+h*.42,0],top,.37,sunDark,M.rock,5,.13);
             m.sphere(top,3.73,2.82,3.19,[0xe36819,0xf1970a,0xffce4f][h%3],M.tree,h,7,4,false)
           }
         },frame(p),1,.77)
       }
     }
   }
 }
 if(id===18||id===21||id===28){
   const gold=id===21,shards=id===18;
   for(let n=0;n<17;n++){
     const f=cutFrame(g,g.reveal+34+n*16.51),p=pos(f,0,1.94);
     const q=tilted(frame(p,f.r,f.u,f.b),0,0,n*.132);
     if(gold){
       if(n%4===0)world.place('irisDial',m=>celestialDial(m,14,false),q,1,.74)
     }else{
       world.place('hoop'+id+n%3,m=>{
         const ink=shards?[0xff88bb,sunGold,0x29fbfc][n%3]:n%2?iceViolet:iceLight;
         for(let d of [-1,1]){
           const f=tilted(frame(),0,0,d<0?PI:0),v=[[-5.961,10.243],[5.961,10.243],[11.92,0],[5.961,-10.243]];
           for(let i=0;i<3;i++){
              const p=t=>pos(f,...v[i+t],0);
              m.beam(p(0),p(1),shards?.676:1.17,.711,shards?roofTile:iceDark);
              m.beam(mad(p(0),Z,.433),mad(p(1),Z,.433),.226,.278,ink,M.lamp,n+1)
           }
           m.block(f,0,10.58,0,3.36,1.34,1.423,iceDark,M.metal);
           for(let k=0;k<5;k++)m.block(f,k*.566-1.13,10.59,.756,.286,.77,.077,ink,M.lamp,k+1)
         }
       },q,1,.665)
     }
   }
 }
 if(id===20||id===29){
   for(let k=0;k<16;k++){
     const f=cutFrame(g,g.reveal+42+k*16.98),sun=id===20;
     for(let d of [-1,1]){
       const q=frame(pos(f,d*16.143,-.911),f.r,f.u,f.b);
       if(sun){
          world.place('solarVent',m=>{
            m.cyl([0,-6,0],Y,2.56,12,10,sunDark,M.metal);
            m.lathe(O,Y,[[-3,3.3],[-2.39,3.24,sunGold,M.lamp],[-1,2.74],[.216,3.327],[.496,3.327,0xff5511,M.lamp],[.485,2.238,sunGold,M.lamp]],12,0x54354a,M.metal)
          },q,1,.81)
       }else{
          const c=[iceMint,0x1991fe,iceViolet,0xff5cab][k%4];
          world.place('resonator'+k%4,m=>{
             for(let j=-1;j<=1;j++)iceBlade(m,[j*2.073,-7,.586],1.892,j?18.563:26,2.494*j,.03,c,true);
             m.ring([0,4,0],Y,4.592,.25,.143,12,c,M.lamp)
          },q,.951+.21*sin(k*1.2),.73)
       }
     }
   }
 }
}
function enduranceShow(world,fx,cam,solid,alpha,glow,t,detail,calm){
 const {id,g,age,y}=fx;
 if(id===30)blackoutRails(fx,cam,glow,t,calm);
 if(age<0||y-g.reveal>362)return;
 const z=y-g.reveal;
 const power=step(0,.549,age)*step(351,283,z);
 if(id===14)return ringingSpan(fx,cam,glow,calm);
 if(id===15||id===27){
   firebirdPass(fx,cam,solid,glow,detail,calm);
   return fleckStorm(fx,cam,solid,glow,detail,calm,power)
 }
 if(id===16)return risingLanterns(fx,cam,solid,glow,detail,calm);
 if(id===17)return serpentBody(fx,cam,solid,glow,detail,calm);
 if(id===18||id===21||id===28||id===29)return phasePass(fx,cam,solid,glow,detail,calm,power);
 if(id===19||id===26)return fleckStorm(fx,cam,solid,glow,detail,calm,power);
 if(id===20)return coronaSpan(fx,cam,glow,detail,calm,power);
 if(id===22||id===30)return borealStream(fx,cam,solid,glow,detail,calm,power);
 if(id===23)return whalePlume(world,fx,cam,solid,glow,detail,calm);
 if(id===24||id===31)return cometShower(fx,cam,solid,glow,detail,calm,power);
 if(id===25)return calvingWall(fx,cam,solid,alpha,glow,detail,calm)
}
function ringingSpan(fx,cam,glow,calm){
 const {g,y,age}=fx;
 for(let k=0;k<12;k++){
   const s=g.reveal+26+k*24.56,delta=s-y;
   if(delta< -31||delta>154)continue;
   const f=cutFrame(g,s),a=step(-11,1,age*98-(s-g.reveal)),pulse=step(160,12,delta)*step(-31,-6,delta)*a;
   if(!pulse)continue;
   for(let d of [-1,1]){
     const p=pos(f,14.71*d,4.6);
     discLight(glow,p,cam,7.52,sunGold,.94*pulse);
     for(let i=0;i<(calm?1:3);i++){
       const t=mod(age*(calm?.529:1.214)+i/3-k*.316,1);
       const ink=i?0xff8027:0xffda74,R=3.13+7.83*t;
       glow.ring(mad(p,f.u,-4*t),f.u,R,.075+.22*(1-t),0,24,tint(ink,pulse*(1-t)),M.stream,1.33)
     }
   }
   const halo=clamp(1-abs(delta-17)/72);
   if(halo>.01){
     const line=Array.from({length:23},(_,j)=>pos(f,14.6*cos(j*PI/22),4.87+10.1*sin(j*PI/22)));
     ionRibbon(glow,cam,line,.887,sunGold,pulse*halo,0);
     ionRibbon(glow,cam,line,.089,0xffdf66,pulse*halo,0)
   }
 }
}
function risingLanterns(fx,cam,solid,glow,detail,calm){
 const {g,y,age}=fx;
 const n=detail>.59?97:57,t=age*(calm?.45:1);
 const seed=rng(3729);
 for(let j=0;j<n;j++){
    const z=g.reveal+seed(21,355),ds=z-y,side=j%2?1:-1,rise=age-(z-g.reveal)/114;
    const w=seed(.463,1.29),x=seed(13.37,31),start=seed(-3,9),v=seed(4.76,8.54),phase=seed(0,TAU);
    if(ds< -27||ds>178||rise<0)continue;
    const f=cutFrame(g,z);
    const v0=start+rise*v,reach=step(3,15,v0);
    const p=pos(f,side*(x-reach*18.69+2.3*sin(t*.91+phase)),v0,3.353*sin(t+phase));
    const a=tilted(levelFrame(f,p),.083*sin(t*1.34+j),t*.42+phase,.14*cos(t*1.11+j));
    const ink=j%4?0xff2e0c:sunGold;
    solid.cyl(p,a.u,w,2.343*w,7,ink,M.lantern,j,w*1.111,true,false);
    solid.cyl(pos(a,0,1.17*w),a.u,1.116*w,.08*w,7,0xffba54,M.lamp);
    solid.cyl(pos(a,0,-1.134*w),a.u,w,.23*w,7,0xffae3a,M.lamp);
    discLight(glow,p,cam,4.849*w,0xff5d31,.43);
    if(!calm&&j%3===0)ionRibbon(glow,cam,[p,pos(a,0,-2.78,0),pos(a,1.457*sin(t),-5,0)],.26,sunGold,.88)
 }
}


function phasePass(fx,cam,solid,glow,detail,calm,power){
 const {g,id,y,age}=fx,t=age*(calm?.342:1);
 const iris=id===21,surge=id===28,crystal=id===29;
 if(power<.005)return;
 const n=crystal?16:17;
 for(let j=0;j<n;j++){
   const z=g.reveal+(crystal?42+j*16.98:34+j*16.51),ds=z-y;
   if(ds< -23||ds>153)continue;
   const f=cutFrame(g,z),c=pos(f,0,1.94);
   const flash=step(-.093,.36,age-(z-g.reveal)/128)*step(153,77,ds)*power;
   const spark=step(118,34,ds)*step(-19,4,ds)*power;
   if(crystal){
     const ink=[iceMint,0x1991fe,iceViolet,0xff5cab][j%4];
     const k=1-step(0,65,abs(ds-9));
     for(let d of [-1,1]){
       const p=pos(f,d*16.143,11);
       const r=7.951+5.31*k;
       discLight(glow,p,cam,r,ink,spark*.65);
       glow.ring(mad(p,f.u,6.483*k-7),f.u,6.811-2.342*k,.22,0,17,ink,M.stream,spark*1.71);
       if(k>.018){
         const ring=[];
         for(let u=0;u<=10;u++){
           const a=u*PI/20;
           ring.push(pos(f,d*16.143*cos(a),9.38+3.3*sin(a)+k*7.53+sin(t*2.7+2.54*a)))
         }
         ionRibbon(glow,cam,ring,1.895,ink,k*.74,0);
         ionRibbon(glow,cam,ring,.123,pearl,k*.82,0)
       }
     }
     continue
   }
   if(iris){
     if(j%2)continue;
     // Hinged fan blades turn outward as one ring. Even at rest their
     // inner radius exceeds the full road width plus a camera margin.
     const open=step(97,27,ds),s=tilted(frame(c,f.r,f.u,f.b),0,0,j*.237+t*1.37);
     const N=16;
     for(let k=0;k<N;k++){
       const a=k*TAU/N,w=TAU/N;
       const P=(da,r,z=0)=>pos(s,r*cos(a+da),r*sin(a+da),z);
       const r=10.147+7.863*open,h=.178+.854*open;
       const A=P(0,14),B=P(.397*w,14),C=P(h+w*.85,r+.45,2.3),D=P(h,r,2.07);
       solid.quad(A,B,C,D,k%2?sunGold:0xc34b2f,M.metal);
       solid.quad(A,lerp(A,B,.18),lerp(D,C,.18),D,k%2?0xff9022:0xffdb6d,M.lamp,k+1);
       ionRibbon(glow,cam,[C,D],.487,sunGold,flash*.87,0)
     }
     if(spark>.025){
       glow.ring(c,f.b,11+open*3.174,.33,0,46,sunGold,M.stream,spark*1.39);
       for(let k=0;k<10;k++){
         const v=k*TAU/10+2*t;
         discLight(glow,pos(s,11.24*cos(v),11.24*sin(v)),cam,4.73,sunGold,spark*.45)
       }
     }
   }else if(surge){
     const ink=j%2?iceViolet:iceLight;
     if(ds<0||ds>130||!spark)continue;
     for(const d of [-1,1]){
       const arc=[];
       for(let k=0;k<=21;k++){
         const a=k*PI/21;
         const r=11.785+1.57*sin(j*4.5+a*3.83-t*4)+1.271*sin(k*23.1+t*16);
         const X=r*cos(a),H=1.89+r*sin(a);
         arc.push(pos(f,d*X,H,1.41*cos(k*29.6+t*8+j*1.84)+d*2.76*sin(2*a+j+t*2)))
       }
       ionRibbon(glow,cam,arc,.866,ink,spark*.77,0);
       ionRibbon(glow,cam,arc,.123,pearl,spark*.908,0)
     }
     const pulse=mod(t*1.68-j*.33,1);
     if(j%3===1)glow.ring(mad(c,f.b,-14*pulse),f.b,10.133+pulse*3.6,.44,0,25,iceLight,M.stream,flash*(1-pulse))
   }else{
     const tintList=[0xf44bcf,0xffc348,0x59eacf,0x6f6cff,0xecfcff];
     for(let d=0;d<6;d++){
       const a=t*.92+j*.36+d*TAU/6,paint=tintList[(d+j)%5];
       const P=(angle,r,dz)=>pos(f,r*cos(angle),1.91+r*sin(angle),dz);
       const aa=P(a,10.503,0),bb=P(a+.061,10.41,.42),cc=P(a+.532,10.44,-9.85);
       glow.quad(aa,bb,cc,P(a+.438,10.61,-9.54),paint,M.stream,flash*.56);
       if(ds<107)ionRibbon(glow,cam,[aa,cc],.211,paint,spark*1.27,0)
     }
   }
 }
}
function fleckStorm(fx,cam,solid,glow,detail,calm,power){
 const {id,g,y,age}=fx;
 if(power<.01)return;
 const snow=id===26||id===27,wing=id===15||id===27;
 const t=age*(calm?.382:1),n=round((wing?51:snow?243:173)*(detail<.64?.5:1));
 const seed=rng(1254+17*id);
 const band=snow?0xcfefff:0xffbc28;
 const span=wing?106:143;
 for(let k=0;k<n;k++){
    const s=mod(seed(0,span)-y-t*seed(7,19),span)-11;
    const q=cutFrame(g,y+s);
    const a=t*seed(1,2.2)+k*2.39,r=seed(4.631,16.2),wave=sin(a),hi=5+r*(.313+.681*wave);
    const x=cos(a)*r;
    if(y+s>g.length-106)continue;
    const h=abs(x)<10?max(9.66,hi):hi;
    const p=pos(q,x,h),w=power*step(-12,6,s)*step(span-13,span*.58,s)*seed(.19,.915);
    if(w<.018)continue;
    const ink=snow?(k%3?iceLight:0xe6ecff):k%3?sunGold:0xff6b1e;
    if(snow&&!wing){
       glow.panel(p,w*1.94,w*1.94,cam,0xeafaff,M.glow,1.16);
       if(k%3===1)ionRibbon(glow,cam,[p,pos(q,x+1.14,h-.38,1.731)],.036,ink,power*.68);
       continue
    }
    const f=tilted(frame(p,q.r,q.u,q.b),a,.38*sin(k*2.39+t),a*1.57);
    const P=(x,z,h=0)=>pos(f,x*w,h*w,z*w);
    const A=P(0,-1.576),B=P(0,1.27),C=P(.775,.336),D=P(-.78,.342),tip=P(0,.122,.344);
    solid.tri(A,tip,C,ink,M.lamp);solid.tri(B,C,tip,ink,M.metal);
    solid.tri(A,D,tip,band,M.metal);solid.tri(D,B,tip,band,M.lamp);
    if(k%4===0)discLight(glow,p,cam,2.433*w,ink,.51)
 }
 for(let d of [-1,1]){
   const line=[];
   for(let j=0;j<=24;j++){
     const f=cutFrame(g,y+5+j*3.72),a=t*1.9-5.8*j/24;
     line.push(pos(f,d*11.79*sin(a),7.327+7.266*d*cos(a)))
   }
   ionRibbon(glow,cam,line,snow?1.217:.891,band,power*.38);
   ionRibbon(glow,cam,line,.121,band,power*.72)
 }
}
function coronaSpan(fx,cam,glow,detail,calm,power){
 const {g,y,age}=fx;
 const t=age*(calm?.48:1);
 for(let j=0;j<16;j++){
   const s=g.reveal+42+j*16.98,d=s-y;
   if(d< -14||d>156)continue;
   const f=cutFrame(g,s);
   const strength=power*step(156,53,d)*step(-14,1,d);
   const k=step(131,26,d);
   const height=15.523+9.8*k+2.86*sin(4*t+j*3.97);
   for(let sign of [-1,1]){
     const ink=sign<0?0xff2c08:0xff8a26,root=pos(f,sign*16.143,.51);
     discLight(glow,root,cam,8.71,ink,.97*strength);
     for(let b=0;b<2;b++){
       const line=[];
       for(let i=0;i<=14;i++){
         const a=i/14,phase=t*3.11-j*7.574+a*4.3+PI*b;
         const X=sign*(16.143-17.522*a*a+2.541*a*sin(phase));
         const h=height*sin(a*2.159)+2.42*a*cos(phase);
         line.push(pos(f,X,h,9.721*a+3.355*a*sin(phase)))
       }
       ionRibbon(glow,cam,line,1.616,ink,strength*.668,.55);
       ionRibbon(glow,cam,line,.23,sunGold,strength*.83);
       if(detail>.57&&!calm&&d>10){
         const rand=rng(2756+j);
         for(let k=0;k<9;k++){
           const v=mod(rand()+t*rand(.853,1.589),1);
           const p=pos(f,sign*(16.14+v*rand(-6,6)),v*(rand(22,49)-23*v),v*rand(-4,7));
           glow.panel(p,.56,.66,cam,sunGold,M.glow,strength*1.62)
         }
       }
     }
   }
 }
}


function borealStream(fx,cam,solid,glow,detail,calm,power){
 const {g,y,age,id}=fx,night=id===30;
 const t=age*(calm?.42:1);
 if(power<.003)return;
 const tones=night?[0x4595ff,0x12ffde,0xa631ff,0x31ffc5]:[0x11ffc5,0x42f3ff,0xab58ff,0x60fff0];
 const n=night?6:4;
 for(let j=0;j<n;j++){
   const d=j%2?1:-1,col=tones[j%4],r=night?9.9+j*.69:14+3*j;
   const line=[];
   for(let k=0;k<=26;k++){
     const u=k/26,z=y-12+u*153,f=cutFrame(g,z),v=.083*z+t*2.391+j*.881;
     const a=night?.232*v:.326*v+1.315*j;
     const x=night?d*(r+3.81*sin(a)):d*r*cos(a);
     const h=night?5.75+3.38*cos(a)+2.39*sin(.54*v+j*1.334):12.66+4.156*sin(a)+4.24*cos(.566*v);
     const p=pos(f,x,h);
     line.push(p);
     if(night){
       const b=1.42+1.07*cos(a);
       if(k%2===1)discLight(glow,p,cam,b,col,power*.638);
       if(k%4===0){
         const tail=Array.from({length:6},(_,s)=>pos(f,x+d*.318*sin(v+s*2.3),h+s*.419,2.58*s));
         ionRibbon(glow,cam,tail,.195,col,power*.907)
       }
     }else if(k){
       const height=24.54+5.31*sin(v);
       const A=line[k-1],B=p;
       glow.quad(A,B,mad(B,Y,height),mad(A,Y,height),col,M.curtain,power*.81,[[k-1,0],[k,0],[k,1],[k-1,1]]);
       if(k%3===0)discLight(glow,p,cam,6.17,col,.28*power)
     }
   }
   ionRibbon(glow,cam,line,night?.737:3.144,col,power*(night?.73:.293));
   ionRibbon(glow,cam,line,night?.087:.26,col,power*(night?.987:.714))
 }
 for(let j=0;j<(detail>.62?76:38);j++){
   const a=j*2.399+t+.412*sin(1.428*t+j);
   const z=y+mod(97*j*.618-t*16,117)-5;
   const f=cutFrame(g,z),r=9+3*sin(3*j+.887*t);
   const p=pos(f,r*sin(a),9.8+r*cos(a));
   glow.panel(p,.365+.213*sin(j*4.41),.76,cam,tones[j%4],M.glow,power*2.15)
 }
 // Translucent bells swim above the glowing rails in the dark channel.
 if(night)for(let j=0;j<9;j++){
   const z=g.reveal+42+j*31.347,ds=z-y;
   if(ds< -15||ds>156)continue;
   const f=cutFrame(g,z),ink=tones[j%4];
   const p=pos(f,(9.8+2.469*sin(t*1.3+j))*(j%2?1:-1),6.873+3.13*sin(t*1.87+j));
   const r=1.87+.73*sin(t*2.06+j);
   glow.sphere(p,r,r*.68,r,ink,M.holo,power*.97,10,5);
   glow.ring(p,f.u,r*.913,.086,0,21,ink,M.stream,power*1.58);
   for(let a=0;a<7;a++){
     const line=[p];
     for(let k=0;k<8;k++)line.push(add(p,orient(f,r*.71*cos(a*.89)+sin(k*.79-a-t*4)*.329,-.51*k,r*.71*sin(a*.89)+k*.257)));
     ionRibbon(glow,cam,line,.104,ink,power)
   }
 }
}
function cometShower(fx,cam,solid,glow,detail,calm,power){
 const {id,g,age,y}=fx,t=age*(calm?.49:1),eclipse=id===31;
 if(power<.001)return;
 const size=eclipse?8.61:3.219;
 const posAt=age=>{
    const f=cutFrame(g,y+(eclipse?71.7+7.88*cos(age*1.417):64.72-8.98*age+9*sin(.951*age)));
    const x=(eclipse?8:19)*sin(1.39*age-.991);
    const h=(eclipse?21.72:13.17)+3.132*sin(2.38*age);
    return pos(f,x,h)
 };
 const p=posAt(t),ink=eclipse?0xff6dc3:0x54dfff,base=eclipse?0x5940ac:0x604bfa;
 if(eclipse){
   const r=size*power,q=facing(p,sub(p,cam.p));
   solid.sphere(p,r,r,r,0x241347,M.rock,0,20,13);
   for(let k=0;k<3;k++){
     const a=tilted(q,.17*cos(t*1.061+k*1.2),.127*sin(k*.469+t*1.86),0);
     const R=r*(1.078+.174*k);
     solid.ring(p,a.b,R,k?.211:.436,.154,48,k?ink:iceLight,M.lamp,k);
     const light=[];
     for(let n=0;n<=44;n++)light.push(pos(a,R*cos(n*TAU/44),R*sin(n*TAU/44),0));
     ionRibbon(glow,cam,light,k?1.2:2.32,k?ink:iceLight,power*.687,0)
   }
   for(let j=0;j<23;j++){
     const a=j*TAU/23+t*.43;
     const v1=pos(q,cos(a)*r*1.07,sin(a)*r*1.07),v2=pos(q,cos(a)*r*2.77,sin(a)*r*2.77);
     ionRibbon(glow,cam,[v1,v2],.837,j%2?ink:iceLight,.897*power,.924)
   }
 }else{
   const r=size*power;
   solid.sphere(p,r,r,r,iceLight,M.lamp,0,9,6);
   discLight(glow,p,cam,12.63,0x31d5fa,power);
   for(let j=0;j<7;j++){
     const tail=[];
     for(let k=0;k<=15;k++){
       const v=k/15,s=t-v*1.88;
       const point=posAt(s),a=j*2.39+s*5;
       tail.push(add(point,orient(cam,3.529*v*sin(a),4.91*v*cos(a)+2.55*v,-43.627*v)))
     }
     ionRibbon(glow,cam,tail,j?.784:4.212,j%2?base:ink,power*.94)
   }
 }
 const rand=rng(41937);
 for(let j=0;j<(detail>.52?49:27);j++){
   const z=g.reveal+rand(39,443),u=mod(rand()+t*rand(.394,.765),1),d=j%2?1:-1;
   const x=d*(rand(26,58)-u*46),h=rand(24,49)-u*19;
   if(z-y< -10||z-y>178)continue;
   const f=cutFrame(g,z),a=pos(f,x,h),b=pos(f,x+d*29,h+14,-12);
   const amt=step(0,.12,u)*step(1,.67,u)*power;
   ionRibbon(glow,cam,[a,b],.126+(j%4)*.147,j%3?ink:base,.97*amt);
   discLight(glow,a,cam,j%3?1.269:2.425,iceLight,.82*amt)
 }
}
function calvingWall(fx,cam,solid,alpha,glow,detail,calm){
 const {g,y,age}=fx;
 const seed=rng(142389);
 for(let j=0;j<14;j++){
   const z=g.reveal+34+j*19.43,d=z-y;
   if(d< -29||d>149)continue;
   const f=cutFrame(g,z);
   for(let dir of [-1,1]){
     // The fracture travels ahead. Every block falls away from the guide
     // rail and tumbles about its own centre, leaving the apex unobstructed.
     const time=age-(z-g.reveal)/89.3-.186*dir;
     const wave=step(-.24,.064,time)*step(1.98,.087,time);
     const base=pos(f,dir*14.87,3.3);
     if(wave>.011){
        discLight(glow,base,cam,9.8,0x52f8ff,wave*.65);
        const line=Array.from({length:8},(_,k)=>pos(f,dir*(14.57+1.16*sin(k*14.26)),k*3.729-3,2.344*sin(16.5*k)));
        ionRibbon(glow,cam,line,.469,pearl,wave)
     }
     for(let k=0;k<5;k++){
       const dt=max(0,time-.089*k+sin(j*18+k)*.109)*(calm?.68:1);
       if(dt>2.217)continue;
       const v=dir*(15.92+k*.874+dt*(4.27+1.32*k)),h=1.23+k*5.3+dt*(3+.61*k-11.3*dt);
       const p=pos(f,v,h,3.58*cos(j*453+k*17.2)+dt*sin(k)*3);
       const frame1=tilted(frame(p,f.r,f.u,f.b),dt*(k%3-.79),.565*j+dt*1.169,dir*(.184-dt*(.671+k*.144)));
       const size=step(-5,41,age*91)*step(2.241,1.683,dt)*step(149,106,d);
       shard(solid,p,mul(frame1.u,6.85*size),mul(frame1.r,3.9*size),mul(frame1.b,5.93*size),[0x54bee2,0x56a2dc,0x26558f,0x94edff,iceLight][k],M.frost)
     }
     if(time>.083&&time<1.98&&!calm)for(let k=0;k<(detail>.6?14:7);k++){
       const dt=mod(time+k*.373,1),p=pos(f,dir*(12.118+dt*seed(.4,13.5)),dt*(seed(17,32)-16*dt),seed(-7.5,7.5));
       glow.panel(p,.61,1.179,cam,iceLight,M.froth,2+k);
       if(k%3===0)alpha.panel(mad(p,Y,-4*dt),7.11*dt,9.33*dt,cam,0xc1e6f8,M.smoke,(1-dt)*.752)
     }
   }
 }
}
