# VOLT 4WD · 电光四驱

[**Play now**](https://xzhisan.github.io/volt-4wd/play/) · [Four-shot demo](https://xzhisan.github.io/volt-4wd/play/#highlights) · [Download one HTML file](https://github.com/Xzhisan/volt-4wd/releases/latest/download/volt-4wd.html) · [English guide](https://xzhisan.github.io/volt-4wd/en/) · [Customize a car](https://xzhisan.github.io/volt-4wd/en/customize/) · [中文](README.md)

[![Blaze Falcon drifting on Orbital Zero](docs/assets/share.jpg)](https://xzhisan.github.io/volt-4wd/play/)

VOLT 4WD is a free, open-source 3D arcade racing game by 王 Sir · Sean. Race miniature cars on elevated roads, follow two strips of light through a pitch-black tunnel, and hold a drift over a jump. **40 cars, 9 reversible tracks, 32 shortcuts.** Single-player with local AI and lap ghosts. No account required.

## Get moving

The game interface is in Simplified Chinese. Pick [Solstice at Neon Skyport](https://xzhisan.github.io/volt-4wd/play/#sun) or [Violet Crescent at Sakura Rush](https://xzhisan.github.io/volt-4wd/play/#moon) and press the yellow **开始比赛** button.

- **Keyboard** — Hold `W` or `↑` for throttle. Steer with `A` and `D` or the arrow keys. Hold `Space` to drift. Use `Shift` or `N` for nitro and `E` for an item. Press `P` to pause or `R` to recover.
- **Touch** — Use landscape. Auto-acceleration is on by default. Steer on the left, hold 漂移 on the right and slide up to boost. Slide back and up again to hit the gold zone. Tilt steering (体感) needs permission and a compatible device. Use the HTTPS version for sensors.
- **Perfect nitro** — Any fuel level works. Release a long press to stop or use taps to toggle. Tap again inside the gold stripe for an extra 28 km/h and half consumption for up to 1.2 seconds.

## Winning a race

In 漂移竞速 (Drift Race) and 道具赛 (Item Race), six cars run three laps. Your score is elapsed time minus drift credit. Start a drift in a bend at 90 km/h or faster. Each active second earns 0.10 seconds, rising to 0.15 after two seconds and 0.20 after six. The longest chain gets **another five seconds** if it reaches three seconds. Straights and jumps can link a chain but add no credit. In 计时赛 (Time Attack), chase a ghost on raw time.

Solstice can triple-spin off a ramp under nitro at 180 km/h. Violet Crescent rewards releasing a drift at 40% charge. Try a different fork every lap on [Solar Atelier](https://xzhisan.github.io/volt-4wd/play/#track-8) or [Polar Parallax](https://xzhisan.github.io/volt-4wd/play/#track-9). Watch your four highlights after the finish, or skip with `Space`.

![Cutting through a wall of water](docs/assets/cascade.webp)

## Give Solstice a new look

Choose one of five paint options in the garage, or edit your local source with a text editor or your own AI coding assistant. The [livery workshop](https://xzhisan.github.io/volt-4wd/en/customize/) shows how four colors change car 17, with a draggable comparison, a copyable prompt and a way to test the result. Use original or appropriately licensed assets.

## Run and build

**Web soundtrack.** Preview 弯心点火 on course 1 or 逆风飞驰 on course 3 in garage settings. The game code is MIT licensed. The two recordings in the official web version have [separate terms](ASSETS.md). For an MIT-only build with synthesized music, run `node build.mjs --mit` and use `dist/volt-4wd.html`.

The v1.0.0 release download includes the synthesized score. Open the downloaded HTML file or `docs/play/index.html` in a WebGL 2 desktop browser. No runtime CDN, npm install or server is required. Saves are local to the browser and may differ between the website and local files.

**Anonymous play counts are off by default.** Opt in or out on the official homepage or in the garage settings (匿名统计). Your browser deduplicates locally. Only the day (UTC+8), link category (Douyin link or other) and a fixed event for visits, garage entries, starts, finishes or repeat play are sent. No account, results, full URLs or device identifiers are included. Offline files, localhost and forks on other hosts never send counts. A stats outage does not interrupt racing.

```sh
git clone https://github.com/Xzhisan/volt-4wd.git
cd volt-4wd
node build.mjs
node checks.mjs
```

Tested with Node.js 24. The physics run at a fixed 120 Hz. Actual frame rate depends on the device and browser.

We build for the rush. Drifting should feel good on the first corner. Choosing the perfect exit should take a few more laps. Keep the next turn readable, and keep mobile performance in mind.

[Contributing](CONTRIBUTING.md) · [Assets](ASSETS.md) · [Press kit](PRESS.md) · [MIT license](LICENSE)

© 2026 王 Sir · Sean
