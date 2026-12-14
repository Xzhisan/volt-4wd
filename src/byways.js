// Trackside details use arc length, not the score position. A metre of
// conduit stays a metre long on shortcuts of widely different radii.
function buildCrossing(world,g){
 const {path,start,end,d}=g,id=world.pal.id;
 const gate=d[g.altGate-start];
 const lo=max(gate-108,d[g.split.alt]+22),hi=min(gate+108,d[end-start-g.join.alt]-22);
 const at=y=>{
   let a=0,b=d.length-1;
   while(b-a>1){const k=(a+b)>>1;if(d[k]<=y)a=k;else b=k}
   const f=path.at(start+a+clamp((y-d[a])/(d[b]-d[a])));
   f.m=y;return f
 };
 const spans=(spacing,fn,from=lo,to=hi)=>{
   const count=max(1,round((to-from)/spacing));
   let last=at(from);
   for(let i=1;i<=count;i++){
     const q=at(mix(from,to,i/count));fn(last,q,i,count);last=q
   }
 };
 const supports=(spacing,fn,margin=7)=>{
   const n=max(2,round((hi-lo)/spacing));
   for(let j=0;j<=n;j++){
     const y=mix(lo,hi,j/n);
     if(abs(y-gate)>=margin)fn(at(y),j,n)
   }
 };
 const m=new Mesh(),fine=new Mesh(),glass=new Mesh(),glow=new Mesh();
 const ctx={world,m,fine,glass,glow,at,spans,supports,gate,lo,hi,g,other:g.triple?g.secondary:!!g.id,side:g.side,ink:g.color,rand:rng(6170+31*id+371*g.id)};
 const builders=[portCrossing,springCrossing,reefCrossing,forgeCrossing,lunarCrossing,stormCrossing,riverCrossing,sunCrossing,iceCrossing];
 builders[id](ctx);
 world.put(m,.853);world.put(fine,.398,'extra');world.put(glass,.58,'window');world.put(glow,.463,'rays');
 if(!g.secondary)signalFins(world,g,false);signalFins(world,g,true)
}
// Each fork has two independently responding flags. Never close the centre
// lane, even if the player stops, comes back after a fall or misses a drift.
function signalFins(world,g,cut){
 const r=cut?g.path:world.route,s=cut?g.altGate:g.mainGate;
 const ink=cut?g.color:0xffba28,base=r.at(s),mount=new Mesh();
 for(const d of [-1,1]){
   const p=pos(base,6.794*d,7.097,1.337);
   const pivot=frame(p,base.r,base.u,base.b);
   mount.cyl(p,base.b,.742,1.44,16,steel);
   mount.cyl(mad(p,base.b,.76),base.b,.638,.16,16,0x6484aa,M.metal);
   mount.ring(mad(p,base.b,.862),base.b,.465,.097,.17,16,ink,M.lamp);
   mount.cyl(mad(p,base.b,.914),base.b,.214,.14,8,navy);
   const blade=new Mesh(),v=(x,h,z=.174)=>[-d*x,h,z];
   blade.plate([v(.14,.59),v(2.246,.56),v(3.467,.22),v(3.875,-.473),v(.428,-.479)],Z,.529,0x193453);
   blade.beam(v(.29,.533,.44),v(2.236,.505,.44),.112,.12,pearl,M.lamp);
   blade.beam(v(2.236,.505,.44),v(3.14,.268,.44),.114,.12,ink,M.lamp);
   blade.beam(v(.37,-.407,.448),v(3.659,-.413,.448),.121,.127,ink,M.lamp);
   for(let j=0;j<5;j++){
     const x=.73+.502*j;
     blade.beam(v(x-.18,.291,.468),v(x+.133,-.26,.468),.213,.101,j%2?ink:pearl,M.lamp)
   }
   world.dynamic(blade,p,()=>{
     const field=world.field;
     if(!field||world.calm)return tilted(pivot,0,0,-d*1.068);
     let approach=0;
     for(const c of field.list){
       if(c.done||c.out||c.path!==(cut?g.path:null))continue;
       const here=mod(c.s,r.length);
       const delta=cut?forkDistance(g,s)-forkDistance(g,here):s-here;
       if(delta< -38||delta>64)continue;
       approach=max(approach,step(64,17,delta)*step(-38,-17,delta))
     }
     return tilted(pivot,0,0,-d*(.189+1.052*approach))
   },.496)
 }
 world.put(mount,.73)
}
// Hollow steel tube laid on the outside rail. The matching lip is picked
// out by the passing lights on the opposite side of the tube.
function conduit(m,f,g,x,h,r,c,lamp=false){
 m.rod(pos(f,x,h),pos(g,x,h),r,c,lamp?M.lamp:M.flat,r>.34?8:5)
}
// High-speed terminal and open suspension bridge in the neon harbour.
function portCrossing({world,m,fine,glass,at,spans,supports,other,ink,gate,lo,hi}){
 const blue=0x22d6ff,red=0xff4968;
 if(!other){
   const span=(a,b,k)=>{
     for(const d of [-1,1]){
       railSpan(m,a,b,9.64*d,9.19,6.7*d,11.196,steel);
       railSpan(m,a,b,6.73*d,11.205,4.89*d,11.21,0x384475);
       railSpan(m,a,b,5.012*d,11.166,4.83*d,11.15,d>0?red:blue,M.lamp);
       railSpan(glass,a,b,9.653*d,2.04,9.65*d,8.927,0x5aacee,M.pane,0,[[a.m,0],[b.m,0],[b.m,1],[a.m,1]]);
       railSpan(m,a,b,9.72*d,1.442,9.72*d,2.12,navy);
       if(k%3===1)railSpan(fine,a,b,9.581*d,1.844,9.581*d,2.003,ink,M.lamp)
     }
   };
   spans(5.47,(a,b,k)=>{if(abs((a.m+b.m)*.5-gate)>9.6)span(a,b,k)});
   supports(13.4,(f,k)=>{
     for(const d of [-1,1]){
       const p=(x,y,z=0)=>pos(f,x*d,y,z);
       m.beam(p(9.775,-.43),p(9.775,9.153),.747,1.189,0x4d6085);
       m.beam(p(9.756,9.035),p(6.64,11.254),.733,.889,navy);
       m.beam(p(6.63,11.254),p(4.789,11.254),.693,.811,steel);
       m.beam(p(9.224,8.926,.322),p(6.437,10.877,.322),.279,.183,d>0?red:blue,M.lamp);
       fine.beam(p(9.294,2.65,.578),p(9.294,7.22,.578),.151,.152,pearl,M.lamp);
       for(let j=0;j<4;j++)fine.block(f,9.474*d,1.03+.321*j,.644,.713,.153,.336,j%2?navy:ink)
     }
     if(!(k%3)){
       m.block(f,0,11.53,0,11.3,.83,.836,steel);
       m.block(f,0,11.072,.145,7.412,.183,.62,pearl,M.lamp);
       if(k)signBoard(fine,f,0,10.852,.68,6.93,1.087,36,pearl,navy,blue)
     }
   },8.6)
 }else{
   const a=lo+21,b=hi-21;
   const height=y=>y<a?mix(5,31,step(lo,a,y)):y>b?mix(31,5,step(b,hi,y)):7.77+23.23*pow(2*(y-a)/(b-a)-1,2);
   for(const d of [-1,1]){
     spans(4.5,(f,g,i)=>{
       const h=height(f.m),p=pos(f,d*9.73,h),q=pos(g,d*9.73,height(g.m));
       m.beam(p,q,.414,.414,0x546cd8);
       m.beam(mad(p,f.u,.253),mad(q,g.u,.253),.167,.154,d>0?red:ink,M.lamp);
       if(i%2===1&&abs(f.m-gate)>12){
         m.beam(p,pos(f,d*9.73,-.682),.164,.174,alum);
         fine.beam(pos(f,d*9.73,.2),pos(f,d*9.73,3.14),.208,.214,pearl,M.lamp)
       }
     });
     for(let y of [a,b]){
       const f=at(y);
       const p=(x,h,z=0)=>pos(f,d*x,h,z);
       m.beam(p(10.21,-17),p(9.67,33.57),2.57,2.53,0x38507d);
       m.beam(p(9.155,-5,1.395),p(8.64,33.321,1.395),.329,.15,red,M.lamp);
       m.beam(p(9.419,20.14),p(.01,10.267),.732,.711,alum);
       m.beam(p(9.433,31.49),p(.01,22.26),.73,.737,alum);
       m.block(f,4.973*d,22.167,0,10.41,1.691,1.812,steel);
       m.block(f,4.868*d,10.417,0,10.34,1.61,1.915,steel);
       m.block(f,4.389*d,10.383,1.041,8.69,.529,.202,blue,M.lamp);
       m.cyl(p(9.66,33.9),f.u,.561,1.48,8,red,M.lamp,4);world.light(p(9.66,34.54),4.9,red,.85)
     }
   }
 }
}

