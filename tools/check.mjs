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
const run=(script,...args)=>{
 const result=spawnSync(process.execPath,[script,...args],{encoding:'utf8',maxBuffer:8*1024*1024});
 if(result.error)throw result.error;
 if(result.status!==0){
   console.error(result.stdout.slice(-1000),result.stderr.slice(-1600));
   throw Error('Check failed in '+script)
 }
 console.log('PASS',script,...args);
};
const pages=['','en/','customize/','en/customize/'];
const webFiles=['docs/play/index.html',...pages.map(s=>'docs/'+s+'index.html'),'docs/sitemap.xml','docs/assets/mark.svg','docs/llms.txt'];
const before=webFiles.map(read);
run('build.mjs');run('build.mjs','--mit');run('tools/site.mjs');
for(const [i,f] of webFiles.entries())assert.equal(read(f)===before[i],true,'Regenerate '+f+' and commit it');
const game=read(webFiles[0]);
assert(game.includes(read('LICENSE').trim()),'MIT notice missing from offline build');
assert(!game.includes('window.renderShot=')&&!game.includes('function studioInput('));
assert(!/<(?:script|img|iframe|video|audio)\b[^>]*?\bsrc=["'](?:https?:|\/\/)/i.test(game),'External content in game');
run('checks-music.mjs');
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

const sitemap=read('docs/sitemap.xml'),facts=read('docs/llms.txt');
const map=new Map([...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(m=>[m[1],m[2]]));
assert.deepEqual([...map.keys()],[...pages,'play/'].map(slug=>site+slug));
assert.equal((sitemap.match(/<url>/g)||[]).length,map.size);
assert(game.includes('<link rel="canonical" href="'+site+'play/">'));
const project='https://github.com/Xzhisan/volt-4wd';
const titles=new Set(),descriptions=new Set();
for(const slug of pages){
 const f='docs/'+slug+'index.html',html=read(f),base=dirname(f),url=site+slug;
 const en=slug.startsWith('en/'),guide=slug.endsWith('customize/'),lang=en?'en':'zh-Hans';
 const path=guide?'customize/':'';
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const graph=schema['@graph'],node=type=>graph.find(x=>[x['@type']].flat().includes(type));
 const page=node('WebPage'),title=html.match(/<title>([^<]+)<\/title>/)[1];
 const desc=html.match(/<meta name="description" content="([^"]+)">/)[1];
 assert(!titles.has(title)&&!descriptions.has(desc),f+' requires a unique title and summary');
 titles.add(title);descriptions.add(desc);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert(html.includes('<html lang="'+lang+'">'));
 assert.equal(page.inLanguage,lang);
 assert.equal(page.name,title);
 assert.equal(page.description,desc);
 assert.equal(page.url,url);
 assert.equal(page.isPartOf['@id'],node('WebSite')['@id']);
 assert.equal(node('SoftwareSourceCode').codeRepository,project);
 assert.equal(node('SoftwareSourceCode').license,project+'/blob/trunk/LICENSE');
 assert(html.includes('<meta name="robots" content="index,follow,max-image-preview:large">'));
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
 assert(html.includes('rel="canonical" href="'+url+'"'));
 assert(html.includes('property="og:url" content="'+url+'"'));
 const picture=site+'assets/'+(guide?'solstice-share.jpg':'share.jpg');
 assert(html.includes('property="og:image" content="'+picture+'"'));
 assert(html.includes('name="twitter:image" content="'+picture+'"'));
 assert(facts.includes(']('+url+')'));
 for(const [code,s] of [['zh-Hans',path],['en','en/'+path],['x-default',path]]){
   const link='rel="alternate" hreflang="'+code+'" href="'+site+s+'"';
   assert(html.includes(link)&&map.get(url).includes(link),'Missing localized link in '+url+' for '+code)
 }
 if(guide){
   const article=node('TechArticle');
   assert.equal(article['@id'],page.mainEntity['@id']);
   assert.equal(article.inLanguage,lang);
   assert.equal(article.url,url);
   assert.equal(article.headline,title);
   assert.equal(article.description,desc);
   assert.deepEqual(node('BreadcrumbList').itemListElement.map(item=>item.item),[site+(en?'en/':''),url]);
   for(const image of article.image){
     const name=image.slice(site.length);
     assert(html.includes(name));
     const bytes=readFileSync('docs/'+name);
     assert.equal(bytes.toString('ascii',8,12),'WEBP');
     assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
   }
   const defaults=read('src/paint.js').match(/'SOLSTICE',((?:0x[\da-f]{6},){3}0x[\da-f]{6})/)[1];
   assert(html.includes('<code>'+defaults+'</code>'));
   assert(html.includes('node build.mjs\nnode checks.mjs')&&html.includes('docs/play/index.html'));
   const example=html.match(/<p id="request">([^<]+)<\/p>/)[1];
   assert(example.includes('src/paint.js')&&example.includes('SOLSTICE'));
   const colors=example.match(/0x[\da-f]{6}/g);
   assert.equal(colors.length,4);
   assert(html.includes('<code>'+colors.join(',')+'</code>'));
   for(const color of colors)assert(html.includes('--paint:#'+color.slice(2)));
   assert(html.includes('href="'+project+'/archive/refs/tags/v1.0.0.zip"'));
 }else{
   const gameInfo=node('VideoGame'),faq=node('FAQPage');
   assert.equal(gameInfo['@id'],page.mainEntity['@id']);
   assert.equal(gameInfo.url,url);
   assert.equal(gameInfo.license,project+'/blob/trunk/ASSETS.md');
   assert(html.includes('node build.mjs --mit'));
   assert.equal(gameInfo.isAccessibleForFree,true);
   assert.equal(gameInfo.inLanguage,'zh-Hans');
   assert.equal(gameInfo.subjectOf['@id'],url+'customize/#article');
   assert.equal(faq.mainEntity.length,7);
   assert.equal(faq.mainEntity.length,(html.match(/<summary>/g)||[]).length);
   for(const q of faq.mainEntity)assert(html.includes('<summary>'+q.name+'</summary><p>'+q.acceptedAnswer.text+'</p>'));
   assert.equal((html.match(/class="track"/g)||[]).length,9);
   assert(html.includes('href="./customize/"'));
   assert(html.includes('<div data-nosnippet>'));
 }
 // Keep the creator's anecdote separate from search metadata and the workshop.
 const story=/<div data-nosnippet>[\s\S]*?<\/div>/g;
 assert(!/四驱兄弟|冲锋派|音速派|Bakusō Kyōdai|Team (?:Magnum|Sonic)/i.test(html.replace(story,'')+facts));
 for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(link.startsWith('https://'))continue;
   if(link.startsWith('#')){assert(html.includes('id="'+link.slice(1)+'"'),link);continue}
   const [p,hash]=link.split('#');
   const target=resolve(base,p,p.endsWith('/')?'index.html':'');
   assert(existsSync(target),link);
   if(hash)assert(target===resolve(webFiles[0])&&/^(?:sun|moon|highlights|track-[1-9])$/.test(hash),link)
 }
}
for(const [,s] of facts.matchAll(/\]\((https:\/\/[^)]+)\)/g)){
 if(s.startsWith(site)){
   const local=s.slice(site.length).split('#')[0];
   assert(existsSync('docs/'+local+(local===''||local.endsWith('/')?'index.html':'')),s)
 }else assert(s===project||s.startsWith(project+'/'),s);
}
assert.equal(readFileSync('docs/assets/solstice-share.jpg').readUInt16BE(0),0xffd8);
for(const f of ['README.md','README.en.md','ASSETS.md','CONTRIBUTING.md','PRESS.md']){
 for(const [,link] of read(f).matchAll(/\]\(([^)]+?)\)/g)){
   if(!link.includes('://')&&!link.startsWith('#'))assert(existsSync(link),f+' references '+link)
 }
}
for(const f of webFiles.slice(0,3))assert(read(f).includes(read('src/stats.js')),'Missing shared opt-in client in '+f);
run('checks-stats.mjs');
console.log('PASS standalone HTML, separate music terms, MIT-only build, 81 cards, four localized pages, links, structured data, sitemap and project facts');
if(!process.argv.includes('--release')){
 for(const f of ['checks','checks-models','checks-motion','checks-hud','checks-replay','checks-laps','checks-grounds','checks-packed','checks-trackside','checks-visibility'])run(f+'.mjs')
}
