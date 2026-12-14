// Trackside construction kit. All artwork here is geometry, including the
// skyline, signage, marine life, lanterns, gears, lift towers and support ribs.
const steel=0x26324a,navy=0x10182c,alum=0x9cabbd;
function railSpan(m,f,g,x0,y0,x1,y1,c,mat=0,k=0,uv=rectUV){
 m.quad(pos(f,x0,y0),pos(g,x0,y0),pos(g,x1,y1),pos(f,x1,y1),c,mat,k,uv)
}
function structure(m,f,x,y,z,w,h,d,c,mat=M.flat,code=0){m.block(f,x,y,z,w,h,d,c,mat,code)}
function narrowStrip(m,f,g,x,y,width,height,col,mat=0,code=0){
 const a=x-width/2,b=x+width/2,u=y+height/2,d=y-height/2;
 railSpan(m,f,g,a,u,b,u,col,mat,code);railSpan(m,f,g,a,d,a,u,col,mat,code);railSpan(m,f,g,b,d,b,u,col,mat,code);
 if(height>.1)railSpan(m,f,g,a,d,b,d,col,mat,code)
}
function discLight(m,p,f,r,c,power=.6){m.panel(p,2*r,2*r,f,c,M.glow,power)}
function signBoard(m,f,cx,cy,cz,w,h,id,ink,bg=navy,edge=null){
 const b=(x,y,z,l,k,d,c,mat)=>m.block(f,cx+x,cy+y,cz+z,l,k,d,c,mat);
 b(0,0,0,w+.33,h+.34,.31,steel);b(0,0,.17,w,h,.12,bg);
 m.stamp(pos(f,cx,cy,cz+.246),w*.95,h*.95,f,id,ink,true);
 if(edge)for(let d of [-1,1])b(0,d*(h/2+.084),.19,w+.24,.084,.08,edge,M.lamp)
}
function tower(m,x,z,w,d,bottom,h,pal,rand,mode=0){
 const p=[x,bottom+h,z],base=mode===1?0x101631:[0x1e2946,0x313256,0x242b50,0x283761,0x18283f][floor(rand(0,5))];
 const col=tint(base,rand(.76,1.26)),lamp=rand()<.5?pal.primary:pal.secondary;
 const n=rand(1,126);
 function part(x,z,w,d,y,h,c){
   const point=(u,v,j)=>[x+u*w*.5,y+v*h,z+j*d*.5];
   const top=[];
   for(const [a,b,dx,dz] of [[-1,-1,2,0],[1,-1,0,2],[1,1,-2,0],[-1,1,0,-2]]){
     const tile=(dx?w:d)*rand(.367,.74);
     m.quad(point(a,0,b),point(a+dx,0,b+dz),point(a+dx,1,b+dz),point(a,1,b),c,M.city,n,[[0,0],[tile,0],[tile,h*.39],[0,h*.39]]);
     top.push(point(a,1,b))
   }
   m.face(top,tint(c,1.33))
 }
 part(x,z,w,d,bottom,h,col);
 if(mode===-1)return;
 m.box(p,w*1.03,1,d*1.03,base);
 if(rand()>.28){
   m.box(add(p,[0,-1,0]),w*1.027,.29,d*1.028,lamp,M.lamp,n);
   m.box(add(p,[0,-2.04,0]),w*1.022,.17,d*1.023,lamp,M.lamp)
 }
 const height=rand(2,13);
 if(rand()>.17)part(x,z,w*.8,d*.79,p[1],height,col);
 if(rand()>.48||mode===1){
   const u=rand(.12,.36),r=rand(8,30),baseY=p[1]+height;
   m.box([x,baseY+r*.5,z],u,r,u,alum);
   m.box([x,baseY+r,z],u*3,.65,u*3,0xff1040,M.lamp,n);
   m.box([x,baseY+r*.49,z],u*2,.45,u*2,0x33caff,M.lamp)
 }
 if(rand()>.61||mode===1){
   const posX=x+rand(-w*.43,w*.43);
   m.box([posX,p[1]-.31*h,z+d*.502],w*.073,h*.55,.25,base);
   m.box([posX,p[1]-.31*h,z+d*.503+.22],w*.038,h*.554,.13,lamp,M.lamp,n)
 }
 if(mode===1){
  for(let a of [-1,1])for(let b of [-1,1]){
    m.box([x+w*a*.492,p[1]-h*.5,z+d*b*.492],.7,h,.7,steel);
    m.box([x+w*a*.499,p[1]-h*.5,z+d*b*.499],.26,h,.26,lamp,M.lamp,n)
  }
  for(let i=1;i<4;i++)m.box([x,p[1]-i*12,z],w*1.04,.86,d*1.05,steel);
  signBoard(m,frame(p),0,-h*.25,d*.5+.19,w*.84,w*.27,rand()>.5?42:44,pearl,navy,lamp)
 }
}
function wheelStructure(m,p,r,yaw,pal){
 const f=tilted(frame(p),0,yaw),at=(x,y,z=0)=>pos(f,x*r,y*r,z*r);
 const c1=pal.primary,c2=pal.secondary;
 for(const d of [-1,1]){
   for(let u of [-1,1]){
     m.beam(at(0,0,d*.052),at(u*.64,-1.7,d*.22),r*.073,r*.082,steel);
     m.beam(at(0,0,d*.083),at(u*.64,-1.7,d*.253),r*.014,r*.014,c1,M.lamp)
   }
   m.ring(at(0,0,d*.044),f.b,r,r*.055,r*.025,76,steel);
   for(const u of [1,.94,.81])m.ring(at(0,0,d*.062),f.b,r*u,r*.009,0,88,u===1?c2:c1,M.lamp)
 }
 m.cyl(p,f.b,r*.132,r*.22,24,0x303354);
 m.cyl(at(0,0,.116),f.b,r*.107,r*.024,24,c2,M.lamp);
 m.stamp(at(0,0,.132),r*.17,r*.083,f,36,pearl,true);
 for(let i=0;i<28;i++){
   const t=i*TAU/28,u=(i+1)*TAU/28,v=(i+.5)*TAU/28;
   const q=(a,d,z)=>at(sin(a)*d,cos(a)*d,z);
   m.beam(q(t,.115,.045),q(t,.952,.045),.24,.24,c1,M.lamp,i+.1);
   m.beam(q(t,.952,.032),q(v,.81,.032),.32,.36,c2,M.lamp);
   m.beam(q(v,.81,.032),q(u,.952,.032),.32,.36,c2,M.lamp);
   m.box(q(t,1.007,0),r*.09,r*.095,r*.109,steel,0,0,f);
   m.box(q(t,1.007,.058),r*.065,r*.047,r*.01,i%3?c2:c1,M.lamp,i+.11,f)
 }
}
function loopVista(m,center,r,tilt,pal,yaw=0){
 const f=tilted(frame(center),tilt,yaw);
 for(let d of [-1,1]){
   m.ring(pos(f,0,0,d*r*.067),f.b,r,r*.044,r*.034,96,steel);
   m.ring(pos(f,0,0,d*r*.086),f.b,r*.989,r*.009,0,96,pal.primary,M.lamp);
   m.ring(pos(f,0,0,d*r*.084),f.b,r*1.012,r*.008,0,96,pal.secondary,M.lamp,1);
 }
 m.ring(center,f.b,r,.7,r*.13,96,0x545278);
 for(let j=0;j<64;j++){
   const a=j*TAU/64,fr=tilted(f,0,0,a);
   const q=pos(fr,0,r,0);
   m.box(q,r*.017,r*.057,r*.182,steel,0,0,fr);
   m.box(pos(fr,0,r,.097*r),r*.007,r*.043,r*.008,j%8?pal.primary:pearl,M.lamp,1,fr)
 }
}
function archGate(m,f,pal,kind,seq=0){
 if(kind>=7)return solarGate(m,f,pal,seq);
 const a=(x,y,z=0)=>pos(f,x,y,z),b=(...args)=>m.block(f,...args),c=seq%4===0?pal.secondary:pal.primary;
 if(kind===1){
   for(let d of [-1,1]){
     b(d*9.7,6,0,.98,17,.94,0xab2216);b(d*9.7,1,0,1.3,3.4,1.3,navy);
     b(d*9.7,11.02,0,1.13,.46,1.12,0xffc643,M.lamp);
     b(d*9.7,6,.494,.2,8,.053,0xff592f,M.lamp);
     for(let x of [6.1,8.05]){
       const t=a(d*x,9.71);m.rod(t,a(d*x,12.4),.037,black);
       m.sphere(t,.61,.92,.61,0xff5736,M.lantern,seq+1,12,7);
       b(d*x,8.8,0,.68,.175,.68,navy);b(d*x,10.63,0,.7,.18,.7,navy);
     }
     m.beam(a(10*d,14.01),a(d*13.32,14.57),1.84,.78,0x331e33);
     m.beam(a(10*d,13.59),a(d*13.32,14.15),1.41,.14,0xffb54b,M.lamp)
   }
   b(0,12.14,0,23.39,.66,.75,0xcc321c);b(0,13.61,0,20.16,1.16,1.12,0xcb2816);b(0,14.077,0,20.33,.76,1.86,0x301931);
   b(0,12.96,.33,2.43,2.61,.83,0xffca58);b(0,12.96,.78,2.189,2.34,.15,navy);
   m.stamp(a(0,12.94,.88),1.86,1.2,f,38,0xffc44a,true);
   return
 }
 if(kind===2||kind===4){
   for(let side of [-1,1]){
     const t=side*.045;
     m.ring(a(0,1,t),f.b,10.6,.63,.33,28,0x22345b);
     m.ring(a(0,1,side*.28),f.b,10.38,.177,.11,28,c,M.lamp,1+seq);
     m.ring(a(0,1,side*.32),f.b,11.3,.068,.06,28,pal.secondary,M.lamp)
   }
   for(let i=0;i<12;i++){
     const j=tilted(f,0,0,TAU*i/12);
     m.box(add(f.u,pos(j,0,10.989,0)),1.185,1.57,1.198,steel,0,0,j);
     m.box(add(f.u,pos(j,0,10.91,.624)),.45,1.14,.081,pearl,M.lamp,0,j)
   }
   return
 }
 for(let d of [-1,1]){
   const pts=[a(d*8.2,-2),a(d*9.65,3.49),a(d*8.27,7.1),a(d*4.6,9.5),a(0,9.5)];
   for(let j=0;j<4;j++){
     m.beam(pts[j],pts[j+1],.91,.92,steel,0,0,f.b);
     m.beam(mad(pts[j],f.b,.51),mad(pts[j+1],f.b,.51),.17,.176,c,M.lamp,seq+1,f.b)
   }
   b(d*9.13,1.8,0,1.41,3.5,1.1,0x3c4671);
   b(d*9.13,1.8,.612,.48,2.95,.22,c,M.lamp,seq+1);
   for(let j=0;j<3;j++)b(d*(3.34+.438*j),9.52,.5,.23,.514,.285,pearl,M.lamp)
 }
}
function toriiTower(m,base,scale,rng){
 const f=frame(base),s=scale;
 const box=(x,y,z,w,h,d,c,mat)=>m.box(pos(f,x*s,y*s,z*s),w*s,h*s,d*s,c,mat);
 box(0,-9,0,17,18,17,0x49344b);
 for(let j=0;j<5;j++){
   const w=9-j*.99,y=j*6;
   box(0,y+2,0,w*1.63,5.6,w*1.63,0x9d3025);
   box(0,y+2.24,0,w*1.653,2.4,w*1.653,0xff9740,M.lamp);
   box(0,y-.43,0,w*2,.38,w*2,0x321d35);
   for(let k=0;k<4;k++){
     const a=k*PI/2,rot=tilted(f,0,a),p=(x,h,d)=>pos(rot,x*s,h*s,d*s);
     for(let l=-4;l<=4;l++)m.box(p(l*w*.19,y+2,w*.84),.305*s,4.05*s,.29*s,0x71232a);
     for(let l=-4;l<4;l++){
       const edge=x=>p(w*x*.322,y+4.1+pow(abs(x*.25),3)*1.21,1.28*w);
       const inner=x=>p(w*x*.15,y+6.2,w*.6);
       m.quad(edge(l),edge(l+1),inner(l+1),inner(l),0x282548);
       m.beam(edge(l),edge(l+1),.16*s,.18*s,0xffbe63,M.lamp)
     }
   }
 }
 box(0,34,0,.26,11,.26,gold,M.lamp);
 for(let j=0;j<6;j++)m.cyl(pos(f,0,(31+j)*s),Y,(1.6-j*.17)*s,.33*s,8,gold)
}
function floweringTree(m,p,rand,s,far=false){bloomCanopy(m,p,rand,s,far)}
function crystal(m,p,rng,s,kind){
 for(let j=0;j<6;j++){
   const t=j*TAU/6,dir=[cos(t),0,sin(t)],base=mad(p,dir,s*.29),top=mad(mad(base,Y,rng(.63,1.55)*s),dir,rng(.15,.77)*s),r=rng(.085,.24)*s;
   const c=kind===2?[0x08a89d,0x3d75db,0xc957dd][j%3]:[0x4e6699,0x302667,0x9554cd][j%3];
   m.cyl(lerp(base,top,.5),sub(top,base),r,len(sub(base,top)),5,c,0,0,r*.68,false);
   const tip=mad(top,unit(sub(top,base)),r*1.16);
   m.rod(top,tip,r*.677,kind===2?0x95ffec:0xca9aff,M.lamp,5,.01);
   m.rod(add(base,[r,0,0]),add(top,[r*.67,0,0]),r*.032,0x76fcea,M.lamp,4)
 }
}
function jelly(m,p,r,rand){
 const c=rand()<.54?0x41f6ef:0xf474ff;
 m.sphere(p,r,r*.62,r,c,M.planet,0,15,7);
 m.ring(p,Y,r,.08*r,.054*r,20,c,M.lamp);
 m.sphere(mad(p,Y,-r*.31),r*.68,r*.46,r*.68,0xffa7eb,M.planet,0,10,6);
 for(let i=0;i<9;i++){
   const t=i*TAU/9,h=rand(1.9,3.91),q=k=>add(p,[(.66*cos(t)+.169*sin(k*.85))*r,-r*(.1+k*h/7),(.66*sin(t)+k*.09)*r]);
   for(let k=0;k<7;k++)m.beam(q(k),q(k+1),r*.025,r*.026,c,M.planet)
 }
}
function manta(m,p,s,angle){
 const f=tilted(frame(p),.053,angle,.18);
 const at=(x,y,z)=>pos(f,x*s,y*s,z*s);
 m.sphere(p,s*.387,s*.122,s*.588,0x143364,M.flat,0,15,6,true,f);
 for(const d of [-1,1]){
   const grid=[];
   for(let i=0;i<=9;i++){
     const u=i/9,w=1-u,y=.19*sin(u*5.4)-.058*u;
     grid.push([at(d*(.16+u),y-.012,-w*.44+.354*u),at(d*(.16+u),y+.048*w,-w*.17+.377*u),at(d*(.16+u),y-.092*w,.543-.13*u)])
   }
   m.loft(grid,0x2b5381,0,0,false,false,.9);
   for(let k=0;k<9;k++)m.rod(grid[k][0],grid[k+1][0],s*.007,0x5dfff4,M.lamp,4);
   m.sphere(at(.235*d,0,-.403),s*.039,s*.04,s*.052,0x51ffe6,M.lamp,0,7,4)
 }
 for(let k=0;k<10;k++){
   const q=i=>at(sin(i*.47)*.087,-i*.029,.42+i*.139);
   m.rod(q(k),q(k+1),s*(.035-.0029*k),0x14345e,0,5)
 }
}
function turbine(m,p,r,pal){
 for(let x of [.35,.79,.9]){
   m.ring(p,Z,r*x,r*.048,r*.142,42,0x433047);
   m.ring(mad(p,Z,r*.076),Z,r*x,r*.018,0,42,x<.8?pal.primary:pal.secondary,M.lamp)
 }
 m.cyl(p,Z,r*.195,r*.46,12,steel);
 m.cyl(mad(p,Z,r*.26),Z,r*.113,r*.094,10,pal.primary,M.lamp);
 for(let i=0;i<22;i++){
   const f=tilted(frame(p),0,0,TAU*i/22);
   m.box(pos(f,0,r*.95,0),r*.145,r*.134,r*.154,0x643441,0,0,f);
   m.plate([pos(f,0,.165*r),pos(f,.121*r,.21*r),pos(f,.236*r,.681*r),pos(f,.156*r,.78*r)],Z,r*.045,i%2?0x914132:0x56283d)
 }
}
function smokestack(m,x,z,y,h,r,pal){
 const p=[x,y,z];
 m.cyl(mad(p,Y,h*.5),Y,r*1.17,h,12,0x573a43,0,0,r*.85,false);
 for(let j=0;j<6;j++){
   const q=mad(p,Y,h*(1-j*.13)),w=r*(1+j*.037);
   m.cyl(q,Y,w,.69,12,steel);
   m.cyl(mad(q,Y,.616),Y,w*.999,.42,12,j%2?pal.primary:pal.secondary,M.lamp,j)
 }
 m.cyl(mad(p,Y,h+.839),Y,r*.81,.33,12,0xffc234,M.lamp);
 for(let j=0;j<5;j++){
   const v=TAU*j/5,b=[x+cos(v)*r,y,z+sin(v)*r];
   m.rod(b,mad(b,Y,h*.95),r*.09,0xd75428,M.flat,6)
 }
}
// Keep each fractured silhouette inside the original ellipsoid. Jitter
// comes from a local seed, independent of the positions of other landmarks.
function basalt(m,p,axes,ink,spin,small=false){
 const roll=rng(831+floor((axes[0]+p[0]*.661+p[2]*.239)*3567));
 const sides=small?5:9,rows=small?3:5;
 const at=(x,y,z)=>add(p,orient(spin,x*axes[0],y*axes[1],z*axes[2]));
 const north=at(0,roll(.79,.998),0),south=at(0,-roll(.8,1),0);
 let prev;
 for(let j=1;j<rows;j++){
   const line=[];
   for(let i=0;i<sides;i++){
     const a=(j/rows-.5)*PI+roll(-.141,.14),t=TAU*(i+.38*(j%2)+roll(-.156,.148))/sides;
     const r=roll(.735,1),d=r*cos(a);
     line.push(at(d*cos(t),r*sin(a),d*sin(t)))
   }
   for(let i=0;i<sides;i++){
     const next=(i+1)%sides;
     const face=(a,b,c)=>m.tri(a,b,c,tint(ink,roll(.898,1.071)),M.rock,axes[0]);
     if(j===1)face(south,line[i],line[next]);
     else if(j%2){
       face(prev[i],line[i],prev[next]);face(line[i],line[next],prev[next])
     }else{
       face(prev[i],line[i],line[next]);face(prev[i],line[next],prev[next])
     }
     if(j===rows-1)face(line[i],north,line[next])
   }
   prev=line
 }
}
function asteroid(m,p,r,rng,pal){
 const spin=tilted(frame(),rng(0,2),rng(0,6),rng(0,2));
 basalt(m,p,[r,r*rng(.61,1.46),r*rng(.7,1.29)],rng()>.5?0x544875:0x473a65,spin);
 for(let i=0;i<3;i++){
   const a=rng(0,TAU),b=add(p,[cos(a)*r,rng(-.52,.72)*r,sin(a)*r]);
   basalt(m,b,[r*.32,r*.44,r*.3],0x5d507f,spin,true)
 }
 if(r>13&&rng()>.46)m.ring(p,spin.u,r*1.48,.27,.16,32,pal.secondary,M.lamp)
}
