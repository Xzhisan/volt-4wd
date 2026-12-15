// Build the bilingual home pages, workshop, reference sheet and sitemap.
import {workshop} from './customize.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=f=>readFileSync(f,'utf8');
const write=(p,s)=>writeFileSync('docs/'+p,s.trim()+'\n');
const repo='https://github.com/Xzhisan/volt-4wd';
const base='https://xzhisan.github.io/volt-4wd/';
const file=repo+'/releases/latest/download/volt-4wd.html';
const author='王 Sir · Sean';
const tracks=new Script(read('src/math.js')+'\n'+read('src/routes.js')+'\ntracks.map(t=>({name:t.name,en:t.en,length:t.length,count:getRoute(t.id).branches.length}))').runInNewContext();
const shortcuts=tracks.reduce((n,t)=>n+t.count,0);
const logo=read('src/layout.html').match(/<symbol id="logo".*?>([\s\S]*?)<\/symbol>/)[1];
const arrow='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const play='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M6 3v18l15-9z"/></svg>';
const go='<svg width="28" height="20" viewBox="0 0 32 24" aria-hidden="true" fill="currentColor"><path d="M1 1h8l10 11L9 23H1l10-11zM14 1h8l10 11-10 11h-8l10-11z"/></svg>';
const icon='<path fill="#ffda24" d="M5 16h15l6 25L43 8h13L32 55H19zM37 55l18-34h6L43 55z"/>';
write('assets/mark.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="#080d19"/>'+icon+'</svg>');
const n=i=>String(i).padStart(2,'0');
const q=(s)=>JSON.stringify(s).replaceAll('<','\\u003c');