// Inflated silk streamers, with separate eyes, mouth hoop and split tail.
function carpSock(m,f,L,col,phase){
 const R=L*.134,at=(x,y,z)=>pos(f,x*L,y*R,z*R);
 const circle=(s,t)=>{
   const tail=step(.79,1,s),j=1-.41*s*s-.24*step(.54,.83,s);
   return at(s-tail*.137*(1-abs(sin(t))),sin(t)*(j+tail*.81),cos(t)*j*(1-.871*tail))
 };
 const n=12;
 for(let i=0;i<14;i++)for(let k=0;k<n;k++){
   const a=i/14,b=(i+1)/14,u=k/n,v=(k+1)/n;
   m.quad(circle(a,u*TAU),circle(a,v*TAU),circle(b,v*TAU),circle(b,u*TAU),col,M.carp,phase,[[a,u],[a,v],[b,v],[b,u]])
 }
 m.ring(f.p,f.r,R,.11*R,.23*R,16,pearl);
 m.cyl(at(.038,0,0),f.r,R*.966,R*.016,12,0x471d2b);
 for(let d of [-1,1]){
   m.cyl(at(.137,.08,.962*d),f.b,R*.48,R*.11,12,pearl);
   m.cyl(at(.132,.09,1.045*d),f.b,R*.303,R*.126,12,navy);
   m.cyl(at(.119,.19,1.123*d),f.b,R*.115,R*.051,7,gold,M.lamp)
 }
}
function templeLantern(m,f,x,y,z,r,col){
 const a=(h)=>pos(f,x,y+r*h,z);
 m.sphere(a(0),r,r*1.25,r,col,M.lantern,0,10,6,true,f);
 for(let d of [-1,1]){
   m.cyl(a(d*1.16),f.u,r*.589,.26*r,8,0x3d1723);
   m.cyl(a(d*1.08),f.u,r*.68,.092*r,8,0xffa652,M.lamp)
 }
 m.cyl(a(-1.589),f.u,r*.175,.71*r,6,0xd21524)
}
function springCrossing({world,m,fine,other,side,gate,supports,spans,rand}){
 const red=0xb32514,trim=0x432042,shine=0xffb757;
 if(!other){
   // Cherry boughs grow over the passing line at two different heights.
   supports(10.782,(f,k)=>{
     for(let d of [-1,1]){
       const p=(x,h,z=0)=>pos(f,d*x,h,z),hi=12.62+sin(k*.733+d*.47)*1.97;
       const branch=p(8.968,hi-.98);
       m.cyl(p(10.39,.11),f.u,2.677,3.68,9,trim);
       m.cyl(p(10.39,1.77),f.u,2.758,.237,9,red);
       m.rod(p(10.53,1.43),p(10.184,6.25),.77,0x492634,0,7,.527);
       m.rod(p(10.184,6.25),branch,.623,0x593143,0,7,.441);
       m.rod(branch,p(5.322,hi+.44),.441,0x562339,0,6,.13);
       m.rod(p(5.322,hi+.44),p(1.45,hi+.857),.224,trim,0,5,.123);
       for(let j=0;j<4;j++){
         const t=p(5.27+2.713*j,hi+rand(-.237,1.49),rand(-2.947,2.678));
         blossomSpray(m,t,j,rand(2.59,3.52),rand,j>1)
       }
       m.beam(p(6.56,hi+.162),p(6.56,hi-2.244),.059,.059,trim);
       templeLantern(fine,f,6.56*d,hi-2.4,0,.697,k%2?0xff6637:0xffce81);
       world.light(p(6.56,hi-2.53),3.548,shine,.53)
     }
   },8.611);
   spans(4.3,(a,b,j)=>{
      for(let d of [-1,1]){
         conduit(m,a,b,8.298*d,2.254,.253,red);
         fine.block(a,8.182*d,1.61,0,.372,2.462,.384,trim);
         fine.block(a,8.182*d,2.783,0,.566,.256,.566,shine,M.lamp)
      }
   })
 }else{
   // Vermilion covered bridge. The roof line opens for the induction coil.
   supports(14.79,(f,k)=>{
     m.block(f,0,10.36,0,23.53,1.27,2.747,trim);
     m.block(f,0,9.256,0,22.38,1.41,1.685,red);
     m.block(f,0,8.571,.036,20.29,.127,1.721,shine,M.lamp);
     for(let d of [-1,1]){
       const point=(a,b,c)=>pos(f,d*a,b,c);
       m.cyl(point(9.054,3.749,0),f.u,.786,14.51,9,red);
       m.cyl(point(9.054,1.031,0),f.u,.917,1.954,9,trim);
       m.beam(point(2.46,10.91),point(12.264,12.319),.648,2.723,trim);
       m.beam(point(2.46,10.604,1.338),point(12.154,12.004,1.338),.139,.127,gold,M.lamp);
       for(let j=0;j<3;j++){
         const x=6.92-.928*j;
         fine.beam(point(x,8.559),point(x,7.71),.063,.079,trim);
         templeLantern(fine,f,x*d,7.51,.259,.373,j%2?0xffdb90:0xff6239)
       }
     }
     if(k%2===0){
       const d=side*(k%4?-1:1),at=(y)=>pos(f,d*10.547,y);
       m.cyl(at(10.55),f.u,.183,21.1,8,gold);
       m.sphere(at(21.1),.555,.556,.556,gold,M.metal,0,8,4);
       for(let i=0;i<2;i++){
         const y=18.37-3.865*i,face=tilted(frame(at(y),f.r,f.u,f.b),0,d>0?PI-.19:.18,.28);
         carpSock(m,face,11.76-2.328*i,i?0x112e89:0xe02b28,k+.84*i)
       }
     }
   },6.12);
   spans(3.466,(a,b,k)=>{
     for(let d of [-1,1]){
       conduit(m,a,b,8.736*d,2.51,.281,red);
       conduit(m,a,b,8.736*d,2.786,.074,shine,true);
       fine.block(a,8.736*d,1.87,0,.444,1.742,.439,red);
       if(k%3===0)templeLantern(fine,a,8.735*d,3.66,0,.495,0xffbe72)
     }
   })
 }
}

