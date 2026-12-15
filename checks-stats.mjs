// Run the actual shared counter client without a network or persistent storage.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const src=readFileSync(new URL('src/stats.js',import.meta.url),'utf8');
const client=new Script(src+'\ncreatePlayStats()');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const host='https://xzhisan.github.io';
const key='volt-4wd.open.1.counts';
const time=Date.parse('2026-12-15T15:59:57Z');

function tab({origin=host,path='play/',query='',privacy={},data=new Map(),blocked=false,quota=false,fail=false,hidden=false}={}){
 const sent=[],listeners={};
 let now=time;
 const storage={
   getItem(k){if(blocked)throw Error('blocked');return data.get(k)??null},
   setItem(k,v){if(quota)throw Error('quota');data.set(k,v)},
   removeItem(k){data.delete(k)}
 };
 const listen=(k,fn)=>listeners[k]=fn;
 const window={localStorage:storage,addEventListener:listen};
 window.top=window;
 const document={hidden,addEventListener:listen,querySelectorAll:()=>[],getElementById:()=>null};
 const app=client.runInNewContext({window,document,location:{origin,pathname:'/volt-4wd/'+path,search:query},
   navigator:privacy,URLSearchParams,AbortController,setTimeout,clearTimeout,Date:class extends Date{static now(){return now}},
   fetch:async (url,opts)=>{
     sent.push({url,opts});
     if(fail)throw Error('offline');
     return {status:204}
   }
 });
 return {app,data,document,listeners,sent,events:()=>sent.map(({opts})=>opts.body),midnight:()=>now+=4000}
}

for(const opts of [
 {origin:'null'},{origin:'http://localhost:8080'},{origin:host+'.invalid'},{path:'preview/'},{blocked:true},
 {privacy:{globalPrivacyControl:true}},{privacy:{doNotTrack:'1'}}
]){
 const t=tab(opts);
 assert.equal(t.app.available,false);
 t.app.show('garage');t.app.choose(true);t.app.start({});await flush();
 assert.deepEqual(t.sent,[]);assert.equal(t.data.size,0)
}
{
 const t=tab({path:'',query:'?from=douyin&name=private'});
 t.app.show('home');t.app.start({});await flush();
 assert.deepEqual(t.sent,[]);assert.equal(t.data.size,0);
 t.app.choose(true);t.app.show('home');t.listeners.pageshow();await flush();
 assert.deepEqual(t.events(),['2026-12-15|douyin|visit']);
 const g=tab({data:t.data});
 g.listeners.pageshow();g.app.start({demo:true});g.app.finish({demo:true});await flush();
 assert.deepEqual(g.sent,[]);
 g.app.show('garage');g.listeners.visibilitychange();
 const r={};g.app.start(r);g.app.start(r);g.app.finish({});g.app.finish(r);g.app.finish(r);
 g.app.start({});g.app.start({});await flush();
 assert.deepEqual(g.events(),['garage','first','finish','second','again'].map(s=>'2026-12-15|douyin|'+s));
 const refresh=tab({data:t.data});
 refresh.app.show('garage');refresh.app.start({});await flush();
 assert.deepEqual(refresh.events(),['2026-12-15|douyin|again']);
 for(const {url,opts} of [...t.sent,...g.sent,...refresh.sent]){
   assert.equal(url,'https://volt-4wd-stats.sean-wong0531.chatgpt.site/v1/count');
   assert.equal(opts.method,'POST');assert.equal(opts.referrerPolicy,'no-referrer');
   assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
   assert.deepEqual(Object.keys(opts.headers),['Content-Type']);
   assert.match(opts.body,/^\d{4}-\d\d-\d\d\|(douyin|other)\|[a-z]{5,6}$/)
 }
 assert.deepEqual(JSON.parse(t.data.get(key)),{day:'2026-12-15',source:'douyin',garage:true,runs:2});
 g.app.choose(false);refresh.listeners.storage({key:key+'.enabled'});refresh.app.start({});
 await flush();assert.equal(refresh.sent.length,1);assert.equal(t.data.size,0)
}
{
 const g=tab({query:'?from=untrusted',hidden:true,privacy:{locks:{request:(key,fn)=>fn()}}});
 g.app.show('garage');g.app.choose(true);await flush();assert.deepEqual(g.sent,[]);
 g.document.hidden=false;g.listeners.visibilitychange();
 const race={};g.app.start(race);await flush();g.midnight();g.app.finish(race);g.app.start({});
 await flush();
 assert.deepEqual(g.events(),['2026-12-15|other|enter','2026-12-15|other|first','2026-12-15|other|finish',
   '2026-12-16|other|enter','2026-12-16|other|first'])
}
{
 const g=tab();
 g.app.show('garage');g.app.choose(true);g.app.start({});g.app.choose(false);await flush();
 assert.deepEqual(g.sent,[]);
 const denied=tab({quota:true});denied.app.show('garage');denied.app.choose(true);
 await flush();assert.equal(denied.app.enabled(),false);assert.deepEqual(denied.sent,[]);
 const offline=tab({fail:true});const r={};
 offline.app.show('garage');offline.app.choose(true);offline.app.start(r);offline.app.finish(r);await flush();
 assert(!offline.events().some(s=>s.endsWith('|finish')))
}
console.log('PASS opt-in, scope, no personal fields, daily deduplication, replays, midnight, revocation and failures');
