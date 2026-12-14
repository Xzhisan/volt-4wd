
// Thunder Coils and Tidal Cascade share only the course construction kit.
// Build the large silhouettes once. Nearby moving parts have separate bounds.
function cloudPillar(m,p,r,base,pal,rand){
 const h=p[1]-base,k=rand(.78,1.1),b=0x414366,c=rand()>.4?0x595179:0x534a71;
 if(h<7)return;
 const shaft=(a,d,lo,hi,color,mat=M.rockface)=>{
   m.cyl(mad(p,Y,(a+d)*.5),Y,r*lo,d-a,7,color,mat,0,r*hi,false)
 };
 shaft(-h,-3,1.15,.7,c);shaft(-3,.1,.74,.52,b);shaft(0,r*k,.594,.08,c);
 if(rand()<.28){
   shaft(-3,-1,.812,.817,0x202840,M.flat);
   shaft(-1.32,-.97,.824,.823,pal.secondary,M.lamp)
 }
}
function inductor(m,p,r,base,seed,pal){
 const h=p[1]-base,s=r/5;
 m.cyl(mad(p,Y,-.5*h),Y,r*.9,h,8,0x343658,M.rockface,0,r*.662,false);
 for(let [x,y,w,col,mat] of [[-.64,1,.9,0x282e46],[.25,.422,1.043,0x8595ad],[.54,.156,.987,pal.primary,M.lamp],[2.1,3,.62,0x202a4d],[3.7,.44,.83,0x87889b]]){
    m.cyl(mad(p,Y,x*r),Y,w*r,y*r,10,col,mat,seed)
 }
 for(let k=0;k<4;k++)m.cyl(mad(p,Y,(4+k*.39)*r),Y,(.74-k*.084)*r,.89*s,9,k%2?0xdf9c34:0x9af8ff,k%2?M.flat:M.lamp,seed);
 m.rod(mad(p,Y,1.1*r),mad(p,Y,r*5.7),r*.32,alum,M.flat,8,r*.103);
 m.ring(mad(p,Y,2.143*r),Y,r*1.212,r*.166,r*.181,15,pal.primary,M.lamp,1)
}
function stormArc(m,a,b,rand,seed,thick=.45){
 // Branching conducting ribbons, animated in the material at cloud scale.
 const pt=(t,k)=>mad(lerp(a,b,t),[rand(-1,1),rand(-.42,.42),rand(-1,1)],k);
 const length=dist(a,b),n=clamp(round(length/5),7,36);
 let u=a;
 for(let i=1;i<=n;i++){
    const t=i/n,v=i===n?b:pt(t,min(length*.041,9.5));
    const axis=unit(cross(sub(v,u),Z)),ray=(x,y,w,k)=>{
       m.quad(mad(x,axis,-w),mad(y,axis,-w),mad(y,axis,w),mad(x,axis,w),0x80eaff,M.arcFlash,seed,[[0,(i-1)/n],[0,t],[1,t],[1,(i-1)/n]])
    };
    ray(u,v,thick*2,1);
    if(i%6===2&&i<n-2){
      const c=mad(u,[rand(-.8,.8),-.46,rand(-.8,.8)],length*.118),d=mad(c,[rand(-.6,.6),-.42,rand(-.57,.57)],length*.117);
      ray(u,c,thick*.89);ray(c,d,thick*.45)
    }
    u=v
 }
}
const stormGold=0xf6a622,stormCyan=0x4ff8ff,stormBlue=0x173367;
// A custom open-jawed mechanical dragon, a ride-through assembly. The crest,
// cheek plates, eyebrows, illuminated irises, fangs and horns are lofted
// around local +Z, facing the oncoming cars.
function thunderHead(world,f,scale,flying=false){
 const m=new Mesh(),near=new Mesh();
 const P=(x,y,z)=>pos(f,x*scale,y*scale,z*scale);
 const a=stormGold,c=stormCyan,b=stormBlue,red=0xd33b23;
 const cover=(rows,col,material=M.flat)=>{
   m.loft(rows.map(([z,w,y,h])=>[[-w*.74,y],[-w,y+h*.29],[-w*.954,y+h*.66],[-w*.69,y+h*.93],[0,y+h],[w*.69,y+h*.93],[w*.954,y+h*.66],[w,y+h*.29],[w*.74,y],[0,y-.22]].map(([x,y])=>P(x,y,z))),col,material,0,true,true,.246)
 };
 cover([[-17,9,9.8,11.1],[-10,16,8.76,12.67],[-2,14.69,8.876,14.96],[4,13.68,9.64,10.51],[10,7.06,10.08,5.42],[16.53,7.059,10.27,5.23],[19.4,5.96,10.52,3.86]],(u,i)=>u===0||u===7?0xcb7511:u===8||u===9?navy:i>4?0xf4ae32:stormBlue);
 cover([[4.7,8.139,9.616,1.31],[12.36,8.301,9.732,1.203],[18.57,7.541,9.539,1.284],[19.961,6.711,9.717,.881]],(i,j)=>j===2?red:i===2||i===5?0x932b18:0x6d2734);
 cover([[-14,3.77,19,3.08],[-4,4.736,22.216,5.82],[1,4.09,20.71,4.163],[10,2.29,15.21,3.63],[17.26,1.05,15.019,.71]],(i,j)=>i===3||i===4?0xffde71:stormGold);
 function shard(target,pts,w,col,mat=M.flat){
   const data=pts.map(([x,y,z,k])=>[P(x-w*k,y,z),P(x,y+w*k*.86,z+.38*k*w),P(x+w*k,y,z),P(x,y-.676*w*k,z-.4*k*w)]);
   target.loft(data,col,mat,0,true,true,.059)
 }
 for(let d of [-1,1]){
    const side=([x,y,z,k])=>[x*d,y,z,k],point=(x,y,z)=>P(x*d,y,z);
    const plate=(rows,w,col,mat=M.flat)=>shard(m,rows.map(side),w,col,mat);
    // Horns and gold inlay.
    plate([[9.6,18.391,-4,1.1],[12.75,25.46,-8,.87],[17.3,31.19,-12,.63],[15.91,34.04,-16,.37],[22,43.8,-24,.016]],3.862,(i,j)=>j===1?red:i===0?0xffe280:a);
    plate([[12.9,27,-7,.91],[21,31,-11,.58],[26,37,-14,.04]],1.532,a);
    plate([[11.52,20.51,-2,.8],[17.58,31.5,-10,.5],[18.13,32.15,-11,.04]],.412,c,M.lamp);
    for(let j=0;j<4;j++){
      const h=16.8-3*j;
      plate([[10.69,h,-3,1],[14.49,h+1.41,-4,1.2],[20.6-j,h+4,-10,.76],[31.18-2*j,h+10.5,-22,.019]],3.609,(i,n)=>i===0?0xf7df92:n===3?0xea8821:a);
      plate([[15.93,h+1.71,-1,.84],[20.4-j,h+4,-5,.4],[28-2*j,h+9,-18,.01]],.46,c,M.lamp)
    }
    // Upper orbital plates and luminous almond-shaped eye.
    const color=(v,w)=>v===1?0xffd95b:0xfba22b;
    plate([[5.652,15.4,15.29,.22],[9.6,18.18,13.55,.97],[14.94,21.159,11.18,1],[21.47,24.69,-1,.02]],2.214,color);
    const eye=(pts,ink,mat=M.flat)=>m.face(pts.map(q=>point(...q)),ink,mat);
    eye([[5.53,14.6,15.61],[8.66,17.63,14.18],[17.39,20.08,11.85],[14.93,12.591,14.31],[8.56,12.731,15.411]],navy);
    eye([[6.84,14.339,16.08],[16.419,19.33,12.651],[13.578,14.297,15.147],[9.31,13.731,16.12]],c,M.lamp);
    eye([[11.45,13.681,16.99],[10.038,16.49,17.09],[12.517,17.42,16.76]],0x142360);
    if(!flying)world.light(point(10.02,15.48,16.469),3.5*scale,c,.502);
    plate([[7.6,13.5,16.42,.28],[11.94,12.365,15.93,.75],[15.562,14.293,13.58,1.19],[19.241,18.062,2,.09]],2.011,a);
    // Side cheeks take the load from the crest down to the track base.
    plate([[14.29,-2,-9,1.01],[14.2,6.53,-7,.95],[12,12.5,-3,.91]],4.13,b);
    plate([[13.62,-.75,-6,.97],[11,6.79,-2,.76],[13.43,12.87,0,.5]],1.71,a);
    for(let i=0;i<4;i++){
      const z=16.45-i*2.4,x=8.625+i*.671;
      near.rod(point(x,10.32,z),point(x+.71,6.167+i*.69,z+.706),1.184*scale,0xfff4c8,M.flat,6,.046,true);
      near.ring(point(x,10.087,z),f.u,1.018*scale,.15*scale,.329*scale,8,0x92563d)
    }
    m.rod(point(8.31,12.79,17.7),point(9.5,4.03,21.788),1.55*scale,0xffeeaf,M.flat,7,.043,true);
    m.rod(point(8.579,-1.9,12.61),point(9.744,3.521,15.703),1.171*scale,0xfdf6db,M.flat,8,.033,true);
    m.rod(point(4.86,14.383,17.01),point(5.39,15.826,18.73),1.788*scale,0x7c4326,M.flat,8,1.562*scale,true);
    m.rod(point(5.39,15.826,18.73),point(5.414,15.886,18.833),1.284*scale,navy,M.flat,8,1.197*scale,true);
    const muzzle=(points,col,mat=M.flat)=>eye(points.map(([x,y,z])=>[x,y,19.7+z]),col,mat);
    muzzle([[.32,14.651,.4],[4.73,14.59,.16],[6.61,12.67,.2],[5.7,11.02,.72],[.72,10.74,1.16]],0xf5ac33);
    muzzle([[1.16,13.44,1.041],[4.67,13.82,.846],[5.83,12.63,.793],[4.33,11.68,1.414],[2.387,11.691,1.821]],navy);
    muzzle([[1.869,13.08,1.196],[4.738,13.343,1.369],[4.894,12.925,1.468],[2.264,12.581,1.761]],0xff8d19,M.lamp);
    muzzle([[.13,10.277,.542],[6.761,10.388,.529],[7.686,9.28,.014],[.13,9.126,.29]],0xf5c746);
    plate([[.824,11.34,21.34,.318],[.932,13.8,20.55,.71],[2.48,16.04,16.49,.73],[4.268,17.18,8.11,.083]],1.415,0xf5c84a);
    for(let j=0;j<3;j++){
       const x=1.34+1.935*j;
       m.rod(point(x,9.714,19.225),point(x+.38,8.18-.59*j,19.982),1.011*scale,0xffeabb,M.flat,6,.09,true);
       const h=7.42-.61*j;
       m.beam(point(10.924,h,14.821),point(14.014,h+2.1,3.445),.29,.2,0xffd745,M.lamp)
    }
    const trail=t=>point(6.53+30.7*t,12.11+4.791*sin(t*6.65)+10.8*t*t,15.72-18.6*t*t+6.1*sin(t*5.25));
    for(let k=0;k<16;k++){
       m.rod(trail(k/16),trail((k+1)/16),(.61-k*.034)*scale,a,M.flat,6,(.586-k*.035)*scale);
       m.beam(mad(trail(k/16),f.u,.229),mad(trail((k+1)/16),f.u,.229),.097,.097,0xffdf55,M.lamp)
    }
    m.beam(point(13.5,-3.3,11.74),point(10.38,-1.75,-9.22),5.4*scale,3.51*scale,b);
    for(let j=0;j<3;j++)m.beam(point(10.96,-.951+j*.298,14-j*.54),point(12.61,.372+j*.481,-8),.146*scale,.184*scale,j%2?a:c,M.lamp);
    if(flying){
      plate([[10.2,3.168,-7,.98],[10.91,1.66,7,.81],[6.63,.632,16,.31]],2.263,a);
      continue
    }
    const mount=point(13,-2.47,-3);
    m.cyl(mad(mount,Y,-18),Y,5.35*scale,37,9,steel,M.rockface,0,3.44*scale,false)
 }
 if(flying){
   cover([[-11,9.62,2.69,9.44],[-1,10.743,2.11,4.151],[9,8.513,1.17,2.716],[16.34,7.19,1.29,2.197]],(u,j)=>u===3||u===4?0x892836:j>2?0xffb34a:stormBlue);
   m.paste(near,frame());
   return m
 }
 world.put(m);world.put(near,.38,'extra')
}


