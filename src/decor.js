// Course atlas. Drawn once on a local 2D canvas, then sampled in 3D.
// Every pattern is procedural, so the single-file version works without a network.
function drawDecor(){
 const tex=document.createElement('canvas');tex.width=2048;tex.height=2560;
 const c=tex.getContext('2d'),r=rng(54491);
 function tile(n,fn){
   c.save();c.translate(512*(n%4),512*floor(n/4));c.beginPath();c.rect(0,0,512,512);c.clip();fn();c.restore()
 }
 function fill(x,y,w,h,ink){c.fillStyle=ink;c.fillRect(x,y,w,h)}
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
 function path(d,ink,line,w){
   const a=new Path2D(d);
   if(ink){c.fillStyle=ink;c.fill(a)}
   if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
 }
 function word(s,x,y,w,h,col,slant=.21,stroke=null){
   c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle';c.font='1000 120px "Arial Black",Arial,"PingFang SC",sans-serif';
   const met=c.measureText(s),size=h/(met.actualBoundingBoxAscent+met.actualBoundingBoxDescent||92);
   c.transform(w/met.width,0,-slant*size,size,0,0);
   const dy=(met.actualBoundingBoxAscent-met.actualBoundingBoxDescent)*.5;
   if(stroke){c.lineJoin='round';c.lineWidth=14;c.strokeStyle=stroke;c.strokeText(s,0,dy)}
   c.fillStyle=col;c.fillText(s,0,dy);c.restore()
 }
 function grad(x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v);colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));return g
 }
 const flower=new Path2D();
 for(let j=0;j<5;j++){
   const a=j*TAU/5;
   flower.moveTo(0,0);
   const p=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
   flower.bezierCurveTo(...p(.48,-.613),...p(.904,-.39),...p(1,-.158));
   flower.lineTo(...p(.881,0));flower.lineTo(...p(1,.178));
   flower.bezierCurveTo(...p(.841,.408),...p(.457,.58),0,0)
 }
 function blossom(x,y,size,col,heart){
   c.save();c.translate(x,y);c.rotate(r(0,TAU));c.scale(size,size*r(.63,1.03));c.fillStyle=col;c.fill(flower);
   if(heart){dot(0,0,.282,'#ed6c9d');dot(-.052,.061,.122,'#ffdf9c')}
   c.restore()
 }
 // Four hand-coloured branch textures. Coverage becomes more open at the
 // edges to break up the contour and show the sunset between the petals.
 const blooms=['#8e3a60','#bf456f','#e7648e','#fa83a5','#ff9dbb','#ffbbcc','#ffcbd9','#ffdee4','#fff0e9','#fff8f6'];
 for(let k=0;k<4;k++)tile(k,()=>{
   const dark=k===1?.63:k===2?.4:0;
   const pts=[];
   for(let j=0;j<41;j++){
     const a=j*2.4,h=sqrt(r()),x=256+h*cos(a)*178,y=255+sin(a)*h*(k===3?115:154);
     const size=(1.37-.74*h)*r(41,84);
     pts.push({x,y,size});
     if(j%2===1){
       const start=249+r(-42,42);
       path('M'+start+' 436Q'+x+' '+(y+86)+' '+x+' '+y,null,'#65354a',r(1.3,6))
     }
   }
   for(let {x,y,size:s} of pts)dot(x,y,s*.87,blooms[1+floor(r(0,3))]);
   for(let {x,y,size:s} of pts){
     for(let j=0;j<48;j++){
       const a=j*2.399963,d=s*sqrt(r()),u=x+cos(a)*d,v=y+sin(a)*d;
       const id=floor(clamp(6.1-(y-224)*.011-2.2*dark-sin(a)*1.19+r(-2.44,1.81),0,9));
       const radius=r(6.3,17)*(s*.006+.63);
       if(j%3)blossom(u,v,radius,blooms[id],j%7===0);
       else dot(u,v,radius*.72,blooms[id])
     }
   }
   for(let j=0;j<316;j++){
     const a=TAU*r(),d=r(90,228);
     blossom(255+d*cos(a),236+d*sin(a)*(k===3?.683:.845),r(3.3,10.4),blooms[floor(r(3,10))],true)
   }
 });
 const dark='#08132d',cyan='#00edff',magenta='#ff2169',Y='#ffce17',W='#fafdff';
 // Oversize industrial advertisements are laid out as 2:1 prints.
 for(let i=0;i<6;i++)tile(4+i,()=>{
   const ab=[['#151046','#0e70d5',cyan],['#391734','#bf2d55','#ffc07e'],['#011d52','#0072b6','#57ebec'],['#2b1e2e','#b8171b','#ffbe18'],['#150c40','#6148c7','#f38af5'],['#06132f','#06245b',Y]][i];
   fill(0,0,512,512,grad(0,0,398,458,...ab));
   c.globalAlpha=.34;
   for(let j=0;j<22;j++){
     const y=r(0,490);
     fill(0,y,r(24,501),r(2,7),W);
   }
   c.globalAlpha=1;
   path('M-10 392L530 295V512H-10Z',dark);
   for(let j=0;j<7;j++)fill(267+31*j,406,23,45,j%2?ab[2]:ab[1]);
   if(i===0||i===5){
     path('M-34 0H132L16 328H-34ZM128 0H184L94 174H71Z',ab[2]);
     path('M22 180L72 271 212 21H276L98 338H52L-12 209Z',Y);
     if(i===5){
       path('M248 0H445L319 136H193Z',magenta);
       word('PIT',283,226,163,126,W,.214,dark);word('LANE',423,237,137,93,Y,.214,dark)
     }else{
       word('VOLT',326,159,277,166,W,.32,dark);word('4WD',332,293,172,79,Y)
     }
   }else if(i===1){
     dot(91,166,101,'#ff984c');
     for(let j=0;j<7;j++){c.save();c.translate(49+r(-55,94),100+r(-48,211));c.scale(1,1.7);blossom(0,0,r(19,57),j%2?'#ffcecc':W,true);c.restore()}
     word('花吹雪',321,194,287,191,W,.19,'#8b103b')
   }else if(i===2){
     for(let j=0;j<4;j++)path('M-16 '+(155+49*j)+'Q54 74 132 '+(153+49*j)+'L151 '+(238+47*j)+'Q42 151 -16 '+(210+47*j)+'Z',j%2?cyan:W);
     word('ABYSS',321,188,302,134,W,.237,dark);
     word('A Q U A   L I N E',318,307,251,37,cyan);
   }else if(i===3){
     for(let j=0;j<7;j++)path('M'+(j*81)+' 0h39l-49 93h-44Z',Y);
     word('烈 焰',151,227,205,147,W,.17,dark);word('POWER',368,207,212,103,Y,.26,dark)
   }else{
     c.save();c.scale(1,1.63);dot(99,126,72,'#fd75ae');
     path('M-19 198Q71 116 203 76Q91 152 -19 198Z',W);c.restore();
     word('ORBIT',331,167,269,138,W,.213,dark);
     word('R A C I N G',319,288,201,42,'#ffd5fb')
   }
   word(['NEON  EXPRESS','SAKURA  RUSH','BLUE  CURRENT','MOTOR  WORKS','LUNAR  CIRCUIT','VOLT  RACING'][i],134,435,214,51,W);
   fill(0,486,512,7,ab[2]);fill(0,499,512,4,W)
 });
 tile(10,()=>{
   fill(0,0,512,512,grad(0,0,0,512,'#892337','#e53d28','#feaa39','#f33729','#a11139'));
   for(let y=0;y<=512;y+=17)fill(0,y,512,3,'#c01a2c99');
   for(let x of [98,384]){dot(x,256,115,'#fee1b4');word('祭',x,255,142,146,'#362235',.065)}
 });
 tile(11,()=>{
   fill(0,0,512,512,grad(0,0,512,490,'#050d36','#182858','#42619f'));
   for(let i=0;i<2;i++){
     c.save();c.translate(256+i*102,70);c.transform(1,0,0,1,0,0);
     path('M-175 16H-82L37 178 -98 353H-184L-53 179Z',i?W:cyan);c.restore()
   }
   for(let j=0;j<5;j++)fill(30,441+j*8,445,3,magenta)
 });
 tile(12,()=>{
   fill(0,0,512,512,'#e8283a');path('M0 0H336L65 512H0Z','#fff6ea');
   word('風',252,201,268,274,'#191738',.12,W);
   word('V O L T',227,412,223,49,'#15112a',.21,W)
 });
 tile(13,()=>{
   fill(0,0,512,512,'#2e1326');
   for(let j=-3;j<7;j++)path('M'+(113*j)+' 0h57l-249 512h-62Z',Y)
 });
 tile(14,()=>{
   fill(0,0,512,512,'#222a40');
   for(let i=0;i<16;i++)for(let j=0;j<16;j++)dot(16+32*i,16+j*32,12,'#090b1f');
   fill(26,34,454,441,'#10132a');word('04',246,190,341,213,W);
   word('UNIT',261,395,277,66,Y);
 });
 tile(15,()=>{
   // Small pen-illustrated spectators with team jerseys and pennants.
   const pick=a=>a[floor(r(0,a.length))],teams=['#267ffe','#ed4240','#474259','#46abb1','#fdd74a','#257ad9','#428bff','#ff4741','#ffbd2c','#942b72','#fdf5dd'];
   const limb=(x,y,u,v,width,ink)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=ink;c.lineCap='round';c.stroke()};
   fill(0,0,512,512,'#0c1127');
   for(let y=0;y<6;y++){
     const cell=512/6,y0=512-(y+1)*cell;
     fill(0,y0+cell*.2,512,cell*.79,y%2?'#1a2447':'#162242');
     fill(0,y0+cell*.27,512,3,'#2a3458');
     for(let i=0;i<12;i++){
       c.save();c.translate((i+.5)*512/12,y0+cell-4);
       fill(-17,-48,34,37,'#253765');fill(-14,-46,27,33,'#1c2d54');
       if(r()>.116){
         c.save();c.scale(r(.91,1.091),r(.79,1.02));
         const skin=pick(['#fac59c','#f1b380','#be8263','#fcb191','#bc8360']);
         const hair=pick(['#1e192b','#101830','#0f1928','#6f373b','#784542','#3a2a46','#b06839']),shirt=pick(teams);
         for(let d of [-1,1]){
           const x=d*r(9,19),h=r(-63,-21);
           limb(12*d,-27,x,h,6,skin);dot(x,h,3.9,skin);
           limb(11*d,-29,x,(h-26)*.5,10,shirt);
           if(h< -47&&r()>.56){
             const neon=pick([Y,'#fd5f92',cyan,W]);limb(x,h-2,x+d*4,h-17,4,neon);limb(x,h-3,x+d*4,h-16,1.4,W)
           }
         }
         dot(0,-32,12,shirt);fill(-13,-32,26,29,shirt);
         fill(-3,-27,7,12,'#ffffff88');if(r()>.45)fill(-13,-28,26,4,'#ffffff77');
         dot(0,-41,5,skin);
         const x=r(-2,2);c.translate(x,-51);
         dot(0,-4,12.5,hair);
         if(r()>.72)dot(11,-2,6.2,hair);
         dot(0,1,10.6,skin);dot(10,0,2,skin);dot(-10,0,2,skin);
         if(r()>.48)path('M-11 2Q-17 -20 0 -15Q17 -19 11 0L8 -4L4 -3L-2 -6L-7 -3L-9 -7Z',hair);
         else{const hat=pick(teams);path('M-12 -4Q-11 -18 1 -17Q13 -16 13 -5Z',hat);limb(-15,-4,9,-4,3,hat)}
         dot(-4.1,1,1.24,dark);dot(4.1,1,1.24,dark);limb(-2,6,2,6,1.4,W);
         c.restore()
       }
       c.restore()
     }
     fill(0,y0+cell-6,512,6,'#101326');fill(0,y0+cell-6,512,1,'#3e5888')
   }
 });
 // Two race banners and two phosphor guide boards for the fork islands.
 tile(16,()=>{
   fill(0,0,512,512,grad(0,0,540,231,'#101532','#1d318e','#14152c'));
   for(let j=0;j<11;j++)path('M'+(j*72-178)+' 0h21l-65 102h-19Z',j%2?Y:'#375fc5');
   path('M183 73L28 250H103L4 458 213 196H151L235 73Z',Y);
   path('M171 127L75 231H125L60 359 187 209H129L191 127Z',W);
   word('雷  龍',326,199,313,197,W,.139,dark);
   word('THUNDER',332,356,313,79,Y,.29,dark);
   fill(0,457,512,13,cyan);fill(0,478,512,7,'#2d6dfd')
 });
 tile(17,()=>{
   fill(0,0,512,512,grad(0,0,87,489,'#114775','#037392','#35decd'));
   dot(391,119,98,'#ffae4a');dot(391,119,76,'#ff7548');
   for(let j=0;j<5;j++)path('M0 0V'+(200+j*48)+'Q60 '+(271+j*48)+' 122 '+(205+j*48)+'L154 508H0Z',j%2?cyan:'#035575');
   word('TIDAL',256,216,392,142,W,.3,'#06305a');
   word('C A S C A D E',272,342,336,63,'#ffea90',.31,dark);
   for(let j=0;j<3;j++)path('M-22 '+(463+j*28)+'Q91 '+(487+j*24)+' 211 '+(439+j*24)+'T522 '+(455+j*24),null,W,9)
 });
 for(let side of [0,1])tile(18+side,()=>{
   fill(0,0,512,512,dark);
   if(side){c.translate(512,0);c.scale(-1,1)}
   for(let j=0;j<3;j++){
     const x0=2+j*131;
     path('M'+x0+' 44h83l128 206-128 211h-83l111-211Z',j===1?W:cyan)
   }
 });
 return tex
}
function buildLandmarks(world){
 if(world.pal.id>=7)return longLandmarks(world);
 buildLocalDetails(world);
 if(world.pal.id===5)thunderCoils(world);
 if(world.pal.id===6)tidalCascade(world);
 if(world.pal.id===2)aquarium(world);
 if(world.pal.id===3)steelMill(world);
 if(world.pal.id===4)orbitalTrack(world);
 if(world.pal.id===0){
   portLanes(world);
   monorail(world,623,1298,-1,62,431);
   monorail(world,2682,3246,1,-46,408);
   monorail(world,2042,2490,1,56,189);
   for(let i of [211,868,1680,2311,2781,3367])flyPast(world,i,28+i%13,1.34,i)
 }
}

