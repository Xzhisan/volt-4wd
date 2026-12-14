// The wheel, thumb drag and gravity all feed the same signed steering axis.
// Centre travel is deliberately gentle. The last quarter is for changing lanes.
function steerAxis(value,dead=.085){
 const amount=clamp((abs(value)-dead)/(1-dead));
 return Math.sign(value)*amount*(.63+.37*amount)
}
const screenDegrees=()=>mod(window.screen?.orientation?.angle??window.orientation??0,360);
function gravityHeading(x,y,z,orientation){
 const t=orientation*RAD;
 return {across:x*cos(t)-y*sin(t),up:x*sin(t)+y*cos(t),normal:z}
}
const rollDegrees=value=>Math.asin(clamp(value,-1,1))/RAD;

// Sensor input never leaves the page. Only a tap on 体感 can request access.
// Orientation events cover devices without a gravity stream. Never sum both.
class MotionWheel{
 constructor(changed){
   this.notify=changed;this.choice='stick';this.mode='stick';this.state='off';
   this.token=0;this.value=0;this.last=0;this.access=false;this.listening=false;
   this.onGravity=e=>this.gravity(e);this.onAngles=e=>this.angles(e);
 }
 set(state,message=''){
   this.state=state;this.message=message;this.notify()
 }
 stop(){
   window.removeEventListener('devicemotion',this.onGravity);
   window.removeEventListener('deviceorientation',this.onAngles);
   clearTimeout(this.waiting);this.listening=false;this.value=0;this.last=0;
 }
 fallback(reason){
   this.stop();this.choice=this.mode='dual';this.set('manual',reason+'，已切到双键。横滑漂移键可转向。')
 }
 choose(mode){
   const ticket=++this.token;
   this.stop();this.choice=mode;
   if(mode!=='tilt'){this.mode=mode;this.set('off');return}
   this.mode='dual';this.set('ask','允许本次体感转向后，保持舒服的握姿。');
   const motion=window.DeviceMotionEvent,angle=window.DeviceOrientationEvent;
   if(!motion&&!angle)return this.fallback('这里没有运动传感器');
   const permission=motion?.requestPermission?motion:angle?.requestPermission?angle:null;
   const ready=answer=>{
     if(ticket!==this.token)return;
     if(answer!=='granted')return this.fallback('未取得动作访问权限');
     this.access=true;trackMotion()
   };
   if(this.access||!permission)return ready('granted');
   // WebKit requires requestPermission synchronously in the user's click.
   try{Promise.resolve(permission.requestPermission()).then(ready,()=>ready('denied'))}
   catch(_){ready('denied')}
 }
 listen(){
   if(document.hidden||this.choice!=='tilt'||!this.access||this.listening)return;
   this.listening=true;
   window.addEventListener('devicemotion',this.onGravity);
   window.addEventListener('deviceorientation',this.onAngles);
   this.center()
 }
 center(){
   if(!this.listening)return;
   this.angle=screenDegrees();this.value=0;this.last=0;this.gravityTime=-Infinity;
   this.origin=0;this.first=0;this.count=0;this.direction=0;this.source='';
   this.mode='dual';this.set('center','握稳手机，正在校准中线…');
   clearTimeout(this.waiting);
   this.waiting=setTimeout(()=>this.fallback('未收到稳定的动作数据'),3200)
 }
 // Use the actual screen basis, including reverse landscape and folded screens.
 gravity(e){
   const g=e.accelerationIncludingGravity;
   if(!g||![g.x,g.y,g.z].every(Number.isFinite))return;
   const size=hypot(g.x,g.y,g.z);if(size<6.8||size>12.9)return;
   const t=performance.now();
   this.checkAngle();
   const {across,up,normal}=gravityHeading(g.x/size,g.y/size,g.z/size,this.angle);
   // Safari and Chromium can report opposite signs for static acceleration.
   if(!this.direction)this.direction=(abs(up)>.35?up:normal)>0?-1:1;
   const sign=this.direction,rate=e.rotationRate;
   let spin=0;
   if(rate&&[rate.alpha,rate.beta,rate.gamma].every(Number.isFinite)){
     const ry=rate.beta*sin(this.angle*RAD)+rate.gamma*cos(this.angle*RAD);
     spin=clamp(sign*(up*rate.alpha-normal*ry),-185,185)
   }
   this.gravityTime=t;
   this.sample(rollDegrees(sign*across),spin,t,'gravity')
 }
 angles(e){
   const t=performance.now();
   if(t-this.gravityTime<450||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
   if(!this.last&&e.beta===0&&e.gamma===0)return;
   this.checkAngle();
   const b=e.beta*RAD,g=e.gamma*RAD;
   const v=gravityHeading(sin(g)*cos(b),-sin(b),-cos(g)*cos(b),this.angle);
   this.sample(rollDegrees(v.across),0,t,'angles')
 }
 checkAngle(){if(this.angle!==screenDegrees())this.center()}
 sample(roll,spin,t,source){
   if(!this.listening||!Number.isFinite(roll))return;
   if(this.source&&source!==this.source&&this.state==='center')this.count=0;
   const dt=clamp((t-this.last)/1000,.001,.08);
   this.last=t;this.source=source;
   if(this.state==='center'){
     if(!this.count||abs(roll-this.origin)>2.4){
       this.origin=roll;this.count=1;this.first=t;return
     }
     this.origin+=(roll-this.origin)/++this.count;
     if(t-this.first<270||this.count<4)return;
     clearTimeout(this.waiting);this.filtered=this.origin;this.mode='tilt';
     this.set('ready','左右倾斜转向，左手氮气，右手漂移。')
   }
   if(this.state!=='ready')return;
   // A short gyro prediction keeps rapid counter-steering responsive, while
   // absolute roll pulls the filter back to gravity on long banked turns.
   this.filtered=damp(this.filtered+spin*dt,roll,32,dt);
   this.value=steerAxis((this.filtered-this.origin)/21,2.1/21)
 }
 read(){
   if(this.mode!=='tilt')return 0;
   const age=performance.now()-this.last;
   if(age>1800){this.fallback('动作信号中断');return 0}
   return this.value*(1-step(300,620,age))
 }
}


// Keep ownership of a control until its original finger is lifted. Dragging
// across another button must not turn a held drift into an item press.
class TouchWheel{
 constructor(pulse){
   this.fingers=new Map();this.pulse=pulse;this.value=0;
   this.knob=el('knob');this.buttons=$$('[data-hold]');
 }
 held(key){for(const p of this.fingers.values())if(p.key===key)return true;return false}
 press(){
   for(const b of this.buttons)b.classList.toggle('pressed',this.held(b.dataset.hold)||b.dataset.hold==='nitro'&&!!this.swipe)
 }
 begin(e,b){
   const key=b.dataset.hold;
   if(this.held(key))return;
   const box=b.getBoundingClientRect(),p={key,x:e.clientX,y:e.clientY,w:box.width,h:box.height};
   this.fingers.set(e.pointerId,p);
   if(key==='stick'){
     p.mid=box.left+p.w*.5;p.top=box.top+p.h*.5;
     // Precise taps at either edge work too. Near the knob tolerate a
     // slightly off-centre initial thumb contact without snapping the car.
     p.bias=clamp(p.x-p.mid,-p.w*.075,p.w*.075);
     this.move(e)
   }
   if(key==='nitro'||key==='item')this.pulse(key);
   try{b.setPointerCapture(e.pointerId)}catch(_){}
   this.press()
 }
 move(e){
   const p=this.fingers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(p.key==='stick'){
     const x=clamp((e.clientX-p.mid-p.bias)/(.36*p.w),-1,1);
     const y=clamp((e.clientY-p.top)/(.44*p.h),-1,1);
     this.knob.style.transform='translate('+x*.278*p.w+'px,'+y*.12*p.h+'px)';
     this.value=steerAxis(x)
   }else if(p.key==='drift'){
     if(wheel.mode==='dual')this.value=steerAxis(dx/clamp(p.w*.51,27,64),.12);
     // Fire once per short upward stroke. Rearm only near the contact point,
     // not at the threshold where finger jitter would spend a second charge.
     const distance=clamp(p.h*.36,24,43);
     if(!this.swipe&&dy<-distance&&wheel.mode==='stick'){
       this.swipe=true;this.pulse('nitro');this.press()
     }else if(this.swipe&&dy>-distance*.28){this.swipe=false;this.press()}
   }
 }
 end(id){
   const p=this.fingers.get(id);if(!p)return;
   this.fingers.delete(id);
   if(p.key==='stick'){this.value=0;this.knob.style.transform=''}
   if(p.key==='drift'){
     this.swipe=false;
     if(!this.held('stick'))this.value=0
   }
   this.press()
 }
 clear(){
   this.fingers.clear();this.swipe=false;this.value=0;
   this.knob.style.transform='';this.press()
 }
}
