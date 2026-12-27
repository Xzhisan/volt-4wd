// Runs inside the optional game's closure. Only phone input is buffered here.
const phone=(()=>{
 const relay='https://controller.plus';
 const seat={playerLabel:'P1 PHONE',playerColor:'#57edff'};
 const entry=document.createElement('button');
 entry.className='phoneKey';entry.onclick=panel;
 $('.tools').prepend(entry);
 let room,players,player,attempt,expiry,kit,problem='',shown='',revision=0;
 let buttons=[],axis=0;
 const down=i=>buttons[i]>.1;
 const jetHeld=()=>down(1)||down(2);
 const resetHeld=()=>down(8)||(opt.mode!==2&&down(3));
 function clear(){
   buttons=[];axis=0;pulses.delete('phoneJet');pulses.delete('phoneItem')
 }
 function input({playerId,input,recovered}){
   if(!player||playerId!==player.id||G.screen!=='race'||G.race.finish||document.hidden)return;
   const jet=jetHeld(),item=down(3),stop=down(9),reset=resetHeld();
   buttons=input.buttons;axis=steerAxis(input.axes[0]);
   // Restore held controls after a stale release without replaying presses.
   if(recovered)return;
   if(down(9)&&!stop){clear();pause();return}
   if(resetHeld()&&!reset&&G.race.countdown<=0)respawn(G.race,true);
   if(jetHeld()&&!jet)pulses.add('phoneJet');
   if(down(3)&&!item&&opt.mode===2)pulses.add('phoneItem')
 }
 function read(local){
   if(!player)return local;
   const brake=down(6),drift=down(0)||down(1),tap=pulses.has('phoneJet');
   const jet=jetHeld()||tap;
   // Native braking is lift-off. Let the brake override auto gas too.
   if(brake&&G.race.a.spray)stopJet(G.race.a);
   return {...local,steer:local.steer||axis,gas:!brake&&(local.gas||down(7)||drift||jet),
     drift:local.drift||drift,nitro:!brake&&(local.nitro||jet),nitroTap:!brake&&(local.nitroTap||tap),
     item:local.item||pulses.has('phoneItem')}
 }

 // Accept only keys offered on the current screen. No keyboard events.
 function menu(){
   if(G.sheet&&!['pause','phone'].includes(G.sheet))return ['MENU',{close:'BACK'}];
   switch(G.screen){
     case 'home':return ['GARAGE',{prev:'CAR -',next:'CAR +',start:'START',track:'TRACK',direction:'REVERSE',mode:'MODE'}];
     case 'inspect':return ['CAR',{prev:'CAR -',next:'CAR +',home:'GARAGE'}];
     case 'paused':return ['PAUSED',{resume:'RESUME',restart:'RESTART',restore:'RESET',home:'GARAGE'}];
     case 'results':
       if(!G.post?.ready)return ['FINISH',{}];
       return G.post.view?['REPLAY',{skip:'SKIP'}]:['RESULTS',{restart:'RESTART',home:'GARAGE'}];
     case 'race':return ['RACE',{}];
     default:return ['LOADING',{}]
   }
 }
 function event({playerId,event,payload}){
   if(!player||playerId!==player.id)return;
   if(event==='controller-leave'){room.remove(playerId);return}
   if(event!=='volt-menu'||document.hidden||payload?.revision!==revision)return;
   const [phase,actions]=menu(),key=payload.key;
   if(phase!==shown||typeof key!=='string'||!Object.hasOwn(actions,key))return;
   if(G.sheet==='phone')closeSheet();
   if(key==='direction'){G.reverse=!G.reverse;updateGarage()}
   else if(key==='track'||key==='mode'){
     const id=key==='track'?(opt.course+1)%tracks.length:(opt.mode+1)%modes.length;
     doAction(key,{dataset:{id}})
   }else doAction(key);
   sync()
 }
 function view(phase,actions){
   if(phase==='RACE')return {...seat,kind:'gamepad',title:'VOLT 4WD',modes:['wheel'],motion:'steering',
     faceLabels:{'face.south':'DRIFT','face.east':'D-N2O','face.west':'NITRO','face.north':opt.mode===2?'ITEM':'RESET'},
     instruments:{lcd:['VOLT 4WD / P1 PHONE','START PAUSE','SELECT RESET']}};
   const {surface,column,lcd,keys}=kit;
   const list=Object.entries(actions).map(([key,label])=>({id:key,label,event:'volt-menu',payload:{key,revision},
     color:['start','resume','restart'].includes(key)?'#ffca0c':'#16769b'}));
   const display=lcd({title:'VOLT 4WD / P1 PHONE',text:phase,size:110});
   const root=list.length?column([display,keys(list,{columns:list.length>4?3:Math.min(2,list.length),shape:'tile'})]):display;
   return {...seat,...surface({id:'volt-'+revision,root})}
 }
 function sync(){
   if(G.sheet==='pause'&&!$('.actions .phoneKey')){
     const b=entry.cloneNode(true);b.onclick=panel;
     $('#sheet .actions').append(b)
   }
   if(!player||shown==='RACE'&&G.screen==='race')return;
   const [phase,actions]=menu();
   if(phase===shown)return;
   clear();shown=phase;revision++;
   try{room.view(player.id,view(phase,actions))}
   catch(_){end('手机界面加载失败')}
 }

 function status(){
   if(problem)return problem;
   if(attempt)return '正在连接…';
   if(!room)return '手机方向盘';
   if(!players.online)return '正在重连…';
   if(player)return 'P1 PHONE · 已连接';
   return players.size?'P1 PHONE · 等待重连':'等待扫码'
 }
 function refresh(){
   el('hud').classList.toggle('phone',!!player);
   for(const b of $$('.phoneKey'))b.innerHTML=icon('grip')+status();
   if(G.sheet==='phone')panel()
 }
 function panel(){
   const invite=room&&players.online&&!players.size,active=room||attempt;
   const message=player?'手机已连接 P1，键盘和触屏仍可用。':
     invite?'用手机相机扫电脑上的码，选 Join in your browser，再点 Skip 或 Play。':
     room?'已保留 P1。请在原手机页面重连，或断开后重新配对。':
     '手机横握当方向盘，大屏保持不动。无需安装或注册。';
   modal('phone','手机方向盘','P1  /  PHONE',
     '<div class="pair"><div><strong role="status">'+status()+'</strong><p>'+message+'</p>'+
     (invite?'<img hidden alt="手机连接二维码"><b></b>':'')+
     '<p class="statsNote">点连接后，Controller+（controller.plus）中继配对、按键和手柄布局。手机网页可能记录使用次数。请勿分享连接码。</p></div>'+
     '<div class="guide"><b>横屏驾驶</b><p>拖动方向盘或开启体感转向。右踏板加速，左踏板松油减速。</p>'+
     '<p><kbd>DRIFT</kbd> 加速漂移　<kbd>NITRO</kbd> 喷氮气</p><p><kbd>D-N2O</kbd> 加速、漂移并喷氮气</p>'+
     '<p><kbd>START</kbd> 暂停　<kbd>SELECT</kbd> 复位</p><p><kbd>ITEM</kbd> 道具赛中使用道具</p></div></div>'+
     '<div class="actions"><button class="minor" id="phoneStop">'+(room?'断开连接':'取消')+'</button>'+
     (active?'<button class="hot" data-act="close">'+(player?'返回游戏':'后台等待')+'</button>':'<button class="hot" id="phoneGo">'+(problem?'重试':'连接手机')+'</button>')+'</div>','mid');
   if(invite){
     const image=$('.pair img');
     if(!room.qrSVG&&!room.joinCode){end('未收到连接码，请重试');return}
     if(room.qrSVG){
       image.onload=()=>image.hidden=false;
       image.onerror=()=>$('.pair strong').textContent='二维码不可用，请输入连接码或重试';
       image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(room.qrSVG)
     }
     $('.pair b').textContent=room.joinCode?'ENTER CODE · '+room.joinCode:'';
   }
   el('phoneStop').onclick=()=>{closeSheet();end()};
   if(!active)el('phoneGo').onclick=connect
 }
 function release(){
   if(player&&G.screen==='race')pause();
   player=null;shown='';clear()
 }
 function exit(){if(attempt||room)end()}
 function end(reason=''){
   window.removeEventListener('beforeunload',exit);
   attempt?.abort();attempt=null;clearTimeout(expiry);
   players?.close();players=null;
   const old=room;room=null;release();problem=reason;
   old?.close();refresh()
 }
 async function connect(){
   const request=attempt=new AbortController();
   // Some browsers close sockets before pagehide. End the room while it is open.
   window.addEventListener('beforeunload',exit);
   problem='';refresh();
   try{
     const [{createRoom,trackPlayers},surface]=await Promise.all([import('./sdk/src/relay-host.mjs'),import('./sdk/src/surface.mjs')]);
     if(request.signal.aborted)return;
     kit=surface;
     const host=await createRoom({relay,signal:request.signal,game:{id:'volt-4wd-wheel',name:'VOLT 4WD'},maxPlayers:1,peer:false,localControllers:false,
       fetchImpl:(url,options)=>fetch(url,{...options,signal:AbortSignal.any([request.signal,options.signal]),redirect:'error',referrerPolicy:'no-referrer'})});
     if(request.signal.aborted){host.close();return}
     room=host;attempt=null;
     host.on('input',input);host.on('event',event);
     host.on('error',e=>{if(room===host&&e.code)end('连接失败，请重试')});
     if(host.expires)expiry=setTimeout(()=>end('连接已到期'),Date.parse(host.expires)-Date.now());
     trackPlayers(host,{changed(all){
       players=all;
       const next=all.online&&[...all.values()].find(p=>p.connected);
       if(player!==next){release();player=next}
       refresh();sync()
     }})
   }catch(_){
     if(!request.signal.aborted)end('连接失败，请重试')
   }
 }
 window.addEventListener('pagehide',exit);
 refresh();
 return {read,sync,get active(){return !!player}}
})();
