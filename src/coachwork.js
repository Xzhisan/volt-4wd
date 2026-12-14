// Screen-printed graphics are made at model load. UV islands are unique to
// each front and rear fender, the nose, the engine cowl and air intakes.
function makeLivery(gpu,car,lod){
 const tex=document.createElement('canvas'),size=lod?512:2048;
 tex.width=tex.height=size;const c=tex.getContext('2d');c.scale(size/2048,size/2048);
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 const {form,wing,glass}=car,p=hex(car.paint),s=hex(car.side),l=hex(car.line),ink='#0c1220',white='#fcfeff';
 const light=dot(color(car.paint),[.25,.64,.11])>.55;
 const bright=light?ink:white;
 const pattern=car.family?(car.gen+2*car.family)%6:car.id%6;
 const stroke=(d,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))};
 const shape=(d,color,outline,w)=>{c.fillStyle=color;const q=new Path2D(d);if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(q)}c.fill(q)};
 function word(str,x,y,w,h,col,border=0,edge=ink){
   c.save();c.fillStyle=col;c.textAlign='center';c.font='1000 130px "Arial Black",Arial,sans-serif';
   const mt=c.measureText(str);
   c.translate(x,y);c.transform(w/mt.width,0,-.23*h/94,h/94,0,0);c.lineJoin='round';
   if(border){c.strokeStyle=edge;c.lineWidth=border;c.strokeText(str,0,47)}
   c.fillText(str,0,47);c.restore()
 }
 function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function cut(x,y,w,h,draw){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
   const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,hex2(car.paint,.45));g.addColorStop(.4,p);g.addColorStop(.6,p);g.addColorStop(1,hex2(car.paint,.45));fill(0,0,w,h,g);
   draw();c.restore()
 }
 function hex2(cl,k){return 'rgb('+tint(cl,255*k).map(round).join(',')+')'}
 function checks(x,y,w,n,col=white,rows=3){
   c.save();c.translate(x,y);c.transform(1,0,-.22,1,0,0);c.globalAlpha=.65;
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++)if((i+j)%2)fill(i*w,j*w,w,w,col);
   c.restore()
 }
 function bolts(x,y){
   for(let [r,color] of [[10,'#111424'],[7,'#d6ddeb'],[4,'#282b32']]){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 }
 function trim(w,h){
   for(let side of [0,1]){
     c.save();if(side){c.translate(w,0);c.scale(-1,1)}
     fill(22,0,9,h,'#111421');fill(35,0,3,h,'#a0a8b4');
     for(let j=0;j<7;j++)fill(46,h-30-13*j,j===0?42:24,5,l);
     c.restore()
   }
 }
 function sym(w,func){
   c.save();func();c.translate(w,0);c.scale(-1,1);func();c.restore()
 }
 fill(0,0,2048,2048,p);
 cut(0,0,768,2048,()=>{
   sym(768,()=>{
     shape('M0 0H236L291 572 153 430 295 863 162 763 356 1758 200 1901 52 1570Z',ink);
     shape('M0 0H154L249 421 88 297 217 689 110 595 272 1444 136 1249 0 1413Z',s);
     const blade=[
      'M40 1150Q178 1353 347 1874L316 1712 382 2048H305Q155 1551 40 1482Z',
      'M46 1134L355 1616 241 1564 379 2048H254L45 1676 147 1736Z',
      'M93 1082H248L371 2048H290L122 1699 221 1716Z',
      'M55 989L357 1916 224 1723 336 2048 162 1900Z',
      'M43 1345L271 1547 154 1545 348 2048H244L38 1660 122 1652Z',
      'M49 1440Q332 1607 341 2048H184L94 1814 224 1864Z'
     ][pattern];
     if(car.family===1){
       shape('M17 1326L194 1495 351 2023 135 1810Z',s,ink,16);
       for(let j=0;j<3;j++)stroke('M'+(35+j*40)+' 1472l155 304',j===0?l:bright,17);
       stroke('M96 1231L227 1450 369 1994',l,18)
     }else if(car.family===2){
       shape('M0 1136Q371 1531 334 2015Q278 1755 0 1673Z',s,ink,16);
       stroke('M14 1224Q304 1537 335 1908',l,36);
       stroke('M8 1512Q239 1651 301 1833',bright,11)
     }else shape(blade,s,ink,21);
     stroke('M39 1288Q171 1582 264 1955',l,13);
     stroke('M84 1166L211 1353 160 1297 287 1584',bright,9);
     stroke('M44 115L171 463 92 395 206 976',l,19);
     fill(68,909,12,217,l);fill(88,972,4,136,white);
     checks(219,1808,16,5);bolts(121,1985);bolts(116,1044)
   });
   shape('M382 1994L199 1694 252 1557H520L572 1682Z',ink,l,12);
   shape('M385 1960L328 1844H444Z',l);
   word(car.no,385,1690,286,178,white,12);
   word('V O L T',383,1811,175,31,l);
   if(glass===1)checks(218,1509,24,14,bright,2);else word(teamNames[car.id],384,1485,367,78,bright,8,light?white:ink);
   if(glass!==1)word('R A C I N G    D I V I S I O N',384,1419,322,22,bright);
   c.save();c.translate(384,176);c.rotate(PI);
   word('V4',0,-12,144,77,white,9);
   word('TWIN DRIVE',0,54,236,32,l,7);c.restore();
   trim(768,2048)
 });
 for(let j=0;j<2;j++){
   const ox=768+j*512;
   cut(ox,0,512,1300,()=>{
     c.save();if(j){c.translate(512,0);c.scale(-1,1)}
     shape('M45 821L87 580Q184 356 392 179L477 70V472L274 767 301 589 102 1115Z',ink);
     const b=[
       'M76 1276Q208 921 237 691L344 419 317 646 482 335 442 729 328 974 337 859 229 1214Z',
       'M38 1255L122 736 345 379 470 297 286 863 332 609 166 1205Z',
       'M80 1222L98 854 366 360 379 777 467 691 354 1241 280 1060 193 1182Z',
       'M48 1206Q223 785 427 275L378 766 320 632 205 1099Z',
       'M64 1052L203 395 476 329 292 880 287 719 184 1209Z',
       'M65 1284L146 570 183 792 379 355 486 325 287 999 228 914 204 1243Z'
     ][pattern];
     shape(b,s,ink,15);
     stroke('M90 1246L201 805 195 603 319 430',l,21);
     stroke('M57 1247L155 879 152 714',white,6);
     shape('M110 1152Q328 980 442 610L402 836 422 804 304 1093Z',p);
     shape('M237 1256L447 789 424 1018 466 948 391 1256Z',ink);
     stroke('M329 1213L424 960',l,16);
     for(let i=0;i<4;i++)shape('M37 '+(496+i*42)+'l103 -61 -12 35 -92 59Z',i===0?l:bright);
     if(car.family===1){
       stroke('M44 1051L214 723 188 739 433 307',l,32);
       stroke('M112 1125L256 785 225 796 448 368',bright,9)
     }else if(car.family===2){
       for(let k=0;k<3;k++)stroke('M'+(106+31*k)+' 1164Q471 671 386 478',k===2?l:bright,k===2?31:12);
       checks(166,605,13,9,light?ink:p)
     }else if(car.family===3){
       for(let j=0;j<9;j++)shape('M'+(87+j*22)+' '+(1032-j*51)+'l38 -81 110 -49 -51 77Z',j%3?bright:l,ink,6)
     }else checks(158,800,18,8,light?ink:p);
     bolts(83,1128);bolts(418,1135);c.restore();
     c.save();c.translate(266,895);c.rotate(j?.26:-.26);
     word(car.family?teamNames[car.id]:'VOLT',0,0,229,66,white,14);word('POWER  RACING',1,49,191,17,l,11);c.restore();
     c.save();c.translate(258,293);c.rotate(PI);word('4WD',0,0,185,58,white,9);word('PERFORMANCE',0,46,229,20,l,9);c.restore();
     trim(512,1300)
   });
   cut(ox,1300,512,748,()=>{
     c.save();if(j){c.translate(512,0);c.scale(-1,1)}
     shape('M48 704L202 116 476 16 438 294 386 214 287 591 263 481Z',s,ink,15);
     shape('M101 599L116 211 299 108 187 324 196 228Z',l);
     stroke('M384 682L464 282',l,21);
     checks(132,580,21,8);c.restore();
     c.save();c.translate(256,367);c.rotate(PI);word(car.no,0,0,232,138,white,17);word('4WD • VOLT',0,99,234,31,ink,8,white);c.restore();
     bolts(82,251);bolts(430,251);trim(512,748)
   })
 }
 cut(1792,0,256,2048,()=>{
   fill(0,0,256,2048,ink);c.save();c.translate(0,2048);c.rotate(-PI*.5);
   word(car.en,1024,124,1800,160,white);fill(0,224,2048,17,l);c.restore()
 });
 return uploadPaint(gpu,tex)
}
function uploadPaint(gpu,tex){
 const g=gpu.g,t=g.createTexture();g.activeTexture(g.TEXTURE0+4);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tex);
 gpu.filter(g.LINEAR_MIPMAP_LINEAR);g.generateMipmap(g.TEXTURE_2D);
 const ext=g.getExtension('EXT_texture_filter_anisotropic');if(ext)g.texParameterf(g.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,min(8,g.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 tex.width=tex.height=1;return t
}
// Nonuniform Catmull-Rom in the longitudinal direction. Adjacent vertices
// share analytic transverse derivatives so specular highlights flow over mould seams.
function splineValue(A,B,C,D,t){
 const t2=t*t,t3=t*t2;
 return (2*B+(C-A)*t+(2*A-5*B+4*C-D)*t2+(-A+3*B-3*C+D)*t3)*.5
}
function fairing(m,spec,car,island,dir,lod,opening=null){
 const rows=spec.map(a=>a.length===6?[...a,.57]:a),last=rows.length-1;
 function at(t){
   t=clamp(t,0,last);const i=min(floor(t),last-1);t-=i;
   const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(i+2,last)];
   return b.map((v,j)=>splineValue(i?a[j]:2*v-c[j],v,c[j],i+1===last?2*c[j]-v:d[j],t))
 }
 const samples=lod?2:m.driving?5:car.family?8:7,columns=lod?10:m.driving?22:car.family?36:32,N=last*samples;
 function xyz(row,q,offset=0){
   const [z,x,w,,shoulder,peak,r]=row,u=abs(q);
   const cut=min(.024,abs(peak-shoulder)*.45);
   const y=u<=r?peak-cut*(q/r)**2:peak-cut-(peak-cut-shoulder)*pow((u-r)/(1-r),1.83);
   return [x+w*q,y+offset,z]
 }
 const [x0,y0,uw,vh]=island===0?[0,0,768,2048]:[dir===-1?768:1280,island===1?0:1300,512,island===1?1300:748];
 const pts=[],rims=[[],[]],inside=[[],[]],grid=[];
 const offset=m.count;
 // On lightweight shells the vents are cut through the mould. Parametric
 // edges keep the aperture watertight on both detail levels.
 const lower=opening?clamp(round(opening[0]*samples),1,N-2):N+1;
 const upper=opening?clamp(round(opening[1]*samples),lower+1,N-1):N+1;
 const jl=columns*.3|0,jr=columns-jl;
 const edgeUV=(i,j)=>{
   if(!opening)return 2*j/columns-1;
   const f=clamp((i-lower)/(upper-lower)),range=opening[2],b=opening[3]||range;
   const left=mix(range[0],b[0],f),right=mix(range[1],b[1],f);
   return j<jl?mix(-1,left,j/jl):j>jr?mix(right,1,(j-jr)/(columns-jr)):mix(left,right,(j-jl)/(jr-jl))
 };
 for(let i=0;i<=N;i++){
   const row=at(i/samples),[z,x,w,floorY,u,v,r]=row;
   pts.push(row);
   const layer=[];
   for(let j=0;j<=columns;j++)layer.push(xyz(row,edgeUV(i,j)));
   grid.push(layer);
   for(let j=0;j<2;j++){
     const side=j?1:-1;
     rims[j].push([layer[j*columns],[x+side*w*1.022,u-.024,z],[x+side*w*1.024,u-.048,z],[x+side*w*.944,min(floorY+.025,u-.051),z],[x+side*w*.88,min(floorY,u-.052),z]]);
     inside[j].push([x+side*w*.88,min(floorY,u-.052),z]);
   }
 }
 for(let i=0;i<=N;i++){
   const t=(pts[i][0]-rows[0][0])/(rows[last][0]-rows[0][0]);
   for(let j=0;j<=columns;j++){
     const pa=grid[max(0,i-1)][j],pb=grid[min(N,i+1)][j],a=grid[i][max(0,j-1)],b=grid[i][min(columns,j+1)];
     const n=unit(cross(sub(pb,pa),sub(b,a)));
     const uv=[(x0+2+(uw-4)*(.5-.5*edgeUV(i,j)))/2048,(y0+2+(vh-4)*(1-t))/2048];
     const k=m.vert(grid[i][j],n,color(car.paint),29,uv,0);
     if(i&&j&&!(i>lower&&i<=upper&&j>jl&&j<=jr))m.i.push(k-columns-2,k-1,k,k-columns-2,k,k-columns-1)
   }
 }
 for(const edge of rims)m.loft(edge,(j)=>[car.paint,tint(car.paint,.75),car.paint,0x171a28][j],M.paint,0,false,false,.34);
 if(opening){
   const wall=(a,b)=>{
     const c=mad(b,Y,-.042),d=mad(a,Y,-.042);
     m.quad(a,b,c,d,tint(car.paint,.65),M.paint);
     if(!lod)m.rod(mad(a,Y,.001),mad(b,Y,.001),.005,car.paint,M.paint,6)
   };
   for(const i of [lower,upper])for(let j=jl;j<jr;j++)wall(grid[i][j],grid[i][j+1]);
   for(const j of [jl,jr])for(let i=lower;i<upper;i++)wall(grid[i][j],grid[i+1][j]);
 }
 for(let i=0;i<N;i++)if(i<lower||i>=upper)m.quad(inside[0][i],inside[1][i],inside[1][i+1],inside[0][i+1],carbon,M.carbon);
 // Molded ends roll into a return flange. The fender shoulder and the
 // scalloped side graphic follow the actual stations, also on asymmetric kits.
 for(let i of [0,N]){
   const loop=[...grid[i],...rims[1][i].slice(1),...rims[0][i].slice(1).reverse()];
   const [z,x,w,base,lip,peak]=pts[i],height=peak-base,dirZ=i?1:-1;
   if(lod||height<.06||w<.041){
     m.face(loop,car.paint,M.paint);
     if(lod&&i===N&&island===2&&peak>.71){
       const h0=max(peak-.227,base+.031);
       const q=(a,b)=>[x+dir*a*w,b,z+.004];
       if(h0<lip-.023){
         m.quad(q(-.536,h0),q(.536,h0),q(.599,lip),q(-.599,lip),0x141a26,M.gun);
         for(const a of [.29,.58])m.box([x,mix(h0,lip,a),z+.009],w,.011,.01,0x566376,M.gun)
       }
     }
     continue
   }
   const inset=(a,lift)=>loop.map(([u,v])=>[mix(u,x,min(.32,a/w)),mix(v,(base+peak)*.5,min(.44,2*a/height)),z+lift*dirZ]);
   const bevel=min(w*.19,height*.177,.024),end=inset(bevel,bevel*.83);
   const rings=[loop,inset(bevel*.29,bevel*.59),end];
   m.loft(rings,car.paint,M.paint,0,true,false,.79);
   m.face(end,car.paint,M.paint);
   if(i===N&&island===2)coolingOutlet(m,car,dir,pts[i],z+bevel*.83);
 }
 if(!lod&&island!==0){
   const side=rims[dir>0?1:0],accent=car.family?car.side:car.line;
   function sill(i,t){
     const a=side[i][2],b=side[i][3];
     return mad(lerp(a,b,t),X,dir*.0035)
   }
   for(let i=1;i<=N;i++){
     const fade=j=>step(0,.157,j/N)*step(1,.875,j/N),
       pts=j=>[sill(j,.85),sill(j,.85-.11*fade(j)),sill(j,.85-.18*fade(j))];
     const a=pts(i-1),b=pts(i);
     m.quad(a[0],a[1],b[1],b[0],accent,M.paint);
     m.quad(a[1],a[2],b[2],b[1],i<N*.257?car.line:0xd1dae2,M.metal)
   }
 }
 const point=(t,q,h=0)=>xyz(at(t),q,h);
 const line=(a,b,w,col,mat=M.carbon,steps=9)=>{
   let prev=null;
   for(let j=0;j<=steps;j++){
     const v=j/steps,T=mix(a[0],b[0],v),q=mix(a[1],b[1],v),P=point(T,q,.004);
     if(prev)m.rod(prev,P,w,col,mat,5);
     prev=P
   }
 };
 return {point,line}
}