function reefCrossing({world,m,fine,glass,glow,supports,spans,at,rand,lo,hi,gate,other,ink}){
 const blue=0x34f6ff,sea=0x126799;
 if(!other){
   // Tapered glass shell following the curvature of the sea trench.
   const point=(f,i,dr=0)=>{
     const a=i*PI/10;
     return pos(f,(10.087+dr)*cos(a),1.176+(9.413+dr)*sin(a))
   };
   spans(4.868,(f,g,k)=>{
     if(abs((f.m+g.m)*.5-gate)<8)return;
     for(let i=0;i<10;i++){
       if(i===4||i===5)continue;
       glass.quad(point(f,i),point(f,i+1),point(g,i+1),point(g,i),0x47e6fb,M.pane,0,[[f.m,0],[f.m,1],[g.m,1],[g.m,0]]);
       if(i%3===0)
         m.beam(point(f,i),point(g,i),.292,.292,sea);
       if(i===4||i===6)fine.beam(point(f,i,-.228),point(g,i,-.228),.137,.117,blue,M.lamp)
     }
   });
   supports(13.8,(f,k,n)=>{
     for(let i=0;i<10;i++){
       const a=point(f,i),b=point(f,i+1);
       m.beam(a,b,.511,.552,sea,0,0,f.b);
       m.beam(point(f,i,-.332),point(f,i+1,-.332),.174,.174,i>3&&i<6?ink:blue,M.lamp,0,f.b);
       if(i%3===0)fine.cyl(mad(a,f.b,.37),f.b,.325,.32,8,alum,M.metal)
     }
     for(let d of [-1,1]){
       m.block(f,10.017*d,1.1,0,1.328,4.633,1.675,navy);
       m.sphere(pos(f,9.327*d,3.777),.382,.419,.447,blue,M.lamp,0,8,4);
       world.light(pos(f,d*9.011,3.775,.218),2.367,blue,.473)
     }
     if(k%4===1){
       const fish=new Mesh();shoal(fish,23,rand,1.323);
       const h=pos(f,0,16.833),q=tilted(frame(h,f.r,f.u,f.b),0,1.279);
       world.dynamic(fish,h,t=>frame(pos(q,2.731*cos(t*.64+k),sin(t*.944+k),4.2*sin(t*.74+k)),q.r,q.u,q.b),.419)
     }
   },9.72)
 }else{
   // Curved paired ribs become smaller towards the tail. Polished tips and
   // luminous marine snow show their depth against the dark canyon.
   supports(8.91,(f,k,n)=>{
     const h=1.072+.113*cos(k/n*PI);
     for(let d of [-1,1]){
        const p=(x,y,z)=>pos(f,d*(x+1.527*sin(k/n*PI)),y*h,z);
        const arc=[p(10.13,-1.582,0),p(10.693,1.722,.421),p(10.348,5.465,.848),p(8.922,8.329,.242),p(6.142,10.377,-.97),p(3.286,11.69,-2.11),p(1.033,12.811,-3.019)];
        for(let j=1;j<arc.length;j++){
          const r=.956-.139*(j-1);
          m.rod(arc[j-1],arc[j],r,0xd1f5ed,M.flat,8,r-.148);
          fine.rod(mad(arc[j-1],f.b,r),mad(arc[j],f.b,r-.144),.126,blue,M.lamp,5,.072)
        }
        m.cyl(arc[1],f.u,1.06,.563,9,0xf28cff,M.lamp);
        for(let j=0;j<3;j++){
          const a=p(9.76,3.58+j*.82,1.732);
          fine.sphere(a,.193,.161,.174,0xffaca3,M.lamp,0,6,4);
          glow.panel(mad(a,f.u,j*.44),1.2,1.24,f,0x80f4ff,M.bubbles,k+d*1.2+j*.9)
        }
     }
     if(k%4===2){
       const q=pos(f,0,20.78),whale=new Mesh();whaleShark(whale,8.3,136+k);
       const plane=tilted(frame(q,f.r,f.u,f.b),.07,k%8===2?1.257:-1.162,.076);
       world.dynamic(whale,q,t=>frame(pos(plane,0,.756*sin(.937*t+k),11*sin(.434*t+k)),plane.r,plane.u,plane.b),.731)
     }
   },9.12)
 }
}
function forgeCrossing({world,m,fine,glow,spans,supports,at,gate,lo,hi,other,ink}){
 const hot=0xff572d,ice=0x57e4ff,c=other?hot:ice;
 spans(4.511,(f,g,k)=>{
   for(let d of [-1,1]){
     const pipe=(x,h,r,q,l=false)=>conduit(m,f,g,d*x,h,r,q,l);
     pipe(10.631,3.764,.714,other?0x7f372b:0x356387);
     pipe(10.527,2.29,.371,c,true);
     if(!other)pipe(10.713,5.34,.547,0x536582);
     if(k%2===1){
        fine.cyl(pos(f,d*10.631,3.764),f.b,.884,.426,9,steel);
        fine.cyl(pos(f,d*10.631,3.764,.33),f.b,.846,.104,9,c,M.lamp);
        fine.cyl(pos(f,d*10.527,2.29),f.b,.522,.735,8,steel)
     }
   }
 });
 supports(other?21.929:16.27,(f,k)=>{
   for(let d of [-1,1]){
     const p=(x,h,z=0)=>pos(f,x*d,h,z);
     m.block(f,9.318*d,4.573,0,1.442,13.876,1.28,steel);
     m.block(f,9.314*d,1.837,.86,.946,2.871,.475,c,M.lamp);
     m.beam(p(9.358,6.486),p(6.66,10.118),1.122,1.511,0x343543,0,0,f.b);
     fine.beam(p(9.185,6.463,.836),p(6.568,10.071,.836),.36,.124,c,M.lamp);
     for(let j=0;j<5;j++){
       const x=5.614+j*.719,h=9.691;
       fine.beam(p(x,h,.974),p(x+.358,h+.748,.974),.369,.123,0xffbc35,M.lamp)
     }
   }
   m.block(f,0,10.317,0,20.723,1.785,1.867,steel);
   if(other){
     m.block(f,0,10.334,1.032,9.716,.409,.256,hot,M.lamp);
     // Open slats, each having an emissive heat-exchanger on the inside.
     for(let d of [-1,1]){
       const fan=pos(f,8.924*d,7.21,1.42);
       m.cyl(fan,f.b,1.961,.89,16,navy);
       m.ring(mad(fan,f.b,.51),f.b,1.824,.227,.276,18,0xff8c13,M.lamp);
       m.cyl(mad(fan,f.b,.485),f.b,1.545,.194,12,hot,M.lamp,1);
       const imp=new Mesh(),q=frame(mad(fan,f.b,.773),f.r,f.u,f.b);
       imp.cyl(O,Z,.48,.218,10,alum);
       for(let j=0;j<6;j++){
         const t=tilted(frame(),0,0,j*TAU/6);
         imp.plate([pos(t,.32,-.173),pos(t,1.399,-.606),pos(t,1.569,.014),pos(t,.462,.21)],Z,.152,0x39283a)
       }
       world.dynamic(imp,fan,t=>tilted(q,0,0,d*t*2.06+k),.359);
       world.light(fan,3.8,hot,.589)
     }
   }else{
     m.block(f,0,9.287,0,9.614,.221,1.074,ice,M.lamp);
     if(k%2){
       for(let d of [-1,1]){
         const q=pos(f,8.711*d,5.741,1.045);
         m.cyl(q,f.b,.585,1.01,8,alum);
         m.ring(mad(q,f.b,.582),f.b,.447,.097,.128,8,ice,M.lamp);
         for(let j=0;j<3;j++)glow.panel(pos(f,(8.83-.691*j)*d,5.616+j*.182,1.976),3.13+j*.726,3.45+j*.579,f,0xa7e5ff,M.froth,k+.527*j)
       }
     }
   }
 },8.36)
}

