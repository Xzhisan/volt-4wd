// Generate both static pages from the same route definitions as the game.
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
mkdirSync('docs/en',{recursive:true});
for(const en of [false,true]){
 const t=(a,b)=>en?b:a,pre=en?'../':'./',p=pre+'play/',assets=pre+'assets/';
 const slug=en?'en/':'',lang=t('zh-Hans','en'),canonical=base+slug;
 const title=t('电光四驱 VOLT 4WD · 免费 3D 四驱车漂移游戏','VOLT 4WD · Free 3D mini racer drift game for browsers');
 const desc=t('电光四驱是王 Sir · Sean 制作的免费开源 3D 四驱车游戏。40 辆赛车，9 条双向赛道，32 条捷径。连漂抵时、完美氮气、空中三旋。手机横屏或电脑键盘直接开玩，也能下载单文件离线版。','A free, open-source arcade racer by 王 Sir · Sean. Chain drifts across 9 reversible tracks with 40 miniature cars and 32 shortcuts. Play in a browser or download one offline HTML file. Chinese game interface.');
 const faq=[
 [t('怎么赢下漂移竞速？','How do I win a drift race?'),t('六辆车跑三圈，按实际用时减去漂移抵时排名。弯中有效漂移每秒抵 0.1 秒，连到 2 秒后每秒抵 0.15 秒，6 秒后每秒抵 0.2 秒。全场最长的连续漂移满 3 秒，再抵 5 秒。道具赛沿用这套规则，计时赛只看实际用时。','Six cars race for three laps. Each second of active drift saves 0.10 seconds, rising to 0.15 after two seconds and 0.20 after six. The longest chain earns another five seconds if it lasts at least three. Item Race uses the same scoring. Time Attack counts raw time.')],
 [t('能用手机玩吗？','Can I play on my phone?'),t('可以。用支持 WebGL 2 的浏览器打开并横屏，默认自动加速。设置里可选摇杆、双键或体感。体感需要设备支持和浏览器许可，建议通过 HTTPS 试玩。机型、浏览器和省电设置都会影响帧率。','Yes. Use a WebGL 2 browser in landscape. Touch starts with auto-acceleration. Choose stick, dual buttons or tilt in settings. Tilt needs device support and permission. Use the HTTPS version for sensors. Frame rate varies by device and power settings.')],
 [t('三种比赛怎么选？能和朋友联机吗？','Which mode should I pick? Is there online multiplayer?'),t('漂移竞速适合第一局，道具赛可以用涡轮、脉冲和护盾，计时赛可以追自己的最快圈幽灵车。当前是单人游戏，对手由本机 AI 控制。把链接发给朋友，大家可以各自挑战同一条赛道。','Start with 漂移竞速 for a drift race. 道具赛 adds turbo, pulse and shield pickups. 计时赛 lets you chase a ghost of your best lap. This is a single-player game against local AI. Send a friend the same track link and compare times.')],
 [t('怎样保存到电脑离线玩？','How do I play offline?'),t('下载 volt-4wd.html，保存后用支持 WebGL 2 的桌面浏览器打开。模型、音乐和赛道都在这一个文件里。游戏无需登录，设置和成绩留在当前浏览器。切换网址、换浏览器或清除站点数据后，记录可能不再可见。','Save volt-4wd.html and open it in a WebGL 2 desktop browser. The cars, tracks and music are in the file. No account is required. Settings and results are stored in this browser and may be unavailable after switching locations, changing browsers or clearing site data.')],
 [t('能改车、改赛道或用在自己的项目里吗？','Can I modify the game and share a fork?'),t('本仓库按 MIT 许可开放。可以修改、分发和商用，分发副本或实质部分时须保留版权与许可声明。自行添加的音乐、车模和贴图需要另行确认权利。','Yes. The project uses the MIT license. Keep the copyright and license notice in copies or substantial portions. Make sure you have the rights to any new cars, textures or music you add.')]
 ];
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'VideoGame','@id':base+'#game',name:'电光四驱',alternateName:'VOLT 4WD',url:canonical,description:desc,
   author:{'@type':'Person',name:author},inLanguage:'zh-Hans',image:base+'assets/share.jpg',genre:['Arcade racing','Drifting'],
   gamePlatform:'Web browser',operatingSystem:'Any',softwareRequirements:'WebGL 2',applicationCategory:'GameApplication',playMode:'https://schema.org/SinglePlayer',
   isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},license:repo+'/blob/trunk/LICENSE',downloadUrl:file,
   potentialAction:{'@type':'PlayAction',target:base+'play/'}},
  {'@type':'FAQPage','@id':canonical+'#faq',inLanguage:lang,mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 ]};
 const brand='<a class="brand" aria-label="VOLT 4WD" href="#top"><svg viewBox="0 0 402 58" aria-hidden="true">'+logo+'</svg></a>';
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
 write(slug+'index.html',`<!doctype html>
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
<link rel="alternate" hreflang="zh-Hans" href="${base}">
<link rel="alternate" hreflang="en" href="${base}en/">
<link rel="alternate" hreflang="x-default" href="${base}">
<link rel="icon" href="${assets}mark.svg" type="image/svg+xml">
<meta property="og:site_name" content="VOLT 4WD">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${t('zh_CN','en_US')}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${base}assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t('赤焰猎隼在星环引力的霓虹弯道上漂移','Blaze Falcon drifting under neon lights on Orbital Zero')}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${base}assets/share.jpg">
<link rel="preload" href="${assets}orbit.webp" as="image" fetchpriority="high">
<link rel="stylesheet" href="${pre}site.css">
<script type="application/ld+json">${q(schema)}</script>
</head>
<body id="top">
<header><nav class="wrap" aria-label="${t('主要导航','Main')}">${brand}
<a class="navitem" href="#racing">${t('玩法','How to play')}</a>
<a class="navitem" href="#cars">${t('车库','Garage')}</a>
<a class="navitem" href="#tracks">${t('赛道','Tracks')}</a>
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
   </div>
   <div class="caption"><strong>01</strong> ${t('赤焰猎隼','BLAZE FALCON')} <i></i> ${t('星环引力','ORBITAL ZERO')}</div>
  </div>
</section>
<div class="strip"><div class="wrap numbers">
 ${[['40','辆赛车','Cars'],[n(tracks.length),'条双向赛道','Reversible tracks'],[shortcuts,'条捷径','Shortcuts'],['03','种比赛模式','Race modes']].map(([num,cn,name])=>'<div><strong>'+num+'</strong><span>'+t(cn,name)+'</span></div>').join('')}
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
<section class="outro"><img src="${assets}tunnel.webp" width="1200" height="644" alt="" loading="lazy"><div class="wrap"><h2>${t('下一弯，别松手。','One more bend.')}</h2>
 <div class="actions">${race()}<a href="${file}" class="film">${t('下载离线版','Download offline')}${arrow}</a></div>
 <p class="device">HTML · WebGL 2 · MIT</p></div></section>
</main>
<footer class="wrap">${brand}<span>© 2026 ${author}</span><a href="${repo}">${t('源代码','Source')}</a><a href="${repo}/blob/trunk/ASSETS.md">${t('素材说明','Assets')}</a><a href="${repo}/blob/trunk/LICENSE">MIT</a></footer>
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
 controls(matchMedia('(pointer:coarse)').matches?'touch':'keys')
</script>
</body>
</html>`);
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['','en/','play/'].map(s=>'  <url><loc>'+base+s+'</loc></url>').join('\n')+'\n</urlset>');
