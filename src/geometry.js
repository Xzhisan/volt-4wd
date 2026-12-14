const M={flat:0,paint:1,metal:2,carbon:3,rubber:4,glass:5,lamp:6,print:7,sign:8,road:9,rail:10,city:11,ocean:12,stage:13,glow:14,shadow:15,gun:16,finish:17,boost:18,rock:19,fan:20,tree:21,smoke:22,holo:23,awning:24,flag:25,visor:26,lightbar:27,planet:28,wrap:29,petals:30,billboard:31,lantern:32,pane:33,waterfall:34,shafts:35,shoal:36,belt:37,plasma:38,rockface:39,orbit:40,bubbles:41,wing:42,spark:43,stands:44,glasshouse:45,foil:46,tarmac:47,warp:48,stream:49,jet:50,apex:51,tyreMist:52,skid:53,lineGuide:54,chargeRing:55,arcFlash:56,garden:57,tiles:58,froth:59,carp:60,breaker:61,medusa:62,cetacean:63,starlane:64,scaleMail:65,frost:66,curtain:67,lens:68,rotor:69,rim:70,beacon:71,cliff:72,screenWall:73,fleck:74,surf:75};
const rectUV=[[0,0],[1,0],[1,1],[0,1]];
// Static meshes are batched into a few vertex buffers per course sector.
class Mesh {
  constructor(){
    this.v=[];this.i=[];this.count=0;this.min=[1e8,1e8,1e8];this.max=[-1e8,-1e8,-1e8];
  }
  vert(p,n,c,m,uv,k){
    const {min:a,max:b}=this;
    for(let j=0;j<3;j++){if(p[j]<a[j])a[j]=p[j];if(p[j]>b[j])b[j]=p[j]}
    this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],uv[0],uv[1],m,k);
    return this.count++;
  }
  tri(a,b,c,col,m=0,k=0,ns=null,uv=rectUV){
    const n=ns?null:unit(cross(sub(b,a),sub(c,a))),t=color(col),o=this.count;
    this.vert(a,n||ns[0],t,m,uv[0],k);this.vert(b,n||ns[1],t,m,uv[1],k);this.vert(c,n||ns[2],t,m,uv[2],k);
    this.i.push(o,o+1,o+2)
  }
  quad(a,b,c,d,col,m=0,k=0,uv=rectUV,ns=null){
    const n=ns?null:unit(cross(sub(c,a),sub(d,b))),t=color(col),o=this.count;
    this.vert(a,n||ns[0],t,m,uv[0],k);this.vert(b,n||ns[1],t,m,uv[1],k);
    this.vert(c,n||ns[2],t,m,uv[2],k);this.vert(d,n||ns[3],t,m,uv[3],k);
    this.i.push(o,o+1,o+2,o,o+2,o+3)
  }
  face(pts,col,m=0,k=0){
    if(pts.length===4)return this.quad(...pts,col,m,k);
    if(pts.length===3)return this.tri(...pts,col,m,k);
    const n=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),t=color(col),o=this.count;
    for(let j=0;j<pts.length;j++){this.vert(pts[j],n,t,m,rectUV[j%4],k);if(j>1)this.i.push(o,o+j-1,o+j)}
  }
  box(p,w,h,l,c,m=0,k=0,f=null){
    const x=w*.5,y=h*.5,z=l*.5;
    const pt=f?((a,b,d)=>add(p,orient(f,a,b,d))):((a,b,d)=>[p[0]+a,p[1]+b,p[2]+d]);
    const a=pt(-x,-y,z),b=pt(x,-y,z),d=pt(-x,y,z),e=pt(x,y,z),g=pt(-x,-y,-z),j=pt(x,-y,-z),i=pt(-x,y,-z),q=pt(x,y,-z);
    this.quad(a,b,e,d,c,m,k);this.quad(j,g,i,q,c,m,k);this.quad(g,a,d,i,c,m,k);this.quad(b,j,q,e,c,m,k);
    this.quad(d,e,q,i,c,m,k);this.quad(g,j,b,a,c,m,k)
  }
  block(f,x,y,z,w,h,l,c,m=0,k=0){this.box(pos(f,x,y,z),w,h,l,c,m,k,f)}
  beam(a,b,w,h,c,m=0,k=0,up=Y){
    const v=sub(b,a),sz=len(v);if(sz<1e-6)return;
    const f=facing(lerp(a,b,.5),v,abs(dot(v,up))>.999*sz?X:up);
    this.box(f.p,w,h,sz,c,m,k,f)
  }
  // Lathe around a line. The profile consists of axial position and radius.
  lathe(p,axis,profile,sides,col,m=0,k=0,sm=true){
    const a=unit(axis),x=unit(cross(abs(a[1])>.91?Z:Y,a)),z=cross(a,x);
    let pts,nrm;
    for(let j=0;j<profile.length;j++){
      const [h,r,c=col,mat=m]=profile[j],center=mad(p,a,h),ps=[],ns=[];
      for(let i=0;i<sides;i++){const v=add(mul(x,cos(i*TAU/sides)),mul(z,sin(i*TAU/sides)));ps.push(mad(center,v,r));ns.push(v)}
      if(j>0){
        const dr=r-profile[j-1][1],dh=h-profile[j-1][0],arr=sm?ns.map(n=>unit(add(mul(n,dh),mul(a,-dr)))):null;
        for(let i=0;i<sides;i++){
          const t=(i+1)%sides;
          this.quad(pts[i],pts[t],ps[t],ps[i],c,mat,k,rectUV,sm?[arr[i],arr[t],arr[t],arr[i]]:null)
        }
      }
      pts=ps;nrm=ns;
    }
  }
  cyl(p,axis,r,h,n,c,m=0,k=0,r2=r,smooth=true,cap=true){
    const a=unit(axis),x=unit(cross(abs(a[1])>.91?Z:Y,a)),z=cross(a,x);
    const b=mad(p,a,-h/2),t=mad(p,a,h/2),bot=[],top=[],ns=[];
    for(let i=0;i<n;i++){
      const q=add(mul(x,cos(TAU*i/n)),mul(z,sin(TAU*i/n)));
      bot.push(mad(b,q,r));top.push(mad(t,q,r2));ns.push(unit(add(mul(q,h),mul(a,r-r2))))
    }
    for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(bot[i],bot[j],top[j],top[i],c,m,k,rectUV,smooth?[ns[i],ns[j],ns[j],ns[i]]:null)}
    if(cap){this.face(top,c,m,k);this.face(bot.reverse(),c,m,k)}
  }
  rod(a,b,r,c,m=0,n=8,r2=r,cap=false,k=0){
    const v=sub(b,a);this.cyl(lerp(a,b,.5),v,r,len(v),n,c,m,k,r2,true,cap)
  }
  ring(p,axis,r,width,deep,n,c,m=0,k=0,start=0,arc=TAU){
    if(!Number.isFinite(n)||n<1||n>1024)throw Error('Invalid ring subdivision '+n);
    const a=unit(axis),x=unit(cross(abs(a[1])>.91?Z:Y,a)),y=cross(a,x);
    let last;
    for(let i=0;i<=n;i++){
      const t=start+i*arc/n,v=add(mul(x,cos(t)),mul(y,sin(t))),hi=mad(p,v,r+width/2),lo=mad(p,v,r-width/2);
      const row=[mad(hi,a,deep*.5),mad(lo,a,deep*.5),mad(lo,a,-deep*.5),mad(hi,a,-deep*.5)];
      if(i)for(let j=0;j<(deep?4:1);j++){
        const l=(j+1)%4;this.quad(last[j],last[l],row[l],row[j],c,m,k)
      }
      last=row;
    }
  }
  sphere(p,rx,ry,rz,col,m=0,k=0,seg=12,rows=7,soft=true,f=null){
    let last,ln;
    for(let j=0;j<=rows;j++){
      const a=(j/rows-.5)*PI,pts=[],ns=[];
      for(let i=0;i<seg;i++){
        const x=cos(i*TAU/seg)*cos(a),z=sin(i*TAU/seg)*cos(a),y=sin(a);
        const v=[x*rx,y*ry,z*rz],n=unit([x/rx,y/ry,z/rz]);
        pts.push(add(p,f?orient(f,...v):v));ns.push(f?orient(f,...n):n)
      }
      if(j)for(let i=0;i<seg;i++){
        const b=(i+1)%seg;
        this.quad(last[i],pts[i],pts[b],last[b],col,m,k,rectUV,soft?[ln[i],ns[i],ns[b],ln[b]]:null)
      }
      last=pts;ln=ns;
    }
  }
  // A freeform mould with smooth normals between longitudinal sections.
  loft(rows,c,m=0,k=0,closed=true,caps=true,soft=0){
    const n=rows[0].length,last=rows.length-1;
    const normals=rows.map((row,j)=>row.map((v,i)=>{
      const t=sub(rows[min(j+1,last)][i],rows[max(j-1,0)][i]),p=row[closed?mod(i-1,n):max(0,i-1)],q=row[closed?(i+1)%n:min(i+1,n-1)];
      return [unit(cross(sub(v,p),t)),unit(cross(sub(q,v),t))];
    }));
    function norm(j,i,side){const pair=normals[j][i];return unit(lerp(pair[side],pair[1-side],soft*.5))}
    for(let j=1;j<rows.length;j++)for(let i=0;i<(closed?n:n-1);i++){
      const b=(i+1)%n;
      this.quad(rows[j-1][i],rows[j-1][b],rows[j][b],rows[j][i],typeof c==='function'?c(i,j):c,m,k,
        [[i/n,(j-1)/last],[(i+1)/n,(j-1)/last],[(i+1)/n,j/last],[i/n,j/last]],
        [norm(j-1,i,1),norm(j-1,b,0),norm(j,b,0),norm(j,i,1)])
    }
    if(caps){this.face(rows[0],typeof c==='function'?c(0,0):c,m,k);this.face(rows[last],typeof c==='function'?c(0,last):c,m,k)}
  }
  plate(points,axis,d,c,m=0,k=0){
    const a=points.map(v=>mad(v,axis,-d/2)),b=points.map(v=>mad(v,axis,d/2));
    this.face(a,c,m,k);this.face(b,c,m,k);
    for(let j=0;j<a.length;j++){const i=(j+1)%a.length;this.quad(a[j],a[i],b[i],b[j],c,m,k)}
  }
  panel(p,w,h,f,col,m,k=0,uv=rectUV){
    const t=(x,y)=>add(p,orient(f,x*w,y*h,0));
    this.quad(t(-.5,-.5),t(.5,-.5),t(.5,.5),t(-.5,.5),col,m,k,uv)
  }
  stamp(p,w,h,f,id,col=0xffffff,sign=false){
    this.panel(p,w,h,f,col,sign?M.sign:M.print,id)
  }
  // CPU-side reusable geometry for dynamic particles and generated props.
  paste(a,f,s=1){
    const o=this.count,v=a.v;
    for(let i=0;i<v.length;i+=13)this.vert(pos(f,v[i]*s,v[i+1]*s,v[i+2]*s),orient(f,v[i+3],v[i+4],v[i+5]),[v[i+6],v[i+7],v[i+8]],v[i+11],[v[i+9],v[i+10]],v[i+12]);
    for(let i of a.i)this.i.push(i+o)
  }
  reset(){this.v.length=this.i.length=this.count=0;this.min=[1e8,1e8,1e8];this.max=[-1e8,-1e8,-1e8]}
}

