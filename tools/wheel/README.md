# 手机方向盘

电脑显示赛道，手机横握转向。漂移竞速、道具赛和计时赛都只有一位本地车手。手机控制自己的赛车（P1），不占用 AI 的位置。键盘和原有触控仍然可用。

## 本机运行

在仓库根目录用 Node.js 24 构建，无需安装 npm 包。先把 [Controller+ SDK v0.41.6](https://github.com/controller-plus/sdk/tree/08ad2c496161f45fec3d245393fb7943b12c342d) 放在相邻的 `../sdk` 目录（保留 LF）。也可以把下面的路径换成本地 SDK 目录。

```sh
node tools/wheel/build.mjs ../sdk
node tools/wheel/check.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist/wheel
```

用支持 WebGL 2 的电脑浏览器打开 <http://127.0.0.1:8765/>。只需电脑访问这个地址，手机扫游戏里的二维码。不要双击这个版本的 HTML，本地模块需要 HTTP 服务。

脚本核对 SDK 和许可的 SHA-256，调用 `node build.mjs --mit`，只在另存的页面里接入方向盘。输出在 `dist/wheel/`，包括游戏的 MIT 声明、合成配乐和单独授权的 SDK（保留 `sdk/LICENSE.md` 和源码声明）。请勿提交该目录。普通的 `node build.mjs` 和 `--mit` 都不读取 SDK。

## 开跑

1. 在车库或暂停菜单点「手机方向盘」。确认使用下方的网络服务后点「连接手机」。
2. 手机相机扫电脑上的码，选 **Join in your browser**，再点 **Skip** 匿名加入或用昵称点 **Play**。也可在手机网页的 **ENTER CODE** 输入电脑显示的六位码。不要公开二维码或连接码。
3. 两端都显示青色的 **P1 PHONE**。看着电脑，用手机上的 **CAR - / CAR +** 换车、**TRACK** 换赛道、**REVERSE** 切换方向、**MODE** 换模式。点 **START** 发车。
4. 横屏拖动方向盘，也可在手机上选择体感。右踏板 **GAS** 加速，左踏板 **BRAKE** 松油减速（覆盖自动加速，沿用原车的滑行阻力）。右手按 **DRIFT** 加速漂移，左手点或按住 **NITRO** 喷氮气。需要左手同时转向时，右手按 **D-N2O** 一键加速、漂移和喷氮气。道具赛拾取后按 **ITEM** 使用。
5. **SELECT** 复位，**START** 暂停。可继续、重跑、回车库，冲线后可跳过回放再跑一场。断线会清空手机输入并暂停比赛。在原手机页面重连后点 **RESUME**，也可直接用本机操作。

## 联网与退出

- 打开页面或查看说明不会连接配对服务。点「连接手机」才从同一站点加载 `sdk/src/relay-host.mjs`、`sdk/src/surface.mjs` 及其本地依赖。主机指定 `https://controller.plus`，向 `/relay/api/rooms` 发送游戏标识、名称和席位上限 1，再连服务返回的 WebSocket（通常为 `wss://controller.plus/relay/ws`）。不自动选其他中继，不开主机 WebRTC 或本地手柄监听。
- 此服务可见网络地址、房间和连接信息、玩家昵称、布局和操作。游戏只发当前操作界面，不上传成绩、存档或画面。手机打开的是服务方当前提供的网页，版本由服务方管理。按 [SDK 说明](https://github.com/controller-plus/sdk/blob/08ad2c496161f45fec3d245393fb7943b12c342d/docs/shipping.md)，手机网页可按随机标识统计加入、时长和模式等，尊重 GPC 和 DNT。
- 连接时点「取消」会中止建房请求或关闭正在等待确认的连接，可立即重试。手机主动离开后可重新扫码。短暂掉线时服务通常保留席位 5 分钟。电脑点「断开连接」或离开页面会关闭房间。连接失败可取消或重试。要完全停用，打开原版 `docs/play/index.html` 或 `dist/volt-4wd.html` 即可。