// The home and workshop each have a Chinese and an English edition.
// Use exactly the same language pairs in the document and in the sitemap.
const locales=path=>[['zh-Hans',base+path],['en',base+'en/'+path],['x-default',base+path]];
const alternates=(path,tag)=>locales(path).map(([code,href])=>`<${tag} rel="alternate" hreflang="${code}" href="${href}" />`).join('\n');
function head({t,lang,pre,path,title,desc,graph,image,alt,hero,article=false}){
 const canonical=base+(lang==='en'?'en/':'')+path;
 return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="${author}">
<meta name="theme-color" content="#090b13">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${canonical}">
${alternates(path,'link')}
<link rel="icon" href="${pre}assets/mark.svg" type="image/svg+xml">
<meta property="og:site_name" content="VOLT 4WD">
<meta property="og:title" content="${title}">
<meta property="og:type" content="${article?'article':'website'}">
<meta property="og:locale" content="${t('zh_CN','en_US')}">
<meta property="og:locale:alternate" content="${t('en_US','zh_CN')}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${base}assets/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${base}assets/${image}">
<meta name="twitter:image:alt" content="${alt}">
<link rel="preload" href="${pre}assets/${hero}" as="image" fetchpriority="high">
<link rel="stylesheet" href="${pre}site.css">
${article?' <link rel="stylesheet" href="'+pre+'customize.css">\n':''}<script type="application/ld+json">${q({'@context':'https://schema.org','@graph':graph})}</script>
</head>`
}
function branding(href){
 return '<a class="brand" aria-label="VOLT 4WD" href="'+href+'"><svg viewBox="0 0 402 58" aria-hidden="true">'+logo+'</svg></a>'
}
function footer(t,pre,home){
 return `<footer class="wrap">${branding(home)}<span>© 2026 ${author}</span><a href="${repo}">${t('源代码','Source')}</a><a href="${repo}/blob/trunk/ASSETS.md">${t('素材说明','Assets')}</a><a href="${pre}llms.txt">${t('项目资料','Project facts')}</a><a href="${repo}/blob/trunk/LICENSE">MIT</a></footer>`
}
const person={'@type':'Person','@id':base+'#author',name:author};
const source={'@type':'SoftwareSourceCode','@id':base+'#source',name:'VOLT 4WD',codeRepository:repo,url:repo,
 programmingLanguage:'JavaScript',license:repo+'/blob/trunk/LICENSE',author:person,targetProduct:{'@id':base+'#game'}};
const website={'@type':'WebSite','@id':base+'#website',url:base,name:'电光四驱 · VOLT 4WD',inLanguage:['zh-Hans','en'],author:person};

const fleet=new Script(read('src/math.js')+'\n'+read('src/paint.js')+'\ncars.length').runInNewContext();

for(const en of [false,true]){
 const t=(a,b)=>en?b:a,pre=en?'../':'./',p=pre+'play/',assets=pre+'assets/';
 const slug=en?'en/':'',lang=t('zh-Hans','en'),canonical=base+slug;
 mkdirSync('docs/'+slug+'customize',{recursive:true});
 const title=t('电光四驱 VOLT 4WD · 免费 3D 四驱车漂移游戏，手机和电脑在线玩','VOLT 4WD · Free 3D mini car drift racing game for browsers');
 const desc=t(`《电光四驱》是王 Sir · Sean 制作的免费开源 3D 四驱车游戏。${fleet} 辆赛车、${tracks.length} 条双向赛道、${shortcuts} 条捷径。靠连漂抵时、完美氮气和凌空三旋逆转比赛。手机横屏或电脑键盘开玩，也可下载离线版或在本地改车。`,`Play a free 3D drift racing game on mobile or desktop. Race ${fleet} mini cars on ${tracks.length} reversible tracks with ${shortcuts} shortcuts. Offline play and open source. Chinese game UI.`);
 const faq=[
 [t('怎么赢下漂移竞速？','How do I win a drift race?'),t('六辆车跑三圈，按实际用时减去漂移抵时排名。弯中有效漂移每秒抵 0.1 秒，连到 2 秒后每秒抵 0.15 秒，6 秒后每秒抵 0.2 秒。全场最长的连续漂移满 3 秒，再抵 5 秒。道具赛沿用这套规则，计时赛只看实际用时。','Six cars race for three laps. Each second of active drift saves 0.10 seconds, rising to 0.15 after two seconds and 0.20 after six. The longest chain earns another five seconds if it lasts at least three. Item Race uses the same scoring. Time Attack counts raw time.')],
 [t('能用手机玩吗？','Can I play on my phone?'),t('可以。用支持 WebGL 2 的浏览器打开并横屏，默认自动加速。设置里可选摇杆、双键或体感。体感需要设备支持和浏览器许可，建议通过 HTTPS 试玩。机型、浏览器和省电设置都会影响帧率。','Yes. Use a WebGL 2 browser in landscape. Touch starts with auto-acceleration. Choose stick, dual buttons or tilt in settings. Tilt needs device support and permission. Use the HTTPS version for sensors. Frame rate varies by device and power settings.')],
 [t('三种比赛怎么选？能和朋友联机吗？','Which mode should I pick? Is there online multiplayer?'),t('漂移竞速适合第一局，道具赛可以用涡轮、脉冲和护盾，计时赛可以追自己的最快圈幽灵车。当前是单人游戏，对手由本机 AI 控制。把链接发给朋友，大家可以各自挑战同一条赛道。','Start with 漂移竞速 for a drift race. 道具赛 adds turbo, pulse and shield pickups. 计时赛 lets you chase a ghost of your best lap. This is a single-player game against local AI. Send a friend the same track link and compare times.')],
 [t('怎样保存到电脑离线玩？','How do I play offline?'),t('下载 volt-4wd.html，保存后用支持 WebGL 2 的桌面浏览器打开。离线下载版 v1.0.0 内含模型、赛道和合成配乐。游戏无需登录，设置和成绩留在当前浏览器。切换网址、换浏览器或清除站点数据后，记录可能不再可见。','Save volt-4wd.html and open it in a WebGL 2 desktop browser. The v1.0.0 download includes the cars, tracks and synthesized score. No account is required. Settings and results are stored in this browser and may be unavailable after switching locations, changing browsers or clearing site data.')],
 [t('可以让 AI 帮我改四驱车的涂装吗？','Can I use AI to customize a car in VOLT 4WD?'),t('可以。在电脑上下载源码，用自己的 AI 编程助手编辑 src/paint.js。以 17 号极昼流星为例，改四个色值就能换掉车身主色、辅色、拉线和金属件颜色。游戏内提供 5 种涂装选项，定制在你的本地副本里完成。','Yes. Download the source on a computer and ask your own AI coding assistant to edit src/paint.js. For car 17, Solstice, four colors control the body, contrast panels, pinstripes and metal parts. The game has five paint options. Custom edits stay in your own build.')],
 [t('如何试玩自己改过的车？','How do I test my own livery?'),t('在源码根目录用 Node.js 24 运行 node build.mjs 和 node checks.mjs，然后用支持 WebGL 2 的浏览器打开本地 docs/play/index.html。选中改过的车，点第一种「经典」涂装，查看车库里的 3D 模型。','From the source folder, run node build.mjs and node checks.mjs with Node.js 24. Open your local docs/play/index.html in a WebGL 2 browser. Choose the car you edited and select the first paint option, 经典 (Classic), to see the 3D model.')],
 [t('能改车、改赛道或用在自己的项目里吗？','Can I modify the game and share a fork?'),t('游戏代码按 MIT 开源，可修改、分发和商用，须保留版权和许可声明。官方网页的《弯心点火》《逆风飞驰》两段录音单独授权。发布改版时，可运行 node build.mjs --mit 生成全 MIT 的合成配乐版。','Yes. The game code uses the MIT license. Keep the copyright and license notice in copies or substantial portions. The two recordings in the official web version have separate terms. Run node build.mjs --mit for an MIT-only build with synthesized music.')]
 ];
 const graph=[
  {'@type':['VideoGame','WebApplication'],'@id':base+'#game',name:'电光四驱',alternateName:'VOLT 4WD',url:canonical,description:desc,
   author:person,inLanguage:'zh-Hans',image:base+'assets/share.jpg',genre:['Arcade racing','Drifting'],
   gamePlatform:'Web browser',operatingSystem:'Any',screenshot:[base+'assets/skyrail.webp',base+'assets/sun.webp'],subjectOf:{'@id':canonical+'customize/#article'},softwareRequirements:'WebGL 2',applicationCategory:'GameApplication',playMode:'https://schema.org/SinglePlayer',
   isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},license:repo+'/blob/trunk/ASSETS.md',downloadUrl:file,
   potentialAction:{'@type':'PlayAction',target:base+'play/'}},
  {'@type':'FAQPage','@id':canonical+'#faq',url:canonical+'#faq',about:{'@id':base+'#game'},inLanguage:lang,mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))},
  website,source,
  {'@type':'WebPage','@id':canonical+'#page',url:canonical,name:title,description:desc,inLanguage:lang,
   isPartOf:{'@id':base+'#website'},mainEntity:{'@id':base+'#game'},hasPart:{'@id':canonical+'#faq'},
   relatedLink:[base+'play/',canonical+'customize/',repo]}
 ];
 const brand=branding('#top');
 const race=(where=p)=>'<a class="primary" href="'+where+'">'+t('立即开跑','Play now')+go+'</a>';
 const actions='<div class="actions">'+race()+'<a class="film" href="'+p+'#highlights">'+play+t('看精彩集锦','Watch highlights')+'</a></div>';
 const classes=[
  ['sun','17',t('逐日系','SUN'),t('极昼流星','Solstice'),t('霓虹天港','Neon Skyport'),t('跳台前喷氮气，达到 180 km/h 起跳。空中连转三圈，极速提高 36 km/h，持续 6 秒。','Fire nitro before the ramp and launch at 180 km/h. A triple spin adds 36 km/h to your top speed for six seconds.'),t('凌空三旋','Triple spin')],
  ['moon','18',t('弦月系','MOON'),t('绯夜弦月','Violet Crescent'),t('绯樱神道','Sakura Rush'),t('弯中把黄色蓄力条推过 40%，松开漂移。尾翼展开弧光，极速提高 18 km/h，持续 2.5 秒。','Drift past 40% on the yellow charge bar and release. The wing lights up and adds 18 km/h to your top speed for 2.5 seconds.'),t('弯心弧光','Arc wing')]
 ];
 const rules=[
  [t('看箭头，按住漂移','Hold through the bend'),t('金色箭头前按住漂移，左右微调。弯中达到 90 km/h 才计时，短直道和跳台上别急着松手。','Hold drift at the yellow arrows. Steer gently. Drifts count from 90 km/h in corners. Keep holding over short straights and jumps.')],
  [t('连过六秒，抵时翻倍','Chain for six seconds'),t('2 秒亮紫焰，6 秒亮金焰，此后每漂 1 秒抵 0.2 秒。擦墙会断连，先稳住再贪下一弯。','Purple trails appear at two seconds. At six they turn gold and each additional second saves 0.20 seconds. Rubbing the rail breaks the chain.')],
  [t('抓住金区，再喷一次','Hit the gold stripe'),t('一点氮气也能用。白线进入金色亮段时再点一次，极速额外提高 28 km/h，氮气消耗减半，最长 1.2 秒。','Even a sliver of nitro works. Tap again when the needle is in gold for another 28 km/h and half the fuel cost for up to 1.2 seconds.')]
 ];
 const trail=tracks.map(({name,en:label,length,count},i)=>'<a class="track" href="'+p+'#track-'+(i+1)+'"><img alt="" width="680" height="384" loading="lazy" src="'+assets+'track-'+(i+1)+'.webp"><span class="index">'+n(i+1)+'</span><div><strong>'+t(name,label)+'</strong><small>'+(length/1000).toFixed(2)+' km　/　'+count+t(' 条捷径',' shortcuts')+'</small></div>'+arrow+'</a>').join('\n');
 const top=head({t,lang,pre,path:'',title,desc,graph,image:'share.jpg',hero:'orbit.webp',
  alt:t('赤焰猎隼在星环引力的霓虹弯道上漂移','Blaze Falcon drifting under neon lights on Orbital Zero')});
 write(slug+'index.html',`${top}
<body id="top">
<header><nav class="wrap" aria-label="${t('主要导航','Main')}">${brand}
<a class="navitem" href="#racing">${t('玩法','How to play')}</a>
<a class="navitem" href="#cars">${t('车库','Garage')}</a>
<a class="navitem" href="#tracks">${t('赛道','Tracks')}</a>
<a class="navitem" href="./customize/">${t('改车','Customize')}</a>
<a class="navitem" href="#faq">${t('问答','FAQ')}</a>
<a class="lang" href="${t('./en/','../')}" hreflang="${t('en','zh-Hans')}">${t('English','中文')}</a>
<a class="github" href="${repo}">GitHub ${arrow}</a>
</nav></header>
<main>
<section class="hero">
  <img src="${assets}orbit.webp" width="2048" height="1024" fetchpriority="high" alt="${t('赤焰猎隼驶入星门开环捷径','A red miniature racer sliding through the stargate shortcut')}">
  <div class="wrap">
   <div class="intro">
   <div class="eyebrow"><i></i> ${t('开源街机竞速','OPEN SOURCE ARCADE RACER')} <span> / </span> ${author}</div>
   <h1>${t('电光<b>四驱</b>','VOLT <b>4WD</b>')}</h1>
   <p class="hook">${t('下个弯，敢接着漂吗？','How long can you hold a drift?')}</p>
   <p class="pitch">${t('六车，三圈。连漂满 3 秒、全场最长，再减 5 秒。','Six cars. Three laps. Own the longest drift for at least three seconds and take five seconds off your time.')}</p>
   ${actions}
   <p class="device">${t('免费 · 无需登录 · 手机横屏 / 电脑键盘','Free · Touch or keyboard · Chinese game interface')}</p>
   <details id="statsControl" hidden>
    <summary class="statsLabel">${t('匿名统计','Anonymous play counts')} <span data-stats-status>${t('关','Off')}</span></summary>
    <div class="statsBox">
     <p id="statsNotice">${t('自愿开启，统计访问、进入车库、发车、完赛和复玩。浏览器在本地按北京时间去重，只发送日期、入口类别（抖音专链或其他）和计数事件。不上传账号、成绩或设备标识。官网和车库共用开关，可随时关闭。','Opt in to count visits, garage entries, starts, finishes and repeat play. Your browser deduplicates locally each day (UTC+8). Only the date, link category (Douyin link or other) and a counter event are sent. No account, score or device ID. Turn it off here or in the garage at any time.')}</p>
     <button type="button" role="switch" aria-checked="false" aria-describedby="statsNotice" data-stats-switch>${t('参与匿名统计','Share anonymous play counts')}<i></i></button>
    </div>
   </details>
   </div>
   <div class="caption"><strong>01</strong> ${t('赤焰猎隼','BLAZE FALCON')} <i></i> ${t('星环引力','ORBITAL ZERO')}</div>
  </div>
</section>
<div class="strip"><div class="wrap numbers">
 ${[[fleet,'辆赛车','Cars'],[n(tracks.length),'条双向赛道','Reversible tracks'],[shortcuts,'条捷径','Shortcuts'],['03','种比赛模式','Race modes']].map(([num,cn,name])=>'<div><strong>'+num+'</strong><span>'+t(cn,name)+'</span></div>').join('')}
</div></div>
<section class="wrap racing part" id="racing">
 <div class="copy">
  <div class="label">01 <i></i> DRIFT RACE</div>
  <h2>${t('主打一个爽。','Built for the rush.')}</h2>
  <p class="lead">${t('《电光四驱》是一款免费 3D 四驱车漂移游戏。车会帮你跟弯，你来决定什么时候甩尾、走哪条路、在哪一瞬间点燃氮气。','VOLT 4WD is a free 3D racing game with miniature cars. Steering assist follows the bend. You choose when to slide, which route to take and when to fire nitro.')}</p>
  <ol>${rules.map(([a,b])=>'<li><h3>'+a+'</h3><p>'+b+'</p></li>').join('')}</ol>
 </div>
 <div class="guide">
  <img alt="${t('霓虹天港空轨上，极昼流星保持漂移','Solstice sliding beneath an elevated train')}" src="${assets}skyrail.webp" loading="lazy" width="1400" height="784">
  <div class="controls">
   <div role="group" aria-label="${t('操作方式','Controls')}">
    <button type="button" aria-pressed="true" data-input="touch">${t('手机','Touch')}</button>
    <button type="button" aria-pressed="false" data-input="keys">${t('键盘','Keyboard')}</button>
   </div>
   <div id="touch"><h3>${t('默认自动加速','Auto-acceleration on')}</h3><p>${t('左手摇杆转向，右手按住漂移，上滑喷氮气。滑回原位后再上滑，抓完美氮气。也可以在设置里选体感转向，左手氮气，右手漂移。','Use the left stick. Hold 漂移 on the right and flick up to boost. Slide back and flick up again for perfect nitro. Choose 体感 in settings to steer by tilting.')}</p></div>
   <div id="keys"><p><kbd>W</kbd> ${t('加速','Throttle')}　<kbd>A</kbd><kbd>D</kbd> ${t('转向','Steer')}　<kbd>Space</kbd> ${t('漂移','Drift')}<br><kbd>Shift</kbd> ${t('氮气','Nitro')}　<kbd>E</kbd> ${t('道具','Item')}　<kbd>R</kbd> ${t('复位','Reset')}　<kbd>P</kbd> ${t('暂停','Pause')}</p></div>
  </div>
 </div>
</section>
<section class="garage part" id="cars"><div class="wrap">
 <div class="label">02 <i></i> GARAGE</div>
 <h2>${t('你押逐日，还是弦月？','Sun or Moon?')}</h2>
 <p class="lead">${t('先挑一辆。我们替你选好适合它的赛道，进车库后点「开始比赛」。','Pick a car to load its home track. Press the yellow 开始比赛 button in the garage to start.')}</p>
 <div class="twins">${classes.map(([key,no,family,name,track,tip,skill])=>`<a class="ride ${key}" href="${p}#${key}"><div class="machine"><img alt="" src="${assets}${key}.webp" width="1120" height="700" loading="lazy"><span class="index">${no}</span><b>${family} / 03</b></div><h3>${name}<span>${skill}</span></h3><p>${tip}</p><div class="line">${t('前往','Race at ')}${track}${arrow}</div></a>`).join('')}</div>
 <aside id="workshop" class="pit-shop" aria-labelledby="workshop-title">
  <div class="paint-shot"><img loading="lazy" width="1120" height="616" src="${assets}solstice-after.webp" alt="${t('极昼流星改成紫色车身、薄荷绿拉线和金色轮圈后的车库实拍','Solstice in the garage with violet bodywork, mint stripes and gold wheels')}"><span>17 / SOLSTICE</span></div>
  <div>
   <div class="label">DIY <i></i> PAINT SHOP</div>
   <h3 id="workshop-title">${t('<span>小时候想要的那辆车，</span><span>自己来造。</span>','Build the car you dreamed of.')}</h3>
   <p>${t('车库的 5 种涂装没挑中？下载源码，让自己的 AI 编程助手在本地改车身、涂装和专属特效。拿 17 号极昼流星试手，换四个色值，就有了这身紫。','Try the five paint options in the garage. For a custom build, download the source and ask your own AI coding assistant to edit the bodywork, livery or effects locally. Four color values give car 17 this violet finish.')}</p>
   <a class="line" href="./customize/">${t('看改色前后对比和本地改车教程','Compare both liveries and try the tutorial')}${arrow}</a>
   <small>${t('请使用原创或已获相应授权的素材。','Use original assets or material you have permission to use.')}</small>
  </div>
 </aside>
</div></section>
<section class="wrap tracks part" id="tracks">
 <div class="label">03 <i></i> TRACK SELECT</div>
 <h2>${t('走条没跑过的路。','Take the other line.')}</h2>
 <p class="lead">${t('从霓虹天港的零光隧道，到碧潮飞峡的分水巨浪。选一条赛道进入车库，点赛道卡片还能逆向发车。','Cut through a pitch-black tunnel or split a moving wall of water. Pick a circuit below. Open the track card in the garage to drive it in reverse.')}</p>
 <div class="tracklist">${trail}</div>
 <div class="note">${t('长赛道挑战　金乌天阙有 4 处三岔路，极夜星陨有 5 处。每个路口都能选左、中、右，下一圈再换走法。','Long courses　Solar Atelier has four three-way forks. Polar Parallax has five. Try a different line on each lap.')}</div>
</section>
<section class="wrap questions part" id="faq"><div><div class="label">04 <i></i> PIT LANE</div><h2>${t('发车前','Pit notes')}</h2></div>
 <div>${faq.map(([a,b],i)=>'<details'+(i===0?' open':'')+'><summary>'+a+'</summary><p>'+b+'</p></details>').join('')}</div>
</section>
<section class="wrap story" id="story" aria-labelledby="story-title">
 <div><div class="label">05 <i></i> FROM THE CREATOR</div>
 <h2 id="story-title">${t('为什么做这款游戏？','Why build this game?')}</h2>
 <div data-nosnippet>
  <p>${t('小时候看《四驱兄弟》，你是冲锋派，还是音速派？','If you grew up watching Bakusō Kyōdai Let’s &amp; Go!!, were you on Team Magnum or Team Sonic?')}</p>
  <p>${t('我想找回那种趴在跑道边、眼睛追着小车跑的兴奋感。这次，镜头就在尾翼后面。看见前面那道巨浪了吗？从中间冲过去。','I wanted to bring back that feeling of crouching by the track, trying to keep a tiny car in sight. This time the camera sits behind the rear wing. See that wall of water up ahead? Drive straight through it.')}</p>
  <small>${t('《电光四驱》为独立原创游戏，与所提作品及模型厂商无官方关联。游戏未收录原作车型或涂装。','VOLT 4WD is an independent game with original cars and liveries. It is unaffiliated with the series and model manufacturers.')}</small>
 </div>
 <strong>— ${author}</strong></div>
 <img src="${assets}cascade.webp" loading="lazy" width="1200" height="644" alt="${t('赛车冲过碧潮飞峡的分水巨浪捷径','A miniature racer cutting through a wall of water on a shortcut')}">
</section>
<section class="outro"><img src="${assets}tunnel.webp" width="1200" height="644" alt="" loading="lazy"><div class="wrap"><h2>${t('下一弯，别松手。','One more bend.')}</h2>
 <div class="actions">${race()}<a href="${file}" class="film">${t('下载离线版','Download offline')}${arrow}</a></div>
 <p class="device">HTML · WebGL 2 · ${t('代码 MIT · 网页配乐单独授权','MIT code · Separate web music terms')}</p></div></section>
</main>
${footer(t,pre,'#top')}
<script>
 const buttons=document.querySelectorAll('[data-input]');
 function controls(which){
   for(const b of buttons){
     const active=b.dataset.input===which;
     b.setAttribute('aria-pressed',String(active));
     document.getElementById(b.dataset.input).hidden=!active
   }
 }
 for(const b of buttons)b.onclick=()=>controls(b.dataset.input);
 controls(matchMedia('(pointer:coarse)').matches?'touch':'keys');
 ${read('src/stats.js')}
 const playStats=createPlayStats();
 if(playStats.available){
   document.querySelector('[data-stats-switch]').onclick=()=>playStats.choose(!playStats.enabled());
   playStats.show('home');
   // Keep this one public link label on the way to the garage, even if the
   // player waits until then to opt in. Never forward the original query.
   if(new URLSearchParams(location.search).get('from')==='douyin'){
     for(const link of document.querySelectorAll('a[href]')){
       const url=new URL(link.href);
       if(url.origin===location.origin&&['/volt-4wd/play/','/volt-4wd/en/','/volt-4wd/'].includes(url.pathname)
          &&!link.getAttribute('href').startsWith('#')){
         url.search='?from=douyin';link.href=url.href
       }
     }
   }
 }
</script>
</body>
</html>`);
 write(slug+'customize/index.html',workshop({t,lang,pre:t('../','../../'),canonical,base,repo,head,footer,branding,arrow,person,website,source}));
}
const entries=['','customize/'].flatMap(path=>[path,'en/'+path].map(slug=>
 `  <url>
    <loc>${base}${slug}</loc>
    ${alternates(path,'xhtml:link').replaceAll('\n','\n    ')}
  </url>`));
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
  <url><loc>${base}play/</loc></url>
</urlset>`);

