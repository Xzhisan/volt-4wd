// A highlight is a short sequence of car poses on the actual guide rails.
// The live game keeps a rolling window and a bounded shortlist per shot.
// No pixels, control history, storage entries or extra WebGL contexts.
const reelHz=30,shotHalf=39,shotSamples=shotHalf*2+1,shotSeconds=3.45;
const reelMeters=['s','x','v','vx','yaw','roll','pitch','bounce','lean','drift','charge','landing'];
function reelCar(c){
 return {id:c.id,car:c.car,s:c.s,x:c.x,v:c.v,vx:c.vx,yaw:c.yaw,roll:c.roll,pitch:c.pitch,spin:c.spin,
   bounce:c.bounce,lean:c.lean,drift:c.drift,charge:c.charge,landing:c.landing,flow:c.flow,valid:c.valid,
   path:c.path,fork:c.fork,lap:c.lap,out:c.out,saves:c.saves,inv:c.inv,done:c.done,airtime:c.airtime,
   shield:c.shield,pulse:c.pulse,braking:c.braking,pickHit:c.pickHit,spiral:c.spiral,vortex:c.vortex,
   wingTime:c.wingTime,perfect:c.perfect,boost:c.boost,induction:c.induction,kick:c.kick,pad:c.pad}
}
function reelSample(r){
 return {clock:r.clock,list:r.list.map(reelCar),finish:r.finish,roadRank:r.roadRank,boostView:r.boostView,
   ghost:r.ghost,lapStart:r.lapStart,reveal:r.reveal,gateFlash:r.gateFlash,relayFlash:r.relayFlash}
}
class RaceReel{
 constructor(){
   this.recent=[];this.picks=[[],[],[]];this.next=0;this.count=0;this.clips=null
 }
 keep(kind,score,title,detail,side){
   const window=this.recent,at=window[shotHalf].clock,pool=this.picks[kind];
   // Keep runners-up from separate moments so one jump or pass cannot
   // win all three shots. A snapshot is shared by overlapping candidates.
   const near=entry=>abs(entry.at-at)<3.15;
   if(pool.some(entry=>near(entry)&&entry.score>=score)||pool.length>=5&&score<=pool[4].score)return;
   for(let j=pool.length-1;j>=0;j--)if(near(pool[j]))pool.splice(j,1);
   const mid=window[shotHalf].list[0];
   pool.push({kind,at,score,title,detail,side:side||1,lap:mid.lap,frames:window.slice()});
   pool.sort((a,b)=>b.score-a.score);
   if(pool.length>5)pool.pop()
 }
 capture(r){
   if(this.clips||r.clock<=0||r.clock+1e-7<this.next)return;
   this.next=r.clock+1/reelHz;
   const w=this.recent;
   w.push(reelSample(r));if(w.length>shotSamples)w.shift();
   if(r.finish){
     if(r.clock-r.finish>=.73)this.assemble(r);
     return
   }
   if(w.length<shotSamples||++this.count%3)return;
   const mid=w[shotHalf],a=mid.list[0],road=a.path||r.route;
   // Discard a rescue or a discontinuity rather than interpolating across it.
   if(a.v<1||a.saves!==w[0].list[0].saves||a.saves!==r.a.saves||a.out||r.a.out||w[0].list[0].out)return;
   const air=road.airborne(a.s),speed=round(a.v*3.6),turn=road.bend(a.s);
   const side=abs(a.x)>1.7?-Math.sign(a.x):Math.sign(a.yaw||turn)||1;
   const km=speed+' km/h',balance=clamp(1-abs(a.x)*.16);
   const curve=clamp(abs(turn)*55),speedWeight=a.v*.18,slow=a.v<16?30:0;
   const clear=mid.list.every(c=>!c.id||c.path!==a.path||abs(c.s-a.s)>10)?1:0;
   if(air){
     const score=(a.spiral?80:0)+30*(1-abs(air.t-.5)*2)+air.j.height*.46+clear*4+balance*3-slow;
     this.keep(1,score,a.spiral?skillName(a.car):'凌空飞跃',
       (a.spiral?'空中三转  ·  ':'')+round(air.j.metres||air.j.span)+' m',side);
     return
   }
   const valid=a.valid&&a.flow>.15;
   const driftScore=(valid?45+min(80,a.flow)*1.66:0)+abs(a.yaw)*9+curve*6+speedWeight+balance*4+clear*3-slow;
   this.keep(0,driftScore,valid?(a.flow>=6?'黄金连漂':'弯心漂移'):'弯道追击',
     valid?'连漂 '+a.flow.toFixed(2)+' 秒':km,side);
   const before=w[shotHalf-12];
   // Passing a distant car on another branch is a gain in rank, but
   // the two cars must actually share this shot to call it a close pass.
   const pass=before.roadRank>mid.roadRank&&r.mode!==1&&mid.clock>4&&mid.list.some(c=>
     c.id&&!c.done&&c.path===a.path&&c.s<=a.s&&a.s-c.s<9&&abs(c.x-a.x)<6.2&&
     before.list[c.id].s>before.list[0].s&&before.list[c.id].path===before.list[0].path);
   const hit=mid.reveal,cut=!!(a.path&&hit?.g===a.fork&&hit.lap===a.lap&&mid.clock-hit.at>=.14&&mid.clock-hit.at<1.75);
   const relay=mid.relayFlash?.perfect&&mid.clock-mid.relayFlash.at<.55;
   const spec=a.wingTime>0,perfect=a.perfect>0;
   const title=spec?skillName(a.car):pass?'贴身超越':perfect?'完美氮气':relay?'回环弹射':cut?a.fork.name:a.boost>0?'氮气爆发':'极速掠影';
   const score=(spec?49:pass?43:perfect?39:relay?35:cut?31:a.boost>0?12:0)+a.v*.69+balance*3+(cut?6:0)-slow;
   this.keep(2,score,title,km,side)
 }
 assemble(r){
   const tail=this.recent.slice(),last=tail[tail.length-1].list[0];
   const finish={kind:3,at:r.finish,lap:3,title:'冲线瞬间',detail:clockText(r.finish),
     frames:tail,side:last.x>0?-1:1};
   const chosen=[finish],missing=[];
   const separate=p=>chosen.every(c=>abs(p.at-c.at)>3.3);
   for(const index of [1,0,2]){
     const pool=this.picks[index];
     const distinct=pool.filter(separate);
     // Break close calls in favour of a different lap, without losing
     // a unique special move to a routine clip on another lap.
     const take=distinct.find(p=>p.score>distinct[0].score-3.6&&!chosen.some(c=>c.lap===p.lap))||distinct[0];
     if(take)chosen.push(take);else missing.push(index)
   }
   // A rescue can invalidate every jump. Use another clean stretch for
   // the crane, and never award an unrecorded move. If the entire race
   // was interrupted, there is still a genuine multi-angle line finish.
   for(const kind of missing){
     const alt=this.picks.flat().find(separate)||finish;
     const title=['前方跟拍','高位跟拍','追尾跟拍'][kind];
     chosen.push({...alt,kind,title,detail:alt===finish?finish.detail:round(alt.frames[shotHalf].list[0].v*3.6)+' km/h'})
   }
   this.clips=chosen.sort((a,b)=>a.at-b.at||a.kind-b.kind);
   this.picks=null;this.recent=null
 }
}
// Reconstruct onto a dedicated render state. Continuous values interpolate,
// whereas effects, branch choice, lap and shields change on a recorded frame.
function readShot(view,clip,u){
 const w=clip.frames,len=w.length;
 const warp=u+.079*sin(TAU*u);
 const frameIndex=clamp(warp)*(len-1),index=floor(frameIndex);
 const lo=w[index],hi=w[min(index+1,len-1)],t=frameIndex-index;
 const time=mix(lo.clock,hi.clock,t);
 for(let j=0;j<lo.list.length;j++){
   const c=view.list[j],a=lo.list[j],b=hi.list[j];
   Object.assign(c,a);
   if(a.saves!==b.saves||b.s<a.s)continue;
   for(const k of reelMeters)c[k]=mix(a[k],b[k],t);
   if(b.flow>=a.flow)c.flow=mix(a.flow,b.flow,t);
   // A fast tyre can rotate more than one revolution between samples.
   const ideal=(hi.clock-lo.clock)*(a.v+b.v)/(.412*2),delta=b.spin-a.spin;
   c.spin=mod(a.spin+t*(delta+round((ideal-delta)/TAU)*TAU),TAU)
 }
 view.clock=time;view.finish=lo.finish;view.lapStart=lo.lapStart;view.ghost=lo.ghost;
 view.reveal=lo.reveal;view.relayFlash=lo.relayFlash;view.gateFlash=lo.gateFlash;
 view.boostView=mix(lo.boostView,hi.boostView,t);
 view.driftView=view.a.drift;
 view.shot=clip;view.shotPhase=u;
 return view
}

