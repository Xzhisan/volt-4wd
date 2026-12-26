// Local companion only. Start from a fresh MIT build, never the official page.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';

if(process.argv.length!==3)throw Error('Usage: node tools/wheel/build.mjs <controller-plus-sdk>');
const sdk=resolve(process.argv[2]);
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));

// Pin all browser modules and their separate license before copying anything.
const hash=createHash('sha256'),files=new Map();
const modules=readdirSync(resolve(sdk,'src')).filter(p=>p.endsWith('.mjs')).sort();
for(const name of ['LICENSE.md',...modules.map(p=>'src/'+p)]){
 const bytes=readFileSync(resolve(sdk,name));
 hash.update(name+'\0').update(bytes).update('\0');
 files.set(name,bytes)
}
if(hash.digest('hex')!=='bcb67ee62d3975d3e29f8eab3d87ff98e9fa1ff4ddfffea59c8035089f9b95f7')
 throw Error('Expected unmodified Controller+ SDK v0.40.4 (LF)');

execFileSync(process.execPath,['build.mjs','--mit'],{stdio:'inherit'});
const read=p=>readFileSync(p,'utf8');
let page=read('dist/volt-4wd.html');
function hook(marker,replacement){
 if(!page.includes(marker)||page.indexOf(marker)!==page.lastIndexOf(marker))throw Error('Check wheel hook: '+marker);
 page=page.replace(marker,()=>replacement)
}
hook('</style>',read('tools/wheel/wheel.css')+'\n</style>');
hook('const input=inputState(),waiting=', 'const input=phone.read(inputState()),waiting=');
hook("G.touch?'按住加速':'按住 W 或 ↑ 加速'", "phone.active?'按住 GAS 加速':G.touch?'按住加速':'按住 W 或 ↑ 加速'");
hook("G.touch?'漂移':'空格'", "phone.active?'DRIFT':G.touch?'漂移':'空格'");
hook("info=G.touch?(wheel.mode", "info=phone.active?'再点 NITRO · 完美氮气':G.touch?(wheel.mode");
hook("G.touch?'':' · E'", "phone.active?' · ITEM':G.touch?'':' · E'");
hook('function frameLoop(now){','function frameLoop(now){\n phone.sync();');
hook('requestAnimationFrame(init);',read('tools/wheel/wheel.js')+'\nrequestAnimationFrame(init);');
new Script(page.slice(page.indexOf('<script>')+8,page.lastIndexOf('</script>')));
mkdirSync('dist/wheel/sdk/src',{recursive:true});
for(const [name,bytes] of files)writeFileSync('dist/wheel/sdk/'+name,bytes);
writeFileSync('dist/wheel/index.html',page);
console.log('dist/wheel/index.html');