// Recessed vents with separate polished lips and dark inner mesh.
function intake(m,panel,at,centre,width,length,count,dir,lod,accent=0x44516a){
 const {point:q}=panel;
 const v=(x,y,h)=>q(at+(y-.5)*length,centre+dir*x*width*(.89+.11*y),h);
 function zone(y0,y1,w,h,col,mat){
   const n=lod?1:5;
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
     const a=i/n*2-1,b=(i+1)/n*2-1,d=mix(y0,y1,j/n),e=mix(y0,y1,(j+1)/n);
     m.quad(v(a*w,d,h),v(b*w,d,h),v(b*w,e,h),v(a*w,e,h),col,mat)
   }
 }
 zone(0,1,1,.008,0x111419,M.rubber);
 if(lod)return;
 for(let d of [-1,1]){
   for(let i=0;i<6;i++){
     m.rod(v(d,i/6,.011),v(d,(i+1)/6,.011),.008,accent,M.gun,7)
   }
 }
 for(let j=0;j<count;j++){
   const y=(j+.5)/count;
   for(let i=0;i<5;i++){
     const a=i/5*1.84-.92,b=(i+1)/5*1.84-.92;
     m.quad(v(a,y-.18/count,.012),v(b,y-.18/count,.012),v(b,y+.17/count,.033),v(a,y+.17/count,.033),0x303950,M.gun);
     m.rod(v(a,y+.17/count,.033),v(b,y+.17/count,.033),.0045,silver,M.metal,5);
     m.quad(v(a,y+.17/count,.033),v(b,y+.17/count,.033),v(b,y+.19/count,.012),v(a,y+.19/count,.012),black,M.carbon)
   }
 }
}
function platedHardware(m,car,dir,front,rear,bolt,lod){
 const {paint:p,side:s,line:l,alloy:a,form}=car,A=(x,y,z)=>[dir*x,y,z],Q=front.point;
 const led=0xb0faff;
 if(form!==3&&form!==4)intake(m,front,2.94,dir*.12,.434,.81,4,dir,lod,a);
 if(lod)return;
 for(const u of [-1,1]){
   front.line([.08,u*.915],[2.93,u*.913],.007,0x121424);
   rear.line([1.19,u*.89],[4.9,u*.89],.006,0x151728);
   rear.line([1.214,u*.948],[4.81,u*.952],.0045,l,M.paint);
 }
 // A contour-following lamp well, segmented optical elements and lip.
 const lens=(r,q,h)=>Q(r,q*dir,h);
 const L=(r,q,h)=>lens(r,q,h+.008);
 for(let j=0;j<9;j++){
   const a=j/9,b=(j+1)/9;
   const f=(t,v,h)=>L(.17+.61*t+.24*v*(1-.61*t),- .71+t*1.49,h);
   m.quad(f(a,0,0),f(b,0,0),f(b,1,0),f(a,1,0),black,M.carbon);
   for(let v of [0,1])m.rod(f(a,v,.004),f(b,v,.004),.006,silver,M.metal,6);
   m.rod(f(a+.013,.42,.009),f(b-.013,.42,.009),.011,j<7?led:l,M.lamp,7)
 }
 for(let q of [-.68,.58]){const r=lens(1.78,q,.006);bolt(...r,.016)}
 // Carbon canards, graduated end plates, mesh and slotted front splitter.
 for(let i=0;i<2;i++){
   const y=.235+.104*i,z=-1.732-i*.018,w=1.046+i*.043;
   m.plate([A(.523,y,-1.882),A(.749,y,-1.872),A(w,y,z-.065),A(w+.027,y+.072,z+.155),A(.842,y+.048,z+.08)],Y,.024,carbon,M.carbon);
   m.rod(A(w,y+.009,z-.064),A(w+.023,y+.077,z+.152),.014,l,M.paint,8)
 }
 m.plate([A(.432,.329,-1.665),A(.491,.485,-1.381),A(.491,.62,-1.105),A(.467,.348,-.782)],X,.034,carbon,M.carbon);
 for(let j=0;j<5;j++){
   const z=-1.462+j*.112;
   m.beam(A(.37,.363,z),A(.696,.384,z+.07),.048,.026,0x424d64,M.gun)
 }
 // Braided power leads and heat sinks in the exposed side bays.
 for(let i=0;i<2;i++){
   const pts=Array.from({length:11},(_,u)=>A(.498+.008*i+.172*sin(u*.314),.549+.033*i+.097*cos(u*.157),-.89+.121*u));
   for(let j=1;j<pts.length;j++)m.rod(pts[j-1],pts[j],.017,i===1?black:a,M.paint,8)
 }
 for(let j=0;j<10;j++)m.box(A(.738,.589,-.407+.071*j),.163,.041,.036,0x495167,M.metal);
 for(let q of [.26,-.236]){
   const x=1.075,y=.254;
   m.cyl(A(x,y,q),Y,.052,.124,12,gold,M.metal);bolt(dir*x,y+.062,q,.032);
 }
 // Side lettering on a coated sill, plus flush rivets.
 const f=frame(O,mul(Z,-dir),Y,mul(X,dir));
 m.box(A(1.125,.286,-.017),.032,.107,.883,black,M.carbon);
 m.stamp(A(1.143,.288,-.017),.683,.078,f,badge(car.id,2),pearl);
 for(let z of [-.416,.373])m.cyl(A(1.149,.286,z),X,.017,.016,9,silver,M.metal);
 // Underbody channels flank the motor bells.
 for(let j=0;j<4;j++)m.rod(A(.541+.11*j,.252,1.671),A(.614+.122*j,.193,1.899),.028,carbon,M.carbon,6);
 for(let k of [0,1]){
   const y=.262+k*.045;
   m.rod(A(.184,y,1.872),A(.528,y+.019,1.761),.019,k?l:s,M.paint,8)
 }
}
function bearingDetail(m,car,n){
 const c=car.alloy;
 // Hollow lugs, fasteners, radial brake rotor and individual friction slots.
 m.ring([.184,0,0],X,.195,.073,.012,48,0x525968,M.metal);
 m.ring([.208,0,0],X,.271,.013,.012,n,car.line,M.paint);
 m.ring([.219,0,0],X,.289,.007,.006,n,pearl,M.metal);
 m.ring([.213,0,0],X,.313,.004,.002,n,0x444450,M.rubber);
 for(let j=0;j<24;j++){
   const t=TAU*j/24;
   m.cyl([.193,.204*cos(t),.204*sin(t)],X,.009,.007,7,black,M.carbon);
   if(j%2===0)m.cyl([.221,.28*cos(t),.28*sin(t)],X,.006,.009,6,silver,M.metal)
 }
 for(let j=0;j<6;j++){
   const a=j*TAU/6,y=.085*cos(a),z=.085*sin(a);
   m.cyl([.249,y,z],X,.015,.023,6,0x0f1420,M.gun);
   m.cyl([.263,y,z],X,.011,.009,6,silver,M.metal)
 }
 m.cyl([.278,0,0],X,.027,.008,12,silver,M.metal);
 m.box([.283,0,0],.004,.009,.037,black,M.carbon)
}
function cockpitGlass(m,canopy,width,zShift,glass,s,lod){
 const paint=M.paint,cf=M.carbon;
 const count=lod?12:m.driving?20:34,subdiv=lod?1:m.driving?3:5;
 const row=(z,q,h,expand=0,sink=0)=>Array.from({length:count+1},(_,i)=>{
   const t=(i/count-.5)*PI,curve=glass===2?max(0,1-pow(abs(sin(t)),3))**.48:cos(t);
   return [(width*q+expand)*sin(t),.724+(h-.724-sink)*curve,z+zShift]
 });
 const ni=(canopy.length-1)*subdiv,pts=[];
 for(let j=0;j<=ni;j++){
   const i=min(floor(j/subdiv),canopy.length-2),a=canopy[max(0,i-1)],b=canopy[i],c=canopy[i+1],d=canopy[min(canopy.length-1,i+2)];
   pts.push(a.map((v,k)=>splineValue(v,b[k],c[k],d[k],j/subdiv-i)))
 }
 const rows=pts.map(a=>row(...a));
 m.loft(pts.map(a=>row(...a,.058,.057)),s,paint,0,false,true,.96);
 m.loft(pts.map(a=>row(...a,.024,.026)),black,cf,0,false,true,.92);
 m.loft(rows,[0x042349,0x101f3d,0x4a1021,0x064256][glass],glass===2?M.visor:M.glass,0,false,true,.98);
 if(!lod){
  for(let k of [4,count-4]){
   for(let j=3;j<ni-3;j++)m.rod(rows[j][k],rows[j+1][k],.008,0x1a2132,cf,6);
  }
 }
 return rows.filter((_,j)=>j%subdiv===0)
}