// A spray is a 3D cluster of crossed, tilted petal layers. Each layer has
// its own bloom height, tint, translucent edge and wind phase.
function blossomSpray(m,p,r,s,rng,far=false){
 const w=s*rng(.89,1.29),spin=rng(0,PI);
 for(let j=0;j<(far?2:4);j++){
   const f=tilted(frame(mad(p,Y,j*.098*s)),j===2?1.27:rng(-.59,.39),spin+j*1.37,rng(-.33,.33));
   const color=j===0?0xf796bb:j===1?0xffc4d9:j===2?0xffe1ec:0xffdae5;
   m.panel(f.p,w*3.25,s*(j===2?2.3:2.17),f,color,M.petals,(j+r)%4)
 }
}
function bloomCanopy(m,p,r,s,far=false){
 const Y0=mad(p,Y,-s*.79),h=s*r(4.6,6.3),tilt=r(0,TAU);
 const v=(x,y,z)=>add(p,[x*s,y*s,z*s]);
 const bark=0x4a2a39,tree=0x652f48;
 const base=v(cos(tilt)*.52,1.53,sin(tilt)*.54),mid=add(p,[-s*.24,.68*h,s*.69]),top=add(p,[s*.59,h,s*.51]);
 m.rod(Y0,base,.661*s,bark,0,7,.398*s);
 m.rod(base,mid,.409*s,bark,0,7,.281*s);
 m.rod(mid,top,.295*s,tree,0,7,.149*s);
 const count=far?6:9;
 for(let i=0;i<count;i++){
   const a=TAU*i/count+tilt,len=r(2.06,4.1)*s;
   const off=(q,d,y,t=0)=>add(q,[cos(a+t)*d*len,s*y,sin(a+t)*d*len]);
   const origin=i%3===0?mid:lerp(mid,top,r(.19,.86)),joint=off(origin,.535,r(.18,1.1),-.217);
   const outer=off(joint,.519,r(.53,1.951),.293);
   m.rod(origin,joint,.228*s,bark,0,5,.13*s);
   m.rod(joint,outer,.139*s,tree,0,5,.047*s);
   blossomSpray(m,outer,i,s*r(1.57,2.35),r,far);
   if(!far){
     for(let d of [-1,1]){
       const b=off(joint,.43,r(.74,1.68),d*.921);
       m.rod(joint,b,.083*s,bark,0,4,.017*s);
       blossomSpray(m,b,i+1,s*r(1.047,1.473),r,true)
     }
     if(i%2)m.rod(v(0,.72,0),v(1.546*cos(a),-.11,1.55*sin(a)),.15*s,tree,0,5,.087*s)
   }
 }
 blossomSpray(m,mad(top,Y,2.5*s),3,3.455*s,r,far);
 blossomSpray(m,mad(top,Y,1.45*s),0,3.61*s,r,far)
}
function waterCurtain(m,point,bottom,width,seed,hot,angle=0){
 const f=tilted(frame(point),0,angle),h=max(8,point[1]-bottom);
 for(let d=0;d<4;d++){
   const q=d*PI/2,dir=tilted(f,0,q);
   const at=(x,y)=>pos(dir,x*.5*width*(1+.41*y),-y*h,width*(.5+.211*y)+.3*sin(y*7+seed));
   for(let j=0;j<4;j++){
     const a=j/4,b=a+.25;
     m.quad(at(-1,b),at(1,b),at(1,a),at(-1,a),hot?0xff7123:0x69edff,M.waterfall,seed,[[0,-b*h*.124],[1,-b*h*.124],[1,-a*h*.124],[0,-a*h*.124]])
   }
 }
 m.block(f,0,0,0,width,.29,width,hot?0xff8a1f:0xbfefff,M.lamp,1)
}
function videoDisplay(m,f,w,h,id,edge=0x41ebff,post=true){
 const B=(...p)=>m.block(f,...p);
 B(0,0,0,w+.39,h+.48,.71,0x0a1529);
 B(0,0,.37,w+.17,h+.243,.12,0x35445b);
 m.panel(pos(f,0,0,.453),w,h,f,0xffffff,M.billboard,id);
 if(post)for(let d of [-1,1]){
   B(w*.397*d,-h*.933,-.223,.353,h*2.7,.431,0x172547);
   B(0,d*(h*.5+.131),.449,w+.422,.108,.104,edge,M.lamp,2);
   B(w*.5*d,0,.38,.078,h-.012,.077,edge,M.lamp,2)
 }
}
function buildLocalDetails(world){
 const {route:r,pal,rand}=world,theme=pal.id;
 const rng2=rng(4125+pal.id);
 for(let off=0;off<r.length;off+=120){
   const m=new Mesh(),fx=new Mesh(),lit=new Mesh();
   for(let i=off;i<min(r.length,off+120);i+=12){
     if(r.junction(i,22)||r.gap(i)||r.jumpAt(i,14)||r.nearLoop(i,13)||r.at(i).u[1]<.52)continue;
     const f=r.surface(i),j=i/12,tunnel=between(i/r.length,pal.tunnels),arched=between(i/r.length,pal.arches);
     if(!tunnel&&i>53&&!arched&&j%11===5&&!(theme===5&&i<1355)){
       const d=j%2?1:-1,p=pos(f,d*15.5,6.04);
       if(world.clear(p,0,6,7)){
         const sign=tilted(frame(p,f.r,f.u,f.b),0,-d*.68);
         videoDisplay(m,sign,9.891,4.36,theme===5?16:theme===6?17:j%3?4+theme:9,d===1?pal.primary:pal.secondary);
         world.light(pos(sign,0,2,.56),3.8,d===1?pal.primary:pal.secondary,.39)
       }
     }
     for(const d of [-1,1]){
       const a=(x,y,z=0)=>pos(f,x*d,y,z);
       if(theme===1&&!tunnel){
         if(j%2===1&&world.clear(a(17.6,1.01),.56,10,7)){
           // Lanterns and cherry branches form a lower layer close to the rails.
           const foot=a(17.6,.09);
           m.cyl(mad(foot,Y,-11),Y,3.172,21.79,9,0x642946,M.rockface,0,4.35,false);
           m.block(f,14.03*d,-.63,0,8.184,1.16,4.038,0x742139);
           m.beam(a(10.54,-2),a(15.43,-.7),.597,.68,0x5d2434);
           bloomCanopy(m,foot,rng2,.833,false)
         }
         if(j%2===0){
           const x=8.21+step(.01,.023,abs(r.bend(i+7)))*1.234;
           m.block(f,d*x,.889,0,.38,4.74,.385,0xa7261b);
           m.block(f,d*x,3.17,0,.61,.43,.598,0x422536);
           m.block(f,d*x,3.373,0,1.01,.16,.89,0x301e2e);
           m.block(f,d*x,3.51,0,.32,.16,.31,0xeaaa38,M.lamp);
           m.sphere(a(x,2.58),.487,.618,.477,0xff6531,M.lantern,0,11,6,true,f);
           m.block(f,d*x,1.977,0,.616,.138,.649,0x2a2135);
           world.light(a(7.926,2.54,.33),1.817,0xff852d,.52)
         }
         if(j%7===0){
           m.rod(a(10.8,-1),a(10.8,9),.099,0x91324a,0,7);
           m.block(f,d*10.12,8.834,0,2.29,.12,.15,0xe7c277);
           m.panel(a(10.12,6.3,.18),1.778,4.888,f,0xffede8,M.billboard,12)
         }
       }
     }
   }
   world.put(m,.7,'vista');world.put(fx,.58,'rays');world.put(lit,.4,'extra')
 }
}

