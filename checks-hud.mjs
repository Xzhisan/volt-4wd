// Step the real race overlay without needing a browser or a rendering context.
// Keep the numbers readable at tenths while the bar tracks the current sample.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const read=id=>readFileSync(new URL('src/'+id+'.js',import.meta.url),'utf8');
const ui=read('ui');
const hud=ui.slice(ui.indexOf('function hideHudPart('),ui.indexOf('const steerHelp='));
const game=['math','paint','routes','race'].map(read).join('\n');

const nodes=new Map();
const el=id=>{
   if(!nodes.has(id))nodes.set(id,{
     style:{},dataset:{},classList:{toggle(){}},setAttribute(){},
     querySelector:tag=>el(id+' '+tag),
     changes:0,off:false,
     get hidden(){return this.off},
     set hidden(v){this.changes++;this.off=v}
   });
   return nodes.get(id)
};

function check(){
 const route=getRoute(0);
 for(const hz of [60,90,120]){
   for(const [index,power,key,hold] of [[16,tornado,'vortex',1.67],[17,arcWing,'wingTime',.975]]){
     nodes.clear();
     const r=startRace(route,cars[index],0),a=r.a;
     r.countdown=0;r.nextMap=Infinity;r.hudLast={};
     a.s=0;a.flow=2.1;a.valid=true;
     armSkill(r,a,power);
     const bar=el('powerClock i'),label=el('powerClock b'),call=el('moveCall');
     const flow=el('flowHud'),hint=el('mini'),meter=el('powerClock');
     const seen=new Set();
     for(let i=0;i<power.seconds*hz;i++){
       r.clock=i/hz;a[key]=power.seconds-r.clock;
       refreshHUD(r);
       const covered=r.clock<=hold;
       assert(!meter.hidden);
       assert.equal(call.hidden,!covered);
       assert.equal(flow.hidden,covered);
       assert.equal(hint.hidden,covered);
       const shown=Number(bar.style.transform.match(/^scaleX\((.+)\)$/)[1]);
       assert(abs(shown-a[key]/power.seconds)<1e-7);
       assert(label.textContent.includes('+'+power.gain+'　'));
       seen.add(label.textContent)
     }
     assert.equal(seen.size,power.seconds*10);
     assert.equal(flow.changes,2);assert.equal(hint.changes,2);
     a[key]=0;refreshHUD(r);
     assert(meter.hidden&&call.hidden&&!flow.hidden&&!hint.hidden);
     r.clock+=1;armSkill(r,a,power);refreshHUD(r);
     assert(!call.hidden&&flow.hidden&&hint.hidden);
     r.incoming=1;refreshHUD(r);
     assert(meter.hidden&&call.hidden&&!el('warning').hidden);
     r.incoming=0;refreshHUD(r);
     assert(!meter.hidden&&!call.hidden&&el('warning').hidden);
     r.finish=r.clock;refreshHUD(r);
     assert(meter.hidden&&call.hidden&&hint.hidden&&flow.hidden)
   }
   console.log('Skill animation, caption cadence and priority passed at',hz,'Hz')
 }
}

new Script(game+'\n'+hud+'\n('+check.toString()+')()').runInNewContext({
 assert,console,el,$:el,nodes,G:{touch:false},opt:{calm:false}
});
