// Generate the time trial sheet on stdout. Do not bypass steering or jump
// physics. Route choices in the sheet always follow driving order.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=['math','paint','routes','race'].map(name=>
 readFileSync(new URL('src/'+name+'.js',import.meta.url),'utf8')).join('\n');
const sample=process.argv.includes('--sample');

function trials(sample){
 function inputs(r,line){
   const a=r.a,road=r.route,track=a.path||road,s=mod(a.s,road.length);
   const turn=track.driftAt(a.s),next=turn||track.driftAt(a.s+22),u=noInput();
   u.gas=true;
   u.drift=!!(next||track.jumpAt(s,54)||a.fork||a.flow);
   u.nitro=!r.pressed.nitro&&(inGold(a)||!a.spray&&a.nitro>=.28&&!a.pad&&!a.kick);
   let target=next*1.17;
   for(let j=0;j<road.forks.length;j++){
     const g=road.forks[j];
     if(s>=g.start-116&&s<g.start+17)target=3.85*line[j];
     if(s>g.end-75&&s<=g.end+14)target=next*.62
   }
   if(road.relays.length){
     const relay=upcomingRelay(road,a,s,108);
     if(relay)target=relay.side*4.27
   }
   u.steer=clamp(((target-a.x-a.vx*.22)*3.9+(u.drift?1.48:3.42)*turn)/8,-1,1);
   return u
 }
 const output=['赛道,行驶方向,各分岔依次选路,第1圈用时(秒),第2圈用时(秒),第3圈用时(秒),最快圈(秒),三圈少跑(米)'];
 for(const meta of tracks.filter(t=>t.legs))for(const reverse of [false,true]){
   const road=getRoute(meta.id,reverse),gates=road.forks;
   const n=3**gates.length,rows=[];
   const cases=sample?[0,(n-1)/2,n-1]:Array.from({length:n},(_,j)=>j);
   for(const i of cases){
     const choice=gates.map((g,k)=>[0,g.side,g.other.side][floor(i/3**k)%3]);
     const saved=gates.reduce((m,g,k)=>m+(branchAt(g,4*choice[k])?.saved||0),0);
     const r=startRace(road,cars[16],1,1,null,120+i),a=r.a;
     let passed=0;r.countdown=0;
     while(!r.finish&&r.clock<780){
       const previous=a.fork;
       simulate(r,inputs(r,choice),fixedStep);r.events.length=0;
       if(!previous&&a.fork){
          const k=passed++%gates.length;
          assert.equal(a.fork.id,gates[k].id);
          assert.equal(a.path?a.fork.side:0,choice[k])
       }
     }
     assert.equal(r.laps.length,3);
     assert.equal(passed,3*gates.length);
     assert.equal(a.saved,3*saved);
     assert.equal(a.saves,0);
     assert.equal(a.flights,road.flights.length*3);
     const laps=r.laps.map(t=>+t.toFixed(3)),best=min(...laps);
     assert(best>120&&r.finish>0);
     const label=choice.map(side=>['左','中','右'][side+1]).join('');
     rows.push({best,label,times:[...laps,best].map(v=>v.toFixed(3)),saved:a.saved})
   }
   rows.sort((a,b)=>a.best-b.best);
   for(const row of rows)output.push([meta.name,reverse?'逆向':'正向',row.label,...row.times,row.saved].join(','))
 }
 return '\ufeff'+output.join('\r\n')+'\r\n'
}
const run=new Function('assert','sample',"'use strict';\n"+code+'\nreturn ('+trials.toString()+')(sample)');
process.stdout.write(run(assert,sample));
