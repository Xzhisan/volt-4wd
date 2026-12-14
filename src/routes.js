// Hand-plotted control points are converted to metres of arc length. Each
// circuit has its own elevation, banking, jump bridges and rideable overpasses.
const tracks=[
 {name:'霓虹天港',en:'NEON SKYPORT',zone:'夜港 · 双层螺旋',length:3660,level:1,icon:'port',
  words:'在摩天轮旁爬上双层回旋坡，从空港的灯海上空飞过。',
  low:0xf68b95,mid:0x455ba0,high:0x091134,sunTint:0xffc1ad,sun:[-.31,.29,-1],
  primary:0x27e9ff,secondary:0xff337c,ambient:0x666988,fog:0x9d94ba,deck:0x424f69,far:575,base:-118,
  controls:[[0,0,0],[0,7,-228,51],[143,20,-240,62],[170,40,-357,54],[307,52,-345],[419,68,-253],[389,83,-52,53],[163,87,-119,59],[146,69,-252,49],[256,53,-256],[456,19,-231],[596,-12,-234],[697,-28,-150,64],[568,-27,-53,51],[680,-21,81,40],[390,45,17],[275,78,94],[247,109,275,54],[368,114,275],[555,88,242,42],[567,59,341,41],[274,-18,412],[165,-24,229,49],[67,-16,315,44],[0,-8,173,71],[0,0,87]],
  flights:[[0.363,72,11],[0.6972,93,14]],tunnels:[[.486,.552]],arches:[[.073,.13],[.848,.911]]},
 {name:'绯樱神道',en:'SAKURA RUSH',zone:'花海 · 千本鸟居',length:3980,level:2,icon:'petal',
  words:'钻过朱红鸟居与飞舞的樱花，沿山腰越过红桥和瀑布。',
  low:0xffbd96,mid:0xf67697,high:0x4b499f,sunTint:0xffbb62,sun:[.24,.25,-1],
  primary:0xffbd57,secondary:0xff4985,ambient:0x967e91,fog:0xf5b6b3,deck:0x735976,far:520,base:-131,
  controls:[[0,0,0],[0,2,-157,86],[-213,36,-274,45],[-108,67,-362,47],[-241,91,-508,42],[62,110,-476],[137,119,-486],[302,127,-580],[474,101,-539,69],[495,41,-335,43],[301,-2,-315],[138,-24,-321],[26,-43,-292,44],[44,-50,-188,48],[265,-32,-190],[424,5,-203,45],[464,33,-56,49],[236,57,-49,42],[224,75,136,47],[93,84,155,53],[102,91,14,39],[-31,62,45],[-176,29,73],[-249,6,160,68],[-163,-19,278,46],[-32,-8,184],[0,0,96]],
  flights:[[0.2457,69,10],[0.4291,95,17],[0.6558,80,12]],tunnels:[[.312,.363],[.822,.874]],arches:[[.036,.109],[.544,.622],[.913,.968]]},
 {name:'蓝渊回廊',en:'ABYSS CIRCUIT',zone:'深海 · 水晶隧道',length:4330,level:3,icon:'reef',
  words:'从水晶礁顶俯冲入海沟，穿过水母群和发光的玻璃回廊。',
  low:0x12658e,mid:0x029bb6,high:0x73eff0,sunTint:0x61fbff,sun:[-.32,.72,-1],
  primary:0x5dffd9,secondary:0xeb5fff,ambient:0x547890,fog:0x147ca3,deck:0x33476b,far:455,base:-245,
  controls:[[0,0,0],[0,7,-178,57],[197,30,-226,50],[92,9,-356,44],[236,-31,-551,52],[-7,-80,-569],[-207,-125,-562],[-272,-147,-405,75],[-197,-166,-236,49],[-46,-160,-336,49],[19,-132,-252,39],[37,-96,-466,49],[-164,-54,-595],[-335,-9,-518],[-367,22,-286,56],[-269,39,-145,39],[-126,44,-151],[87,72,-181],[318,56,-112,43],[181,19,-21,42],[302,-17,103,37],[45,-64,112],[-62,-88,222],[-212,-95,272],[-310,-85,222,44],[-239,-52,70,46],[-134,-38,117],[-42,-17,142,38],[0,-5,62],[0,-1,34]],
  flights:[[0.168,92,13],[0.614,103,16],[0.844,73,13]],tunnels:[[.055,.12],[.261,.412],[.665,.74]],arches:[[.473,.547],[.915,.965]]},
 {name:'熔核工厂',en:'IGNITION WORKS',zone:'熔炉 · 反向发卡弯',length:4660,level:4,icon:'forge',
  words:'贴着熔炉切过发卡弯，在巨型涡轮与熔岩瀑布间连续飞跃。',
  low:0xff8348,mid:0x88344c,high:0x1b1533,sunTint:0xff510c,sun:[.2,.27,-1],
  primary:0xff9c15,secondary:0xff3923,ambient:0x856676,fog:0xd26952,deck:0x504758,far:520,base:-167,
  controls:[[0,0,0],[0,0,-178,46],[-188,39,-262,49],[-185,83,-430],[-154,94,-555,43],[26,102,-534,49],[-79,-26,-323,60],[61,-59,-263,42],[-115,-84,-72,37],[199,-83,-38],[307,-54,-157,46],[165,-6,-298,51],[157,26,-457],[272,62,-542],[493,117,-463,53],[468,119,-301,46],[261,94,-342,40],[261,52,-196,40],[483,15,-226,38],[468,-16,-104,36],[324,-39,-122,39],[301,-44,-13,38],[559,-67,22,43],[539,-69,269,59],[367,-35,322],[229,17,190],[100,45,175,56],[94,44,323,36],[-95,16,304],[-144,-12,206,54],[-103,-16,133],[-24,-2,85]],
  flights:[[0.0856,71,10],[0.2811,90,15],[0.4605,83,14],[0.8185,96,18]],tunnels:[[.175,.229],[.385,.425],[.674,.728]],arches:[[.025,.069],[.882,.957]]},
 {name:'星环引力',en:'ORBITAL ZERO',zone:'外太空 · 360° 大回环',length:5020,level:5,icon:'ring',
  words:'向着行星冲进垂直回环，驶过倒悬的引力桥，完成最长的飞跃。',
  low:0x67428f,mid:0x352363,high:0x080f2c,sunTint:0xff9bd4,sun:[-.4,.32,-1],
  primary:0x72cdff,secondary:0xf437fc,ambient:0x65659b,fog:0x655593,deck:0x383362,far:675,base:-310,
  controls:[[0,0,0],[0,0,-117],[0,0,-249]],
  flights:[[0.1831,100,15],[0.5687,121,22],[0.8321,109,19]],tunnels:[[.326,.411],[.87,.916]],arches:[[.032,.064],[.146,.177],[.608,.695]]}
];
{
 const t=tracks[4];t.loopStart=t.controls.length-1;
 for(let i=1;i<=28;i++){
   const q=i*TAU/28;
   t.controls.push([50*(q-sin(q))/TAU,95*(1-cos(q)),-249-95*sin(q)])
 }
 t.loopEnd=t.controls.length-1;
 t.controls.push([50,0,-463,65],[248,-31,-527],[412,-62,-533],[556,-85,-437,47],[441,-77,-285,41],[285,-38,-377,42],[190,-6,-205,56],[230,42,-64],[364,91,-13],[572,126,-90,45],[493,118,211,53],[330,89,101,45],[215,71,219,39],[160,64,119],[42,64,38],[-92,47,4],[-266,-42,-60,61],[-259,-76,-283,48],[-113,-95,-180,41],[-71,-104,-402,44],[-274,-116,-444,39],[-227,-105,-584,52],[71,-89,-513,51],[139,-94,-342],[-27,-47,-202],[-191,39,-99],[-271,115,35,51],[-111,115,88,43],[-143,91,223,41],[-5,24,182,57],[0,3,75]);
}
// Two original courses. The double vertical loop crosses sideways between
// its feet, so the climbing and descending rails never occupy the same lane.
{
 const dragon={name:'雷龙双环',en:'THUNDER COILS',zone:'雷云 · 连续双回环',length:5180,level:5,icon:'bolt',
   words:'穿过雷龙的钢翼，连上两座直立回环。出环后可走侧道切入山脊。',
   low:0xfca261,mid:0x665eb0,high:0x142665,sunTint:0xffeb9b,sun:[.45,.29,-1],
   primary:0xffda38,secondary:0x21e8ff,ambient:0x797aad,fog:0xb993bc,deck:0x444862,far:653,base:-167,
   controls:[[0,0,0],[0,0,-108],[0,0,-235]],rings:[],
   flights:[[.2861,80,11],[.4969,94,18],[.8334,77,14]],tunnels:[[.586,.623]],arches:[[.148,.166],[.399,.421],[.684,.709],[.948,.985]]};
 const loop=(radius,stagger)=>{
   const line=dragon.controls,j=line.length-1,[x,y,z]=line[j];
   for(let i=1;i<=40;i++){
     const q=i*TAU/40;
     line.push([x+stagger*(q-sin(q))/TAU,y+radius*(1-cos(q)),z-radius*sin(q)])
   }
   dragon.rings.push([j,line.length-1])
 };
 loop(94,53);dragon.controls.push([53,0,-354],[53,0,-503]);loop(68,47);
 dragon.controls.push([100,0,-661,56],[307,12,-740,52],[448,35,-605,49],[306,53,-498,40],[437,64,-379,48],[579,103,-498,51],[719,121,-367,63],[623,95,-172,55],[380,63,-192],[242,15,-143,62],[341,-29,45,44],[532,-46,-50,48],[660,-72,112,59],[543,-81,260,54],[381,-26,189,48],[246,27,328,49],[97,77,204,45],[-93,117,245,61],[-189,75,64],[-341,3,-51,56],[-309,-34,-304,51],[-184,-59,-165,42],[-182,-36,76,57],[-22,-5,133,61],[0,0,71]);
 tracks.push(dragon)
}
{
 const falls={name:'碧潮飞峡',en:'TIDAL CASCADE',zone:'峡湾 · 盘旋落瀑',length:5390,level:5,icon:'wave',
   words:'从风车群中冲进螺旋瀑布，贴着峡谷急降，再沿水坝飞跃上层。',
   low:0xb2e6df,mid:0x3abed0,high:0x195cae,sunTint:0xfff7c3,sun:[-.45,.53,-1],
   primary:0x38ffd0,secondary:0xff8559,ambient:0x829fba,fog:0x96d6d7,deck:0x465d73,far:601,base:-246,
   controls:[[0,0,0],[0,12,-172,64],[-161,43,-271,48],[-29,79,-390,51],[-143,117,-543,56],[86,141,-655,64],[261,152,-655]],
   flights:[[.1032,78,11],[.2534,81,13],[.6698,92,17],[.8941,102,18]],tunnels:[[.188,.215],[.765,.798]],arches:[[.03,.085],[.38,.423],[.57,.612],[.921,.961]]};
 // Descend one full revolution with a landing 120 metres below the entry.
 for(let j=1;j<=40;j++){
    const h=j/40,q=h*TAU;
    falls.controls.push([261+112*sin(q),152-120*h,-543-112*cos(q)])
 }
 falls.controls.push([499,20,-655,66],[636,-28,-497,54],[428,-78,-362,50],[556,-122,-233,47],[727,-148,-349,46],[798,-118,-142,56],[696,-88,12,47],[523,-59,-84,46],[379,-37,76,48],[224,14,-55,48],[135,66,96,55],[232,101,252],[476,123,276,65],[552,93,439,43],[301,35,431],[45,-55,257],[-198,-90,216,65],[-336,-104,34,45],[-217,-71,-156,54],[-355,-39,-314,49],[-471,-4,-135,54],[-449,29,119,55],[-287,38,358,77],[-92,20,351,62],[0,5,165],[0,0,75]);
 tracks.push(falls)
}
// A long-course section is specified in its own coordinates. The straight
// 95 m tangents at each end carry a symmetric three-way fan. Between them
// the centre, left and right curves are designed independently in 3-D.
function setLeg(meta,A,B,bends,left,right,centre){
 const length=hypot(B[0]-A[0],B[2]-A[2]);
 const along=[(B[0]-A[0])/length,(B[1]-A[1])/length,(B[2]-A[2])/length];
 const across=[-along[2],0,along[0]];
 const point=(s,x=0,h=0)=>mad(mad(mad(A,along,s*length/1200),across,x),Y,h);
 const row=(s,x,y,r)=>[...point(s,x,y),r];
 meta.controls.push(A,point(86),...bends.map(v=>row(...v)),point(1114),B);
 meta.legs.push({A,B,point,left,right,centre})
}
{
 const sky={name:'金乌天阙',en:'SOLAR ATELIER',zone:'云巅 · 日轮天宫',length:10480,level:6,icon:'sun',
  words:'沿日轮倒悬，穿梭四座天宫。靠两侧走飞桥，居中可借连漂补氮气。',
  low:0xffdcad,mid:0xfc9077,high:0x37378f,sunTint:0xffdb7a,sun:[.24,.24,-1],
  primary:0xffcf44,secondary:0x37ecff,ambient:0x967ca1,fog:0xfde1df,deck:0x6f5266,far:665,base:-420,
  controls:[[0,0,0],[0,0,-134],[0,0,-273]],legs:[],rings:[],
  flights:[[1829/10480,109,19],[2512/10480,84,16],[3977/10480,97,20],[4892/10480,82,17],[6029/10480,101,18],[7503/10480,94,17],[8876/10480,108,19],[9702/10480,87,16]],
  arches:[[.008,.015],[.262,.286],[.495,.531],[.694,.706],[.812,.827],[.959,.985]],
  tunnels:[[.132,.151],[.403,.426],[.624,.646],[.781,.802]]};
 const p=sky.controls;
 for(let i=1;i<=44;i++){
   const t=i*TAU/44;p.push([60*(t-sin(t))/TAU,113*(1-cos(t)),-273-113*sin(t)])
 }
 sky.rings.push([2,p.length-1]);p.push([60,0,-411]);
 setLeg(sky,[60,0,-534],[60,144,-1720],
   [[168,0,5,66],[301,151,55,43],[437,-122,18,51],[567,-38,-48,52],[667,155,-29,48],[875,-158,53,53],[1037,0,8,54]],
   ['鸣钟栈道','百钟齐鸣','bells'],['金羽飞桥','金羽焚空','soar'],'鼓楼回廊');
 // Towering chicane winding up through the cloud shelf.
 p.push([60,153,-1925,68],[-126,178,-2099,64],[64,214,-2242,62],[249,231,-2072,51],[398,235,-2197,49]);
 setLeg(sky,[566,226,-2197],[1780,28,-2197],
   [[155,0,-7,59],[333,-163,-26,58],[516,114,10,51],[389,174,-49,36],[715,202,-88,68],[813,-66,-47,40],[951,91,15,42],[1040,0,6,52]],
   ['云灯长街','万灯浮空','petals'],['赤曜龙脊','赤龙穿云','thunder'],'日晷盘道');
 p.push([1969,-1,-2197,81],[2107,-29,-2023,73],[2277,-89,-2137,62],[2391,-134,-1970,69],[2234,-165,-1866,46],[2220,-173,-1756,69]);
 setLeg(sky,[2220,-178,-1606],[2220,-62,-374],
   [[164,0,0,59],[318,-153,-39,58],[493,171,-70,49],[637,-67,11,43],[752,81,59,52],[925,-130,19,52],[1039,0,0,62]],
   ['琉璃天梯','虹镜流光','warp'],['扶桑回廊','金叶风暴','petals'],'星斗阶梯');
 // Tight climbing bends lead to the upper level.
 p.push([2220,-22,-175,73],[2385,9,-7,59],[2230,52,134,64],[1977,80,224,58],[2039,104,64,52],[1891,127,83,69]);
 setLeg(sky,[1715,139,83],[490,-64,83],
   [[146,0,-6,54],[292,139,15,44],[439,-137,-4,45],[561,87,38,51],[744,-131,19,53],[915,125,-52,43],[1040,0,-4,51]],
   ['日冕弧桥','日冕喷流','eruption'],['天枢裂隙','天门旋开','warp'],'焰心御道');
 p.push([306,-91,83,47],[145,-111,-103,45],[-122,-106,-84,57],[-217,-83,80,52],[-118,-58,317,69],[0,-18,246,59],[0,0,97]);
 tracks.push(sky)
}
{
 const ice={name:'极夜星陨',en:'POLAR PARALLAX',zone:'冰原 · 五芒星轨',length:11480,level:7,icon:'ice',
   words:'五段星轨交叠穿行。贴着极光滑过冰锋，再绕入冰海下方的深井。',
   low:0x88cdeb,mid:0x2a427a,high:0x060c32,sunTint:0xafede9,sun:[-.55,.21,-1],
   primary:0x74ffdd,secondary:0xc076ff,ambient:0x718bba,fog:0x6998ce,deck:0x36415e,far:718,base:-452,
   controls:[],legs:[],flights:[[1186/11480,84,16],[2023/11480,97,20],[3143/11480,82,17],[3915/11480,101,18],[5473/11480,94,17],[6571/11480,108,19],[7201/11480,87,16],[9217/11480,104,22],[9796/11480,88,14],[10982/11480,109,19]],
   arches:[[.043,.068],[.138,.159],[.291,.304],[.365,.391],[.545,.562],[.663,.687],[.742,.774],[.879,.913]],
   tunnels:[[.074,.091],[.226,.248],[.431,.456],[.653,.68],[.733,.759],[.883,.907]]};
 const radius=1210,vertices=Array.from({length:5},(_,i)=>[radius*sin(i*.4*TAU),0,-radius*cos(i*.4*TAU)]);
 const corners=vertices.map((a,i)=>{
   const b=vertices[(i+1)%5],dir=unit(sub(b,a)),across=[-dir[2],0,dir[0]],y=[12,34,252,239,-192][i];
   const at=(s,x=0,delta=0)=>mad(mad(mad(a,dir,s),across,x),Y,y+delta);
   return {at,a,b,dir,across,y,A:at(534),B:at(dist(a,b)-534)}
 });
 const turns=[
    [[164,0,0,52],[307,139,11,41],[434,-162,-36,49],[573,101,13,46],[737,-66,35,51],[809,149,49,43],[1035,0,0,64]],
    [[154,0,0,47],[361,-170,24,57],[529,107,-17,51],[429,187,-34,37],[744,187,-24,53],[881,-165,18,47],[1046,0,0,51]],
    [[166,0,0,51],[306,157,-18,44],[438,-94,23,42],[555,146,-17,44],[729,-155,-29,51],[912,127,8,46],[1045,0,0,50]],
    [[157,0,0,55],[317,-146,16,53],[502,167,-18,55],[660,-99,-29,41],[785,119,26,44],[970,-77,-6,46],[1045,0,0,53]],
    [[158,0,0,59],[315,167,23,59],[467,-104,49,48],[615,144,25,55],[776,-91,-11,46],[867,88,10,47],[1042,0,0,58]]
 ];
 const pairs=[
   [['极昼浮桥','极光垂幕','sweep'],['鲸歌海床','冰鲸洄游','breach'],'星尖崖道'],
   [['彗尾磁轨','彗核掠过','meteor'],['蓝冰断峡','冰壁崩解','rockfall'],'冰针长坡'],
   [['雪暴边界','白夜雪幕','vent'],['霜羽翼桥','霜羽展翼','soar'],'星云坡道'],
   [['脉冲冰井','磁暴脉冲','thunder'],['虹晶长廊','晶塔共鸣','chime'],'月面梯田'],
   [['静海暗流','暗流荧光','blackout'],['月蚀棱镜','月环散射','meteor'],'极点天路']
 ];
 const p=ice.controls;
 // Independent approaches at different heights turn the projected star
 // into five overpasses. The southern crossing drops through a spiral.
 for(let i=0;i<5;i++){
   const here=corners[i],next=corners[(i+1)%5],{at,A,B,b,a,y}=here;
   const last=dist(a,b),rise=next.y-y;
   if(i===0)p.push(at(239),at(378));
   setLeg(ice,A,B,turns[i],...pairs[i]);
   const from=(d,x,h,r)=>[...at(last-d,x,h*rise),r],to=(d,x,h,r)=>[...next.at(d,x,(h-1)*rise),r];
   if(i===0)p.push(from(370,0,.04,61),from(184,-139,.24,63),from(-1,14,.43,47),to(163,-38,.7,51),to(354,0,.91,79));
   if(i===1)p.push(from(371,0,.081,51),from(246,-184,.23,51),from(19,-116,.399,64),to(-63,-66,.57,56),to(159,-48,.76,77),to(338,0,.923,59));
   if(i===2)p.push(from(371,0,.082,60),from(148,-135,.21,52),from(97,14,.45,41),to(-71,-36,.51,56),to(95,-175,.78,59),to(351,0,.9,71));
   if(i===3){
     p.push(from(345,0,.082,53));
     // One whole turn on a descending helix, then a low hairpin.
     for(let j=0;j<=40;j++){
       const t=j/40,q=t*TAU;
       p.push(at(last-245+124*sin(q),-124*(1-cos(q)),rise*(.156+.53*t)))
     }
     p.push(from(-9,0,.799,70),to(147,-91,.882,57),to(381,0,.981,71))
   }
   if(i===4)p.push(from(343,0,.104,63),from(230,-172,.293,49),from(29,-125,.567,62),to(-93,-115,.79,56),to(102,0,.974,49))
 }
 tracks.push(ice)
}

