// Optional offline renderer for the two instrumental loops. No input samples,
// soundfonts, plug-ins or network requests. Only the last encoding step needs
// ffmpeg. The game itself plays the committed files through Web Audio.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
mkdirSync('audio',{recursive:true});
const {sin,cos,PI,min,max,exp,tanh,round}=Math;
const TAU=PI*2,rate=48000;
const pitch=n=>440*2**((n-69)/12);
const scores=[
 {
   title:'极昼追光',file:'daybreak',quarter:19200,
   // D minor. Open fifths under the high answer on bars 7 and 8.
   roots:[34,29,36,38,34,31,38,36],
   voicings:[[53,57,60,62],[53,57,60,64],[52,55,60,62],[53,57,60,65],
             [53,57,62,65],[53,58,62,69],[53,57,62,64],[52,55,60,67]],
   hook:[
     [[0,74,3],[3,77,3],[7,81,2],[10,79,3],[14,77,2]],
     [[0,76,2],[2,77,3],[7,72,5],[14,69,2]],
     [[0,72,3],[3,76,4],[8,79,2],[10,81,2],[12,84,3]],
     [[0,81,6],[7,77,3],[10,74,4]],
     [[0,86,3],[3,84,2],[6,81,2],[8,77,5],[14,76,2]],
     [[0,74,3],[3,70,2],[7,74,3],[11,77,4]],
     [[0,69,3],[4,74,2],[6,77,2],[8,81,3],[12,79,2],[14,77,2]],
     [[0,76,6],[8,72,2],[11,76,2],[14,79,2]]
   ]
 },
 {
   title:'入夜电流',file:'current',quarter:17280,
   // A minor. The rising answer rides over a broken kick pattern.
   roots:[33,29,38,40,33,36,29,31],
   voicings:[[52,55,59,60],[53,57,60,64],[53,57,60,62],[52,55,59,62],
             [52,57,60,64],[52,55,60,64],[53,57,60,67],[55,59,62,69]],
   hook:[
     [[0,76,2],[3,72,2],[6,71,3],[10,69,4]],
     [[2,72,4],[7,76,2],[10,77,2],[13,76,2]],
     [[0,74,3],[3,69,4],[9,65,2],[12,69,2]],
     [[0,71,4],[6,74,3],[10,76,2],[14,79,2]],
     [[0,81,5],[7,79,2],[10,76,4]],
     [[0,72,3],[6,67,4],[10,72,2],[13,76,2]],
     [[0,77,2],[2,76,2],[5,72,4],[11,69,3]],
     [[0,67,4],[6,71,2],[8,74,2],[11,79,2],[14,83,2]]
   ]
 }
];
for(const [night,score] of scores.entries()){
 const step=score.quarter/4,len=step*16*32;
 const pair=()=>[new Float32Array(len),new Float32Array(len)];
 const drum=pair(),tone=pair(),send=pair(),kicks=new Float32Array(len);
 let seed=0x71726+night;
 const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648)-1;
 // Wrap the tails at composition time. The first downbeat already has the
 // final bar's room, snare decay and delay under it.
 function put(bus,start,duration,pan,vol,fn){
   const a=vol*Math.sqrt(1-pan),b=vol*Math.sqrt(1+pan);
   let k=(round(start*step)+len)%len;
   for(let j=0,n=round(duration*rate);j<n;j++){
     const v=fn(j/rate,j/n,k);
     bus[0][k]+=v*a;bus[1][k]+=v*b;
     if(++k===len)k=0
   }
 }
 function kick(at,v){
   put(drum,at,.408,0,v,(t,u,k)=>{
     kicks[k]=max(kicks[k],exp(-t*14));
     const phase=TAU*((night?49:53)*t+3.55*(1-exp(-t*33))+.52*(1-exp(-t*337)));
     return tanh(1.92*sin(phase))*exp(-t*8.9)*(1-u*u)+noise()*.19*exp(-t*333)
   })
 }
 function snare(at,v){
   let z=0,q=0;
   put(drum,at,.303,.022,v,(t,u)=>{
     const n=noise();z+=.6*(n-z);q+=.17*(z-q);
     const clap=exp(-t*20)+(t>.009?.6*exp(-32*(t-.009)):0)+(t>.019?.92*exp(-19*(t-.019)):0);
     return (sin(TAU*(189*t+.68*(1-exp(-t*97))))*.7*exp(-20*t)
        +.27*sin(TAU*354*t)*exp(-35*t)+(z-q)*clap*1.85)*(1-u)
   })
 }
 function hat(at,v,open,side){
   let z=0;
   put(drum,at,open?.237:.067,side,v,(t,u)=>{
     const n=noise();z+=.73*(n-z);
     return ((n-z)*2.3+.22*sin(TAU*6723*t)*sin(13*sin(TAU*1047*t)))*exp(-t*(open?18:81))*(1-u)
   })
 }
 function sweep(at){
   let low=0,mid=0;
   put(send,at-8,step*8/rate,.24,.057,(t,u)=>{
     low+=(noise()-low)*(.06+u*u*.73);mid+=(low-mid)*.09;
     return (low-mid)*u*u
   });
   let z=0;
   put(send,at,1.64,-.31,.093,(t,u)=>{
     const n=noise();z+=.45*(n-z);
     return (n-z)*exp(-t*3.1)*(1-u)
   })
 }
 function bass(at,key,dur,amp){
   const f=pitch(key),d=dur*step/rate;
   put(tone,at,d+.06,0,amp,t=>{
     const p=TAU*(t*f+.05*(1-exp(-120*t)));
     return tanh(sin(p)*1.1+(.53+.27*night)*sin(2*p+.23)+exp(-t*13)*(.28*sin(3*p)+.16*sin(5*p)))
       *min(1,t*284)*exp(-max(0,t-d)*95)
   })
 }
 function pad(at,key,dur,side,vol){
   const f=TAU*pitch(key),d=dur*step/rate;
   put(tone,at,d+.47,side,vol,t=>{
     const p=t*f;
     const chorus=sin(p)+.59*sin(p*.994)+.49*sin(p*1.006)+.22*sin(p*2.008)+.14*sin(p*3.014);
     return chorus*min(1,t*7)*exp(-max(0,t-d)*13)
   })
 }
 function note(at,key,dur,v,pan,lead=false){
   const f=TAU*pitch(key),d=dur*step/rate;
   put(send,at,d+.31,pan,v,(t,u)=>{
     const p=f*t+.0031*f*min(t,.037)+.039*sin(TAU*5.2*t)*min(1,t*5);
     const env=(lead?.77+.23*exp(-t*11):exp(-t*7.6))*min(1,t*(lead?135:310))*exp(-max(0,t-d)*21);
     const chime=sin(p+(.28+1.26*exp(-t*22))*sin(p*2.001))+sin(p*.996)*.38;
     const edge=sin(p*1.005)*.35+sin(p*2.016)*.26+sin(p*3.005)*.115+sin(p*4.991)*.06;
     return (chime+edge*(lead?1:.72))*env*(1-u*u*u)
   })
 }
 for(let bar=0;bar<32;bar++){
   const at=bar*16,idx=bar%8,part=bar>>3,thin=part===2&&idx<4;
   const root=score.roots[idx],chord=score.voicings[idx];
   if(!idx||bar===20)sweep(at);
   const fill=idx===7||bar===19;
   if(!thin||idx>1){
     const beats=night?(bar%2?[0,3,10,13]:[0,6,10]):[0,4,8,12];
     for(const i of beats)if(!fill||i<12)kick(at+i,i===0?.63:.55);
     for(const i of [4,12])snare(at+i,thin?.21:.35);
     if(night&&bar%2)snare(at+7.12,.081);
     for(let i=0;i<16;i++){
       const off=i%4===2;
       if((i%2&&part===0&&idx<4)||thin&&i%2)continue;
       hat(at+i+(i%2?.053:0),(off?.105:i%2?.048:.068)*(.93+noise()*.09),off&&(!night||i===14),i%2?-.32:.27)
     }
   }
   if(fill)for(const [i,v] of [[12.97,.12],[14,.19],[14.5,.095],[15,.23],[15.5,.11]])snare(at+i,v);
   const pattern=night?[[0,4,0],[5.93,2,0],[8,1.8,12],[10,2.75,0],[13,2.87,7]]:[[0,2,0],[2,1.8,12],[4,1.5,0],[6,1.9,0],[8,2.7,0],[11,.96,7],[12,1.8,0],[14,1.7,12]];
   if(thin)bass(at,root,12,.18);
   else for(const [i,n,shift] of pattern)if(!fill||i<13)bass(at+i,root+shift,n,shift?.176:.259);
   chord.forEach((k,j)=>pad(at+j*.069,k,15,[-.61,.39,.69,-.24][j],thin?.062:.047));
   const seq=night?[0,3,2,1,0,2,1,3]:[1,0,2,1,3,2,1,2];
   for(let i=0;i<8;i++){
     const k=chord[seq[i]];
     if(thin&&i%2===0)continue;
     note(at+i*2+(i%2?.057:.018),k+12+(i===3&&idx%2?12:0),1.74,thin?.099:part===0?.075:.044,i%2?.54:-.49)
   }
   if(part!==2||idx>=4){
     for(const [pos,key,duration] of score.hook[idx]){
       if(part===0&&idx<4&&pos>8)continue;
       note(at+pos,key,duration-.14,part===0?.117:.144,.04,true);
       if(part===3||part===1&&pos===0)note(at+pos+.065,key-12,duration-.21,.061,-.19,true)
     }
   }
 }
 for(let n=0;n<len;n++){
   for(let ch=0;ch<2;ch++){
     const r=send[ch],l=send[1-ch],i=s=>((n-s*step)%len+len)%len;
     const echos=l[i(3)]*.244+r[i(6)]*.129+l[i(9)]*.078+r[i(11)]*.046;
     const room=.041*(r[i(.5)]+l[i(.25)]+l[i(1)]+r[i(1.25)]);
     tone[ch][n]+=r[n]+echos+room;
   }
 }
 const pcm=Buffer.alloc((len+rate)*8);
 let peak=0;
 for(let n=-rate/2;n<len+rate/2;n++){
   const k=(n+len)%len;
   for(let ch=0;ch<2;ch++){
     const mix=drum[ch][k]+tone[ch][k]*(1-.57*kicks[k]);
     // Leave headroom for AAC intersample peaks and the race effects.
     const v=.52*tanh(1.49*mix);
     peak=max(peak,Math.abs(v));pcm.writeFloatLE(v,(n+rate/2)*8+ch*4);
   }
 }
 const out='audio/'+score.file+'.m4a';
 const r=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0',
   '-map_metadata','-1','-c:a','aac','-b:a','160k','-fflags','+bitexact','-flags:a','+bitexact',
   '-metadata','title='+score.title,'-metadata','artist=VOLT 4WD','-movflags','+faststart',out],{input:pcm});
 if(r.error)throw r.error;
 if(r.status!==0)throw new Error(r.stderr.toString());
 console.log(out,len,'frames + 0.5 s wrap on both ends',peak.toFixed(4),'peak')
}
