// Run after the optional build. Use the pinned SDK's seat tracker and view
// validator with a one-phone room fixture. Never create an internet room.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {trackPlayers} from '../../dist/wheel/sdk/src/players.mjs';
import {privateView} from '../../dist/wheel/sdk/src/instruments.mjs';
import * as surface from '../../dist/wheel/sdk/src/surface.mjs';

const handlers={},views=[],pulses=new Set();
const room={
 players:new Map(),joinCode:'SAMPLE',
 on(key,fn){(handlers[key]??=new Set()).add(fn);return ()=>handlers[key].delete(fn)},
 view(id,value){assert.equal(id,'p1');views.push(privateView(value))},
 close(){this.closed=true}
};
const send=(key,data)=>handlers[key].forEach(fn=>fn({playerId:'p1',...data}));
const listeners=new Map();
const node={prepend(){},classList:{toggle(){}}};
const G={screen:'home',sheet:'',race:{countdown:0,a:{}}};
const sdk={trackPlayers,createRoom:async options=>{
 assert.equal(options.maxPlayers,1);assert(!options.peer&&!options.localControllers);
 return room
}};
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const code=read('wheel.js').replace("import('./sdk/src/relay-host.mjs')",'sdk').replace("import('./sdk/src/surface.mjs')",'parts');
const phone=new Script(read('../../src/math.js')+read('../../src/controls.js')+code+'\nphone').runInNewContext({
 sdk,parts:surface,G,opt:{mode:2},pulses,AbortController,clearTimeout,window:{
   addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)
 },
 document:{createElement:()=>node},$:()=>node,$$:()=>[],el:()=>node,icon:()=>'',
 modal:key=>G.sheet=key,closeSheet:()=>G.sheet='',doAction:key=>{assert.equal(key,'start');G.screen='race'},
 pause:()=>G.screen='paused',respawn:r=>r.resets=(r.resets||0)+1
});
node.onclick();
await node.onclick();
const seat={id:'p1',connected:true,source:'phone'};
room.players.set(seat.id,seat);send('join');
assert(phone.active);
const start=views.at(-1).surface.root.children[1].keys.find(k=>k.id==='start');
send('event',{event:start.event,payload:{...start.payload,key:'restart'}});
assert.equal(G.screen,'home');
send('event',start);
assert.equal(views.at(-1).modes[0],'wheel');
assert.equal(views.at(-1).faceLabels['face.north'],'ITEM');
const local={steer:0,gas:false,drift:false,nitro:false,nitroTap:false,item:false};
const state=()=>phone.read(local);
const drive=(x,...keys)=>send('input',{input:{axes:[x],buttons:Array.from({length:16},(_,i)=>+keys.includes(i))}});
drive(.4,1);
const a=state();
assert(a.gas&&a.drift&&a.nitro&&a.nitroTap&&a.steer>0);
drive(.8,0,2);assert(state().steer>a.steer);
assert.equal(phone.read({...local,steer:-1}).steer,-1);
drive(0,6,7);assert(!phone.read({...local,gas:true}).gas);
drive(0,8);drive(0,8);assert.equal(G.race.resets,1);
drive(0,3);drive(0);assert(state().item);
drive(-1,0,2);seat.connected=false;send('leave');
assert.equal(G.screen,'paused');assert.equal(state(),local);assert.equal(pulses.size,0);
seat.connected=true;send('join',{resumed:true});
assert.equal(views.at(-1).surface.root.children[0].text,'PAUSED');
send('event',start);assert.equal(G.screen,'paused');
G.screen='race';phone.sync();assert.deepEqual({...state()},local);
send('input',{playerId:'p2',input:{axes:[1],buttons:[1]}});assert.deepEqual({...state()},local);
drive(0,9);assert.equal(G.screen,'paused');
listeners.get('beforeunload')();
assert(room.closed&&!phone.active&&!listeners.has('beforeunload'));
listeners.get('pagehide')();
console.log('PASS wheel: garage, menu guards, steering, pedals, combos, pulses, reset, drop, resume, pause and exit');
