const rubber=0x141523,black=0x141a29,carbon=0x242c3b,silver=0xa3b1cb,pearl=0xf6faff,gold=0xffb42e;
const wheelbases=[[-1.074,1.074],[-1.058,1.054],[-1.14,1.13]];
function carAxles(car){return wheelbases[!car?0:car.form===3?2:1]}
// Four-wheel drive wheels spin independently of body pitch. The aluminium rollers
// at the bumper corners and the wheel bearings are separate pieces.
function makeTire(car,lod,shared){
 const m=vehicleMesh(lod,shared),a=car.alloy,n=lod?14:52;
 const profile=[[-.206,0],[-.206,.32],[-.184,.38],[-.15,.412],[.148,.412],[.183,.4],[.202,.37],[.204,.281],[.167,.271],[.166,0]];
 m.lathe(O,X,profile,n,rubber,M.rubber,m.driving?0:87);
 if(!lod){
   for(let i=-1;i<=1;i++)m.cyl([i*.088,0,0],X,.413,.009,n,0x05070f,M.rubber,0,.413,true,false);
   for(let j=0;j<32;j++){
     const t=j*TAU/32,axis=[0,sin(t),cos(t)],radial=[0,cos(t),-sin(t)];
     for(const side of [-1,1]){
       m.quad(add(mul(axis,.4127),mul(X,.165*side)),add(mul(axis,.4127),mul(X,.055*side)),add(mad(mul(axis,.4127),X,.075*side),mul(radial,.026)),add(mad(mul(axis,.4127),X,.165*side),mul(radial,.021)),0x080b11,M.rubber)
     }
   }
   m.ring([.206,0,0],X,.358,.008,0,n,0x484857,M.rubber);
   m.ring([.207,0,0],X,.329,.016,0,n,car.line,M.paint,0,.6,.78);
   m.ring([.207,0,0],X,.329,.016,0,n,car.line,M.paint,0,PI+.6,.78);
   const tf=frame(O,[0,0,-1],Y,X);
   for(let dir of [1,-1])m.stamp([.208,.328*dir,0],.26,.049,dir===1?tf:tilted(tf,0,0,PI),36,pearl);
 }
 m.lathe(O,X,[[.153,.26],[.212,.262],[.219,.279],[.219,.297,silver,M.metal],[.207,.303]],n,a,M.paint);
 m.cyl([.171,0,0],X,.26,.015,n,0x090e19,M.rubber);
 const count=car.family===1?5+car.gen%3:car.family===2?8:car.family===3?4+car.gen%4:[6,5,6,8,5,7][car.form];
 for(let j=0;j<count;j++){
   const t=j*TAU/count,r=[0,sin(t),cos(t)],s=[0,cos(t),-sin(t)];
   const v=(h,k,u)=>[u,h*r[1]+k*s[1],h*r[2]+k*s[2]];
   const pts=[v(.052,-.035,.231),v(.245,-.063,.206),v(.274,-.018,.208),v(.108,.033,.235)];
   m.plate(pts,X,.024,car.form%2?car.side:a,M.paint);
   if(car.family===1){
     m.plate([v(.115,.019,.229),v(.266,.012,.212),v(.263,.035,.215),v(.136,.039,.233)],X,.016,car.line,M.paint)
   }else if(car.family===2){
     m.beam(v(.123,-.032,.219),v(.255,-.098,.224),.028,.019,a,M.metal)
   }else if(car.family===3&&count===4){
     m.plate([v(.081,-.01,.224),v(.239,.004,.211),v(.235,.081,.214),v(.094,.044,.231)],X,.018,car.alloy,M.paint)
   }
   if(!lod)m.beam(v(.093,-.011,.249),v(.25,-.039,.22),.013,.015,silver,M.metal)
 }
 m.cyl([.222,0,0],X,.096,.043,12,silver,M.metal);
 m.cyl([.253,0,0],X,.071,.036,6,a,M.paint);
 m.cyl([.273,0,0],X,.037,.01,10,0x2a3044,M.metal);
 if(!lod)bearingDetail(m,car,n);
 return m
}
function buildCar(gpu,car,lod=false,shared=null){
 const m=vehicleMesh(lod,shared),{paint:p,side:s,line:l,alloy:a,form,wing,glass,nose,arch,scoop}=car;
 const px=car.id,white=pearl,light=0x72eaff;
 const metal=M.metal,paint=M.paint,cf=M.carbon;
 const mold=(series,col,mat=paint,soft=.34)=>{
   // z, centre, half-width, floor, shoulder, ridge height, crown ratio
   const rows=series.map(([z,x,w,y,u,v,t=.6])=>[
     [x-w*.81,y,z],[x-w,u-.05,z],[x-w*.91,u,z],[x-w*t,v-.018,z],[x,v,z],[x+w*t,v-.018,z],[x+w*.91,u,z],[x+w,u-.05,z],[x+w*.81,y,z]
   ]);
   m.loft(rows,col,mat,0,true,true,soft)
 };
 function bolt(x,y,z,size=.04){
   if(lod)return;
   m.cyl([x,y,z],Y,size*1.2,.013,12,0x0c1321,cf);
   m.cyl([x,y+.012,z],Y,size,.018,10,silver,metal);
   m.box([x,y+.023,z],size*1.23,.004,size*.26,black,cf);m.box([x,y+.023,z],size*.26,.004,size*1.23,black,cf)
 }
 function roller(x,y,z,r,dual=false){
   const n=lod?10:36;
   m.cyl([x,y*.55,z],Y,.049,y*.97,8,silver,metal);
   for(let j=0;j<=(dual?1:0);j++){
     const q=y-j*.197;
     if(lod){m.cyl([x,q,z],Y,r,.107,n,a,metal);continue}
     m.lathe([x,q,z],Y,[[-.062,0],[-.062,r*.83],[-.042,r,silver,metal],[-.013,r,a,paint],[.012,r*1.01,black,cf],[.033,r,a,paint],[.052,r*.91,silver,metal],[.058,r*.78,a,paint],[.058,0]],n,a,paint);
     for(let u=0;u<6;u++){
       const t=u*TAU/6;m.cyl([x+r*.58*cos(t),q+.058,z+r*.58*sin(t)],Y,r*.113,.003,7,black,cf)
     }
   }
   m.cyl([x,y+.074,z],Y,r*.42,.048,10,gold,metal);
   if(!lod)m.ring([x,y+.061,z],Y,r*.699,.007,0,n,pearl,M.metal);
   bolt(x,y+.095,z,r*.25)
 }
 function quad(points,c,mat=paint,code=0){m.quad(...points,c,mat,code)}
 function triangle(points,c,mat=paint){m.tri(...points,c,mat)}
 function signPts(pts,id,c=white){quad(pts,c,M.print,id)}
 // Undertray, reinforced nose and rear bumper.
 mold([[-1.99,0,.47,.135,.227,.25],[-1.58,0,.92,.077,.24,.32],[-.66,0,.71,.068,.29,.335],[.62,0,.77,.068,.29,.35],[1.51,0,.81,.095,.245,.33],[1.94,0,.6,.14,.235,.255]],carbon,cf,.05);
 m.box([0,.268,.09],1.21,.28,2.89,black,M.gun);
 if(!lod)modelUndertray(m,car,false);
 const axles=carAxles(car);
 for(const z of axles)m.cyl([0,.411,z],X,.142,1.97,10,silver,M.gun);
 for(let dir of [-1,1]){
   const A=(x,y,z)=>[dir*x,y,z];
   // Bottom carbon plates with overhanging rollers, sleeves and fixing screws.
   for(let end of [-1,1]){
     let turn=(x,y,z)=>A(x,y,z*end);
     m.plate([turn(.014,.193,1.57),turn(.53,.193,1.52),turn(1.25,.193,1.718),turn(1.26,.193,1.94),turn(.69,.193,2.039),turn(.26,.193,2.014),turn(.014,.193,1.89)],Y,.07,carbon,cf);
     m.beam(turn(.46,.262,1.66),turn(1.169,.262,1.84),.155,.05,black,cf);
     m.beam(turn(.49,.248,2.009),turn(1.162,.248,1.908),.023,.039,l,paint);
     roller(dir*1.19,end===1?.66:.41,end*1.828,end===1?.2:.163,end===1);
     for(const x of [.45,.68,.89,1.056])bolt(dir*x,.233,end*(1.945-x*.034),.024);
     if(!lod){
       m.cyl(turn(1.045,.325,1.704),Y,.047,.16,10,a,paint);bolt(dir*1.045,.409,end*1.704,.024);
       m.cyl(turn(.917,.34,1.846),Y,.07,.19,12,gold,metal);
       m.cyl(turn(.917,.451,1.846),Y,.031,.06,10,silver,metal);
     }
   }
   // Floor skirts and floating intakes between the tyres.
   m.plate([A(.57,.18,-.64),A(1.083,.18,-.55),A(1.17,.18,.45),A(.91,.18,.62),A(.56,.18,.62)],Y,.078,carbon,cf);
   m.beam(A(1.077,.232,-.498),A(1.15,.232,.439),.055,.075,l,paint);
   mold([[-.656,dir*.764,.177,.215,.386,.411],[-.445,dir*.854,.251,.242,.57,.615],[.31,dir*.829,.276,.221,.53,.645],[.618,dir*.793,.247,.235,.398,.565]],p);
   quad([A(1.092,.273,-.45),A(1.111,.287,.32),A(1.113,.481,.337),A(1.098,.519,-.43)],black,cf);
   for(let j=0;j<4;j++)m.beam(A(1.111,.318,-.47+.156*j),A(1.119,.491,-.36+.157*j),.029,.037,silver,M.gun);
   m.beam(A(1.095,.532,-.46),A(1.12,.512,.31),.042,.042,s,paint);
   const sideStamp=[A(.999,.357,-.645),A(.999,.357,.59),A(.999,.581,.54),A(.999,.595,-.56)];
   if(form===2||form===4){
     m.box(A(1.118,.423,-.046),.042,.232,.873,s,paint);
     m.stamp(A(1.142,.428,-.046),.757,.162,frame(O,mul(Z,-dir),Y,mul(X,dir)),badge(px,1),p)
   }
   if(!lod)for(let j=0;j<3;j++)m.beam(A(.77,.619,-.34+.17*j),A(.974,.626,-.27+.17*j),.07,.026,black,cf);
   // Wide, swept front cowlings. The centre strip and blade vary by chassis.
   const blade=[1.01,1.08,.961,.875,1.048,1.113][form];
   const front=[
    [-1.869+nose,dir*(.755+(form===2?.09:0)),.24*arch,.302,.377,.44],
    [-1.626+nose*.5,dir*.829,.361*arch,.307,.534,.635],
    [-1.335,dir*.871,.366*arch,.653,.796,.89*blade,.63],
    [-.999,dir*.876,.342*arch,.763,.874,.974*blade,.53],
    [-.7,dir*.81,.297*arch,.62,.753,.89*blade,.42],
    [-.418,dir*.686,.2,.456,.616,.739,.47],
    [-.183,dir*.571,.129,.437,.585,.687,.39]
   ];
   if(form===3||form===4){
     front[2][2]*=.49;front[2][1]=dir*.633;front[3][2]*=.43;front[3][1]=dir*.616;front[4][2]*=.52;front[4][1]=dir*.608;
     front[3][4]=.674;front[3][5]=.752;
   }
   if(car.family===1){
     // Long nacelles. A shoulder crease rises towards the rear of the front axle.
     front[0][1]-=.064*dir;front[0][2]*=.83;front[1][5]+=.032;
     for(const i of [2,3,4]){front[i][5]+=[.048,.087,.123][car.gen%3];front[i][6]=.32}
     front[5][1]+=.054*dir;front[5][5]+=.105;front[6][0]+=.18
   }else if(car.family===2){
     // The inboard shoulder on the cornering shells is nearly flush with the hood.
     front[0][2]*=1.19;front[0][0]+=.056;front[1][2]*=1.045;
     for(const i of [2,3,4]){front[i][6]=.73;front[i][5]=max(front[i][4]+.035,front[i][5]-.04)}
     front[5][2]+=.062;front[5][5]-=.027
   }else if(car.family===3){
     front[0][1]-=.105*dir;front[1][0]-=.069;front[1][5]+=.051;
     front[2][5]+=.052;front[3][6]=.26+.105*(car.gen%4);front[5][2]*=.78
   }
   const foreSkin=fairing(m,front,car,1,dir,lod);
   if(car.family)divisionTrim(m,car,foreSkin,dir,lod);
   // LED slit and pinstriped splitter.
   const zz=front[0][0];
   quad([A(.51,.326,zz-.014),A(1.02,.328,zz-.014),A(.962,.396,zz-.015),A(.585,.405,zz-.015)],black,cf);
   m.beam(A(.599,.369,zz-.023),A(.96,.367,zz-.023),.033,.024,light,M.lamp);
   m.beam(A(.452,.281,zz-.025),A(1.126,.278,zz+.095),.07,.05,p,paint);
   if(form===3||form===5){
     m.plate([A(1.07,.31,-1.716),A(1.101,.545,-1.302),A(1.138,.59,-1.185),A(1.15,.326,-1.493)],X,.053,s,paint);
   }
   // Rear wheel arch with high side fins, vents and wraparound taillights.
   const rear=[
    [.273,dir*.674,.176,.376,.548,.666],
    [.584,dir*.802,.294,.492,.69,.772],
    [.884,dir*.866,.343*arch,.7,.867,.958],
    [1.165,dir*.871,.331*arch,.745,.862,.96],
    [1.456,dir*.826,.353,.385,.655,.779],
    [1.679,dir*.76,.283,.307,.52,.628]
   ];
   if(form===3){for(const j of [2,3]){rear[j][1]=dir*.582;rear[j][2]=.163;rear[j][5]=.884}}
   if(form===1||form===4){rear[2][5]=1.055;rear[3][5]=1.123;}
   if(car.family===1){
     rear[0][0]-=.154;rear[1][5]+=.094;rear[2][5]+=.088;rear[3][5]+=.028;
     rear[3][6]=.29;rear[4][6]=.39;rear[5][5]+=.04
   }else if(car.family===2){
     rear[0][1]+=.077*dir;rear[0][2]*=.75;rear[3][6]=.81;
     rear[4][5]+=.062;rear[5][2]*=1.09
   }else if(car.family===3){
     rear[0][0]-=.109;rear[2][6]=.36;rear[3][5]+=.112;rear[4][5]+=.117
   }
   const aftSkin=fairing(m,rear,car,2,dir,lod);
   platedHardware(m,car,dir,foreSkin,aftSkin,bolt,lod);
   stopLamp(m,car,dir,.758,.446,1.723,.499,.142,lod);
   m.beam(A(.487,.323,1.711),A(1.034,.323,1.681),.052,.037,s,paint);
   if(form!==3){
     m.plate([A(.53,.592,.485),A(.76,1.042,1.287),A(.762,1.171,1.529),A(.572,.774,1.512)],X,.034,form===2?l:p,paint);
     m.beam(A(.547,.649,.572),A(.754,1.125,1.497),.027,.032,l,paint)
   }
 }


 // Central monocoque and the removable split-nose fairing.
 const tip=-1.852+nose,hoodWidth=[.43,.39,.529,.379,.47,.534][form];
 const hood=[
   [tip,0,hoodWidth*.82,.247,.379,.415,.67],
   [-1.502,0,hoodWidth,.315,.532,.575,.65],
   [-1.18,0,hoodWidth*.99,.345,.657,.706,.62],
   [-.86,0,.486,.354,.71,.799,.57],
   [-.512,0,.512,.352,.769,.864,.67],
   [-.09,0,.59,.348,.784,.869,.63],
   [.387,0,.601,.353,.731,.873],
   [.865,0,.621,.328,.765,.943],
   [1.21,0,.557,.315,.743,.894],
   [1.579,0,.472,.281,.58,.717],
   [1.75,0,.428,.242,.412,.485]
 ];
 if(car.family===1){
   hood[0][2]*=.77;hood[1][2]*=.89;hood[2][2]*=.91;
   for(const j of [1,2,3]){hood[j][5]+=.068;hood[j][6]=.21}
 }else if(car.family===2){
   hood[0][2]*=1.19;hood[1][2]*=1.12;hood[2][2]*=1.07;hood[2][6]=.81
 }else if(car.family===3){
   hood[0][5]+=.04;hood[2][5]+=.071;hood[3][5]+=.036;hood[3][6]=.34
 }
 const bonnet=fairing(m,hood,car,0,1,lod);
 for(let dir of [-1,1]){
   if(!lod){
     bonnet.line([.08,dir*.837],[3.42,dir*.844],.008,black);
     bonnet.line([.09,dir*.792],[3.39,dir*.798],.004,l,M.paint);
     bonnet.line([6.12,dir*.86],[9.63,dir*.819],.007,black);
     for(let t of [.29,3.01,8.21])bolt(...bonnet.point(t,dir*.73,.005),.022)
   }
   if(scoop===2)intake(m,bonnet,3.569,dir*.645,.174,.824,3,dir,lod,a);
   if(form===1||form===3){
     m.plate([[dir*.329,.342,tip-.118],[dir*.326,.545,-1.34],[dir*.353,.768,-.79],[dir*.463,.534,-1.12],[dir*.45,.375,tip]],X,.048,s,paint)
   }
 }
 m.box([0,.315,tip-.02],hoodWidth*1.4,.119,.039,black,cf);
 m.stamp([0,.324,tip-.044],hoodWidth*1.239,.091,frame(O,neg(X),Y,F),36,l);
 // Curved polarised canopy with contrasting flange and external frame.
 const zShift=[0,-.122,.062,-.01][glass],wide=[.433,.389,.451,.347][glass],height=[1.191,1.22,1.134,1.248][glass];
 const canopy=[[-.849,.29,.789],[-.628,.65,.905],[-.323,.91,height-.154],[.062,1,height-.023],[.298,.96,height],[.556,.874,height-.062],[.816,.619,.953],[.919,.322,.902]];
 const rows=cockpitGlass(m,canopy,wide,zShift,glass,s,lod);
 for(const j of (form===2||form===5?[2,5]:[5])){
   for(let i=0;i<rows[j].length-1;i++)m.beam(rows[j][i],rows[j][i+1],.024,.026,form===5?p:carbon,cf)
 }
 if(scoop){
   const w=scoop===2?.17:.12;
   mold([[.274+zShift,0,w,height-.054,height+.009,height+.029],[.601+zShift,0,w*.97,.936,height-.055,height-.028],[1.063,0,.16,.835,.953,.99]],p);
   m.box([0,height-.012,.266+zShift],w*1.36,.046,.022,black,cf)
 }
 // Twin exhaust bells, rear louvres and mechanical diffuser.
 for(let dir of [-1,1]){
   const x=dir*.274,y=.401;
   m.cyl([x,y,1.741],Z,.156,.228,lod?8:20,carbon,cf);
   driveBell(m,dir,x,y,1.897,.156,light,lod);
   for(let j=0;j<3;j++)m.box([dir*(.118+.158*j),.193,1.866],.039,.193,.39,carbon,cf);
   if(!lod)for(let i=0;i<4;i++)m.beam([dir*.17,.924-i*.037,1.119+i*.104],[dir*.398,.902-i*.037,1.14+i*.104],.065,.048,black,cf)
 }
 m.stamp([0,.587,1.69],.613,.129,tilted(frame(),-.64),38,white);
 // Five aerodynamic packages including a split gull wing and a double deck.
 const h=[1.287,1.397,1.122,1.319,1.239][wing],w=[1.158,1.091,1.165,1.169,1.068][wing];
 for(const dir of [-1,1]){
   const x=dir*(wing===2?.87:.53);
   m.plate([[x,.66,1.268],[x,h-.03,1.463],[x,h,1.718],[x,.635,1.485]],X,.067,carbon,cf);
   m.beam([x,.728,1.52],[x,h-.06,1.712],.045,.041,l,paint);
   const endY=h+(wing===3?.152:0);
   if(car.family===1){
     // Swept outer tips with thin illuminated trailing edges.
     const a=[dir*w,endY+.122,1.611],b=[dir*(w-.14),min(endY+.179,1.63),1.861];
     m.plate([[dir*w,endY-.055,1.308],a,b,[dir*(w-.31),endY+.054,1.721]],Y,.028,s,paint);
     m.beam(a,b,.028,.022,l,M.lamp)
   }else if(car.family===2){
     const p1=[dir*.59,h-.177,1.701],p2=[dir*w,endY-.114,1.55];
     m.beam(p1,p2,.154,.048,s,paint);m.beam(mad(p1,Z,.085),mad(p2,Z,.085),.038,.029,l,M.lamp)
   }else if(car.family===3){
     m.plate([[x,.8,1.364],[x,h-.023,1.377],[x,h-.048,.991],[x,.826,.844]],X,.039,s,paint);
     m.beam([x,h-.041,.991],[x,h-.019,1.372],.047,.036,l,paint)
   }
   const pts=[[w*dir,endY-.156,1.24],[w*dir,endY+.03,1.117],[w*dir,endY+.195,1.698],[w*dir,endY+.173,1.885],[w*dir,endY-.123,1.86]];
   m.plate(pts,X,.062,wing===1?s:p,paint);
   m.beam(pts[1],pts[2],.072,.035,l,paint);
   m.stamp([(w+.034)*dir,endY,1.578],.382,.154,frame(O,mul(Z,-dir),Y,mul(X,dir)),badge(px,0),white);
   const xx=dir*.617;
   const top=[[xx,h+.005,1.333],[dir*w,endY-.016,1.222],[dir*w,endY+.08,1.821],[xx,h+.088,1.848]];
   m.plate(top,Y,.064,wing===4?p:s,paint);
   const t=top.map(q=>mad(q,Y,.034));
   quad([lerp(t[0],t[1],.21),lerp(t[0],t[1],.71),lerp(t[3],t[2],.93),lerp(t[3],t[2],.6)],p);
   quad([lerp(t[0],t[1],.04),lerp(t[0],t[1],.136),lerp(t[3],t[2],.51),lerp(t[3],t[2],.409)],l);
   m.beam(lerp(top[3],top[2],0),top[2],.065,.086,black,cf);
   if(wing===3||wing===1)m.beam([dir*.57,h-.201,1.42],[w*dir,endY-.132,1.535],.13,.039,carbon,cf)
 }
 const wingInk=wing===1?black:p;
 m.plate([[-.622,h+.005,1.333],[.622,h+.005,1.333],[.622,h+.088,1.848],[-.622,h+.088,1.848]],Y,.079,wingInk,paint);
 signPts([[-.579,h+.12,1.781],[.579,h+.12,1.781],[.579,h+.065,1.414],[-.579,h+.065,1.414]],badge(px,1),(car.paint===0xf4f7ff||car.paint===0xfff4fb||car.paint===0xf5f7ff)&&wing!==1?black:white);
 m.box([0,h+.086,1.856],1.25,.099,.033,carbon,cf);
 m.stamp([0,h+.084,1.876],1.03,.072,frame(),badge(px,2),white);
 if(wing===1||wing===4)m.beam([-.966,h-.151,1.593],[.966,h-.151,1.593],.187,.056,p,paint);
 return rollingModel(gpu,car,axles,m,makeTire(car,lod,shared),shared)
}
function rollingModel(gpu,car,axles,body,wheel,shared){
 // The drive mesh borrows the garage texture. Its owner outlives the race.
 const skin=shared||makeLivery(gpu,car,!!body.rival);
 const shell=gpu.buffer(body),tire=gpu.buffer(wheel);
 return {shell,tire,car,axles,skin,draw(f,spin=0,scale=1,state=null,gear=null){
    if(gpu.uni.vehicle){
      const load=state?.perfect>0?1:state?.boost>0?.78:state?.pad>0||state?.kick>0?.59:0;
      gpu.g.uniform4f(gpu.uni.vehicle,state?.v||0,state?.braking?1:0,load,spin)
    }
    if(gpu.uni.livery)gpu.tex('livery',4,skin);
    gpu.draw(shell,matrix(f,scale));
    let i=0;
    for(const z of axles)for(const dir of [-1,1]){
      const hub=gear?gear[i++]:compose(f,frame([dir*.945*scale,.412*scale,z*scale]));
      const tf=tilted(hub,-spin);
      if(dir<0){tf.r=neg(tf.r);tf.b=neg(tf.b)}
      gpu.draw(tire,matrix(tf,scale))
    }
    if(gpu.uni.vehicle)gpu.g.uniform4f(gpu.uni.vehicle,-1,0,0,0);
 },free(){shell.free();tire.free();if(!shared)gpu.g.deleteTexture(skin)}}
}