// The outlet is sized from the final cross-section of each wheel pod. The
// gasket, bevel, louvres and retaining pins sit above the stop lamp.
function coolingOutlet(m,car,d,row,z){
 const [,x,w,bottom,shoulder,top]=row,arcSeries=car.family===2;
 const y0=max(bottom+.037,car.family===3?.567:.512);
 const y1=min(shoulder+.03,top-.058),half=w*.724;
 const h=min(.26,y1-y0);
 if(h<.045||half<.063)return;
 const y=y1-h*.5,offset=(arcSeries?-.097:.089)*half;
 const pt=(a,b,v)=>[x+d*(a*half+b*offset),y+.5*h*b,z+v];
 const outline=(f,v)=>[[-.99,.57],[-.68,1],[.69,1],[1,.39],[.91,-.82],[.62,-1],[-.81,-1],[-1,-.49]].map(([a,b])=>pt(a*f,b*f,v));
 m.loft([outline(1,.001),outline(.946,.015),outline(.808,.017),outline(.74,.006)],(j,k)=>k===1?car.side:k===2?0x465266:0x151a28,M.gun,0,true,false,.34);
 m.face(outline(.75,.0055),0x101827,M.carbon);
 const n=h>.198?4:h>.135?3:h>.086?2:1;
 for(let i=0;i<n;i++){
   const b=1.27*((i+.5)/n-.5),v=.59+.08*(1-abs(b));
   const t=.59/n;
   m.quad(pt(-v,b-t*.45,.01),pt(v,b-t*.45,.01),pt(v,b+t*.45,.02),pt(-v,b+t*.45,.02),0x485166,M.gun);
   m.quad(pt(-v,b+t*.45,.02),pt(v,b+t*.45,.02),pt(v,b+t*.76,.015),pt(-v,b+t*.76,.015),i===n-1?car.line:0x8194aa,M.metal)
 }
 if(!m.driving&&w>.167&&h>.105)for(const side of [-1,1]){
   const p=pt(side*1.097,-.39,.002);
   m.cyl(p,Z,.012,.008,9,black,M.gun);
   m.cyl(mad(p,Z,.005),Z,.007,.004,6,silver,M.metal)
 }
}

