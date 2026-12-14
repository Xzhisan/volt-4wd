// This example is pinned to the release that was used to shoot both images.
export function workshop({t,lang,pre,canonical,base,repo,head,footer,branding,arrow,person,website,source}){
 const path='customize/',url=canonical+path,assets=pre+'assets/';
 const title=t('怎么给四驱车换涂装？电光四驱 VOLT 4WD 本地改车与 AI 改色教程','Customize a car in VOLT 4WD · DIY and AI livery tutorial');
 const desc=t('跟着 17 号极昼流星的实拍对照，学会在电脑上修改《电光四驱》的赛车涂装。附四个配色值、可复制给 AI 编程助手的提示词、源码下载和本地试玩步骤。','Repaint Solstice in the free racing game VOLT 4WD. Compare in-engine shots, edit four colors, copy an optional AI prompt and test the car on your computer.');
 const alt=t('紫色车身、薄荷绿拉线和金色导轮的 17 号极昼流星','Solstice number 17 with violet bodywork, mint stripes and gold rollers');
 const crumb=t('本地改车','Livery workshop'),parent=t('电光四驱','VOLT 4WD');
 const ref=repo+'/blob/v1.0.0/',zip=repo+'/archive/refs/tags/v1.0.0.zip';
 const rows=[
  [t('车身主色','Body'),'f5fff7','842dff'],
  [t('车身辅色','Contrast'),'00787f','180f39'],
  [t('拉线','Pinstripe'),'ff620a','43ffd2'],
  [t('金属件','Metal'),'ff821b','ffad19']
 ];
 const colors=i=>rows.map(row=>'0x'+row[i]).join(',');
 const prompt=t(
  `在我这份 VOLT 4WD 本地源码的 src/paint.js 中，找到 17 号极昼流星（SOLSTICE）。只把这一行车名后的四个颜色值依次换成 ${colors(2)}。保留车型、性能、其他赛车和预设涂装。运行 node build.mjs 和 node checks.mjs，列出改动和检查结果，告诉我怎样在本机查看新车。`,
  `In my local copy of VOLT 4WD, find car 17 (SOLSTICE) in src/paint.js. Replace only the four colors after its names, in order, with ${colors(2)}. Keep the geometry, performance, other cars and paint presets unchanged. Run node build.mjs and node checks.mjs. Show the changes and test results and tell me how to view the car locally.`
 );
 const graph=[
  {'@type':'TechArticle','@id':url+'#article',url,headline:title,description:desc,inLanguage:lang,author:person,
   image:['solstice-before.webp','solstice-after.webp'].map(name=>base+'assets/'+name),mainEntityOfPage:{'@id':url+'#page'},
   about:{'@type':['VideoGame','WebApplication'],'@id':base+'#game',name:'电光四驱',alternateName:'VOLT 4WD',url:base},
   isAccessibleForFree:true,license:repo+'/blob/trunk/LICENSE',citation:ref+'src/paint.js#L26',mentions:{'@id':base+'#source'}},
  {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
   {'@type':'ListItem',position:1,name:parent,item:canonical},{'@type':'ListItem',position:2,name:crumb,item:url}]},
  {'@type':'WebPage','@id':url+'#page',name:title,url,inLanguage:lang,description:desc,isPartOf:{'@id':base+'#website'},
   breadcrumb:{'@id':url+'#breadcrumb'},mainEntity:{'@id':url+'#article'}},website,source
 ];
 const before=t('原色','Original'),after=t('改色','Custom');
 const label=t('拖动查看改色前后','Drag to compare liveries');
 return `${head({t,lang,pre,path,title,desc,graph,image:'solstice-share.jpg',hero:'solstice-after.webp',alt,article:true})}
<body class="workshop" id="top">
<header><nav class="wrap" aria-label="${t('主要导航','Main')}">${branding('../')}
 <a class="navitem" href="../">${t('游戏主页','Home')}</a>
 <a class="navitem" href="${pre}play/#sun">${t('试玩原车','Race the original')}</a>
 <a class="lang" href="${t('../en/customize/','../../customize/')}" hreflang="${t('en','zh-Hans')}">${t('English','中文')}</a>
 <a class="github" href="${repo}">GitHub ${arrow}</a>
</nav></header>
<main class="wrap">
 <div class="crumb"><a href="../">${parent}</a> <span>/</span> ${crumb}</div>
 <article id="article">
  <div class="work-hero">
   <div>
    <div class="label">17 <i></i> SOLSTICE</div>
    <h1>${t('给极昼流星<br>换身<b>新涂装。</b>','Give Solstice<br>a <b>new look.</b>')}</h1>
    <p class="lead">${t('只改四个颜色值，把白橙相间的 17 号换成电光紫，配薄荷绿拉线和金色导轮。你可以自己动手，也可以把下面的提示词交给 AI 编程助手。','Turn car 17 from white and orange to electric violet with mint stripes and gold rollers. Edit four colors yourself or try the prompt below with your own AI coding assistant.')}</p>
    <div class="actions"><a href="#steps" class="primary">${t('开始改车','Get started')}${arrow}</a><a class="film" href="#prompt">${t('看 AI 提示词','AI prompt')}</a></div>
    <p class="device">${person.name}　/　VOLT 4WD v1.0.0</p>
   </div>
   <figure class="compare">
    <div class="frames">
     <img width="1120" height="616" src="${assets}solstice-after.webp" fetchpriority="high" alt="${alt}">
     <img width="1120" height="616" class="original" src="${assets}solstice-before.webp" alt="${t('改色前的 17 号极昼流星，白色车身和橙色导轮','Original Solstice in white with orange rollers')}">
     <input type="range" min="0" max="100" value="43" aria-label="${label}" hidden>
     <i aria-hidden="true"></i>
    </div>
    <figcaption><button type="button" data-split="100" hidden>${before}</button><span>${t('同一机位 · 游戏引擎实拍','Same camera · In-engine renders')}</span><button type="button" data-split="0" hidden>${after}</button></figcaption>
   </figure>
  </div>
  <div class="swatches">${rows.map(([name,old,paint])=>`<div><i style="--old:#${old};--paint:#${paint}"></i><span>${name}</span><code>0x${paint}</code></div>`).join('')}</div>

  <div class="steps" id="steps">
   <section>
    <div class="label">01 <i></i> SOURCE</div>
    <div>
     <h2>${t('把源码放到电脑上','Get the source on your computer')}</h2>
     <p>${t('下载并解压项目源码，用编辑器打开包含 build.mjs 的文件夹。准备好 Node.js 24，无需安装 npm 依赖。单文件离线版适合直接玩，这次要用 ZIP 里的源码。','Download and extract the project ZIP. Open the folder containing build.mjs in your editor. Use Node.js 24. No npm packages are required. The standalone game download is for playing. Use the source ZIP for this tutorial.')}</p>
     <a class="line" href="${zip}">${t('下载 v1.0.0 源码 ZIP','Download v1.0.0 source ZIP')}${arrow}</a>
    </div>
   </section>
   <section>
    <div class="label">02 <i></i> PAINT</div>
    <div>
     <h2>${t('找到 SOLSTICE，换掉四个色值','Find SOLSTICE and swap four colors')}</h2>
     <p>${t('在','Open')} <a href="${ref}src/paint.js#L26">src/paint.js</a> ${t('里搜索 SOLSTICE。车名后依次是主色、辅色、拉线、金属件。只替换下面这段，保留后面的车型和性能参数。','and look for SOLSTICE. The first four values after the names set the body, contrast, pinstripe and metal colors. Replace only this sequence. The remaining values control shape and performance.')}</p>
     <div class="values"><div><span>${before}</span><code>${colors(1)}</code></div><div><span>${after}</span><code>${colors(2)}</code></div></div>
     <aside class="prompt" id="prompt">
      <h3>${t('或者，把这段话交给你的 AI 编程助手','Or use this prompt with your AI coding assistant')}</h3>
      <p id="request">${prompt}</p>
      <div class="copy-row"><button type="button" id="copy" hidden>${t('复制提示词','Copy prompt')}</button><span role="status"></span></div>
     </aside>
    </div>
   </section>
   <section>
    <div class="label">03 <i></i> TEST RUN</div>
    <div>
     <h2>${t('重新构建，开进赛道','Build and take it for a spin')}</h2>
     <p>${t('保存后，在源码文件夹的终端里依次运行以下两条命令。第一条生成游戏，第二条检查赛道、比赛和计分逻辑。','Save your edits and run these commands in a terminal in the source folder. The first builds the game. The second checks track geometry, racing and scoring.')}</p>
     <pre><code>node build.mjs
node checks.mjs</code></pre>
     <p>${t('用支持 WebGL 2 的电脑浏览器打开本地','Use a WebGL 2 desktop browser to open your local')} <code>docs/play/index.html</code>${t('。选 17 号「极昼流星」，点第一种「经典」涂装。确认 3D 车身变紫，点「开始比赛」，看看车尾在弯里是什么样。','. Select car 17 (极昼流星), then choose the first paint option, 经典 (Classic). Look for the violet 3D model. Press 开始比赛 to see it on the track.')}</p>
     <details><summary>${t('为什么选车小图还是白色？','Why is the thumbnail still white?')}</summary><p>${t('车库小图来自预先拍好的 src/previews.json。构建会更新实时 3D 模型，小图需要另拍。想同步图鉴，可以按','The thumbnails come from src/previews.json. Rebuilding updates the live 3D model. To refresh the gallery, use the preview studio described in')} <a href="${ref}CONTRIBUTING.md">${t('贡献指南','Contributing')}</a>${t('里的步骤运行 node build.mjs --studio。','. Run node build.mjs --studio to create the tool.')}</p></details>
     <details><summary>${t('怎么恢复原色？还能改哪里？','How do I undo this or go further?')}</summary><p>${t('把四个色值换回上面的原色，保存后重跑构建即可。想继续改车壳和尾翼，看','Put the four original values back, save and rebuild. For the body and wing see')} <a href="${ref}src/cars.js">cars.js</a>${t('，想改贴花看',', for decals see')} <a href="${ref}src/coachwork.js">coachwork.js</a>${t('，想改行驶特效看',', and for driving effects see')} <a href="${ref}src/scene.js">scene.js</a>${t('。','.')}</p></details>
    </div>
   </section>
  </div>
 </article>
 <aside class="rights">
  <p>${t('《电光四驱》为独立原创游戏。示例使用本项目的原创赛车，改动只在自己的副本里生效。制作或分享新涂装时，请使用原创或已获相应授权的素材。','VOLT 4WD is an independent game. This example uses an original car and affects only your local build. When making or sharing a livery, use original or appropriately licensed assets.')}</p>
  <a class="line" href="${pre}play/#sun">${t('试玩原版极昼流星','Race the original Solstice')}${arrow}</a>
 </aside>
</main>
${footer(t,pre,'../')}
<script>
 const box=document.querySelector('.compare'),slider=box.querySelector('input');
 const draw=()=>{
   box.style.setProperty('--split',slider.value+'%');
   box.classList.toggle('single',slider.value==='0'||slider.value==='100');
   slider.setAttribute('aria-valuetext','${before} '+slider.value+'%, ${after} '+(100-slider.value)+'%')
 };
 slider.oninput=draw;
 for(const button of box.querySelectorAll('[data-split]')){
   button.hidden=false;
   button.onclick=()=>{slider.value=button.dataset.split;draw()}
 }
 box.classList.add('interactive');
 box.querySelector('figcaption span').textContent='${t('拖动对比 · 游戏实拍','Drag to compare · In-engine')}';
 slider.hidden=false;
 draw();
 const copy=document.getElementById('copy');
 copy.hidden=false;
 copy.onclick=async()=>{
   const passage=document.getElementById('request'),message=copy.nextElementSibling;
   try{
    await navigator.clipboard.writeText(passage.textContent);
    message.textContent='${t('已复制','Copied')}'
   }catch{
    const selection=window.getSelection(),range=document.createRange();
    range.selectNodeContents(passage);
    selection.removeAllRanges();
    selection.addRange(range);
    message.textContent='${t('文字已选中，请手动复制','Text selected. Copy it manually.')}'
   }
 }
</script>
</body>
</html>`
}