// Shared mechanical parts visible in the underside inspection.
function modelUndertray(m,car,lod){
 const steel=0x7b8aa1,dark=0x171c27,nylon=0x343a4e;
 const accent=car.side,linked=car.line;
 const mark=frame(O,X,Z,neg(Y));
 if(!lod&&!m.driving)inspectionHardware(m,car,mark);
 function screw(x,z,r=.049){
   const p=[x,.064,z];
   m.cyl(p,Y,r*1.41,.042,lod?7:16,0x121620,M.rubber);
   if(lod)return;
   m.lathe(p,neg(Y),[[.014,r],[.021,r],[.028,.89*r],[.031,.68*r],[.031,0]],16,silver,M.metal);
   for(let i=0;i<2;i++)m.box([x,.031,z],r*(i?1.19:.276),.005,r*(i?.276:1.19),dark,M.rubber)
 }
 m.box([0,.105,.037],1.113,.042,2.871,nylon,M.carbon);
 m.box([0,.084,.073],.327,.054,1.866,black,M.gun);
 m.box([0,.056,-.316],.22,.014,.368,0x384050,M.gun);
 m.stamp([0,.044,-.321],.187,.078,mark,38,pearl);
 m.box([0,.062,.245],.092,.027,.686,0x373d4e,M.gun);
 for(let d of [-1,1]){
    const b=(x,y,z,w,h,l,c,mat=M.gun)=>m.box([x*d,y,z],w,h,l,c,mat);
    m.cyl([d*.364,.192,-.059],Z,.137,1.319,lod?9:24,accent,M.paint);
    b(.362,.068,-.046,.227,.012,1.314,0x0e1421);
    b(.36,.059,-.042,.182,.016,1.186,tint(accent,.877),M.paint);
    b(.572,.089,-.035,.067,.061,1.823,0x2d354a,M.carbon);
    b(.168,.079,-.045,.075,.089,1.716,0x3b4256);
    b(.452,.08,1.243,.196,.066,.5,0x242b39,M.carbon);
    for(let s of [-1,1]){
      const z=s*1.828;
      const x=1.19;
      screw(d*.534,s*.801,.041);screw(d*x,z,.052);
      if(!lod){
        // Flanged sleeve joins the lower screw to the roller support.
        const height=.143;
        m.cyl([d*x,.078+height*.5,z],Y,.066,height,m.driving?8:14,steel,M.gun);
        m.cyl([d*x,.092,z],Y,.089,.018,m.driving?8:16,linked,M.paint)
      }
      b(.36,.042,s*.504,.181,.012,.042,steel,M.metal);
      b(.34,.037,s*.412,.171,.01,.018,linked,M.paint);
      if(d<0)b(0,.084,s*1.087,1.097,.041,.284,dark);
      b(.433,.055,s*1.091,.195,.038,.174,0x343a44);
      if(!lod){
        m.rod([d*.589,.118,s*.864],[d*x,.142,z],.042,0x353e4d,M.gun,8);
        b(.411,.051,s*.639,.169,.033,.066,0xe6ac4d,M.metal);
        for(let j=0;j<4;j++)b(.447,.035,s*(1.02+.049*j),.16,.02,.013,steel)
      }
    }
    if(!lod){
      for(let j=0;j<7;j++){
        b(.093,.049,.181+j*.059,.046,.022,.034,steel);
        b(.32,.04,-1.243-.041*j,.215,.022,.019,dark)
      }
      b(.372,.047,.018,.067,.011,.534,black);
      b(.369,.039,.043,.018,.006,.39,0xf0d060,M.paint);
      b(.333,.055,.034,.011,.011,1.047,0xffffff,M.paint)
    }
 }
 m.box([0,.062,1.383],.683,.032,.346,0x41475a,M.gun);
 m.stamp([0,.042,1.412],.544,.125,mark,57,0xcbd3e2);
 for(let j=-3;j<=3;j++)m.box([j*.092,.065,1.089],.058,.025,.187,0x141822,M.rubber);
 m.box([0,.066,-1.496],.328,.03,.284,0x222a3b,M.carbon);
 for(let d of [-1,1])m.beam([.123*d,.044,-1.454],[0,.044,-1.584],.029,.021,0xffb72c,M.paint)
}