function lunarCrossing({world,m,fine,glow,spans,supports,at,lo,hi,gate,side,other,ink}){
 const purple=0xab54ff,ice=0x78f6ff;
 if(!other){
   // Concentric, counter-rotating telemetry drums on the gate approach.
   supports(17.13,(f,j)=>{
     const q=pos(f,0,1.545);
     m.ring(q,f.b,11.23,.644,1.675,32,0x474780);
     m.ring(mad(q,f.b,.944),f.b,11.295,.258,.168,32,purple,M.lamp);
     m.ring(mad(q,f.b,-.984),f.b,11.26,.336,.217,32,ink,M.lamp);
     const ticks=new Mesh();
     for(let k=0;k<12;k++){
        const slot=tilted(frame(),0,0,k*PI/6);
        ticks.block(slot,10.179,0,0,.736,2.462,.614,0x303970);
        ticks.block(slot,10.124,0,.321,.317,1.891,.149,k%3?ice:purple,M.lamp);
        for(let l=-1;l<=1;l+=2)ticks.block(slot,10.107,l*1.518,.23,.57,.12,.358,alum)
     }
     const face=frame(q,f.r,f.u,f.b);
     world.dynamic(ticks,q,t=>tilted(face,0,0,(j%2?1:-1)*t*.394+j*.917),.476);
     for(let d of [-1,1])world.light(pos(f,d*10.493,4.819),3.725,ink,.437)
   },12)
 }else{
   // Tilted silver crescents sweep beside the fast line.
   supports(15.248,(f,k)=>{
     const d=(k%2?1:-1)*side;
     const p=(r,a,z)=>pos(f,cos(a)*r*d,sin(a)*r+1.478,z);
     for(let j=0;j<12;j++){
        const point=t=>p(10.97+pow(t,2)*3.277,-.458+t*2.135,4.471*t*t);
        const v=j/12,u=(j+1)/12,a=point(v),b=point(u);
        m.beam(a,b,1.897-v*1.554,1.542-v*.963,0x9196d1,M.flat,0,f.b);
        m.beam(mad(a,f.b,1.016-.42*v),mad(b,f.b,1.016-.42*u),.354,.181,k%2?purple:ink,M.lamp,0,f.b);
        if(k%2===0)fine.beam(mad(a,f.b,-.96),mad(b,f.b,-.96),.334,.196,ice,M.lamp,0,f.b)
     }
     const dot=p(11,1.78,5);
     m.sphere(dot,.91,.91,.91,k%2?purple:ink,M.lamp,0,10,6);
     world.light(dot,4.826,ink,.569)
   },10.849);
   spans(5.28,(a,b,k)=>{
     for(let d of [-1,1]){
       conduit(m,a,b,9.18*d,1.26,.253,0x8d99d2);
       if(k%3)conduit(fine,a,b,9.171*d,1.639,.106,ice,true)
     }
   })
 }
}
function stormCrossing({world,m,fine,glow,spans,supports,at,lo,hi,gate,side,other,ink,rand}){
 const light=0x6effff,gold=0xffa32b,shell=0x073f77;
 if(!other){
   // Paired folded scale plates curve back into the dragon's spine.
   supports(7.23,(f,j)=>{
     for(let d of [-1,1]){
       const p=(x,h,z=0)=>pos(f,x*d,h,z),c=d>0?light:gold;
       const L=.853+.295*sin(j*.693+d*1.69);
       const a=p(8.025,.332),b=p(10.126,4.61*L,.867),u=p(9.02,3.244*L,-3.62),tip=p(12.857,10.71*L,-5.783);
       const mid=p(10.678,5.56*L,-2.721);
       m.tri(a,b,u,shell);m.tri(u,b,mid,0x0b6191);m.tri(b,tip,mid,d>0?0x199fc6:0xaf602e);m.tri(u,mid,tip,0x19375b);
       m.beam(a,b,.427,.261,stormGold);m.beam(b,tip,.429,.247,c,M.lamp);
       m.beam(mid,tip,.218,.194,pearl,M.lamp);
       fine.beam(a,mid,.123,.109,c,M.lamp);
       const q=pos(f,d*8.453,2.836,.33);
       m.ring(q,f.b,1.102,.318,.316,12,gold,M.metal);
       m.cyl(q,f.b,.879,.382,12,shell);
       m.cyl(mad(q,f.b,.272),f.b,.457,.144,10,c,M.lamp);
       if(j%3===0)world.light(q,3.32,c,.526)
     }
   },9.7)
 }else{
   // Inset lightning rods and high-voltage bus lines pass above the track.
   supports(22.71,(f,k)=>{
     const p=(d,h)=>pos(f,d*(10.3+.154*h),h);
     for(let d of [-1,1]){
       const b=p(d,.139),q=p(d,13.24),u=unit(sub(q,b));
       m.rod(b,q,1.009,0x152750,0,8,.49);
       const c=d>0?ink:light;
       for(let i=0;i<8;i++){
         const a=p(d,3.1+i*1.18),r=1.546-.073*i;
         m.cyl(a,u,r,.463,10,shell);
         m.cyl(mad(a,u,.237),u,r-.081,.164,10,i%2?c:pearl,M.lamp);
         fine.ring(mad(a,u,-.197),u,r,.101,.147,10,alum,M.metal)
       }
       m.sphere(q,1.21,1.21,1.21,gold,M.metal,0,10,6);
       m.sphere(mad(q,u,1.11),.556,.536,.565,light,M.lamp,0,8,4);
       world.light(mad(q,u,1.18),4.134,c,.843)
     }
     for(let j=0;j<2;j++)stormArc(glow,p(-1,14.28),p(1,14.28),rand,13.8*k+4.2*j,.343)
   },11.34)
 }
}
function riverCrossing({world,m,fine,glow,spans,supports,at,lo,hi,gate,side,other,ink,rand}){
 const timber=0x8e4b39,turq=0x24ecd0;
 if(!other){
   // A flume in the sky. Water descends outside the road instead of
   // forming a flat curtain through the camera and driver's line of sight.
   spans(4.12,(f,g,k)=>{
     if(abs(.5*(f.m+g.m)-gate)<12.63)return;
     for(let d of [-1,1]){
       const row=(q,x,y)=>pos(q,d*x,y),w=12.644;
       const a=row(f,w,10.43),b=row(g,w,10.43);
       for(let j=0;j<2;j++){
         const h=j?-25:2.499,up=j?2.499:10.43,v=j?w+1.76:w,t=j?w+2.04:w+1.76;
         m.quad(row(f,v,up),row(g,v,up),row(g,t,h),row(f,t,h),0x7bffec,M.waterfall,d,[[f.m*.123,up*.13],[g.m*.123,up*.13],[g.m*.123,h*.13],[f.m*.123,h*.13]])
       }
       m.beam(a,b,.951,.453,turq,M.lamp);conduit(m,f,g,12.811*d,10.91,.414,0x357581);
       if(k%2)glow.panel(pos(f,d*11.22,1.328),5.83,4.43,f,0x8af9fa,M.froth,k*.234+d)
     }
   });
   supports(22.51,(f,k)=>{
      for(let d of [-1,1]){
        m.block(f,10.334*d,4.717,0,1.324,12.957,1.535,0x476e78);
        for(let j=0;j<5;j++)fine.block(f,10.334*d,j*1.972,0,1.63,.36,1.83,j%2?ink:alum,j%2?M.lamp:M.flat);
        m.beam(pos(f,d*10.334,6.22),pos(f,d*12.911,10.765),.896,.89,alum);
        m.block(f,11.254*d,10.777,0,3.852,1.203,2.128,0x32898d);
        m.block(f,10.335*d,11.172,.96,1.912,.178,.351,turq,M.lamp)
      }
   },11.799)
 }else{
   const knots=[];
   supports(26.92,(f,k)=>{
      knots.push(f);
      for(let d of [-1,1]){
        const p=(x,y,z=0)=>pos(f,x*d,y,z);
        m.cyl(p(9.494,4.624),f.u,.578,12.43,9,timber);
        for(let j=0;j<4;j++)m.cyl(p(9.494,1.11+2.807*j),f.u,.703,.626,9,0xd57836);
        m.sphere(p(9.494,10.739),.692,.822,.68,ink,M.lamp,0,8,5);
        m.beam(p(9.371,1.72),p(12.32,-2.241),.603,.664,timber);
        world.light(p(9.494,10.73),3.753,ink,.624)
      }
   },9.217);
   for(let k=1;k<knots.length;k++)for(let d of [-1,1]){
      const f=knots[k-1],g=knots[k];
      const distM=g.m-f.m;
      for(let h of [10,4.529]){
         const slack=distM*.059;
         // Curved suspension strands respect the track's bank.
         let p=pos(f,9.494*d,h);
         for(let j=1;j<=14;j++){
           const t=j/14,q=at(mix(f.m,g.m,t));
           const b=pos(q,9.494*d,h-slack*t*4*(1-t));
           m.beam(p,b,.164,.191,0x91533a);
           if(j%2&&h===10&&abs(q.m-gate)>9){
              m.beam(b,pos(q,9.494*d,1.23),.081,.091,timber);
              fine.sphere(b,.126,.128,.12,ink,M.lamp,0,6,3)
           }
           p=b
         }
      }
   }
   for(let i of [0,1]){
      const f=at(mix(lo,hi,i?.775:.224)),p=pos(f,17.61*side,4.706),rot=tilted(frame(p,f.r,f.u,f.b),0,-side*.918);
      const paddle=new Mesh();
      for(let z of [-1.671,1.671]){
         paddle.ring([0,0,z],Z,7.182,.671,.634,28,timber);
         paddle.ring([0,0,z+.356],Z,7.05,.19,.12,28,ink,M.lamp)
      }
      for(let j=0;j<12;j++){
         const b=tilted(frame(),0,0,j*PI/6);
         paddle.block(b,3.746,0,0,7.42,.413,.593,timber);
         paddle.block(b,7.362,0,0,.956,.437,4.419,0xca6d38);
         paddle.block(b,7.319,.26,0,.37,.167,4.447,alum)
      }
      paddle.cyl(O,Z,1.385,4.312,12,0x217881);
      paddle.cyl([0,0,2.39],Z,.797,.799,12,ink,M.lamp);
      world.dynamic(paddle,p,t=>tilted(rot,0,0,.533*t*side+i),.767)
   }
 }
}