function portTower(m,x,z,w,d,bottom,h,pal,r){
 const f=tilted(frame([x,bottom,z]),0,r(-.7,.71)),P=(...q)=>pos(f,...q);
 const C=r()>.57?0xff3a8e:0x32dcff,k=r(0,51);
 const outline=[[-.36,.5],[.36,.5],[.5,.33],[.5,-.37],[.36,-.5],[-.336,-.5],[-.5,-.354],[-.5,.39]];
 const at=(j,y,scale=1)=>{let [a,b]=outline[j%8];return P(w*a*scale,y,d*b*scale)};
 for(let j=0;j<8;j++){
   const u=at(j,0),v=at(j+1,0),q=dist(u,v)*.4;
   m.quad(u,v,at(j+1,h),at(j,h),0x102044,M.glasshouse,k,[[0,0],[q,0],[q,h*.337],[0,h*.337]]);
   m.beam(mad(u,Y,.1),at(j,h*1.026),.577,.61,steel);
   if(!(j%2))m.beam(at(j,h*.31,1.017),at(j,h*1.026,1.017),.29,.391,C,M.lamp,k);
   for(let s of [.83,.959,1.009])m.beam(at(j,h*s,1.012),at(j+1,h*s,1.012),.46,.27,s===.83?0x234f79:C,M.lamp,k+j);
 }
 m.face(outline.map((a,j)=>at(j,h)),steel);
 m.block(f,0,h+4,0,w*.613,7.96,d*.72,0x192749);
 m.block(f,0,h+7.65,0,w*.644,.312,d*.75,0xffb741,M.lamp,k);
 const side=tilted(frame(P(0,h*.742,d*.505),f.r,Y,f.b),0,0,PI/2);
 videoDisplay(m,side,min(h*.51,w*1.72),w*.58,k%3>1?4:9,C,false);
 for(let j of [-1,1]){
   m.rod(P(w*.222*j,h+7,0),P(w*.222*j,h+16,0),.154,steel,0,5);
   m.box(P(w*.222*j,h+16,0),.75,1.01,.75,C,M.lamp,k+1)
 }
}
function roadFree(world,p,r,y=6,down=y){
 const route=world.route,band=(9.66+r)**2;
 for(const frame of route.corridor){
   const q=frame.p,dx=p[0]-q[0],dz=p[2]-q[2];
   if(dx*dx+dz*dz<band&&p[1]+y>q[1]-3.24&&p[1]-down<q[1]+12.6)return false
 }
 return true
}
function standSection(m,f,f2,d,col,second,seed){
 const p=(a,x,y)=>pos(a,x*d,y),side=second?4.673:0,level=second?5.8:0;
 const at=(x,y)=>[x+side,y+level];
 const strip=(x,y,h,k,c,mat=0,uv=rectUV,n=0)=>{
   const a=at(x,y),b=at(h,k);
   m.quad(p(f,...a),p(f2,...a),p(f2,...b),p(f,...b),c,mat,n,uv)
 };
 strip(10.11,-.81,10.11,1.49,0x131b31);
 strip(10.06,1.35,10.06,1.505,col,M.lamp);
 strip(10.25,1.509,15.351,6.161,second?0x342d59:0x272451,M.stands,[[0,0],[14,0],[14,5],[0,5]],seed);
 strip(15.353,6.161,15.373,-.94,0x282a43);
 strip(10,-.81,15.39,-.94,0x161e33);
 const B=(x,y,w,h,l,c,mat=0)=>m.block(f,(side+x)*d,y+level,0,w,h,l,c,mat);
 B(10.09,1.44,.371,1.831,.241,alum);
 B(15.535,2.913,.422,7.82,.338,steel);
 strip(10.06,2.224,10.06,2.31,alum);
 if(second){
   strip(15.566,7.443,7.034,9.195,0x232741);
   strip(7.035,9.187,7.035,9.591,col,M.lamp);
   strip(7.034,9.58,15.566,8.02,0x364163);
   strip(8.193,8.729,8.593,8.616,pearl,M.lamp);
   m.beam(p(f,15.577+side,7.364+level),p(f,7.138+side,9.125+level),.451,.445,steel);
   B(15.45,7.147,.342,3.412,.298,steel)
 }
}
function stadium(world,from,to,offset=0){
 const r=world.route,pal=world.pal;
 for(let side of [-1,1]){
   for(let start=from;start<to;start+=48){
     const m=new Mesh();
     for(let t=start;t<min(start+48,to);t+=8){
       const f=r.surface(t),g=r.surface(t+8);
       const col=(side===1?pal.secondary:pal.primary);
       standSection(m,f,g,side,col,false,t+26);standSection(m,f,g,side,col,true,123-t);
       const p=(x,y,z)=>pos(f,side*x,y,z);
       if(t%16===offset){
         m.rod(p(12.09,10,0),p(12.09,17.292,0),.087,steel,0,6);
         const a=tilted(frame(p(12.062,16.117,0),f.r,f.u,f.b),0,-side*1.211);
         m.panel(a.p,3.861,2.18,a,pearl,M.billboard,pal.id+4);
         m.block(f,side*9.921,8.14,0,.698,1.38,.454,col,M.lamp,2);
         world.light(p(10.32,14.56,1),6.15,col,.41)
       }
       if(t%32===0){
         const s=tilted(frame(p(9.92,2.568,0),f.r,f.u,f.b),0,-side*1.21);
         videoDisplay(m,s,5.668,1.642,pal.id+4,col,false)
       }
     }
     world.put(m,.75)
   }
 }
}
function beamOfLight(m,p,q,width,endWidth,col,power=.5){
 const axis=unit(sub(q,p)),a=unit(cross(axis,abs(axis[1])>.9?X:Y)),b=cross(axis,a);
 for(let r of [a,b])m.quad(mad(p,r,-width),mad(p,r,width),mad(q,r,endWidth),mad(q,r,-endWidth),col,M.shafts,power)
}
function portLanes(world){
 const {route:r,pal}=world;
 stadium(world,-80,80);
 for(let q of [92,432,663,1370,2454,2720,3108,3398]){
   const f=r.at(q),m=new Mesh(),fx=new Mesh();
   for(const d of [-1,1]){
     const p=pos(f,d*24,-3);
     if(!roadFree(world,p,6,41,18))continue;
     const face=tilted(frame(p,f.r,f.u,f.b),0,-d*.8),x=d>0?pal.primary:pal.secondary;
     m.block(face,0,3,0,1.14,41,1.29,steel);
     m.block(face,0,16.76,0,2.34,3.8,1.76,0x222943);
     for(let k=-1;k<=1;k++)m.block(face,0,k*5.61+12,1,6.78,.268,1.672,x,M.lamp);
     for(let a=-1;a<=1;a++)for(let j=-1;j<=1;j++){
       const p=pos(face,a*1.77,24+j*1.57,0);
       m.cyl(p,face.b,.795,1.998,9,0x37334b);
       m.cyl(mad(p,face.b,1.06),face.b,.677,.162,11,0xfff9e3,M.lamp)
     }
     videoDisplay(m,face,11,4.49,9,x,false);
     world.light(pos(face,0,24,1.24),11.5,0xfffac2,.82);
     beamOfLight(fx,pos(face,0,24,2),pos(face,-d*53,51,13),2.8,17,x,.57)
   }
   world.put(m,.824);world.put(fx,.79,'rays')
 }
}

// A moving parallel monorail. Every carriage samples a different point on the bend.
// The long track fixes the silhouette seen across the jump bridges.
function shuttleBody(first,last,c){
 const m=new Mesh(),n=first||last,dir=last?-1:1;
 const rows=n?[[-5.18,.27,.89,1.403],[-4.95,.969,.54,1.557],[-4.4,1.351,.35,1.876],[-3.44,1.526,.298,2.741],[-2.035,1.556,.25,3.391],[.113,1.558,.25,3.537],[4.911,1.552,.249,3.533]]:
 [[-4.973,1.539,.271,3.426],[-4.58,1.568,.24,3.529],[4.581,1.569,.255,3.531],[4.976,1.539,.274,3.425]];
 const shape=rows.map(([s,w,b,h])=>{
    const z=s*dir;
    return [[-w*.76,b,z],[-w,b+.345,z],[-w,h*.688,z],[-w*.964,h*.853,z],[-w*.775,h-.099,z],[0,h,z],[w*.775,h-.099,z],[w*.964,h*.853,z],[w,h*.688,z],[w,b+.345,z],[w*.76,b,z]]
 });
 m.loft(shape,(i,j)=>n&&j>=3&&j<5&&i>1&&i<8?0x113159:i===9||i===1?0xcddae9:i===0||i===10?navy:pearl,M.paint,0,true,true,.72);
 const a=first?-1.982:-4.75,b=last?2.02:4.75;
 for(let d of [-1,1]){
   const S=(y,h,col,mat=0)=>m.box([d*1.578,y,(a+b)*.5],.067,h,b-a,col,mat);
   S(1.204,.537,c);S(1.526,.049,navy);S(2.292,1.139,0x071e38);
   S(.624,.079,c,M.lamp);
   const pieces=n?4:6;
   for(let k=0;k<pieces;k++){
     const u=mix(a,b,(k+.5)/pieces);
     m.box([d*1.624,2.309,u],.083,.869,1.29,k%3===2?0xffcf8f:0x8fdbef,M.lamp);
     m.box([d*1.673,2.021,u],.044,.347,1.295,0x34698b);
     m.sphere([d*1.705,2.286,u+.26],.017,.22,.218,0x223253,M.flat,0,5,4);
     if(k%2===0)m.box([d*1.65,1.764,u-.711],.037,2.215,.051,0x354454);
   }
   if(n){
     m.beam([d*1.33,.86,-4.452*dir],[d*1.436,1.341,-3.97*dir],.128,.136,first?pearl:0xf73211,M.lamp);
     m.beam([d*.22,.934,-5.221*dir],[d*1.037,.968,-4.96*dir],.093,.134,first?0x71dcff:0xf82827,M.lamp)
   }
 }
 m.box([0,3.542,1.133],1.72,.183,3.29,0x566477);
 for(let j=0;j<6;j++)m.box([0,3.668,.39+j*.31],1.413,.134,.068,0x273954);
 m.box([0,.151,0],1.749,.427,7.739,0x242f45);return m
}
function monorail(world,start,end,d,speed,phase=0){
 const {route,pal}=world,span=end-start;
 // The overhead railway belongs to the city, independent of the start direction.
 const r=route.reverse?getRoute(pal.id):route;
 const loc=(t)=>{
   const v=r.at(t);
   const y=1.298+2.2*sin(PI*(t-start)/span)+.6*cos(t*.041);
   return frame(pos(v,d*14.49,y),v.r,v.u,v.b)
 };
 const hue=d<0?pal.primary:pal.secondary;
 for(let i=start;i<end;i+=72){
   const m=new Mesh();
   for(let j=i;j<min(i+72,end);j+=4){
     const f=loc(j),g=loc(j+4);
     for(let [x,y,w,h,c,k] of [[0,-.594,2.153,1.031,steel,0],[0,-.044,2.48,.143,0x768299,0],[-d*1.09,-.424,.17,.219,hue,M.lamp],[d*1.09,-.424,.17,.22,hue,M.lamp]]){
       narrowStrip(m,f,g,x,y,w,h,c,k)
     }
     if((j-start)%24===0){
       const a=pos(f,0,-1),b=pos(r.at(j),d*6.69,-1.744);
       m.beam(a,b,.591,.607,steel);m.beam(pos(f,0,-3),b,.474,.42,0x434767);
       m.beam(a,pos(f,0,-4),.631,.572,steel)
     }
   }
   world.put(m,.81)
 }
 for(let q of [start,end]){
   const m=new Mesh(),f=loc(q);
   m.block(f,0,1.447,0,6.15,6.742,11.89,0x131e3b);
   for(const x of [-1,1]){
     m.block(f,x*2.581,2.011,5.993,.097,4.917,.176,hue,M.lamp);
     m.block(f,x*3.128,1.531,0,.132,1.213,10.643,hue,M.lamp)
   }
   for(let k=-3;k<=3;k++)m.block(f,3.231,1.699,1.462*k,.321,1.781,.246,steel);
   videoDisplay(m,frame(pos(f,0,5.677,0),f.r,f.u,f.b),5.89,2.346,4,hue,false);
   world.put(m,.81)
 }
 for(let k=0;k<6;k++){
   const head=k===0,tail=k===5;
   world.dynamic(shuttleBody(speed<0?tail:head,speed<0?head:tail,hue),null,t=>{
      const distance=mod(abs(speed)*t+phase,span+74)-k*10.116;
      if(distance<0||distance>span)return null;
      return loc(speed>0?start+distance:end-distance)
   },.74);
 }
}
function cityShip(m,c){
 m.loft([[-8,.12,.22],[-7.47,.84,.651],[-4.8,1.53,1.029],[.798,2.19,1.448],[4.121,1.974,1.08],[6.61,1.58,.81]].map(([z,w,h])=>[[-w*.69,-h,z],[-w,0,z],[-w*.55,h,z],[0,h*1.319,z],[w*.55,h,z],[w,0,z],[w*.69,-h,z]]),(i,j)=>i===1||i===4?c:i===2||i===3?j===3?0x103048:0xc3d2e8:0x293254,M.paint,0,true,true,.732);
 for(const d of [-1,1]){
   m.plate([[d*1,0,-3.46],[d*7.92,-.7,3.1],[d*9.07,-.511,5.07],[d*1.01,.01,3.49]],Y,.267,0x405071,M.gun);
   m.beam([d*2.41,-.14,-1.96],[d*8.983,-.511,5.07],.123,.214,c,M.lamp);
   m.cyl([d*3.07,-.446,3.79],Z,.634,5.28,11,alum);
   m.cyl([d*3.07,-.446,6.49],Z,.509,.237,11,c,M.lamp);
   m.plate([[d*1.1,.415,2.4],[d*2.31,3.241,5.074],[d*2.4,3.065,6.41],[d*1.13,.47,6.41]],X,.169,c);
   m.rod([d*3.07,-.446,6.49],[d*3.07,-.446,11.49],.361,c,M.lamp,7,.01)
 }
}
function flyPast(world,t0,y,scale,seed){
 const m=new Mesh(),r=world.route,anchor=r.at(t0);
 // A shuttle flies level, independent of the banking below it. Protect
 // the entire flyby, including spans on an upper deck and lift-off arcs.
 const right=unit(cross(Y,anchor.b)),f=frame(anchor.p,right,Y,cross(right,Y));
 y=max(y,28+scale*3);
 for(let s=0;s<r.length;s+=4){
    const d=sub(r.frames[s].p,f.p);
    if(abs(dot(d,f.b))>18+scale*10||abs(dot(d,f.r))>330+scale*12)continue;
    const h=d[1]+(r.airborne(s)?.h||0);
    if(h>y-25&&h<y+48)y=max(y,h+24+scale*3)
 }
 cityShip(m,seed%2?world.pal.secondary:world.pal.primary);
 const group=new Mesh();group.paste(m,frame(),scale);
 world.dynamic(group,null,t=>{
    const u=mod(seed*80+t*52,615)-310;
    const p=pos(f,u,y+8*sin(t*.69+seed),5.1*cos(t*.499+seed));
    return tilted(frame(p,f.r,f.u,f.b),.062,-PI*.5,.151*sin(t*.929))
 },.941)
}

