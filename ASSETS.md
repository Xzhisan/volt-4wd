# 美术、配乐与许可 / Asset provenance

[MIT](LICENSE) 覆盖游戏代码、自制图形、程序合成的音乐与音效、文稿和游戏截图。**官方网页内嵌的《弯心点火》《逆风飞驰》两段录音单独授权，排除在 MIT 许可范围外。** 发布者为王 Sir · Sean。我们使用编程助手参与代码、美术生成逻辑和文档制作。分发适用 MIT 的副本或实质部分时，请保留版权和许可声明。

## 图形

| 内容 | 来源与处理 |
| --- | --- |
| 40 辆赛车，5 种涂装选项 | [paint.js](src/paint.js) 定义配色、外形参数和性能。车身、轮组、尾翼、导轮和底盘由 [cars.js](src/cars.js) 生成。多个车款共用底盘和机械零件。 |
| 号码、贴花、反光材料 | [coachwork.js](src/coachwork.js) 的 Canvas 路径和 [gl.js](src/gl.js) 的着色器。车辆分组使用项目自定车名与图形。 |
| 赛道和捷径 | [routes.js](src/routes.js) 的路径坐标、[world.js](src/world.js) 的场地及 [shows.js](src/shows.js) 等模块的演出。 |
| 标识与图标 | [layout.html](src/layout.html) 中的 SVG、[tools/site.mjs](tools/site.mjs) 生成的站点图标。排版调用设备已有字体，没有打包字体文件。 |
| 81 张车库和赛道卡片 | 由游戏 WebGL 渲染器生成。[镜头参数](tools/shots.json) 和 [拍摄工具](tools/studio.js) 随源码分发。不同 GPU、浏览器和系统字体可能产生不同像素。 |
| [主页截图与封面](docs/assets) | 使用[这些镜头](tools/press-shots.json)在游戏内取景，部分采用特写机位、隐藏界面。分享图以星环引力的画面叠加网页标题和署名。 |
| [本地改车教程](https://xzhisan.github.io/volt-4wd/customize/) | 以 v1.0.0 的极昼流星为底车，仅替换教程中的四个色值。两张对比图均由 `tools/studio.js` 渲染，取景参数为 `car: 16, angle: 0.92, alt: 0.437, zoom: 1.055`，输出 1120 × 616。教程分享图使用同一辆改色车另取角度。 |

## 声音

**网页原声**　王 Sir · Sean 使用 Suno 生成器乐素材，并为本游戏剪辑、调平和处理循环衔接。两段录音仅内嵌于 `docs/play/index.html`，可随本游戏播放。单独使用、改编或另行分发这些录音，请先取得相应许可。游戏内不连接 Suno。原始 WAV、账号和创作记录均不随包提供。

**完全使用 MIT 素材的版本**　运行 `node build.mjs --mit`，分发 `dist/volt-4wd.html`。这个文件只含程序合成的两首配乐，不含上述两段录音。[tools/score.mjs](tools/score.mjs) 包含音符、节奏、振荡器、噪声、包络和延迟。`audio/daybreak.m4a`（极昼追光）和 `audio/current.m4a`（入夜电流）由该程序生成，另用 FFmpeg 编码为 AAC。FFmpeg 可执行文件不随项目分发。引擎、胎噪和界面提示由 [audio.js](src/audio.js) 在本机合成。

## 范围

本项目独立制作。仓库没有提供外部品牌授权、他人作品的改编许可或第三方商标使用权。向仓库提交新素材时，说明来源、许可范围、署名和生成步骤。若相关权利无法核对，请使用自己的原创替代物。权利人可通过 [Issues](https://github.com/Xzhisan/volt-4wd/issues) 提供公开可查的作品链接和仓库路径，请勿上传证件、合同或个人联系方式。

## English

The [MIT license](LICENSE) covers the code, project-created visual assets, synthesized music and effects, documentation and screenshots. The project was built with coding-assistant support. Procedural meshes, Canvas graphics and shaders produce the cars and environments. The gallery and press images are engine renders. The [workshop](https://xzhisan.github.io/volt-4wd/en/customize/) shows the same v1.0.0 Solstice model from the same camera with four color values changed.

**Music exception.** The recordings 弯心点火 and 逆风飞驰 embedded in `docs/play/index.html` are excluded from MIT. 王 Sir · Sean created the instrumental tracks with Suno and edited them into game loops. They are provided for playback within this game. Separate use, adaptation or redistribution of the recordings requires permission. For an MIT-only file, run `node build.mjs --mit` and distribute `dist/volt-4wd.html`. This uses the two synth tracks in `audio/`, generated with the included note data and oscillators. FFmpeg and system fonts are not bundled.

Keep the copyright and license notice with copies or substantial portions. No license to third-party brands or designs is granted. Document the origin and rights for assets you add.