// Removable cross braces, switch and cell retainers are only large enough
// to resolve in the inspection view. All dimensions are local to the shell.
function inspectionHardware(m,car,mark){
 const nylon=0x2d364c,gasket=0x0c101c,steel=0x8191a7;
 const trim=car.line,ink=trim;
 const back=neg(Y);
 const anchor=(x,y,z,r)=>{
   const p=[x,y,z];
   m.lathe(p,back,[[0,r*1.42],[.012,r*1.4],[.017,r*1.24],[.017,r*.95],[.012,r*.84],[.009,0]],16,steel,M.gun);
   m.cyl([x,y-.015,z],Y,r*.81,.012,6,silver,M.metal);
   m.cyl([x,y-.022,z],Y,r*.451,.003,6,gasket,M.gun)
 };
 const cellLabel=tilted(mark,0,0,PI*.5);
 for(let d of [-1,1]){
   const p=(x,y,z)=>[x*d,y,z];
   // The two cells have their polarity and brass contacts at opposite ends.
   m.box(p(.363,.033,-.022),.124,.009,.438,gasket,M.gun);
   m.stamp(p(.363,.026,-.022),.429,.114,cellLabel,39,pearl);
   for(let s of [-1,1]){
     const tip=p(.362,.031,.586*s);
     m.box(tip,.088,.011,.016,pearl,M.paint);
     if(s===d)m.box(mad(tip,back,.001),.015,.011,.085,pearl,M.paint);
     m.box(p(.358,.037,.697*s),.224,.028,.056,nylon,M.carbon);
     m.box(p(.358,.023,.691*s),.127,.012,.055,s===d?gold:steel,M.metal);
     for(let i=-1;i<=1;i++)m.box(p(.36+i*.032,.015,.691*s),.009,.004,.05,0x263249,M.gun);
     const end=s*1.828;
     const a=p(.563,.128,s*.922),b=p(.922,.126,end-s*.031);
     m.beam(a,b,.065,.036,nylon,M.gun);
     m.beam(mad(a,back,.02),mad(b,back,.02),.015,.005,trim,M.paint);
     m.rod(p(.554,.124,1.312*s),p(.916,.128,end-s*.061),.023,steel,M.metal,8);
     const z=end-s*.052;
     m.box(p(.788,.121,z),.633,.041,.156,carbon,M.carbon);
     m.box(p(.788,.097,z+.057*s),.622,.013,.025,ink,M.paint);
     for(const x of [.578,.786,.995])anchor(d*x,.105,z,.036);
     m.box(p(.503,.071,s*.36),.054,.048,.744,nylon,M.gun);
     for(let i=0;i<3;i++)m.box(p(.506,.043,s*(.526+i*.069)),.067,.011,.033,steel,M.metal);
     anchor(d*.509,.057,s*.173,.032);
     // Housing for the spindle, with a brass bushing centred on the axle.
     const axle=carAxles(car)[s===1?1:0];
     m.box(p(.608,.126,axle),.143,.086,.332,black,M.carbon);
     m.cyl(p(.687,.283,axle),X,.132,.111,20,steel,M.gun);
     m.cyl(p(.689,.283,axle),X,.136,.027,20,gold,M.metal);
     for(let i=-1;i<=1;i++)m.box(p(.609,.075,axle+.091*i),.131,.018,.033,steel,M.metal)
   }
   m.box(p(.202,.054,-.006),.027,.024,1.477,steel,M.metal);
   m.box(p(.143,.028,-.004),.022,.015,1.522,nylon,M.gun);
   anchor(d*.281,.052,1.396,.03);
   anchor(d*.242,.062,-1.269,.04);
   for(let i=0;i<5;i++){
     const x=.224+.048*i;
     m.beam(p(x,.082,-1.547),p(x+.054,.082,-1.359),.025,.022,steel,M.gun)
   }
 }
 // Recessed slide switch and the small grip ridges on the end of the latch.
 m.box([0,.045,-.723],.213,.037,.263,nylon,M.gun);
 m.box([0,.024,-.723],.131,.012,.199,gasket,M.rubber);
 m.box([0,.016,-.769],.109,.016,.098,ink,M.paint);
 for(let i=-1;i<=1;i++)m.box([0,.007,-.769+i*.031],.105,.005,.009,pearl,M.metal);
 for(let i=0;i<4;i++){
   m.box([0,.035,.19+i*.121],.141,.018,.044,0x42516a,M.gun);
   m.box([0,.024,.19+i*.121],.138,.005,.008,steel,M.metal)
 }
}