function serpentRails(world,g,i){
 const {route:r,pal}=world;
 const [a,b]=g,R=(r.at((a+b)*.5).p[1]-r.at(a).p[1])*.5;
 for(let side of [-1,1]){
   const ink=side>0?stormCyan:stormGold,pearlIn=side===1?0x2c75b5:0xe77b10;
   for(let off=a;off<b;off+=88){
     const m=new Mesh(),jewels=new Mesh();
     for(let j=off;j<min(off+88,b);j+=8){
       const f=r.at(j),q=r.at(min(j+8,b)),idx=(j-a)/8;
       const A=(x,y,z=0)=>pos(f,side*x,y,z),B=(x,y)=>pos(q,side*x,y);
       const arch=idx%3===0;
       // Profiled rails follow the banking, even when the car is inverted.
       m.beam(A(10.12,-3.7),B(10.12,-3.7),1.227,1.972,0x223d68,0,0,f.r);
       m.beam(A(9.592,-2.729),B(9.592,-2.729),.348,.36,ink,M.lamp);
       m.beam(A(10.47,-2.746),B(10.47,-2.746),.177,.18,0xf5faff,M.lamp);
       m.beam(A(7.1,-.653),A(10.252,-3.916),1.682,.683,pearlIn,0,0,f.b);
       const scale=idx%2===0?1:.76;
       const wing=1+4.4*pow(abs(sin(idx*.147)),2);
       const base=A(9.604,-2.4),tip=A(12.71+wing,-1.73+2.95*scale,3.72),rear=B(10.48,-3.49);
       m.tri(base,tip,rear,ink);
       m.tri(A(11.45,-4.108),tip,rear,pearlIn);
       m.tri(base,tip,A(11.45,-4.108),0xad6e33);
       jewels.beam(tip,rear,.126,.128,pearl,M.lamp);
       if(arch){
         m.beam(A(9.524,-2.75),A(9.4,4.971),1.458,.89,0x232e51,0,0,f.b);
         m.beam(A(9.4,4.971),A(6.9,7.19),.921,1.27,0xa8c1cf,0,0,f.b);
         m.beam(A(9.314,4.721,.691),A(6.827,6.882,.691),.32,.236,ink,M.lamp);
         m.beam(A(9.101,1.261,.743),A(9.094,4.66,.742),.271,.221,ink,M.lamp);
         world.light(A(7.21,6.427,.824),3.18,ink,.48);
         if(side===1&&idx%6===0){
            m.beam(A(-7,7.31),A(7,7.31),.93,1.621,0x263b65,0,0,f.b);
            for(let x=-5;x<=5;x+=2)jewels.block(f,x,7.31,.716,1.514,.277,.262,x<0?stormGold:stormCyan,M.lamp,idx+1)
         }
       }
     }
     world.put(m);world.put(jewels,.36,'extra')
   }
 }
 // The rails do not form a planar ring. Radial ties end outside the
 // road edges, so the stagger at the foot of the loop stays open.
 const center=mad(r.at((a+b)*.5).p,Y,-R);
 const m=new Mesh(),wheel=new Mesh(),fx=new Mesh(),rail=rng(1024+i);
 m.cyl(center,X,R*.227,55,28,navy,M.flat,0,R*.204,true);
 for(let side of [-1,1]){
    const hub=mad(center,X,side*24.54),k=side>0?stormCyan:stormGold;
    m.cyl(hub,X,R*.33,4.2,36,steel);
    m.ring(hub,X,R*.39,2.34,2.34,48,alum);
    m.ring(mad(hub,X,2.482*side),X,R*.32,.928,.4,48,k,M.lamp);
    m.ring(mad(hub,X,2.73*side),X,R*.241,2.143,1.17,38,0xf6a42b,M.lamp);
    m.ring(mad(hub,X,3.48*side),X,R*.171,1.516,1.73,32,pearl,M.lamp);
    for(let j=0;j<12;j++){
       const theta=j*TAU/12,d=[0,-cos(theta),-sin(theta)];
       const rim=mad(hub,d,R*.59);
       m.beam(mad(hub,d,R*.265),rim,1.67,1.13,0x345590,0,0,X);
       m.beam(mad(mad(hub,d,R*.361),X,.86*side),mad(rim,X,.86*side),.461,.423,k,M.lamp);
       const f=r.at(mix(a,b,j/12));
       const root=pos(f,12.93*side,-2.71),outer=mad(root,f.r,5.89*side);
       // Final strut runs almost tangent to the edge of the roll cage.
       m.beam(root,outer,1.89,1.2,alum);
       m.cyl(outer,X,1.281,1.44,9,k,M.lamp);
       const bend=[outer[0],hub[1]+d[1]*R*.759,hub[2]+d[2]*R*.759];
       const line=lerp(rim,bend,.249);
       m.beam(outer,bend,1.938,1.672,0x25395e,0,0,X);
       m.beam(bend,rim,2.413,1.834,0x34415d,0,0,X);
       m.beam(mad(bend,X,side*.961),mad(rim,X,side*.96),.324,.412,k,M.lamp);
       m.beam(mad(outer,X,side*.81),mad(bend,X,side*.81),.37,.337,k,M.lamp);
       if(j%3===0){
          m.cyl(bend,X,2.413,3.71,10,navy);
          m.cyl(mad(bend,X,2.024*side),X,1.642,.354,10,k,M.lamp);
          m.beam(line,mad(hub,d,R*.432),.48,.93,0xc99939)
       }
       if(j%2===0)stormArc(fx,hub,mad(hub,d,R*.654),rail,j+side*.2,.621)
    }
    for(let j=0;j<16;j++){
       const radial=tilted(frame([side*28.14,0,0]),j*TAU/16);
       const p=(u,v,w)=>pos(radial,u,v*R,w*R);
       wheel.quad(p(0,.05,0),p(0,.138,.107),p(0,.211,.062),p(0,.099,-.011),j%2?k:0xeaeffe,j%2?M.lamp:M.flat)
    }
 }
 world.put(m);world.put(fx,.96,'rays');
 world.dynamic(wheel,center,t=>tilted(frame(center),t*.567*(i?1:-1)),.944)
}
function thunderCoils(world){
 const {route:r,pal}=world,rand=rng(322653);
 thunderHead(world,tilted(frame(mad(r.at(r.reverse?r.length-92:92).p,Y,4.85)),.271),1.205);
 for(let i=0;i<r.loops.length;i++)serpentRails(world,r.loops[i],i);
 for(const n of [1,2]){
   const [a,b]=r.loops[n-1],X0=(r.at(a).p[0]+r.at(b).p[0])*.5,z=r.at(a).p[2];
   const m=new Mesh(),fx=new Mesh();
   for(let d of [-1,1]){
      const p=[X0+d*87,-1,z+(n===1?0:-57)],top=mad(p,Y,149);
      m.cyl(mad(p,Y,-84),Y,23,168,8,0x413859,M.rockface,0,12.43);
      m.cyl(mad(p,Y,61),Y,7.18,128,8,0x182946,M.flat,0,3.881);
      for(let k=0;k<5;k++){
        const y=k*25,base=mad(p,Y,y);
        m.cyl(base,Y,10.49-k,4.26,8,0x2c497a);
        m.cyl(mad(base,Y,1.95),Y,10.82-k,.842,8,k%2?stormCyan:stormGold,M.lamp);
        m.beam(mad(p,Y,k*25),mad(mad(p,Y,k*25+21),X,-4*d),1.326,1.111,alum)
      }
      m.rod(mad(p,Y,120),top,4.37,0xa26723,M.flat,8,.192);
      for(let k=0;k<5;k++)m.cyl(mad(p,Y,124+k*4),Y,8.71-k*.66,1.43,11,0x95f7ff,M.lamp,k);
      stormArc(fx,mad(top,Y,114+rand(0,54)),top,rand,6*n+d,.958);
      if(n===1)stormArc(fx,top,mad(mad(top,Z,-336),X,45),rand,d*7+3,.592)
   }
   world.put(m);world.put(fx,1,'rays')
 }
 for(const g of r.forks){
    for(let j=0;j<2;j++){
       const f=g.path.at(mix(g.start,g.end,j?.677:.33)),m=new Mesh(),fx=new Mesh();
       for(let d of [-1,1]){
         const p=pos(f,16*d,-1.3);
         if(!roadFree(world,p,3.44,32,55))continue;
         inductor(m,p,4.247,pal.base,j,pal);
         stormArc(fx,mad(p,Y,23),mad(p,Y,129),rand,7*g.id+j,.454)
       }
       world.put(m,.78);world.put(fx,.68,'rays')
    }
 }
}


