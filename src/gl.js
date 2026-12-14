const fullVertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p;
 gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const skyFrag=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 outColor;
uniform vec3 rightV,upV,backV,low,mid,high,sunDir,sunTint;
uniform vec2 shift;
uniform float time,blackout;
uniform vec2 eclipse;
uniform int theme;
uniform sampler2D noiseTex;
float noise(vec2 p){vec2 f=fract(p);p=floor(p)+f*f*(3.-2.*f);return texture(noiseTex,(p+.5)/256.).r;}
float fbm(vec2 p){
 mat2 r=mat2(.8,.6,-.6,.8);
 float n=noise(p)*.5;p=r*p*2.14;
 n+=noise(p)*.25;p=r*p*2.03;
 n+=noise(p)*.15;p=r*p*2.1;
 return n+noise(p)*.1;
}
float stars(vec2 p){
 vec2 pos=floor(p),q=fract(p)-.5;
 float d=texture(noiseTex,(pos+.5)/256.).r;
 return smoothstep(.978,1.,d)*exp(-dot(q,q)*37.)*(.8+.2*sin(d*3000.+time*2.));
}
// A second, much closer world sits under the orbital roads. Intersect a
// sphere in sky space so the limb stays put through complete vertical loops.
vec3 orbitBelow(vec3 v,vec3 sky){
 vec3 axis=normalize(vec3(.248,-1.,.124));
 float facing=dot(v,axis);
 float arc=facing-.616;
 float day=max(0.,dot(v,normalize(vec3(-.57,.16,-.81))));
 vec3 rim=mix(vec3(.158,.412,1.),vec3(.826,.432,.932),day*day);
 sky+=rim*(.311*exp(-abs(arc)*31.)+.48*exp(-abs(arc)*196.));
 if(arc<-.003)return sky;
 float chord=sqrt(max(0.,facing*facing-.616*.616));
 vec3 sphere=(v*(facing-chord)-axis)*1.2692;
 float sun=smoothstep(-.27,.58,dot(sphere,normalize(vec3(-.557,-.09,-.742))));
 vec2 q=vec2(dot(sphere,vec3(.98,.221,0.)),dot(sphere,vec3(-.04,.12,1.)));
 vec2 tile=q*8.8+vec2(time*.0016,-.73);
 float stone=fbm(tile)+.041*noise(tile*17.);
 float land=smoothstep(.488,.521,stone);
 float coast=1.-smoothstep(.018,.124,abs(stone-.499));
 vec3 sea=mix(vec3(.012,.035,.125),vec3(.027,.258,.513),sun);
 vec3 plain=mix(vec3(.049,.056,.172),vec3(.017,.458,.478),sun);
 vec3 surface=mix(sea,plain,land)+vec3(.084,.431,.46)*coast*sun*.51;
 float grit=noise(tile*27.);
 float hubs=smoothstep(.558,.841,.63*grit+.37*noise(tile*86.));
 float ports=coast*land*(.12+1.26*hubs)*(.21+.79*noise(tile*3.));
 surface+=vec3(1.,.617,.188)*ports*(1.-.878*sun);
 vec2 wind=tile*1.194+vec2(time*.004,stone*.34);
 float whorl=fbm(wind+vec2(.65*sin(wind.y),.24*cos(wind.x*2.)));
 float clouds=smoothstep(.51,.777,whorl+.115*noise(tile*31.));
 surface=mix(surface,mix(vec3(.158,.226,.434),vec3(.827,.892,.986),sun),clouds*.726);
 float haze=1.-min(1.,chord*1.2692);
 surface=mix(surface,vec3(.11,.395,.753),haze*.54);
 surface+=rim*pow(haze,3.)*.71;
 surface+=vec3(.325,.563,.611)*exp(-abs(arc)*173.);
 return mix(sky,surface,smoothstep(-.003,.003,arc));
}
void main(){
 vec2 st=uv*2.-1.-shift;vec3 v=normalize(st.x*rightV+st.y*upV-backV);
 float y=max(.0,v.y),h=abs(v.y),s=max(0.,dot(v,sunDir)),dist=length(v-sunDir);
 vec3 col=mix(low,mid,smoothstep(-.11,.34,y));
 col=mix(col,high,smoothstep(.17,.91,y));col*=1.-smoothstep(.06,.85,-v.y)*.65;
 vec2 equi=vec2(atan(v.z,v.x),asin(clamp(v.y,-1.,1.)));
 vec2 p=v.xz/(.08+abs(v.y))*1.6;
 float t=time*.012;
 if(theme==2){
   float a=fbm(vec2(equi.x*10.+t,y*1.5-t));
   float b=fbm(p*2.+t*3.);
   col+=vec3(.14,.79,.88)*(max(0.,a-.49)*(.46+y)*.8+smoothstep(.57,.73,b)*y*y*.55);
   col+=vec3(.34,.88,.99)*(pow(s,12.)*.75+pow(s,160.)*.5);
 }else if(theme==8){
   // Two continuous curtains on the unit sphere. The waves wrap through
   // every heading, even when the driver is looking back from a jump.
   float a=equi.x;
   float mist=fbm(v.xz*vec2(6.,7.)+v.y*3.+vec2(.0,t));
   col=mix(low,mid,smoothstep(-.09,.184,v.y));
   col=mix(col,high,smoothstep(.04,.57,v.y));
   col+=vec3(.109,.053,.207)*smoothstep(.383,.69,mist)*smoothstep(.0,.41,y);
   col+=vec3(.83,.885,1.)*(stars(equi*97.)+stars(equi*188.)*.54)*smoothstep(.057,.284,y);
   for(int row=0;row<2;row++){
     float n=float(row),q=a+7.4*n+.21*y+t;
     float fold=.14*sin(3.*q+t*3.)+.062*cos(7.*q-t*5.)+.026*sin(19.*q+t*4.);
     float u=q+fold*.68-.13*y;
     float bottom=.17+.186*n+.47*fold+.034*cos(5.*u+t*6.);
     float h=y-bottom;
     float ribbon=smoothstep(-.066,.011,h)*exp(-max(h,0.)*(7.62-2.85*n));
     float filament=noise(95.*vec2(cos(u),sin(u))+vec2(2.,4.)*t);
     float threads=.42+.45*filament+.09*cos(367.*u)+.04*cos(597.*u);
     vec3 base=mix(vec3(.048,.96,.714),vec3(.143,.507,1.),n);
     vec3 color=mix(base,vec3(.729,.138,1.),smoothstep(.027,.302,h+.052*sin(u*12.)));
     col+=color*ribbon*threads*(.871+.31*sin(4.*q+t*11.))*(1.-smoothstep(.84,1.,y));
     col+=base*.102*exp(-abs(h)*8.);
   }
   vec2 face=vec2(dot(v,normalize(cross(vec3(0.,1.,0.),sunDir))),v.y-sunDir.y)*8.;
   float r=length(face);
   vec3 moon=vec3(.73,.925,1.)*(.9+.212*fbm(face*5.));
   moon*=.478+.52*smoothstep(-.71,.38,face.x+face.y*.37+sqrt(max(0.,1.-r*r))*.62);
   if(s>.82){
     col=mix(col,moon,1.-smoothstep(.989,1.012,r));
     col+=vec3(.39,.79,1.)*(.11*exp(-abs(r-1.)*8.)+.208*pow(s,63.));
   }
   col=mix(col,vec3(.055,.16,.301),smoothstep(.01,.44,-v.y));
 }else{
   float f=fbm(p*vec2(.85,1.4)+vec2(t,0.));
   float cloud=smoothstep(.42,.7,f)*smoothstep(.015,.22,y);
   if(theme==4||theme==0){
     float n=fbm(equi*vec2(3.3,4.9)+vec2(.6,t));
     float dust=smoothstep(.38,.84,n)*smoothstep(.04,.46,y);
     col+=mix(vec3(.12,.17,.45),vec3(.72,.08,.48),n)*dust*(theme==4?.8:.35);
     float a=(stars(equi*103.)+stars(equi*220.)*.5)*smoothstep(.08,.41,y);
     col+=vec3(.8,.9,1.)*a*(theme==4?1.4:.77);
   }
   vec3 cl=mix(mid,low,.24)+sunTint*(.16+.38*pow(s,3.))*(.92-f);
   if(theme==1)cl+=vec3(.62,.33,.26)*smoothstep(.38,.68,f);
   if(theme==3)cl*=.4;
   if(theme==5){
     float body=fbm(p*1.136+vec2(.18,.29)+t*.71);
     cl=mix(vec3(.982,.632,.452),vec3(.133,.167,.361),smoothstep(.28,.59,body));
     cl+=vec3(.34,.34,.5)*pow(s,5.);
     cloud=smoothstep(.376,.682,f)*smoothstep(.01,.27,y);
     col+=vec3(.46,.56,.97)*exp(-abs(y-.27)*7.)*pow(max(0.,cos(time*.579+equi.x*2.)),27.)*.34;
   }else if(theme==6){
     float w=fbm(p*1.176+vec2(3.94,1.77)+t*1.6);
     cl=mix(vec3(.58,.831,.908),vec3(1.,1.,.949),smoothstep(.37,.713,w));
     cloud=smoothstep(.431,.646,f+.186*(w-.42))*smoothstep(.008,.184,y);
     col+=vec3(.05,.116,.151)*(1.-smoothstep(.33,.83,y));
     float a=length(vec2(equi.x+1.927,(y-.035)*1.79));
     vec3 spect=.5+.5*cos((a-.73)*78.+vec3(0.,2.,4.));
     col+=spect*exp(-abs(a-.726)*22.)*y*.516;
   }
   if(theme==7){
     float towers=fbm(p*1.57+vec2(2.,.33)+t);
     float bank=f+.36*(towers-.52);
     cl=mix(vec3(.993,.804,.546),vec3(.535,.277,.483),smoothstep(.469,.876,bank));
     cl+=vec3(.23,.12,.033)*pow(s,14.);
     cloud=smoothstep(.31,.624,bank)*smoothstep(-.077,.279,v.y);
     // A backlit, continuous ridge beyond the last real rock face.
     float shore=.46*noise(v.xz*4.)+.23*noise(v.xz*17.)+.116*noise(v.xz*35.);
     float line=.016+.309*shore;
     float light=s*s*s;
     vec3 deck=mix(vec3(.536,.324,.524),vec3(.903,.537,.393),light);
     col=mix(vec3(.951,.626,.42),col,smoothstep(-.12,.43,v.y));
     col=mix(col,deck,.564*(1.-smoothstep(line-.026,line+.002,v.y)));
     col=mix(col,mix(vec3(.923,.625,.456),vec3(.505,.314,.587),smoothstep(.298,.698,bank)),smoothstep(.012,.36,-v.y));
     float spoke=atan(v.y-sunDir.y,v.x-sunDir.x);
     col+=sunTint*pow(s,8.)*(.068+.16*pow(abs(cos(13.*spoke+.007*time)),9.));
   }
   col=mix(col,cl,cloud*(theme==4?.16:.68));
   col+=sunTint*(.27*pow(s,6.)+.25*pow(s,36.))*(theme==7?.328:1.);
   if(theme==4||theme==0){
     float radius=theme==4?.32:.122;
     vec3 sx=normalize(cross(vec3(0.,1.,0.),sunDir)),sy=cross(sunDir,sx);
     vec2 q=vec2(dot(v,sx),dot(v,sy))/radius;
     q=mat2(.91,-.415,.415,.91)*q;
     float r=length(q);
     float z=sqrt(max(0.,1.-r*r));
     float lit=clamp(dot(vec3(q,z),normalize(vec3(-.7,.67,-.18)))*1.2+.22,0.,1.);
     vec3 planet=mix(vec3(.115,.125,.34),sunTint,lit);
     if(theme==4)planet*=.76+.24*noise(vec2(10.,q.y*45.+z*2.));
     planet+=sunTint*pow(1.-z,3.)*.75;
     float d=length(q*vec2(1.,5.8));
     float ring=smoothstep(1.23,1.26,d)*(1.-smoothstep(1.99,2.,d))*(.45+.43*sin(d*20.)+.15*cos(d*100.));
     if(s>.45){
       col+=sunTint*exp(-abs(r-1.)*9.)*.34;
       col=mix(col,planet,1.-smoothstep(.998,1.002,r));
       if((q.y<0.||r>1.)&&theme==4)col+=sunTint*max(0.,ring)*.88;
     }
   }else{
     float radius=theme==7?.149:(theme==1?.131:.081);
     if(theme==7)col+=vec3(1.,.799,.198)*.44*(exp(-abs(dist-.181)*429.)+exp(-abs(dist-.201)*185.));
     col+=vec3(1.,.87,.61)*(1.-smoothstep(radius-.002,radius+.002,dist))*(1.-.7*cloud);
     col+=sunTint*pow(s,90.)*(theme==7?.05:.32);
   }
 }
 if(theme==4&&v.y<-.001){
   vec2 lower=v.xz/(1.-v.y);
   float fill=smoothstep(.003,.306,-v.y);
   vec3 deep=vec3(.042,.037,.144)+vec3(.244,.031,.299)*noise(lower*7.);
   deep+=vec3(.618,.742,1.)*(stars(lower*167.)+.6*stars(lower*321.));
   col=orbitBelow(v,mix(col,deep,fill));
 }
 if(eclipse.x>0.){
   // Two disks move in angular space. The corona stays at a fixed bearing
   // as the rider rolls through the bend, so the planet has a real horizon.
   vec3 bearing=normalize(vec3(.94,.134,.316));
   vec3 R=normalize(cross(bearing,vec3(0.,1.,0.))),H=cross(R,bearing);
   vec2 p=vec2(dot(v,R),dot(v,H))/.201;
   float r=length(p),a=atan(p.y,p.x);
   if(dot(v,bearing)>.59){
     vec2 m=p-vec2(mix(-.876,.024,eclipse.y),.009);
     float moon=length(m);
     float rays=noise(vec2(cos(a)*32.,sin(a)*32.+time*.42));
     float thread=noise(vec2(cos(a)*105.,sin(a)*105.-time*.67));
     float aura=exp(-abs(r-1.)*(4.5+4.*thread));
     vec3 sky=col*.79+vec3(.675,.097,.373)*aura*(.658+rays+.47*thread);
     vec3 star=mix(vec3(1.,.164,.027),vec3(1.,.937,.42),.616+.38*noise(p*17.+time*.073));
     sky=mix(sky,star,1.-smoothstep(.992,1.006,r));
     vec3 shadow=vec3(.033,.008,.079)+vec3(.063,.034,.107)*noise(8.*m);
     sky=mix(sky,shadow,1.-smoothstep(.944,.96,moon));
     sky+=vec3(1.,.424,.081)*exp(-abs(moon-.955)*73.)*(.451+.32*thread);
     float flash=length(p-vec2(.926,.311));
     sky+=vec3(1.,.699,.378)*exp(-flash*8.)*smoothstep(.41,.93,eclipse.y);
     col=mix(col,sky,eclipse.x);
   }
 }
 outColor=vec4(col,max(0.,col.r-.93)*.4)*(1.-blackout);
}`;
const maxCopies=16;
const geoVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 tex;
layout(location=4) in float material;
layout(location=5) in float parameter;
uniform mat4 VP,placement[${maxCopies}];
uniform float time;
out vec3 P,N,C,L;
out vec2 U;
flat out int mat;
flat out float code;
void main(){
 mat4 model=placement[gl_InstanceID];
 mat=int(material+.5);code=parameter;L=position;
 vec4 pt=model*vec4(position,1.);
 if(mat==30){pt.x+=.17*sin(time*1.37+pt.y*.31+pt.z*.26)*tex.y;pt.z+=.08*cos(time*.73+pt.x*.49);}
 if(mat==36){pt.y+=.8*sin(.98*time+code+position.z*.38);pt.x+=1.73*cos(.74*time+code)+.3*sin(position.y*4.+time*2.);}
 if(mat==41){pt.y+=2.4*sin(.32*time+code);pt.x+=.42*sin(time+pt.y*1.61);}
 if(mat==42){pt.y+=sin(1.83*time+code+.22*position.z)*abs(position.x)*.112;}
 if(mat==21){pt.x+=sin(time*1.3+pt.x*.34+pt.y*.6)*.125;}
 if(mat==62){
   vec3 q=position;
   float push=sin(time*2.17+code);
   q.y+=.76*push;
   q.xz*=1.+.132*push;
   q.x+=max(0.,-q.y-1.)*.258*sin(time*1.65+position.y*.68+code);
   pt=model*vec4(q,1.);
 }
 if(mat==63){
   vec3 q=position;
   float k=max(0.,position.z);
   q.y+=k*.208*sin(time*2.38-.262*k+code);
   q.y+=abs(q.x)*.084*sin(time*1.7+code);
   pt=model*vec4(q,1.);
 }
 if(mat==60){
   float w=tex.x*tex.x,t=time*4.62-7.8*tex.x+code;
   pt.y+=w*(.77*sin(t)+.22*sin(1.81*t));pt.x+=.42*w*sin(t*.74);
   pt.z+=.36*w*cos(t+.2);
 }
 if(mat==25){pt.z+=sin(time*4.+pt.x*1.5+pt.z)*tex.x*.3;}
 if(mat==28)pt.y+=sin(time*.8+pt.x*.035+pt.z*.02)*.9;
 P=pt.xyz;N=mat3(model)*normal;C=color;U=tex;
 gl_Position=VP*pt;
}`;
const geoFrag=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 P,N,C,L;
in vec2 U;
flat in int mat;
flat in float code;
uniform vec3 eye,sunlight,sky,ambient,fog,primary,secondary,deck;
uniform float time,fogDist,stageLight,travel,signal;
uniform int theme,studio,roadLight;
uniform float ghost,blackout,pitLift;
uniform vec4 vehicle; // speed in metres/sec, brake, motor load, wheel phase
uniform vec4 railRight,railUp; // track basis plus lateral offset / light-pole phase
uniform vec2 exposure; // tunnel and passing overhead lights
uniform vec4 driverOrigin,driverSide,driverBack,exhaust,slipLight,slipPose;
uniform sampler2D atlas,noiseTex,reflection,shadowTex,livery,aoTex,decor;
uniform mat4 aoM[16];
uniform int useAO;
uniform vec2 screen;
uniform mat4 shadowVP;
out vec4 frag;
float sat(float v){return clamp(v,0.,1.);}
float stripe(float v,float center,float halfW,float aa){return 1.-smoothstep(halfW-aa,halfW+aa,abs(v-center));}
float rep(float v){return abs(fract(v+.5)-.5);}
float aaLine(float v,float center,float halfW){float a=min(halfW,max(.00015,fwidth(v)*.5));return stripe(v,center,halfW,a);}
float rnd(vec2 p){return texture(noiseTex,(floor(p)+.5)/256.).r;}
float smNoise(vec2 p){return texture(noiseTex,p/256.).r;}
vec3 softbox(vec3 r){
 float a=r.y*.82+.18*r.z+.13*r.x;
 float b=r.x*.75-r.z*.65;
 vec3 c=mix(vec3(.05,.055,.095),vec3(.23,.36,.56),smoothstep(-.35,.64,r.y));
 c+=vec3(.89,.94,1.)*stripe(a,.65,.072,.036)*smoothstep(-.86,-.56,b);
 c+=vec3(.7,.9,1.)*stripe(a,.29,.021,.014);
 c+=vec3(.24,.56,1.)*stripe(b,-.61,.12,.035)*smoothstep(-.24,.09,r.y);
 c+=vec3(1.,.52,.26)*stripe(r.z+.3*r.y,.89,.074,.034);
 c+=vec3(.13,.25,.38)*stripe(r.y,-.17,.014,.008);
 return c;
}
// Analytical reflections, in the track's banked frame, not the camera's.
// Overhead light sweeps use the distance travelled, so they stop with the car.
vec3 booth(vec3 r,vec3 p){
 vec3 v=normalize(r+vec3(p.x*.096,p.y*.089,p.z*.064));
 float k=.84*v.y+.26*v.z-.074*v.x;
 float a=v.x*.87-v.z*.49;
 vec3 c=mix(vec3(.034,.041,.076),vec3(.263,.339,.451),smoothstep(-.41,.77,v.y));
 float window=smoothstep(-.52,-.12,v.y);
 float panel=stripe(k,.551,.134,.061)*smoothstep(-.92,-.51,a);
 c+=vec3(.91,.963,1.)*panel*(.56+.41*stripe(k,.637,.011,.007));
 c+=vec3(.72,.88,1.)*stripe(k,.348,.016,.009)*window;
 c+=vec3(.32,.63,1.)*stripe(a,-.64,.071,.037)*window;
 c+=vec3(.44,.76,1.)*stripe(a,-.768,.015,.009)*window;
 c+=vec3(.99,.557,.26)*stripe(v.z+.313*v.y,.856,.078,.044);
 c+=vec3(.19,.65,.94)*stripe(v.y,-.16,.026,.011);
 c+=vec3(.18,.26,.36)*stripe(v.y,-.077,.029,.019);
 return c;
}
vec3 movingLight(vec3 r,vec3 p){
 float x=dot(railRight.xyz,r),y=dot(railUp.xyz,r);
 float z=dot(cross(railRight.xyz,railUp.xyz),r);
 float farSide=step(0.,x);
 vec3 neon=mix(primary,secondary,farSide);
 float nearSide=1.+.42*railRight.w*x;
 float phase=railUp.w-z*.37-.071*p.z;
 float post=1.-smoothstep(.024,.139,rep(phase));
 float band=stripe(y+x*railRight.w*.067,-.095,.052,.045);
 float bevel=stripe(y,.067,.021,.014);
 float arc=stripe(z+.24*x,.33,.068,.037)*smoothstep(.21,.69,y);
 float pulse=exposure.y;
 float overhead=(1.-smoothstep(.015,.137,rep(phase*.25)))*smoothstep(.41,.83,y);
 vec3 c=mix(vec3(.044,.056,.083)+deck*.117,sky*.59+vec3(.19,.255,.344),smoothstep(-.37,.77,y));
 c+=neon*nearSide*((band*.85+.42*bevel)*abs(x)+.187*max(0.,1.-abs(y)*2.));
 c+=mix(neon,vec3(1.),.53)*post*(.153+.79*abs(x))*(1.-smoothstep(.45,.77,abs(y)));
 c+=vec3(.7,.84,1.)*(arc*(.37+.68*pulse)+overhead*.45);
 c+=neon*.24*pow(max(0.,x*x),4.);
 return mix(c,c*.38+neon*band*.52,exposure.x);
}
vec3 shoulder(vec3 c){
 // Compress specular peaks without desaturating red and blue paint.
 vec3 t=max(c-vec3(.763),vec3(0.));
 return min(c,vec3(.763))+t/(1.+3.97*t);
}
// Project the live light footprint on whichever mesh actually receives it.
// In particular it cannot span a hole in a ramp or a route not taken.
vec3 reflectedLamps(vec3 world,vec3 n,float wet,bool wall){
 vec3 v=world-driverOrigin.xyz;
 if(dot(v,v)>196.||driverOrigin.w<=.001)return vec3(0.);
 vec3 u=cross(driverBack.xyz,driverSide.xyz);
 float x=abs(dot(v,driverSide.xyz)),z=dot(v,driverBack.xyz),height=abs(dot(v,u));
 float reach=driverOrigin.w*(1.-smoothstep(.48,wall?2.44:1.59,height));
 if(!wall)reach*=smoothstep(.38,.88,abs(dot(n,u)));
 float head=max(0.,-z-1.56);
 float line=abs(x-(.762+.104*head));
 float cone=(1.-smoothstep(.038,.541+head*.37,line))*smoothstep(.05,2.16,head)*(1.-smoothstep(3.31,11.7,head));
 vec3 pool=mix(vec3(.361,.57,1.),vec3(.73,.93,1.),.51)*cone*(.173+.075*driverBack.w);
 // Two compact pools under the driven axle, brighter on the loaded
 // tyre. A wave leaves the contact patch only on an awarded chain tier.
 if(slipLight.w>.001){
   float side=dot(v,driverSide.xyz);
   float outer=smoothstep(-.82,.581,side*slipPose.y);
   vec2 off=vec2(x-.945,z-slipPose.x);
   float dist2=dot(off,off);
   float heat=(.58+.42*outer)/(1.+dist2*2.16);
   float pulse=0.;
   if(slipPose.w>.001){
     float r=length(off*vec2(.917,1.223));
     float rim=r-slipPose.z;
     pulse=slipPose.w*(.54+.46*outer)/(1.+rim*rim*31.);
     pulse*=smoothstep(.71,1.276,x)*(1.-smoothstep(.18,2.,-off.y));
   }
   pool+=slipLight.rgb*slipLight.w*(heat*.643+.527*pulse);
 }
 if(wall)return pool*reach*.89;
 float spread=clamp(z-1.23,0.,4.6),lengthwise=spread-1.19;
 float tail=(x-.779)/(.37+.091*spread);
 float ruby=1./(1.+tail*tail*2.6+lengthwise*lengthwise*1.51);
 float brake=driverSide.w;
 float gap=1.-smoothstep(.0,.284,abs(x-.77));
 ruby*=smoothstep(.61,1.88,z)*(1.-smoothstep(2.88,5.1+brake,z))*(.81+.26*gap);
 pool+=vec3(1.,.026,.067)*ruby*(.33+.697*brake);
 float hot=(x-.26)/(.424+spread*.123);
 float charge=smoothstep(1.22,2.06,z)*(1.-smoothstep(2.25,6.06,z))/(1.+hot*hot);
 pool+=exhaust.rgb*min(1.,exhaust.w)*charge*.411;
 return pool*reach*(.75+.49*wet);
}
float ambientOcclusion(vec3 n){
 if(useAO==0||studio!=1)return 1.;
 float sum=0.,shade=0.;
 for(int i=0;i<16;i++){
   mat4 m=aoM[i];
   vec3 axis=normalize(vec3(m[0].z,m[1].z,m[2].z));
   float w=max(0.,-dot(n,axis));
   vec3 q=(m*vec4(P+.009*n,1.)).xyz*.5+.5;
   vec2 off=vec2(i%4,i/4);
   vec2 u=(q.xy+off)*.25;
   float z=texture(aoTex,u).r;
   float h=smoothstep(.00018,.0042,q.z-z);
   // Two offset taps soften the stepped patches on the wing supports.
   float h1=smoothstep(.00031,.005,q.z-texture(aoTex,u+vec2(.00058,.00023)).r);
   float h2=smoothstep(.00031,.005,q.z-texture(aoTex,u-vec2(.00058,.00023)).r);
   shade+=w*(.46*h+.27*(h1+h2));
   sum+=w;
 }
 return 1.-.586*shade/max(.01,sum);
}
float shadow(){
 vec3 q=(shadowVP*vec4(P,1.)).xyz*.5+.5;
 if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
 float a=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   float z=texture(shadowTex,q.xy+vec2(float(i),float(j))*.00125).r;
   a+=smoothstep(-.0015,.0005,z-q.z+.002);
 }
 return .51+.49*a/9.;
}
// Stable light-space texels kept under the moving chase camera.
float trackShade(vec3 n){
 vec3 q=(shadowVP*vec4(P+.052*n,1.)).xyz*.5+.5;
 vec3 fringe=abs(q-.5);
 float fade=1.-smoothstep(.384,.488,max(fringe.x,max(fringe.y,fringe.z)));
 if(fade<=.001)return 1.;
 vec2 pixel=q.xy*1536.-.5;
 vec2 base=(floor(pixel)+.5)/1536.;
 float bias=.000146+.00025*(1.-abs(dot(n,sunlight)));
 vec4 z=vec4(texture(shadowTex,base).r,
            texture(shadowTex,base+vec2(1.,0.)/1536.).r,
            texture(shadowTex,base+vec2(0.,1.)/1536.).r,
            texture(shadowTex,base+vec2(1.)/1536.).r);
 vec4 s=smoothstep(vec4(q.z-bias-.00008),vec4(q.z-bias+.00008),z);
 vec2 t=fract(pixel);
 return mix(1.,mix(mix(s.x,s.y,t.x),mix(s.z,s.w,t.x),t.y),fade);
}
float ripples(vec2 p){
 vec2 u=p*vec2(1.04,.76);
 u+=.6*vec2(sin(u.y*1.36+time*.73),cos(u.x-time*.81));
 float a=sin(u.x*1.76+sin(u.y*1.71+time*.69)+time*.81)+cos(u.y*1.82+sin(u.x+time*.6)-time*.59);
 float b=sin(u.x*2.08+u.y-time*.41)+cos(.74*u.x-u.y*1.9+time*.41);
 return pow(max(0.,1.-.75*abs(a+.55*b)),3.);
}
vec4 sampleDecor(vec2 tc,float id){
 vec2 cell=vec2(mod(id,4.),floor(id/4.));
 return texture(decor,(cell+clamp(vec2(tc.x,1.-tc.y),.006,.994))*vec2(.25,.2));
}
vec4 logo(float id,vec2 uv){
 bool badge=id<36.||id>=64.;
 vec2 size=badge?vec2(8.,32.):vec2(4.,16.);
 float slot=id>=64.?id-28.:id;
 vec2 cell=vec2(mod(slot,size.x),floor(slot/size.x));
 return texture(atlas,(cell+clamp(vec2(uv.x,1.-uv.y),.002,.998))/size);
}
void main(){
 vec3 view=eye-P;float d=length(view);view/=max(.0001,d);
 vec3 n=normalize(N+vec3(.000001));if(dot(n,view)<0.)n=-n;
 vec3 ref=reflect(-view,n);
 float edge=sat(1.-dot(n,view)),fres=edge*edge*edge;
 float ndl=dot(n,sunlight),diff=smoothstep(-.4,.84,ndl);
 float spec=max(0.,dot(ref,sunlight)),up=.5+.5*n.y;
 vec3 col=C;float bloom=0.,alpha=1.;
 vec3 light=ambient+vec3(.27,.29,.36)*up+vec3(.37,.33,.29)*diff;
 if(mat==0||mat==19||mat==21||mat==25||mat==28){
   col*=light;
   if(mat==19){
     // Mineral bands and impact bowls stay locked to spinning asteroids.
     float q=.58+.42*smNoise(L.xz*.42+L.y*.32);
     col*=q;col+=secondary*.12*(1.-up);
     if(theme==4&&code>0.){
       vec3 stone=L/code;
       vec2 rock=stone.xz+vec2(.627,-.72)*stone.y;
       float grain=smNoise(rock*19.);
       vec3 tile=stone*1.418+grain*.071,cell=floor(tile);
       vec2 seed=cell.xz+vec2(.97,19.53)*cell.y;
       vec3 slip=vec3(rnd(seed),rnd(seed+3.3),rnd(seed+6.71))-.5;
       vec3 crater=fract(tile)-.5+slip*.243;
       float r=length(crater)/(.283+.167*slip.x);
       float bowl=1.-smoothstep(.382,1.012,r);
       float lip=1.-smoothstep(.01,.211,abs(r-.96));
       float fleck=smoothstep(.659,.905,smNoise(rock*8.)*.65+grain*.321);
       col*=.767+.407*grain-.33*bowl;
       col+=vec3(.321,.347,.5)*(lip*(.16+.57*smoothstep(-.16,.17,crater.y-crater.x))+fleck*.52)*(.29+.71*diff);
       col+=primary*(.039+.141*diff)*edge+secondary*(1.-diff)*.134;
     }
   }
   if(mat==21)col+=C*.18;
   if(mat==28){col+=C*(.36+.28*sin(time*2.+P.y));bloom=.18;}
 }else if(mat==1||mat==2||mat==3||mat==4||mat==5||mat==16||mat==26||mat==29){
   float sh=studio==1?shadow():1.;
   bool onCar=vehicle.x>=0.;
   bool touring=onCar&&studio==0;
   vec3 r=studio==2?vec3(ref.x,-ref.y,ref.z):ref;
   vec3 env=onCar?(touring?movingLight(r,L):booth(r,L)):softbox(r);
   float lambert=diff*sh;
   float ao=mix(.7,1.,smoothstep(.037,.91,abs(L.y)));
   float sheen=pow(spec,71.)*.28+pow(spec,345.)*.69;
   float side=touring?dot(n,railRight.xyz):n.x;
   vec3 edgeLight=touring?mix(primary,secondary,smoothstep(-.4,.4,side)):mix(vec3(.42,.72,1.),vec3(1.,.637,.358),.5+.5*side);
   float top=touring?.5+.5*dot(n,railUp.xyz):up;
   float moving=touring?exposure.y:0.;
   float rim=fres+pow(abs(side),5.)*.24;
   vec3 bouncer=edgeLight*rim;
   if(mat==1||mat==29){
     vec3 dye=mat==29?texture(livery,U).rgb:C;
     float bright=dot(dye,vec3(.27,.55,.18));
     vec3 soft=mix(vec3(.28,.306,.374),vec3(.562,.59,.655),top);
     soft+=vec3(.35,.318,.249)*lambert;
     soft+=vec3(.083,.095,.11)*smoothstep(.4,.78,ndl);
     if(touring){
       soft=mix(soft,soft*(.836+.19*primary),.47);
       soft+=.123*moving*top;
     }
     vec3 surface=dye*soft*ao*(.81+.19*sh);
     float flake=0.;
     if(studio==1){
       vec2 p=L.xz+L.y*vec2(.319,.691);
       float attenuation=1.-smoothstep(.28,1.52,length(fwidth(p))*145.);
       flake=(smNoise(p*166.)-.5)*attenuation;
     }
     float clear=.172+.408*fres+.03*diff+.063*flake;
     // Printed wing film has a satin finish. Preserve its lettering in the
     // reflection of the overhead panel.
     if(mat==29&&L.y>1.142){clear*=.51;sheen*=.418;}
     if(studio==1)surface+=dye*.06*smoothstep(.68,.92,bright);
     if(code==88.){
       // Pigmented, polished aluminium and a deeper highlight inside the dish.
       float radial=length(L.yz);
       surface=dye*(.482+.353*top+.3*lambert);
       surface*=.744+.37*smoothstep(.149,.232,radial)+.14*stripe(radial,.073,.024,.019);
       env*=mix(dye,vec3(1.),.415);
       clear+=.303;
     }
     col=surface+env*clear*(.71+.29*sh)+bouncer*.204;
     col+=vec3(1.,.953,.89)*sh*sheen*(.878+.19*flake);
     col+=dye*flake*.047;
     if(onCar){
       col=shoulder(col);
       // A thin ink edge preserves the outline even under the strongest rim.
       col*=.218+.782*smoothstep(.012,.129,1.-edge);
     }
     bloom=(.15+.04*bright)*pow(spec,150.)+.028*moving;
   }else if(mat==2||mat==16){
     float alloy=mat==2?1.:.27;
     col=C*(.291+.241*lambert+.259*top)+env*(.11+.559*alloy);
     col+=vec3(.87,.92,1.)*pow(spec,114.)*.68+bouncer*.117;
     col*=sh*.64+.36;
     if(onCar)col=shoulder(col);
   }else if(mat==3){
     // Taper the twill before a fibre becomes smaller than a screen pixel.
     vec2 p=vec2(L.x+L.y*.53,L.z+L.y*.92)*66.;
     float vis=1.-smoothstep(.37,1.5,length(fwidth(p)));
     float weave=sin(3.14159*(p.x+p.y))*sin(3.14159*(p.x-p.y))*vis;
     col=C*light*(.903+.308*weave)+env*(.069+.16*fres+.032*weave)+vec3(pow(spec,50.)*.12);
   }else if(mat==4){
     col=C*(.437+.599*top+.31*diff)+vec3(.05,.065,.089)*(fres+.32*top)+vec3(pow(spec,18.)*.068)+env*.028;
     col*=.67+.33*sh;
     if(code==87.&&studio==1){
       // Subtle chevrons across the tyre, plus two narrow moulding seams.
       // Work in wheel space and fade the design below the pixel footprint.
       float radial=length(L.yz),x=abs(L.x);
       float a=atan(L.y,L.z+.00001)*5.092958;
       float stepSize=length(fwidth(L))*11.3;
       float tread=smoothstep(.377,.411,radial)*(1.-smoothstep(.16,.187,x));
       float phase=a+x*3.91;
       float grooves=aaLine(rep(phase),0.,.079)*smoothstep(.026,.069,x);
       grooves=max(grooves,aaLine(x,.067,.0052));
       float edgeBand=aaLine(rep(phase-.117),0.,.041)*smoothstep(.05,.11,x);
       float wear=smNoise(vec2(a*3.37,L.x*110.))-.5;
       tread*=1.-smoothstep(.184,.662,stepSize);
       col*=1.+tread*(.096-.514*grooves+.093*wear);
       col+=vec3(.073,.085,.113)*tread*edgeBand*(.336+.664*diff);
     }
   }else{
     // Tint below the clear bubble and a second, offset reflection from
     // the inside of the glazing. Keep a dark band against the gasket.
     float h=.5+.5*r.y;
     col=C*(.384+.73*h)+env*(.315+.49*fres)+bouncer*.17;
     col+=vec3(.09,.3,.39)*pow(max(0.,1.-abs(r.y+.18)),7.);
     if(studio!=0){
       float line=r.x+.317*r.z+.075*L.z;
       float tint=smoothstep(-.09,.87,r.y);
       col+=vec3(.45,.661,.794)*stripe(line,.343,.027,.013)*tint;
       col+=vec3(.45,.7,.885)*stripe(line,.284,.009,.005)*tint;
       col+=vec3(.239,.537,1.)*stripe(r.z-.27*r.y,-.034,.012,.005)*.42;
     }
     if(mat==26)col+=vec3(.42,.075,.12)*smoothstep(.15,.9,r.y);
     col=shoulder(col+vec3(.411*sheen+.7*pow(spec,284.)));
     col*=.34+.66*smoothstep(.007,.149,1.-edge);
   }
   if(touring){
     col*=1.-.205*exposure.x;
     col+=edgeLight*(.025+moving*.043)*top;
   }
 }else if(mat==68){
   // The prism breaks the bright core up into tiny vertical reflector cells.
   float glass=.33+.56*up+.2*diff;
   if(code<.5){
     col=C*(.59+.3*glass+.54*vehicle.y)+.17*softbox(ref);
   }else if(code<1.5){
     float a=U.x*5.0;
     float rib=(1.-smoothstep(.05,.26,rep(a)))*(1.-smoothstep(.11,.57,fwidth(a)));
     float centre=1.-smoothstep(.0,.48,abs(U.y-.51));
     float power=.68+vehicle.y*.66+.21*centre-.17*rib;
     col=C*power+vec3(.22,.057,.043)*centre+vec3(.48,.27,.19)*vehicle.y;
     bloom=.51+.44*vehicle.y+.09*centre;
   }else if(code<2.5){
     col=C*(.5+.2*up+.38*vehicle.y)+.21*softbox(ref);bloom=.26+.47*vehicle.y;
   }else{
     col=C*(.76+vehicle.z*.77)+vec3(.137,.17,.18)*(.67+vehicle.z);
     bloom=.49+.49*vehicle.z;
   }
 }else if(mat==69){
   vec2 p=U*2.-1.;float radius=length(p);
   if(radius>1.015)discard;
   float wave=atan(p.y,p.x)*1.59155+radius*.49-vehicle.w*.31831;
   float blade=smoothstep(.22,.43,fract(wave));
   blade=mix(blade,.51,smoothstep(.1,.61,fwidth(wave)+.004*vehicle.x));
   float rim=smoothstep(.76,.98,radius),power=vehicle.z;
   col=mix(vec3(.026,.044,.088),vec3(.38,.43,.5),blade*(1.-.59*rim));
   col+=C*(.19*rim+power*(.86-.33*radius))+vec3(.22*power);
   bloom=power*.88;
 }else if(mat==71){
   vec2 v=abs(U*2.-1.);
   float lens=max(v.x,v.y);
   float surge=driverOrigin.w*(1.-smoothstep(6.,35.,length(driverOrigin.xyz-P)));
   float focus=1.-smoothstep(.27,.92,lens);
   vec3 ink=C;
   float detail=0.;
   if(code==1.)detail=.39*step(.56,fract(5.*U.y));
   else if(code==2.){
     detail=.137*aaLine(rep(U.y*4.),0.,.085);
     focus*=1.-.66*aaLine(v.x,.751,.073);
     ink=mix(vec3(1.,.187,.062),C,1.-.884*v.x);
   }else if(code==3.){
     detail=.39*abs(v.x-U.y);
     focus=1.-smoothstep(.034,.85,v.x);
     ink+=vec3(.093,.192,.349)*fres;
   }else if(code==4.){
     detail=.44*aaLine(v.x,.692,.105);
   }else if(code==5.){
     detail=.41*step(.61,fract(U.x*4.5+.473*U.y));
   }else detail=.326*aaLine(rep(3.*U.x),0.,.052);
   float power=.549+.29*surge+.13*up;
   vec3 glass=ink*(power+.143*focus-detail);
   col=glass+vec3(.29,.3,.328)*focus*(.779+surge*.47);
   col+=vec3(.138)*aaLine(lens,.942,.034);
   bloom=(.363+focus*.227+.313*surge)*power;
 }else if(mat==6||mat==20||mat==27){
   float s=code<0.?step(-code-.1,signal):code==0.?1.:.74+.26*sin(time*4.+P.z*.21+P.x*.16+code);
   if(mat==20)s=signal>=4.?1.:.14;
   if(mat==27)s=signal>=4.?.09:s;
   col=C*(.19+.99*s)+vec3(.105*s);bloom=s*.95;
 }else if(mat==7||mat==8){
   vec4 a=logo(code,U);if(a.a<.38)discard;
   col=C*a.rgb;
   if(mat==7)col=col*(.77+.26*diff)+softbox(ref)*.12;
   else{bloom=max(col.r,max(col.g,col.b))*.51;col*=1.05+.075*sin(P.y*51.+time*12.);}
 }else if(mat==9){
   float x=U.x,z=U.y,q=abs(x);
   float seam=rep(z/7.5)*7.5;
   float a=smNoise(vec2(x*2.,z*.45)),b=smNoise(vec2(x*96.,z*56.));
   float lane=abs(mod(x+2.4,4.8)-2.4);
   float groove=aaLine(lane,.92,.32)*.52+aaLine(lane,1.15,.35)*.24;
   vec3 base=deck*(.93+.18*a+.082*(b-.5)-.13*groove+(q<2.36?.052:0.));
   float gloss=smNoise(vec2(x*8.,z*.19))*.55+.45;
   base+=vec3(.13,.15,.21)*gloss*(.15+pow(edge,4.))+.13*sky*pow(edge,5.);
   base+=sunlight.y*vec3(.4,.36,.31)*pow(spec,58.);
   base*=1.-.17*aaLine(seam,0.,.032);
   base+=vec3(.09)*aaLine(seam,.051,.018);
   float rim=aaLine(q,2.4,.136);
   base=mix(base,vec3(.09,.12,.18),rim);
   base=mix(base,mix(vec3(.78,.84,.9),primary,.36),aaLine(q,2.4,.061)*.88);
   base+=primary*aaLine(q,2.4,.035)*smoothstep(.55,.62,fract(z*.16));
   float edgeMark=aaLine(q,6.84,.25);
   float hatch=smoothstep(.47,.51,fract((z-q*.6)/3.2));
   base=mix(base,mix(primary,vec3(.93,.92,.87),hatch),edgeMark*.95);
   base=mix(base,primary,aaLine(q,6.39,.045));
   base+=mix(primary,secondary,step(0.,x))*(.2*exp(-abs(q-6.7)*.69)+.15*gloss*pow(edge,3.));
   float stud=1.-smoothstep(.032,.065,length(vec2(seam-.16,abs(q-2.4)-.26)));
   base+=vec3(.29)*stud;
   base*=1.-.31*smoothstep(6.88,7.3,q);
   float joint=aaLine(seam,0.,.115);
   float tab=aaLine(lane,1.78,.275)*joint;
   base=mix(base,vec3(.105,.14,.206),tab*.82);
   float inset=aaLine(lane,1.78,.14)*aaLine(seam,0.,.058);
   base+=vec3(.24,.26,.33)*inset;
   base+=vec3(.076,.089,.12)*aaLine(lane,1.624,.022);
   base*=1.-.16*aaLine(lane,1.571,.012);
   float corner=aaLine(q,6.15,.067)*smoothstep(.45,.5,fract(z*.69));
   base+=primary*.49*corner;
   float reflected=max(0.,1.-rep(z*.052+.16*x)*2.);
   vec3 hue=mix(primary,secondary,step(0.,x));
   base+=hue*(.025+.08*reflected*reflected)*smoothstep(.19,6.61,q);
   base*=.81+.087*smNoise(vec2(x*.069,z*.052));
   base+=vec3(.18,.21,.28)*pow(edge,4.)*(.26+.57*smNoise(vec2(12.*x,z*.039)));
   if(theme==2)base+=primary*.139*pow(smNoise(vec2(x*.6,z*.51+time*.4)),4.);
   if(theme==1)base+=vec3(.104,.04,.015)*sin(z*.33+x*.21);
   // Injection-moulded race lanes. The coloured seams are narrow enough
   // for an assisted drift to pass over them without snagging a wheel.
   float wet=.9+.1*smNoise(vec2(x*27.,z*1.3));
   float pickup=rep(z*.0521);
   float pool=exp(-.14*(q-4.17)*(q-4.17)-pickup*pickup*22.);
   float away=smoothstep(2.,6.7,q);
   float thin=pow(max(0.,1.-abs(lane-1.921)*10.),3.);
   float ridge=pow(max(0.,1.-abs(lane-2.33)*2.71),2.);
   base*=1.-.28*ridge-.13*aaLine(q,7.12,.21);
   base+=vec3(.87,.86,1.)*wet*pool*(.073+.08*away);
   base+=thin*vec3(.109,.107,.12);
   float rush=smoothstep(.7,.89,fract(z*.019-time*.42));
   base+=hue*wet*(.14+.24*rush)*away*away;
   float turn=abs(code)>4.?sign(code):0.;
   float kind=code-10.*turn;
   if(kind>0.){
     float ring=exp(-pow(rep(z/(kind==1.?14.4:14.388))*6.4,2.));
     base*=.756+.14*ring;
     base+=(.094+.22*pow(edge,2.))*hue*ring*gloss;
   }
   if(theme==0){
     // Satin patches across naturally dark stretches of wet track.
     float streak=smNoise(vec2(x*4.5,z*.093));
     base+=hue*pow(abs(sin(x*1.34+z*.054+streak*.53)),9.)*(.061+.14*pool)*wet;
   }else if(theme==1){
     float grain=sin(x*87.+smNoise(vec2(x*21.,z*.462))*9.);
     base=mix(base,base*vec3(1.18,1.,.893),.52);
     base+=vec3(.124,.065,.074)*pow(away,2.);
     base+=.011*grain;
     base=mix(base,vec3(.714,.23,.145),aaLine(q,6.76,.239)*hatch);
   }else if(theme==2){
     float a1=ripples(vec2(z*.481,x*.65));
     float w2=ripples(P.xz*.74+P.y*.53+vec2(9.));
     base*=vec3(.752,.968,1.12);
     base+=vec3(.051,.146,.157)*(a1+.5*w2)*(.39+pool*.5+.34*gloss);
   }else if(theme==3){
     float punched=length(vec2(rep(x*6.1),rep(z*5.)));
     base=mix(base,base*.34,step(1.758,lane)*(1.-smoothstep(.18,.33,punched)));
     base=mix(base,mix(vec3(.085,.076,.097),vec3(.986,.647,.051),step(.5,fract((z-q*.85)*1.08))),aaLine(q,6.67,.34));
     base+=vec3(.34,.068,.006)*(pool*.34+away*away*.57);
     base+=.061*vec3(.549,.632,.866)*aaLine(rep(z/2.5),0.,.013);
   }else if(theme==4){
     vec2 hex=vec2(x*1.21,z*.788);
     hex.x*=.577;
     float h=min(length(fract(hex)-.5),length(fract(hex+.5)-.5));
     base+=vec3(.076,.18,.33)*(1.-smoothstep(.02,.059,h))*(.4+away);
     base+=vec3(.09,.063,.221)*(.66+.34*sin(x+z*.55))+.079*hue*pool;
   }else if(theme==5){
     float wire=abs(lane-1.81+.29*max(0.,1.-2.7*rep(z*.118)));
     float run=pow(fract(z*.033-time*.936),6.);
     float hot=aaLine(wire,.049,.042)*(.393+.522*run);
     base+=mix(vec3(.987,.516,.14),vec3(.02,.956,1.),step(0.,x))*hot;
     base*=1.03-.162*aaLine(rep(z/3.75),.01,.017)*step(1.45,lane);
     bloom=hot*.31;
   }else if(theme==6){
     base=mix(base,vec3(.624,.771,.837),.234);
     float tile=rep((z+.351*q)/.87);
     base=mix(base,vec3(.09,.46,.475),.61*step(1.911,lane)*aaLine(tile,0.,.052));
     base+=vec3(.092,.212,.214)*pool*gloss;
     base+=vec3(.152,.246,.312)*pow(spec,13.)*(.46+a*.676);
   }else if(theme==7){
     // Inlaid brass double fillets and a scalloped tile motif.
     float lap=rep(z*.258),v=length(vec2(lap,(q-5.87)*.423));
     float arc=aaLine(v,.489,.024)+.54*aaLine(v,.409,.017);
     float inlay=max(aaLine(lane,1.94,.041),aaLine(lane,1.829,.016));
     base*=vec3(.973,.919,1.019);
     base+=vec3(.253,.142,.009)*(inlay+arc*step(5.4,q));
     base+=vec3(.363,.176,.039)*pool*gloss+.08*vec3(1.,.68,.16)*pow(spec,21.);
   }else if(theme==8){
     float grain=smNoise(vec2(x*.587,z*.135));
     float vein=abs(smNoise(vec2(.783*x+grain,.513*z))-.5);
     float cut=(1.-smoothstep(.003,.039,vein))*smoothstep(.35,.7,grain);
     base=mix(base,vec3(.174,.448,.618),.18+.13*grain);
     base+=vec3(.077,.16,.123)*cut+vec3(.016,.178,.17)*pool*gloss;
     base+=mix(vec3(.49,.22,.87),vec3(.21,.87,.726),grain)*smoothstep(.27,.916,away)*.22;
     base+=vec3(.29,.67,.74)*aaLine(lane,1.896,.046)*(.37+.41*pow(fract(.044*z-time*.574),5.));
   }
   // Recessed pins and short brushed shoulders, band limited in the distance.
   if(d<67.){
     float proximity=1.-smoothstep(31.,65.,d);
     float groove=abs(q-6.036);
     float stud=length(vec2(groove,rep(z*.533333)*1.875));
     float hardware=1.-smoothstep(.073,.095,stud);
     float fastener=aaLine(stud,.067,.015)*.61+aaLine(stud,.028,.011)*.33;
     base=mix(base,vec3(.046,.064,.089)+vec3(.63,.696,.793)*fastener,hardware*proximity);
     float caseLine=aaLine(q,5.853,.029)+aaLine(q,6.238,.016);
     base+=mix(vec3(.074,.092,.142),hue*.38,gloss)*caseLine*proximity;
     float aperture=1.-smoothstep(.031,.111,rep(z/12.));
     float sideLight=1.-smoothstep(.0,2.36,abs(x-sign(x)*6.56));
     base+=hue*sideLight*(.046+.194*aperture)*gloss*proximity;
   }
   if(turn!=0.){
     // The outer kerb marks the danger side. The inner lane carries
     // a recessed amber tracing line and swept direction markers.
     float lateral=x*turn;
     vec3 gold=vec3(1.,.627,.077);
     vec3 guide=mix(gold,primary,(theme==2||theme==4||theme==6||theme==8)?.69:.149);
     float curb=aaLine(q,6.652,.399);
     float tooth=smoothstep(.472,.51,fract((z-.6*lateral)*.389));
     base=mix(base,mix(vec3(.083,.091,.144),gold,tooth),curb*.952);
     float line=aaLine(lateral,3.203,.055);
     float chase=.55+.45*pow(fract(z*.053-time*.687),3.);
     base=mix(base,guide,line*.806);
     float halo=exp(-abs(lateral-3.203)*1.96)*(.23+gloss*.118);
     base+=guide*halo*chase;
     float along=mod(z+3.,26.);
     float cut=abs(mod(along,4.)-2.);
     float u=lateral-4.321+.566*cut;
     float mark=aaLine(u,0.,.143)*(1.-smoothstep(11.8,12.,along))*(1.-smoothstep(1.42,1.71,cut));
     float fin=aaLine(u,-.298,.044)*(1.-smoothstep(11.8,12.,along))*(1.-smoothstep(.745,1.064,cut));
     base=mix(base,guide*(1.11-.18*cut)+.131*chase,mark*.929);
     base+=guide*fin*.521;
     float ribs=aaLine(lateral,-5.742,.471)*step(.53,fract(z*.389+.361*lateral));
     base=mix(base,vec3(.82,.21,.053),ribs*.512);
     base+=gold*.083*exp(-abs(lateral+5.84))*(1.+gloss);
     bloom=(mark*.397+line*.293)*chase;
   }
   col=base*(.87+.17*diff)+C*.038;
   if(d<32.)col+=reflectedLamps(P,n,gloss,false);
 }else if(mat==10){
   float u=U.x,v=U.y;
   float lightStrip=aaLine(v,.81,.095);
   float ch=step(.55,fract(u*.185-abs(v-.42)*.85))*(1.-step(.66,v));
   float zone=step(.65,fract(u*.0333));
   col=mix(C*light,primary*.68+.21,ch*zone*.45);
   col=mix(col,C*.29,aaLine(rep(u/3.75),0.,.012));
   col+=C*.18*aaLine(v,.06,.028);
   float den=rep(u/3.75);
   col*=.77+.16*v+.12*sin(11.*v);
   col=mix(col,vec3(.08,.104,.155),aaLine(v,.36,.034));
   col+=vec3(.19)*aaLine(v,.427,.021);
   float screw=length(vec2((den-.08)*3.75,(v-.597)));
   col=mix(col,vec3(.15,.19,.26),1.-smoothstep(.049,.063,screw));
   col+=vec3(.52)*(1.-smoothstep(.019,.041,screw));
   vec3 neon=code>0.?secondary:primary;
   float pulse=pow(max(.0,1.-fract(u*.077-time*.95)),6.);
   float square=step(.22,fract((u-v*.28)*1.63));
   float inset=smoothstep(.089,.2,den);
   float indent=aaLine(v,.638,.061)*inset;
   if(theme==1){
     col=mix(col,vec3(.956,.117,.072),.46);
     col=mix(col,vec3(.2,.061,.104),aaLine(v,.419,.072));
     col+=vec3(.943,.682,.234)*aaLine(v,.38,.014);
     neon=vec3(1.,.607,.133);
   }else if(theme==2||theme==6){
     // Overlapping wave enamel on the two water circuits.
     float wave=.485+.054*sin(u*3.6);
     col+=neon*aaLine(v,wave,.026)*.45;
     col+=vec3(.421,.714,.761)*aaLine(v,wave+.11,.014)*inset;
   }else if(theme==7){
     col=mix(col,vec3(.319,.046,.058),.476);
     float bar=abs(den*3.75-.89)+abs(v-.51)*1.59;
     col+=vec3(.918,.546,.136)*(.817*aaLine(bar,.281,.048)+aaLine(v,.311,.024));
   }else if(theme==8){
     float ice=aaLine(abs(v-.469),.369*rep(u*.978),.021);
     col+=neon*(ice*.34+aaLine(v,.608,.023)*.44);
   }else if(theme==3){
     float hazard=step(.5,fract(u*.69-v*.5));
     col=mix(col,mix(vec3(.116,.085,.104),vec3(.895,.536,.05),hazard),aaLine(v,.219,.154));
   }else{
     col=mix(col,vec3(.048,.079,.129),indent);
     col+=neon*aaLine(v,.651,.02)*square*inset*(.36+.57*pulse);
   }
   col=mix(col,neon*(.73+.37*pulse)+.159,lightStrip);
   col+=neon*pow(max(0.,1.-abs(v-.81)*3.),3.)*.18;
   bloom=lightStrip*(.56+.39*pulse);
   if(d<32.){
     float nearby=1.-smoothstep(5.,27.,length(P-driverOrigin.xyz));
     col+=reflectedLamps(P,n,1.,true)+neon*nearby*driverOrigin.w*.17*(.49+lightStrip);
   }
 }else if(mat==11){
   // Façade bays have a lit back wall, a recessed side and a dark
   // transom. Resolve these to the mean room colour at skyline distance.
   vec2 w=U,id=floor(w),cell=fract(w)-.5;
   vec2 footprint=max(fwidth(w),vec2(.002));
   float footprintMax=max(footprint.x,footprint.y);
   float near=1.-smoothstep(.098,.319,footprintMax);
   float shape=rnd(floor(id*vec2(.232,.319))+floor(code));
   float h=rnd(id+floor(code)*13.);
   vec2 frame=mix(vec2(.291,.343),vec2(.433,.293),step(.5,shape));
   vec2 f=abs(cell);
   vec2 blur=clamp(footprint*.43,.016,.22);
   vec2 pane=1.-smoothstep(frame-blur,frame+blur,f);
   float win=pane.x*pane.y;
   float power=step(.532+sin(id.y*.57+code)*.12,h);
   vec3 lights=mix(primary,vec3(1.,.677,.341),step(.761,shape));
   lights=mix(lights,vec3(.561,.594,1.),.283*step(shape,.42));
   float interior=.756;
   if(near>.0){
     vec2 slope=vec2(dot(vec3(n.z,0.,-n.x),view),view.y);
     vec2 back=cell-slope*(.158+.043*h)/max(.36,1.-edge);
     float wall=smoothstep(-.059,.057,max(abs(back.x)-frame.x,abs(back.y)-frame.y));
     float ceiling=smoothstep(.184,.28,back.y);
     float sill=1.-smoothstep(-.272,-.144,back.y);
     float mullion=1.-smoothstep(.012,.037+.58*footprint.x,f.x);
     float blind=1.-smoothstep(-.052,.024,cell.y+.49-h);
     float lamp=1.-smoothstep(.034,.116,abs(back.y-.176));
     interior=mix(interior,(.921-.37*wall+.157*ceiling-.339*sill+.653*lamp)
       *(1.-.58*mullion*step(.22,shape))*(1.-.5*blind),near);
   }
   float far=smoothstep(.271,.938,footprintMax);
   float litWin=mix(win*power*interior*(h*.591+.133),.078,far);
   col=C*(.535+.284*up+.179*diff)+vec3(.02)*win+lights*litWin;
   col+=sky*.167*pow(edge,2.);
   float line=aaLine(rep(.25*w.y),0.,.016);
   float steel=aaLine(rep(w.x*.16667),0.,.013);
   float prism=pow(max(0.,1.-abs(ref.x*.53+ref.z*.94+sin(code)*.49)),2.);
   vec3 lit=mix(secondary,primary,fract(code*.291));
   col+=lit*prism*(.051+.113*up)+vec3(.18,.147,.258)*smoothstep(.02,.92,ref.y);
   col*=1.-.42*line-.38*steel;
   col+=lit*aaLine(rep(.25*w.y),.022,.0067)*near*.207;
   if(mod(code,3.)<1.){
     float levels=step(.8,fract(w.y*.071));
     col*=1.-.476*levels;
     col+=lit*aaLine(rep(.071*w.y),0.,.012)*.34;
   }
   bloom=litWin*.354;
 }else if(mat==12||mat==75){
   vec2 p=P.xz*.11;
   float w=smNoise(p+time*.4)+.45*smNoise(p*4.-time*.78);
   if(theme==0){
     // A grid of moving traffic far below the skyport. Towers already
     // occlude it in depth, with no extra geometry along the driving line.
     vec2 streets=P.xz*.02143;
     vec2 rows=abs(fract(streets+.5)-.5);
     float band=min(rows.x,rows.y);
     float distRoad=1.-smoothstep(.048,.082,band);
     float strip=1.-smoothstep(.003,.018,abs(band-.052));
     float along=rows.x<rows.y?streets.y:streets.x;
     float direction=rows.x<rows.y?sign(sin(streets.x*6.2832)):sign(sin(streets.y*6.2832));
     float block=floor((rows.x<rows.y?streets.x:streets.y)+.5);
     vec2 phase=vec2((along-time*.411*direction)*9.,block*5.+direction);
     float trail=smNoise(phase);
     vec3 ink=mix(vec3(1.,.271,.133),vec3(.377,.804,1.),step(0.,direction));
     col=mix(vec3(.067,.094,.191),vec3(.109,.189,.302),w);
     col+=ink*(distRoad*(.066+smoothstep(.686,.952,trail)*.68)+strip*.311);
     col+=vec3(.376,.235,.294)*smNoise(streets*7.)*(1.-distRoad)*.396;
   }else if(theme==3){
     col=mix(vec3(.25,.01,.015),vec3(1.,.3,.025),smoothstep(.39,.89,w));
     col+=vec3(1.,.83,.1)*step(.96,w)*.52;bloom=.43*w;
   }else if(theme==5){
     float cells=smNoise(P.xz*.008+time*.007);
     col=mix(vec3(.87,.637,.554),vec3(.317,.325,.58),smoothstep(.23,.734,cells+w*.179));
     col+=vec3(.42,.328,.321)*pow(1.-cells,2.);
   }else if(theme==6){
     float sunbeam=ripples(P.xz*.121);
     col=mix(vec3(.025,.409,.54),vec3(.06,.836,.774),w*.45+sunbeam*.35);
     col=mix(col,fog,.321*edge)+vec3(.331,.319,.23)*smoothstep(1.17,1.3,w+.3*sunbeam);
     if(mat==75){
       float tide=U.y+.084*(w-.66)+.041*sin(time*1.71+code+P.x*.42);
       float bubbles=smNoise(P.xz*.96+vec2(-.18,.23)*time);
       float rim=aaLine(tide,.423,.089)+aaLine(tide,.683,.033)*.638;
       float level=1.-smoothstep(.274,.846,tide);
       float pearl=clamp((.562*level+rim*.74)*(.21+.731*bubbles+.323*sunbeam),0.,1.);
       col=mix(col,vec3(.829,1.,.968),pearl);
       bloom=.147*pearl;
     }
   }else{
     col=mix(C,sky,.21*edge+w*.09);
     if(theme==7){
       float white=smNoise(P.xz*.014+time*.016)+.31*smNoise(P.xz*.028);
       col=mix(vec3(.67,.401,.53),vec3(1.,.926,.765),smoothstep(.386,.9,white));
     }
     if(theme==8){
       float beam=smNoise(vec2(P.x*.008,P.z*.037)+time*.006);
       col=mix(vec3(.019,.077,.201),vec3(.114,.547,.591),beam*.84+w*.14);
       col+=vec3(.43,.32,.65)*pow(max(w-.22,0.),3.);
     }
     col+=primary*pow(max(0.,w-.45),3.)*.4;
   }
 }else if(mat==13){
   // Wet lacquered turntable, fine concentric grooves, real reflected body.
   vec2 p=P.xz;float r=length(p),a=atan(p.y,p.x);
   float t=smNoise(p*4.),b=smNoise(p*69.);
   vec2 suv=gl_FragCoord.xy/screen+vec2(b-.5,t-.5)*.0017;
   vec2 spread=(.37+.97*smoothstep(.91,2.69,r))*vec2(.001,.00168);
   vec3 body=.4*texture(reflection,suv).rgb;
   body+=.15*(texture(reflection,suv+spread).rgb+texture(reflection,suv-spread).rgb);
   spread.x=-spread.x;
   body+=.15*(texture(reflection,suv+spread).rgb+texture(reflection,suv-spread).rgb);
   float mask=1.-smoothstep(3.9,5.8,r);
   col=vec3(.062,.087,.14)+vec3(.04,.061,.086)*t+vec3(.023)*b;
   col+=vec3(.12,.17,.27)*pow(edge,2.);
   col+=vec3(.05,.077,.113)*smoothstep(1.2,3.1,r);
   col+=vec3(.15,.21,.29)*pow(max(0.,dot(ref,normalize(vec3(-.83,.2,.4)))),22.);
   col*=.94+.025*aaLine(rep(r*7.),.22,.16);
   col*=1.-.09*aaLine(rep(a*2.5465),.0,.003);
   col*=1.-.55*aaLine(r,3.38,.081);
   col+=vec3(.15,.21,.31)*aaLine(r,3.25,.011);
   float marks=aaLine(r,3.11,.036)*step(.87,fract(a*24.83));
   col+=vec3(.27,.36,.46)*marks;
   float band=aaLine(r,3.38,.023)*step(.13,fract(a*.95493+.015));
   float flash=aaLine(r,3.62,.012)*step(.57,fract(a*1.91+.07));
   vec3 accent=primary/max(.47,max(primary.r,max(primary.g,primary.b)));
   vec3 rim=mix(vec3(.13,.72,1.),accent,.35)+vec3(.036,.061,.086);
   col+=rim*(band+.38*flash+.26*exp(-abs(r-3.38)*9.));
   // Eight precision sectors per half-turn. Leave the centre as a
   // continuous mirror; the runner, sockets and indexing lines live outside.
   float turn=a*.159154943;
   float gap=rep(turn*16.);
   float unitMark=rep(turn*128.);
   float outer=smoothstep(3.47,3.495,r);
   float rimEdge=aaLine(r,3.482,.018)+aaLine(r,4.682,.016);
   float panels=aaLine(r,3.973,.452)*smoothstep(.017,.034,gap);
   float thin=aaLine(r,4.245,.144)*step(.095,gap);
   float vent=aaLine(rep(turn*256.+r*2.),0.,.234);
   float detail=1.-smoothstep(.13,.62,fwidth(turn)*256.);
   float ink=thin*mix(.387,vent,detail);
   float longMark=step(.419,rep(turn*32.+.5));
   float label=aaLine(unitMark,0.,.057+.087*longMark)*aaLine(r,3.578,.031+.037*longMark);
   float lock=aaLine(r,3.811,.103)*(1.-smoothstep(.219,.258,gap));
   float sweep=smoothstep(.32,1.,.5+.5*cos(6.283185*(turn-time*.048)*3.));
   vec3 alloy=mix(vec3(.107,.127,.168),vec3(.161,.22,.321),t);
   alloy+=vec3(.012,.021,.029)*b+.085*softbox(ref);
   col=mix(col,alloy,panels*.616);
   col*=1.-outer*(.49*aaLine(gap,0.,.014)+.58*ink+.48*lock);
   col+=vec3(.097,.132,.186)*rimEdge;
   col+=vec3(.441,.5,.581)*label*(.56+.35*longMark);
   float led=aaLine(r,4.51,.032)*step(.096,gap);
   col+=accent*(.073+.127*sweep)*outer*(.21+panels);
   col+=(accent+vec3(.26,.21,.115))*led*(.33+.76*sweep);
   col+=vec3(.177,.198,.227)*aaLine(r,4.557,.006);
   col+=rim*exp(-abs(r-4.32)*3.9)*.044;
   col+=vec3(.19,.25,.29)*aaLine(r,4.18,.017);
   col+=vec3(.312,.391,.52)*aaLine(r,2.896,.006)*smoothstep(.36,.49,gap);
   float sh=exp(-pow(length(P.xz*vec2(.71,.475)),3.)*1.33);
   col*=1.-(.72-.51*pitLift)*sh;
   col*=.5+.5*shadow();
   float seal=exp(-dot(abs(P.xz)-vec2(.945,1.067),abs(P.xz)-vec2(.945,1.067))*14.);
   col+=body*mask*(.246+.136*edge)*(.83+.14*b);
   col*=1.-.64*seal*(1.-pitLift);
   if(pitLift>0.){
     float arc=aaLine(r,2.661,.009)+.17*exp(-24.*abs(r-2.661));
     col+=rim*pitLift*arc*(.356+.421*smoothstep(.09,.12,gap));
   }
   bloom=band*.749+flash*.26+led*(.176+.37*sweep);
 }else if(mat==14||mat==22){
   vec2 q=U-.5;float w=max(0.,1.-dot(q,q)*4.);
   if(mat==14){col=C*(w*w*w*.56+pow(w,16.)*.62)*code;bloom=col.r*.24;}
   else{col=C;alpha=w*w*code;}
 }else if(mat==15){
   float a=length((U-.5)*2.);alpha=(1.-smoothstep(.48,1.,a))*code;col=C;
 }else if(mat==17){
   float q=mod(floor(U.x)+floor(U.y),2.);
   col=mix(vec3(.045,.06,.095),vec3(.94,.97,1.),q);
 }else if(mat==18){
   vec2 st=U;
   float dx=abs(st.x-.5)-.5,margin=code>0.?.089/code:0.;
   if(dx>margin||st.y<0.||st.y>1.)discard;
   float t=fract(st.y*3.+abs(st.x-.5)*1.38-time*1.45);
   float ar=smoothstep(.21,.24,t)*(1.-smoothstep(.69,.72,t));
   float edge2=step(.45,abs(st.x-.5));
   float pixels=.74+.26*step(.17,fract(st.y*91.))*step(.19,fract(st.x*84.));
   col=C*.19+C*(ar*.71+edge2*.45)*pixels+vec3(.23)*ar*pow(pixels,2.);
   col+=vec3(.16,.26,.26)*stripe(t,.788,.025,.016);
   col*=1.-.59*step(.481,abs(st.x-.5));
   bloom=.15+ar*.51+edge2*.24;
   if(code>0.&&dx>=-margin){col=vec3(.945,1.,1.);bloom=.52;}
   if(d<32.)col+=reflectedLamps(P,n,.56,false)*.564;
 }else if(mat==23){
   float a=step(.52,fract(P.y*2.6+time));
   col=C*code*(.13+a*.06+fres*.41);bloom=.05;
 }else if(mat==30){
   vec4 petal=sampleDecor(U,code);
   if(petal.a<.43)discard;
   float back=max(0.,dot(-view,sunlight));
   col=petal.rgb*C*(.89+.096*diff+.21*U.y)+vec3(.24,.123,.06)*back*back;
   bloom=.065*smoothstep(.73,1.,col.r);
 }else if(mat==31){
   vec4 a=sampleDecor(U,code);
   if(a.a<.32)discard;
   float scan=.94+.06*sin(U.y*433.+time*14.7);
   float sweep=1.-smoothstep(.01,.073,rep(time*.069-U.x*.27+U.y*.07-code*.22));
   col=a.rgb*C*scan*(1.07+.15*sweep)+.03*sweep;
   bloom=max(max(col.r,col.g),col.b)*.43;
 }else if(mat==32){
   float ribs=.85+.15*smoothstep(.18,.32,rep(U.y*14.));
   float gas=.95+.045*sin(4.*time+P.z)+.04*sin(time*12.8);
   col=C*(ribs+.42)*gas+vec3(.59,.219,.082)*up;
   col*=.65+.51*(1.-abs(U.y-.5));
   bloom=.69;
 }else if(mat==33){
   vec2 q=U;
   float fresnel=pow(1.-max(.001,dot(view,n)),2.35);
   float ripple=ripples(P.xz*.29+P.y*.26);
   float bolt=aaLine(rep(q.x*.06946),0.,.013);
   vec3 reflected=mix(primary,secondary,smoothstep(.32,.68,ref.x*.5+.5));
   float streak=pow(max(0.,1.-.7*abs(ref.x*4.-ref.y*2.1)),8.);
   float edge3=aaLine(q.y,.025,.009)+aaLine(q.y,.98,.011);
   col=mix(C,vec3(.177,.743,.921),.32+.41*ripple)+reflected*(streak*.63+edge3*.56+bolt*.32);
   col+=vec3(.47,.68,.9)*fresnel;
   alpha=.117+.29*fresnel+.12*ripple+.29*streak+.33*bolt+.15*edge3;
 }else if(mat==34){
   float phase=U.y*1.3+time*2.78+code;
   vec2 v=vec2(U.x*56.,phase);
   float spray=.51*smNoise(v)+.24*smNoise(v*2.9)+.25*smNoise(v*.34);
   float foam=1.-smoothstep(.017,.222,rep(U.x*.96+.024));
   float seam=1.-smoothstep(.1,.79,abs(sin(U.y*.69+time+code)));
   if(theme==3){
     col=mix(vec3(.69,.042,.009),vec3(1.,.88,.22),smoothstep(.19,.93,spray+.088*seam));
     bloom=.38+.4*foam+.25*spray;
   }else{
     col=mix(vec3(.113,.46,.74),vec3(.77,1.,1.),smoothstep(.22,.82,spray+seam*.135+foam*.22));
     bloom=.19*foam;
   }
 }else if(mat==35){
   float w=1.-abs(U.x-.5)*2.;
   float fog=.4+.56*smNoise(P.xz*.029+P.y*.077+time*.07);
   float v=pow(w,1.64)*sin(3.14159*U.y)*fog*.55;
   col=C*v*code;bloom=.06*v;
 }else if(mat==36||mat==42){
   col=C*(.63+.56*diff+.25*up);
   if(mat==42)col+=vec3(.16,.37,.35)*ripples(P.xz*.55+P.y*.021);
   else col+=vec3(.1,.36,.48)*edge;
 }else if(mat==37){
   vec2 uv2=vec2(fract(U.x*.52-U.y*.36),U.y);
   float band=smoothstep(.506,.529,uv2.x);
   col=mix(vec3(.052,.068,.096),C,band)*(.84+.15*diff+.21*up)*(.91+.16*smNoise(P.xz*38.4));
   col=mix(col,vec3(.16,.2,.26),1.-smoothstep(.09,.12,min(U.y,1.-U.y)));
 }else if(mat==38){
   float a=smNoise(vec2(U.x*7.+time,U.y*16.-time*12.));
   float f=pow(max(.0,1.-abs(U.x-.5)*2.),.86)*(1.-U.y);
   float w=smoothstep(.04,.71,f*(a*1.6+.68));
   col=mix(vec3(.89,.087,.008),vec3(1.,.889,.42),w)*w;
   bloom=w*.56;
   if(code<0.){col*=vec3(.87,.46,.18)*(-code);bloom*=.61;}
 }else if(mat==72){
   // Project the strata onto two intersecting planes to wrap the ridgeline.
   vec2 rock=vec2(P.x*.083+P.z*.061,P.y*.021);
   float cut=smNoise(vec2(P.z*.033-P.x*.046,P.y*.013));
   float deep=smNoise(rock+vec2(.83*cut,1.42*cut));
   float grain=smNoise(rock*3.64+deep*.62);
   float ledge=aaLine(rep(P.y*.034-.44*cut+.047*grain),0.,.091);
   float fracture=smoothstep(.26,.73,deep*.604+.23*cut+.19*grain);
   float melt=smoothstep(.09,.82,n.y*.49+cut*.38+.31*deep);
   float warmth=smoothstep(-.33,.731,ndl+deep*.36);
   vec3 lightFace=theme==7?vec3(1.,.625,.38):vec3(.636,.914,.964);
   vec3 shade=theme==7?vec3(.184,.125,.235):vec3(.052,.178,.34);
   vec3 rockColor=mix(shade,C,fracture*.56+.21)*(.53+.266*up+.28*warmth);
   col=mix(rockColor,lightFace,(.093+.172*ledge+.338*melt)*warmth);
   if(theme==8)col=mix(col,vec3(.667,.878,.992),smoothstep(.41,.761,melt*.63+.32*grain+.32*n.y)*.72);
   col+=lightFace*pow(fres,2.)*.112;
 }else if(mat==73){
   // Rice-paper panels: the lattice fades to its average at a distance.
   float x=U.x*12.,y=U.y;
   float sharp=1.-smoothstep(.19,.67,fwidth(x));
   float bars=max(aaLine(rep(x),0.,.044),aaLine(rep(x*.25),0.,.032));
   bars=max(bars,aaLine(rep(y*4.),0.,.054));
   float band=aaLine(y,.773,.028)+aaLine(y,.196,.041);
   float flame=.825+.126*sin(.8*time+code+P.z*.14)+.04*sin(time*2.73+P.x*.3);
   float paper=.63+.258*sin(3.14159*y)+.127*rnd(floor(P.xz*.119));
   col=mix(C*paper*flame+vec3(.116,.038,.014),vec3(.339,.04,.019),.762*max(bars,band)*sharp);
   col+=vec3(.227,.132,.05)*(1.-sharp);
   bloom=.204*paper*(1.-bars*sharp);
 }else if(mat==39){
   vec2 p=vec2((P.x-.76*P.z)*.39,P.y*.139);
   float x=.42*smNoise(p)+.18*smNoise(p*2.81)+.14*smNoise(p*7.11);
   float ledge=smoothstep(.41,.61,x+.07*sin(P.y*.94+x*6.));
   col=C*(light*.86+.1)*(.58+x*.51+ledge*.23);
   if(theme==6){
     // Salt undercuts and hanging growth collect in cracks instead of
     // repeating the same horizontal bands across the whole gorge.
     float escarp=smNoise(P.xz*.099+vec2(P.y*.013,-P.y*.007));
     float veins=smNoise(P.xz*.363+vec2(P.y*.017,-P.y*.028)+escarp*.37);
     float mark=smNoise(P.xz*.931+P.y*.075);
     float hollow=smoothstep(.617,.873,.297*escarp+.636*veins+.171*mark);
     float fault=rep(P.y*.086+escarp*.373+veins*.188);
     float calcite=aaLine(fault,0.,.054)*(.028+.253*veins);
     col*=.596+.463*escarp+.487*veins-.329*hollow;
     col+=vec3(.678,.537,.402)*(calcite+.181*pow(veins,3.))*(.69+.31*diff);
     float moss=smoothstep(.532,.839,x*.38+.44*escarp+.282*mark+.172*up);
     col=mix(col,vec3(.102,.352,.194)+vec3(.162,.241,.069)*mark,moss*.736);
   }
   if(theme==7&&code==7.){
     float seam=smNoise(P.xz*.347+P.y*.008);
     float flute=smoothstep(.38,.81,seam*.69+x*.85);
     col*=.771+.41*flute;
     col=mix(col,vec3(.137,.316,.326),smoothstep(.58,.844,.234*up+.35*flute+x*.62)*.63);
     col+=vec3(.211,.112,.073)*aaLine(rep(P.y*.073+x*.219),0.,.054)*(.34+flute);
   }
   if(theme==1)col=mix(col,vec3(.273,.29,.298),.64*smoothstep(.54,.81,x+up*.32));
   if(theme==3){
     float crack=pow(1.-min(1.,abs(sin(p.y*2.+p.x*.56+x*7.))),13.);
     col+=primary*crack*.41;
   }
 }else if(mat==40){
   float t=fract(U.x-time*code);
   col=C*(.16+.84*pow(max(0.,1.-3.*t),4.));bloom=t<.1?.72:.09;
 }else if(mat==41){
   float r=length(2.*U-1.);
   if(r>=1.)discard;
   col=C*(.023+.36*stripe(r,.879,.061,.045)+.64*pow(max(0.,1.-length(U-vec2(.31,.763))*4.),2.));
   bloom=.15;
 }else if(mat==43){
   float v=1.-abs(U.y-.5)*2.;
   col=C*(.77+.26*sin(U.x*.035+time))*pow(v,2.);bloom=.6;
 }else if(mat==44){
   vec2 q=U+floor(mod(vec2(code*.41,code*.738),vec2(12.,6.)));
   vec2 id=floor(q);
   float a=rnd(id+code),b=rnd(id.yx*37.);
   float bounce=pow(max(0.,sin(time*(4.+a)+a*11.)),2.)*.122;
   q.y-=bounce*smoothstep(.03,.26,fract(U.y));
   vec3 crowd=sampleDecor(fract(q/vec2(12.,6.)),15.).rgb;
   vec2 st=fract(U)-.5;
   float stick=aaLine(st.x+.229+.179*sin(a*83.+time*3.1)*st.y,0.,.041)*step(.13,st.y);
   float lamp=step(.62,b)*(.5+.46*sin(3.7*time+code+a*25.))*stick;
   vec3 hue=mix(primary,secondary,step(.44,a));
   col=crowd*(.477+.18*U.y/5.)+vec3(.021,.035,.08)+hue*.09+vec3(.14,.188,.193)*crowd.r;
   col+=lamp*(hue+.63);bloom=lamp*.61;
 }else if(mat==45){
   vec2 cell=fract(U);
   float seam=aaLine(rep(U.x),0.,.033);
   float beam=aaLine(rep(U.y),0.,.074);
   float a=rnd(floor(U)+code);
   float officeDetail=1.-smoothstep(.113,.294,max(fwidth(U.x),fwidth(U.y)));
   vec2 offset=cell-vec2(dot(view,vec3(n.z,0.,-n.x)),view.y)*.316;
   float rear=smoothstep(.042,.172,offset.x)*(1.-smoothstep(.845,.971,offset.x));
   float shade=smoothstep(.11,.321,offset.y);
   float dots=aaLine(offset.y,.801,.061);
   float divider=aaLine(cell.x,.49,.023);
   float office=(.396+.36*rear+.263*shade+.491*dots)*(1.-.61*divider);
   vec3 tint=mix(primary,vec3(1.,.668,.351),step(.799,a));
   col=mix(vec3(.028,.083,.151),sky,.269*up)+softbox(ref)*.206;
   col+=tint*(step(.626,a)*.492*mix(.853,office,officeDetail)+.082*edge);
   col+=vec3(.27,.37,.46)*aaLine(cell.y,.126,.021)*officeDetail;
   col*=.97-.49*seam-.29*beam;
   bloom=.16*step(.68,a);
 }else if(mat==46){
   float a=aaLine(rep(U.x),0.,.033)+aaLine(rep(U.y),0.,.066);
   float h=rnd(floor(U)+code);
   col=C*(.68+.32*h)+vec3(.16,.17,.31)*a+.55*softbox(ref);
   col+=sky*(.17+.17*pow(edge,3.));
 }else if(mat==47){
   col=C*light;
   float cut=aaLine(rep(U.x+U.y*.61),0.,.024)+aaLine(rep(U.x-U.y*.61),0.,.024);
   col+=vec3(.125)*cut+.114*softbox(ref);
 }else if(mat==48){
   float band=pow(max(.0,1.-fract(U.x-time*code)),2.);
   float fade=pow(max(0.,1.-abs(U.y-.5)*2.),.54);
   col=C*band*fade;bloom=band*fade;
   }else if(mat==51){
   float scroll=fract(U.x*.399-abs(U.y-.5)*.679);
   float chevron=smoothstep(.392,.462,scroll)*(1.-smoothstep(.768,.855,scroll));
   float z=pow(fract(U.x*.076-time*.776),3.);
   col=mix(vec3(.058,.052,.13),C*(.776+.4*z),chevron*.98);
   col*=.835+.164*step(.237,fract(U.y*13.));
   bloom=chevron*.521;
 }else if(mat==56){
   float phase=fract(time*.257+code*.047);
   float z=1.-smoothstep(.044,.091,abs(phase-.337));
   float a=pow(max(0.,1.-2.*abs(U.x-.5)),3.);
   col=C*a*(z+.13);bloom=a*z*.8;
 }else if(mat==57){
   vec2 p=P.xz*.21;
   float tint=.29*smNoise(p*.8)+.326*smNoise(p*3.39)+.225*smNoise(p*15.91);
   col=mix(C*.658,vec3(.718,.947,.26),tint*tint*1.72)*(.547+.31*up+.32*diff);
 }else if(mat==58){
   float v=aaLine(rep(U.x),0.,.045)*.24+aaLine(rep(U.y),0.,.051)*.346;
   float seed=rnd(floor(U));
   col=C*(light*.81+.143)*(.916+seed*.199-v);
   col+=vec3(.261,.174,.093)*aaLine(rep(U.x),.117,.029)*aaLine(rep(U.y),.118,.036);
 }else if(mat==59){
   vec2 v=(U-.5)*2.;
   float n=smNoise(v*4.13-time*.36+code)+smNoise(v*7.71+time*.45)*.33;
   float w=clamp(1.-dot(v,v),0.,1.);
   col=C*w*w*(.07+n*.27);
   bloom=w*w*.053;
 }else if(mat==65){
   float row=floor(U.y);
   vec2 q=vec2(fract(U.x*11.+mod(row,2.)*.5)-.5,fract(U.y));
   float curve=.899-q.x*q.x*.861;
   float piping=aaLine(q.y,curve,.069);
   float compound=aaLine(q.y,.97,.032);
   vec3 mail=mix(C*.313,C,clamp((q.y+.14)*1.33,0.,1.))*(.77+.378*diff);
   mail+=vec3(.1,.31,.29)*fres+vec3(.91,.89,.634)*pow(spec,29.);
   col=mix(mail,vec3(.99,.687,.169),.67*piping);
   col+=vec3(.093,.38,.637)*compound;
   bloom=.074+.087*piping;
 }else if(mat==66){
   // Fresnel rim, trapped grain and fine internal cracks. Use the world
   // position so the veins continue uninterrupted across the cut facets.
   vec2 q=P.xz*.187+P.y*vec2(.028,.021);
   float body=smNoise(q*.461);
   float vein=abs(smNoise(q+.47*body)-.48);
   float cracks=(1.-smoothstep(.003,.024+fwidth(vein),vein))*smoothstep(.33,.65,body);
   float streak=pow(max(0.,1.-abs(ref.y+.31*ref.x+.44*ref.z)),8.);
   float line=aaLine(rep(U.x),0.,.016);
   vec3 fluid=mix(vec3(.081,.376,.624),vec3(.108,.941,.783),body);
   col=C*(.361+.26*diff+.295*up)+fluid*(.128+.263*fres+.23*cracks);
   col+=mix(vec3(.45,.183,.78),vec3(.871,.958,1.),up)*(.44*streak+.373*fres+.22*line);
   float channel=smNoise(vec2(dot(P.xz,vec2(.481,.393)),P.y*.019));
   float bevel=pow(max(0.,1.-abs(ref.z+.27*ref.x-.05)),6.);
   float pocket=smNoise(q*vec2(.7,1.)+.65*channel+view.xz*.279);
   float prism=smoothstep(.66,.978,pocket+.19*channel);
   vec3 facets=mix(vec3(.184,.134,.746),vec3(.294,.986,.945),smoothstep(.36,.811,channel));
   col=mix(col,facets,prism*.273+bevel*.19);
   col+=vec3(.2,.417,.884)*pow(spec,33.)*.51+vec3(.64,.973,1.)*pow(prism,5.)*.18;
   bloom=.051+.149*streak+.12*line+.17*cracks;
 }else if(mat==67){
   float v=U.y,a=U.x+v*.38;
   float wave=smNoise(vec2(a*9.+.849*time,1.708*v-.71*time));
   float fine=smNoise(vec2(a*63.+.4*time,v*.377));
   float rim=(1.-smoothstep(.024,.123,v))*smoothstep(.0,.037,v);
   float fall=smoothstep(.0,.119,v)*pow(1.-v,1.84);
   vec3 bands=mix(C,vec3(.376,.12,.962),smoothstep(.16,.818,v));
   col=bands*(rim*.419+fall*(.26+.694*wave+.29*fine))*code;
   bloom=code*(.15*fall+.136*rim);
 }else if(mat==64){
   float v=U.y*.0129;
   float u=U.x+.047*v+.042*sin(v*1.861+time*.381);
   float gas=smNoise(vec2(u*26.+time*.363,v*1.336))+.413*smNoise(vec2(u*64.,v*4.125));
   vec3 space=mix(vec3(.016,.038,.136),vec3(.243,.062,.435),smoothstep(.31,.958,gas));
   float seed=rnd(vec2(floor(u*286.),1.57));
   float s=fract(v*(1.7+seed)+time*(1.25+seed)+seed*65.);
   float comet=pow(s,2.+15.*seed)*aaLine(fract(u*286.),.48,.033+seed*.072);
   float stars=step(.919,seed)*pow(s,3.)*aaLine(fract(u*286.),.54,.144);
   float tail=aaLine(rep(u*47.+v*.263),.089,.019)*(.349+.24*cos(14.*v+time));
   vec3 beam=mix(vec3(.198,.68,1.),vec3(.974,.205,.621),smoothstep(.28,.91,seed));
   col=space+beam*(1.232*comet+tail+stars)+vec3(.32,.41,.879)*pow(gas*.795,5.);
   bloom=.48*comet+.29*tail+.63*stars;
 }else if(mat==62){
   float vein=aaLine(rep(U.x*12.+.211*sin(U.y*8.7+time)),0.,.051);
   float hem=aaLine(U.y,.834,.052);
   float pulse=.5+.5*sin(8.*U.y-time*3.7+code);
   col=C*(.74+.26*up+.194*pulse)+vec3(.346,.455,.628)*(vein*.89+hem+fres*.88);
   bloom=.163+.241*vein+.215*hem+.147*pulse;
 }else if(mat==63){
   float noise=smNoise(L.zx*1.4)+.286*smNoise(L.zy*4.8);
   float glints=ripples(P.xz*.451+P.y*.086);
   float ridges=aaLine(rep(U.x*28.),.412,.073)*(1.-smoothstep(-1.16,-.74,L.y))*(1.-smoothstep(-3.,3.,L.z));
   col=C*(.63+.229*diff+.258*up+.137*noise-.192*ridges);
   col+=vec3(.128,.434,.495)*glints*(.479+up*.66)+vec3(.13,.229,.339)*edge+.172*pow(spec,27.);
 }else if(mat==61){
   // Coordinates are arclength along the channel and height on a curling sheet.
   vec2 line=vec2(U.x*.91+code,U.y*3.8-time*.92);
   float stretch=smNoise(line*.82);
   float n1=smNoise(line*vec2(2.5,1.2)+stretch*1.86);
   float n2=smNoise(line*vec2(6.6,2.5)+n1);
   float crest=smoothstep(.79,.992,U.y+.135*(n2-.5)+.21*(stretch-.46));
   float spray=smoothstep(.628,.76,.4*stretch+.4*n1+.2*n2);
   float tissue=smNoise(vec2(4.2*U.x,11.*U.y-time)+vec2(n2,n1)*1.47);
   float thread=aaLine(n1+.188*n2+.092*tissue,.793,.039);
   vec3 aqua=mix(vec3(.018,.179,.396),C,.165+.67*U.y+.15*up);
   col=aqua*(.79+.226*diff+.26*n1)+vec3(.05,.15,.253)*pow(fres,.67);
   col+=vec3(.084,.235,.22)*thread*(.36+.64*U.y)+.17*(tissue-.5);
   col=mix(col,vec3(.871,1.,1.),clamp(crest+.83*spray+.24*pow(spec,22.),0.,1.));
   bloom=.089*spray+.169*crest;
 }else if(mat==60){
   // Staggered semicircles of foil on the woven carp streamers.
   vec2 g=vec2(U.x*13.,U.y*12.);
   float zig=mod(floor(g.x),2.)*.5;
   float edge=length(vec2(fract(g.x)-.183,(fract(g.y+zig)-.5)*1.086));
   float scales=aaLine(edge,.639,.052)*smoothstep(.254,.285,U.x)*(1.-smoothstep(.796,.88,U.x));
   float seam=aaLine(U.x,.237,.034)+aaLine(U.x,.047,.019)+aaLine(U.x,.826,.017);
   col=mix(C,vec3(1.,.89,.61),clamp(seam+.773*scales,0.,1.));
   col*=.846+.329*diff+.154*up;bloom=seam*.34;
 }else if(mat==54){
   // Recessed LEDs and moving arrows distinguish the selected outside lane
   // from the boosts, which use broad green bars across the road.
   float x=abs(U.y-.5)*2.;
   float v=U.x*.161+x*.273;
   float slash=aaLine(rep(v),.269,.096);
   float spot=pow(1.-fract(U.x*.026-time*.734),3.);
   float rail=aaLine(x,.89,.044);
   float studs=aaLine(x,.69,.048)*step(.78,fract(U.x*.71));
   vec3 paint=C*(.71+spot*.68);
   vec3 backing=mix(vec3(.027,.056,.116),C*.263,.36+spot*.445);
   col=mix(backing,paint,min(1.,slash+rail+studs*.77));
   col+=vec3(.31)*aaLine(x,.995,.015);
   bloom=spot*.44+.25*rail+.37*slash;
 }else if(mat==55){
   float part=fract(U.x);
   float v=.42+.37*sin(5.4*time+code*.56+U.x*3.6);
   float seg=1.-smoothstep(.09,.106,abs(part-.5)-.315);
   float w=aaLine(U.y,.5,.34);
   col=C*(.302+w*seg*(1.05+v*.61))+vec3(.47)*w*seg*v;
   bloom=.25+.36*seg*w+.22*v;
 }else if(mat==70){
   vec2 p=U*2.-1.;float r=length(p),phase=mod(code,8.);
   float light=sin(atan(p.x,p.y)*4.-phase*2.);
   float band=1.-smoothstep(.88,.995,r);
   float intensity=floor(code*.125)/64.;
   float disc=smoothstep(.208,.353,r)*band;
   float streak=.5+.5*cos(r*33.-phase);
   col=C*(.545+.135*light+.087*streak)+vec3(.025,.037,.058);
   col+=vec3(.48,.54,.59)*aaLine(r,.919,.015)*(.79+.21*light);
   alpha=.69*disc*intensity;
 }else if(mat==74){
   // Wheel-height flecks, drawn in the existing translucent pass.
   vec2 f=U*2.-1.;
   float r=length(f);
   if(theme==1||theme==7){
     float edge=1.-smoothstep(.831,1.,length(vec2(f.x,f.y+.23*f.x*f.x)));
     edge*=smoothstep(-.042,.061,abs(f.y)-.42*(f.x-.57));
     float vein=1.-smoothstep(.027,.151,abs(f.y+.09*f.x));
     col=C*(.836+.192*f.x)+vec3(.26,.213,.136)*vein;
     alpha=code*edge*.972;
   }else if(theme==2){
     float dot1=1.-smoothstep(.045,.301,length(f-vec2(-.317,.477)));
     float ring=1.-smoothstep(.033,.21,abs(r-.793));
     col=mix(C,vec3(.878,.671,1.),smoothstep(-.47,.58,f.x+f.y))+.61*dot1;
     alpha=code*(.124+.73*ring+.9*dot1)*(1.-smoothstep(.782,1.,r));
   }else if(theme==0||theme==6){
     float tail=1.-smoothstep(.19,1.,abs(f.x)+abs(f.y)*.847);
     col=C+vec3(.38,.41,.49)*tail;
     alpha=code*.893*tail;
   }else{
     float mask=1.-smoothstep(.76,.991,abs(f.x)+abs(f.y));
     col=C*(.762+.317*step(f.x,f.y))+.3*(1.-smoothstep(.05,.31,abs(f.x)));
     alpha=code*mask;
   }
 }else if(mat==52){
   vec2 v=U-.5;
   float fall=1.-smoothstep(.097,.53,length(v));
   float cloud=smNoise(v*6.9+P.xy*.513+vec2(time*.43,time*2.1));
   float detail=smNoise(v*17.2+P.zy*1.1+vec2(time*.357,-time*.469));
   float curl=cloud*.69+detail*.31;
   col=mix(C,vec3(.942,.963,1.),curl*.57);
   alpha=code*fall*fall*smoothstep(.105,.741,curl)*.92;
 }else if(mat==53){
   float v=abs(U.y-.5)*2.;
   col=C;
   alpha=code*(1.-smoothstep(.617,1.,v))*(.773+.222*step(.51,fract(U.y*6.)));
 }else if(mat==49){
   float y=abs(U.y*2.-1.);
   float falloff=1.-smoothstep(.02,1.,y);
   float inner=(1.-smoothstep(.025,.20,y))*(.65+.22*sin(13.*U.x+time*14.));
   col=(C*(.88*falloff*falloff+.95*inner)+vec3(.32*inner))*code;
   bloom=code*(.48*falloff+.42*inner);
 }else if(mat==50){
   float v=clamp(U.x,0.,1.);
   float y=abs(U.y*2.-1.+.071*sin(v*25.-time*46.+code));
   float cone=1.-smoothstep(.1,.96-.34*v,y);
   float heart=(1.-smoothstep(.071,.434,y))*(1.-smoothstep(.1,.77,v));
   float cells=1.-smoothstep(.05,.47,rep(v*5.3-time*1.63));
   float segments=.71+.241*cells;
   float edgeGlow=aaLine(y,.681-v*.39,.105);
   float falloff=(1.-v*v)*smoothstep(.0,.081,v)*(abs(code)>1.5?.711:.94);
   col=(C*(cone*segments+.281*edgeGlow)+mix(vec3(.73,.781,.87),C,.22)*heart*(.69+.42*cells))*falloff;
   bloom=(cone*.41+heart*.285)*falloff;
 }else if(mat==24){
   float seam=rep(U.x*.06946);
   float gutter=aaLine(U.y,.84,.069);
   float panel=aaLine(seam,0.,.19)*aaLine(U.y,.44,.259);
   float stripe2=aaLine(rep(U.x*1.276-U.y*.476),0.,.229);
   vec3 hue=mix(primary,secondary,step(.5,fract(code*.25)));
   vec3 backing=theme==3?vec3(.141,.084,.104):theme==1?vec3(.201,.047,.134):C;
   col=backing*(.46+.237*diff+.369*up);
   col+=hue*(.094+.048*sin(U.x*.17+time))+.135*softbox(ref);
   col=mix(col,vec3(.03,.043,.087),gutter*.74);
   col+=hue*gutter*stripe2*.37;
   col+=hue*.456*aaLine(U.y,.71,.012);
   col+=vec3(.13)*aaLine(seam,0.,.009);
   col=mix(col,backing,panel*.53);
   col+=hue*panel*pow(max(0.,1.-seam*6.),3.)*.349;
   col+=vec3(.159,.152,.21)*aaLine(U.y,.06,.016);
   bloom=gutter*.145;
 }
 if(studio==1&&((mat>=1&&mat<=5)||mat==7||mat==16||mat==26||mat==29))col*=mix(ambientOcclusion(n),1.,code==88.?.33:.0);
 if(studio==0){
   if(roadLight==1&&d<125.&&(mat<=5||mat==9||mat==10||mat==16||mat==17||mat==26||mat==29||mat==39)){
     float sun=trackShade(n);
     col*=mix(mat==9?vec3(.595,.633,.747):vec3(.713,.757,.838),vec3(1.),sun);
     col+=primary*vec3(.009,.014,.022)*(1.-sun);
   }
   float fogW=smoothstep(.045,1.1,d/fogDist);
   if(mat==67||mat==14||mat==23||mat==35||mat==38||mat==41||mat==43||mat==48||mat==49||mat==50||mat==56||mat==59){col*=1.-fogW;}else if(theme==7){
     // Higher layers catch amber sunlight, lower layers dissolve into
     // cool banks of mist. Keep the rocks readable past the fog plane.
     float glint=max(0.,dot(-view,sunlight));
     float east=glint*glint*glint;
     float valley=1.-smoothstep(-319.,96.,P.y);
     float slope=smoothstep(-196.,363.,P.y);
     vec3 haze=mix(vec3(.416,.262,.48),vec3(.747,.433,.415),slope);
     haze+=vec3(.179,.122,.036)*east;
     float floorMist=valley*smoothstep(29.,473.,d);
     float bank=smNoise(P.xz*.0067+time*vec2(.009,-.006)+P.y*.00347);
     float curl=1.-smoothstep(8.,66.,abs(P.y+75.+127.*(bank-.5)));
     float mist=floorMist*(.406+.522*bank)+.363*curl*smoothstep(54.,251.,d);
     vec3 moisture=mix(vec3(.602,.38,.595),vec3(.968,.727,.537),.39*east+.55*bank+.127*curl);
     col=mix(col,haze,fogW*(mat==72?.716:.919));
     col=mix(col,moisture,min(.964,mist));
   }else if(theme==6&&(mat==39||mat==57||mat==34)){
     float depth=1.-smoothstep(-234.,47.,P.y);
     float low=smNoise(P.xz*.017+P.y*.005+time*.012);
     col=mix(col,mix(vec3(.491,.824,.879),fog,low),fogW*.85);
     col=mix(col,vec3(.248,.792,.846),depth*(.171+.266*low)*smoothstep(8.,155.,d));
   }else if(theme==8&&(mat==72||mat==66||mat==39)){
     float iceMist=smoothstep(-249.,132.,P.y);
     col=mix(col,mix(vec3(.097,.221,.399),fog,iceMist),fogW*.757);
   }else{col=mix(col,fog,fogW*.975);}
   bloom*=1.-fogW;
   if(blackout>.0){col=min(col,vec3(1.09))*(1.-blackout);bloom*=1.-blackout;}
 }
 if(ghost>.001)frag=vec4(mix(col,vec3(.28,.91,1.),.69),ghost*(.37+.5*fres));
 else if(mat==15||mat==22||mat==33||mat==52||mat==53||mat==70||mat==74)frag=vec4(col,alpha);else frag=vec4(col,bloom);
}`;

// A defocused plate behind the turntable. A small golden-angle aperture
// softens the skyline and replaces sharp pin lights with luminous discs.
const backdropFrag=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D scene;
uniform vec2 circle;
out vec4 frag;
void main(){
 vec3 sum=vec3(0.);
 float w=0.,bloom=0.;
 vec2 off=vec2(0.,1.);
 for(int i=0;i<19;i++){
   float t=float(i)/18.;
   vec4 s=texture(scene,uv+circle*(off*sqrt(t)));
   float a=dot(s.rgb,vec3(.27,.6,.13));
   float weight=1.+s.a*.95+2.5*smoothstep(.55,1.,a);
   sum+=s.rgb*weight;w+=weight;bloom+=s.a*weight;
   off=mat2(-.73737,.67549,-.67549,-.73737)*off;
 }
 vec3 col=sum/w;
 vec3 ambient=mix(vec3(.052,.109,.228),vec3(.062,.107,.21),uv.y);
 col=mix(ambient,col,.882);
 col*=.97-.17*length(uv-.5);
 frag=vec4(col,bloom/w*.55);
}`;
const cutFrag=`#version 300 es
precision highp float;
in vec2 uv;uniform sampler2D scene;uniform vec2 dp;out vec4 frag;
vec3 tap(vec2 p){
 vec4 c=texture(scene,p);
 return c.rgb*(c.a*.88+smoothstep(.78,1.,max(c.g,c.r))*(.146+.164*smoothstep(.01,.48,c.a)));
}
void main(){
 vec2 d=dp*.8;
 vec3 c=tap(uv+d)+tap(uv-d)+tap(uv+vec2(d.x,-d.y))+tap(uv+vec2(-d.x,d.y));
 frag=vec4(c*.25,1.);
}`;
const blurFrag=`#version 300 es
precision highp float;
in vec2 uv;uniform sampler2D scene;uniform vec2 dp;out vec4 frag;
void main(){
 vec3 c=texture(scene,uv).rgb*.227027;
 c+=(texture(scene,uv+dp*1.384615).rgb+texture(scene,uv-dp*1.384615).rgb)*.316216;
 c+=(texture(scene,uv+dp*3.230769).rgb+texture(scene,uv-dp*3.230769).rgb)*.070270;
 frag=vec4(c,1.);
}`;
const combineFrag=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D scene,glare;
uniform vec2 dp;
uniform float boost,time,bloomGain,flash,vignette,fxaa,grade;
out vec4 frag;
float gray(vec3 c){return dot(c,vec3(.28,.58,.14));}
vec3 smoothEdges(vec2 p,vec3 c){
 vec3 a=texture(scene,p+dp*vec2(-1.,1.)).rgb;
 vec3 b=texture(scene,p+dp).rgb;
 vec3 d=texture(scene,p-dp).rgb;
 vec3 e=texture(scene,p+dp*vec2(1.,-1.)).rgb;
 vec2 dir=vec2(gray(d+e-a-b),gray(a+d-b-e));
 float l=length(dir);
 if(l<.24)return c;
 dir/=max(l,.01);
 vec3 p1=texture(scene,p+dir*dp*.62).rgb;
 vec3 p2=texture(scene,p-dir*dp*.62).rgb;
 return mix(c,(p1+p2)*.5,smoothstep(.22,.84,l)*.68);
}
void main(){
 vec2 v=uv-vec2(.5,.55);
 float r=length(v),g=smoothstep(.15,.65,r);
 vec3 c=texture(scene,uv).rgb;
 if(fxaa>.5)c=smoothEdges(uv,c);
 float strength=boost*g;
 if(strength>.01){
   // Three times the old ray length. The vanishing point and the
   // lower central silhouette stay sharp at maximum boost.
   vec2 v1=v*strength*.089;
   vec3 s=vec3(0.);
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.005837))));
   for(int i=0;i<7;i++)s+=texture(scene,uv-v1*(float(i)+jitter)*(.7142857)).rgb;
   c=mix(c,s/7.,strength*.852);
   c.r=mix(c.r,texture(scene,uv+v1*.218).r,strength*.32);
   c.b=mix(c.b,texture(scene,uv-v1*.218).b,strength*.32);
   float a=atan(v.y,v.x);
   float h=fract(sin(floor(a*89.)*23.42)*197.57);
   float ray=pow(max(0.,cos(a*559.2035)),12.)*step(.75,h)*smoothstep(.47,.9,fract(r*1.1-time*(1.+h*3.)));
   c+=vec3(.32,.75,1.)*strength*ray*1.33;
   float dash=fract(sin(floor(a*171.)*27.31)*173.29);
   float streak=pow(max(0.,cos(a*1074.424)),16.)*step(.67,dash);
   c+=vec3(.91,.98,1.)*streak*smoothstep(.56,1.,fract(r*1.36-time*(1.7+dash*4.)))*strength*.946;
 }
 if(bloomGain>.0)c+=texture(glare,uv).rgb*bloomGain;
 c=mix(vec3(gray(c)),c,1.09);
 c=(c-.3)*1.045+.298;
 c*=1.-vignette*smoothstep(.21,.79,r);
 c+=vec3(.12,.42,1.)*(strength*.22+flash*.39);
 c+=vec3(.54,.4,.16)*max(0.,grade)*.08;
 frag=vec4(c,1.);
}`;
const depthVertex=`#version 300 es
layout(location=0)in vec3 position;
uniform mat4 VP,model;
void main(){gl_Position=VP*model*vec4(position,1.);}`;
const castVertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=3) in vec2 uv;
layout(location=4) in float material;
layout(location=5) in float parameter;
uniform mat4 VP,model;
out vec2 st;
flat out float tile;
void main(){
  tile=material==30.?parameter:-1.;
  st=uv;gl_Position=VP*model*vec4(position,1.);
}`;
const castFrag=`#version 300 es
precision highp float;
uniform sampler2D decor;
in vec2 st;
flat in float tile;
void main(){
 if(tile>=0.&&texture(decor,(vec2(mod(tile,4.),floor(tile/4.))+vec2(st.x,1.-st.y))*vec2(.25,.2)).a<.48)discard;
}`;
const depthFrag=`#version 300 es
precision mediump float;void main(){}`;
class GPUBuffer {
  constructor(gl,data,dynamic=false,compact=false){
    this.g=gl;this.va=gl.createVertexArray();this.vb=gl.createBuffer();this.ib=gl.createBuffer();
    this.dynamic=dynamic;
    gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);
    // Static meshes already reserve the fourth byte of each normal and
    // colour. Store the material there and, where exact, its signed argument.
    // An entire mesh keeps float UVs if even one coordinate is fractional.
    let shortUV=true,byteCode=true;
    if(compact)for(let i=0;i<data.v.length;i+=13){
      const v=data.v,m=v[i+11],c=v[i+12];
      if(v[i+6]>1||v[i+7]>1||v[i+8]>1||v[i+6]<0||v[i+7]<0||v[i+8]<0||m!==(m&255)){
        compact=false;break
      }
      if(byteCode&&c!==(c<<24>>24))byteCode=false;
      if(shortUV&&(v[i+9]!==(v[i+9]<<16>>16)||v[i+10]!==(v[i+10]<<16>>16)))shortUV=false
    }
    this.compact=compact;this.byteCode=compact&&byteCode;this.shortUV=compact&&shortUV;
    const tail=shortUV?24:28;
    this.stride=compact?tail+(byteCode?0:4):52;
    const input=(i,n,type,offset,normalized=false)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,n,type,normalized,this.stride,offset)
    };
    input(0,3,gl.FLOAT,0);
    if(compact){
      input(1,4,gl.BYTE,12,true);input(2,4,gl.UNSIGNED_BYTE,16,true);
      input(3,2,shortUV?gl.SHORT:gl.FLOAT,20);
      input(4,1,gl.UNSIGNED_BYTE,19);
      input(5,1,byteCode?gl.BYTE:gl.FLOAT,byteCode?15:tail)
    }else{
      input(1,3,gl.FLOAT,12);input(2,3,gl.FLOAT,24);input(3,2,gl.FLOAT,36);
      input(4,1,gl.FLOAT,44);input(5,1,gl.FLOAT,48)
    }
    this.update(data)
  }
  packed(mesh){
    const v=mesh.v,n=this.stride/4,f=new Float32Array(mesh.count*n);
    const s=new Int8Array(f.buffer),u=new Uint8Array(f.buffer),uv=new Int16Array(f.buffer);
    for(let i=0,t=0;i<v.length;i+=13,t+=n){
      const k=t*4;
      f[t]=v[i];f[t+1]=v[i+1];f[t+2]=v[i+2];
      s[k+12]=round(v[i+3]*127);s[k+13]=round(v[i+4]*127);s[k+14]=round(v[i+5]*127);
      u[k+16]=round(v[i+6]*255);u[k+17]=round(v[i+7]*255);u[k+18]=round(v[i+8]*255);
      u[k+19]=v[i+11];
      if(this.shortUV){uv[t*2+10]=v[i+9];uv[t*2+11]=v[i+10]}
      else{f[t+5]=v[i+9];f[t+6]=v[i+10]}
      if(this.byteCode)s[k+15]=v[i+12];else f[t+n-1]=v[i+12]
    }
    return f
  }
  // Keep one scratch array per dynamic stream. Draw only the active prefix.
  // Replacing the GPU store still lets the previous frame finish in flight.
  stage(key,Type,list){
    if(!this.dynamic)return new Type(list);
    let dst=this[key];
    if(!(dst instanceof Type)||dst.length<list.length){
      let size=2048;while(size<list.length)size*=2;
      dst=this[key]=new Type(size)
    }
    dst.set(list);
    return dst.subarray(0,list.length)
  }
  update(data){
    const g=this.g;this.n=data.i.length;if(!this.n)return this;
    this.p=lerp(data.min,data.max,.5);this.radius=dist(data.min,this.p);
    const usage=this.dynamic?g.DYNAMIC_DRAW:g.STATIC_DRAW;
    g.bindVertexArray(this.va);g.bindBuffer(g.ARRAY_BUFFER,this.vb);g.bufferData(g.ARRAY_BUFFER,this.compact?this.packed(data):this.stage('vertexStore',Float32Array,data.v),usage);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.ib);
    this.type=data.count>65535?g.UNSIGNED_INT:g.UNSIGNED_SHORT;
    g.bufferData(g.ELEMENT_ARRAY_BUFFER,this.stage('indexStore',this.type===g.UNSIGNED_INT?Uint32Array:Uint16Array,data.i),usage);
    return this;
  }
  free(){
    const g=this.g;g.deleteBuffer(this.vb);g.deleteBuffer(this.ib);g.deleteVertexArray(this.va);this.n=0;
  }
}
class GPU {
  constructor(canvas){
    const g=this.g=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
    if(!g)throw Error('此浏览器无法启动 WebGL 2，请用 Safari 或 Chrome 打开游戏。');
    this.canvas=canvas;this.programs={};this.stats={};this.sceneUniforms={};
    this.program('geo',geoVertex,geoFrag);this.program('sky',fullVertex,skyFrag);
    this.program('backdrop',fullVertex,backdropFrag);this.program('cut',fullVertex,cutFrag);this.program('blur',fullVertex,blurFrag);
    this.program('cast',castVertex,castFrag);this.program('post',fullVertex,combineFrag);this.program('depth',depthVertex,depthFrag);
    g.disable(g.CULL_FACE);g.depthFunc(g.LEQUAL);
    this.noise=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.noise);
    const rain=rng(411),noise=new Uint8Array(256*256);for(let i=0;i<noise.length;i++)noise[i]=floor(rain()*256);
    g.texImage2D(g.TEXTURE_2D,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,noise);
    this.filter(g.LINEAR,g.REPEAT);
    this.atlas=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.atlas);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,drawAtlas());this.filter(g.LINEAR_MIPMAP_LINEAR);g.generateMipmap(g.TEXTURE_2D);
    const aniso=g.getExtension('EXT_texture_filter_anisotropic');if(aniso)g.texParameterf(g.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(8,g.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    this.decor=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.decor);
    const decals=drawDecor();
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,decals);decals.width=decals.height=1;
    this.filter(g.LINEAR_MIPMAP_LINEAR);g.generateMipmap(g.TEXTURE_2D);
    if(aniso)g.texParameterf(g.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(4,g.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    this.raceShade=false;
    this.depthTarget=this.target(1536,1536,'shadow');
    this.aoTarget=this.target(1536,1536,'shadow');this.aoM=new Float32Array(256);this.useAO=false;
    this.black=this.target(1,1);
    this.reflection=this.target(640,480,'depth');
    this.key='';this.shadowVP=identity;
  }
  filter(mode,wrap){
    const g=this.g;
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mode);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,mode===g.NEAREST?g.NEAREST:g.LINEAR);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wrap||g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,wrap||g.CLAMP_TO_EDGE)
  }
  program(name,vs,fs){
    const g=this.g,p=g.createProgram();
    for(const [type,source] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){
      const s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);
      if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(name+' Shader\n'+g.getShaderInfoLog(s));
      g.attachShader(p,s);g.deleteShader(s);
    }
    g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(name+' GL '+g.getProgramInfoLog(p));
    const loc={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const info=g.getActiveUniform(p,i);loc[info.name]=g.getUniformLocation(p,info.name)}
    if(name==='geo')loc.model=loc['placement[0]']||loc.placement;
    this.programs[name]={p,loc};
  }
  buffer(m,d=false,compact=false){return new GPUBuffer(this.g,m,d,compact)}
  target(w,h,mode='',samples=0){
    const g=this.g,t={w,h,fb:g.createFramebuffer()};g.bindFramebuffer(g.FRAMEBUFFER,t.fb);
    if(samples){
      t.rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,t.rb);g.renderbufferStorageMultisample(g.RENDERBUFFER,samples,g.RGBA8,w,h);
      g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,t.rb)
    }else{
      t.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,t.tex);
      if(mode==='shadow'){
        g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,w,h,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);this.filter(g.NEAREST);
        g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t.tex,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
      }else{
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);this.filter(g.LINEAR);
        g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t.tex,0)
      }
    }
    if(mode==='depth'||mode==='masked'){
      t.mask=mode==='masked';
      const format=t.mask?g.DEPTH24_STENCIL8:g.DEPTH_COMPONENT24;
      t.depth=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,t.depth);
      if(samples)g.renderbufferStorageMultisample(g.RENDERBUFFER,samples,format,w,h);
      else g.renderbufferStorage(g.RENDERBUFFER,format,w,h);
      g.framebufferRenderbuffer(g.FRAMEBUFFER,t.mask?g.DEPTH_STENCIL_ATTACHMENT:g.DEPTH_ATTACHMENT,g.RENDERBUFFER,t.depth)
    }
    if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE){
      if(t.mask&&!g.isContextLost()){this.drop(t);return this.target(w,h,'depth',samples)}
      throw Error('渲染缓冲区创建失败')
    }
    return t
  }
  drop(t){
    const g=this.g;if(!t)return;
    if(t.rb)g.deleteRenderbuffer(t.rb);if(t.depth)g.deleteRenderbuffer(t.depth);if(t.tex)g.deleteTexture(t.tex);g.deleteFramebuffer(t.fb);
  }
  resize(w,h,aa=0){
    const g=this.g;w=max(2,round(w));h=max(2,round(h));aa=min(aa,g.getParameter(g.MAX_SAMPLES));
    if(this.key===w+':'+h+':'+aa)return;
    this.key=w+':'+h+':'+aa;
    for(const t of [this.scene,this.ms,this.blurX,this.blurY,this.skyline])this.drop(t);
    this.width=this.canvas.width=w;this.height=this.canvas.height=h;
    this.skyline=this.target(ceil(w/2),ceil(h/2),'depth');
    this.scene=this.target(w,h,aa?'':'masked');
    this.ms=aa?this.target(w,h,'masked',aa):null;
    this.blurX=this.target(ceil(w/4),ceil(h/4));this.blurY=this.target(ceil(w/4),ceil(h/4));
  }
  use(name){
    const g=this.g,{p,loc}=this.programs[name];g.useProgram(p);this.uni=loc
  }
  tex(name,index,texture){
    const g=this.g;g.activeTexture(g.TEXTURE0+index);g.bindTexture(g.TEXTURE_2D,texture);g.uniform1i(this.uni[name],index)
  }
  bind(t,clear=true){
    const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,t?t.fb:null);g.viewport(0,0,t?t.w:this.width,t?t.h:this.height);
    if(clear){
      g.clearColor(0,0,0,0);
      const depthOnly=t===this.depthTarget||t===this.aoTarget;
      g.clear(depthOnly?g.DEPTH_BUFFER_BIT:g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT|(t?.mask?g.STENCIL_BUFFER_BIT:0))
    }
  }
  backdrop(){
    const g=this.g;this.bind(this.ms||this.scene);g.disable(g.DEPTH_TEST);
    const px=max(1.3,.0044*min(this.width,this.height));
    this.use('backdrop');this.tex('scene',0,this.skyline.tex);
    g.uniform2f(this.uni.circle,px/this.width,px/this.height);this.quad()
  }
  resetStats(){this.stats={calls:0,tri:0}}
  // A distant face can round to the clear depth. Stencil distinguishes
  // even those samples from open sky and respects cutouts and MSAA.
  maskSky(){
    const g=this.g;
    g.enable(g.STENCIL_TEST);g.stencilFunc(g.ALWAYS,1,255);
    g.stencilOp(g.KEEP,g.KEEP,g.REPLACE)
  }
  fillSky(cam,pal,time,blackout){
    const g=this.g;
    g.stencilFunc(g.EQUAL,0,255);g.stencilOp(g.KEEP,g.KEEP,g.KEEP);
    this.sky(cam,pal,time,blackout);
    g.disable(g.STENCIL_TEST);g.enable(g.DEPTH_TEST);this.use('geo')
  }
  sky(cam,pal,time,blackout=0){
    const g=this.g;g.disable(g.DEPTH_TEST);this.use('sky');const u=this.uni;
    g.uniform3fv(u.rightV,mul(cam.r,cam.aspect/cam.k));g.uniform3fv(u.upV,mul(cam.u,1/cam.k));g.uniform3fv(u.backV,cam.b);
    g.uniform2f(u.shift,cam.shiftX,cam.shiftY);
    for(const key of ['low','mid','high','sunTint'])g.uniform3fv(u[key],color(pal[key]));
    g.uniform2f(u.eclipse,pal.eclipse?.[0]||0,pal.eclipse?.[1]||0);g.uniform3fv(u.sunDir,unit(pal.sun));g.uniform1f(u.blackout,blackout);g.uniform1f(u.time,time);g.uniform1i(u.theme,pal.id);this.tex('noiseTex',0,this.noise);
    this.quad()
  }
  geometry(cam,pal,time,studio=0,signal=4,blackout=0){
    const g=this.g;g.enable(g.DEPTH_TEST);this.use('geo');
    const u=this.uni;
    g.uniformMatrix4fv(u.VP,false,cam.vp);g.uniformMatrix4fv(u.shadowVP,false,this.shadowVP);
    g.uniform4f(u.driverOrigin,0,0,0,0);g.uniform4f(u.vehicle,-1,0,0,0);g.uniform1f(u.ghost,0);g.uniform1f(u.blackout,blackout);g.uniform3fv(u.eye,cam.p);g.uniform3fv(u.sunlight,unit(studio?[.46,.88,-.64]:pal.light||[.58,.83,-.35]));
    g.uniform3fv(u.sky,color(pal.mid));
    for(const key of ['ambient','primary','secondary','fog','deck'])g.uniform3fv(u[key],color(pal[key]));
    g.uniform1f(u.fogDist,pal.far);g.uniform1f(u.time,time);g.uniform1f(u.signal,signal);
    g.uniform1i(u.theme,pal.id);g.uniform1i(u.studio,studio);g.uniform2f(u.screen,this.width,this.height);
    this.tex('noiseTex',0,this.noise);this.tex('atlas',1,this.atlas);this.tex('reflection',2,studio===2?this.black.tex:this.reflection.tex);this.tex('shadowTex',3,this.depthTarget.tex);this.tex('livery',4,this.atlas);this.tex('aoTex',5,this.aoTarget.tex);this.tex('decor',6,this.decor);g.uniform1i(u.roadLight,this.raceShade?1:0);g.uniform1i(u.useAO,this.useAO?1:0);g.uniformMatrix4fv(u['aoM[0]'],false,this.posedAO||this.aoM)
  }
  roadLamps(q,c,calm,dark,reward){
    const g=this.g,u=this.uni,f=q.ground||tilted(q.ch,0,-c.yaw);
    const active=c.out||q.airborne?0:(1-dark)*(calm?.56:1);
    g.uniform4f(u.driverOrigin,...f.p,active);
    g.uniform4f(u.driverSide,...f.r,c.braking?1:0);
    g.uniform4f(u.driverBack,...f.b,step(7,54,c.v));
    g.uniform4f(u.exhaust,...color(jetInk(c)),jetPower(c));
    if(!calm&&active&&c.valid){
      const weight=step(.27,.881,c.drift)*(.68+.357*step(1.83,6.128,c.flow));
      const rear=dot(sub(q.feet[2],f.p),f.b);
      g.uniform4f(u.slipLight,...color(reward?.ink||driftInk(c)),weight);
      g.uniform4f(u.slipPose,rear,c.yaw>0?-1:1,reward?.radius||0,reward?.gain||0)
    }else g.uniform4f(u.slipLight,0,0,0,0)
  }
  carLight(ch,c,road,dark,calm){
    const g=this.g,u=this.uni;
    const s=mod(c.s,road.length),sections=ceil(road.length/2.4);
    // The main road has a luminaire every fifth mesh station.
    const pole=s*sections/(road.length*5);
    const crest=1-step(.085,.43,abs(mod(pole*.5+.5,1)-.5));
    g.uniform4f(u.railRight,...ch.r,clamp(c.x/7,-1,1));
    g.uniform4f(u.railUp,...ch.u,calm?0:mod(pole,4));
    g.uniform2f(u.exposure,dark,calm?0:crest*(1-dark))
  }
  bakeAO(draw){
    const g=this.g;this.useAO=false;this.bind(this.aoTarget);g.enable(g.DEPTH_TEST);this.use('depth');
    for(let j=0;j<16;j++){
      const h=(j+.5)/8-1,t=j*2.399963,z=sqrt(1-h*h);
      const f=facing(O,[z*sin(t),-h,z*cos(t)]),v=new Float32Array(16);
      for(let i=0;i<3;i++){v[i*4]=f.r[i]/2.89;v[i*4+1]=f.u[i]/2.89;v[i*4+2]=-f.b[i]/2.89}
      v[15]=1;this.aoM.set(v,16*j);
      g.viewport(j%4*384,floor(j/4)*384,384,384);
      g.uniformMatrix4fv(this.uni.VP,false,v);draw()
    }
    this.useAO=true;this.posedAO=null;
  }
  // Move the sixteen cached occlusion views with the car. Rotating each
  // row by the rigid body basis is equivalent to applying its inverse to P.
  // A turnover needs one new shadow pass, no new occlusion maps.
  studioAO(f){
    if(!f){this.posedAO=null;return}
    const src=this.aoM,dst=this.posedAO||(this.posedAO=new Float32Array(src));
    for(let b=0;b<src.length;b+=16)for(let j=b;j<b+3;j++){
      const v=orient(f,src[j],src[j+4],src[j+8]);
      dst[j]=v[0];dst[j+4]=v[1];dst[j+8]=v[2];dst[j+12]=src[j+12]-dot(v,f.p)
    }
  }
  projectSun(focus,pal,draw){
    const g=this.g;
    const key=pal.light||[.58,.83,-.35],f=facing(O,neg(key)),m=new Float32Array(16);
    const extent=61,depth=156,step=extent*2/this.depthTarget.w;
    for(let i=0;i<3;i++){
      m[i*4]=f.r[i]/extent;m[i*4+1]=f.u[i]/extent;m[i*4+2]=-f.b[i]/depth
    }
    m[12]=-round(dot(f.r,focus)/step)*step/extent;m[13]=-round(dot(f.u,focus)/step)*step/extent;
    m[14]=dot(f.b,focus)/depth;m[15]=1;
    this.shadowVP=m;this.raceShade=true;
    this.bind(this.depthTarget);g.enable(g.DEPTH_TEST);this.use('cast');
    this.tex('decor',6,this.decor);g.uniformMatrix4fv(this.uni.VP,false,m);
    const inside=(p,r)=>{
      const x=p[0]-focus[0],y=p[1]-focus[1],z=p[2]-focus[2];
      return abs(x*f.r[0]+y*f.r[1]+z*f.r[2])<extent+r&&
             abs(x*f.u[0]+y*f.u[1]+z*f.u[2])<extent+r&&
             abs(x*f.b[0]+y*f.b[1]+z*f.b[2])<depth+r
    };
    draw(inside)
  }
  shadow(draw,height=0){
    this.raceShade=false;
    const g=this.g;this.bind(this.depthTarget);g.enable(g.DEPTH_TEST);
    const f=facing(O,[-.46,-.88,.64]),v=new Float32Array(16);
    for(let i=0;i<3;i++){v[i*4]=f.r[i]/3.4;v[i*4+1]=f.u[i]/3.4;v[i*4+2]=-f.b[i]/5;}
    if(height)for(let i=0;i<3;i++)v[12+i]=-height*v[4+i];
    v[15]=1;this.shadowVP=v;
    this.use('depth');g.uniformMatrix4fv(this.uni.VP,false,v);draw()
  }
  // Batches contain only identical opaque meshes after individual
  // visibility tests. Submit their matrices in one WebGL 2 uniform update.
  drawCopies(b,matrices,n){
    const g=this.g;
    g.uniformMatrix4fv(this.uni.model,false,matrices,0,n*16);
    g.bindVertexArray(b.va);g.drawElementsInstanced(g.TRIANGLES,b.n,b.type,0,n);
    this.stats.calls++;this.stats.tri+=n*b.n/3
  }
  draw(buf,model=identity,range=null){
    if(!buf||!buf.n)return;
    const g=this.g;
    g.uniformMatrix4fv(this.uni.model,false,model);g.bindVertexArray(buf.va);
    // Each pass computes its range against its own projection.
    const count=range?range.count:buf.n;
    const offset=range?range.first*(buf.type===g.UNSIGNED_INT?4:2):0;
    g.drawElements(g.TRIANGLES,count,buf.type,offset);
    this.stats.calls++;this.stats.tri+=count/3
  }
  blend(mode){
    const g=this.g;
    if(mode){g.enable(g.BLEND);g.depthMask(false);
      if(mode===1)g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ZERO,g.ONE);
      else g.blendFunc(g.ONE,g.ONE);
    }else{g.disable(g.BLEND);g.depthMask(true)}
  }
  quad(){const g=this.g;g.bindVertexArray(null);g.drawArrays(g.TRIANGLES,0,3)}
  post(time,boost=0,flash=0,gain=.67,vignette=.24,grade=0){
    const g=this.g,w=this.width,h=this.height;
    if(this.ms){
      g.bindFramebuffer(g.READ_FRAMEBUFFER,this.ms.fb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,this.scene.fb);
      g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST)
    }
    g.disable(g.DEPTH_TEST);
    const a=this.blurX,b=this.blurY;
    if(gain>0){
      this.bind(a,false);this.use('cut');this.tex('scene',0,this.scene.tex);g.uniform2f(this.uni.dp,1/w,1/h);this.quad();
      this.use('blur');
      this.bind(b,false);this.tex('scene',0,a.tex);g.uniform2f(this.uni.dp,1.38/a.w,0);this.quad();
      this.bind(a,false);this.tex('scene',0,b.tex);g.uniform2f(this.uni.dp,0,1.38/a.h);this.quad()
    }
    this.bind(null,false);this.use('post');this.tex('scene',0,this.scene.tex);this.tex('glare',1,a.tex);
    const u=this.uni;g.uniform2f(u.dp,1/w,1/h);
    for(const [key,val] of Object.entries({time,boost,flash,bloomGain:gain,vignette,fxaa:this.ms?0:1,grade}))g.uniform1f(u[key],val);
    this.quad()
  }
}