// Division-specific aero parts follow the painted surface, including the
// open-wheel profiles. Keep the silhouette on distant opponents.
function divisionTrim(m,car,panel,dir,lod){
 const {paint,side,line,family,gen}=car;
 const point=(t,x,y=0)=>panel.point(t,dir*x,y);
 if(family===1){
   const u=gen%2?.61:.73;
   const base=point(3.55,u),tip=point(3.45,u,.065+gen%3*.024);
   const nose=point(1.47,.72,.008),end=point(4.77,.55,.081);
   m.plate([nose,tip,end,point(4.61,.55,.006),base],X,.023,side,M.paint);
   m.beam(nose,tip,.014,.023,line,M.paint);
   m.beam(tip,end,.021,.021,line,M.lamp);
   if(!lod)panel.line([.83,dir*-.58],[3.9,dir*-.66],.008,side,M.paint)
 }else if(family===2){
   // Two curved light strips embedded in the outer skirt.
   for(const q of [.77,.91]){
     let p=point(1.11,q,.008);
     for(let j=1;j<=8;j++){
       const v=point(1.11+j*.379,q-j*.023,.011);
       m.beam(p,v,q>.8?.033:.018,.015,q>.8?side:line,q>.8?M.paint:M.lamp);
       p=v
     }
   }
   m.plate([point(.12,.7),point(.85,.91,.039),point(1.3,.94),point(.9,.7,-.064)],X,.029,side,M.paint)
 }else{
   const wide=car.form!==3&&car.form!==4;
   const q=wide?-.49:.19;
   for(let j=0;j<(wide?3:2);j++){
     const t=1.6+j*.318;
     m.plate([point(t,q-.16),point(t+.094,q-.13,.047),point(t+.167,q+.23,.05),point(t+.093,q+.195)],Y,.019,j===0?line:side,M.paint)
   }
   if(!lod)panel.line([.65,dir*-.81],[3.56,dir*-.78],.008,paint,M.paint)
 }
}