// Water column, reef walls and schools of iridescent fish, visible through
// the glass tunnel. Large animals have a separate motion frame from the camera.
function reefFan(m,p,s,r,a,col){
 const f=tilted(frame(p),0,a);
 const tip=(x,y,z)=>pos(f,x*s,y*s,z*s);
 for(let i=0;i<5;i++){
   const u=(i-2)/2,h=r(.63,1);
   const q=tip(u*.251,h*.251,0),k=tip(u*.548,h*.688,r(-.1,.1));
   m.rod(p,q,.062*s,0xbc376a,M.flat,5,.041*s);
   m.rod(q,k,.041*s,col,M.flat,6,.027*s);
   for(let d of [-1,1]){
     const b=tip(u*.603+d*.15,h*.83,.04*d),top=mad(b,Y,h*s*.162);
     m.rod(k,b,.031*s,col,M.flat,5,.025*s);
     m.rod(b,top,.024*s,0xff94bc,M.lamp,5,.017*s);
   }
   const t=tip(u*.81,h*.31,.153);
   m.rod(q,t,.037*s,col,M.flat,5,.027*s);
   m.rod(t,mad(t,Y,s*.235),.029*s,col,M.flat,5,.019*s)
 }
}
function seagrass(m,p,r,sz){
 for(let j=0;j<6;j++){
   const a=j*TAU/6,ta=[cos(a),0,sin(a)],bt=[sin(a),0,-cos(a)],w=r(.023,.061)*sz,h=r(.52,1.17)*sz;
   const c=[0x21c9a9,0x22e5b6,0x07bbab,0x097291][j%4];
   const at=(k,d)=>mad(mad(mad(p,Y,h*k),ta,h*(k*.29+.046*sin(7*k+j))),bt,w*d*(1-k**3));
   for(let k=0;k<6;k++)m.quad(at(k/6,-1),at(k/6,1),at((k+1)/6,1),at((k+1)/6,-1),c,M.tree)
 }
}
function reefBed(m,p,r,angle){
 const s=r(4,8);
 m.sphere(mad(p,Y,-.25*s),s*1.13,s*.472,s*.9,0x24667f,M.rockface,0,9,5,false);
 m.sphere(mad(p,Y,-.682*s),s*.777,s*.622,s*.755,0x17376b,M.rockface,0,8,5,false);
 reefFan(m,mad(p,Y,.158*s),.731*s,r,angle,0xf7458d);
 for(let i=0;i<5;i++){
   const a=r(0,TAU),p2=add(p,[cos(a)*s*.51,s*.109,sin(a)*s*.51]);
   if(i%2){
     seagrass(m,p2,r,r(2.3,5.1))
   }else{
     const color=[0xffb733,0x4266ef,0xf25887,0xe67a67,0x854efb][i];
     for(let j=0;j<4;j++){
       const v=mad(p2,[cos(j*1.67),0,sin(j*1.67)],s*.139);
       const h=r(.61,2.13);
       m.rod(v,mad(v,Y,h),.244,color,0,7,.316);
       m.ring(mad(v,Y,h),Y,.297,.104,.084,8,0xffbe6f,M.lamp);
       m.cyl(mad(v,Y,h-.068),Y,.283,.043,7,navy);
     }
   }
 }
}
function shoal(m,count,r,sz){
 const scales=[0x2bd9f0,0xfb8a18,0x1ba3dc,0xffde43,0xff5993];
 const fcolor=scales[floor(r(0,scales.length))];
 for(let k=0;k<count;k++){
   const p=[r(-7,7),r(-4.1,4.1),r(-13,13)],f=tilted(frame(p),r(-.21,.19),r(-.39,.39),r(-.193,.18));
   const u=r(.46,1.07)*sz,e=r(0,TAU),at=(x,y,z)=>pos(f,x*u,y*u,z*u);
   const tail=at(0,0,.783),nose=at(0,0,-.845);
   const color=k%3?fcolor:0xc4feff;
   const north=at(0,.367,-.127),south=at(0,-.347,-.085);
   for(let d of [-1,1]){
     const v=at(.173*d,0,-.216);
     m.tri(nose,north,v,color,M.shoal,e);
     m.tri(south,v,nose,0x82e7ef,M.shoal,e);
     m.tri(north,tail,v,color,M.shoal,e);m.tri(v,tail,south,k%2?0x427ad9:0x45d6e4,M.shoal,e);
     m.tri(tail,at(0,d*.317,1.091),at(0,0,.949),k%3?0xffbc1a:0x87f9ff,M.shoal,e);
   }
   m.tri(north,at(0,.528,.144),at(0,.151,.35),fcolor,M.shoal,e)
 }
}
function whaleShark(m,scale,seed){
 const r=rng(seed),P=(x,y,z)=>[x*scale,y*scale,z*scale];
 const sections=[[-1.083,.103,.06],[-1.024,.18,.097],[-.869,.201,.126],[-.636,.231,.161],[-.279,.239,.174],[.133,.188,.139],[.512,.114,.118],[.878,.053,.059],[1.037,.038,.04]];
 const body=sections.map(([z,w,h])=>Array.from({length:22},(_,i)=>P(w*sin(i*TAU/22),h*cos(i*TAU/22)-.031*z,z)));
 m.loft(body,(j,k)=>j>6&&j<16?0x8dd7d9:k===1?0x20769a:0x174b74,M.wing,0,true,true,.867);
 for(let side of [-1,1]){
   // Small ivory spots arch along the whale's back and flank.
   for(let j=2;j<=6;j++)for(let k=0;k<9;k++){
     const top=body[j][mod(side*k,22)],next=body[j+1][mod(side*k,22)],p=lerp(top,next,r(.1,.82));
     m.sphere(p,.009*scale,.006*scale,.014*scale,0x88efe9,M.wing,0,5,3)
   }
   m.plate([P(side*.153,-.046,-.487),P(side*.57,-.17,.043),P(side*.53,-.166,.139),P(side*.179,-.076,-.1)],Y,.021*scale,0x157795,M.wing);
   m.sphere(P(side*.194,.025,-.87),.016*scale,.015*scale,.03*scale,0x041a3b,M.wing,0,7,5);
   for(let j=0;j<5;j++)m.rod(P(side*.208,.088,-.684+j*.045),P(side*.22,-.036,-.739+j*.045),.0052*scale,0x082641,M.wing,5);
   const u=side;
   m.plate([P(0,-.052,.836),P(.04,u*.451,1.24),P(.04,u*.505,1.368),P(0,-.018,1.064)],X,.028*scale,0x176d95,M.wing)
 }
 m.plate([P(0,.129,-.125),P(0,.391,.136),P(0,.421,.234),P(0,.11,.247)],X,.031*scale,0x176684,M.wing);
 m.rod(P(-.094,-.014,-1.085),P(.094,-.014,-1.085),.007*scale,0x091532,M.wing,7)
}
function aquarium(world){
 const {route:r,pal}=world,R=rng(48111);
 for(let off=0;off<r.length;off+=144){
   const reef=new Mesh(),glass=new Mesh(),fx=new Mesh();
   for(let s=off;s<min(r.length,off+144);s+=24){
     const f=r.at(s),tunnel=between(s/r.length,pal.tunnels),j=floor(s/24);
     const p=(x,y,z=0)=>pos(f,x,y,z),side=j%2?-1:1;
     if(!r.jumpAt(s,26)){
       const base=p(side*R(18.2,25),R(-7.3,-1.06));
       if(roadFree(world,base,6.94,9,11)){
         reefBed(reef,base,R,atan2(f.b[0],f.b[2])-.34*side);
         if(tunnel||j%3===0){
           for(let k=0;k<3;k++){
             const b=add(base,[R(-5,5),R(3,6),R(-4,4)]);
             for(let i=0;i<11;i++){
               const sz=R(.186,.882);
               fx.panel(add(b,[R(-.778,.915),i*1.33,R(-.786,.823)]),sz,sz,f,0xa6fcff,M.bubbles,b[1]+i)
             }
           }
         }
         reef.cyl(mad(base,Y,-12.71),Y,2.69,19.41,8,0x143461,M.rockface,0,4.43,false);
       }
     }
     if(j%3===0){
       const a=p(14*side,38,-3),b=p(-12*side,-9,-16);
       for(let k=0;k<3;k++){
         const delta=mul(f.b,k*5.237);
         beamOfLight(fx,add(a,delta),add(b,delta),R(.41,2.128),R(3.1,8.082),0x56f8ff,R(.192,.437))
       }
     }
     if(!r.jumpAt(s,37)&&(j%4===0||tunnel&&j%2===0)){
       const fish=new Mesh(),at=p(-side*(tunnel?22.385:24.819),R(9.638,16.31),0);
       shoal(fish,tunnel?43:29,R,R(.793,1.35));
       const motion=tilted(frame(at,f.r,f.u,f.b),0,side<0?-2.86:.241);
       if(roadFree(world,at,6,6,6))world.dynamic(fish,null,t=>tilted(frame(pos(motion,sin(t*.43)*1.47,.88*cos(t*.68),6.3*sin(t*.21+j)),motion.r,motion.u,motion.b),.066*cos(t),.093*sin(t*.6)),.58)
     }
     if(tunnel&&j%5===0){
       const pt=p(side*23.1,7,-7);
       if(roadFree(world,pt,6,8,15))jelly(glass,pt,R(3.23,5.8),R);
     }
   }
   world.put(reef,.66,'vista');world.put(glass,.86,'vista');world.put(fx,.54,'rays')
 }
 for(let s of [336,751,1228,1536,2121,2512,3028,3302,3900]){
   const f=r.at(s),shark=new Mesh(),size=19+s%8;
   whaleShark(shark,size,s);
   const face=tilted(frame(pos(f,0,23,0),f.r,f.u,f.b),0,s%3===1?-1.16:1.266);
   if(!roadFree(world,face.p,15,11,9))continue;
   world.dynamic(shark,null,t=>{
     const a=TAU*mod(t*.016+s*.267,1);
     const p=pos(face,8.48*cos(a),1.8*sin(2*a),-31.738*sin(a));
     return tilted(frame(p,face.r,face.u,face.b),-.068+.038*cos(a),atan2(8.48*sin(a),31.738*cos(a)),.115*sin(a))
   },.68)
 }
}

