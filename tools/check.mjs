// All test programs run locally. Use --release to check only the committed
// build, media and public pages without running the simulation suite.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=p=>readFileSync(p,'utf8');
const site='https://xzhisan.github.io/volt-4wd/';
const run=script=>{
 const result=spawnSync(process.execPath,[script],{encoding:'utf8',maxBuffer:8*1024*1024});
 if(result.error)throw result.error;
 if(result.status!==0){
   console.error(result.stdout.slice(-1000),result.stderr.slice(-1600));
   throw Error('Check failed in '+script)
 }
 console.log('PASS',script);
};
const webFiles=['docs/play/index.html','docs/index.html','docs/en/index.html','docs/sitemap.xml','docs/assets/mark.svg'];
const before=webFiles.map(read);
run('build.mjs');run('tools/site.mjs');
for(const [i,f] of webFiles.entries())assert.equal(read(f)===before[i],true,'Regenerate '+f+' and commit it');
const game=read(webFiles[0]);
assert(game.includes(read('LICENSE').trim()),'MIT notice missing from offline build');
assert(!game.includes('window.renderShot=')&&!game.includes('function studioInput('));
assert(!/<(?:script|img|iframe|video|audio)\b[^>]*?\bsrc=["'](?:https?:|\/\/)/i.test(game),'External content in game');
for(const [id,name] of ['daybreak','current'].entries()){
 const audio=readFileSync('audio/'+name+'.m4a');
 assert.equal(audio.toString('ascii',4,8),'ftyp');
 assert(game.includes(audio.toString('base64')),'Missing music '+id);
}
const cards=JSON.parse(read('src/previews.json'));
assert.equal(Object.keys(cards).length,81);
for(const job of JSON.parse(read('tools/shots.json'))){
 const raw=Buffer.from(cards[job.key].split(',')[1],'base64');
 assert.equal(raw.toString('ascii',0,4),'RIFF');
 assert.equal(raw.toString('ascii',8,12),'WEBP');
 assert.equal(raw.readUInt32LE(4)+8,raw.length);
}
for(const row of JSON.parse(read('tools/press-shots.json')))assert(existsSync('docs/assets/'+row.n+'.webp'));
const share=readFileSync('docs/assets/share.jpg');
assert.equal(share.readUInt16BE(0),0xffd8);
for(const f of webFiles.slice(1,3)){
 const html=read(f),base=dirname(f);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const [gameInfo,faq]=schema['@graph'];
 assert.equal(gameInfo['@type'],'VideoGame');
 assert.equal(gameInfo.url,site+(f.includes('/en/')?'en/':''));
 assert.equal(gameInfo.isAccessibleForFree,true);
 assert.equal(faq.mainEntity.length,5);
 for(const q of faq.mainEntity)assert(html.includes('<summary>'+q.name+'</summary><p>'+q.acceptedAnswer.text+'</p>'));
 assert.equal((html.match(/class="track"/g)||[]).length,9);
 for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(url.startsWith('https://'))continue;
   if(url.startsWith('#')){assert(html.includes('id="'+url.slice(1)+'"'),url);continue}
   const [path,hash]=url.split('#');
   const target=resolve(base,path,path.endsWith('/')?'index.html':'');
   assert(existsSync(target),url);
   if(hash)assert(/^(?:sun|moon|highlights|track-[1-9])$/.test(hash),url)
 }
}
for(const f of ['README.md','README.en.md','ASSETS.md','CONTRIBUTING.md','PRESS.md']){
 for(const [,link] of read(f).matchAll(/\]\(([^)]+?)\)/g)){
   if(!link.includes('://')&&!link.startsWith('#'))assert(existsSync(link),f+' references '+link)
 }
}
console.log('PASS standalone HTML, MIT notice, two songs, 81 cards, site links and structured data');
if(!process.argv.includes('--release')){
 for(const f of ['checks','checks-models','checks-motion','checks-hud','checks-replay','checks-laps','checks-grounds','checks-packed','checks-trackside','checks-visibility'])run(f+'.mjs')
}
