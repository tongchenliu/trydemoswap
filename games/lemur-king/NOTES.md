# 狐猴大王: notes for a Douyin / WeChat mini game version

Not built yet. These are the facts and the work list for later. Read on 28 December 2026.

## How the code is split
- `src/platform.web.js` is the only file that touches the browser (canvas, touch and keys, storage, sound, vibration, language, share, show/hide, clock, next frame). `src/main.js` uses `location` and `window` once, for a test hook that only exists on `file:`.
- Everything else draws on one canvas, makes its sounds in code and loads no files. No DOM, no iframe, no `eval`, no `new Function`, no `Proxy`.
- `src/save.js` holds all rules and numbers without drawing; `tools/run-balance.sh` plays them through; `tools/test.py` tests the built page.
- The small games are copies made by `tools/port.py` (Leap, Catch) and `tools/port_fling.py` (Tail Fling). The originals are only read.
- `./build.sh` makes the one `index.html` (about 410 KB).

## What the official Douyin pages say
- No BOM and no DOM, only `tt.*`, only JavaScript; globals live on `GameGlobal`. The first `tt.createCanvas()` is the visible canvas, later calls give offscreen ones.
- Needed files: `game.js` (start), `game.json` (`deviceOrientation: "portrait"`), `project.config.json`.
- Size: 20 MB without subpackages; with them 20 MB in all, 4 MB for the main package. We are at about 0.4 MB, so no subpackages are needed.
- Touch: `tt.onTouchStart / Move / End / Cancel`. Storage: `tt.setStorageSync / getStorageSync`. Vibration: `tt.vibrateShort / vibrateLong`. Share: `tt.shareAppMessage`, `tt.onShareAppMessage`. Back and forth: `tt.onShow / onHide`. Screen: `tt.getSystemInfoSync`. `requestAnimationFrame` is global.
- Pages: developer.open-douyin.com, mini-game, "字节小游戏", "新手教程" and the JavaScript API overview.

## Not confirmed on an official page
- Storage limit 10 MB, and `eval` / `new Function` / `Proxy` being blocked: only seen in a third-party guide. We use none of them; a save is about 1 KB.
- Whether `tt.getAudioContext()` offers oscillators, filters and `createDynamicsCompressor`. The overview lists buffer sources and decoding only. **Check this first.**
- Safe area at the top and the platform's own menu button at the top right.

## What an adapter `platform.tt.js` has to do
1. `canvas`, `size()` with `windowWidth`, `windowHeight`, `pixelRatio` (use at most 2) and `safe.top` below the platform's menu button. Our gear and pause buttons sit at the top right too, so they must move down or left.
2. `onInput`: turn `touches` / `changedTouches` with `identifier` into our `down / move / up({ id, x, y })`. No keys, no hover.
3. `audio()`: return the audio context. If it has no oscillators, render the sounds once into buffers (all sounds go through `tone` and `hiss` in `src/kit.js`; Tail Fling has its own `note` and `noise`).
4. `load / save` with `tt.getStorageSync / setStorageSync`, `vibrate`, `lang` (fixed to `zh`), `share`, `onShow / onHide`, `now`, `frame`, `offscreen`.
5. Fonts: the canvas uses the phone's own fonts; check the thick numbers on a cheap Android phone.
6. Check that `getContext("2d", { alpha: false })` and `globalCompositeOperation` "copy", "source-atop" and "destination-out" work (room light, window, broken pieces in Tail Fling).
7. Before release: a Douyin developer account, a game category and their review. Nothing in the game links out, shows ads or takes money.

WeChat works the same way with `wx.*`; its current limits have not been read yet.