tracks.forEach((a,i)=>{a.id=i;a.number='0'+(i+1);a.css='#'+a.primary.toString(16).padStart(6,'0')});
const lanes=[-4.6,0,4.6],railLimit=5.96;
function between(t,spans){return spans.some(s=>t>=s[0]&&t<s[1])}
function easedTurns(points){
 // The optional fourth coordinate is the desired turn radius. Round a
 // waypoint with a tangent circular arc in 3D, preserving the two grades.
 // Divide short approaches between neighbouring arcs before sampling.
 const n=points.length,get=i=>points[mod(i,n)];
 const plan=points.map((b,i)=>{
    const a=get(i-1),c=get(i+1),u=unit(sub(b,a)),v=unit(sub(c,b)),q=clamp(dot(u,v),-1,1);
    const angle=Math.acos(q),normal=unit(mad(v,u,-q)),trim=b[3]&&angle>.035?b[3]*tan(angle/2):0;
    return {u,angle,normal,trim}
 });
 for(let i=0;i<n;i++){
   const p=plan[i],q=plan[(i+1)%n],gap=dist(get(i),get(i+1));
   const ratio=(gap-8)/(p.trim+q.trim||1);
   if(ratio<1){p.trim*=ratio;q.trim*=ratio}
 }
 const out=[];
 points.forEach((b,i)=>{
    const {u,angle,normal,trim}=plan[i];
    if(!trim){out.push(b.slice(0,3));return}
    const r=trim/tan(angle/2),start=mad(b,u,-trim),steps=ceil(angle/.33);
    for(let j=0;j<=steps;j++){
       const a=angle*j/steps;
       out.push(mad(mad(start,u,r*sin(a)),normal,r*(1-cos(a))))
    }
 });
 return out
}
class Route {
 constructor(meta){
   this.meta=meta;this.length=meta.length;this.reverse=false;
   const nodes=easedTurns(meta.controls),n=nodes.length,get=i=>nodes[mod(i,n)];
   const raw=[{p:nodes[0],s:0,k:0}];let total=0;
   for(let j=0;j<n;j++){
     const a=get(j-1),b=get(j),c=get(j+1),d=get(j+2);
     const width=dist(b,c),ab=dist(a,b),cd=dist(c,d);
     const ta=mul(sub(c,a),width/(ab+width)),tb=mul(sub(d,b),width/(cd+width));
     const parts=max(32,ceil(width*1.5));
     for(let u=1;u<=parts;u++){
       const t=u/parts,t2=t*t,t3=t2*t;
       const p=add(lerp(b,c,3*t2-2*t3),add(mul(ta,t3-2*t2+t),mul(tb,t3-t2)));
       total+=dist(raw[raw.length-1].p,p);raw.push({p,s:total,k:j+t})
     }
   }
   const scale=meta.length/total;this.scale=scale;
   this.flights=meta.flights.map(([t,span,height])=>({s:round(t*meta.length),span,height}));
   this.frames=[];this.low=1e6;this.high=-1e6;this.loop=[-1,-1];this.loops=[];
   let k=1;
   for(let i=0;i<meta.length;i++){
     const s=i/scale;
     while(k+1<raw.length&&raw[k].s<s)k++;
     const r0=raw[k-1],r1=raw[k],p=mul(lerp(r0.p,r1.p,(s-r0.s)/(r1.s-r0.s)),scale);
     const loop=meta.id===4?r1.k>=meta.loopStart-.02&&r1.k<=meta.loopEnd+.02:
         !!meta.rings?.some(pair=>r1.k>=pair[0]-.02&&r1.k<=pair[1]+.02);
     if(loop){
       if(!this.frames[i-1]?.loop)this.loops.push([i,i]);
       this.loops[this.loops.length-1][1]=i;this.loop=this.loops[0]
     }
     this.low=min(p[1],this.low);this.high=max(p[1],this.high);
     this.frames.push({p,loop})
   }
   const at=i=>this.frames[mod(i,meta.length)];
   // Ease the transition from the approach into a circular arc. A
   // continuous direction and roll keep successive reversals readable.
   const points=this.frames.map(q=>q.p);
   for(let i=0;i<meta.length;i++){
      let p=O,weight=0;
      for(let k=-13;k<=13;k++){
        const w=14-abs(k);
        p=mad(p,points[mod(i+k,meta.length)],w);weight+=w
      }
      this.frames[i].p=mul(p,1/weight)
   }
   for(let i=0;i<meta.length;i++){
     const q=at(i),b=q.b=unit(sub(at(i-1).p,at(i+1).p));
     q.r=q.loop?unit(sub(X,mul(b,dot(b,X)))):unit(cross(Y,b));q.u=cross(b,q.r);
   }
   const rawBank=[];
   for(let i=0;i<meta.length;i++){
     const q=at(i);q.bend=dot(sub(at(i-8).b,at(i+8).b),q.r)/16;
     rawBank.push(-clamp(q.bend*25,-.63,.63))
   }
   for(let i=0;i<meta.length;i++){
     const q=at(i);let a=0;
     for(let j=-30;j<=30;j+=2)a+=rawBank[mod(i+j,meta.length)]/31;
     if(meta.id===4)a+=TAU*step(.365,.434,i/meta.length);
     q.bank=a;
     q.r=rotate(q.r,q.b,a);q.u=cross(q.b,q.r);
   }
   // Three reachable lane changes per vertical loop. The shorter loop
   // has more than 100 metres between timing strips.
   this.relays=this.loops.flatMap(([entry,exit],j)=>[.217,.509,.813].map((u,i)=>({
     s:round(mix(entry,exit,u)),id:3*j+i,index:i,side:(i+j)%2?1:-1,
     ink:(i+j)%2?0x28e6ff:0xffb928
   })));
   this.pads=[];this.pickups=[];this.dangers=[];
   this.planDrifts();
   for(let i=0;i<11+meta.id*2;i++){
     const s=105+i*(meta.length-244)/(10+meta.id*2);
     if(!this.jumpAt(s,68)&&!this.nearLoop(s,15)){
       this.pads.push({s:round(s),x:lanes[[1,2,0,2,1,0,1,2,1,0,1,0][(i+meta.id)%12]],width:3.72,len:13.5});
     }
   }
   for(let a of this.flights)this.pads.push({s:a.s-31,x:0,width:13.2,len:12});
   for(let i=0;i<10+meta.id;i++){
     const s=round(183+i*(meta.length-350)/(9+meta.id));
     if(!this.jumpAt(s,47))this.pickups.push({s,seed:i})
   }
   for(let k=0;k<this.flights.length;k++){
     const a=this.flights[k];
     this.dangers.push([a.s-6,a.s+a.span+12]);
   }
   this.elevation=round(this.high-this.low);
   linkDetours(this);
   this.plan=this.frames.filter((_,i)=>!(i%12)).map(a=>[a.p[0],a.p[2]]);
 }
 planDrifts(){
   // Use a single map for the deck lights, HUD, AI and scoring. Debounce
   // sub-car-length curvature spikes before grouping consecutive bends.
   const n=this.length,at=i=>this.frames[mod(i,n)],turns=new Int8Array(n);
   for(let i=0;i<n;i++){
     const m=(at(i-4).bend+at(i).bend+2*at(i+8).bend+at(i+16).bend)/5;
     if(abs(m)>=.00286&&i>24&&i<n-21&&!this.jumpAt(i)&&!this.nearLoop(i,6))turns[i]=Math.sign(m)
   }
   const chunks=(fn)=>{
     for(let lo=0,end;lo<n;lo=end){
       end=lo+1;while(end<n&&turns[end]===turns[lo])end++;
       fn(lo,end,turns[lo])
     }
   };
   chunks((start,end,sign)=>{
     if(!sign)return;
     let sweep=0;
     for(let i=start;i<end;i++)sweep+=abs(at(i).bend)*(at(i).metre||1);
     if(end-start<21||sweep<.32)turns.fill(0,start,end)
   });
   chunks((start,end,sign)=>{
     if(!sign&&start>0&&end<n&&end-start<31&&turns[start-1]===turns[end])turns.fill(turns[end],start,end)
   });
   this.drifts=[];this.turns=turns;
   chunks((start,end,dir)=>{
     if(!dir)return;
     const size=end-start,apex=Array.from({length:size},(_,u)=>abs(at(start+u).bend));
     const peak=max(...apex);
     let angle=0;
     for(let i=start;i<end;i++){
       const a=at(i).b,b=at(i+1).b;
       angle+=dir*atan2(a[0]*b[2]-a[2]*b[0],a[0]*b[0]+a[2]*b[2])
     }
     const degrees=round(angle/RAD);
     const kind=degrees>=135&&peak>.016?'发卡弯':degrees>=72&&peak>.013?'急弯':'弯';
     const section={start,end,dir,size,peak,degrees,kind,apex:start+apex.indexOf(peak),id:this.drifts.length};
     this.drifts.push(section);
     for(let i=start;i<end;i++)this.frames[i].sector=section
   });
   let next=this.drifts[0];
   for(let i=n-1;i>=0;i--){
     const q=this.frames[i];
     if(q.sector)next=q.sector;
     q.upcoming=next;
     // Lateral load takes effect on turn-in, not on long shallow sweeps.
     // Sample both local curvature and the first 18 m of the approach.
     let pressure=0;
     for(let j=0;j<=18;j+=3){
       const k=at(i+j);
       if(!k.sector)continue;
       const curvature=abs(k.bend);
       const load=.22*step(.0038,.011,curvature)+.78*step(.007,.023,curvature);
       const weight=.74+.26*step(45,132,k.sector.degrees);
       pressure=max(pressure,load*weight*(1-j/43))
     }
     q.pressure=pressure
   }
 }
 junction(s,extra=0){
   return this.forks.find(g=>abs(s-g.start)<g.open+extra||abs(s-g.end)<g.merge+extra)
 }
 pressure(s){return this.frames[floor(mod(s,this.length))].pressure}
 driftAt(s){return this.turns[floor(mod(s,this.length))]}
 nearLoop(s,margin=0){return this.loops.some(pair=>s>=pair[0]-margin&&s<=pair[1]+margin)}
 jumpAt(s,margin=0){
   s=mod(s,this.length);
   return this.flights.find(a=>s>=a.s-margin&&s<=a.s+a.span+margin)
 }
 gap(s){const a=this.jumpAt(s);return a&&s>a.s+2&&s<a.s+a.span-3}
 at(s){
   s=mod(s,this.length);const i=floor(s),q=this.frames[i],v=this.frames[(i+1)%this.length],t=s-i;
   if(t<.0001)return q;
   const b=unit(lerp(q.b,v.b,t)),r=unit(lerp(q.r,v.r,t));
   return {p:lerp(q.p,v.p,t),r,u:cross(b,r),b,bend:mix(q.bend,v.bend,t),bank:mix(q.bank,v.bank,t),loop:q.loop}
 }
 bend(s){return this.frames[floor(mod(s,this.length))].bend}
 danger(s){s=mod(s,this.length);return this.dangers.some(([a,b])=>a<=s&&s<=b)}
 surface(s){
   const f=this.at(s),a=this.jumpAt(s,20);
   if(!a)return f;
   const x=mod(s,this.length)-a.s;
   if(x>=0&&x<=a.span)return {...f,p:mad(f.p,f.u,2.3)};
   const u=x<0?x:a.span-x;
   const h=2.3*step(-20,0,u);
   return {...f,p:mad(f.p,f.u,h)}
 }
 airborne(s){
   const j=this.jumpAt(s);if(!j)return null;
   const t=(mod(s,this.length)-j.s)/j.span;
   return {t,h:2.3+4*j.height*t*(1-t),angle:Math.atan(4*j.height*(1-2*t)/(j.metres||j.span)),j}
 }
}
// Only keep the most recent playable circuit in memory. The picker uses
// small route outlines generated at build time, never nine full 3-D roads.
let roadCache;
function getRoute(index,back=false){
 if(roadCache?.meta.id===index&&roadCache.reverse===back)return roadCache;
 const forward=roadCache?.meta.id===index&&!roadCache.reverse?roadCache:new Route(tracks[index]);
 roadCache=back?reversedRoute(forward):forward;
 return roadCache
}
function traceMap(ctx,route,w,h,pad=9){
  const x=route.plan.map(p=>p[0]),z=route.plan.map(p=>p[1]),n=x.length;
  for(const g of route.branches)for(let s=g.start;s<g.end;s+=8){const p=g.path.frames[s].p;x.push(p[0]);z.push(p[2])}
  const dx=max(...x)-min(...x),dy=max(...z)-min(...z),k=min((w-pad*2)/dx,(h-pad*2)/dy);
  const tx=(w-dx*k)/2-min(...x)*k,ty=(h-dy*k)/2-min(...z)*k;
  ctx.beginPath();for(let i=0;i<n;i++)ctx.lineTo(x[i]*k+tx,z[i]*k+ty);ctx.closePath();
  return p=>[p[0]*k+tx,p[2]*k+ty]
}