// Bent LED light pipes with a real lens hood, recessed red glass and a
// second return along the outside edge. Local x always points outwards.
function stopLamp(m,car,d,x,y,z,width,h,lod){
 const arcSeries=car.family===2,dart=arcSeries||car.family===3&&car.gen%2;
 const p=(a,b,v)=>[d*(x+a*width*.5),y+(b+a*(dart?.27:.06))*h*.5,z+v];
 const poly=(w,h,v)=>[[-1,.35],[-.84,1],[.94,1],[1,.53],[.92,-.64],[.79,-1],[-.87,-1],[-1,-.54]].map(([a,b])=>p(a*w,b*h,v));
 if(lod){
   m.box(p(0,0,-.029),width,h,.056,black,M.carbon);
   m.quad(p(-.86,-.52,0),p(.86,-.52,0),p(.86,.49,0),p(-.86,.49,0),0xf31321,M.lens,1);
   return
 }
 const shell=poly(.91,.86,.004);
 m.loft([poly(.87,.81,-.097),poly(1,1,-.054),poly(.99,.96,-.014),shell,poly(.861,.72,.007)],(j,k)=>k===3?0x3b4755:k===4?0x141e28:carbon,M.gun,0,true,false,.38);
 m.face(poly(.869,.735,.006),0x680e20,M.lens,0);
 const stripe=(a,b,c,e,depth,col,k=1,slant=0)=>{
   m.quad(p(a,b,depth),p(c,b,depth),p(c+slant,e,depth),p(a+slant,e,depth),col,M.lens,k)
 };
 const ink=0xff1327;
 if(dart){
   stripe(-.73,.17,.697,.5,.011,ink,1,.056);
   stripe(-.78,-.45,.63,-.22,.012,ink,1,.035);
   for(let i=0;i<3;i++){
     const a=.207*i+.126;
     stripe(a,-.398,a+.115,.321,.014,0xff2e29,1,.134)
   }
   stripe(.599,-.44,.723,.407,.017,ink,1,.093)
 }else{
   for(let i=0;i<3;i++){
     const a=i*.498-.749;
     stripe(a,-.415,a+.404,.446,.013,ink,1,.063);
     if(!m.driving)stripe(a+.047,.23,a+.437,.346,.015,0xff745a,2)
   }
   stripe(-.713,-.605,.661,-.486,.011,0xff3429,1)
 }
 stripe(-.67,.557,.751,.681,.013,0xf69383,2);
 if(!m.driving){
   for(const e of [-1,1]){
     m.cyl(p(.889*e,-.19,.004),Z,.009,.007,8,0x82909c,M.metal);
     m.cyl(p(.89*e,-.19,.009),Z,.004,.004,6,black,M.gun)
   }
 }
}