// Broad basalt shelves step down toward the lagoon. The canopy has a
// grassy fringe and coarse fans of leaves, with no transparent tree cards.
function palmFan(m,p,h,rand,full){
 const d=rand(0,TAU),lean=[cos(d)*h*.214,0,sin(d)*h*.214],a=add(mad(p,Y,h),lean);
 const bend=add(mad(p,Y,h*.473),mul(lean,1.02));
 m.rod(p,bend,h*.064,0x785e46,0,5,h*.052);
 m.rod(bend,a,h*.052,0x54494a,0,5,h*.033);
 const n=full?9:6;
 for(let i=0;i<n;i++){
   const q=(i+rand(-.114,.114))*TAU/n,u=[cos(q),0,sin(q)],v=cross(u,Y);
   const w=rand(.117,.189)*h,l=rand(.453,.77)*h;
   const mid=mad(mad(a,Y,rand(.077,.218)*h),u,l*.44);
   const e=mad(mad(a,Y,rand(-.312,.052)*h),u,l),ink=i%3===2?0x669d42:0x44a051;
   for(let d of [-1,1]){
     const edge=mad(mad(mid,v,w*d),Y,-.06*h);
     m.tri(a,mid,edge,d===1?ink:0x1a7748);
     m.tri(edge,mid,e,d===1?0x93bf36:ink);
     if(full&&i%2===0){
       const a2=mad(lerp(mid,e,.687),v,.439*w*d);
       m.tri(mad(edge,u,-.042*h),mid,a2,0x60ab34)
     }
   }
 }
}
function karst(m,p,r,base,rand,near){
 const h=p[1]-base;if(h<6)return;
 const n=near?9:7;
 const q=Array.from({length:n},(_,i)=>{
   const t=(i+rand(-.135,.135))*TAU/n;
   return [cos(t)*rand(.921,1.141),rand(-.141,.08),sin(t)*rand(.951,1.091)]
 });
 // Weathering follows each rock, independent of the route RNG. A narrow
 // tidal notch and offset shelves break up the long view down a chasm.
 const weather=rng(floor(1987*p[0]+611*p[2]+17*h));
 const shoulder=weather(.26,.63),turn=weather(0,TAU);
 const indent=weather(.553,.793),rise=weather(.091,.196);
 const split=near||r>29;
 const profile=[
   [-h-.4,.972,0x29455a],[-h+.131*r,.762,0x1c545e],
   ...(split?[[-h*(shoulder+.167),weather(.68,.964),0x405862]]:[]),
   [-h*shoulder,indent,0x3e6264],
   [-h*shoulder+.103*r,min(.978,indent+.199),0x557466],
   [-h*shoulder+.169*r,indent+.093,0x227555,M.garden],
   [-max(.489*r,.173*h),.669,0x766957],
   [-.391*r,.918,0x556d67],[-.163*r,.967,0x958362],
   [-.04*r,1.027,0x227856,M.garden],[.012*r,.892,0x37a462,M.garden]
 ];
 let last;
 const cuts=q.map(()=>weather(.768,1.033));
 for(let i=0;i<profile.length;i++){
   const [t,w,ink,mat]=profile[i],edge=i>=profile.length-3;
   // Never fold a shelf over a neighbouring level on a very short rock.
   if(i>0&&i<profile.length-4&&t>=profile[i+1][0])continue;
   const z1=clamp(-t/h),bend=rise*sin(6.28*z1)*step(.031,.164,z1);
   const row=q.map(([x,y,z],j)=>{
     const shift=edge?1:cuts[j]*(.933+.071*cos(j+4.87*z1+turn));
     const u=w*x*shift+bend*cos(turn),v=w*z*shift+bend*sin(turn);
     // Keep the stone behind the course's checked clearance radius.
     const k=r*min(1,1.012/hypot(u,v));
     const y1=i===0?-.1: i===1?.081:z1>.16?1.06:.57;
     return add(p,[k*u,t+y*r*y1,k*v])
   });
   if(last)for(let j=0;j<n;j++){
     const a=(j+1)%n;
     const c=tint(ink,.843+.233*(.5+.5*cos(turn+j*1.33+i*.115)));
     m.quad(last[j],row[j],row[a],last[a],c,mat||M.rockface);
     if(near&&mat===M.garden&&j%2===0){
       const b=lerp(last[j],last[a],.5),drop=weather(.116,.34)*r;
       m.tri(last[j],b,mad(b,Y,-drop),0x348440,M.garden);
       m.tri(row[a],b,mad(last[a],Y,-.527*drop),0x68a342,M.garden)
     }
   }
   if(i===0){
     // Traced shoreline foam is below the drivable volume. The inner
     // vertices tuck under the rock to avoid a visible gap at the notch.
     const surf=row.map(([x,,z])=>{
       const point=(factor,lift)=>[p[0]+(x-p[0])*factor,base+lift,p[2]+(z-p[2])*factor];
       return [point(.765,1.11),point(1.13+4.26/r,.214)]
     });
     for(let j=0;j<n;j++){
       const [a,b]=surf[j],[c,d]=surf[(j+1)%n];
       m.quad(a,c,d,b,0x8edcd5,M.surf,turn)
     }
   }
   last=row
 }
 m.face(last,0x58a836,M.garden);
 if(near){
   const h=min(12,r*.667);
   for(let j=0;j<4;j++){
     const a=lerp(p,last[(j*2)%n],rand(.23,.778));
     if(j<2)palmFan(m,a,h*rand(.81,1.488),rand,true);
     else m.sphere(a,h*.494,h*.334,h*.51,0x2f9a42,M.garden,0,6,3,false)
   }
 }else if(rand()<.44)palmFan(m,p,r*.556,rand,false)
}
// Streams preserve world-space UV speed as they clear the cliff, fan
// outward, and dissolve into aerated water below.
function streamFall(m,p,r,base,rand,q){
 const f=tilted(frame(p),0,q),h=p[1]-base;
 const w=r*rand(.546,1.09);
 const at=(x,k)=>pos(f,x*w*(1+k*.37),-h*k+.194+.087*x,r*(.71+.39*step(0,.04,k)+k*.284)+x*x*.81);
 for(let d of [0,.021,.07,.35,1]){
    if(!d)continue;
    const a=d===.021?0:d===.07?.021:d===.35?.07:.35;
    m.quad(at(-.5,a),at(-.5,d),at(.5,d),at(.5,a),0x48cdfa,M.waterfall,q,[[0,-a*h*.13],[0,-d*h*.13],[1,-d*h*.13],[1,-a*h*.13]])
 }
}
function windTower(world,p,h,yaw,phase){
 const m=new Mesh(),spokes=new Mesh();
 const {pal}=world,r=h*.419,f=tilted(frame(p),0,yaw),P=(...u)=>pos(f,...u);
 const stone=0xd7e6e4,teal=0x167277;
 m.rod(P(0,-5,0),P(0,h,0),h*.077,stone,0,12,h*.031,true);
 for(let k=0;k<3;k++)m.cyl(P(0,h*(.125+.061*k),0),Y,h*(.079-k*.002),h*.029,12,k===1?0xf67a37:teal);
 m.cyl(P(0,h,0),f.b,h*.066,h*.22,12,teal);
 m.cyl(P(0,h,.08*h),f.b,h*.079,h*.084,12,stone);
 m.cyl(P(0,h,.111*h),f.b,h*.082,.48,12,0xef7136);
 m.box(P(0,h*1.08,-h*.062),1.2,.54,1,0xff813b,M.lamp);
 const hub=P(0,h,.146*h);
 for(let k=0;k<3;k++){
    const a=tilted(frame(),0,0,k*TAU/3);
    const points=[[0,.023,.032],[.052,.22,.027],[.059,.5,.012],[.047,.798,0],[.012,.984,-.012],[.006,1,-.014]];
    const rows=points.map(([w,y,z],j)=>{
      const x=(1-y)*.056,du=j<2?.036:.017;
      return [[x-w,y,z-du],[x+w,y,z-du*.381],[x+w*.72,y,z+du],[x-w*.945,y,z+du*.694]].map(a2=>pos(a,...mul(a2,r)))
    });
    spokes.loft(rows,(i,j)=>j>=4?0xfa6734:i===3?0x428489:0xe8f6ef,M.flat,0,true,true,.473)
 }
 spokes.cyl([0,0,.038*r],Z,r*.118,r*.25,12,0xf2e4c9,M.flat,0,r*.02);
 spokes.cyl([0,0,.039*r],Z,r*.088,.116*r,12,0xfd7731);
 world.put(m,.946);
 world.dynamic(spokes,hub,t=>tilted(frame(hub),0,yaw,t*(.37+.016*(phase%8))+phase),.977)
}
function waterfallCrown(world){
 const m=new Mesh(),rim=new Mesh(),spray=new Mesh(),rand=rng(6724);
 const o=[194,151,-404],y0=world.pal.base,h=o[1]-y0;
 const at=(a,r,y)=>add(o,[r*cos(a),y,r*sin(a)]);
 const n=30;
 m.cyl(mad(o,Y,-h*.5),Y,41,h-6,14,0x285168,M.rockface,0,29.34,false);
 const radius=k=>31+2.13*cos(k*TAU/n*4);
 for(let j=0;j<n;j++){
    const a=j*TAU/n,b=(j+1)*TAU/n,d=(a+b)*.5,top=radius(j),last=radius(j+1);
    const q=(f,y,off=0)=>at(mix(a,b,f),mix(top,last,f)+off,y);
    m.quad(q(0,-6),q(0,-1),q(1,-1),q(1,-6),0x1e606f,M.tiles,0,[[0,0],[0,1],[2,1],[2,0]]);
    m.quad(q(0,-.7),q(0,.35,1),q(1,.35,1),q(1,-.7),0xd5fbff);
    m.quad(q(0,.35,1),q(1,.35,1),at(b,5,0),at(a,5,0),0x019eae,M.ocean);
    const stop=j%6===2;
    const strand=(x,t)=>at(mix(a,b,x),mix(top,last,x)+1.13+(4.69+3.21*sin(d*9))*step(0,.081,t)+16.73*t,.39-h*t);
    if(stop){
       m.cyl(mad(q(.5,-2),Y,-h*.5),Y,9.36,h+16,7,0x647068,M.rockface,0,4.31);
       palmFan(rim,q(.5,5.9,.52),12.35,rand,true);
       continue
    }
    let t0=0;
    for(let t of [.012,.044,.143,.342,.685,1]){
      m.quad(strand(0,t0),strand(1,t0),strand(1,t),strand(0,t),0x88f3ff,M.waterfall,j,[[0,-t0*h*.097],[1,-t0*h*.097],[1,-t*h*.097],[0,-t*h*.097]]);
      t0=t
    }
    if(j%3===0){
      const y=-70-rand(0,116);
      const u=at(d,41,y);
      m.cyl(u,Y,13.24,13,9,0x60766d,M.rockface,0,17.398,false);
      m.cyl(mad(u,Y,7.04),Y,17.545,1.419,9,0x58a34d,M.garden,0,16.65,false);
      m.cyl(mad(u,Y,7.36),Y,14.72,1.014,13,0x0fcacc,M.ocean);
      streamFall(m,mad(u,Y,7.89),14.92,y0,rand,PI/2-d);
      for(let i=0;i<3;i++){
         const f=tilted(frame(mad(u,Y,9.76)),0,-d+i*1.18);
         spray.panel(f.p,31.63,23.41,f,0x9bfcff,M.froth,j*1.4)
      }
    }
 }
 for(let k=0;k<3;k++){
    const r=31-k*6.63,y=6+k*6.5;
    rim.ring(mad(o,Y,y),Y,r,1.01,.961,60,0xfef5dc);
    rim.ring(mad(o,Y,y+.54),Y,r,.639,.32,60,k===2?0xffbc54:0x63faff,M.lamp)
 }
 for(let j=0;j<8;j++){
   const a=j*TAU/8;
   m.beam(at(a,31,.04),at(a,17.33,19.631),.76,1.12,0xfce6c5)
 }
 world.put(m,1,'vista');world.put(rim,.81,'vista');world.put(spray,.6,'rays')
}


