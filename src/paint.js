// Original liveries, mechanical layouts and performance ratings.
const cars=[
 // Mandarin / international / paint, contrast, pinstripe, anodized alloy / family, wing, canopy, nose length, arch width, scoop / top, launch, handling
 ['赤焰猎隼','BLAZE FALCON',0xe90d16,0xfffaf1,0xffad14,0xe01e23,0,0,0,-.05,1,1,8,8,9],
 ['极川零式','ZERO STRATOS',0xf4f7ff,0x1353df,0xfa2736,0x1674ed,1,1,1,.03,.91,0,8,9,8],
 ['雷霆黄蜂','THUNDER WASP',0xffbe06,0x141521,0xff430b,0xff8700,2,2,2,-.1,1.06,2,9,9,6],
 ['夜航星','NOCTURNE',0x26204b,0x8844fc,0x16ffea,0x9a59ed,3,3,3,.06,.84,1,10,6,8],
 ['深海脉冲','AQUA PULSE',0x05c9c1,0xefffff,0x004684,0x00aecc,1,4,0,.11,.99,2,7,9,10],
 ['炽橙风暴','EMBER STORM',0xff4d0d,0x202336,0xffe92b,0xff5114,4,0,1,-.05,.97,0,9,7,8],
 ['樱吹雪','PETAL RUSH',0xfff4fb,0xfa257d,0x4c1eb4,0xfc4098,5,3,2,.1,1.05,1,7,10,9],
 ['苍穹回声','SKY ECHO',0x055beb,0xf6fcff,0x4bf6ff,0x167aed,0,1,3,-.11,.95,0,9,8,7],
 ['翡翠蝰蛇','JADE VIPER',0x8ada16,0x161e29,0x25ffde,0x83ea14,3,2,0,.02,1,2,8,10,7],
 ['赤铜彗星','COPPER COMET',0x9b2331,0xff9d46,0xffeac7,0xfc762a,2,4,1,.12,.89,1,10,7,6],
 ['银刃回旋','SILVER ARC',0xacb9d0,0x1d335b,0x00e3f6,0x407bea,5,0,3,-.07,.9,0,9,6,10],
 ['曜石幻影','ONYX PHANTOM',0x191829,0xed1544,0xf8ca59,0xf9ba43,4,3,2,-.04,1.04,2,10,8,6]
].map(([cn,en,paint,side,line,alloy,form,wing,glass,nose,arch,scoop,speed,accel,grip],id)=>({id,cn,en,paint,side,line,alloy,form,wing,glass,nose,arch,scoop,speed,accel,grip,no:String(id+1).padStart(2,'0')}));
// Each slot has its own body proportions and paint brief. A pair shares a
// pacing profile so both skill types appear on the same starting grid.
// name, callsign, base, flank, accent, wheel, shell, wing, glass, nose,
// arch scale, intake, top speed, launch, grip
const divisions=[
 ['晚霞掠影','AFTERGLOW',0xff6446,0x331e55,0xffeb65,0xe87039,5,1,1,.08,.97,0,8,9,8],
 ['水银波纹','LIQUID ECHO',0xb7e4fa,0x182748,0x01f6cb,0x25a6c1,1,0,2,.06,1.04,2,7,9,9],
 ['天顶脉冲','ZENITH',0x172057,0x41ecff,0xff4778,0xe5f5ff,3,3,3,-.03,.93,1,9,9,7],
 ['桃色星尘','PEACH DUST',0xff7fac,0x3e1948,0xfaff96,0xffa335,2,4,1,-.02,.94,0,8,8,9],
 ['极昼流星','SOLSTICE',0xf5fff7,0x00787f,0xff620a,0xff821b,0,3,0,-.08,1.04,2,10,8,7],
 ['绯夜弦月','VIOLET CRESCENT',0x7126cc,0x111737,0xff497e,0xd69afe,5,2,3,.01,1.03,1,8,7,10],
 ['蜂巢引擎','HONEYCOMB',0x202031,0xffb20b,0x55ffe7,0xffb702,2,4,2,-.095,1.05,2,9,10,6],
 ['冰柠回旋','LIME TWIST',0xddff0d,0x194150,0x46fff7,0xe1edf7,3,0,0,.09,.94,0,8,9,8],
 ['彗尾白金','PLATINUM',0xf1ece4,0x44324d,0xfab535,0xcca447,4,1,1,.1,1.02,1,10,9,6],
 ['青空潮线','TIDE LINE',0x07a9ed,0xf2fcff,0xfe5b96,0x1264fd,0,2,2,-.04,1.01,0,9,7,9],
 ['磁暴光轮','MAGNETAR',0xca125d,0x1b2141,0xfdff57,0x95c0d0,1,3,3,-.02,1.05,0,9,8,8],
 ['乌金夜曲','DUSK NOIR',0x171c2e,0xecab36,0xffedd4,0xe6a83c,4,4,1,.09,.89,2,7,8,10],
 ['弦外天火','UPDRAFT',0xff4339,0x331d53,0x08f9ec,0x00bec3,0,1,2,.11,.9,1,10,7,8],
 ['玉兰弯月','MOON BLOOM',0xeeeeff,0x9649ca,0x57ffa1,0xb394fc,1,2,3,-.07,.98,1,8,8,9],
 ['破云金羽','SUN PLUME',0xffa100,0x252135,0xffef7b,0xfc6d2a,5,0,1,-.06,.91,0,10,8,7],
 ['霓虹雨幕','RAIN VEIL',0x24334d,0x03eecc,0xf046ac,0x39f1e8,3,3,2,.02,1.06,2,8,7,10],
 ['钴蓝远航','COBALT RUN',0x193abb,0xf19034,0xa7f4ff,0xffb043,4,0,0,-.09,1.06,0,10,9,6],
 ['电离晨星','DAWN ION',0xe5ff77,0x111e37,0xff891d,0x57cee8,2,1,3,.057,.92,1,9,9,7],
 ['峡谷信号','CANYON',0x9f3c1b,0xffc42b,0x09152b,0xe58e22,1,4,0,-.04,1.05,2,9,8,8],
 ['寒潮鲸歌','WHALE SONG',0x0c535b,0xa7f9ff,0xefff2d,0x9eb5bb,4,2,3,.015,.85,0,10,8,7],
 ['海盐苏打','SEA SODA',0x70e5fa,0x262f81,0xff8984,0xeef6ff,0,0,1,.107,.96,2,7,9,10],
 ['羽化繁星','STELLAR',0x854cf9,0xf6dfef,0xf6e823,0xfa779e,2,3,2,.065,.99,1,8,7,10],
 ['碳黑红移','REDSHIFT',0x161923,0xf13644,0xdddce5,0xf9473d,3,4,0,.011,1.05,0,8,9,8],
 ['雨林断电','BLACKOUT',0x0f6740,0xe5f926,0xff8722,0xcad219,5,1,3,-.089,1.01,2,9,8,9],
 ['珊瑚潜流','REEF DRIFT',0xff534a,0xeff5e9,0x00bfa2,0x222d3c,0,4,2,-.077,.99,0,9,7,9],
 ['铜绿极点','PATINA',0xb8c6b3,0x155e6e,0xff7f2d,0xdc7c2e,3,2,1,.12,.97,1,9,9,7],
 ['落日橘子','TANGERINE',0xfda022,0xab2964,0xfaffbf,0xd92354,2,0,0,-.087,1.06,2,8,10,7],
 ['群星引力','STAR WELL',0x0a2851,0x687dff,0x57ffe7,0x3de8c5,5,3,1,.025,.9,0,9,7,9]
];
for(const [cn,en,paint,side,line,alloy,form,wing,glass,nose,arch,scoop,speed,accel,grip] of divisions){
 const id=cars.length;
 const family=id<28?1+id%2:id<30?1:3;
 const gen=id<28?floor((id-12)/2):id<30?30-id:id-22;
 cars.push({id,cn,en,paint,side,line,alloy,form,wing,glass,nose,arch,scoop,speed,accel,grip,family,gen,no:String(id+1)})
}
// The top nine rows of the decal sheet hold four small badges per tile.
// The other seven rows are reserved for full-resolution circuit signs.
const badge=(id,kind)=>id<12?kind*12+id:64+(id-12)*3+kind;
// Paired seasons are independent of the 1-based racing number.
function badgeName(c){
 if(c.family!==1&&c.family!==2)return '';
 if(c.id===28)return 'EX 01';
 if(c.id===29)return 'EX 02';
 return String(c.gen+1).padStart(2,'0')
}
const schemes=[['经典',null],['极光蓝',[0x1364ff,0x0b1738,0x0affeb,0x0a9aff]],['落日金',[0xffb212,0xf43a22,0x231327,0xe8951c]],['极夜黑',[0x191c28,0xfcf8e9,0xff215d,0xfd3a50]],['珠光白',[0xf5f7ff,0x222638,0xeda741,0xf7ad35]]];
function finishCar(car,livery){
 if(!livery)return car;
 const [paint,side,line,alloy]=schemes[livery][1];return {...car,paint,side,line,alloy,roller:side,custom:true}
}
const teamNames=['VOLT','APEX','TURBO','ION','TIDAL','NOVA','SAKURA','AERO','FANG','FORGE','ARC','NIGHT',...divisions.map(row=>row[1].split(' ')[0])];
const trackBrands=['SKY PORT','SAKURA','ABYSS','IGNITION','ORBIT'];
function drawAtlas(){
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
 const c=atlas.getContext('2d');
 function cell(id,draw){
   c.save();
   if(id<36||id>=64){
     const slot=id>=64?id-28:id;
     c.scale(.5,.5);c.translate((slot%8)*512+6,floor(slot/8)*128+4)
   }else c.translate((id%4)*512+6,floor(id/4)*128+4);
   c.beginPath();c.rect(0,0,500,120);c.clip();
   draw();c.restore()
 }
 function word(s,x,y,w,h,ink='#fff',ital=true,face='Arial Black, Arial, sans-serif'){
   c.save();c.translate(x+w*.5,y+h*.5);c.font='1000 112px '+face;c.textBaseline='alphabetic';c.textAlign='center';
   const metrics=c.measureText(s);
   c.transform((w-(ital?h*.18:0))/metrics.width,0,ital?-.22:0,h/86,0,0);
   c.fillStyle=ink;c.fillText(s,0,40);c.restore()
 }
 function slash(x,y,h,col){
   c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x+42,y);c.lineTo(x+10,y+h);c.lineTo(x-32,y+h);c.fill()
 }
 function flag(x,y,n,size){c.fillStyle='#fff';for(let j=0;j<4;j++)for(let i=0;i<n;i++)if(!((j+i)%2))c.fillRect(x+i*size,y+j*size,size+1,size+1)}
 for(const car of cars){
   cell(badge(car.id,0),()=>word(car.no,45,5,410,109));
   cell(badge(car.id,1),()=>{
     slash(40,16,88,'#fff');slash(93,16,88,'#fff');
     word(teamNames[car.id],130,13,355,92)
   });
   cell(badge(car.id,2),()=>word(car.en,14,18,466,82));
 }
 cell(36,()=>{slash(35,9,102,'#fff');slash(88,9,102,'#fff');word('VOLT',130,8,355,101)});
 cell(37,()=>word('TWIN  MOTOR',18,19,464,85));
 cell(38,()=>word('4WD',27,9,430,101));
 cell(39,()=>word('POWER  CELL',10,18,480,80));
 cell(40,()=>{flag(5,8,4,25);flag(395,8,4,25);word('START',110,19,280,84)});
 cell(41,()=>{flag(5,8,4,25);flag(395,8,4,25);word('FINISH',110,19,280,84)});
 cell(42,()=>{word('VOLT',16,14,257,89);word('4WD',271,14,215,89,'#ffd420')});
 cell(43,()=>{word('FINAL LAP',14,16,467,84,'#ffe632')});
 for(let j=0;j<5;j++)cell(44+j,()=>word(trackBrands[j],20,16,460,86));
 for(let j=0;j<2;j++)cell(49+j,()=>{
   if(j){c.translate(500,0);c.scale(-1,1)}
   c.fillStyle='white';
   for(let i=0;i<5;i++){let x=i*99;c.beginPath();c.moveTo(x,7);c.lineTo(x+48,7);c.lineTo(x+92,60);c.lineTo(x+48,113);c.lineTo(x,113);c.lineTo(x+43,60);c.fill()}
 });
 cell(51,()=>word('JUMP',54,11,400,95));cell(52,()=>word('NITRO',19,12,455,94));
 cell(53,()=>word('DRIFT',20,11,455,97));cell(54,()=>word('VOLT RACING',16,12,465,93));
 cell(55,()=>word('BOOST',24,13,456,94));
 cell(56,()=>word('ENERGY',23,13,453,89));cell(57,()=>word('VOLT 4WD',14,17,462,88));
 cell(58,()=>word('SHORT CUT',12,17,474,86));
 cell(59,()=>word('CHARGE',12,14,473,94));
 cell(60,()=>word('?',92,9,303,102));cell(61,()=>word('01 / 03',24,12,447,90));
 cell(62,()=>word('02 / 03',24,12,447,90));cell(63,()=>word('03 / 03',24,12,447,90));
 return atlas
}
