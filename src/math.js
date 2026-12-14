// Meters, seconds. Y is up, the nose of the car points along local -Z.
const {sin,cos,tan,atan2,sqrt,abs,min,max,floor,ceil,round,pow,exp,PI,hypot}=Math, TAU=2*PI, RAD=PI/180;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)), mod=(a,b)=>((a%b)+b)%b;
const mix=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt)), smooth=t=>t*t*(3-2*t), step=(a,b,v)=>smooth(clamp((v-a)/(b-a)));
function rng(seed){
  let s=seed>>>0;
  const next=(lo=0,hi=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return lo+(hi-lo)*(s/4294967296)};
  next.copy=()=>rng(s);
  return next
}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],F=[0,0,-1];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],neg=a=>[-a[0],-a[1],-a[2]], mad=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],
lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],
dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
len=v=>sqrt(dot(v,v)),unit=v=>mul(v,1/(len(v)||1)),dist=(a,b)=>len(sub(a,b));
function rotate(v,axis,t){
  const c=cos(t);return add(add(mul(v,c),mul(cross(axis,v),sin(t))),mul(axis,dot(v,axis)*(1-c)));
}
const RGB=new Map();
function color(c){
  if(Array.isArray(c))return c;
  if(RGB.has(c))return RGB.get(c);
  const u=typeof c==='string'?parseInt(c.replace('#',''),16):c;
  const v=[((u>>16)&255)/255,((u>>8)&255)/255,(u&255)/255];RGB.set(c,v);return v;
}
function tint(c,s){return mul(color(c),s)}
function frame(p=O,r=X,u=Y,b=Z){return {p,r,u,b}}
function orient(f,x,y,z){return [f.r[0]*x+f.u[0]*y+f.b[0]*z,f.r[1]*x+f.u[1]*y+f.b[1]*z,f.r[2]*x+f.u[2]*y+f.b[2]*z]}
function pos(f,x=0,y=0,z=0){return add(f.p,orient(f,x,y,z))}
function compose(a,b){return frame(pos(a,...b.p),orient(a,...b.r),orient(a,...b.u),orient(a,...b.b))}
function tilted(f,pitch=0,yaw=0,roll=0){
  let {r,u,b}=f;
  if(yaw){r=rotate(r,u,yaw);b=rotate(b,u,yaw)}
  if(pitch){u=rotate(u,r,pitch);b=rotate(b,r,pitch)}
  if(roll){r=rotate(r,b,roll);u=rotate(u,b,roll)}
  return frame(f.p,r,u,b);
}
function facing(p,forward,up=Y){
  const b=neg(unit(forward)),r=unit(cross(up,b));
  return frame(p,r,cross(b,r),b)
}
function matrix(f=frame(),scale=1){return new Float32Array([...mul(f.r,scale),0,...mul(f.u,scale),0,...mul(f.b,scale),0,...f.p,1])}
const identity=matrix();
function camera(eye,target,fov,aspect,up=Y,shiftX=0,shiftY=0,near=.12,far=1400){
  const f=facing(eye,sub(target,eye),up),{p,r,u,b}=f;
  const k=1/tan(fov*.5*RAD),a=k/aspect,d=(far+near)/(near-far),e=2*near*far/(near-far);
  const vp=new Float32Array(16);
  for(let i=0;i<3;i++){
    vp[i*4]=a*r[i]-shiftX*b[i]; vp[i*4+1]=k*u[i]-shiftY*b[i];
    vp[i*4+2]=d*b[i];vp[i*4+3]=-b[i];
  }
  for(let i=0;i<4;i++)vp[12+i]=-vp[i]*p[0]-vp[4+i]*p[1]-vp[8+i]*p[2]+(i===2?e:0);
  // Cache all four side-plane slopes. The wide chase lens and an
  // off-centre portrait shot have different left and right bounds.
  const l=(1+shiftX)/a,h=(1-shiftX)/a,lo=(1+shiftY)/k,hi=(1-shiftY)/k;
  return {...f,fov,aspect,shiftX,shiftY,k,vp,far,l,h,lo,hi,
    nl:sqrt(1+l*l),nh:sqrt(1+h*h),nlo:sqrt(1+lo*lo),nhi:sqrt(1+hi*hi)};
}
function visible(cam,p,r,far){
  const x=p[0]-cam.p[0],y=p[1]-cam.p[1],z=p[2]-cam.p[2],d=x*x+y*y+z*z;
  if(d>(far+r)**2)return false;
  const t=-cam.b[0]*x-cam.b[1]*y-cam.b[2]*z;
  if(t < -r||t>cam.far+r)return false;
  const w=cam.r[0]*x+cam.r[1]*y+cam.r[2]*z;
  if(w>t*cam.h+r*cam.nh||w< -t*cam.l-r*cam.nl)return false;
  const u=cam.u[0]*x+cam.u[1]*y+cam.u[2]*z;
  return u<=t*cam.hi+r*cam.nhi&&u>=-t*cam.lo-r*cam.nlo
}
function clockText(s){
  if(!Number.isFinite(s))return '--:--.---';
  const ms=round(max(0,s)*1000);return String(floor(ms/60000)).padStart(2,'0')+':'+String(floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
}
function clockSmall(s){return clockText(s).slice(0,-1)}
