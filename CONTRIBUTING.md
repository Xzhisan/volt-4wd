# 一起做下一圈 / Contributing

如果某一段玩起来特别顺，告诉我们在哪条路、哪个方向、哪辆车。如果卡顿、撞上看不见的东西或断漂了，也请写清从哪一个路口开始。用 [Issues](https://github.com/Xzhisan/volt-4wd/issues) 报告即可。录屏前请遮住通知、账号和个人信息。

## 先跑起来

使用 Node.js 24，仓库不依赖 npm 包。

```sh
node build.mjs
node checks.mjs
node tools/check.mjs
```

第一条重新组装 `docs/play/index.html`。第二条检查赛道几何、漂移抵时、氮气、比赛和存档回放。第三条依次执行所有回归脚本，并检查发布文件和网页。完整的正逆向线路测试需要多跑一会儿。想先看几个样本可运行 `node checks-laps.mjs --sample`。

- 车库或车壳改动请跑 `node checks-models.mjs`。它分别构建展示、追尾和对手模型，并检查底盘和取景边界。
- 动态与 HUD 改动请跑 `node checks-motion.mjs`、`node checks-hud.mjs` 和 `node checks-replay.mjs`。
- 场地和渲染改动请跑 `node checks-grounds.mjs`、`node checks-trackside.mjs`、`node checks-visibility.mjs` 和 `node checks-packed.mjs`。
- 修改主页和项目资料请编辑 `tools/site.mjs`，改车教程在 `tools/customize.mjs`。执行 `node tools/site.mjs` 重新生成中英文页面、站点地图与 `docs/llms.txt`，再用 `node tools/check.mjs --release` 检查。样式在 `docs/site.css` 和 `docs/customize.css`。站点从 `trunk` 的 `docs/` 提供，分叉后请更新页面和分享链接中的站点地址及仓库名。

## 可选的手机方向盘

想在电脑上看赛道、用手机转向，可单独[构建手机方向盘版](tools/wheel/README.md)。它使用本地的 Controller+ SDK，配对需要联网。常规构建和离线版不需要 SDK。

## 重拍图鉴与生成配乐

1. 执行 `node build.mjs --studio`，在支持 WebGL 2 和 WebP 导出的桌面浏览器中打开本机 `studio.html`。
2. 点击 **Render car and track cards**，等待 81 张图片渲染并点击 **Save previews.json**。检查新图，将下载的文件放到 `src/previews.json`。
3. 执行 `node build.mjs`，检视车库和捷径图鉴。拍摄工具只进入 `studio.html`，正常比赛不会载入它。
4. `node build.mjs --mit` 独立生成 `dist/volt-4wd.html`，使用程序合成配乐。重制这两首合成曲时，用含 AAC 编码器的 FFmpeg 运行 `node tools/score.mjs`。它会覆盖两份 `audio/*.m4a`。改动曲长时同步更新 `tools/soundtrack.mjs` 中 `synth` 的循环帧数和赛道偏移。
5. 常规构建从已提交的 `docs/play/index.html` 复用内嵌的两段网页原声。只读取音频数据，并逐首核对 SHA-256，其他内容从源码重新生成。缺失或不匹配时构建中止，以免静默换曲。维护者可以运行 `node build.mjs --ost-dir <目录>`，从本机的 `ignition.m4a` 和 `tailwind.m4a` 重新生成该页。原始音频不单独上传。发布改版请使用 MIT 版或另行确认[音乐权限](ASSETS.md)。

## 提交前

- 保持物理步长和屏幕帧率解耦。做性能对比时请写明设备、浏览器、画质、赛道和帧率采样时段。
- 上手门槛要低。增加一个按钮前，先试试现有手势。捷径入口保持顺滑，漂移反馈要让人看得见下一个弯。
- 改车或关卡时，请附游戏内截图或可复现的操作。素材来源和授权见 [ASSETS.md](ASSETS.md)。不要提交账号、签名、密钥、私有配置或无权对外分发的素材。
- 欢迎小范围 PR。提交通常包含源码、受影响的预览图及重新构建的 HTML。贡献请采用与本仓库一致的 [MIT 许可](LICENSE)。

## English

Run `node build.mjs`, then `node tools/check.mjs` for the complete regression suite. Open `docs/play/index.html` to test on desktop and touch. Use `node build.mjs --studio` to generate the optional local gallery tool, and `node tools/site.mjs` after editing the home pages or workshop in `tools/site.mjs` and `tools/customize.mjs`. This also rebuilds the sitemap and project reference. Run `node tools/check.mjs --release` to check the generated files. The optional music renderer `node tools/score.mjs` requires FFmpeg with AAC encoding.

Please include the circuit, direction, car, input method and steps to reproduce. Include device and browser details for frame-rate reports. Keep contributions focused, document the rights to any new assets and include rebuilt output when it changes. Contributions use the project MIT license.