// Heavy industry: moving flywheels, molten pours, walkways and paired
// water-cooled pipes. Distance checks include the other side of the hairpins.
function gantryRails(m,f,span,side,hot=false){
 const p=(x,y,z)=>pos(f,x*side,y,z),d=side;
 for(let y of [1.07,2.27]){
   m.box(p(9.49,y,0),.084,.097,span+.14,hot?0xffa825:0x8496b4,M.flat,0,f);
   for(let j=0;j<4;j++)m.box(p(9.49,y-.549,(j/4-.416)*span),.094,1.187,.109,0x353747,M.flat,0,f)
 }
 m.block(f,d*10.717,-.153,0,3.708,.354,span+.41,0x463e4a);
 m.block(f,d*9.237,-.222,0,.115,.116,span,hot?0xff6411:0x8defff,M.lamp,1);
 m.quad(p(8.87,-.61,span*.5),p(8.87,-.611,-span*.5),p(8.87,.057,-span*.5),p(8.87,.057,span*.5),0xffae15,M.belt,0,[[0,0],[span,0],[span,1],[0,1]])
}
function flywheel(world,p,f,radius,index){
 const rotor=new Mesh(),s=radius;
 const bolt=0x59687b,indigo=0x242339,copper=0xb24c28;
 rotor.lathe(O,Z,[[-.41,0],[-.41,.187*s],[-.13,s*.332],[.22,.337*s],[1.14,s*.289,copper],[1.39,s*.206],[1.44,0]],18,bolt);
 rotor.cyl([0,0,1.74],Z,s*.155,.74,8,0x392634);
 rotor.cyl([0,0,2.142],Z,s*.096,.09,12,0xff8620,M.lamp,1);
 for(let i=0;i<17;i++){
   const t=TAU*i/17;
   const pt=(u,a,h)=>[u*s*sin(a+t),u*s*cos(a+t),h];
   rotor.quad(pt(.292,.044,.222),pt(.578,.129,1.22),pt(.932,.27,.427),pt(.9,.451,-.474),i%2?bolt:0x4f3548,M.gun);
   rotor.tri(pt(.292,.044,.222),pt(.93,.448,-.494),pt(.31,.293,-.994),i%2?0x37334b:0x8e463c,M.gun);
   rotor.rod(pt(.39,.06,.326),pt(.847,.248,.653),.048,0xff911f,M.lamp,5)
 }
 world.dynamic(rotor,p,t=>tilted(frame(p,f.r,f.u,f.b),0,0,mod(index*.15+t*(index%2?-.92:.92),TAU)),.68);
 const ring=new Mesh(),at=(z)=>mad(p,f.b,z);
 ring.cyl(at(-1.46),f.b,s*1.13,1.27,28,indigo);
 for(let u of [.44,.664,.88])ring.ring(at(-.786),f.b,s*u,s*.083,0,36,0xff6e1b,M.lamp,1);
 ring.ring(p,f.b,s*1.059,s*.22,2.823,30,0x363143);
 ring.ring(at(1.471),f.b,s*1.102,s*.046,.121,30,0xff5412,M.lamp);
 ring.ring(at(1.47),f.b,s*.969,s*.021,.122,30,0xffad12,M.lamp);
 for(let i=0;i<22;i++){
   const a=tilted(frame(p,f.r,f.u,f.b),0,0,TAU*i/22);
   ring.block(a,0,s*1.164,0,s*.134,s*.188,2.88,0x563444);
   ring.block(a,0,s*1.059,1.502,s*.086,s*.091,.222,i%2?alum:0xffbd33)
 }
 world.put(ring,.82);world.light(at(2.5),s*.71,0xff651e,.46)
}
function forgeVertical(m,fx,f,side,i,pal){
 const p=(x,y,z=0)=>pos(f,side*x,y,z),e=side;
 for(let a of [0,1]){
   const x=13.26+5.57*a;
   m.block(f,x*e,5,0,2.027,31,2.394,a?0x4f3035:0x633642);
   m.block(f,x*e,11.2,0,2.611,1.83,3.107,steel);
   m.block(f,x*e,11.1,0,2.613,.331,3.148,pal.secondary,M.lamp,i);
   for(let s of [-1,1]){
     m.beam(p(x+s*.709,-8,1.11),p(x+s*.71,20,1.11),.185,.259,0xb95520,M.gun);
     m.rod(p(x*.947,-4,s*1.188),p(x*.947,20,s*1.188),.154,0xffad20,M.lamp,7)
   }
 }
 for(let a=0;a<4;a++){
   const y=a*6.193-3.74;
   m.beam(p(13.91,y-.059),p(18.99,y+5.918),.749,.59,0x592c30);
   m.beam(p(18.99,y-.059),p(13.91,y+5.918),.699,.579,0x74403b);
   m.beam(p(13.14,y),p(18.792,y),.94,.514,steel);
 }
 m.block(f,16*e,20.214,0,10.86,.947,3.4,0x303046);
 m.block(f,16*e,20.356,1.72,10.88,.436,.216,pal.primary,M.lamp,3);
 const plate=tilted(frame(p(15.007,5,2.31),f.r,f.u,f.b),0,-.666*side);
 m.panel(plate.p,4.978,4.073,plate,0xfff0e3,M.billboard,14);
 if(i%2===0){
   for(let j=0;j<4;j++){
     const a=tilted(frame(p(12.2,2.163,.2),f.r,f.u,f.b),0,.66*j);
     const h=6.14+1.42*cos(i+j);
     fx.quad(pos(a,-2.61,-2),pos(a,2.61,-2),pos(a,.26,h),pos(a,-.26,h),pal.primary,M.plasma,i);
   }
   m.cyl(p(12.16,-.58),f.u,1.462,2.478,12,0x392e44);
   m.ring(p(12.16,.89),f.u,1.487,.276,.416,12,0xff7814,M.lamp);
 }
}
function steelMill(world){
 const {route:r,pal}=world;
 const R=rng(96411),base=pal.base;
 for(let start of [32,524,1100,1992,2636,3442,3856,4144]){
   const run=start<500?19:start<1000?14:17;
   for(let j=0;j<run;j+=5){
     const m=new Mesh(),fx=new Mesh();
     for(let k=j;k<min(j+5,run);k++){
       const s=start+k*11;
       if(s>=r.length||r.junction(s,29)||r.jumpAt(s,15)||between(s/r.length,pal.tunnels))continue;
       const f=r.surface(s),f2=r.surface(s+11);
       for(let d of [-1,1]){
         const p=(x,y,z=0)=>pos(f,x*d,y,z),i=k+floor(start/7);
         const a=p(15,4);
         if(!roadFree(world,a,3.145,11,9))continue;
         gantryRails(m,f,11,d,true);
         if((k+1)%4===0){
           forgeVertical(m,fx,f,d,i,pal);
           world.light(p(12,2.414),6.1,0xff6e24,.77)
         }
         for(let q of [0,1]){
           const h=-2.9+q*1.417;
           const a=p(10.7,h),b=pos(f2,10.7*d,h);
           m.rod(a,b,.628,q===1?0xca4d1e:0x8f5442,M.gun,9);
           m.cyl(a,unit(sub(b,a)),.834,.305,9,steel);
           m.cyl(mad(a,f.b,.208),f.b,.707,.122,9,0xff8a19,M.lamp)
         }
         if(i%8===0){
           const c=p(36,12);
           if(roadFree(world,c,19,19,35)){
             const face=tilted(f,0,-d*.721);
             flywheel(world,c,face,14.2,i);
             m.box(mad(c,Y,-15),12.312,24.768,5.65,0x493039);
             for(let q of [-1,1])m.beam(pos(face,32*d,-20,0),mad(c,f.r,q*11.4),1.634,1.234,0x663939)
           }
         }
       }
       if(k%5===2){
         m.block(f,0,13.8,0,26.1,2.113,2.939,0x53333d);
         m.quad(pos(f,-12,13.16,1.49),pos(f,12,13.16,1.49),pos(f,12,14.542,1.49),pos(f,-12,14.542,1.49),0xffb914,M.belt,0,[[0,0],[22,0],[22,1],[0,1]]);
         for(let x of [-8.79,-5.87,0,5.87,8.79]){
           m.block(f,x,12.534,.005,1.79,.628,2.639,steel);
           m.block(f,x,12.073,.005,1.641,.281,2.416,0xffb82a,M.lamp,1);
           beamOfLight(fx,pos(f,x,12.06),pos(f,x,.28),.91,2.435,0xff9630,.367)
         }
       }
     }
     world.put(m,.519,'vista');world.put(fx,.593,'rays')
   }
 }
 for(let i=0;i<148;i++){
   const s=R(73,r.length-109),f=r.at(s),side=i%2?1:-1;
   const p=pos(f,side*R(23,62),R(5,54));
   if(!world.clear(p,8,12,p[1]-base))continue;
   const m=new Mesh(),fx=new Mesh(),a=R(-.314,.314);
   waterCurtain(m,p,base,R(4,9),i,true,a);
   const h=p[1]-base;
   const back=mad(p,f.r,9.81*side);
   if(!world.clear(back,10,14,back[1]-base))continue;
   m.box(mad(back,Y,-h*.468),12.17,h*1.076,14.28,0x5c343d,M.rockface);
   m.box(mad(p,Y,.291),10.77,1.44,10.91,0x371e2c);
   m.box(mad(p,Y,1.009),10.51,.377,10.761,0xff511a,M.lamp,i);
   for(let d of [-1,1]){
      const q=add(p,[d*3.507,.984,-1.847*d]);
      m.cyl(q,Y,2.528,5.215,11,steel);
      m.cyl(mad(q,Y,2.501),Y,2.861,.616,11,0xe34721);
      for(const yaw of [0,1.31,2.09]){
        const f=tilted(frame(q),0,yaw);
        fx.quad(pos(f,-6.09,2.5),pos(f,6.09,2.5),pos(f,2.451,16.4),pos(f,-2.451,16.4),0xff891a,M.plasma,i);
      }
   }
   world.put(m,.771,'vista');world.put(fx,.751,'rays')
 }
}