function bluffBridge(world,start,end){
 const r=world.route,m=new Mesh(),near=new Mesh();
 const count=ceil((end-start)/9);
 for(let k=0;k<count;k++){
   const s=mix(start,end,k/count),t=mix(start,end,(k+1)/count);
   if(r.junction(s,22)||r.jumpAt(s,12))continue;
   const f=r.at(s),g=r.at(t),ink=k%3===0?0xf37435:0xe5e8cf;
   for(let d of [-1,1]){
      const A=(x,y,z=0)=>pos(f,d*x,y,z),B=(x,y)=>pos(g,d*x,y);
      m.beam(A(8.29,-3.636),B(8.29,-3.636),.633,.517,0x236179);
      m.beam(A(7.71,-.262),A(8.29,-3.636),.584,.54,ink);
      m.beam(A(8.29,-3.636),B(7.698,-.386),.45,.39,ink);
      if(k%3===0){
        m.beam(A(8.32,-2.79),A(9.615,4.335),.589,.563,0x15516a);
        m.beam(A(9.615,4.335),A(8.667,5.094),.53,.38,0xf8e1ab);
        m.block(f,d*8.626,5.029,0,.969,.27,1.22,0xfffcd3,M.lamp);
        near.beam(A(9.117,1.73,.317),A(9.6,4.286,.31),.254,.079,0x56ffd8,M.lamp)
      }
      if(k%6===2&&roadFree(world,A(14.81,4.713),2.19,12,13)){
         const cable=A(14.8,14.49);
         m.beam(A(8.294,-3.443),cable,.88,.699,0xfce2cc);
         for(let j=0;j<3;j++)m.rod(cable,pos(r.at(s+5+j*4),d*10.81,-2),.183,0x3c89a2,M.flat,5);
         near.rod(cable,A(14.56,16.62),.217,alum,0,7);
         near.panel(A(14.73,15.44,.11),3.23,1.865,f,0xff642a,M.flag,k)
      }
   }
 }
 world.put(m,.891,'vista');world.put(near,.497,'extra')
}
function tidalCascade(world){
 const {route:r,pal}=world,rand=rng(99312);
 waterfallCrown(world);crescentFalls(world);
 // Narrow tongues of water beyond the outside barrier let the driver
 // see the falling water throughout the complete descent.
 const center=[194,0,-404];
 for(let j=0;j<21;j++){
    const a=(j+.4)*TAU/21;
    const pt=add(center,[122*cos(a),rand(69,165),122*sin(a)]);
    const m=new Mesh(),w=rand(12,21);
    if(!world.clear(pt,w*1.36,20,pt[1]-pal.base))continue;
    karst(m,pt,w,pal.base,rand,true);
    if(j%3!==1)streamFall(m,pt,w,pal.base,rand,-PI/2-a);
    if(j%6===1&&world.clear(pt,22,74,4))windTower(world,pt,46,-PI/2-a,j);
    world.put(m,.892,'vista')
 }
 const homes=[[-83,11,-103,64,.401],[81,-9,-159,86,-.409],[47,31,-302,61,-.241],
   [-246,19,-371,92,.78],[324,33,-121,68,-2.23],[187,101,-213,61,2.65]];
 for(let i=174;i<r.length;i+=174){
   const f=r.at(i);
   for(const side of [-1,1]){
     const p=pos(f,side*rand(56,107),rand(-68,-19));
     if(hypot(p[0]-194,p[2]+404)<144)continue;
     homes.push([...p,rand(37,92),atan2(f.b[0],f.b[2])-side*.719])
   }
 }
 const bases=[];
 for(const [x,y,z,h,a] of homes){
   const q=[x,y,z],size=h*.56;
   if(!world.clear(q,size,h+size,y-pal.base)||bases.some(p=>dist(p,q)<104))continue;
   const m=new Mesh();karst(m,q,h*.255,pal.base,rand,false);world.put(m,.895,'vista');
   windTower(world,q,h,a,bases.length*1.612);bases.push(q)
 }
 for(const [lo,hi] of [[73,322],[720,1327],[1686,2053],[2601,2841],[3202,3505],[4043,4220],[4609,4788],[4929,5185]])bluffBridge(world,lo,hi);
 for(let i=0;i<12;i++){
    const s=rand(139,r.length-158),f=r.at(s),base=pos(f,rand(-18,18),rand(19,37),-55);
    if(!world.clear(base,28,6,7))continue;
    const birds=new Mesh();
    for(let j=0;j<7;j++){
      const q=frame([rand(-8,8),rand(-4,4),rand(-9,9)]);
      for(let d of [-1,1]){
        const w=(x,y,z)=>pos(q,x*d,y,z);
        birds.tri(w(0,0,-.591),w(.19,.392,.1),w(0,.033,.764),0x30445a);
        birds.quad(w(0,0,-.306),w(1.003,.492,-.255),w(1.361,.471,.114),w(0,0,.384),0xfffee9);
        birds.tri(w(1.003,.492,-.255),w(2.083,.456,.386),w(1.361,.471,.114),navy)
      }
    }
    world.dynamic(birds,base,t=>tilted(frame(add(base,[17*cos(.165*t+s),3.11*sin(.45*t+s),17*sin(.165*t+s)])),.094,s+.165*t,.236),.817)
 }
}