// Themed approach to the charging span. Keep all hard silhouettes well
// clear of the open junctions and landings on either side.
function sunCrossing({world,m,fine,glow,spans,supports,ink,other,g}){
 const warm=other?0xff8045:sunGold;
 spans(6,(a,b,i)=>{
   for(const d of [-1,1]){
     const wire=(s,h,c,mat,r=.19)=>m.beam(pos(a,d*s,h),pos(b,d*s,h),r,r,c,mat);
     wire(9.73,2.052,sunDark,0,.43);wire(9.73,2.3,warm,M.lamp);
     wire(10.34,-.886,redwood,0,.88);
     wire(9.97,.546,ink,M.lamp,.114);
     if(i%2)m.beam(pos(a,d*9.72,2.04),pos(b,d*10.32,-.846),.286,.29,sunGold,M.metal)
   }
 });
 supports(19,(f,i)=>{
   for(const d of [-1,1]){
     const a=(x,y,z=0)=>pos(f,x*d,y,z);
     m.block(f,d*10.17,1.3,0,.86,10.433,.969,redwood);
     m.block(f,d*10.17,1.32,0,1.37,1.26,1.37,sunDark);
     m.block(f,d*10.17,6.41,0,1.644,.221,1.71,warm,M.lamp,i+1);
     if(i%2){
       m.beam(a(10.17,5.94),a(12.42,7.475),.386,.35,sunDark);
       templeLantern(fine,f,12.221*d,5.54,0,1.007,other?0xff3538:0xffad29);
       world.light(a(12.221,5.54),3.22,warm,.454)
     }else{
       m.ring(a(10.17,8.51),f.b,1.851,.31,.45,14,sunGold,M.metal);
       m.ring(a(10.17,8.51),f.b,1.403,.094,.108,14,warm,M.lamp);
       fine.cyl(a(10.17,8.51),f.b,.758,.237,12,warm,M.lantern)
     }
     if((i+g.id)%4===0)glow.quad(a(10.1,-1),a(14,-1),a(12.6,42),a(7.8,42),warm,M.shafts,.89)
   }
 })
}
function iceCrossing({world,m,fine,glass,glow,spans,supports,ink,other,g}){
 const col=other?iceViolet:iceMint;
 spans(6,(a,b,i)=>{
   for(const d of [-1,1]){
     railSpan(m,a,b,d*9.27,-2.94,d*9.56,-.52,iceDark,M.metal);
     railSpan(m,a,b,d*9.56,-.43,d*9.65,-.26,col,M.lamp,i%5+1);
     railSpan(glass,a,b,d*9.52,-.28,d*10.33,3.85,0x4eb7eb,M.pane,1,[[a.m,0],[b.m,0],[b.m,1],[a.m,1]]);
     railSpan(m,a,b,d*10.33,3.85,d*10.37,4.097,ink,M.lamp);
     if(i%2===0)m.beam(pos(a,9.512*d,-1.64),pos(b,d*10.4,4),.348,.392,iceDark)
   }
 });
 supports(15,(f,i)=>{
   for(const d of [-1,1]){
     const edge=pos(f,d*14.251,-4.422);
     if(world.clear(edge,2,20,3))iceBlade(fine,edge,1.916,i%2?19:13,d*3.67,2.751,col,true);
     const q=tilted(frame(pos(f,11*d,7.429),f.r,f.u,f.b),0,0,-d*.36);
     m.block(q,0,-1.663,0,.778,12.569,.838,iceDark);
     m.block(q,0,-1.651,.427,.264,11.643,.143,col,M.lamp,.7*i);
     m.plate([pos(q,0,-1),pos(q,1.24,3),pos(q,0,6),pos(q,-1.24,3)],q.b,.33,i%3===0?iceLight:col,M.lamp,i+1);
     if((i+g.id)%3===0)glow.quad(pos(f,d*9,-2),pos(f,d*15,-2),pos(f,d*23,26),pos(f,d*12,26),col,M.shafts,.58)
   }
 })
}