// Every choice uses the same race distance s at its two junctions. Between
// them each car advances by real arc length. No teleport or clock discount.
// The two routes on each circuit are independent cubic B-splines. The
// first and last handles follow the actual tangent at the end of a Y.
const cuts=[
 [[477,1565,-1,[91,111,[412,-1,-600],[219,-4,-573],[257,-48,-445]],"零光隧道",0x36ffc5],
  [1993,3212,-1,[134,129,[271,37,250],[81,88,204],[-73,13,459]],"天际快线",0x55faff]],
 [[167,1259,1,[126,96,[-13,-1,-459],[104,56,-287],[272,80,-336]],"花见长坡",0x27ffeb],
  [2136,3758,1,[339,131,[425,31,110],[401,28,298],[132,97,160],[138,32,485]],"朱雀天桥",0x36fff4]],
 [[497,1861,1,[118,316,[501,-79,-342],[449,-76,-179],[191,-137,-243]],"海萤裂谷",0xff79d7],
  [2221,3968,-1,[119,303,[-33,-41,-147],[-136,-53,109],[-362,-5,-103],[-600,-26,188]],"鲸落栈道",0xff85c0]],
 [[630,1904,-1,[118,261,[200,147,-275],[320,111,-273],[350,79,-90]],"极冷管廊",0x55eaff],
  [2764,4292,-1,[109,405,[602,86,-42],[543,149,168],[307,73,52]],"熔芯峡谷",0x41ffd2]],
 [[1167,2707,-1,[187,135,[666,-88,-21],[320,-13,-83],[461,-24,282]],"星门折跃",0x4bffb8],
  [3330,4508,1,[133,135,[-209,-15,-498],[-260,-26,-467],[-380,27,-302]],"月影飞弧",0x44ffe1]],
 [[1958,3110,1,[85,218,[463,135,-99],[86,36,-48]],"龙脊云道",0x39fff6],
  [3363,4889,-1,[204,135,[134,-110,409],[-55,-106,125],[206,-107,43]],"引雷长桥",0x70ffb4]],
 [[1708,3150,1,[300,358,[147,16,-79],[37,48,103],[-94,80,-2]],"断崖飞瀑",0xffd344],
  [3429,5230,1,[234,320,[271,-25,33],[516,-26,355],[323,59,576],[244,39,397]],"潮汐浮桥",0xffbd6d]]
];