// A spillway at the outside of the spiral. Its position follows the rail,
// so the exit from the first jump frames the water and the wind towers.
function crescentFalls(world){
 const {route:r}=world,rand=rng(7533);
 for(let k=0;k<9;k++){
   const s=826+k*54;
   if(k===4||k===7)continue;
   const m=new Mesh(),mist=new Mesh();
   const c=[194,0,-404],f=r.at(s),basis=unit(sub(f.p,[194,f.p[1],-404]));
   const q=atan2(basis[2],basis[0]),y=f.p[1]+rand(25,55),h=y-world.pal.base;
   const r0=rand(121,139);
   const angle=t=>q+(t-.5)*.569;
   const posAt=(t,rad,level)=>[194+cos(angle(t))*rad,level,-404+sin(angle(t))*rad];
   const p=posAt(.5,r0,y);
   if(!world.clear(p,18,26,h))continue;
   for(let i=0;i<7;i++){
     const a=i/7,b=(i+1)/7;
     const span=(x,z,radius,height,col,mat=0,code=0,texture=rectUV)=>{
       m.quad(posAt(a,x,z),posAt(b,x,z),posAt(b,radius,height),posAt(a,radius,height),col,mat,code,texture)
     };
     span(r0,world.pal.base,r0,y,0x355267,M.rockface);
     span(r0,y,r0+37,y,0x5a8c47,M.garden);
     span(r0-1.92,y-7,r0-1.92,y+.76,0xd8ccc2,M.tiles,0,[[0,0],[4,0],[4,3],[0,3]]);
     span(r0-2.21,y-4,r0-2.21,y-5,0x11666e);
     span(r0-2,y,r0+6,y+.99,0x77d7ee,M.ocean);
     if(i===0||i===6||k===2&&i===4){
        const z=posAt((a+b)/2,r0-2,y),h=6+rand(5,18);
        m.cyl(mad(z,Y,-18),Y,6.89,53,7,0x465d6e,M.rockface,0,6.79,false);
        m.cyl(mad(z,Y,9),Y,7.376,1.14,7,0x74b845,M.garden);
        palmFan(m,mad(z,Y,9.7),h,rand,true);
        continue
     }
     const edge=t=>r0-2.78-6.322*step(0,.182,t)-t*6.44;
     let last=0;
     for(const now of [.013,.026,.068,.27,1]){
       span(edge(last),y+1.13-h*last,edge(now),y+1.13-h*now,0x4aaece,M.waterfall,i+3*k,
        [[0,-last*h*.155],[1,-last*h*.155],[1,-now*h*.155],[0,-now*h*.155]]);
       last=now
     }
     if(i%2){
       const z=posAt((a+b)/2,r0-12,y-55);
       mist.panel(z,31.7,44.7,tilted(frame(z),0,PI*1.5-angle(a)),0x8aeaf0,M.froth,.23*k+i)
     }
   }
   world.put(m,.97,'vista');world.put(mist,.671,'rays')
 }
}



/* The two endurance circuits have an outer skyline, a middle shelf of
   larger landmarks and a separate set of details just beyond the rails. */
