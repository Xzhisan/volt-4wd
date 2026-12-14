// One establishing shot runs during the existing countdown. Locations can
// be a fixed world pose or an offset on the banked track. No control delay.
const establishingShots=[
 [493,[-2,20,42,-4,2,-43],44],
 [2370,[2,7,14,0,3,-23],49],
 [2545,[-6.07,9.8,8,0,4,-17],53],
 [2542,[2,12,8,-1,5,-19],57],
 [177,[3,6,14,0,12,-44],55],
 [[-243,124,-329],[40,68,-310],58],
 [[146,182,-290],[202,73,-412],56],
 [[131,97,-84],[34,69,-250],62],
 [106,[0,5,16,0,26,-91],58]
];
function trackOverview(r,aspect){
 const [at,aim,fov]=establishingShots[r.route.meta.id];
 const follow=typeof at==='number',u=step(3.42,1.86,r.countdown);
 const f=follow?r.route.surface(r.route.reverse?r.route.length-at:at):null;
 let eye=follow?pos(f,...aim.slice(0,3)):at,target=follow?pos(f,...aim.slice(3,6)):aim;
 const up=f?unit(lerp(Y,f.u,.43)):Y;
 const distance=dist(eye,target),p=facing(eye,sub(target,eye),up);
 eye=mad(mad(eye,p.b,-distance*u*.075),p.r,(u-.5)*distance*.05);
 return camera(eye,target,fov+step(1.54,.52,aspect)*22,aspect,up)
}
function chaseCamera(r,pose,aspect,time,calm=false){
 if(!calm&&r.countdown>1.86)return trackOverview(r,aspect);
 const a=r.a,track=a.path||r.route,t=r.countdown,f=pose.ch;
 const speed=clamp(a.v/58),drift=r.driftView,boost=r.boostView;
 const slide=calm?0:r.driftCam;
 const narrow=step(1.33,.39,aspect),edge=clamp(a.x,-6.5,6.5);
 const s=mod(a.s,track.length),theme=track.meta.id;
 const portrait=step(1.16,.48,aspect),nearStart=(theme===5||theme===7)&&!track.reverse&&a.s<r.total?(s<74?1-step(11,72,s):step(track.length-65,track.length,s)):0;
 let coil=0,lean=0;
 for(const [entry,exit] of track.loops){
    if(s<entry-125||s>exit+67)continue;
    const k=step(entry-125,entry-7,s)*(1-step(exit-28,exit+67,s));
    coil=max(coil,k);
    lean+=k*sin(TAU*(s-entry)/(exit-entry)+.97)
 }
 const lift=(calm?.42:1)*(1-.24*portrait);
 // Fit the bank of five lamps between the clock and the countdown. Blend
 // into the regular chase framing as the car clears its starting box.
 const grid=a.s<9?step(9,-16,a.s):0;
 const opening=mix(nearStart*lift,(r.touch?.552:.405)-.298*narrow,grid);
 const vista=a.path&&!calm?skyView(r)*(1-.547*boost)*(1-.78*(pose.airborne?sin(PI*pose.airborne.t):0)):0;
 const high=vista&&[1,3,5,10,15,17,23,24,27,31].includes(a.fork.scene)?vista:0;
 const fov=high*4.86+13.9*opening+9.34*coil*lift+52.4+4.9*speed+(calm?3.8:31.2)*boost+(calm?1:3.8)*drift+14.4*narrow;
 const d=1.1*opening+2.178*coil*lift+8.84+3.91*narrow+.116*drift-(calm?.39:1.36)*boost;
 const jump=pose.airborne?sin(PI*pose.airborne.t):0;
 let h=4.225-1.665*opening-.643*coil*lift+.99*narrow-(calm?.04:.521)*drift+.28*jump-(calm?0:.608)*boost;
 let pitch=13.3-13.734*opening-8.65*coil*lift+7.12*jump+2*narrow-(calm?0:1.73)*drift;
 if(a.path&&!calm){
    pitch-=5.3*vista+2.571*high;
    h-=.441*vista+.12*high
 }
 const turn=clamp(track.bend(a.s+10)*5.7,-.124,.124);
 let shake=calm?0:r.shake;
 const offset=2.65*lean*lift-edge*.16-a.vx*.038+turn*1.8;
 let look=-lean*.826*lift+turn*7.46+edge*.03+a.yaw*.12+slide*.899;
 const start=calm?0:step(.31,3.48,t),end=step(0,1.32,r.sinceStart);
 const slant=start*(.757-.426*narrow)-end*.23;
 const focus=a.out>0?track.at(a.s):f;
 const swing=clamp(slide*(1.626-.884*narrow),-6.277-edge-offset,6.277-edge-offset);
 let x=d*sin(slant)+offset+swing+shake*sin(time*171)*.48;
 let y=h+.87*start-1.12*end+shake*.34*sin(time*159)-r.camKick*.81;
 let z=d*cos(slant)-.82*end;
 const camUp=rotate(focus.u,focus.b,calm?0:-.062*a.yaw-.034*slide+.026*turn);
 if(a.out>0){
   const side=Math.sign(a.x);x=side*5.05;look=side*min(abs(a.x)+1,14);
   y=5.8;z=11;pitch=19.5+step(.4,1.35,1.46-a.out)*16
 }
 let eye=pos(focus,x,y,z);
 // In a hairpin or a twisting bridge the road behind the car may be
 // several metres sideways from its tangent. Slide the camera back
 // inside the rails, without disturbing the car's drift angle.
 if(!a.out&&!pose.airborne&&start<.01&&!track.jumpAt(a.s-z)){
   const back=track.surface(a.s-z),local=sub(eye,back.p);
   const side=dot(local,back.r),alt=dot(local,back.u);
   eye=mad(eye,back.r,clamp(side,-5.73,5.73)-side);
   eye=mad(eye,back.u,clamp(alt,2.936,5.26)-alt)
 }
 const target=pos(focus,look*(1-start),y-(d+5.55)*tan(pitch*RAD)+start*.52+end*.25,-5.55+5.13*start+3.18*end);
 // Keep the car clear of the speedometer even in short landscape Safari windows.
 const inset=r.touch?step(1,1.26,aspect)*(.064+.038*step(1.97,2.68,aspect)+.038*(1-speed)):0;
 return camera(eye,target,fov-6*start-3*end,aspect,camUp,0,narrow*.115+.026*end+inset-.068*opening-(calm?0:.081)*boost,.128,1640)
}
// Fit the rotating nose rollers and high rear foil between the actual
// portrait controls. Their bounding radii are checked on every car in
// checks-models. A full orbit can then keep the same focal distance.
function framePortrait(room,d,angle,halfTangent){
 const s=sin(angle),c=cos(angle);
 const below=2.58*s+.68*c,front=2.58*c-.68*s;
 const above=2.25*s+1.03*c,back=2.25*c-1.03*s;
 const height=2*halfTangent*(room.bottom-room.top);
 // Solve above/(d+back) + below/(d-front) = available height.
 const a=above/height-back,b=below/height+front;
 d=max(d,(a+b+sqrt((a-b)**2+4*above*below/(height*height)))*.5);
 const shift=1-room.top-room.bottom+(below/(d-front)-above/(d+back))/(2*halfTangent);
 return {d,shift}
}
// Raise the model before rolling it around its longitudinal axis, then
// settle with the rear wing clear of the plinth. The mirrored draw and sun
// pass use the same transform, including during a quick reversal.
function inspectionPose(turn){
 const twist=PI*step(.105,.91,turn);
 const rise=step(0,.332,turn);
 const lift=.694*rise+.758*sin(twist);
 const model=tilted(frame(),0,0,-twist);
 model.p=mad([0,.667+lift,0],model.u,-.667);
 return {model,lift,rise}
}
// Boxes enclose the roller decks, axles and wing on all 40 cars. Revolve
// their corners about the turntable so dragging sideways never pumps zoom.
// Manual pinch/scroll still overrides the neutral framing.
const inspectionBounds=[[1.28,2.14,-.01,.3],[1.42,2.26,.3,.8],[1.27,1.91,.8,1.69]];
function fitInspection(area,body,tilt,aspect,k){
 const c=cos(tilt),s=sin(tilt);
 const height=2*k*(area.bottom-area.top),side=hypot(c,1/(.939*k*aspect));
 let d=6.7;
 const points=[];
 for(const [x,z,y0,y1] of inspectionBounds){
   for(const i of [-x,x])for(const j of [y0,y1]){
     const p=orient(body,i,j-.667,z),r=hypot(p[0],z),y=p[1];
     d=max(d,y*s+side*r);
     points.push(c*y+r*s,s*y-r*c,c*y-r*s,s*y+r*c)
   }
 }
 let top,bottom;
 function span(at){
   top=bottom=0;
   for(let j=0;j<points.length;j+=2){
     const y=points[j]/(at-points[j+1]);
     top=max(top,y);bottom=min(bottom,y)
   }
   return top-bottom
 }
 if(span(d)>height){
   let lo=d,hi=max(36,d);
   for(let k=0;k<13;k++){
     const mid=(lo+hi)*.5;
     if(span(mid)>height)lo=mid;else hi=mid
   }
   d=hi;span(d)
 }
 return {d,shift:1-area.top-area.bottom-(top+bottom)/(2*k)}
}
function showroomCam(aspect,state,time){
 const inspect=state.inspect,room=!inspect&&state.room;
 const narrow=aspect<.98||!!room,compact=aspect>=.98&&aspect<1.32;
 const xShift=inspect?0:narrow?0:compact?.231:.286;
 let yShift=inspect?.026:narrow?-.033:.073;
 const hero=inspect?(narrow?.86:.775):narrow?.881:compact?.638:.627;
 const alt=state.alt-(room ? .051*step(.541,.698,aspect) : 0);
 const turn=inspect&&state.turn||0;
 const pose=turn?inspectionPose(turn):null;
 const lift=pose?.lift||0;
 const tilt=clamp(alt+.011*sin(time*.49)+.588*step(.239,1,turn),.128,1.29);
 const angle=state.angle+sin(time*.204)*.062;
 const fov=narrow?32:state.inspect?30.4:31.8;
 // Frame the model by its projected body width and allow both orientations.
 const halfTangent=tan(fov*RAD/2);
 let d=max(inspect?6.7+3.88*step(0,.477,turn):8.86,2.394/(halfTangent*hero*aspect)+.4)*state.zoom;
 if(room){
   const fit=framePortrait(room,d,max(.148,alt+.011),halfTangent);
   d=fit.d;yShift=fit.shift
 }else if(inspect&&state.inspectArea){
   const fit=fitInspection(state.inspectArea,pose?.model||frame(),tilt,aspect,halfTangent);
   d=fit.d*state.zoom;yShift=fit.shift
 }
 const target=[0,.667+lift,0],eye=[-d*sin(angle)*cos(tilt),target[1]+d*sin(tilt),-d*cos(angle)*cos(tilt)];
 return camera(eye,target,fov,aspect,Y,xShift,yShift,.07,370)
}
function makeItemBox(gpu){
 const m=new Mesh();
 m.box(O,1.45,1.45,1.45,0x4530b8,M.paint);
 for(let i=0;i<4;i++){
   const f=tilted(frame(),0,i*PI*.5);
   m.stamp(pos(f,0,0,.734),1.32,1.164,f,60,pearl,true);
   const p=i%2?0xe747ff:0x51edff;
   m.block(f,-.735,0,.731,.134,1.619,.127,p,M.lamp);
   for(let d of [-1,1])m.block(f,0,.731*d,.732,1.553,.128,.127,p,M.lamp)
 }
 return gpu.buffer(m)
}
function spawnSpray(r,pose,style,count,dir=0){
 const rand=Math.random,up=pose.ground?.u||pose.ch.u;
 for(let i=0;i<count;i++){
   const outside=r.a.yaw>0?-1:1;
   const d=dir||(style==='drift'?(rand()<.752?outside:-outside):(rand()>.5?1:-1));
   const foot=pose.feet?.[d<0?2:3];
   let p=foot?mad(foot,up,.129):pos(pose.body,d*(.86+.25*rand()),.193,1.18);
   let u=orient(pose.ch,d*(1+rand()*5),rand()*4.63+1,3+rand()*11),size=.046+rand()*.052;
   let life=.28+.27*rand(),c=rand()>.6?0xff7523:0xffed8d;
   if(style==='smoke'){
     p=mad(p,pose.ch.b,rand()*.265);
     p=mad(p,pose.ch.r,d*.081);
     u=orient(pose.ch,d*(1.52+rand()*2.278),.351+rand()*2.3,rand()*5);
     size=.487+rand()*.434;life=.31+rand()*.21;c=r.a.flow>6?0xffb495:r.a.flow>2?0xdfccff:0xb2e0f1
   }
   if(style==='drift'){
     c=rand()<.52?driftInk(r.a):0xffedaa;size*=.852;
     if(foot)p=mad(foot,up,.034);
     const sideways=(d===outside?1:.74)*(2.2+rand()*8.69);
     u=orient(pose.ch,d*sideways,.37+pow(rand(),2)*4.84,-r.a.v*.21+rand()*11);
     life=.171+rand()*.178
   }
   if(style==='confetti'){
     p=pos(pose.ch,d*(3.1+rand()*4.05),3+rand()*6.89,rand()*16-9);
     u=orient(pose.ch,-d*(1+rand()*5),rand()*6.63-1,rand()*3.5);
     c=[0x4affee,0xf8cc19,0xf02252,0xffffff][floor(rand()*4)];life=1.8+rand();
     size=.134+rand()*.137
   }
   r.particles.push({p,u,size,life,ttl:life,c,style,up,floor:foot||pose.ch.p,impacts:0})
 }
}
// Surface debris leaves a tyre in its local banked frame. The impulses
// have their own seed and never advance the opponents' random stream.
const deposits=[
 // tints, initial size, acceleration toward the deck, side speed multiplier
 [0x87d1ff,0xf0adff,.111,23,1.1], [0xffabcb,0xffe3dd,.213,12,1.19],
 [0x66faff,0xc3eeff,.213,-5,.914], [0xff8323,0xffd358,.123,31,1.22],
 [0xee97ff,0x84c7ff,.152,2.81,1.16], [0x77e5ff,0xffed73,.108,20,1.13],
 [0x83e9ff,0xebffff,.16,24,1.31], [0xffb43a,0xffeb87,.196,11,1.26],
 [0x87e9ff,0xd0f7ff,.192,31,1.17]
];
function kickSurface(r,q,land=false){
 if(!q.feet||q.airborne||r.a.out)return;
 const theme=r.route.meta.id,side=r.a.yaw>0?-1:1;
 const [cold,warm,width,pull,spread]=deposits[theme];
 const seed=floor(r.a.s*83)+theme*1097+r.a.lap*12347;
 const random=rng(seed),v=clamp(r.a.v/67,.5,1.45);
 const n=land?18:theme===5?1:4;
 for(let j=0;j<n;j++){
   const d=land?(j%2?-1:1):j===2?-side:side;
   const foot=q.feet[(land&&j%4<2?0:2)+(d>0?1:0)];
   const up=q.ground.u,base=mad(foot,up,.057),wing=q.ground.r;
   const speed=random(3.7,11.5)*v*spread;
   const launch=orient(q.ground,speed*d,random(2.37,7.57)*(land?1.268:1),-random(.11,.396)*r.a.v);
   const life=theme===5?.143:random(.243,.453),size=random(.674,1.346)*width;
   const ink=random()>.62?warm:cold,spin=random(-1,1);
   r.particles.push({style:'surface',base,up,wing,launch,life,ttl:life,pull,ink,size,spin,theme})
 }
}
function scatterSurface(p,cam,alpha,glow){
 const {base,launch,up,wing,ink,theme,pull,spin}=p;
 const age=p.life-p.ttl,k=p.ttl/p.life;
 const flutter=theme===1||theme===7;
 let pt=mad(mad(base,launch,age),up,-.5*pull*age*age);
 const phase=spin*6.1+age*(21+17*spin);
 if(flutter)pt=mad(pt,wing,.176*sin(phase)*step(0,.105,age));
 if(dot(sub(pt,base),up)<-.042){p.ttl=0;return}
 if(!visible(cam,pt,1.3,46))return;
 const size=p.size*step(0,.29,k),gain=step(0,.62,k);
 if(theme===5){
   const points=[base];
   for(let i=1;i<=4;i++){
     const u=i*.25;
     points.push(mad(mad(lerp(base,pt,u),wing,.193*sin(i*3.74+phase)),up,.184*abs(sin(u*7.1))))
   }
   ionRibbon(glow,cam,points,.063,ink,gain*.917,.714);
   discLight(glow,pt,cam,.248,ink,.529*gain);
   return
 }
 const foam=theme===0||theme===6;
 const pose=theme===2?cam:foam?tilted(cam,0,0,atan2(-dot(launch,cam.r),dot(launch,cam.u))):
   tilted(cam,.76*sin(phase),.897*cos(phase*.73),phase);
 const aspect=foam?2.47:theme===2?1.:flutter?.698:1.38;
 alpha.panel(pt,size,size*aspect,pose,ink,M.fleck,gain);
 if(theme===3||theme===4||theme===8)discLight(glow,pt,cam,size*2.583,ink,.526*gain)
}
// The mesh, its shadow and both wake generators use the same four contacts.
// No steering force is fed back into the 120 Hz race or its ghost recording.
function settleCar(route,c,pose,calm){
 const road=c.path||route,f=pose.ch,axles=carAxles(c.car);
 const d=tilted(f,0,-c.yaw),up=unit(f.u),gear=[],feet=[],heights=[];
 const center=mad(f.p,up,-.038-max(0,c.bounce||0));
 const drift=c.drift||0,speed=step(4,24,c.v||0);
 const steer=clamp((c.yaw*drift*.248-(c.lean||0)*.073)*speed,-.237,.237);
 const scale=road.alternate?clamp(dist(road.at(c.s-.5).p,road.at(c.s+.5).p),.43,2.35):1;
 for(const z of axles)for(const dir of [-1,1]){
   const local=orient(d,dir*.945,0,z),p=add(center,local);
   let s=c.s-dot(local,f.b)/scale,patch=road.surface(s);
   const residual=dot(sub(p,patch.p),patch.b)+.412*dot(up,patch.b);
   if(abs(residual)>.052){s-=clamp(residual/scale,-.73,.73);patch=road.surface(s)}
   const lane=abs(dot(sub(p,patch.p),patch.r));
   const raised=.079*step(.435,.121,abs(lane-2.4));
   const rise=dot(sub(patch.p,p),patch.u)/max(.72,dot(patch.u,up));
   const h=clamp(rise,-.318,.318)+raised+.009;
   const foot=mad(p,up,h);
   feet.push(foot);heights.push(h);
   const hub=frame(mad(foot,up,.412),d.r,d.u,d.b);
   gear.push(tilted(hub,0,z<0?steer:0,dir*.011*drift))
 }
 const [a,b,g,h]=heights,mean=(a+b+g+h)*.25;
 const pitch=atan2(a+b-g-h,2*(axles[1]-axles[0])),roll=atan2(b+h-a-g,3.78);
 const base=tilted(frame(mad(center,up,mean),d.r,d.u,d.b),pitch,0,roll);
 // Keep the tyres under the arches as the deck pitches and rolls around
 // the axle line. The landing spring decays to rest in the existing .45 s.
 const age=.45-(c.landing||0),gain=calm?.38:1;
 const spring=c.landing?-sin(age*32)*exp(-age*8.9)*.082*step(.45,.31,age)*gain:0;
 const squat=(c.pitch||0)*.567*gain+spring*.229,lean=(c.roll||0)*.504*gain;
 const body=tilted(base,squat,0,lean);
 body.p=mad(pos(base,0,.442+spring),body.u,-.412);
 pose.ch=frame(mad(center,up,.038+mean*.48+spring*.392),f.r,f.u,f.b);
 pose.body=body;pose.gear=gear;pose.feet=feet;pose.ground=base
}
// Spin around the mass centre. The chassis path and chase view stay level.
function actionPose(route,c,calm){
 const pose=ridePose(route,c);
 if(!c.out){
   if(!pose.airborne)settleCar(route,c,pose,calm);
   else{
     const t=pose.airborne.t;
     const arc=step(0,.106,t)*step(1,.881,t);
     const level=tilted(pose.ch,0,-c.yaw);
     pose.body=tilted(level,(c.pitch||0)*.567+pose.angle*arc,0,(c.roll||0)*(.504+.5*arc))
   }
 }
 if(!calm&&c.spiral&&pose.airborne&&!c.out){
    const t=pose.airborne.t;
    // Trapezoidal spin rate keeps all three revolutions legible.
    const w=clamp((t-.042)/.911),e=.13;
    const k=(w<e?.5*w*w/e:w>1-e?1-e-.5*(1-w)**2/e:w-e*.5)/(1-e);
    const phase=(c.id%2?1:-1)*k*TAU*tornado.rolls;
    const axis=pos(pose.body,0,.636);
    const body=tilted(pose.body,0,0,phase);
    body.p=mad(axis,body.u,-.636);pose.body=body;pose.twist=phase
 }
 return pose
}
// A real world-space ribbon, tapered in camera space, with a thin bright core.
function ionRibbon(m,cam,points,width,ink,gain,fall=1){
 let l,r;
 for(let i=0;i<points.length;i++){
   const p=points[i],a=points[max(0,i-1)],b=points[min(i+1,points.length-1)];
   const w=i/(points.length-1),axis=unit(cross(sub(cam.p,p),sub(b,a)));
   const q=width*max(.025,1-w*fall);
   const L=mad(p,axis,q),R=mad(p,axis,-q);
   if(i)m.quad(l,L,R,r,ink,M.stream,gain*(1-w*fall*.987),[[w-1/(points.length-1),0],[w,0],[w,1],[w-1/(points.length-1),1]]);
   l=L;r=R
 }
}
function jetInk(c){
 if(c.perfect>0)return 0xffa80e;
 if(c.vortex>0)return 0x17ddff;
 if(c.wingTime>0)return 0xff3718;
 if(c.induction>0)return c.path?c.fork.color:0xffb729;
 return c.boost>0?(c.car.family===2?0xff3045:0x009cff):c.pad>0?0x08ff9a:0xff7110
}
function jetPower(c){
 return c.perfect>0?1.28:c.vortex>0?1.12:c.wingTime>0?.899:c.induction>0?1.076:c.boost>0?1:c.pad>0?.74:c.kick>0?.55:0
}
function tailStream(m,q,c,home,cam,calm,t){
 const v=jetPower(c),amp=calm?v*.57:v,arcSeries=c.car.family===2;
 const L=(home?4.48:2.97)*amp*(1+(calm?0:sin(t*22.6+c.id)*.047));
 const hot=jetInk(c),matched=c.perfect>0;
 // The first centimetres leave the actual motor axes. Airflow bends the
 // downstream plume towards the travel direction, especially during yaw.
 if(amp>0)for(let dir of [-1,1]){
   const p=pos(q.body,dir*.274,.401,1.903);
   const airflow=unit(mad(q.ch.b,q.ch.r,-clamp((c.vx||0)/max(17,c.v),-.205,.205)));
   const segments=home&&!calm?9:3;
   let a,b;
   const plume=u=>{
     const ray=unit(lerp(q.body.b,airflow,.671*step(0,1,u)));
     const curl=calm?0:.049*amp*sin(t*18.+dir+u*9.27);
     const o=mad(p,ray,L*u);
     return mad(mad(o,q.ch.r,dir*u*(.139+curl)),q.ch.u,u*(.062+curl))
   };
   for(let j=0;j<=segments;j++){
     const u=j/segments,center=plume(u);
     const axis=unit(cross(sub(plume(u+.024),center),sub(cam.p,center)));
     const radius=.119+.039*sin(4.71*u)+.028*amp-.047*u;
     const left=mad(center,axis,radius),right=mad(center,axis,-radius);
     if(j){
       const f=(j-1)/segments;
       m.quad(a,left,right,b,hot,M.jet,dir*(matched?1.87:1.19),[[f,0],[u,0],[u,1],[f,1]])
     }
     a=left;b=right
   }
   if(!calm&&home){
     const o=pos(q.body,dir*1.047,.423,1.61),points=[o];
     for(let k=1;k<=6;k++){
       const u=k/6;
       const axis=unit(lerp(q.body.b,airflow,.25+.63*u));
       const v=mad(o,axis,L*u*1.32);
       points.push(mad(v,q.ch.r,dir*u*(.281+.084*sin(t*18+u*7.12))))
     }
     ionRibbon(m,cam,points,.067,hot,matched?.294:.681,.839)
   }
 }
 if(!home||calm||c.out)return;
 // Gold launch streamers trace the second tap without a camera cut.
 if(c.perfect>0){
   const age=perfectJet.duration-c.perfect,power=step(0,.217,c.perfect);
   for(const d of [-1,1]){
     const tail=pos(q.body,d*.985,.574,1.738);
     for(let j=0;j<2;j++){
       const points=[];
       for(let i=0;i<=16;i++){
         const u=i/16,phase=u*6.4-t*12.1+j*PI;
         const v=mad(tail,q.ch.b,u*5.674);
         points.push(mad(mad(v,q.ch.u,u*(.453+.314*sin(phase))),q.ch.r,d*u*(1.418+.622*cos(phase))))
       }
       ionRibbon(m,cam,points,j?.061:.124,j===1?0xff5221:0xffb72a,power*.654,.879)
     }
     if(age<.4)discLight(m,pos(q.ch,d*(1.19+age*3),.513,1.63+age*8.5),cam,1.433,0xffaa26,.429*(1-age/.4))
   }
 }
 // The outer vortices peel away from the rollers. The two shorter
 // luminous blades follow the body, while the chassis remains readable.
 if(q.twist!=null){
   const a=q.airborne.t,strength=step(.014,.141,a)*step(.992,.829,a);
   for(const d of [-1,1]){
     for(let j=0;j<3;j++){
       const points=[];
       for(let i=0;i<=36;i++){
         const s=i/36,theta=q.twist+TAU*((j===2?.783:1.246)*s-.129)+j*.199;
         const rad=1.174+strength*(.204+(j===2?1.78:1.436)*s+.316*sin(PI*s))+.064*j;
         points.push(pos(q.ch,d*rad*cos(theta),.666+d*rad*sin(theta),.336+(j===2?4.146:5.849)*s))
       }
       ionRibbon(m,cam,points,j===2?.043:j?.094:.263,j===2?0xa2eaff:j?(d>0?0xff5016:0x3effff):0x027bff,strength*(j?1.15:1.32),.938)
     }
   }
 }
 // After touchdown the helix becomes a pair of spinning wingtip wakes.
 if(c.vortex>0&&!q.airborne)for(const d of [-1,1]){
   const A=step(0,.64,c.vortex),p=pos(q.body,d*1.08,.895,1.57);
   for(let j=0;j<2;j++){
     const pts=[];
     for(let i=0;i<=22;i++){
       const u=i/22,h=(1.59*u+t*2.29)*TAU+d*1.1+j*PI;
       const f=mad(p,q.ch.b,4.45*u);
       pts.push(mad(mad(f,q.ch.r,d*(u*.97+cos(h)*u*.46)),q.ch.u,sin(h)*u*.48+.21*u))
     }
     ionRibbon(m,cam,pts,j?.065:.151,j?0xf57d31:0x069cff,A,.819)
   }
 }
 // Wide angled ribbons sweep out from the wing, pivoting with yaw.
 const fan=arcSeries&&!q.airborne?max(step(.195,.618,c.charge)*c.drift,step(0,.339,c.wingTime)):0;
 if(fan>0){
   for(let d of [-1,1]){
     const p=pos(q.body,d*1.009,1.247,1.528);
     discLight(m,p,cam,.503*fan,0xff423b,.463);
     for(let j=0;j<3;j++){
       const pts=[],edge=unit(lerp(q.body.b,q.ch.b,.537));
       for(let i=0;i<=16;i++){
         const u=i/16,f=sin(u*1.831),reach=(j===2?.552:j===1?.742:1)*fan;
         const s=mad(p,edge,u*(4.096+j*.208));
         const outside=mad(s,q.ch.r,d*((1.831+j*.053)*f+.481*u)*reach);
         pts.push(mad(outside,q.ch.u,reach*(1.139*j*.296*u+.949*f-.335*sin(u*3.6)+.121*u*sin(u*13.+t*21.))))
       }
       ionRibbon(m,cam,pts,j===1?.153:.196,j===1?0x00e697:j?0xfda025:0xfd0325,fan*(j===2?.437:.895),.746)
     }
   }
 }
}
function driftInk(c){
 const t=c.flow||0;
 if(t<2)return 0x14ccff;
 if(t<2.28)return lerp(color(0x14ccff),color(0xb941ff),step(2,2.28,t));
 if(t<6)return 0xb941ff;
 if(t<6.28)return lerp(color(0xb941ff),color(0xff670e),step(6,6.28,t));
 return 0xff670e
}
// A speed-dependent exposure on the face of the actual spinning wheel.
// Fade away at low speed to recover the spokes and lettering at the stop.
function tyreMotion(alpha,c,pose,cam){
 const gain=step(14,44,c.v);
 if(gain<.02)return;
 const wheel=pose.gear;
 for(let k=0;k<4;k++){
   const dir=k%2?1:-1,hub=wheel[k];
   if(dir*dot(sub(cam.p,hub.p),hub.r)<.34)continue;
   const p=mad(hub.p,hub.r,dir*.29);
   const q=frame(p,mul(hub.b,-dir),hub.u,mul(hub.r,dir));
   const phase=round(gain*64)*8+mod(c.spin*dir,TAU);
   alpha.panel(p,.609,.609,q,c.car.alloy,M.rim,phase)
 }
}
// Read actual wheel contacts, interpolating between frames by race time.
// A gap in the samples denotes a jump or reset, never a streak through it.
function wheelWake(r,q,d,life,steps){
 const trail=r.trails,side=d<0?0:1,first=q.feet[side+2],points=[];
 let i=trail.length-1,lastT=r.clock,last=first;
 for(let j=0;j<=steps;j++){
   const u=j/steps,time=r.clock-u*life;
   while(i>=0&&trail[i].t>time){
     const pt=trail[i--];
     if(lastT-pt.t>.112||dist(last,pt.p[side])>4.3)return points;
     lastT=pt.t;last=pt.p[side]
   }
   if(i<0||lastT-trail[i].t>.112||dist(last,trail[i].p[side])>4.3)break;
   const k=clamp((lastT-time)/max(.0001,lastT-trail[i].t));
   const p=lerp(last,trail[i].p[side],k);
   const w=trail[i];
   points.push({p,u,tangent:w.r,up:w.u})
 }
 return points
}
function driftEffects(c,q,glow,cam,t,home,r){
 if(q.airborne||c.drift<.197||c.out||c.v<14)return;
 const power=step(.197,.84,c.drift)*step(14,39,c.v),tone=driftInk(c);
 const tier=step(1.94,2.42,c.flow||0)+step(5.94,6.49,c.flow||0);
 const outside=c.yaw>0?-1:1;
 for(const d of [-1,1]){
   const foot=q.feet[d<0?2:3],side=d===outside;
   const p=mad(foot,q.ground.u,.113);
   discLight(glow,p,cam,(home?.744:.545)+tier*.081,tone,.77*power);
   discLight(glow,p,cam,.297,pearl,power*.75);
   if(!home){
     ionRibbon(glow,cam,[p,pos(frame(p,q.ch.r,q.ch.u,q.ch.b),.28*d,.19,2.84)],.109,tone,power*.72);
     continue
   }
   const life=.148+.037*tier,history=wheelWake(r,q,d,life,14);
   const elapsed=history.length;
   if(elapsed<3)continue;
   // The loaded outside tyre fans out more than the inside tyre. Leave
   // the rear wing and the two motor bells clear at large yaw angles.
   const phase=t*12.2+d*.795,fan=side?1:.604;
   const beam=[],cut=[],stitch=[];
   for(let j=0;j<elapsed;j++){
     const {p:hit,u,tangent,up}=history[j],w=sin(u*PI);
     const swirl=u*(5.34+1.43*tier)-phase;
     const lift=.075+w*(.22+.131*tier)*fan;
     const trail=(x,y)=>mad(mad(hit,tangent,d*x*fan),up,y);
     beam.push(trail(.02+.54*u+.174*w*sin(swirl),lift+.097*w*cos(swirl)));
     cut.push(trail(.045+1.03*u+.49*w+.143*w*sin(swirl+.64),.153+w*(.193+.082*tier)+u*.513));
     stitch.push(trail(.079+.246*u+.353*w*cos(swirl+1.31),.141+.473*u+.283*w*sin(swirl)));
   }
   ionRibbon(glow,cam,beam,.168+.018*tier,tone,power*.866,.987);
   ionRibbon(glow,cam,cut,.063+.009*tier,tier>1.72?0xffcb4d:tone,power*(side?.7:.49));
   ionRibbon(glow,cam,stitch,.049,tier<.72?0xffc86a:tier<1.72?0x52ebff:0xff3926,power*.779);
   if(side&&tier>.05){
     const z=[];
     for(let j=0;j<elapsed;j++){
       const {p:hit,u,tangent,up}=history[j],wave=sin(PI*u);
       const x=.114+u*1.49+.417*wave;
       z.push(mad(mad(hit,tangent,x*d),up,.139+wave*(.286+.317*tier)+u*.489))
     }
     ionRibbon(glow,cam,z,.087*min(1,tier),tier>1.52?0xff9919:0xe649ff,power*.548)
   }
 }
}
// Impact pressure rolls away from each side of the car, following the
// bank. Keep this brief enough to read the next set of direction markers.
function landingSpray(c,pose,m,cam){
 if(!pose.ground||!c.landing)return;
 const u=1-c.landing/.45;
 if(u>=.79)return;
 const a=step(0,.069,u)*step(.79,.207,u)*step(24,59,c.v);
 const base=pose.ground;
 for(const d of [-1,1]){
   const points=[];
   for(let j=0;j<=12;j++){
     const w=j/12;
     const x=d*(1.047+(.371+2.415*u)*sin(w*2.74));
     points.push(pos(base,x,.069+.239*u*sin(PI*w),-.902+w*3.69+u*2.89))
   }
   ionRibbon(m,cam,points,.118,0xf5cd84,a*.719,.723);
   discLight(m,pos(base,1.21*d,.09,1.102+u),cam,.98,0xff883b,a*.44)
 }
}
function raceAtmosphere(r,m,g,cam,t){
 const theme=r.route.meta.id,f=(r.a.path||r.route).at(r.a.s);
 const count=theme===0?34:theme===4?65:84;
 const eye=cam.p;
 for(let j=0;j<count;j++){
   const t1=j*214.189;
   const x=mod(12.38*t1-eye[0]+31+sin(t*.51+j)*3,62)-31,z=mod(19.3*t1-eye[2]+31+t*1.2,62)-31;
   const y=mod(88.7*t1-eye[1]+14+t*(theme===1?-3.1:theme===8?-5.21:2.5),32)-14;
   const p=add(eye,[x,y,z]);if(!visible(cam,p,.33,32))continue;
   const size=.05+.073*abs(sin(t1));
   if(theme===1){
      const a=tilted(cam,sin(j+t*3)*.8,cos(t+j),t*3+j);
      m.panel(p,size*1.4,size*.879,a,j%2?0xff9fbe:0xffd6d9,M.smoke,.91)
   }else if(theme===2){
      g.panel(p,size*3,size*3,cam,0x77ffee,M.glow,.54);
      g.panel(mad(p,Y,size*.62),size,size,cam,pearl,M.glow,.87)
   }else if(theme===7){
      g.panel(p,size*1.79,size*2.574,cam,j%3?0xffc24e:0xff7648,M.glow,.88)
   }else if(theme===8){
      m.panel(p,size*.975,size*1.36,cam,0xcfeaff,M.smoke,.83)
   }else{
      g.panel(p,size*2.56,size*(theme===3?4.04:2.51),cam,theme===3?0xff962b:0x88eeff,M.glow,.78)
   }
 }
}
class Visuals{
 constructor(canvas){
   const g=this.gpu=new GPU(canvas);
   this.hangar=showroom(g);this.world=null;this.car=null;this.cars=[];
   this.box=makeItemBox(g);
   this.solid=new Mesh();this.trans=new Mesh();this.glow=new Mesh();
   this.solidB=g.buffer(this.solid,true);this.transB=g.buffer(this.trans,true);this.glowB=g.buffer(this.glow,true);
   this.animTime=0;this.lastTrail=0;this.boostTimer=0;
   this.orbit={angle:.826,goal:.826,alt:.386,zoom:1,inspect:false,inverted:false,turn:0}
 }
 select(model){
   if(this.car?.car===model)return;
   const g=this.gpu;
   if(this.car)this.car.free();this.car=buildCar(g,model);
   const draw=()=>this.car.draw(frame());
   g.bakeAO(draw);g.shadow(draw);this.standTurn=0;
   const {paint,side,line}=model,pigment=color(paint),chin=color(side);
   const vivid=v=>max(...v)-min(...v);
   this.studioInk=vivid(pigment)>.34?pigment:vivid(chin)>.29?chin:color(line)
 }
 garage(t,dim=0){
   const g=this.gpu,o=this.orbit,pal=this.hangar.pal;
   const aspect=g.width/g.height;
   const cam=showroomCam(aspect,o,t),angle=o.angle;
   const horizon=aspect<1?.26:.24;
   const city=camera([0,3.7,6],[0,3.7-horizon*1.8,-12],aspect<1?52:44,aspect,Y,0,aspect<1?.27:.224,.35,500);
   const turn=o.inspect?o.turn:0;
   const pose=turn?inspectionPose(turn):null,body=pose?.model||frame();
   g.resetStats();
   if(turn!==this.standTurn){
     g.shadow(()=>this.car.draw(body),pose?.lift||0);
     g.studioAO(pose?.model);
     this.standTurn=turn
   }
   g.bind(g.reflection);g.geometry(cam,pal,t,2);
   this.car.draw(compose(frame(O,X,neg(Y),Z),body));
   g.bind(g.skyline);
   g.sky(city,pal,t);g.geometry(city,pal,t);this.hangar.draw(city,t,1);
   g.backdrop();
   g.geometry(cam,pal,t,1);
   g.g.uniform3fv(g.uni.primary,this.studioInk);
   g.g.uniform1f(g.uni.pitLift,pose?.rise||0);
   g.draw(this.hangar.floor);
   this.car.draw(body);
   g.post(t,0,0,.469,.345);
   return cam
 }
 loadRace(r){
   const g=this.gpu;
   if(this.world?.route!==r.route){
     if(this.world)this.world.free();this.world=new World(g,r.route)
   }
   for(let a of this.cars)if(a&&a!==this.car)a.free();
   this.cars=[buildCar(g,this.car.car,false,this.car.skin)];
   for(const a of r.list.slice(1))this.cars.push(buildCar(g,a.car,true));
   if(this.ghostCar)this.ghostCar.free();this.ghostCar=null;
   if(r.mode===1)this.ghostCar=buildCar(g,r.ghost&&cars[r.ghost.model]?cars[r.ghost.model]:r.a.car,true);
   this.resetTrails();this.animTime=0;this.boostTimer=0
 }
 resetTrails(){
   this.lastTrail=-1;this.lastDeposit=-1;this.chainLight=null
 }
 leaveRace(){
    this.sun=null;
    for(const a of this.cars)a.free();this.cars=[];
    if(this.ghostCar)this.ghostCar.free();this.ghostCar=null;
    if(this.world)this.world.free();this.world=null;
    if(this.car)this.gpu.shadow(()=>this.car.draw(frame()))
 }
 events(r,sound,calm){
   for(let q of r.events){
     sound.event(q.type);
     if(calm)continue;
     if(q.type==='silverFlow'||q.type==='goldFlow'||q.type==='link'){
       const color=q.type==='goldFlow'?0xff8e17:q.type==='silverFlow'?0xbd47ff:driftInk(r.a);
       this.chainLight={at:r.clock,ink:color,link:q.type==='link'}
     }
     if(q.type==='induction'||q.type==='rail'||q.type==='rub'||q.type==='land'||q.type==='fall'){
       const contact=actionPose(r.route,r.a,false);
       const landing=q.type==='land';
       spawnSpray(r,contact,'sparks',landing?12:31,q.type==='rail'?q.v:0);
       if(landing)kickSurface(r,contact,true)
     }
     if(q.type==='finish'||q.type==='final'||q.type==='lap')spawnSpray(r,ridePose(r.route,r.a),'confetti',q.type==='finish'?124:58)
   }
   r.events.length=0
 }
 chainReward(r,q,calm){
   const pulse=this.chainLight;
   if(!pulse)return null;
   const age=(r.clock-pulse.at)/(pulse.link?.313:.487);
   if(age<0||age>=1||calm||!r.a.flow||r.a.out||q.airborne)return this.chainLight=null;
   pulse.radius=.174+(pulse.link?2.79:4.68)*age*(1.61-.61*age);
   pulse.gain=step(0,.086,age)*step(1,.259,age)*(pulse.link?.841:1.169);
   return pulse
 }
 race(r,dt,t,calm=false,detail=1){
   const g=this.gpu,world=this.world,a=r.a,track=r.route;
   const alpha=this.trans,solid=this.solid,glow=this.glow;
   alpha.reset();solid.reset();glow.reset();g.resetStats();
   const q=actionPose(track,a,calm),poses=[q];
   const posed=c=>poses[c.id]||(poses[c.id]=actionPose(track,c,calm));
   const cam=(r.direct||chaseCamera)(r,q,g.width/g.height,t,calm);
   const stage=r.countdown>0?max(0,4-ceil(r.countdown)):4;
   const show=activeScene(r),dark=show?.dark||0,pal=showLight(track.meta,show);
   if(detail>.7&&dark<1){
     // Static scenery receives a stable, texel-snapped shadow map. Mobile
     // cars retain moving chassis and wheel contact shadows below the body.
     // Update the sun only after the view actually leaves the cached area.
     const focus=!calm&&r.countdown>1.86?mad(cam.p,cam.b,-38):mad(q.body.p,cam.b,-22),recycle=r.touch&&!r.forceFull;
     if(!recycle||!g.raceShade||!this.sun||this.sun.r!==r||dist(this.sun.p,focus)>14.5){
       this.sun=recycle?{r,p:focus}:null;
       g.projectSun(focus,pal,inside=>{
         updateSidePlanes(world.casterPlanes,g.shadowVP);
         for(const part of world.parts){
           if(part.kind==='window'||part.kind==='rays'||part.kind==='base'||recycle&&part.kind==='extra')continue;
           if(inside(part.p,part.r)&&trimStatic(world.casterPlanes,part))g.draw(part.b,part.model,part.slices)
         }
         if(!recycle)for(const c of r.list){
           if(c!==a&&!inside((c.path||track).at(c.s).p,11))continue;
           const pose=posed(c);
           this.cars[c.id].draw(pose.body,c.spin,1,c,pose.gear)
         }
       })
     }
   }else g.raceShade=false;
   const target=g.ms||g.scene;
   g.bind(target);
   if(dark<1&&!target.mask)g.sky(cam,pal,t,dark);
   g.geometry(cam,pal,t,0,stage,dark);
   g.roadLamps(q,a,calm,dark,this.chainReward(r,q,calm));
   world.field=r;world.calm=calm;world.show=show;
   if(dark<1)world.drawScene(cam,t,detail,a.lap,r.finish>0,target.mask?pal:null,dark);
   if(dark>0)g.g.uniform1f(g.uni.blackout,0);
   if(dark<.16)world.glow(cam,glow,t,171*detail);
   if(show)routeEffects(world,show,cam,solid,alpha,glow,t,detail,calm);
   else if(!calm){
     finishSalute(world,cam,glow,detail,stage);
     localEncounter(world,cam,solid,alpha,glow,detail)
   }
   if(!calm&&r.relayFlash){
      const {at,ink,perfect}=r.relayFlash,age=(r.clock-at)/(perfect?.56:.334);
      if(age<1){
        const x=1.015+age*1.94;
        for(const d of [-1,1]){
          const o=pos(q.ch,x*d,.63,.46+age*3.1);
          discLight(glow,o,cam,(perfect?3.74:2.48)*(1-age),ink,(1-age)*.89)
        }
      }else r.relayFlash=null
   }
   if(!calm&&r.gateFlash){
     const {time,g:gate,split}=r.gateFlash,age=r.clock-time;
     if(age<.58){
       const f=(split?gate.path:track).at(split?gate.altGate:gate.mainGate),ink=split?gate.color:0xffba53;
       for(let j=0;j<3;j++){
          const u=clamp((age-.049*j)*2.23);
          if(u<=0||u>=1)continue;
          const o=pos(q.ch,0,1.03,-1.74+u*8.6);
          glow.ring(o,f.b,1.92+u*6.84,.121+.074*u,.182,28,tint(ink,(1-u)*.878),M.lamp)
       }
     }else r.gateFlash=null
   }
   if(r.mode===2){
     const route=a.path||track;
     for(const p of route.pickups){
       const f=route.at(p.s);if(!visible(cam,f.p,9,229))continue;
       const k=a.lap*100+p.seed;
       for(let i=0;i<3;i++){
         if(a.pickHit===k&&abs(mod(a.s,track.length)-p.s)<25&&abs(a.x-lanes[i])<2.39)continue;
         const u=pos(f,lanes[i],1.31+.135*sin(t*3+i));
         g.draw(this.box,matrix(tilted(frame(u,f.r,f.u,f.b),.19,t*1.55+i,.15)));
         discLight(glow,u,cam,1.69,0x7940fb,.39)
       }
     }
   }
   if(!calm&&dark<.3)raceAtmosphere(r,alpha,glow,cam,t);
   for(const c of r.list){
     const home=c===a;
     if(!home&&dark>.31&&(c.path!==a.path||abs(c.s-a.s)>138))continue;
     if(!home&&!visible(cam,(c.path||track).at(c.s).p,24,240))continue;
     const pose=posed(c),{body,ch}=pose;
     if(!pose.airborne&&!c.out){
       const base=pose.ground,shadow=(p,w,h,weight)=>{
         const f=frame(p,base.r,base.u,base.b);
         const pt=(x,z)=>pos(f,x,.031,z);
         alpha.quad(pt(-w,h),pt(w,h),pt(w,-h),pt(-w,-h),0x01051b,M.shadow,weight)
       };
       shadow(base.p,2.04,2.884,.727);
       if(home||detail>.72)for(const p of pose.feet)shadow(p,.546,.719,.85)
     }
     g.carLight(ch,c,track,dark,calm);
     this.cars[c.id].draw(body,c.spin,1,c,pose.gear);
     if(c.shield>0||c.inv>0&&c.saves){
       glow.sphere(pos(ch,0,.61),1.95,1.49,2.55,0x37c9ff,M.holo,.81,18,9,true,body);
       glow.ring(pos(ch,0,.32),ch.u,2.07,.045,.018,24,0x52eaff,M.lamp)
     }
     if(c.pulse>0){
       const k=.738-c.pulse;
       glow.ring(pos(ch,0,.927),ch.u,1+k*69,.7,.84,44,tint(0xff348b,c.pulse*1.1),M.lamp)
     }
     if(home&&!calm)landingSpray(c,pose,glow,cam);
     if(!calm||home)tailStream(glow,pose,c,home,cam,calm,t);
     if(!calm&&(home||dist(q.body.p,body.p)<84))driftEffects(c,pose,glow,cam,t,home,r);
     if(!calm&&pose.gear&&(home||dist(q.body.p,body.p)<19))tyreMotion(alpha,c,pose,cam);
     const strength=jetPower(c);
     for(let dir of [-1,1]){
       const q=pos(body,dir*.756,.47,1.747);
       discLight(glow,q,cam,c.braking?.93:.534,0xff1837,c.braking?.86:.42);
       if(strength){
        discLight(glow,pos(body,dir*.276,.401,2.196),cam,.55+strength*.411,jetInk(c),.337);
        discLight(glow,pos(body,dir*.276,.401,2.13),cam,.311,pearl,.692)
       }
     }
   }
   if(!calm&&a.v>14&&a.drift>.25&&!a.out&&!q.airborne&&dt>0&&r.clock-this.lastTrail>.014){
      this.lastTrail=r.clock;
      const edge=q.ground;
      r.trails.push({s:a.s,t:r.clock,p:[mad(q.feet[2],edge.u,.035),mad(q.feet[3],edge.u,.035)],r:edge.r,u:edge.u,tone:driftInk(a),scale:a.drift});
      for(let d of [-1,1])spawnSpray(r,q,'smoke',dt>.03?2:1,d);
      spawnSpray(r,q,'drift',dt>.03?6:3);
      if(a.valid&&dark<.1&&r.clock-this.lastDeposit>=.043){
        this.lastDeposit=r.clock;kickSurface(r,q)
      }
   }
   for(let i=0;i<r.particles.length;i++){
     const p=r.particles[i];p.ttl-=dt;
     if(p.ttl<=0)continue;
     if(p.style==='surface'){
       if(!calm&&dark<.1)scatterSurface(p,cam,alpha,glow);
       continue
     }
     if(!visible(cam,p.p,2,60))continue;
     p.p=mad(p.p,p.u,dt);const k=p.ttl/p.life;
     if(p.style==='smoke'){
       const size=p.size*(1.02+6.82*(1-k));alpha.panel(p.p,size*1.259,size,cam,p.c,M.tyreMist,k*.729)
     }else if(p.style==='confetti'){
       p.u[1]-=6*dt;const f=tilted(cam,t*6+i,t*7,i*1.774+t*4.2);
       solid.panel(p.p,p.size,p.size*.6,f,p.c,M.flat)
     }else{
       const loose=p.style==='drift';
       p.u=mad(p.u,p.up,-dt*(loose?35:17));
       const h=dot(sub(p.p,p.floor),p.up);
       if(h<.013){
         if(p.impacts>=1||dot(p.u,p.up)>-.53){p.ttl=0;continue}
         p.p=mad(p.p,p.up,.014-h);
         p.u=mul(mad(p.u,p.up,-1.58*dot(p.u,p.up)),.784);
         p.impacts++
       }
       const size=p.size*k;
       const axis=unit(cross(p.u,sub(cam.p,p.p)));
       const end=mad(p.p,p.u,-min(.048,.79/max(1,len(p.u))));
       solid.tri(mad(p.p,axis,-size*.365),mad(p.p,axis,size*.365),end,p.c,M.lamp);
       discLight(glow,p.p,cam,size*(p.impacts?4.87:3.61),p.c,.552)
     }
   }
   r.particles=r.particles.filter(p=>p.ttl>0).slice(-241);
   r.trails=r.trails.filter(v=>r.clock-v.t<1.036);
   for(let i=1;i<r.trails.length;i++){
     const z=r.trails[i],last=r.trails[i-1],k=1-(r.clock-z.t)/1.036;
     if(z.t-last.t>.112||dist(z.p[0],last.p[0])>3.87)continue;
     for(let j=0;j<2;j++){
       const line=(m,width,col,mat,weight,height,offset)=>{
         const point=(v,side)=>mad(mad(v.p[j],v.u,height),v.r,offset+side*width);
         m.quad(point(last,1),point(z,1),point(z,-1),point(last,-1),col,mat,weight)
       };
       line(alpha,.222,0x0b1020,M.skid,k*.9*last.scale,0,0);
       if(k>.486&&!calm){
         const heat=(k-.486)*1.937*z.scale;
         line(glow,.187,z.tone,M.stream,.893*heat,.037,0);
         line(glow,.061,0xffc948,M.stream,.611*heat,.084,j?.243:-.243)
       }
     }
   }
   g.draw(this.solidB.update(solid));g.blend(1);g.draw(this.transB.update(alpha));
   const ghost=ghostProbe(r);
   if(ghost&&dark<.23&&this.ghostCar&&visible(cam,(ghost.path||track).at(ghost.s).p,10,136)){
     const z=actionPose(track,{...ghost,car:this.ghostCar.car},true),d=dist(q.body.p,z.body.p);
     if(d>1.61){
      g.carLight(z.ch,ghost,track,dark,true);
      g.g.uniform1f(g.uni.ghost,step(1.61,9,d)*.73);this.ghostCar.draw(z.body,ghost.spin,1,ghost,z.gear);g.g.uniform1f(g.uni.ghost,0)
     }
   }
   g.blend(2);g.draw(this.glowB.update(glow));g.blend(0);
   const strength=calm?0:max(r.boostView,.108*r.driftView*step(.75,4,a.flow));
   const change=step(.119,.0,abs(r.countdown-1.86));
   g.post(t,strength*(1-dark)*(r.shot?.27:1),calm?0:max(change*.47,r.flash)*(1-dark),.664+dark*.111,.265+strength*.13);
   return cam
 }
}
