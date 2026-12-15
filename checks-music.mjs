// Verify the release and the reusable MIT-only build without needing WebGL.
// Scheduling checks use a test clock, not a claim about the audible mix.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {official,synth,musicFiles,musicNotice,packagedAudio} from './tools/soundtrack.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=file=>readFileSync(file,'utf8');
const web=read('docs/play/index.html'),community=read('dist/volt-4wd.html');
const ost=musicFiles({html:web});
const free=musicFiles({mit:true});
assert(web.includes(musicNotice)&&web.indexOf(musicNotice)<web.indexOf('MIT License'));
assert(!community.includes(musicNotice));
assert.throws(()=>musicFiles({html:community}),/Unexpected official music/);
assert.throws(()=>musicFiles({html:'<!doctype html>'}),/Missing embedded music/);
const timers=[];
function makeEngine(sheet){
 const AudioEngine=new Function('scoreSheet','soundtrack','el','setTimeout','clearTimeout',
  "'use strict';\n"+read('src/math.js')+'\n'+read('src/audio.js')+'\nreturn AudioEngine')(
    sheet,['YQ==','Yg=='],()=>null,(fn,delay)=>timers.push({fn,delay}),id=>{timers[id-1]=null});
 const e=new AudioEngine(),pending=[];
 const gain=()=>({gain:{value:1,setTargetAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}});
 e.ctx={currentTime:10,createGain:gain,decodeAudioData:bytes=>new Promise((done,fail)=>pending.push({bytes,done,fail})),
   createBufferSource(){return {connect(){},disconnect(){},start(when,offset){this.at=when;this.offset=offset},stop(){this.stopped=true}}}};
 e.master=gain();e.song=gain();e.set(true,true);
 return {e,pending}
}
const race=i=>({route:{meta:{id:i}},countdown:1,a:{}});
const close=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
for(const [html,sheet,required,forbidden] of [[web,official,ost,free],[community,synth,free,ost]]){
 const payload=packagedAudio(html);
 assert(html.includes('const scoreSheet='+JSON.stringify(sheet)+';'));
 assert(html.includes(read('LICENSE').trim()));
 for(const [i,track] of required.entries()){
   assert(payload[i]===track);
   assert(!html.includes(forbidden[i]),'Audio from another build leaked into this profile');
   assert(html.includes(sheet.songs[i].name))
 }
 assert.equal(sheet.playlist.length,9);
 const {e,pending}=makeEngine(sheet);
 for(const [id,[index,offset]] of sheet.playlist.entries()){
   const t=sheet.songs[index],period=t.frames/48000;
   assert(offset>=0&&offset<period);
   const r=race(id);
   e.score(r,true,e.ctx.currentTime);
   if(pending.length){pending.shift().done({index});await Promise.resolve()}
   assert(!e.source,'Music started during countdown');
   r.countdown=0;e.score(r,true,e.ctx.currentTime);
   const s=e.source;
   assert.equal(s.buffer.index,index);assert(s.loop);
   close(s.offset,.5+offset);close(s.loopStart,.5);close(s.loopEnd,.5+period);
   e.ctx.currentTime=s.at+period+1.25;
   e.score(r,false,e.ctx.currentTime);
   assert(s.stopped&&!e.source);
   e.score(r,true,e.ctx.currentTime);
   close(e.source.offset,.5+(offset+1.25)%period);
   e.set(true,false);assert(!e.source);e.score(r,true,e.ctx.currentTime);assert(!e.source);
   e.set(true,true);e.score(r,true,e.ctx.currentTime);assert(e.source);
   e.score(null,false,e.ctx.currentTime)
 }
 // A late decoder callback must neither revive a cancelled preview nor
 // start the other song after changing course.
 const rapid=makeEngine(sheet),player=rapid.e;
 player.preview(0);player.stopSong();player.preview(1);
 assert.equal(rapid.pending.length,2);
 rapid.pending[0].done({index:0});await Promise.resolve();assert(!player.source);
 rapid.pending[1].done({index:1});await Promise.resolve();assert.equal(player.source.buffer.index,1);
 const timer=timers.at(-1);assert.equal(timer.delay,15000);timer.fn();
 assert(!player.source&&!player.audition);
 player.preview(0);player.stopSong();rapid.pending.at(-1).done({index:0});await Promise.resolve();
 assert(!player.source&&!player.audition);
 // A temporary decoder error stays quiet until the player requests a retry.
 const retry=makeEngine(sheet),q=retry.e,r=race(2);r.countdown=0;
 q.score(r,true,10);retry.pending[0].fail(new Error('decode interrupted'));
 await Promise.resolve();await Promise.resolve();
 for(let i=0;i<20;i++){q.set(true,true);q.score(r,true,10+i)}
 assert(q.failure&&!q.source);assert.equal(retry.pending.length,1);
 q.set(true,false);q.set(true,true);q.score(r,true,31);
 assert.equal(retry.pending.length,2);retry.pending[1].done({index:1});await Promise.resolve();
 q.score(r,true,32);assert(q.source&&!q.failure);close(q.source.offset,.5+sheet.playlist[2][1]);
 const failed=makeEngine(sheet).e;
 failed.ctx.decodeAudioData=()=>{throw Error('decoder unavailable')};
 failed.preview(0);assert(failed.failure&&!failed.audition&&!failed.source)
}
console.log('PASS two isolated soundtracks, nine course offsets, timed previews, pause, resume, mute and decode recovery');