const sunGold=0xffcf58,sunDark=0x402641,roofTile=0x19455c,redwood=0xb32627;
const iceLight=0x93fff5,iceDark=0x183768,iceMint=0x30ffbd,iceViolet=0xce86ff;
function levelFrame(f,p=f.p){
 const r=unit(cross(Y,f.b));
 return frame(p,r,Y,cross(r,Y))
}
function sunsetEaves(m,f,y,R,peak,roof,detailed){
 // Four sloping fields. Each lip curves upward to a separate corner finial.
 for(let edge=0;edge<4;edge++){
   const side=tilted(f,0,edge*PI/2);
   const pt=(a,b,h=0)=>pos(side,a*R*b,y+h+R*(.192*a**4*b**3+(1-b)**2*peak),R*b);
   const n=detailed?10:6;
   for(let j=0;j<n;j++){
     const a=2*j/n-1,b=2*(j+1)/n-1;
     const row=(l,r,c)=>m.quad(pt(a,l),pt(b,l),pt(b,r),pt(a,r),c,M.metal);
     row(.206,.66,roof);row(.66,1,roof);
     m.quad(pt(a,1),pt(b,1),pt(b,1,-.069*R),pt(a,1,-.069*R),j%2?0xe6ab4e:0xfac971,M.metal);
     m.quad(pt(a,.996,-.1*R),pt(b,.996,-.1*R),pt(b,.996,-.07*R),pt(a,.996,-.07*R),0x8e2526);
     m.quad(pt(a,1.009,.008*R),pt(b,1.009,.008*R),pt(b,1.009,-.015*R),pt(a,1.009,-.015*R),sunGold,M.lamp,edge+2);
     if(detailed&&j%2===0){
       m.beam(pt(a,.206),pt(a,.66),R*.018,R*.02,0x78968a);
       m.beam(pt(a,.66),pt(a,1),R*.018,R*.017,0x78968a)
     }
   }
   m.beam(pt(1,.206),pt(1,.66),.052*R,.052*R,sunGold,M.metal);
   m.beam(pt(1,.66),pt(1,1),.052*R,.052*R,sunGold,M.metal);
   m.tri(pt(1,.92),pt(1,1.093,.081*R),pt(1,1,-.053*R),sunGold,M.lamp);
   if(detailed){
     const a=pt(1,.91,-.076*R);
     m.rod(a,mad(a,Y,-.16*R),.007*R,sunDark,0,4);
     m.cyl(mad(a,Y,-.222*R),Y,.062*R,.139*R,6,0xff6d21,M.lantern,edge,.04*R);
     m.rod(mad(a,Y,-.29*R),mad(a,Y,-.47*R),.018*R,0xff3026,0,5,.006*R)
   }
 }
}
function cloudTower(m,n,style,rich){
 const roof=[roofTile,0x603753,0x245c55][style%3];
 if(!rich){
   m.cyl([0,-1.8,0],Y,12,3.8,8,sunDark,M.metal,0,13,false);
   m.cyl([0,-.1,0],Y,13.5,.46,8,sunGold,M.lamp)
 }
 for(let j=0;j<n;j++){
   const y=j*9,r=13-.81*j,w=.537*r;
   if(rich){
     for(let k=0;k<4;k++){
       const side=tilted(frame(),0,k*PI/2);
       m.block(side,0,y+.73,w+.25,2.26*w,.36,1.6,sunGold,M.metal);
       for(let u=-2;u<3;u++)m.block(side,w*u*.424,y+3.41,w+.21,.32,5.42,.46,redwood);
       m.block(side,0,y+4.08,w+.081,w*2,.18,.21,0x6a2636);
       m.block(side,0,y+5.05,w+.32,w*2.15,.52,.8,redwood);
       for(let a of [-1,1])m.beam(pos(side,a*w,y+4.28,w),pos(side,a*w*1.39,y+6.038,1.39*w),.532,.562,sunDark)
     }
   }else{
     m.box([0,y+3.32,0],w*2,6.64,w*2,redwood);
     m.box([0,y+3.14,0],w*2+.12,2.64,w*2+.12,style%3===1?0xff8440:0xffb553,M.screenWall,j+1);
     m.box([0,y+6.46,0],r*1.72,1.16,r*1.72,sunDark);
     sunsetEaves(m,frame(),y+6.9,r,j===n-1?1.23:.473,roof,false)
   }
 }
 const top=9*n-1.27;
 // The foundation is a second, stepped octagon. Shared meshes keep
 // the numbers of uploads and draws independent of the number of brackets.
 if(!rich){
   m.lathe(O,Y,[[-29,6.1],[-21,9.1],[-17,9.7],[-14,13.1],[-11.9,13.1,redwood,0],
     [-11.4,13.48,0xffb649,M.lamp],[-10.8,13.65,0xb16b38,M.metal],[-8.23,11.41],
     [-5.84,13.73,sunDark,0],[-4.26,13.36,redwood,0],[-3.22,12.37,0xefa844,M.metal]],8,0x56465f,M.rockface,0,false);
 }else{
   for(let j=0;j<8;j++){
     const side=tilted(frame(),0,(j+.5)*PI/4);
     const a=(x,y,z)=>pos(side,x,y,z);
     for(let d of [-1,1]){
       m.beam(a(1.45*d,-19.3,8.6),a(d*4.88,-13.64,11.9),.93,.93,redwood);
       m.beam(a(0,-9.23,10.967),a(d*4.72,-5.31,12.2),.684,.62,sunGold,M.metal)
     }
     m.block(side,0,-8.12,11.237,1.04,6.46,1.38,sunDark);
     m.cyl(a(0,-13.37,12.38),Y,.724,1.55,6,0xff8126,M.lantern,j+2,.886);
     m.rod(a(0,-14.2,12.38),a(0,-17.55,12.38),.176,0xe63b24,0,4,.042);
   }
 }
 if(!rich){
   m.box([0,top,0],5.46,7.9,5.46,roof);
   m.cyl([0,top+7,0],Y,2.58,11.7,8,sunGold,M.metal,0,.17);
   for(let i=0;i<4;i++)m.cyl([0,top+5+i*1.66,0],Y,2.42-.34*i,.37,8,0xffe392,M.lamp);
   m.sphere([0,top+13,0],.75,1,.75,sunGold,M.lamp,0,6,4)
 }
}
function sunKeep(world,p,k,n=4,style=0,yaw=0){
 const f=tilted(frame(p),0,yaw),base=world.pal.base;
 if(!world.clear(p,k*20.8,k*(n*9+15),p[1]-base))return false;
 world.place('tower'+n+'-'+style,m=>cloudTower(m,n,style,false),f,k,1.36,'vista');
 world.place('lattice'+n,m=>cloudTower(m,n,style,true),f,k,.445,'extra');
 const m=new Mesh(),h=p[1]-base;
 const seed=floor(p[0]*113+p[2]*711),rand=rng(seed);
 // From above the stepped supports break up the long drop to the cloud
 // deck. All strata and the offset ridge stay inside the reserved cylinder.
 const radius=Array.from({length:9},()=>rand(.76,1.13));
 const offset=rand(0,TAU);
 let last;
 for(const [u,R,c] of [[1,14.1,0x302842],[.69,11.3,0x483354],[.54,13.4,0x483457],[.39,9.73,0x524263],[.28,10.37,0x815261],[.21,7.779,0x594568],[0,8.57,0x62445f]]){
   const row=radius.map((b,j)=>{
     const a=TAU*j/radius.length+offset,r=R*b*k*rand(.93,1.063);
     const shift=sin(u*4.27)*2.28*k;
     return add(p,[cos(a)*r+shift,-h*u*(u<1?rand(.952,1.032):1),sin(a)*r+shift*.46])
   });
   if(last)for(let j=0;j<row.length;j++){
     const v=(j+1)%row.length;
     m.quad(last[j],last[v],row[v],row[j],c,M.rockface,7);
   }
   last=row
 }
 for(let i=0;i<3;i++){
   const r=(11.994-i*1.55)*k;
   m.cyl(mad(p,Y,-(4.55+i*4.29)*k),Y,r-.67*k,2.2*k,8,i===0?redwood:sunDark,M.metal,0,r);
   m.cyl(mad(p,Y,-(3.88+i*4.29)*k),Y,r,.352*k,8,sunGold,M.lamp)
 }
 world.put(m,1.36,'vista');return true
}
// A broken ridge is built from corresponding rings so that snow coats
// the real crags and their gullies. Each tooth has a separate silhouette.
function crag(m,p,r,h,seed,ice=true,shoulder=false){
 const rand=rng(seed),n=shoulder?6:11;
 const radii=Array.from({length:n},()=>rand(.72,1.15));
 const dx=rand(-.24,.24),dz=rand(-.23,.23);
 const spot=(j,k,t)=>{
   const a=j*TAU/n,R=r*radii[j]*k;
   return add(p,[R*cos(a)+r*dx*t,h*t,R*sin(a)+r*dz*t])
 };
 const layers=shoulder?[[-.48,.93],[.32,.847],[.751,.442],[1,0]]:[[-.78,.94],[.01,1],[.34,.74],[.614,.45],[.78,.31],[.968,.092],[1,0]];
 let prev;
 for(let l=0;l<layers.length;l++){
   const [t,k]=layers[l],row=radii.map((_,j)=>spot(j,k*rand(.769,1.18),t+(l===0||l===layers.length-1?0:rand(-.068,.067))));
   if(l)for(let j=0;j<n;j++){
     const u=(j+1)%n;
     const col=shoulder?[0,0x5d4664,0x906478,0xdda070][l]:ice?[0,0x183761,0x224b7c,0x4377ac,0x6aabce,0xb6e8ff,0xe4f8ff][l]:[0,0x332844,0x5d4664,0x8c5970,0xb47773,0xd99676,0xffc888][l];
     const snow=ice&&l>2&&l<5&&rand()>.63?0xb1e3ff:col;
     const mid=rand(.68,1);
     m.tri(prev[j],prev[u],row[u],tint(snow,mid),M.cliff);
     if(l!==layers.length-1)m.tri(prev[j],row[u],row[j],tint(col,.57+.4*mid),M.cliff)
   }
   prev=row
 }
}
function iceBlade(m,p,r,h,dx,dz,hue=0x46bedc,hot=false,axes=null){
 const P=(x,y,z)=>axes?add(p,orient(axes,x,y,z)):add(p,[x,y,z]);
 const n=5,tip=P(dx,h,dz),rims=[];
 for(let k=0;k<2;k++){
   const row=[];
   for(let j=0;j<n;j++){
     const a=j*TAU/n+.41,b=k?.59+.21*sin(a+.739):1;
     row.push(P(cos(a)*r*(k?.703:1)+b*dx*k,k*h*b,sin(a)*r*(k?.703:1)+b*dz*k))
   }
   rims.push(row)
 }
 for(let j=0;j<n;j++){
   const v=(j+1)%n,[lo,hi]=rims;
   const tintA=[hue,0x4e69c2,0x92e6ff,0x275783,hue][j];
   const shade=j===3?iceViolet:0xbafaff;
   m.quad(lo[j],lo[v],hi[v],hi[j],tintA,M.frost);
   m.tri(hi[j],hi[v],tip,shade,hot&&j===1?M.lamp:M.frost,1.28+j);
   if(j===2||hot&&j===0){
     m.quad(lo[j],lerp(lo[j],lo[v],.067),lerp(hi[j],hi[v],.074),hi[j],shade,M.lamp,j+1);
     m.tri(hi[j],lerp(hi[j],hi[v],.097),tip,0xe4feff,M.lamp)
   }
 }
}
function iceSpire(m,seed){
 const rand=rng(2567*seed+1);
 crag(m,[0,-48,0],20,58,seed*923);
 // Taper the underside of the suspended berg; the flutes break up the
 // silhouette when it is seen edge-on from the level below.
 m.cyl([0,-107,0],Y,1.94,52,7,0x195784,M.rockface,0,17.5,false);
 for(let j=0;j<6;j++){
   const a=TAU*j/6;
   iceBlade(m,[cos(a)*12.1,-57,sin(a)*12.1],5.99,-rand(47,79),-cos(a)*5.45,-sin(a)*5.45,0x236387)
 }
 for(let j=0;j<10;j++){
   const h=j<2?rand(43,68):rand(14,44),a=j*2.39,d=j?rand(4,12):.31;
   iceBlade(m,[d*cos(a),rand(-10,-2),d*sin(a)],rand(2,7.4),h,d*cos(a)*.59,d*sin(a)*.68,j%4?0x48c7ff:0x7bcfdf,j%5===0)
 }
}
function rime(world,p,scale,seed){
 if(!world.clear(p,29*scale,scale*74,scale*138))return;
 const f=tilted(frame(p),0,seed*2.39);
 world.place('spire'+seed%7,m=>iceSpire(m,seed%7),f,scale,1.16,'vista')
}
function longLandscape(world){
 const {pal,route}=world,ice=pal.id===8,rand=rng(6931+pal.id*972);
 const water=new Mesh(),base=pal.base;
 water.quad([-2650,base,-3700],[3600,base,-3700],[3600,base,2460],[-2650,base,2460],ice?0x0e448d:0xebb2a6,M.ocean);
 world.put(water,1.6,'base');
 // Weather strata and ridges behind the usable road, at two scales.
 const origin=ice?[0,0,0]:[878,0,-846];
 for(let j=0;j<2;j++){
   const gap=j?197:319;
   for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){
     const p=add(origin,[(x+rand(-.337,.337))*gap,rand(-304,-137),(z+rand(-.337,.337))*gap]);
     const nearest=route.corridor.reduce((b,{p:q})=>min(b,(q[0]-p[0])**2+(q[2]-p[2])**2),Infinity);
     if(nearest>1153**2)continue;
     const r=gap*rand(.333,.772),height=(ice?rand(220,590):rand(162,468))*(j?.738:1);
     if(nearest<(r*1.62+28)**2||!world.clear(p,r*1.63,height,p[1]-base))continue;
     const m=new Mesh();
     crag(m,p,r,height,round(rand(312,821074)),ice);
     if(!ice){
       // Lower shoulders keep individual summits from reading as cones.
       // Their maximum spread stays inside the tested 1.63r envelope.
       for(let k=0;k<2;k++){
         const a=x*4.71+z*1.136+k*2.345;
         crag(m,add(p,[cos(a)*r*.687,-12,sin(a)*r*.687]),r*(.362+.086*k),height*(.563+.118*sin(a)),3889+k+x*8+z*177,false,true);
       }
     }
     if(ice)for(let k=0;k<3;k++){
       const a=2.23*k,b=rand(.14,.37);
       crag(m,add(p,[cos(a)*r*.732,-15,sin(a)*r*.732]),r*b,height*b*1.847,7023+k)
     }
     world.put(m,1.43,'vista')
   }
 }
}