// Keep a moving camera on the open side of the rail. Compute its height
// against the road at the lens, especially over crests and on banked turns.
function roadEye(r,q,x,y,z){
 const a=r.a,road=a.path||r.route;
 const lift=q.airborne?sin(PI*q.airborne.t):0;
 const eye=pos(q.ch,x,y,z);
 if(lift>.42)return eye;
 const metres=laneMetre(r,a);
 const s=a.s-z/metres;
 const gap=road.jumpAt(s,10);
 const offset=gap?mod(s,road.length)-gap.s:0;
 const ground=gap?step(0,10,max(-offset,offset-gap.span)):1;
 if(!ground)return eye;
 const f=road.surface(s),v=sub(eye,f.p);
 const lateral=dot(v,f.r),height=dot(v,f.u),k=ground*(1-step(.05,.42,lift));
 return mad(mad(eye,f.r,(clamp(lateral,-5.78,5.78)-lateral)*k),f.u,(clamp(height,1.56,5.8)-height)*k)
}
function paradeCamera(r,q,aspect,t,calm){
 const age=r.sinceStart,move=step(.12,1.45,age),f=q.ch;
 const base=move<1?chaseCamera(r,q,aspect,t,calm):null;
 if(!move)return base;
 const vertical=r.boardPortrait,arc=calm?0:sin(age*.46);
 const side=r.boardSide,up=f.u;
 const eye=roadEye(r,q,side*(4.12+.84*arc),2.45+.42*arc,7.82-.55*arc);
 const aim=pos(f,0,.86,-.24);
 const fov=2*atan2(max(.426,(vertical?.521:.812)/aspect),1)/RAD;
 const settle=step(1.07,1.63,age);
 const x=vertical?0:mix(.46,r.boardX,settle),y=vertical?mix(.46,r.boardY,settle):-.06;
 if(!base)return camera(eye,aim,fov,aspect,up,x,y,.128,1640);
 const p=lerp(base.p,eye,move);
 return camera(p,add(p,lerp(neg(base.b),unit(sub(aim,eye)),move)),mix(base.fov,fov,move),
   aspect,lerp(base.u,up,move),mix(base.shiftX,x,move),mix(base.shiftY,y,move),.128,1640)
}
function shotCamera(r,q,aspect,t,calm){
 const a=r.a,f=q.ch,{kind,side}=r.shot;
 const u=calm?.5:smooth(r.shotPhase),peak=sin(PI*u);
 let x,y,z,fill,tilt=0;
 if(kind===0){
   // Low three-quarter view into the turn. The car pivots across the lens.
   x=side*(4.51+1.1*peak);y=1.65+1.38*u;z=-7.45+2.75*u;fill=.428;tilt=-side*.057*peak
 }else if(kind===1){
   // A broadside tracking crane clears the whole jump, including barrel rolls.
   const air=q.airborne?sin(PI*q.airborne.t):0;
   x=side*(4.95+4.33*air);y=3.42+1.87*peak;z=5.86-11.72*u;fill=.355
 }else if(kind===2){
   // Sweep across the exhausts to see both tyre lines and the coming road.
   x=side*(3.84-6.05*u);y=4.47-2.99*u;z=8.41-.94*peak;fill=.361;tilt=side*(.049-.098*u)
 }else{
   // Pan past the timing line. Outside the brief pass the lens tracks the
   // car, so a distant crest or tunnel cannot hide the run-in.
   const pass=step(-27,21,a.s-r.total);
   x=side*(3.09+2.6*sin(pass*PI));y=4.86-2.77*pass;
   z=mix(-12.9,8.71,pass);fill=.26+.18*sin(PI*pass)
 }
 const eye=roadEye(r,q,x,y,z),target=pos(f,0,.81,0);
 // A spinning body can project its full diagonal on either axis. Keep
 // one angular margin throughout the roll, rather than zooming each turn.
 const width=clamp(fill*aspect*1.011,.35,.644);
 const d=max(3.4,dist(eye,target)),diagonal=3.17/sqrt(d*d-3.17**2);
 const lift=q.airborne?step(0,.32,sin(PI*q.airborne.t)):0;
 const tangent=max(2.55/(d*width),diagonal/(aspect*.84),diagonal/(.85-.12*lift),.237);
 return camera(eye,target,2*atan2(tangent,1)/RAD,aspect,
   calm?f.u:rotate(f.u,unit(sub(eye,target)),tilt),0,-.045,.11,1640)
}
