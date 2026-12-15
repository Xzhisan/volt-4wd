// Both soundtracks have a half-second wraparound on each end.
// Loop inside the decoded buffer. This keeps AAC priming and end padding out
// of the music, including in WebKit. Never schedule loop joins with JS timers.
const {songs,playlist}=scoreSheet;
const songFor=course=>playlist[course]||playlist[0];
class AudioEngine {
 constructor(){
   this.ctx=null;this.active=false;this.music=false;this.playing=false;
   this.decoded=null;this.index=-1;this.request=0;this.source=null;
   this.audition=false;this.offset=0;this.dip=0
 }
 unlock(){
   try{
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
    if(!this.ctx){
      const c=this.ctx=new Context();
      this.master=c.createGain();this.master.gain.value=.001;this.master.connect(c.destination);
      this.fx=c.createGain();this.fx.connect(this.master);
      this.song=c.createGain();this.song.gain.value=0;this.song.connect(this.master);
      const b=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=b.getChannelData(0),rand=rng(194);
      for(let i=0;i<data.length;i++)data[i]=rand(-1,1);
      const oscillator=(kind,f,g)=>{
        const o=c.createOscillator(),v=c.createGain();v.gain.value=g;
        o.type=kind;o.frequency.value=f;o.connect(v);v.connect(this.motor);o.start();return o
      };
      this.motor=c.createGain();this.motor.gain.value=0;
      this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=900;
      this.motor.connect(this.filter);this.filter.connect(this.fx);
      this.a=oscillator('sawtooth',82,.47);this.b=oscillator('triangle',164,.35);this.c=oscillator('sine',570,.12);
      const rushing=(type,freq,Q)=>{
        const o=c.createBufferSource(),x=c.createBiquadFilter(),v=c.createGain();
        o.buffer=b;o.loop=true;x.type=type;x.frequency.value=freq;x.Q.value=Q;v.gain.value=0;
        o.connect(x);x.connect(v);v.connect(this.fx);o.start();return {x,v}
      };
      this.wind=rushing('lowpass',1343,.54);this.skid=rushing('bandpass',1500,5);
    }
    if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
   }catch(_){}
 }
 set(sound,music){
   // Let a deliberate re-enable retry a failed decode, never every frame.
   if(sound&&music&&!(this.active&&this.music))this.failure=false;
   this.active=sound;this.music=music;
   if(!this.ctx||!this.master)return;
   const t=this.ctx.currentTime;
   this.master.gain.setTargetAtTime(sound?.65:0,t,.03);
   if(!sound||!music)this.stopSong()
 }
 prepare(course){
   if(!this.ctx||!this.music||!this.active||typeof soundtrack==='undefined')return;
   const [index,offset]=songFor(course);
   if(this.index===index&&(this.decoded||this.loading))return;
   this.stopSong();this.decoded=null;this.index=index;this.offset=offset;
   const ticket=++this.request;
   this.loading=true;this.failure=false;
   try{
     const raw=atob(soundtrack[index]),bytes=new Uint8Array(raw.length);
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
     this.ctx.decodeAudioData(bytes.buffer).then(buffer=>{
       if(ticket!==this.request)return;
       this.loading=false;this.decoded=buffer;
       if(this.audition)this.startSong(0)
     }).catch(()=>{if(ticket===this.request)this.failed()})
   }catch(_){this.failed()}
 }
 failed(){
   this.loading=false;this.failure=true;
   this.stopSong();this.refreshPreview()
 }
 refreshPreview(){
   const b=el('listen');
   if(b)b.textContent=this.failure?'音频不可用':this.audition?'停止':'试听'
 }
 preview(course){
   if(this.audition){this.stopSong();return}
   if(!this.ctx||!this.active||!this.music)return;
   this.prepare(course);
   if(this.failure)return;
   this.audition=true;this.refreshPreview();
   if(this.decoded)this.startSong(0)
 }
 startSong(offset){
   const c=this.ctx;
   if(!c||!this.decoded||!this.active||!this.music||this.source)return;
   const info=songs[this.index],period=this.period=info.frames/48000;
   const s=this.source=c.createBufferSource(),bus=this.bus=c.createGain();
   s.buffer=this.decoded;s.loop=true;s.loopStart=.5;s.loopEnd=.5+period;
   s.connect(bus);bus.connect(this.song);
   this.epoch=c.currentTime+.008;
   bus.gain.value=0;bus.gain.setTargetAtTime(info.trim,this.epoch,.018);
   const start=mod(offset,period);s.start(this.epoch,.5+start);
   this.epoch-=start;
   this.song.gain.cancelScheduledValues(c.currentTime);
   this.mixTarget=this.audition?.8:.82;
   this.song.gain.setTargetAtTime(this.mixTarget,c.currentTime,.03);
   if(this.audition)this.previewEnd=setTimeout(()=>this.stopSong(),15000)
 }
 stopSong(save=false){
   if(this.audition){this.audition=false;clearTimeout(this.previewEnd);this.refreshPreview()}
   if(!this.source)return;
   const t=this.ctx.currentTime,bus=this.bus,s=this.source;
   if(save)this.offset=mod(t-this.epoch,this.period);
   bus.gain.setTargetAtTime(0,t,.021);s.stop(t+.155);
   s.onended=()=>{s.disconnect();bus.disconnect()};
   this.source=null;this.bus=null
 }
 score(r,on,t,replay){
   if(!on||!r){
     if(this.playing)this.stopSong(true);
     this.playing=false;if(!r)this.race=null;
     return
   }
   this.playing=true;
   if(this.race!==r){
     this.stopSong();this.race=r;this.offset=songFor(r.route.meta.id)[1];this.dip=0;
     this.prepare(r.route.meta.id)
   }
   if(!this.active||!this.music){this.stopSong();return}
   if(r.countdown>0)return;
   if(!this.source){
     if(!this.failure&&!this.loading&&(!this.decoded||this.index!==songFor(r.route.meta.id)[0]))
       this.prepare(r.route.meta.id);
     this.startSong(this.offset)
   }
   if(!this.source)return;
   const amt=r.finish?(replay?.72:.39):this.dip>t?.54:r.a.out?.38:r.a.boost>0?.69:r.a.drift>.72?.763:.82;
   if(this.mixTarget!==amt){
      this.song.gain.setTargetAtTime(amt,t,amt<this.mixTarget?.041:.182);this.mixTarget=amt
   }
 }
 note(f,gain=.13,dur=.14,end=f,kind='sine',delay=0,dest=null){
   const c=this.ctx;if(!this.active||!c||!this.fx||c.state!=='running')return;
   const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
   o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(10,end),t+dur);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.006);
   g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(g);g.connect(dest||this.fx);o.start(t);o.stop(t+dur+.01)
 }
 rush(hz,gain=.18,dur=.4,end=hz,delay=0,dest=null){
   const c=this.ctx;if(!this.active||!c||!this.noise||c.state!=='running')return;
   const t=c.currentTime+delay,o=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();
   o.buffer=this.noise;b.type='bandpass';b.frequency.setValueAtTime(hz,t);b.frequency.exponentialRampToValueAtTime(end,t+dur);b.Q.value=.81;
   v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(b);b.connect(v);v.connect(dest||this.fx);o.start(t);o.stop(t+dur)
 }
 event(name){
   if(!this.active||!this.ctx)return;
   if(['lap','final','nitro','crown','rescue','wing','spiral'].includes(name))this.dip=this.ctx.currentTime+.5;
   const t=(...args)=>this.note(...args);
   switch(name){
     case 'ui':t(699,.108,.085,874,'triangle');t(992,.05,.065,1103,'sine',.035);break;
     case 'choose':this.rush(1400,.119,.26,480);t(310,.14,.156,540,'triangle');break;
     case 'cut':this.rush(440,.105,.32,2800);this.rush(1800,.064,.26,320,.085);break;
     case 'beep':t(659,.23,.22);t(329,.08,.19);break;
     case 'go':t(1318,.28,.68);t(659,.18,.55);this.rush(163,.21,.8,2399);break;
     case 'pad':case 'burst':t(261,.12,.39,822,'triangle');this.rush(405,.18,.51,1660);break;
     case 'route':this.rush(2610,.079,.158,1190);t(987,.058,.103,930,'sine');t(1318,.054,.172,1294,'sine',.056);break;
     case 'perfectJet':
       this.rush(309,.38,.91,6090);this.rush(2827,.24,.81,219,.176);
       [660,988,1318].forEach((f,i)=>t(f,.094,.28,1.12*f,'sine',i*.053));break;
     case 'blackout':
       this.rush(2848,.22,.88,115);t(183,.137,.78,43,'sine');
       for(let j=0;j<4;j++)t(790,.046,.178,321,'sine',.069*j);break;
     case 'returnLight':this.rush(173,.227,.81,4325);t(142,.053,.51,1120,'triangle');break;
     case 'bells':case 'chime':{
       const pitch=name==='bells'?146.83:392;
       // Inharmonic bronze partials followed by a descending reply.
       [1,1.498,2,1.336].forEach((ratio,i)=>{
         const hz=pitch*ratio;
         t(hz,.078,1.83,hz*.998,'sine',.395*i);
         t(hz*2.71,.027,.796,hz*2.685,'sine',.395*i);
         t(hz*4.14,.017,.394,hz*4.108,'sine',.395*i)
       });
       this.rush(1309,.111,.558,291);break
     }
     case 'sweep':case 'soar':this.rush(319,.197,1.341,3700);this.rush(3690,.244,1.17,189,.878);break;
     case 'petals':case 'current':
       this.rush(980,.124,1.257,3300);
       [659,988,1175,1319,1976].forEach((f,i)=>t(f,.036,.72,f*1.006,'sine',i*.163));break;
     case 'vent':case 'breach':this.rush(167,.382,1.73,3500,.07);this.rush(2904,.173,1.41,940,.79);break;
     case 'warp':case 'meteor':t(121,.099,1.56,886,'sine');this.rush(2501,.218,1.28,161,.547);break;
     case 'rockfall':case 'thunder':case 'eruption':
       t(74,.194,1.77,31,'sine',.157);this.rush(340,.451,1.763,73,.211);
       for(let i=0;i<6;i++)this.rush(810+205*i,.097,.412,93+i*61,.039+pow(i,.91)*.261);
       if(name==='rockfall')this.rush(273,.176,1.86,2110,1.82);
       break;
     case 'relay0':case 'relay1':case 'relay2':{
       const key=[660,880,990][Number(name.slice(-1))];
       t(key,.073,.112,key+.5,'sine');t(key*1.5,.052,.142,key*1.49,'sine',.059);break
     }
     case 'induction':this.rush(176,.39,.543,3210);this.rush(1324,.173,.524,315,.113);t(174,.121,.454,720,'triangle');break;
     case 'spiral':
       this.rush(280,.29,.81,3310);this.rush(3033,.12,.68,380,.391);
       for(let k=0;k<3;k++)this.rush(2110-k*195,.168,.244,430+k*119,.11+k*.288);
       [392,587,784,1175].forEach((f,i)=>t(f,.069,.36,1.25*f,'triangle',.102*i));break;
     case 'carve':this.rush(680,.123,.26,2210);t(278,.051,.135,491,'triangle');break;
     case 'link':this.rush(1761,.13,.251,674);t(524,.08,.144,784,'triangle');t(784,.064,.18,990,'sine',.069);break;
     case 'silverFlow':case 'goldFlow':case 'crown':{
       const notes=name==='crown'?[587,880,1175,1479]:name==='goldFlow'?[587,784,1175]:[440,659];
       notes.forEach((f,i)=>t(f,.079,.256,1.017*f,'sine',i*.067));break
     }
     case 'lost':t(310,.086,.229,103,'triangle');break;
     case 'wing':this.rush(1432,.139,.56,504);t(816,.076,.39,1661,'sine',.04);break;
     case 'jump':this.rush(560,.24,.74,3500);t(254,.061,.42,524,'sine');break;
     case 'nitro':this.rush(173,.49,1.41,5900);this.rush(2772,.28,1.49,520,.174);t(109,.19,.73,867,'triangle');break;
     case 'rub':case 'rail':this.rush(2600,.28,.32,415);t(209,.16,.21,66,'sawtooth');break;
     case 'land':t(135,.3,.32,33,'triangle');this.rush(659,.26,.2,108);break;
     case 'fall':t(430,.16,.78,45,'triangle');this.rush(600,.28,1.32,269);break;
     case 'pass':case 'pick':case 'shield':case 'rescue':[587,880,1175].forEach((f,i)=>t(f,.11,.21,f,'triangle',.069*i));break;
     case 'pulse':case 'hit':t(693,.28,.68,45,'triangle');this.rush(2500,.33,.31,150);break;
     case 'alert':case 'empty':t(289,.17,.12,203,'triangle');t(289,.14,.12,205,'triangle',.13);break;
     case 'finish':case 'lap':case 'final':{
       const notes=name==='finish'?[392,494,587,784,659,784,988,1175]:name==='final'?[494,659,831,988,1319]:[440,554,659,880];
       notes.forEach((f,i)=>{t(f,.185,.48,f,'triangle',i*.104);t(f/2,.094,.38,f/2,'sine',i*.104)});break
     }
   }
 }
 frame(r,on,display=null){
   if(!this.ctx||!this.motor)return;
   const t=this.ctx.currentTime;
   this.score(r,on,t,!!display?.shot);
   const a=display?.a||r?.a,k=on&&a?(r.finish?(display?.shot?.62:.28):1):0,q=(a?.v||0)/63;
   const ramp=(param,val,tc=.044)=>param.setTargetAtTime(val,t,tc);
   ramp(this.motor.gain,k*(.056+q*.045)*(a?.out?.1:1)*(a?.airtime?.56:1));
   ramp(this.wind.v.gain,k*q*q*.094);ramp(this.skid.v.gain,k*(a?.drift||0)*(.083+q*.092)*(a?.airtime?0:1));
   if(!k)return;
   const freq=57+q*184+sin(t*34)*1.32+(a.boost?33:0);
   ramp(this.a.frequency,freq);ramp(this.b.frequency,freq*1.993);ramp(this.c.frequency,freq*4.36);
   ramp(this.filter.frequency,520+q*480);ramp(this.skid.x.frequency,765+abs(a.yaw)*854+step(1,6,a.flow)*359+248*q+42*sin(t*18));
 }
}