function celestialDial(m,r,ice,teeth=36){
 const light=ice?iceLight:sunGold,metal=ice?iceDark:0x873f22;
 m.ring(O,Z,r*.944,r*.046,r*.064,72,metal,M.metal);
 m.ring(O,Z,r*.988,r*.023,r*.061,72,light,M.lamp);
 m.ring(O,Z,r*.858,r*.012,r*.014,64,light,M.lamp);
 for(let j=0;j<teeth;j++){
   const q=tilted(frame(),0,0,TAU*j/teeth),s=(x,y,z=.039)=>pos(q,x*r,y*r,z*r);
   m.block(q,0,r*.911,r*.039,r*.016,r*(j%3?.049:.112),r*.013,light,M.lamp,j+1);
   if(j%3===0){
     m.plate([s(-.048,.946),s(-.042,1.036),s(0,1.122),s(.042,1.036),s(.048,.946)],Z,r*.05,metal,M.metal);
     m.plate([s(0,1.091,.07),s(-.021,1.024,.07),s(0,.987,.07),s(.021,1.024,.07)],Z,.01*r,ice?iceViolet:0xff9a22,M.lamp);
     m.tri(s(0,.794),s(-.018,.855),s(.018,.855),light,M.lamp);
   }else{
     m.block(q,0,r*1.019,0,r*.063,r*.071,r*.058,metal,M.metal);
     m.block(q,0,r*1.022,r*.031,r*.053,r*.041,r*.006,ice?iceViolet:0xff7a24,M.lamp,j+1)
   }
 }
}
function hangingOrrery(world,p,axis,r,ice,seed){
 const c=ice?iceMint:sunGold,rand=rng(seed+37),m=new Mesh();
 const basis=facing(p,axis);
 const speed=rand(.067,.175)*(seed%2?1:-1);
 celestialDial(m,r,ice);
 world.dynamic(m,p,t=>tilted(basis,0,0,t*speed),1.23);
 const orb=new Mesh();
 const at=(x,y,z)=>pos(basis,r*x,r*y,r*z);
 orb.ring(p,basis.b,r*.407,r*.052,r*.079,48,c,M.lamp);
 orb.ring(p,basis.b,r*.497,r*.022,r*.052,48,ice?iceViolet:0xff4422,M.lamp);
 orb.sphere(p,.34*r,.34*r,.34*r,ice?0x75e5fc:0xff641f,M.lantern,0,20,12);
 for(let j=0;j<12;j++){
   const a=TAU*j/12,point=(d,da,z=0)=>at(d*cos(a+da),d*sin(a+da),z);
   orb.plate([point(.437,-.09),point(.74,.064),point(.536,.107),point(.439,.09)],basis.b,r*.023,ice?0x208aed:sunGold,M.metal);
   orb.tri(point(.472,-.042,.021),point(.69,.067,.021),point(.527,.052,.021),c,M.lamp)
 }
 world.put(orb,1.27,'vista');world.light(p,r*.851,c,.49)
}
function skyBanner(m,f,d,ice,seed){
 const p=(u,h,z=0)=>pos(f,d*u,h,z),heat=seed%3===0;
 const ink=ice?heat?iceViolet:iceLight:heat?0xfe3739:sunGold;
 m.block(f,0,4.5,0,.445,19.7,.464,ice?iceDark:redwood,M.metal);
 m.block(f,0,1.82,0,.916,4.63,.913,ice?0x2769a1:sunDark,M.metal);
 m.block(f,0,2.62,0,1.034,.238,1.037,ink,M.lamp,seed);
 if(ice){
   iceBlade(m,p(.1,7),.96,9.95,1.54*d,.097,ink,true);
   m.beam(p(0,.52),p(2.11,6.36),.44,.44,0x2361a4);
   m.beam(p(1.92,6.23),p(3.43,8.364),.23,.19,ink,M.lamp);
   for(let j=0;j<3;j++){
     const a=p(1.63,.93+j*1.467,.26);
     m.tri(a,p(2.37,1.921+j*1.467,.26),p(.86,1.921+j*1.467,.26),ink,M.lamp,seed+j)
   }
 }else{
   m.beam(p(-.72,12.54),p(4.443,12.54),.283,.323,sunGold,M.metal);
   const box=(x,y,h=.02)=>p(x,y,h);
   m.quad(box(.59,12.3),box(3.697,12.3),box(3.697,2.58),box(.59,3.446),heat?0xd62a1e:0x0c645b,M.flag);
   for(let u of [.85,3.48])m.quad(box(u,12.3,.139),box(u+.102,12.3,.139),box(u+.102,3.43,.139),box(u,3.49,.139),sunGold,M.lamp);
   m.ring(p(2.15,9.58,.276),f.b,.832,.21,.083,12,sunGold,M.lamp);
   for(let j=0;j<2;j++)m.tri(p(2.18,7.97-j*1.395,.276),p(3.08,6.88-j*1.395,.276),p(1.28,6.88-j*1.395,.276),sunGold,M.lamp);
   m.cyl(p(0,14.57),f.u,.526,.99,6,0xff7632,M.lantern,0,.141)
 }
}
function longDistricts(world){
 const {route:r,pal}=world,ice=pal.id===8,free=[],random=rng(716*pal.id+11);
 const reserve=(p,rad)=>{
   for(const [q,R] of free)if((p[0]-q[0])**2+(p[2]-q[2])**2<(rad+R)**2)return false;
   free.push([p,rad]);return true
 };
 const addRow=(p,start,end,g)=>{
   for(let i=start,j=0;i<end;i+=56,j++){
     const f=p.at(i);
     if(f.loop||f.u[1]<.52)continue;
     const basis=levelFrame(f),seed=round(random(0,10000));
     for(let d of [-1,1]){
       const across=(x,y,z=0)=>pos(basis,x*d,y,z);
       const pos1=across(random(101,232),random(-96,4));
       const near=across(random(38,83),random(-60,-13));
       if(j%2===(d===1?1:0)){
         const k=random(1.06,2.45);
         if(ice){
           if(reserve(pos1,21*k))rime(world,pos1,k,seed+5)
         }else if(reserve(pos1,16*k)){
           sunKeep(world,pos1,k,j%3===0?6:4,seed%3,random(-.7,.7))
         }
       }
       if(ice){
         if(reserve(near,14))rime(world,near,random(.493,1.093),seed+j)
       }else if(j%3===0&&reserve(near,11)){
         sunKeep(world,near,random(.486,1.04),3,(seed+j)%3,random(-.6,.7))
       }
       const point=across(random(20,39),-2);
       if(i>30&&world.clear(point,6.217,18,6)&&reserve(point,3.1)){
         world.place('mast'+d+'-'+seed%3,m=>skyBanner(m,frame(),d,ice,seed%3),levelFrame(f,point),random(.768,1.19),.641,'vista')
       }
     }
   }
 };
 addRow(r,0,r.length);
 for(const g of r.branches)addRow(g.path,g.start+111,g.end-104,g);
}
// Tall lighting fixtures continue the motif through every main-road arch.
function solarGate(m,f,pal,seq){
 const P=(x,y,z=0)=>pos(f,x,y,z),B=(...q)=>m.block(f,...q);
 const hot=seq%3===0;
 if(pal.id===7){
   for(let d of [-1,1]){
     B(9.738*d,3.1,0,1.289,17.775,1.385,redwood);
     B(9.738*d,1.031,0,1.68,3.58,1.68,roofTile);
     for(let y of [1.72,3.34,9.12,10.86])B(9.738*d,y,0,1.74,.334,1.74,sunGold,M.lamp,seq+1);
     m.beam(P(d*10,6),P(d*6.23,10.89),.773,.97,sunDark);
     m.beam(P(d*10,6,.56),P(d*6.23,10.89,.56),.151,.155,sunGold,M.lamp);
     if(hot)templeLantern(m,f,d*7.63,8.813,.91,.847,0xff4422)
   }
   B(0,10.72,0,25.56,1.24,1.43,0x7e2632);
   B(0,10.23,.868,25.78,.21,.21,sunGold,M.lamp);
   for(let j=-6;j<6;j++){
     const tip=u=>P(u*2.35,11.84+2.54*(u/6)**4,.02);
     m.beam(tip(j),tip(j+1),2.067,.85,roofTile,0,0,f.u);
     m.beam(mad(tip(j),f.u,.436),mad(tip(j+1),f.u,.436),2.14,.13,sunGold,M.lamp,0,f.u)
   }
   m.ring(P(0,10.91,1.24),f.b,1.487,.29,.178,20,sunGold,M.lamp);
   m.cyl(P(0,10.91,1.21),f.b,1.34,.154,16,redwood)
 }else{
   for(let d of [-1,1]){
     const q=x=>P(d*x[0],x[1],x[2]||0);
     const points=[[9.93,-4],[10.493,4.84],[7.82,8.04],[0,11.02]];
     for(let j=0;j<3;j++){
       const a=q(points[j]),b=q(points[j+1]);
       m.beam(a,b,1.17,.89,iceDark,0,0,f.b);
       m.beam(mad(a,f.b,.522),mad(b,f.b,.522),.248,.29,hot?iceViolet:iceLight,M.lamp,seq+1,f.b)
     }
     iceBlade(m,P(d*12.337,-4),1.753,hot?20:12,3*d,0,0x37d5f2,true,f)
   }
   m.plate([P(0,9.2,.88),P(1.286,11.5,.88),P(0,14.99,.88),P(-1.286,11.5,.88)],f.b,.35,hot?iceViolet:iceLight,M.lamp,seq)
 }
}