// A landmark has a measured trigger, independent of racing time or frame
// rate. Its reveal is only fired by the driver's own choice of route.
const branchScenes=[
 [[116,'零光隧道','blackout'],[674,'空轨追逐','sweep']],
 [[139,'千樱花雨','petals'],[1034,'朱雀展翅','soar']],
 [[163,'蓝潮洄游','current'],[981,'巨鲸凌空','breach']],
 [[189,'冰封汽流','vent'],[970,'熔炉喷发','eruption']],
 [[884,'星门开环','warp'],[658,'月蚀星雨','meteor']],
 [[138,'云龙掠影','soar'],[876,'雷暴共振','thunder']],
 [[156,'崩岩飞瀑','rockfall'],[649,'潮门分水','breach']]
];
// Each row gives two distance handles and free B-spline poles in the
// section's own frame. No lateral offset-copy of the centre road is used.
const outerSplines=[
 [
  [96,95,[218,137,35],[305,272,85],[550,155,48],[657,45,115],[848,307,104],[1025,178,37]],
  [105,110,[145,162,29],[286,310,69],[533,95,39],[756,173,60],[956,201,-20]],
  [106,94,[157,142,5],[311,337,134],[533,97,28],[791,167,41],[1014,256,33]],
  [101,97,[146,185,15],[281,369,59],[481,105,122],[741,138,52],[972,328,31]],
  [98,117,[220,139,-38],[416,113,-54],[508,265,-56],[741,121,-68],[944,334,8]],
  [94,102,[180,199,21],[316,335,45],[541,64,60],[733,147,84],[970,220,26]],
  [158,93,[222,173,27],[379,340,73],[623,7,23],[805,255,33],[965,155,21],[1009,64,19]],
  [99,109,[143,169,16],[389,140,105],[567,69,58],[722,192,131],[863,145,73],[973,223,48]]
 ],
 [
  [114,151,[310,91,3],[373,269,50],[695,20,55],[698,245,52],[971,178,33]],
  [109,158,[221,202,-48],[462,120,-137],[522,303,-170],[710,70,-129],[931,318,-43]],
  [148,97,[195,227,-56],[330,282,-84],[537,212,-65],[632,6,-67],[877,282,-123],[983,181,-59]],
  [110,123,[204,157,39],[392,277,88],[504,58,52],[741,209,63],[861,320,66],[1001,145,16]],
  [151,133,[194,150,35],[422,284,69],[566,88,98],[824,214,55],[948,225,8]],
  [104,100,[147,196,32],[337,284,75],[502,56,48],[760,158,88],[1021,260,37]],
  [125,101,[177,186,36],[343,219,68],[489,46,65],[693,221,99],[774,257,107],[1017,162,56]],
  [138,163,[285,117,44],[428,231,74],[662,43,89],[746,233,66],[945,220,45]],
  [161,114,[221,147,17],[465,304,64],[654,260,13],[800,123,24],[999,165,11]],
  [98,97,[225,174,-73],[347,224,-135],[549,156,-94],[604,-7,-111],[878,180,-101],[974,138,-59]]
 ]
];
const nearestLeg=(main,p)=>{
 const q=mul(p,main.scale);let d=1e6,at=0;
 for(let i=0;i<main.length;i++){
   const f=main.frames[i],v=dist(f.p,q);if(v<d){d=v;at=i}
 }
 return at
};
// Metres travelled on the shortcut. Choose clear sightlines before or
// after a jump, leaving space between the reward and its landing lamps.
const longReveal=[225,195,725,715,750,725,795,755,665,130,140,500,540,520,710,655,580,625];
function longBranches(main){
 const m=main.meta,scale=main.scale;
 return m.legs.map(({A,B,point,left,right},id)=>{
   const start=nearestLeg(main,A),end=nearestLeg(main,B);
   return [left,right].map(([name,title,sound],i)=>{
     const side=i?1:-1,index=id*2+i;
     const row=outerSplines[m.id-7][index];
     const [a,b,...points]=row;
     const control=[a*scale,b*scale,...points.map(([s,x,h])=>mul(point(s,x*side,h*side),scale))];
     const color=i?0xff77b8:0x35fff2;
     const scene=(m.id===7?14:22)+index;
     return [start,end,side,control,name,color,longReveal[scene-14],title,sound,scene]
   })
 })
}