// Orbital transfer docks and solar farms.
function solarPanel(m,f,w,h){
 const p=(x,y,z=0)=>pos(f,x*w,y*h,z);
 m.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),0x162a64,M.foil,1,[[0,0],[11,0],[11,5],[0,5]]);
 for(let y of [-.502,.502])m.beam(p(-.501,y),p(.501,y),.104,.14,alum);
 for(let x of [-.507,0,.507])m.beam(p(x,-.499),p(x,.499),.099,.13,0x5c7697);
}
function satellite(m,s){
 const core=0xb3c0ce;
 const at=q=>mul(q,s);
 m.lathe(O,Z,[[-1.6*s,0],[-1.6*s,.694*s],[-.83*s,.84*s,alum],[-.58*s,.85*s,0x194c95],[.43*s,.85*s,core],[.72*s,.907*s,0x252a56],[1.2*s,.773*s,core],[1.342*s,.42*s],[1.342*s,0]],10,core,M.gun);
 m.cyl(at([0,0,1.5]),Z,.22*s,.47*s,12,0x152243);
 m.lathe(at([0,0,1.661]),Z,[[0,0],[.21*s,.718*s],[.51*s,.992*s]],12,silver,M.gun);
 m.rod(at([0,0,1.612]),at([0,0,2.55]),.034*s,pearl,0,6);
 m.sphere(at([0,0,2.54]),s*.091,s*.091,s*.094,0xff5c62,M.lamp,1,7,4);
 for(let d of [-1,1]){
   m.rod(O,at([d*6.71,0,0]),.159*s,steel,0,8);
   for(let j of [0,1]){
     const f=tilted(frame(at([(2.998+j*3.252)*d,0,.14])),.204);
     solarPanel(m,f,s*3.09,s*2.57);
     m.box(pos(f,0,1.29*s,0),s*2.99,s*.042,s*.048,0x51bfff,M.lamp,0,f)
   }
   m.box(at([0,d*.894,-.217]),.863*s,.19*s,1.147*s,0xf19b21,M.gun)
 }
}
function wheelStation(world,p,f,radius){
 f=frame(p,f.r,f.u,f.b);
 const dock=new Mesh(),ring=new Mesh(),s=radius,bright=world.pal.primary;
 const q=(x,y,z=0)=>pos(f,x*s,y*s,z*s);
 const core=q(0,0,0);
 dock.lathe(p,f.b,[[-.649*s,0],[-.647*s,.157*s],[-.437*s,.227*s],[-.261*s,.227*s,steel],[.264*s,.225*s],[.397*s,.229*s,alum],[.467*s,.109*s],[.731*s,.074*s],[.799*s,0]],16,0x929ac2,M.gun);
 for(let z of [-.41,-.189,.187,.39])dock.ring(q(0,0,z),f.b,s*.226,s*.016,.06*s,24,bright,M.lamp,2);
 dock.cyl(q(0,0,.46),f.b,.087*s,.716*s,12,steel);
 dock.cyl(q(0,0,.831),f.b,.043*s,.042*s,12,0xff5081,M.lamp);
 for(let i=0;i<6;i++){
   const axis=tilted(frame(),0,0,TAU*i/6),a=(x,y,z)=>pos(axis,x*s,y*s,z*s);
   for(let d of [-1,1]){
     ring.beam(a(.133,d*.054,0),a(.941,d*.054,0),s*.025,s*.07,alum);
     ring.beam(a(.195,d*.052,.035),a(.94,d*.053,.036),s*.012,s*.014,d===1?bright:0xeeb7ff,M.lamp);
     for(let j=0;j<5;j++){
       const x=.193+j*.142;
       ring.beam(a(x,-.054,.026*d),a(x+.143,.054,.026*d),s*.017,s*.017,steel)
     }
   }
   ring.box(a(.982,0,0),s*.141,s*.175,s*.18,steel,M.gun,0,axis);
   ring.box(a(.996,0,.113),s*.09,s*.073,s*.073,0xffc43b,M.lamp,0,axis)
 }
 ring.ring(O,Z,s,.104*s,.114*s,72,0x879abe,M.gun);
 ring.ring(O,Z,.743*s,.016*s,.018*s,64,0xe750ff,M.lamp);
 for(let j of [1,-1]){
   ring.ring([0,0,j*.06*s],Z,s,.024*s,0,72,0x2fd7ff,M.lamp);
   ring.ring([0,0,j*.06*s],Z,.963*s,.014*s,0,72,0x372850);
   for(let k=0;k<24;k++){
     const v=tilted(frame(),0,0,TAU*k/24);
     ring.box(pos(v,s,0,j*.074*s),.027*s,.024*s,.044*s,k%3?pearl:0xff3a82,M.lamp,k,v)
   }
 }
 world.put(dock,.891,'vista');
 world.dynamic(ring,core,t=>tilted(frame(core,f.r,f.u,f.b),0,0,t*.159),.97)
}
function ionRing(m,f,r,speed,c){
 const point=(j,y,x,z)=>pos(f,(r+x)*cos(j),(r+x)*sin(j)+y,z);
 for(let i=0;i<48;i++){
   const a=i*TAU/48,b=(i+1)*TAU/48;
   const uv=[[i/12,0],[(i+1)/12,0],[(i+1)/12,1],[i/12,1]];
   m.quad(point(a,1,-.292,.49),point(b,1,-.292,.49),point(b,1,.292,.49),point(a,1,.292,.49),c,M.orbit,speed,uv);
   m.quad(point(a,1,-.217,-.56),point(b,1,-.217,-.56),point(b,1,-.217,.45),point(a,1,-.217,.45),c,M.orbit,speed,uv);
 }
}
function orbitalTrack(world){
 const {route:r,pal}=world,R=rng(3467);
 const motion=pal.secondary;
 for(let i of [108,186,791,923,1479,1744,2482,2991,3569,3940,4621,4862]){
    const f=r.at(i),side=i%2?1:-1;
    const p=pos(f,side*R(64,89),R(13,31));
    if(roadFree(world,p,52,57,57))wheelStation(world,p,tilted(f,.11,-.774*side,.06),R(31,42))
 }
 for(let i=0;i<52;i++){
   const s=R(29,r.length-3),f=r.at(s),side=i%2?1:-1;
   const pos0=pos(f,side*R(38,71),R(-4,33),-3);
   if(!roadFree(world,pos0,18,20,21))continue;
   const sat=new Mesh();
   satellite(sat,R(1.17,2.62));
   world.dynamic(sat,pos0,t=>tilted(frame(add(pos0,[sin(t*.35+i),cos(t*.5+i)*1.379,0]),f.r,f.u,f.b),.39*sin(t*.37+i),-.38*side+.741*sin(t*.231+i),.41*t+i*.601),.71)
 }
 for(let where of [122,830,980,2703,3416,4021]){
   const f=r.at(where),ring=new Mesh();
   if(r.jumpAt(where,31))continue;
   ionRing(ring,f,13.8,.529,pal.primary);ionRing(ring,f,15.1,-.48,motion);
   world.put(ring,.744)
 }
 for(let where of [123,904,1466,2832,3527,4166])flyPast(world,where,28,2.38,where);
 const [from,to]=r.loop;
 // Truss chords run along the *outside* of the full vertical loop.
 for(let off=from;off<to;off+=72){
   const m=new Mesh();
   for(let i=off;i<min(off+72,to);i+=6){
     const f=r.surface(i),g=r.surface(i+6),h=r.surface(i+12);
     for(let d of [-1,1]){
       const a=(f,x,y)=>pos(f,x*d,y);
       const k=(i-from)/6;
       m.beam(a(f,8.657,-1.18),a(g,8.657,-1.18),.664,.837,0x445987);
       m.beam(a(f,8.307,-5.326),a(g,8.307,-5.326),.694,.881,0x292c59);
       m.beam(a(f,8.231,-.361),a(g,8.231,-.361),.163,.137,d>0?motion:pal.primary,M.lamp,k+1);
       m.beam(a(f,8.748,-1.34),a(g,8.748,-5.416),.319,.34,0x895cba);
       m.beam(a(f,8.321,-5.285),a(g,8.289,-1.781),.271,.367,steel);
       if(k%2===0){
         m.beam(a(f,8.303,-5.283),a(f,-8.303,-5.283),.732,.623,0x383970);
         m.beam(a(f,8.321,-5.76),a(f,-8.311,-5.76),.314,.165,k%4===0?motion:pal.primary,M.lamp)
       }
       if(k%3===0){
         m.beam(a(f,8.72,-1),a(f,10.6,5.3),.51,.53,steel);
         m.beam(a(f,10.623,4.14),a(f,10.86,6.29),.42,.469,pal.primary,M.lamp,k+1)
       }
     }
   }
   world.put(m,.938)
 }
}

// Trackside shows are local to this World. They never mutate a car, the
// simulation RNG or the lap clock. All bounds are tested against every deck.
function stageMessage(route,travel,lap,finished){
 if(finished)return 4;
 if(travel<.47*route.length)return 0;
 return min(4,lap+(travel>=lap*route.length-205?1:0))
}
function programmeFinish(world){
 const {route:r,pal}=world,salutes=world.salutes=[];
 for(let j=0;j<8;j++){
   const side=j%2?1:-1,group=j>>1,offset=[-33,8,42,92][group];
   const f=levelFrame(r.at(offset));
   for(const x of [29,44,61]){
     const h=group===3?31:22+group*3;
     const p=pos(f,side*x,h,-4.5*side);
     if(!world.clear(p,13,14,19))continue;
     salutes.push({j,p,f,ink:group>=2?(side===1?0xffbf46:0xff5066):side<0?pal.primary:pal.secondary,
       lead:offset-122+(j%2)*12,mark:0,clock:0});
     break
   }
 }
}
// Place the glow on the five existing lenses. Red follows the countdown
// from the outside in. Subsequent passes sweep in the opposite direction.
function timingLenses(g,route,stage,s,hue){
 const f=route.at(0),start=hue===undefined;
 for(let j=-2;j<=2;j++){
   const a=abs(j);
   if(start&&stage<3-a)continue;
   const hot=stage===4;
   const power=start?step(2,-9,s):step(-108+13*a,-74+13*a,s)*step(1,-10,s);
   if(power<=0)continue;
   const tint=start?(hot?0x14ff71:0xff1526):hue;
   const p=pos(f,j*1.233,6.178,1.745);
   g.panel(p,1.03,1.03,f,tint,M.glow,2.13*power);
   g.panel(p,2.263,2.263,f,tint,M.glow,.723*power)
 }
}
// When the lead car goes under the timing bridge the first two launches
// have already dimmed. Subsequent laps add a second and then a gold finale.
function finishSalute(world,cam,g,detail,stage=4){
 const {field:r,route}=world,{a}=r,L=route.length;
 if(world.calm||a.path)return;
 if(a.s<L-170){
   if(a.s<2&&r.countdown<=1.86)timingLenses(g,route,stage,a.s);
   return
 }
 const lap=min(3,floor((a.s+170)/L)),s=a.s-lap*L;
 if(s>141)return;
 const accent=lap===3?0xffac16:lap===2?0xff4897:0x34e6ff;
 if(s>=-108&&s<1)timingLenses(g,route,stage,s,accent);
 // Cold-light jets along the outside of the barrier, with a broad wave
 // advancing through the stands. Never project them over a racing lane.
 for(let i=-5;i<=6;i++){
   const d=i*12+5.5,rel=d-s;
   if(rel>72||rel< -7)continue;
   const f=route.surface(d),wave=step(72,23,rel)*step(-7,4,rel);
   const crest=step(54,24,rel)*step(-2,10,rel);
   const near=crest&&route.surface(d-5.39),far=crest&&route.surface(d+5.39);
   for(const side of [-1,1]){
     const origin=pos(f,side*7.537,1.569);
     if(!visible(cam,origin,6,100))continue;
     const hue=lap===3?0xffba23:side>0?world.pal.secondary:world.pal.primary;
     const plume=(x,y,z)=>add(origin,orient(f,side*x,y,z));
     const h=wave*(1.98+lap*1.183+sin(d)*.58);
     discLight(g,origin,cam,1.41,hue,1.32*wave);
     if(crest>0){
       // Follow both ends of the rail across the final turn. The light
       // always stays above the barrier, with a gap between fixtures.
       const rail=f=>pos(f,side*7.535,1.397);
       ionRibbon(g,cam,[rail(far),rail(f),rail(near)],.384,hue,1.091*crest,.214);
       // A couple of brighter sparks on ballistic arcs among the fine jets.
       for(let j=0;j<(detail<.61?1:2);j++){
         const t=mod(.894*r.clock+i*.158+j*.5,1);
         const power=crest*step(0,.083,t)*step(.924,.41,t);
         if(power<.013)continue;
         const at=q=>plume((.292+.217*j)*h*q,4*q*(1-q)*h*(1.114-.194*j),(j?1:-1)*q*3.91);
         const head=at(t);
         discLight(g,head,cam,.398,accent,1.86*power);
         ionRibbon(g,cam,[head,at(max(0,t-.074)),at(max(0,t-.148)),at(max(0,t-.222))],.202,hue,1.76*power,.752)
       }
     }
     for(let j=0;j<(detail<.61?9:18);j++){
       const u=mod(j*.618034+r.clock*(1.02+.19*sin(j*2))+i*.31+side*.994,1);
       const row=sin(d*73+j*4.769),a=.06+.93*row;
       const at=q=>plume((.272+.25*sin(j*5))*q*q*h,4*q*(1.015-q)*h*(.696+.317*cos(j*2.71)),a*q*h*.658);
       const head=at(u),tail=at(max(.0,u-.126));
       const k=wave*(1-u*u),ink=j%3===0?0xffffdf:hue;
       ionRibbon(g,cam,[head,tail],.114+.089*u,ink,2.27*k,.316);
       discLight(g,head,cam,.193,ink,1.072*k)
     }
   }
 }
 for(const item of world.salutes){
   const {p,f,lead,j,ink}=item;
   if(j>=2+lap*2||s<lead)continue;
   if(item.mark!==lap||item.clock>r.clock){
     item.mark=lap;item.clock=r.clock-min(2,(s-lead)/max(26,a.v));
   }
   const t=r.clock-item.clock;
   if(t>=1.68||!visible(cam,p,18,240))continue;
   if(t<.307){
     const tip=mad(p,Y,-15*(1-t/.307));
     const base=mad(tip,Y,-3.4*step(0,.12,t));
     discLight(g,tip,cam,.794,0xffeba7,1.42);
     ionRibbon(g,cam,[tip,base],.233,ink,1.144,.592);
     continue
   }
   const age=t-.307,fade=step(1.373,.59,age),power=step(0,.12,age)*fade;
   if(age<.454)discLight(g,p,cam,5.6,ink,1.19*step(.454,0,age));
   const n=detail<.6?24:40;
   for(let i=0;i<n;i++){
     // Fibonacci sphere for the flowers and a tilted annulus for the crown.
     const ring=(j===2||j===3||j===7),a=ring?TAU*i/n:2.3999632*i+j;
     const y=1-2*(i+.5)/n,b=sqrt(1-y*y);
     const ray=ring?orient(f,cos(a),sin(a),.26*sin(a)):orient(f,b*cos(a),y,b*sin(a));
     const k=.83+.121*sin(5.822*i+j*.241),c=i%6===0?0xfff9bc:ink;
     const pt=t=>add(mad(p,ray,11.84*k*(1-exp(-3.26*t))),[t*t*.62,-3.11*t*t,0]);
     const head=pt(age),spark=power*(.884+.113*cos(i*.389+age*11.));
     discLight(g,head,cam,.775,c,1.86*spark);
     if(i%2===0||detail>=.6)ionRibbon(g,cam,[head,pt(max(0,age-.127)),pt(max(0,age-.346))],.316,c,1.573*spark,.673)
   }
 }
}