// The rotor lives behind the anodized rim, sharing the shell's draw call.
function driveBell(m,d,x,y,z,r,ink,lod){
 const p=[x,y,z],point=(u,v,w=0)=>[x+d*u*r,y+v*r,z+w*r],n=lod?10:36;
 m.lathe(p,Z,[[-.395*r,r],[-.181*r,r],[-.036*r,.92*r,silver,M.metal],[0,.82*r],[0,.76*r,0x151c30,M.gun],[-.049*r,.69*r],[-.174*r,.65*r,0x0a1321,M.gun]],n,0x484e60,M.metal);
 m.ring(mad(p,Z,-.012*r),Z,.631*r,r*.073,0,n,ink,M.lens,3);
 m.quad(point(-.61,-.61,-.149),point(.61,-.61,-.149),point(.61,.61,-.149),point(-.61,.61,-.149),ink,M.rotor,0);
 m.cyl(point(0,0,-.109),Z,r*.218,.197*r,lod?7:16,0x263244,M.gun);
 if(lod)return;
 m.cyl(point(0,0,.003),Z,r*.163,.051*r,6,silver,M.metal);
 m.cyl(point(0,0,.032),Z,r*.082,.012*r,6,black,M.gun);
 for(let j=0;j<12;j++){
   const t=TAU*j/12,s=sin(t),c=cos(t);
   const q=(u,v)=>point(s*u,c*u,v);
   m.beam(q(.764,.004),q(.91,-.027),.009,.008,0x172030,M.gun);
   if(j%3===0)m.cyl(q(.842,.009),Z,r*.041,.005,6,0xc5d3df,M.metal)
 }
}