const forkThreshold=2.1,relayEdge=2.23,branchFan=74,branchWidth=17.2;
function fanOffset(t){return branchWidth*t*t*t*(2-t)}
function sweepPath(road,path,start,end,side,control){
 const span=end-start,D=branchFan;
 const at=k=>path.frames[start+k];
 for(let k=1;k<=D;k++){
    const x=side*fanOffset(k/D);
    for(let i of [start+k,end-k])path.frames[i].p=pos(road.frames[i],x)
 }
 const A=at(D).p,B=at(span-D).p;
 const V=unit(sub(A,at(D-1).p)),W=unit(sub(B,at(span-D+1).p));
 const [l,r,...middle]=control;
 const knot=[mad(A,V,-l),A,mad(A,V,l),...middle,mad(B,W,r),B,mad(B,W,-r)];
 const points=[A],arc=[0];
 for(let j=0;j<knot.length-3;j++){
   const a=knot[j],b=knot[j+1],c=knot[j+2],e=knot[j+3];
   for(let i=1;i<=460;i++){
     const t=i/460,u=1-t;
     const p=add(add(mul(a,u*u*u/6),mul(b,(3*t*t*t-6*t*t+4)/6)),add(mul(c,(1+3*t+3*t*t-3*t*t*t)/6),mul(e,t*t*t/6)));
     arc.push(arc[arc.length-1]+dist(points[points.length-1],p));points.push(p)
   }
 }
 const inside=span-2*D,meters=arc[arc.length-1],fade=58;
 // Preserve local travel per second when the shortcut diverges and
 // recombines. Race progress only compresses between the two mouths.
 const first=dist(A,at(D-1).p),last=dist(B,at(span-D+1).p);
 const rate=(meters-.5*fade*(first+last))/(inside-fade);
 let j=1,y=0;
 for(let k=1;k<inside;k++){
   y+=mix(k<inside/2?first:last,rate,step(0,fade,min(k-.5,inside-k+.5)));
   while(arc[j]<y)j++;
   at(k+D).p=lerp(points[j-1],points[j],(y-arc[j-1])/(arc[j]-arc[j-1]))
 }
 const d=[0];
 for(let k=1;k<=span;k++)d[k]=d[k-1]+dist(at(k-1).p,at(k).p);
 for(let k=1;k<span;k++){
   const f=at(k);
   f.b=unit(sub(at(k-1).p,at(k+1).p));f.r=unit(cross(Y,f.b));
   f.metre=(d[k+1]-d[k-1])*.5
 }
 for(let k=1;k<span;k++){
   const lo=max(0,k-7),hi=min(span,k+7),f=at(k);
   f.bend=dot(sub(at(lo).b,at(hi).b),f.r)/(d[hi]-d[lo])
 }
 for(let k=1;k<span;k++){
   const f=at(k),edge=min(k,span-k);
   const main=road.frames[start+(k<span/2?min(k,D):max(k,span-D))];
   // Match crossfall at both lips, then gradually roll into each turn.
   let bank=0;
   for(let i=-24;i<=24;i+=2)bank+=-clamp(at(clamp(k+i,0,span)).bend*23,-.6,.6)/25;
   f.bank=mix(main.bank-round(main.bank/TAU)*TAU,bank,step(D-15,D+45,edge));
   const level=unit(sub(main.r,mul(f.b,dot(main.r,f.b))));
   f.r=unit(lerp(level,rotate(f.r,f.b,f.bank),step(D,D+38,edge)));
   f.u=cross(f.b,f.r)
 }
 return d
}
function forkPosition(g,y){
 const d=g.d;
 let lo=0,hi=d.length-1;
 while(hi-lo>1){const j=(lo+hi)>>1;if(d[j]<=y)lo=j;else hi=j}
 return g.start+lo+clamp((y-d[lo])/(d[hi]-d[lo]))
}
function placeFlight(g,base,k,n){
 const road=g.path,span=base.span,target=n>1?(k?.76:.24):g.id?.261:.749;
 let best=Infinity,flight;
 for(let y=154;y<g.length-span-131;y+=3){
   const s=round(forkPosition(g,y)),end=round(forkPosition(g,y+span));
   if(n>1&&(k?y<.55*g.length:y+span>.45*g.length))continue;
   if(!road.meta.id&&!g.id&&y<g.length*.634)continue;
   const A=road.at(s),B=road.at(end);
   let dev=0;
   for(let j=0;j<9;j++){
     const t=j/8,f=road.at(mix(s,end,t));
     dev=max(dev,dist(f.p,lerp(A.p,B.p,t)))
   }
   const value=abs(y/g.length-target)*8.5+dev*.81+abs(A.b[1]-B.b[1])*3+abs(A.bank)+abs(B.bank);
   if(value<best){
     best=value;flight={s,span:end-s,metres:round(forkDistance(g,end)-forkDistance(g,s)),height:base.height+2}
   }
 }
 if(!flight)throw Error('飞跃落点未分离 '+g.name);
 return flight
}
// Each entry has one middle route and either one or two physically separate
// side routes. The two outer surfaces use independent arc lengths and gates.
function branchAt(g,x){
 if(x*g.side>=forkThreshold)return g;
 if(g.other&&x*g.other.side>=forkThreshold)return g.other;
 return null
}
function roadBit(g,lap){
 return 1<<(g.stride*(lap-1)+g.slot)
}
function recordedBranch(g,c){
 if(!g)return null;
 if(c.routeLog&roadBit(g,c.lap))return g;
 return g.other&&(c.routeLog&roadBit(g.other,c.lap))?g.other:null
}
function gatePosition(r,g,wish){
 const span=g.end-g.start;let best=-Infinity,x=round(span*.5);
 for(let i=161;i<span-161;i++){
    const s=g.start+i,turn=r.frames[s].sector;
    if(!turn||turn.start>s-31||turn.end<s+7||r.jumpAt(s,57))continue;
    const value=min(.018,abs(r.bend(s)))*16-abs(i/span-.50)*2.45-(r.jumpAt(s,150)?1.27:0)-(wish?abs(s-wish)*.063:0);
    if(value>best){best=value;x=i}
 }
 if(!isFinite(best))throw Error('漂移门没有合适的弯心 '+g.name);
 return g.start+x
}
function junctionPieces(start,end,side){
 const joint=(root,sign)=>({root,sign,side,main:branchFan,alt:branchFan});
 return {open:branchFan,merge:branchFan,split:joint(start,1),join:joint(end,-1)}
}
function configureBranches(main,groups){
 main.forks=groups.map(v=>v[0]);
 main.branches=groups.flat();
 main.corridor=main.frames.filter((_,i)=>i%5===0);
 for(const group of groups){
   const [first,second]=group;
   if(second)first.other=second;
   for(const g of group){
     g.triple=!!second;g.secondary=g===second;
     g.slot=g.id+(g.secondary?groups.length:0);
     g.stride=main.branches.length;
     g.path.forks=groups.map(v=>v[+g.secondary]);
     g.path.branches=main.branches;
     for(let s=g.start;s<g.end;s+=5)main.corridor.push(g.path.frames[s])
   }
 }
}
function linkDetours(main){
 const meta=main.meta,plans=meta.legs?longBranches(main):cuts[meta.id].map((v,i)=>[[...v,...branchScenes[meta.id][i],2*meta.id+i]]);
 const paths=plans[0].map(()=>{
   const path=Object.create(Route.prototype);
   Object.assign(path,main);
   path.frames=main.frames.map(({p,b,r,u,bend,bank,loop})=>({p,b,r,u,bend,bank,loop}));
   path.alternate=true;
   return path
 });
 const groups=plans.map((choices,id)=>choices.map(([start,end,side,control,name,color,reveal,title,sound,scene],choice)=>{
    const path=paths[choice],d=sweepPath(main,path,start,end,side,control),length=d[d.length-1];
    return {id,scene,path,start,end,side,name,color,length,reveal,title,sound,saved:round(end-start-length),d,...junctionPieces(start,end,side)}
 }));
 configureBranches(main,groups);
 main.pads=main.pads.filter(p=>!main.junction(p.s,23)||main.jumpAt(p.s,40));
 main.pickups=main.pickups.filter(p=>!main.junction(p.s,23));
 const outside=p=>!main.forks.some(g=>p.s>=g.start&&p.s<g.end);
 for(const path of paths){
   path.pads=main.pads.filter(outside);
   path.pickups=main.pickups.filter(outside);
   path.flights=main.flights.filter(outside);
   for(const g of path.forks){
     const flights=main.flights.filter(j=>j.s>=g.start&&j.s<g.end);
     for(let k=0;k<flights.length;k++){
        const j=placeFlight(g,flights[k],k,flights.length);
        path.flights.push(j);
        path.pads.push({s:j.s-33,x:0,width:13.2,len:12})
     }
   }
   path.flights.sort((a,b)=>a.s-b.s);
   path.dangers=path.flights.map(j=>[j.s-6,j.s+j.span+12]);
   path.planDrifts();
   for(const g of path.forks){
     g.altGate=gatePosition(path,g);g.mainGate=gatePosition(main,g);
     for(let k=0,y=164;y<g.length-129;k++,y+=273){
       const s=round(forkPosition(g,y));
       if(path.jumpAt(s,70)||abs(s-g.altGate)<48||!g.scene)continue;
       if(k%2)path.pads.push({s,x:lanes[(k+g.id+meta.id)%3],width:3.72,len:14});
       else path.pickups.push({s,seed:30+10*g.id+k})
     }
   }
 }
}
// A reverse start traverses the *same* 3-D ribbons, including their banking,
// jump endpoints, loop feet and every crossover. Swap the local axes (never
// mirror the world), then recalculate direction-dependent hints and timing.
// Starting from opposite sides changes where a reveal can sit between
// the landing zone, an induction ring and the next overhead crossing.
const reverseReveal=[535,172,510,1034,288,888,306,916,825,144,138,226,785,645,
  660,290,175,260,130,155,130,130,130,725,715,290,200,181,230,130,145,145];