// Full-size inspection, chase and opponent meshes share the same profiles.
// Tessellate small round hardware to its screen size before uploading. Never
// simplify paint seams, silhouettes of the wing, or any mechanical attachment.
class RunningMesh extends Mesh {
  constructor(rival){super();this.rival=rival;this.driving=true}
  segments(r,n){
    const cap=r>.3?32:r>.19?24:r>.116?18:r>.067?12:r>.033?9:r>.018?7:5;
    return min(n,this.rival?max(5,round(cap*.66)):cap)
  }
  lathe(p,axis,profile,n,...args){
    let r=0;for(const row of profile)r=max(r,row[1]);
    super.lathe(p,axis,profile,this.segments(r,n),...args)
  }
  cyl(p,axis,r,h,n,c,mat,k,r2=r,...args){
    super.cyl(p,axis,r,h,this.segments(max(r,r2),n),c,mat,k,r2,...args)
  }
  ring(p,axis,r,w,depth,n,c,mat,k,start,arc=TAU){
    const sides=max(3,ceil(this.segments(r,n)*abs(arc)/TAU));
    super.ring(p,axis,r,w,abs(depth)<.009?0:depth,min(n,sides),c,mat,k,start,arc)
  }
}
function vehicleMesh(lod,shared){
  return lod||shared?new RunningMesh(lod):new Mesh()
}