// A compact, human-readable reference. The same facts and links are visible
// in regular HTML, including when JavaScript is disabled.
write('llms.txt',`# 电光四驱 · VOLT 4WD

> 王 Sir · Sean 制作的免费开源 3D 四驱车漂移游戏。单人游玩，游戏界面为简体中文，官网与改车教程提供中文和英文。
> A free, open-source, single-player 3D mini car drift racer by 王 Sir · Sean. The game UI is in Simplified Chinese. The site and livery tutorial are bilingual.

## Play and learn

- [中文主页](${base}) — 手机操作、键盘、连漂计分、氮气和 ${tracks.length} 条赛道。
- [English guide](${base}en/) — Touch controls, keyboard, scoring, car abilities and tracks.
- [开始比赛 / Play](${base}play/) — WebGL 2, landscape on phones, keyboard on desktop. No sign-in or online multiplayer.
- [精彩集锦 / Highlights](${base}play/#highlights) — Four in-engine replay shots.
- [离线版 / Offline HTML](${file}) — Save the file and open it in a WebGL 2 desktop browser.
- [本地改车教程](${base}customize/) — 用自己的 AI 编程助手修改 17 号极昼流星，查看改色前后实拍、色值和构建命令。
- [Customize a car](${base}en/customize/) — Edit four colors for Solstice in src/paint.js with a text editor or your own AI coding assistant. Run node build.mjs and node checks.mjs with Node.js 24, then open docs/play/index.html and choose 经典 (Classic). The game has five paint options. Custom liveries require a local source build.

## How the race works

${fleet} 辆车，${tracks.length} 条双向赛道，共 ${shortcuts} 条捷径。漂移竞速、道具赛按用时减去漂移抵时排名，全场最长连漂达到 3 秒再减 5 秒。计时赛按实际用时排名。支持触屏、键盘和兼容设备上的体感转向。

${fleet} cars, ${tracks.length} reversible tracks and ${shortcuts} shortcut routes. Three laps per race. Drift Race and Item Race reward consecutive drifting. The longest chain earns five additional seconds of credit if it reaches three seconds. Time Attack uses unadjusted time. Tilt steering requires a compatible device and permission. The simulation runs at 120 Hz. Display frame rate varies.

## Garage and challenges

- [逐日 / Solstice](${base}play/#sun) — Launch from a jump under nitro at 180 km/h or faster.
- [弦月 / Violet Crescent](${base}play/#moon) — Release a drift at 40 percent charge.
- [金乌天阙 / Solar Atelier](${base}play/#track-8) — Four three-way forks.
- [极夜星陨 / Polar Parallax](${base}play/#track-9) — Five three-way forks.

## Source and rights

- [源码 / Source](${repo}) — Vanilla JavaScript, WebGL 2 and Web Audio.
- [许可 / License](${repo}/blob/trunk/LICENSE) — MIT covers the code and synthesized score. Retain the copyright and license notices.
- [素材来源 / Asset provenance](${repo}/blob/trunk/ASSETS.md) — The web recordings 弯心点火 and 逆风飞驰 have separate music terms. Run node build.mjs --mit for an MIT-only game with the synthesized score.
- [站点地图 / Sitemap](${base}sitemap.xml)`);