function reversedRoute(forward){
 const n=forward.length,flip=ranges=>ranges.map(([a,b])=>[1-b,1-a]).reverse();
 const meta={...forward.meta,arches:flip(forward.meta.arches),tunnels:flip(forward.meta.tunnels)};
 const sheets=new Map();
 const reverse=src=>{
   if(sheets.has(src))return sheets.get(src);
   const r=Object.create(Route.prototype);
   Object.assign(r,src,{meta,reverse:true});
   sheets.set(src,r);
   r.frames=Array.from({length:n},(_,i)=>{
     const f=src.frames[i?n-i:0];
     return {p:f.p,b:neg(f.b),u:f.u,r:neg(f.r),bend:-f.bend,bank:-f.bank,loop:f.loop,metre:f.metre}
   });
   r.loops=src.loops.map(([a,b])=>[n-b,n-a]).reverse();
   r.loop=r.loops[0]||[-1,-1];
   r.relays=src.relays.slice().reverse().map((v,id)=>({...v,id,index:id%3,s:n-v.s,side:-v.side}));
   r.flights=src.flights.map(j=>({...j,s:n-j.s-j.span})).reverse();
   r.dangers=r.flights.map(j=>[j.s-6,j.s+j.span+12]);
   r.pads=src.pads.filter(p=>p.width<10).map(p=>({...p,x:-p.x,s:n-p.s-p.len})).filter(p=>!r.jumpAt(p.s,58));
   for(const j of r.flights)r.pads.push({s:j.s-(r.alternate?33:31),x:0,width:13.2,len:12});
   r.pickups=src.pickups.map(p=>({...p,s:n-p.s})).reverse();
   r.planDrifts();
   return r
 };
 const main=reverse(forward);
 const groups=forward.forks.slice().reverse().map(v=>(v.other?[v,v.other]:[v]).map(f=>{
   const path=reverse(f.path),start=n-f.end,end=n-f.start,side=-f.side;
   const d=Array.from(f.d,val=>f.length-val).reverse();
   const g={...f,start,end,side,path,d,other:null,reveal:reverseReveal[f.scene]??f.reveal,...junctionPieces(start,end,side)};
   g.mainGate=gatePosition(main,g,n-f.mainGate);
   g.altGate=gatePosition(path,g,n-f.altGate);
   return g
 }));
 configureBranches(main,groups);
 main.plan=main.frames.filter((_,i)=>!(i%12)).map(q=>[q.p[0],q.p[2]]);
 return main
}
// Interpolate the same metre table used to move cars on each branch.
function forkDistance(g,s){
 const u=clamp(s-g.start,0,g.d.length-1),k=min(floor(u),g.d.length-2);
 return mix(g.d[k],g.d[k+1],u-k)
}
function drawBranches(ctx,route,toMap,thickness=4){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const g of route.branches){
    ctx.beginPath();for(let j=g.start;j<g.end;j+=5)ctx.lineTo(...toMap(g.path.frames[j].p));
    ctx.lineTo(...toMap(g.path.at(g.end).p));
    ctx.strokeStyle='#0a192d';ctx.lineWidth=thickness+2;ctx.stroke();
    ctx.strokeStyle='#'+g.color.toString(16).padStart(6,'0');ctx.lineWidth=thickness;ctx.stroke()
 }
 ctx.restore()
}