function longLandmarks(world){
 const {route:r,pal}=world,ice=pal.id===8;
 if(!ice){
   // The outer mechanism is in the plane of the rideable sun loop. A
   // second, distant dial faces the start while the car swings up.
   const centre=[23.82,89.62,-216.44];
   const gear=new Mesh();
   celestialDial(gear,133,false,60);
   world.dynamic(gear,centre,t=>tilted(facing(centre,X),0,0,-t*.078),1.13);
   hangingOrrery(world,[43,112,-414],[0,.031,-1],70,false,8);
   for(let d of [-1,1]){
     sunKeep(world,[d*71+11,-38,-135],1.163,6,1,.44*d);
     sunKeep(world,[d*127+19,-39,-308],2.48,6,0,-.44*d)
   }
 }else{
   // Optical relay over the fork, carried on a pair of glacier needles.
   const f=levelFrame(r.at(r.reverse?r.length-203:203));
   if(r.reverse){f.r=neg(f.r);f.b=neg(f.b)}
   const p=pos(f,0,76,-37);
   hangingOrrery(world,p,neg(f.b),42,true,9);
   for(let d of [-1,1]){
     rime(world,pos(f,d*76,-34,55),2.1,d+4);
     const m=new Mesh();
     for(let i=0;i<5;i++){
       const q=pos(f,d*(47+i*6),-34,i*13-74);
       if(world.clear(q,13,137,16))iceBlade(m,q,7.2,112-7*i,d*3.36,-6.1,0x3c849b,true)
     }
     world.put(m)
   }
 }
 const seen=[];
 for(let g of r.forks){
   const s=r.reverse?g.start+.422*(g.end-g.start):g.start+.577*(g.end-g.start);
   const f=levelFrame(r.at(s));
   for(let d of [-1,1]){
     const center=pos(f,d*119,72,-73);
     if(!world.clear(center,47,56,56)||seen.some(v=>dist(v,center)<240))continue;
     seen.push(center);
     hangingOrrery(world,center,unit(add(f.b,mul(f.r,.38*d))),36,ice,g.id*3+d);break
   }
 }
}