// Choose visible sites from the driver's approach, once per course. The
// 12.5 m swept radius covers the entire flight, not just its starting pose.
function programmeEdges(world){
 const {route:r,pal}=world,id=pal.id,fixed=id===3||id===5;
 const areas=world.encounters=[];
 const spacing=clamp(r.length/(id<7?12:23),303,453);
 const rnd=rng(68639+id);
 for(let s0=175;s0<r.length-158;s0+=spacing){
   let best=null;
   for(let j=0;j<19;j++){
     const s=round(s0+(j?rnd(-134,134):0));
     if(s<119||s>r.length-154||s-(areas.at(-1)?.s||-121)<211||r.junction(s,92)||r.nearLoop(s,75)||r.jumpAt(s,36))continue;
     if(between(s/r.length,pal.tunnels)||between((s-55)/r.length,pal.tunnels))continue;
     if(between(s/r.length,pal.arches)||between((s-36)/r.length,pal.arches))continue;
     const q=r.at(s),f=levelFrame(q);
     if(q.u[1]<.58)continue;
     for(let side of [-1,1])for(let x of [26.8,32,39]){
       const h=fixed?1.15:id===1||id===7?10.23:6.442;
       const p=pos(f,x*side,h+clamp(q.r[1]*x*side,-7,9));
       if(!world.clear(p,12.5,16,fixed?38:11))continue;
       let score=5.1-.046*x-(side===areas.at(-1)?.side ? .26 : 0);
       for(const d of [31,48,78,115]){
         const vf=r.at(s-d),to=sub(p,pos(vf,0,3.16,8.1)),z=-dot(to,vf.b);
         if(z<21){score=-1;break}
         const w=abs(dot(to,vf.r))/z,y=(dot(to,vf.u)+(fixed?6:1.95))/z;
         const cost=1.6*abs(w-(d<60?.452:.281))+2.8*abs(y-.103)+5*max(0,y-.192)+3*max(0,w-.636);
         score-=cost*(d>90?.44:d<60?1.16:1);
         if(w<.136&&d<=48)score-=.481;
       }
       if(score>(best?.score||.19))best={s,p,side,f:frame(p,f.r,Y,f.b),score,serial:areas.length}
     }
   }
   if(best){
     if(id===1||id===6)best.air=overflight(r,best.s);
     if(fixed)world.place('condenser',m=>pressureStation(m,pal),tilted(best.f,0,-best.side*.679),1,.811,'vista');
     areas.push(best)
   }
 }
 fieldKit(world)
}


// For the moving flock only, reserve a high, very shallow corridor above
// this piece of track. The tree line otherwise hides paper wings. Reject
// any other span (including branches) within the swept envelope.
function overflight(r,s){
 const f=r.surface(s);
 if(r.jumpAt(s,66)||r.nearLoop(s,59)||r.junction(s,107)||abs(f.bend)>.017)return null;
 const upper=frame(pos(f,0,10.41),f.r,f.u,f.b),owned=new Set(r.frames.slice(s-43,s+44));
 for(const other of r.corridor){
   if(owned.has(other))continue;
   const v=sub(other.p,upper.p);
   if(abs(v[1])<32&&v[0]**2+v[2]**2<33**2)return null
 }
 return upper
}
// Only one of the following shared silhouettes is resident at a time.
function fieldKit(world){
 const id=world.pal.id,m=new Mesh(),a=world.pal.primary,b=world.pal.secondary;
 if(id===0){
   // Twin ducted fans, swept sponsons and a pendant broadcast lens.
   m.lathe(O,Z,[[-1.64,0],[-1.44,.61],[-.91,1.16,0x44a8ea],[.21,1.26,navy],[.36,1.224,0xd1f9ff,M.lamp],[1.36,1.06,0xe2f6ff],[1.789,.51,steel],[1.789,0]],10,0x3b5994,M.metal);
   m.sphere([0,.81,0],.89,.61,1.49,0x153058,M.glass,0,10,5);
   const lens=[0,-.242,1.74];
   m.lathe(lens,Z,[[-.42,.693],[-.26,.837],[.09,.794,0x071231],[.19,.778,b,M.lamp],[.236,.718],[.31,.552,steel],[.31,0,0x2487cf,M.lens]],16,0xc8e4f3,M.metal);
   for(let side of [-1,1]){
     const x=3.153*side;
     m.beam([side*.821,.151,.539],[x,.27,-.42],.641,.417,0x62a4d1,M.metal);
     m.plate([[side*.92,.54,.83],[x,.29,.36],[x,.29,-.233],[side*.72,.54,-1.263]],Y,.134,0xe2efff);
     m.ring([x,.256,0],Y,1.366,.236,.564,20,steel,M.metal);
     m.ring([x,.255,0],Y,1.52,.092,.112,22,side>0?a:b,M.lamp);
     m.cyl([x,.245,0],Y,.294,.631,9,0xbdd1ed,M.metal);
     m.beam([side*.47,.512,-1.221],[side*.771,1.67,-1.676],.14,.484,0xff347d);
     m.box([side*.753,1.624,-1.651],.164,.113,.461,a,M.lamp)
   }
 }else if(id===4||id===8){
   const ice=id===8,c=ice?0x4dfdeb:0xffbe5a,n=ice?6:4;
   m.ring(O,Z,1.316,.211,.375,18,ice?0x5baaff:0xb56b35,M.metal);
   m.ring(O,Z,1.515,.073,.24,24,c,M.lamp);
   m.sphere(O,.992,.993,.92,ice?0x3384fa:0xf5d28f,ice?M.frost:M.metal,0,11,6);
   for(let j=0;j<n;j++){
     const side=tilted(frame(),0,0,TAU*j/n),p=(...v)=>pos(side,...v);
     const s=ice?5.17:5.46;
     m.beam(p(0,1.3),p(0,s),.201,.313,ice?0x47cbfa:0xffe188,M.metal);
     if(ice){
       for(let k of [-1,1]){
         m.tri(p(0,1.41),p(k*.756,3.11),p(0,s,.5),k===1?c:0xb486ff,M.frost);
         m.tri(p(0,1.41),p(k*.756,3.11),p(0,s,-.491),0x6598ff,M.frost);
         m.beam(p(.062*k,3.21),p(k*1.317,4.139),.164,.178,iceLight,M.lamp);
         m.beam(p(.12*k,2.56),p(k*1.122,3.249),.128,.148,iceViolet,M.lamp)
       }
     }else{
       m.quad(p(-.18,1.76),p(.18,5.49,.2),p(2.113,3.877,.89),p(1.35,2.01,.35),0x645de8,M.foil,1,[[0,0],[12,0],[12,6],[0,6]]);
       m.beam(p(0,5.49,.2),p(2.134,3.891,.911),.111,.125,c,M.lamp);
       m.beam(p(2.134,3.891,.911),p(1.31,2.018,.35),.149,.147,0xe79a32,M.metal);
     }
     m.sphere(p(0,s),.153,.166,.182,c,M.lamp,0,6,3)
   }
 }else return;
 world.beaconKit=world.gpu.buffer(m,false,true);
 world.owned.push(world.beaconKit)
}
function fieldMachine(world,site,cam,m,g,t,near,gain,scale,detail){
 const {pal}=world,{f,side,serial}=site,id=pal.id;
 const p=pos(f,-side*3.67*sin(near*PI),.82*sin(t*1.72)+near*2.3,4.23-8.46*near);
 const v=facing(p,sub(p,mad(cam.p,cam.b,-6.73)));
 scale*=id===0?1.493:1.311;
 if(id===0){
   const q=tilted(v,.12+cos(t*.927)*.086,.121*sin(t*1.43),side*(.172+.229*cos(3*t+serial)));
   world.gpu.draw(world.beaconKit,matrix(q,scale));
   for(let d of [-1,1]){
     const center=pos(q,d*3.153*scale,.244*scale);
     const axis=tilted(frame(center,q.r,q.u,q.b),0,d*t*19);
     for(let i=0;i<3;i++){
       const rotor=tilted(axis,0,i*TAU/3);
       m.block(rotor,.706*scale,0,0,1.037*scale,.086*scale,.208*scale,0x68cbed,M.metal);
     }
     discLight(g,center,cam,1.41,d<0?pal.primary:pal.secondary,.424*gain);
     if(detail>.55)ionRibbon(g,cam,[center,pos(q,d*3.082,-1.69),pos(q,d*3.39,-3.56,-1.11)],.433,0x56e1ff,gain*.47,.801)
   }
   discLight(g,pos(q,0,-.26,2.08*scale),cam,.663,0x48ccff,.994*gain);
 }else{
   const ice=id===8,n=ice?6:4,w=(ice?.361:.643)*t+near*1.52;
   const q=tilted(v,.318*sin(t*.91),side*(.51+.238*cos(t)),w);
   world.gpu.draw(world.beaconKit,matrix(q,scale));
   discLight(g,p,cam,3.57,ice?0xa577ff:0xff9643,.71*gain);
   for(let j=0;j<n;j++){
     const a=TAU*j/n;
     const tip=(k,h,r)=>pos(q,-sin(a+k)*r*scale,cos(a+k)*r*scale,h);
     const head=tip(0,.115,ice?5.18:5.52);
     const c=j%2?pal.primary:ice?iceViolet:0xffba4f;
     discLight(g,head,cam,1.031,c,.847*gain);
     const wake=[head];
     for(let i=1;i<=6;i++)wake.push(tip(-i*.158,-.118*i,5.4+.176*i));
     ionRibbon(g,cam,wake,.291,c,gain,.864)
   }
 }
}

function localEncounter(world,cam,m,alpha,g,detail){
 const {field:r,route,pal}=world;
 if(world.calm||r.a.path||r.countdown>0||r.a.out||r.finish)return;
 const s=mod(r.a.s,route.length),t=r.clock;
 for(const site of world.encounters){
   const d=site.s-s;
   if(d>212||d< -22||!visible(cam,site.air?.p||site.p,15,219))continue;
   const scale=step(212,147,d)*step(-22,0,d);
   if(scale<.01)continue;
   const near=step(148,7,d),gain=scale*(.62+.342*near+.516*step(0,6,r.a.flow));
   const ph=t+site.serial*8.37;
   if(world.beaconKit)fieldMachine(world,site,cam,m,g,ph,near,gain,scale,detail);
   else if(pal.id===3||pal.id===5)stationRelease(world,site,cam,alpha,g,ph,near,gain,detail);
   else flyPastFlock(world,site,cam,m,g,ph,near,gain,scale,detail);
 }
}

// A folded paper crane has a stiff outer panel. A gull flexes its pinions,
// and a ray has a travelling wave from the shoulders to the trailing edge.
function flyWing(m,g,cam,f,id,size,t,gain,leader){
 const paper=id===1,sea=id===2,kite=id===7;
 const wing=paper?0xfff2c8:sea?0x19669c:kite?0xff4a24:0xf3f9ff;
 const trim=paper?0xd6094a:sea?0x39faed:kite?0xffd338:0x213451;
 const body=sea?0x04365b:kite?0xa71f2b:paper?0xffb896:0xd9e0fc;
 const p=(x,y,z)=>pos(f,x*size,y*size,z*size);
 if(kite){
   m.plate([p(0,1.957,.163),p(1.963,0,0),p(0,-1.664,.153),p(-1.963,0,0)],f.b,.107*size,body);
   for(const d of [-1,1]){
     m.tri(p(0,1.957,.277),p(0,-1.54,.341),p(1.92*d,0,.1),0xff7026);
     m.tri(p(0,1.615,.36),p(1.34*d,0,.242),p(0,-.92,.397),0x1a5463);
     m.quad(p(.064*d,.816,.44),p(1.09*d,.116,.334),p(.514*d,.08,.438),p(.173*d,.288,.47),trim,M.lamp)
   }
   m.ring(p(0,.224,.464),f.b,.5*size,.079*size,.053*size,16,trim,M.lamp)
 }else{
   m.sphere(f.p,(sea?.743:.218)*size,.224*size,1.052*size,body,0,0,8,4,true,f);
   if(!sea){
     const head=p(0,paper?.881:.116,paper?1.48:.92);
     m.rod(p(0,0,.299),head,.18*size,wing,0,5,.087*size);
     m.rod(head,p(0,paper?.643:.081,paper?1.992:1.37),.143*size,paper?trim:0xffb543,0,5,.002*size);
     m.tri(p(-.31,.04,-.52),p(0,paper?.776:.22,paper?-1.802:-1.22),p(.31,.04,-.52),wing);
   }else{
     for(const d of [-1,1]){
       m.rod(p(.38*d,.031,.536),p(.58*d,.216,1.364),.146*size,0xa8fff4,0,5,.051*size);
       m.sphere(p(.447*d,.147,.516),.082*size,.082*size,.091*size,trim,M.lamp,1,5,3)
     }
   }
 }
 const flap=sea?cos(t*2.104):paper?sin(t*4.2):kite?.36*sin(t*2.94):sin(t*4.84);
 for(const d of [-1,1]){
   const tip=flap*(paper?1.31:sea?.947:.876);
   const shoulder=kite?.711:sea?.333:.138;
   const inner=p(d*shoulder,kite?.67:.08,kite?0:.559);
   const back=p(d*shoulder,kite?-.676:-.06,kite?.042:-.654);
   const mid=p(1.41*d,(kite?1.104:.253)+tip*.316,sea?.592:kite?.201:.398);
   const midBack=p(1.607*d,(kite?.196:.17)+tip*.594,sea?-.883:kite?.163:-.583);
   const end=p(3.027*d,(kite?1.673:paper?.38:sea?.06:.137)+tip,kite?.156:sea?-.965:paper?-.409:-.749);
   const edge=p(2.05*d,(kite?1.265:.26)+tip*.626,sea?.104:kite?.18:.191);
   m.tri(inner,mid,back,wing);
   m.tri(mid,back,midBack,sea?0x278ebc:paper?0xff846b:kite?0xd62113:0xa5bfd3);
   m.tri(mid,edge,midBack,wing);
   m.tri(midBack,edge,end,sea?0x405bc8:kite?0xe74129:trim);
   if(kite){
     m.tri(midBack,end,p(d*2.442,.19+tip,.113),trim);
     m.tri(lerp(midBack,end,.25),end,lerp(mid,end,.39),0x1f5267)
   }
   if(sea||kite||paper){
     const stroke=sea?trim:kite?0xffd345:0xff3252;
     m.beam(mid,edge,.043*size,.062*size,stroke,M.lamp);
     m.beam(edge,end,.046*size,.056*size,stroke,M.lamp);
     discLight(g,end,cam,.504*size,stroke,gain*.629);
     if(sea)for(let k=0;k<4;k++){
       const q=lerp(midBack,edge,.163*k+.192);
       m.tri(q,mad(q,f.u,.133*size),mad(q,f.r,.142*d*size),0x7effe1,M.lamp)
     }
   }else if(leader){
     for(let k=0;k<4;k++){
       const a=lerp(midBack,end,k*.213),b=lerp(midBack,end,(k+1)*.213);
       m.tri(a,b,mad(b,f.b,-.176*size),0x596685)
     }
   }
 }
 if(kite||sea){
   for(const d of kite?[-1,0,1]:[0]){
     const trail=[];
     let prev;
     for(let j=0;j<12;j++){
       const u=j/11,q=sin(5*u+t*2.9+d);
       const point=kite?p(d*(.814+u*.642)+u*.39*q,-1.224+.53*abs(d)-3.43*u,.114+.52*u*q):p(.39*u*q,-.053+.23*u*q,-.783-2.613*u);
       const w=(kite?.154:.049)*size*(1-.596*u);
       const row=[mad(point,f.r,w),mad(point,f.r,-w)];
       if(prev)m.quad(...prev,row[1],row[0],kite?(d===0?0xffbd2d:0xff3238):body);
       prev=row;trail.push(point)
     }
     ionRibbon(g,cam,trail,.064*size,trim,.767*gain,.36)
   }
 }
}
function flyPastFlock(world,site,cam,m,g,t,near,gain,scale,detail){
 const id=world.pal.id,{side:d,serial,air}=site,sea=id===2,kite=id===7,f=air||site.f;
 const number=kite?3:sea?4:detail<.58?5:7;
 for(let i=number-1;i>=0;i--){
   const lead=i===0,b=i%2?-1:1,w=ceil(i/2),size=scale*(lead?(sea?1.893:kite?1.632:1.537):sea?.92:kite?.81:.74+.104*sin(i*7.38));
   const phase=t+.242*i;
   const x=(lead?0:b*(2.593+w*1.214))-.792*d+1.671*d*(near-.5);
   const z=lead?(near-.5)*5.21:-w*1.389+1.073*sin(phase);
   const h=(lead?0:1.472*sin(i*27.31+serial)+.46*w)+(kite?.757:1.416)*sin(phase*1.473)+3.19*near-2.;
   const p=air?pos(f,x+(near-.5)*d*5.46,h*.46+1.13*near,z):pos(f,x,h,z);
   const q=tilted(frame(p,f.r,f.u,f.b),kite?.141:sea?.376:.252,
     kite?d*(.23+.37*near):d*(-.21-.487*near),.193*sin(phase*1.773)+d*.179);
   flyWing(m,g,cam,q,id,size,phase,gain,lead)
 }
}

// A reusable bank of two induction coils or three foundry relief valves.
// The larger pipe descends into the service deck rather than ending in air.
function pressureStation(m,pal){
 const storm=pal.id===5;
 const ink=storm?0x58ddff:0xff7023,band=storm?0xffd950:0xffbd39;
 m.lathe(O,Y,[[-36,2.53],[-23,3.21],[-18,4.22,steel],[-14,4.28],[ -12,5.91,steel],
   [-9.37,6.33],[-8.88,6.38,ink,M.lamp],[-7.91,6.18,navy],[-6.47,6.42]],10,0x363552,M.metal,0,false);
 m.box([0,-5.942,0],12.9,1.14,6.35,steel,M.metal);
 m.box([0,-5.874,0],13.16,.228,6.55,band,M.lamp);
 const span=storm?[-4.71,4.71]:[-4.27,0,4.27];
 for(const x of span){
   const p=(x1,y,z=0)=>[x+x1,y,z];
   const y=storm?5.29:x?1.42:3.29;
   m.lathe([x,0,0],Y,[[-5.421,1.93],[-3.996,2.019,steel],[-3.22,1.53],[y-.82,1.36],[y-.63,1.571,band,M.lamp],[y,1.52,navy],[y,1.137,0x96a4b5],[y-.39,.937,ink,M.lamp],[y-.44,0,ink,M.lamp]],12,storm?0x2e4774:0x693b39,M.metal);
   for(let j=0;j<6;j++){
     const a=j*TAU/6;
     m.rod(p(cos(a)*1.55,-4.169,sin(a)*1.55),p(cos(a)*1.443,y-1,sin(a)*1.443),.142,j%2?0xb18d69:steel,M.metal,6)
   }
   if(storm){
     for(let j=0;j<5;j++){
       const y=-2.64+1.43*j;
       m.cyl(p(0,y),Y,1.977,.436,12,navy,M.metal,0,1.79);
       m.cyl(p(0,y+.235),Y,1.82,.112,12,j%2?ink:band,M.lamp)
     }
     m.cyl(p(0,6.35),Y,.637,2.839,12,0xffcd3d,M.metal,0,.304);
     m.sphere(p(0,7.726),.94,.94,.94,0x2f81bb,M.metal,0,12,7);
     m.ring(p(0,7.974),Y,.95,.102,.16,14,ink,M.lamp)
   }else for(let j=0;j<2;j++){
     m.cyl(p(0,-2.72+j*2.357),Y,1.736,.342,12,j?band:ink,M.lamp)
   }
 }
}
function stationRelease(world,site,cam,m,g,t,near,gain,detail){
 const {side,f}=site;
 const q=tilted(f,0,-side*.679);
 if(world.pal.id===3){
   for(const x of [0,-4.27,4.27]){
     const y=x?1.42:3.29;
     const force=step(x?.28:.079,x?.623:.412,near);
     if(force<.004)continue;
     const tip=pos(q,x,y);
     discLight(g,tip,cam,3.744,0xff8217,gain*force);
     const n=detail>.61?10:7;
     for(let k=0;k<n;k++){
       const u=mod(t*.831+.024*x+k/n,1);
       const v=1-u,drift=sin(u*2.787+t*1.454+x)*u;
       const p=pos(q,x+.172*drift+u*u*1.161,y+force*u*10.913,.649*drift);
       const size=(1.731+4.61*u)*force;
       const c=lerp(color(0xff922f),color(0xf4eee6),step(.016,.671,u));
       m.panel(p,size*1.31,size*1.692,cam,c,M.smoke,v*v*.787);
       if(u<.36)g.panel(p,size,size*1.42,cam,0xff9813,M.glow,1.337*v*force*gain)
     }
     for(let j=0;j<12;j++){
       const u=mod(t*1.03+j*.618,1),a=j*2.413;
       const pt=u=>pos(q,x+u*cos(a)*3.237,y+11.081*force*(u-u*u*.628),u*sin(a)*4.113);
       ionRibbon(g,cam,[pt(u),pt(max(0,u-.081))],.083,0xffcf56,(1-u)*gain*force*2,.63)
     }
   }
   return
 }
 const pulse=step(.021,.466,near)*gain;
 for(let x of [-4.71,4.71])discLight(g,pos(q,x,7.773),cam,2.76,iceLight,pulse);
 for(let i=0;i<(detail>.6?4:2);i++){
   const arc=[];
   for(let j=0;j<=18;j++){
     const u=j/18,v=sin(PI*u);
     const crack=sin(11.7*j+i*5.18+t*7.3)+.619*sin(4.78*j+t*9.27);
     arc.push(pos(q,mix(-4.71,4.71,u),7.776+v*(.112+.62*i+.699*crack),v*(.438*crack+.232*cos(j+4*t))))
   }
   ionRibbon(g,cam,arc,.383,i%2?0x8f78ff:0x44e9ff,pulse*.88,.13);
   ionRibbon(g,cam,arc,.107,0xcdfdff,pulse*.99,.18)
 }
}
