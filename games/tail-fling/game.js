import { World, Box, Circle, Polygon, RopeJoint } from "planck";
const cv = document.getElementById("c"), TAU = Math.PI * 2;
let g = cv.getContext("2d", { alpha: false });
let W = 960, H = 600, S = 1, ppm = 50, groundY = 460;
const zh = /^zh/i.test(navigator.language || "");
const T = zh ? { name: "狐猴甩尾巴", how: "往后拉，松手甩出去", turn: "手机横过来，画面更大", sub: "把墙和房子砸塌，果子全弄到地上", start: "开始玩", again: "再来一次", skip: "先跳过这关", next: "下一关", more: "剩下的接着砸", map: "选关", win: ["吃饱啦！", "真不错！", "太爽了！"], lose: "还差一点点", level: "第 {n} 关", all: "全部通关！", tap: "飞的时候点一下，",
  wreck: "拆了", chain: "连碎", down: "全塌了！", need: "拆掉 {p}% 就过关", stars: ["过关", "拆掉六成", "还剩狐猴"], praise: [[6, "哗啦！"], [12, "太猛了！"], [20, "拆房大王！"], [32, "停不下来！"]],
  kinds: { R: ["环尾狐猴", "滑翔过去一记飞扑"], S: ["冕狐猴", "往下一踩，弹起来还能接着踩"], A: ["指猴", "长手指一把拽倒三样东西"], I: ["大狐猴", "大吼一声，一路震碎"] } }
  : { name: "Tail Fling", how: "Pull back, let go, fly", turn: "Turn your phone sideways for a bigger view", sub: "Smash the walls and get every fruit to the ground", start: "Play", again: "Try again", skip: "Skip this level", next: "Next level", more: "Keep smashing", map: "Levels", win: ["Yum!", "Nice one!", "So good!"], lose: "So close", level: "Level {n}", all: "All levels done!", tap: "tap while flying to ",
  wreck: "Wrecked", chain: "Chain", down: "All down!", need: "Wreck {p}% to win", stars: ["Cleared", "60% wrecked", "Lemurs left"], praise: [[6, "Crash!"], [12, "Massive!"], [20, "Wrecking crew!"], [32, "Unstoppable!"]],
  kinds: { R: ["Ring-tailed lemur", "glide in for a body slam"], S: ["Sifaka", "stomp down, bounce up and stomp again"], A: ["Aye-aye", "yank three things over with long fingers"], I: ["Indri", "call out and shatter everything around"] } };
const FONT = '"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';

/* ---------- screen: metres, y up, ground at 0 ---------- */
const WIDE = 18.2, ANCHOR = { x: 2.9, y: 3.7 }, PULL = 2.5, SPEED = 5.5;
let cam = { x: 0, y: 0, z: 1 }, V = { x: 0, w: WIDE }, edge = 13;
let size = function () {
  const w = innerWidth || 960, h = innerHeight || 600, d = Math.min(devicePixelRatio || 1, 2);
  S = Math.max(700 / w, 520 / h); W = w * S; H = h * S; const cw = Math.round(w * d), ch = Math.round(h * d); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  V = H > W ? { x: .25, w: Math.max(12.4, edge + .6) - .25 } : { x: 0, w: WIDE }; /* upright phones: as close as the level allows */
  ppm = Math.min(W / V.w, H / 10.6); groundY = H > W ? H * .64 : H - Math.max(58, ppm * 1.25);
};
addEventListener("resize", size); size();
const sx = (x) => (x - V.x - cam.x) * ppm * cam.z + (W - V.w * ppm * cam.z) / 2, sy = (y) => groundY - (y - cam.y) * ppm * cam.z;
const wx = (X) => (X - (W - V.w * ppm * cam.z) / 2) / (ppm * cam.z) + cam.x + V.x, wy = (Y) => (groundY - Y) / (ppm * cam.z) + cam.y;

/* ---------- sound: every hit is built from a low thump, a crack and falling bits ---------- */
let ac = null, out = null, mute = false, nb = null, quiet = false, voices = 0, voiceAt = 0;
function wake() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 5; out.attack.value = .002; out.release.value = .14; const m = ac.createGain(), k = ac.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) c[i] = Math.tanh((i / 256 - 1) * 1.6) * .92; k.curve = c; m.gain.value = .62; out.connect(m); m.connect(k); k.connect(ac.destination); /* loud things get rounder, never harsh */ } if (ac.state === "suspended") ac.resume(); } catch (e) { } }
function room(n) { if (mute || !ac || quiet) return false; const now = ac.currentTime; if (now - voiceAt > .06) { voiceAt = now; voices = 0; } return (voices += n) <= 14; }
function note(f, t, type, v, to, wait) { if (!room(1)) return; const o = ac.createOscillator(), k = ac.createGain(), n = ac.currentTime + (wait || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t); k.gain.setValueAtTime(.0001, n); k.gain.exponentialRampToValueAtTime(v || .12, n + .006); k.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(k); k.connect(out); o.start(n); o.stop(n + t + .02); }
function noise(v, f, t, type, wait, q) { if (!room(1)) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), k = ac.createGain(), n = ac.currentTime + (wait || 0); s.buffer = nb; b.type = type || "lowpass"; b.frequency.value = f; if (q) b.Q.value = q; k.gain.setValueAtTime(v, n); k.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(b); b.connect(k); k.connect(out); s.start(n, Math.random() * .4); s.stop(n + t + .02); }
function thump(p) { p = Math.min(1, p); note(150 + 40 * (1 - p), .16 + .16 * p, "sine", .3 + .5 * p, 38); noise(.16 + .3 * p, 420 + 500 * p, .1 + .1 * p); }
const CRASH = {
  wood(p) { for (let i = 0; i < 3; i++) noise(.3 * p, 1500 + Math.random() * 1500, .035, "bandpass", i * (.018 + Math.random() * .02), 2.2); note(420 + Math.random() * 160, .07, "square", .07 * p, 150); },
  brick(p) { noise(.26 * p, 900 + Math.random() * 500, .08, "bandpass", 0, .9); noise(.12 * p, 3000, .05, "highpass", .02); },
  pot(p) { for (let i = 0; i < 3; i++) note(1700 + Math.random() * 2400, .09 + Math.random() * .08, "sine", .06 * p, 0, i * .022); noise(.26 * p, 3400, .12, "highpass"); },
  stone(p) { noise(.45 * p, 520, .22, "lowpass"); noise(.24 * p, 1500, .06, "bandpass", .015, 1.6); note(95, .3, "triangle", .3 * p, 48); },
  thatch(p) { noise(.22 * p, 2300, .2, "bandpass", 0, .7); noise(.1 * p, 5200, .14, "highpass", .04); },
};
function rumble(p) { noise(.3 * p, 170, .9 + .5 * p); noise(.13 * p, 700, .7, "lowpass", .08); }
/* ---- music: quiet loops from our own pieces, next to the page; silent while the page is hidden ---- */
var bgm=(function(){var LEN={piano:102.807347,ballad:91.440363,swing:33.965442,fifties:39.170068,sixties:38.695238},cur=null,bufs={},busy={},last=null;
  function load(ac,n){if(bufs[n]||busy[n])return;busy[n]=1;fetch("music/"+n+".mp3").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(a){return new Promise(function(ok,no){var p=ac.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)})}).then(function(b){bufs[n]=b},function(){setTimeout(function(){busy[n]=0},15000)})}
  document.addEventListener("visibilitychange",function(){if(last)try{document.hidden?last.suspend():last.resume()}catch(e){}});
  return function(ac,n,v){if(!ac||location.protocol==="file:")return;last=ac;if(ac.state!=="running")return;
    if(!cur||cur.n!==n){if(v>0)load(ac,n);if(bufs[n]){if(cur){cur.g.gain.setTargetAtTime(0,ac.currentTime,.4);cur.s.stop(ac.currentTime+2.5)}var g=ac.createGain(),s=ac.createBufferSource();g.gain.value=0;s.buffer=bufs[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+LEN[n];s.connect(g);g.connect(ac.destination);s.start(0,.1);cur={n:n,g:g,s:s,v:0}}}
    if(cur&&cur.n===n&&cur.v!==v){cur.v=v;cur.g.gain.cancelScheduledValues(ac.currentTime);cur.g.gain.setTargetAtTime(v,ac.currentTime,v?.7:.08)}}})();
function buzz(ms) { try { if (!mute && !quiet && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

/* ---------- what things are made of ----------
   hp: how hard a lemur has to hit; keep: how much speed it takes out of the lemur that goes through */
const MAT = {
  brick: { density: .62, friction: .7, hp: 2.6, slow: .055, pts: 50, dust: "#e0a27c" },
  wood: { density: .5, friction: .6, hp: 4.2, slow: .1, pts: 100, dust: "#ead2a0" },
  thatch: { density: .22, friction: .8, hp: 2, slow: .06, pts: 200, dust: "#f0dfa6" },
  pot: { density: .4, friction: .5, hp: 1.2, slow: .04, pts: 150, dust: "#e6a884" },
  stone: { density: 1.25, friction: .7, hp: 12.5, slow: .42, pts: 300, dust: "#cfd4da" },
};
/* punch: how hard this lemur hits */
const KIND = { R: { r: .42, d: 1.5, b: .15, punch: 1.12 }, S: { r: .42, d: 1.4, b: .5, punch: 1.06 }, A: { r: .4, d: 1.5, b: .1, punch: 1.03 }, I: { r: .56, d: 2.4, b: .06, punch: 1.6 } };

/* ---------- levels ---------- */
/* a brick wall with staggered courses; gives back its top */
function wall(L, x, y, cols, rows, bw, bh) { bw = bw || .66; bh = bh || .38; const w = cols * bw, l = x - w / 2; for (let r = 0; r < rows; r++) { const Y = y + r * bh + bh / 2; if (r % 2 === 0 || cols === 1) for (let c = 0; c < cols; c++) L.box(l + (c + .5) * bw, Y, bw - .015, bh, "brick"); else { L.box(l + bw / 4, Y, bw / 2 - .015, bh, "brick"); for (let c = 0; c < cols - 1; c++) L.box(l + (c + 1) * bw, Y, bw - .015, bh, "brick"); L.box(l + w - bw / 4, Y, bw / 2 - .015, bh, "brick"); } } return y + rows * bh; }
/* two posts and a beam */
function frame(L, x, y, w, h, m) { const k = m || "wood"; L.box(x - w / 2 + .16, y + h / 2, .3, h, k); L.box(x + w / 2 - .16, y + h / 2, .3, h, k); L.box(x, y + h + .14, w + .3, .28, k); return y + h + .28; }
/* a hut: frame, thatched roof */
function hut(L, x, y, w, h) { const t = frame(L, x, y, w, h); L.roof(x, t, w + .7, .85); return t + .85; }
/* a fruit on a pot */
const treat = (L, x, y) => { L.pot(x, y); L.fruit(x, y + .8); };
const LEVELS = [
  { team: "RRR", make(L) { wall(L, 10.2, 0, 3, 10); hut(L, 13.3, 0, 2.5, 2.1); treat(L, 13.3, 0); L.pot(16.1, wall(L, 16.1, 0, 2, 11)); } },
  { team: "RRR", make(L) { let y = frame(L, 10.6, 0, 2.6, 1.9); treat(L, 10.6, 0); wall(L, 10.6, y, 3, 3); hut(L, 10.6, y + 1.14, 2, 1.3); y = wall(L, 14.6, 0, 2, 11); L.fruit(14.6, y); } },
  { team: "RRRR", make(L) { for (let i = 0; i < 4; i++) { const x = 9 + i * 1.95, y = wall(L, x, 0, 1, 8 + i * 2, .82, .42); if (i % 2) L.fruit(x, y); else L.pot(x, y); } } },
  { team: "SSS", make(L) { for (let i = 0; i < 3; i++) { const x = 9.2 + i * 2.9; let y = frame(L, x, 0, 2, 1.7); treat(L, x, 0); y = wall(L, x, y, 3, 1 + i); L.roof(x, y, 2.6, .8); } } },
  { team: "IIR", make(L) { L.box(9.3, 1, .5, 2, "stone"); L.box(12.1, 1, .5, 2, "stone"); L.box(10.7, 2.2, 3.7, .4, "stone"); wall(L, 10.7, 0, 2, 5); let y = wall(L, 9.6, 2.4, 1, 6, .9); wall(L, 11.8, 2.4, 1, 6, .9); treat(L, 10.7, 2.4); L.box(10.7, y + .14, 3.4, .28, "wood"); y = wall(L, 10.7, y + .28, 3, 2); L.fruit(10.7, y); y = wall(L, 15.3, 0, 3, 7); L.box(15.3, y + .16, 2.6, .32, "stone"); y = wall(L, 15.3, y + .32, 2, 4); L.fruit(15.3, y); } },
  { team: "AAA", make(L) { let y = frame(L, 9.8, 0, 2.2, 2.2); L.pot(9.8, 0); y = wall(L, 9.8, y, 3, 5); L.fruit(9.8, y); y = frame(L, 13.8, 0, 2.6, 2.4); treat(L, 13.8, 0); y = frame(L, 13.8, y, 2.1, 1.7); treat(L, 13.8, 2.68); y = wall(L, 13.8, y, 3, 2); L.roof(13.8, y, 2.6, .8); } },
  { team: "RSAR", make(L) { L.rock(12, 7.6, 6.2, .35); L.hang(9.8, 7.4, 2.2); L.hang(12, 7.4, 1.4); L.hang(14.2, 7.4, 2.2); let y = wall(L, 9.8, 0, 2, 9); L.pot(9.8, y); y = wall(L, 14.2, 0, 2, 9); L.pot(14.2, y); y = frame(L, 12, 0, 2, 2.4); y = hut(L, 12, y, 1.8, 1.3); L.pot(12, 0); } },
  { team: "RSIR", make(L) { L.rock(12.6, .6, 7, 1.2); let y = frame(L, 10.6, 1.2, 2.1, 1.8); treat(L, 10.6, 1.2); y = wall(L, 10.6, y, 3, 3); L.roof(10.6, y, 2.6, .8); y = frame(L, 14.6, 1.2, 2.1, 1.8); treat(L, 14.6, 1.2); y = wall(L, 14.6, y, 3, 3); L.roof(14.6, y, 2.6, .8); y = wall(L, 12.6, 1.2, 1, 11, .82); L.fruit(12.6, y); } },
  { team: "ASRI", make(L) { let y = frame(L, 11, 0, 3, 1.9); treat(L, 11, 0); y = wall(L, 11, y, 4, 4, .74); y = frame(L, 11, y, 2.4, 1.6); treat(L, 11, y - 1.88); y = wall(L, 11, y, 3, 2); L.roof(11, y, 2.7, .85); y = wall(L, 15, 0, 2, 12); L.fruit(15, y); } },
  { team: "SAIRR", make(L) { let y = wall(L, 8.9, 0, 2, 7); L.pot(8.9, y); y = wall(L, 16, 0, 2, 8); L.fruit(16, y); y = frame(L, 12.4, 0, 4, 2); treat(L, 11.6, 0); L.pot(12.4, 0); treat(L, 13.2, 0); const f = y; y = wall(L, 12.4, f, 4, 4, .8); y = frame(L, 12.4, y, 2.2, 1.5); treat(L, 12.4, y - 1.78); L.roof(12.4, y, 2.9, .9); } },
  { smash: .8, team: "RIRI", make(L) { wall(L, 12.6, 0, 6, 12, .74, .42); } },
  { smash: .8, team: "SRISA", make(L) { for (const [x, h, n] of [[8.8, 1.5, 1], [11.4, 1.7, 2], [14, 1.6, 3], [16.5, 1.7, 1]]) { let y = frame(L, x, 0, 1.8, h); L.pot(x, 0); y = wall(L, x, y, 3, n, .6); L.roof(x, y, 2.3, .8); } } },
  { smash: .8, team: "IRSAI", make(L) { L.box(10.7, 1.1, .55, 2.2, "stone"); L.box(14.1, 1.1, .55, 2.2, "stone"); L.box(12.4, 2.37, 4.4, .34, "stone"); wall(L, 12.4, 0, 3, 5); let y = wall(L, 12.4, 2.54, 5, 5, .78); y = frame(L, 12.4, y, 2.9, 1.4); L.pot(11.9, y - 1.68); L.pot(12.9, y - 1.68); y = wall(L, 12.4, y, 3, 2, .8); L.roof(12.4, y, 3, .9); wall(L, 8.8, 0, 1, 9, .76); wall(L, 16.2, 0, 1, 9, .76); } },
];

/* ---------- the world ---------- */
const PIECES = 46, WORLD = 1, LEMUR = 2, PIECE = 4;
let world, items = [], pieces = [], fruits = [], vines = [], parts = [], flyer = null, team = [], level = 0, mode = "title", t = 0, calm = 0, bits = [], dust = [], flashes = [], pops = [], queue = [], babies = [], shake = 0, won = 0, stars = 0, used = 0, pull = null, loose = null, broken = [], waves = [], fingers = [], eaten = 0;
let score = 0, shown = 0, combo = 0, comboAt = -9, praise = null, wreck = 0, gold = 0, downed = false, recent = [], freeze = 0, freezeAt = -9, slowFor = 0, slowTo = 1, slowAt = -9, punch = 0, focus = null, popAt = 0, popN = 0, extra = false, seed = 1, cleared = false;
/* anything that changes the physics uses this, so the same shot always ends the same way */
function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
let save = {}; try { save = JSON.parse(localStorage.getItem("fling") || "{}") || {}; } catch (e) { }
const reached = () => { let n = 0; while (n < LEVELS.length && (save[n] || save["s" + n])) n++; return Math.min(n, LEVELS.length - 1); };
function add(kind, body, more) { const p = body.getPosition(), o = { kind, body, hp: 1, max: 1, px: p.x, py: p.y, pa: body.getAngle(), ...more }; body.setUserData(o); items.push(o); return o; }
function solid(m, x, y, shape, more) { const q = MAT[m], b = world.createBody({ type: "dynamic", position: { x, y } }); b.createFixture({ shape, density: q.density, friction: q.friction, restitution: .06, filterCategoryBits: WORLD, filterMaskBits: WORLD | LEMUR | PIECE }); const o = add("solid", b, { m, hp: q.hp, max: q.hp, x0: x, y0: y, ...more }); parts.push(o); return o; }
const boxPoly = (w, h) => [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w / 2, y: h / 2 }, { x: -w / 2, y: h / 2 }];
const builder = {
  box(x, y, w, h, m) { solid(m, x, y, new Box(w / 2, h / 2), { w, h, poly: boxPoly(w, h) }); },
  roof(x, y, w, h) { const p = [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w * .2, y: h / 2 }, { x: -w * .2, y: h / 2 }]; solid("thatch", x, y + h / 2, new Polygon(p), { w, h, poly: p }); },
  pot(x, y) { solid("pot", x, y + .4, new Box(.32, .4), { w: .68, h: .8, poly: [{ x: -.2, y: -.4 }, { x: .2, y: -.4 }, { x: .34, y: 0 }, { x: .22, y: .4 }, { x: -.22, y: .4 }, { x: -.34, y: 0 }] }); },
  rock(x, y, w, h) { const b = world.createBody({ position: { x, y } }); b.createFixture({ shape: new Box(w / 2, h / 2), friction: .8, restitution: .1 }); add("rock", b, { w, h, seed: x + y }); },
  fruit(x, y) { const b = world.createBody({ type: "dynamic", position: { x, y: y + .36 }, angularDamping: 1.2 }); b.createFixture({ shape: new Circle(.35), density: .5, friction: .8, restitution: .15, filterCategoryBits: WORLD, filterMaskBits: WORLD | LEMUR }); const o = add("fruit", b, { r: .35, x0: x, y0: y + .36 }); fruits.push(o); return o; },
  hang(x, y, len) { const top = world.createBody({ position: { x, y } }), o = builder.fruit(x, y - len - .36), j = world.createJoint(new RopeJoint({ maxLength: len, localAnchorA: { x: 0, y: 0 }, localAnchorB: { x: 0, y: .3 } }, top, o.body)); const v = { x, y, len, o, j, cut: 0 }; o.vine = v; vines.push(v); },
};
function load(i) {
  level = i; items = []; pieces = []; fruits = []; vines = []; parts = []; bits = []; dust = []; flashes = []; pops = []; queue = []; broken = []; waves = []; fingers = []; recent = []; flyer = null; pull = null; loose = null; rubble = []; won = 0; calm = 0; used = 0; eaten = 0; score = shown = combo = wreck = gold = punch = freeze = slowFor = 0; praise = null; downed = extra = cleared = false; comboAt = freezeAt = slowAt = -9; focus = null; seed = 977 + i * 131; cam = { x: 0, y: 0, z: 1 };
  world = new World({ gravity: { x: 0, y: -10 } });
  const ground = world.createBody({ position: { x: 9, y: -1 } }); ground.createFixture({ shape: new Box(60, 1), friction: .8, restitution: .1 }); ground.setUserData({ kind: "ground" });
  LEVELS[i].make(builder); edge = 0; items.forEach((o) => { edge = Math.max(edge, o.body.getPosition().x + (o.w || .8) / 2); if (o.body.isDynamic()) o.body.setAwake(false); }); size();
  team = LEVELS[i].team.split(""); babies = [0, 1].map((k) => ({ x: 5.7 + k * .8, vx: 0, hop: k, full: 0, dir: 1 }));
  world.on("pre-solve", touch); world.on("begin-contact", bump); climb();
}
function climb() { flyer = null; pull = null; const k = team.shift(); if (k) loose = { k, x: ANCHOR.x, y: ANCHOR.y - 1, wait: .3 }; }
const gone = (o) => !o || o.gone;

/* ---------- hitting things ---------- */
/* A lemur goes straight through whatever it can break, and only loses part of its speed. */
function touch(c) {
  const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(), f = a.kind === "lemur" ? a : b.kind === "lemur" ? b : null; if (!f) return; const o = f === a ? b : a;
  if (o.gone) { c.setEnabled(false); return; }
  if (o.kind === "fruit") { c.setEnabled(false); take(o); return; }
  if (!f.free && o.kind !== "ground") { c.setEnabled(false); return; }
  const m = c.getWorldManifold(null); if (!m) return; const s = f === a ? 1 : -1, v = f.v, w = o.body && o.body.isDynamic() ? o.body.getLinearVelocity() : { x: 0, y: 0 }, into = Math.max(0, ((v.x - w.x) * m.normal.x + (v.y - w.y) * m.normal.y) * s), p = m.points[0] || f.body.getPosition();
  if (!f.hit && into > .4) { f.hit = t; f.glide = 0; }
  if (!o.m) { if (into > 3 && t - (f.knock || -9) > .1) { f.knock = t; blow(p, into * .7, 0); if (f.stomps > 0) f.stompAt = { x: p.x, y: p.y }; } return; }
  let power = into * KIND[f.k].punch; if (f.slam) power *= 1.7;
  if (power >= o.hp && into > 1.2) { c.setEnabled(false); f.slow *= 1 - MAT[o.m].slow * Math.min(1, .45 + o.hp / power); crush(o, p, f.v, power); if (f.stomps > 0 && !f.stompAt) f.stompAt = { x: p.x, y: p.y }; if (f.slam) f.slamAt = { x: p.x, y: p.y }; }
  else if (into > 1 && t - (o.hitAt || -9) > .12) { o.hitAt = t; o.hp -= power * .55; blow(p, power, 1); chips(o, p, 5); if (f.stomps > 0) f.stompAt = { x: p.x, y: p.y }; if (f.slam) f.slamAt = { x: p.x, y: p.y }; if (o.hp <= 0) crush(o, p, f.v, power); }
}
/* Things that fall on each other or on the ground break by the speed they land with. */
function bump(c) {
  const A = c.getFixtureA().getBody(), B = c.getFixtureB().getBody(), a = A.getUserData(), b = B.getUserData();
  if (a.kind === "lemur" || b.kind === "lemur") return; for (const [o, other] of [[a, b], [b, a]]) if (o.kind === "fruit" && other.kind === "ground") { take(o); return; }
  if (!a.m && !b.m) return; if (a.piece && b.piece) return; const m = c.getWorldManifold(null); if (!m) return; const v = A.getLinearVelocity(), w = B.getLinearVelocity(), into = Math.abs((v.x - w.x) * m.normal.x + (v.y - w.y) * m.normal.y); if (into < 1.5) return; const p = m.points[0] || (a.m ? A : B).getPosition();
  for (const [o, other, body] of [[a, b, B], [b, a, A]]) { if (!o.m || o.piece || o.gone) continue; const heavy = body.isDynamic() ? Math.min(1.7, .3 + body.getMass() * 1.5) : 1.15, hurt = (into - 2.1) * heavy * .8; o.hp -= hurt; if (o.hp <= 0) crush(o, p, { x: (v.x + w.x) / 2, y: (v.y + w.y) / 2 }, hurt + 2); else if (hurt > 1) chips(o, p, 2); }
  if (into > 2 && !quiet) { const h = Math.min(1, into / 9); if (Math.random() < .5) noise(.1 * h, 500 + Math.random() * 900, .06, "bandpass", 0, 1); if (into > 3.4 && p.y < .3) smoke(p.x, .1, 1, .5 * h + .2, "#e8c49c"); }
}
function crush(o, p, v, power) { if (o.gone) return; o.gone = 1; broken.push({ o, p: { x: p.x, y: p.y }, v: { x: v.x, y: v.y }, power }); }
function take(o) { if (o.gone) return; o.gone = 1; broken.push({ o }); }

/* cut a convex outline with a line */
function cut(poly, p, a) { const nx = -Math.sin(a), ny = Math.cos(a), L = [], R = []; for (let i = 0; i < poly.length; i++) { const q = poly[i], r = poly[(i + 1) % poly.length], d = (q.x - p.x) * nx + (q.y - p.y) * ny, e = (r.x - p.x) * nx + (r.y - p.y) * ny; if (d >= 0) L.push(q); if (d <= 0) R.push(q); if (d * e < 0) { const k = d / (d - e), z = { x: q.x + (r.x - q.x) * k, y: q.y + (r.y - q.y) * k }; L.push(z); R.push(z); } } return [L, R]; }
function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; }
function shatter(o, p) {
  const long = o.w > o.h * 1.6 ? 0 : o.h > o.w * 1.6 ? 1 : 2, at = o.body.getLocalPoint(p); let list = [o.poly];
  const slice = (q, a) => { const next = []; for (const s of list) { const [x, y] = cut(s, q, a); if (x.length > 2 && area(x) > .006) next.push(x); if (y.length > 2 && area(y) > .006) next.push(y); } list = next; }, j = () => (rnd() - .5) * .9;
  if (o.m === "wood" || (o.m === "brick" && long !== 2)) { const len = long === 1 ? o.h : o.w, n = o.m === "brick" ? 1 : len > 1.25 ? 2 : 1, hit = Math.max(-.32, Math.min(.32, (long === 1 ? at.y : at.x) / len)); for (let i = 0; i < n; i++) { const k = (i ? (hit > 0 ? hit - .36 : hit + .36) : hit * .8 + (rnd() - .5) * .12) * len; slice(long === 1 ? { x: 0, y: k } : { x: k, y: 0 }, (long === 1 ? 0 : Math.PI / 2) + j() * .8); } }
  else if (o.m === "stone") { const L = Math.max(o.w, o.h), n = L > 2.6 ? 3 : 2; for (let i = 0; i < n; i++) { const k = ((i + 1) / (n + 1) - .5) * L + (rnd() - .5) * .2; slice(o.w > o.h ? { x: k, y: 0 } : { x: 0, y: k }, (o.w > o.h ? Math.PI / 2 : 0) + j() * 1.2); } }
  else if (o.m === "thatch") { slice({ x: o.w * -.14, y: 0 }, Math.PI / 2 + j()); slice({ x: o.w * .18, y: 0 }, Math.PI / 2 + j()); }
  else { slice({ x: 0, y: (rnd() - .5) * .2 }, .6 + j()); slice({ x: 0, y: 0 }, 2 + j()); }
  return list;
}
function burst(e) {
  const { o, p, v, power } = e, b = o.body, bp = b.getPosition(), ang = b.getAngle(), bv = b.getLinearVelocity(), bw = b.getAngularVelocity(), q = MAT[o.m], force = Math.min(1, power / 13), full = pieces.length > PIECES - 6;
  if (!(o.m === "brick" && (o.w < .4 || (full && rnd() < .6)))) for (const poly of shatter(o, p)) {
    let cx = 0, cy = 0; for (const z of poly) { cx += z.x / poly.length; cy += z.y / poly.length; } const mid = b.getWorldPoint({ x: cx, y: cy }), pts = poly.map((z) => ({ x: z.x - cx, y: z.y - cy })); let shape; try { shape = new Polygon(pts.slice(0, 8)); } catch (x) { continue; }
    const dx = mid.x - p.x, dy = mid.y - p.y, d = Math.max(.25, Math.hypot(dx, dy)), kick = (1.1 + rnd() * 1.6) * (.5 + force), body = world.createBody({ type: "dynamic", position: mid, angle: ang, linearVelocity: { x: bv.x * .5 + v.x * (.28 + rnd() * .22) + dx / d * kick, y: bv.y * .5 + v.y * .18 + dy / d * kick + rnd() * 2.4 * (.4 + force) }, angularVelocity: bw + (rnd() - .5) * 16 * (.4 + force), angularDamping: .6 });
    body.createFixture({ shape, density: q.density * .7, friction: .7, restitution: .18, filterCategoryBits: PIECE, filterMaskBits: WORLD }); const z = { kind: "piece", piece: 1, m: o.m, body, poly: pts, cx, cy, w: o.w, h: o.h, born: t, fade: 0, px: mid.x, py: mid.y, pa: ang, from: o }; body.setUserData(z); pieces.push(z);
  }
  while (pieces.length > PIECES) { const z = pieces.shift(); world.destroyBody(z.body); if (!quiet) smoke(z.px, z.py, 1, .2, q.dust); }
  world.destroyBody(b); items.splice(items.indexOf(o), 1); o.at = { x: bp.x, y: bp.y };
  combo++; comboAt = t; recent.push({ t, x: bp.x, y: bp.y }); const mult = 1 + Math.min(4, Math.floor(combo / 6)); gain(bp.x, bp.y, q.pts * mult, o.m);
  if (quiet) return;
  const size = Math.max(o.w, o.h); splinters(o, p, v, force); smoke(bp.x, bp.y, o.m === "brick" ? 1 : 2, .3 + size * .16, q.dust);
  CRASH[o.m](.45 + force * .55); if (power > 5) { thump(force); if (o.m !== "brick" || power > 9) buzz(Math.round(10 + force * 25)); }
  for (const n of T.praise) if (combo === n[0]) { praise = { s: n[1], t, big: n[0] }; note(520 + n[0] * 12, .3, "triangle", .14, 1040 + n[0] * 20); }
}
function gain(x, y, n, m) { score += n; if (!quiet) queue.push({ x, y, n, m }); }
/* the moment of impact */
function blow(p, power, kind) {
  if (quiet) return; const f = Math.min(1, power / 13); shake = Math.max(shake, 2 + f * 11); punch = Math.max(punch, .03 + f * .09); focus = { x: p.x, y: p.y }; flashes.push({ x: p.x, y: p.y, l: 0, s: .4 + f * .75, a: Math.random() * 6 }); if (flashes.length > 5) flashes.shift(); thump(.25 + f * .75); buzz(Math.round(12 + f * 40));
  if (kind && f > .3 && performance.now() - freezeAt > 900) { freeze = .045 + f * .045; freezeAt = performance.now(); }
}
function pushOut(x, y, r, dmg, imp, up, skip) { for (const o of items.slice()) { if (o === flyer || o === skip || o.gone || !o.body.isDynamic()) continue; const q = o.body.getPosition(), dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy); if (d > r) continue; shove(o, x, y, dx, dy, d, 1 - d / r * .75, dmg, imp, up); } }
/* What stands next to the hole is dragged along, so a wall comes down and doesn't just get a hole. */
function ram(f) { const p = f.body.getPosition(), sp = Math.hypot(f.v.x, f.v.y); if (sp < 3.5) return; const r = f.k === "I" ? 2 : 1.65, pw = sp * KIND[f.k].punch; for (const o of items.slice()) { if (o === f || o.gone || !o.body.isDynamic() || t - (o.rammed || -9) < .15) continue; const q = o.body.getPosition(), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) - (o.m === "wood" || o.m === "stone" ? .5 : 0); if (d > r || dx < -.7) continue; o.rammed = t; const k = Math.min(1, 1.15 - Math.max(0, d) / r), b = o.body, v = b.getLinearVelocity(), h = Math.min(.62, .34 / Math.sqrt(b.getMass() + .12)) * k; if (o.vine) snap(o); b.setAwake(true); b.setLinearVelocity({ x: v.x + f.v.x * h, y: v.y + f.v.y * h * .6 + (dy > 0 ? 1.6 : .2) * k }); b.setAngularVelocity(b.getAngularVelocity() + (rnd() - .5) * 7 * k); if (o.m) { o.hp -= pw * .11 * k; if (o.hp <= 0) crush(o, { x: p.x + dx * .5, y: p.y + dy * .5 }, { x: f.v.x * .5, y: f.v.y * .5 + 1 }, pw * .5); } } }
function shove(o, x, y, dx, dy, d, k, dmg, imp, up) { const n = Math.max(d, .3), b = o.body, s = k * imp; b.setAwake(true); b.applyLinearImpulse({ x: dx / n * s * b.getMass(), y: (dy / n * s + up * k) * b.getMass() }, b.getPosition()); b.applyAngularImpulse((rnd() - .5) * s * b.getInertia()); if (o.vine) snap(o); if (o.m) { o.hp -= dmg * k; if (o.hp <= 0) crush(o, { x: x + dx * .6, y: y + dy * .6 }, { x: dx / n * s, y: dy / n * s + up * k }, dmg * k + 2); } }

/* ---------- flying ---------- */
function fling(px, py) {
  const k = loose.k, q = KIND[k], x = ANCHOR.x + px, y = ANCHOR.y + py, b = world.createBody({ type: "dynamic", bullet: true, position: { x, y }, angularDamping: 1.6, linearVelocity: { x: -px * SPEED, y: -py * SPEED } });
  b.createFixture({ shape: new Circle(q.r), density: q.d, friction: .5, restitution: q.b, filterCategoryBits: LEMUR, filterMaskBits: WORLD }); b.setGravityScale(0);
  flyer = add("lemur", b, { k, r: q.r, free: false, born: t, hops: k === "S" ? 3 : 1, stomps: 0, used: 0, hit: 0, trail: [], rot: 0, slow: 1, v: { x: -px * SPEED, y: -py * SPEED }, squash: 0 }); loose = null; pull = null; used++; calm = 0; combo = 0; praise = null;
  noise(.3, 1300, .3, "bandpass", 0, .8); note(230, .22, "triangle", .2, 700); buzz(18);
}
function ability() {
  const f = flyer; if (!f || f.gone || !f.free || f.hops <= 0) return false; const b = f.body, p = b.getPosition(), v = b.getLinearVelocity(); if (f.k !== "S" && f.hit && t - f.hit > .6) return false; f.hops--; f.used = t;
  if (f.k === "R") { f.glide = 1.5; f.slam = 1; b.setLinearVelocity({ x: Math.max(10.5, v.x * 1.15), y: Math.max(v.y, .6) }); noise(.24, 900, .5, "bandpass", 0, .7); note(420, .35, "sine", .12, 840); }
  else if (f.k === "S") { f.stomps = 1; b.setLinearVelocity({ x: Math.max(v.x * .5, 3), y: -13 }); b.setAngularVelocity(0); f.hit = 0; note(900, .16, "triangle", .2, 420); noise(.2, 1500, .14, "bandpass", 0, .8); puff(p.x, p.y + .4, "#fff4d8", 9, 2.4); }
  else if (f.k === "I") { waves.push({ x: p.x, y: p.y, r: 0, max: 4.6, seen: new Set([f]) }); howl(); if (!quiet) { shake = 9; punch = .1; focus = { x: p.x, y: p.y }; } buzz([60, 30, 90]); }
  else {
    const near = items.filter((o) => o !== f && !o.gone && o.body.isDynamic()).map((o) => { const q = o.body.getPosition(); return { o, dx: q.x - p.x, d: Math.hypot(q.x - p.x, q.y - p.y) - (o.kind === "fruit" ? 1.2 : o.m === "wood" || o.m === "stone" ? 1.7 : 0) }; }).filter((e) => e.dx > -1 && e.d < 4.8).sort((x, y) => x.d - y.d), pick = [];
    for (const e of near) { const q = e.o.body.getPosition(); if (pick.length < 3 && pick.every((z) => { const w = z.body.getPosition(); return Math.hypot(w.x - q.x, w.y - q.y) > .75; })) pick.push(e.o); }
    if (!pick.length) { f.hops++; f.used = 0; return false; }
    for (const o of pick) { const q = o.body.getPosition(), dx = p.x - q.x, dy = p.y - q.y, d = Math.max(.4, Math.hypot(dx, dy)), m = o.body.getMass(); if (o.vine) snap(o); fingers.push({ a: f, o, l: .5, x: q.x, y: q.y }); o.body.setAwake(true); o.body.setLinearVelocity({ x: dx / d * 9.5, y: dy / d * 7 + 2.6 }); o.body.setAngularVelocity((rnd() - .5) * 14); o.pulled = t; if (o.m) { o.hp = Math.min(o.hp, o.max * .45); } }
    f.slam = .5; b.setLinearVelocity({ x: Math.max(3, v.x * .55), y: Math.max(v.y, 1.8) }); note(760, .1, "square", .07, 300); for (let i = 0; i < 3; i++) noise(.2, 2600, .03, "bandpass", i * .05, 3); if (!quiet) { punch = .06; focus = { x: p.x + 1.5, y: p.y }; shake = 5; }
  }
  return true;
}
function howl() { note(300, .5, "sawtooth", .12, 640); note(303, .9, "triangle", .22, 410, .3); note(150, .9, "sine", .24, 210, .1); noise(.16, 260, .8); }
function snap(o) { const v = o.vine; if (!v || v.cut) return; v.cut = t; try { world.destroyJoint(v.j); } catch (e) { } o.vine = null; }

/* ---------- small bits that are only drawn ---------- */
function puff(x, y, col, n, sp) { if (quiet) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 1.2, l: 1, c: col, r: .05 + Math.random() * .09, w: 0, a: 0, va: 0 }); } }
const CHIP = { brick: ["#c4633f", "#a84e30", "#dd8a63"], wood: ["#e6bd74", "#b98a4e", "#8f6433"], pot: ["#cf7a4a", "#a9532f", "#f0c69a"], stone: ["#aab2bb", "#7d8691", "#d3d8dd"], thatch: ["#e8cf82", "#c9a955", "#f5e6ab"] };
function chips(o, p, n) { if (quiet) return; for (let i = 0; i < n; i++) bits.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 5, vy: Math.random() * 4, l: .7, c: CHIP[o.m][i % 3], r: .04 + Math.random() * .06, w: 1, a: Math.random() * 6, va: 12 }); }
function splinters(o, p, v, f) { const n = Math.round(({ brick: 5, wood: 8, pot: 11, stone: 12, thatch: 16 })[o.m] * (.7 + f * .7)), q = o.body.getPosition(); for (let i = 0; i < n; i++) { const thin = o.m === "wood" || o.m === "thatch", a = Math.random() * TAU, s = 1.5 + Math.random() * (3 + f * 6); bits.push({ x: q.x + (Math.random() - .5) * o.w * .8, y: q.y + (Math.random() - .5) * o.h * .8, vx: Math.cos(a) * s + v.x * .35, vy: Math.sin(a) * s * .8 + 1.8 + v.y * .15, l: .9 + Math.random() * .5, c: CHIP[o.m][i % 3], r: (thin ? .1 : .055) + Math.random() * .09, w: thin ? 2 : 1, a: Math.random() * 6, va: (Math.random() - .5) * 26 }); } if (bits.length > 230) bits.splice(0, bits.length - 230); }
function smoke(x, y, n, r, col) { if (quiet) return; for (let i = 0; i < n; i++) dust.push({ x: x + (Math.random() - .5) * r, y: y + (Math.random() - .5) * r * .6, vx: (Math.random() - .5) * 1.6, vy: .3 + Math.random() * .7, r: r * (.6 + Math.random() * .5), l: 1, c: col, k: .9 + Math.random() * .7 }); if (dust.length > 34) dust.splice(0, dust.length - 34); }

/* ---------- one step ---------- */
function step(dt) {
  t += dt;
  if (loose) { if (loose.wait > 0) loose.wait -= dt; const tx = pull ? ANCHOR.x + pull.x : ANCHOR.x + Math.sin(t * 1.6) * .16, ty = pull ? ANCHOR.y + pull.y : ANCHOR.y - 1 + Math.cos(t * 3.2) * .03, k = pull ? 26 : 9; loose.x += (tx - loose.x) * (1 - Math.exp(-k * dt)); loose.y += (ty - loose.y) * (1 - Math.exp(-k * dt)); }
  for (const o of items) { if (!o.body.isAwake()) continue; const p = o.body.getPosition(); o.px = p.x; o.py = p.y; o.pa = o.body.getAngle(); } for (const o of pieces) { if (!o.body.isAwake()) continue; const p = o.body.getPosition(); o.px = p.x; o.py = p.y; o.pa = o.body.getAngle(); }
  const f = flyer;
  if (f && !f.gone) {
    const p = f.body.getPosition(), v = f.body.getLinearVelocity();
    if (!f.free) { const dx = p.x - ANCHOR.x, dy = p.y - ANCHOR.y; if (dx * v.x + dy * v.y >= 0) { f.free = true; f.body.setGravityScale(1); } }
    else if (f.glide > 0) { f.glide -= dt; if (v.y < -.7) f.body.setLinearVelocity({ x: Math.max(v.x, 10), y: -.7 }); }
    if (!f.hit && !quiet && f.free && t - (f.dot || 0) > .055) { f.dot = t; f.trail.push({ x: p.x, y: p.y }); }
    f.rot = f.hit && !f.stomps ? null : f.glide > 0 ? 0 : Math.atan2(v.y, Math.max(2, v.x)) * .6;
    const w = f.body.getLinearVelocity(); f.v = { x: w.x, y: w.y }; f.slow = 1; f.stompAt = f.slamAt = null; f.squash *= Math.exp(-9 * dt);
  }
  world.step(dt, 6, 3);
  if (f && !f.gone && f.slow < 1) { f.body.setLinearVelocity({ x: f.v.x * f.slow, y: f.v.y * f.slow }); f.squash = .35; ram(f); blowOnce(f); }
  if (f && !f.gone && f.slamAt) { const p = f.slamAt, k = f.slam; f.slam = 0; pushOut(p.x + .7, p.y, 2.1 * (.6 + .4 * k), 6.5 * k, 6.5 * k, 2.4, f); blow(p, 13 * k, 1); smoke(p.x, p.y, 3, .6, "#fff1d6"); }
  if (f && !f.gone && f.stompAt && f.stomps > 0) { const p = f.stompAt; f.stomps--; pushOut(p.x + .2, p.y - .5, 2.2, 6.4, 5, 1.2, f); f.body.setLinearVelocity({ x: Math.max(3.2, f.v.x * .75), y: 7.2 }); f.squash = .5; blow(p, 10, 1); smoke(p.x, p.y, 3, .5, "#fff1d6"); note(180, .2, "sine", .4, 60); }
  for (const w of waves) { w.r += dt * 11.5; if (w.r < w.max) for (const o of items.slice()) { if (w.seen.has(o) || o.gone || !o.body.isDynamic()) continue; const q = o.body.getPosition(), dx = q.x - w.x, dy = q.y - w.y, d = Math.hypot(dx, dy); if (d > w.r) continue; w.seen.add(o); shove(o, w.x, w.y, dx, dy, d, 1 - d / w.max * .75, 5.4, 5.6, 2.4); } } waves = waves.filter((w) => w.r < w.max + 2.5);
  const n0 = broken.length; for (let i = 0; i < broken.length; i++) { const e = broken[i], o = e.o; if (o.kind === "fruit") feed(o); else if (o.m && !e.lost) burst(e); else { world.destroyBody(o.body); items.splice(items.indexOf(o), 1); } } broken.length = 0;
  if (n0) judge();
  for (const o of items) { if (!o.body.isDynamic() || o.gone) continue; const p = o.body.getPosition(); if (p.y < -3 || p.x < -9 || p.x > 28) { o.gone = 1; broken.push({ o, lost: 1 }); } else if (o.kind === "fruit" && p.y < 1.3 && Math.abs(p.x - o.x0) + Math.abs(p.y - o.y0) > .9 && o.body.getLinearVelocity().length() < 1.2) take(o); }
  for (let i = pieces.length - 1; i >= 0; i--) { const z = pieces[i], p = z.body.getPosition(); if (!z.fade && t - z.born > 1.6 && (!z.body.isAwake() || z.body.getLinearVelocity().length() < .25)) { if (p.y < .45) { world.destroyBody(z.body); pieces.splice(i, 1); if (!quiet) { rubble.push({ ...z, body: null, x: p.x, y: p.y, a: z.pa }); if (rubble.length > 70) rubble.shift(); } continue; } z.fade = t; } if ((z.fade && t - z.fade > 2.2) || p.y < -3 || p.x > 26) { world.destroyBody(z.body); pieces.splice(i, 1); } }
  fingers = fingers.filter((q) => (q.l -= dt) > 0 && !q.a.gone);
  if (!quiet) decorate(dt);
  for (const b of babies) { const d = (b.goal ?? b.x) - b.x; b.vx = Math.abs(d) > .08 ? Math.sign(d) * Math.min(4.6, Math.abs(d) * 4) : 0; b.x += b.vx * dt; if (Math.abs(b.vx) > .1) b.dir = Math.sign(b.vx); }
  tick++; if (tick % 8 === 0) measure(); if (mode === "play") referee(dt);
}
let tick = 0, rubble = [];
function blowOnce(f) { if (t - (f.blown || -9) < .07) { if (!quiet) shake = Math.max(shake, 4); return; } f.blown = t; blow(f.body.getPosition(), Math.hypot(f.v.x, f.v.y) * KIND[f.k].punch * .85, 1); }
function decorate(dt) {
  for (const b of bits) { b.l -= dt * 1.1; b.vy -= 11 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * b.va; if (b.y < .05 && b.vy < 0) { b.y = .05; b.vy *= -.35; b.vx *= .6; b.va *= .5; } } bits = bits.filter((b) => b.l > 0);
  for (const d of dust) { d.l -= dt * d.k; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 1 - 1.6 * dt; } dust = dust.filter((d) => d.l > 0);
}
function feed(o) {
  const p = o.body.getPosition(); eaten++; if (o.vine) snap(o); world.destroyBody(o.body); items.splice(items.indexOf(o), 1); gain(p.x, p.y, 500, "fruit"); if (quiet) return;
  puff(p.x, p.y, "#ffb23e", 14, 4); puff(p.x, p.y, "#ff7a3c", 8, 3); [0, 4, 7].forEach((s, i) => note(523 * Math.pow(2, (s + Math.min(eaten - 1, 5) * 2) / 12), .22, "triangle", .2, 0, i * .06)); buzz(24); babies.forEach((b, i) => { b.goal = Math.max(5.2, Math.min(17.4, p.x + (i - .5) * .9)); b.full = t + 1.6; });
  if (fruits.length && fruits.every((q) => q.gone)) slowly(.9, .22, p);
}
function slowly(s, to, p) { const now = performance.now(); if (now - slowAt < 2600 && to > .25) return; slowAt = now; slowFor = s; slowTo = to; if (p) focus = { x: p.x, y: p.y, hold: 1 }; }
/* a chain of things breaking at once: slow it down so it can be seen */
function judge() {
  recent = recent.filter((r) => t - r.t < .4); measure(); if (quiet) return; const n = recent.length;
  if (n >= 9) { const c = recent.reduce((a, r) => ({ x: a.x + r.x / n, y: a.y + r.y / n }), { x: 0, y: 0 }); rumble(Math.min(1, n / 14)); shake = Math.max(shake, Math.min(13, 4 + n * .6)); slowly(.42, .42, c); }
}
function measure() {
  if (!parts.length) return; let n = 0; for (const o of parts) { if (!o.down) { if (o.gone) o.down = 1; else if (o.body.isAwake()) { const p = o.body.getPosition(); if (Math.hypot(p.x - o.x0, p.y - o.y0) > Math.max(.8, o.w * .3) || (Math.abs(o.body.getAngle()) > .9 && Math.abs(p.y - o.y0) > .1)) o.down = 1; } } if (o.down) n++; } wreck = n / parts.length;
  if (wreck >= .92 && !downed && parts.length > 9) { downed = true; if (!quiet) { gold = 1; slowly(1, .24, focus); praise = { s: T.down, t, big: 40 }; score += 2000; queue.push({ x: 12.3, y: 3.6, n: 2000, m: "fruit" }); rumble(1); [0, 4, 7, 12].forEach((s, i) => note(392 * Math.pow(2, s / 12), .5, "triangle", .2, 0, .1 + i * .08)); babies.forEach((b) => { b.full = t + 3; }); for (let i = 0; i < 40; i++) bits.push({ x: 7 + Math.random() * 10, y: 8.5 + Math.random() * 2, vx: (Math.random() - .5) * 2, vy: 1.5, l: 2.6, c: ["#ffd84d", "#7db45a", "#ff9a3c", "#fff3c4"][i % 4], r: .09 + Math.random() * .08, w: 2, a: Math.random() * 6, va: 6 }); } }
}
function moving() { for (const o of items) if (o.body.isDynamic() && o.body.isAwake() && o.kind !== "lemur" && o.body.getLinearVelocity().length() + Math.abs(o.body.getAngularVelocity()) * .25 > .3) return true; return false; }
function finished() { const L = LEVELS[level]; return L.smash ? wreck >= L.smash : fruits.every((o) => o.gone); }
function referee(dt) {
  const f = flyer, p = !f || f.gone ? null : f.body.getPosition();
  if (!cleared && finished()) { cleared = true; won = t; }
  if (cleared && !extra) { if (t - won > 1 && (!moving() || t - won > 1.9)) result(); return; }
  if (!f) return; const age = t - f.born, still = !p || (f.hit && f.body.getLinearVelocity().length() < .6);
  calm = (still || p.x > 21) && !moving() ? calm + dt : still ? calm + dt * .3 : 0;
  if (calm > .4 || age > 8 || (p && (p.x > 24 || p.x < -4))) { if (!f.gone) { puff(p.x, p.y, "#f3ead8", 12, 2.4); f.gone = 1; world.destroyBody(f.body); items.splice(items.indexOf(f), 1); } if (extra && (!team.length || wreck > .995)) { result(); return; } if (team.length) { climb(); note(500, .1, "triangle", .1, 700); } else { flyer = null; mode = "lose"; mode_at = t; fails[level] = (fails[level] || 0) + 1; note(300, .5, "triangle", .12, 170); } }
}
function result() { flyer && !flyer.gone && !extra && (flyer.gone = 1, world.destroyBody(flyer.body), items.splice(items.indexOf(flyer), 1)); flyer = null; const spare = extra ? extra.spare : team.length + (loose ? 1 : 0); if (!extra) extra = { spare }; stars = 1 + (wreck >= .6 ? 1 : 0) + (spare > 0 ? 1 : 0); mode = "win"; mode_at = t; panelAt = performance.now(); if (stars > (save[level] || 0)) { save[level] = stars; } save["p" + level] = Math.max(save["p" + level] || 0, score); try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { } if (!quiet) for (let i = 0; i < stars; i++) note(660 * Math.pow(1.26, i), .3, "triangle", .2, 0, .75 + i * .22); }
/* lemurs are left over: let them have a go as well */
function goOn() { mode = "play"; calm = 0; if (!loose) climb(); }
let mode_at = 0, panelAt = 0; const fails = {};
function skip() { save["s" + level] = 1; try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { } nextLevel(); }

/* ---------- input ---------- */
let btn = [], aim = null;
const hit = (x, y) => { for (let i = btn.length - 1; i >= 0; i--) { const b = btn[i]; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return b; } return null; };
const play = (i) => { load(i); mode = "play"; };
function setPull(x, y) { let dx = x, dy = y, d = Math.hypot(dx, dy); if (d > PULL) { dx *= PULL / d; dy *= PULL / d; d = PULL; } if (dx > .3) dx = .3; const was = pull ? Math.hypot(pull.x, pull.y) : 0; pull = { x: dx, y: dy }; if (Math.floor(d * 5) !== Math.floor(was * 5)) note(150 + d * 95, .05, "triangle", .045); }
cv.addEventListener("pointerdown", (e) => {
  e.preventDefault(); cv.focus(); wake(); const x = e.clientX * S, y = e.clientY * S, b = hit(x, y); if (b) { note(440, .08, "triangle", .1, 600); b.run(); return; }
  if (mode !== "play") return; if (flyer) { ability(); return; } if (loose && !cleared || loose && extra) aim = { id: e.pointerId, x: wx(x), y: wy(y), ox: loose.x - ANCHOR.x, oy: loose.y - ANCHOR.y };
});
addEventListener("pointermove", (e) => { if (!aim || e.pointerId !== aim.id || !loose) return; const x = wx(e.clientX * S), y = wy(e.clientY * S), k = H > W ? 1.25 : 1; setPull((x - aim.x) * k + aim.ox * .3, (y - aim.y) * k + aim.oy * .3); });
function lift(e) { if (!aim || e.pointerId !== aim.id) return; aim = null; if (loose && pull) { if (Math.hypot(pull.x, pull.y) > .55 && loose.wait <= 0) fling(pull.x, pull.y); else pull = null; } }
addEventListener("pointerup", lift); addEventListener("pointercancel", () => { aim = null; pull = null; });
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (/^(Arrow|Space|Enter)/.test(c)) e.preventDefault(); wake(); if (c === "KeyM" && !e.repeat) { mute = !mute; return; }
  const go = c === "Space" || c === "Enter"; if (go && !e.repeat) { if (mode === "title") { mode = "map"; return; } if (mode === "map") { play(reached()); return; } if (mode === "win") { if (performance.now() - panelAt > 700) nextLevel(); return; } if (mode === "lose") { play(level); return; } }
  if (c === "Escape" && (mode === "win" || mode === "lose")) { mode = "map"; return; } if (mode !== "play") return; if (c === "KeyR" && !e.repeat) { play(level); return; } if (c === "Escape") { mode = "map"; return; }
  if (flyer) { if (go && !e.repeat) ability(); return; } if (!loose) return; const p = pull || { x: -1.9, y: -.7 }; if (c === "ArrowLeft") setPull(p.x - .07, p.y); else if (c === "ArrowRight") setPull(p.x + .07, p.y); else if (c === "ArrowUp") setPull(p.x, p.y + .07); else if (c === "ArrowDown") setPull(p.x, p.y - .07); else if (go && !e.repeat && pull && loose.wait <= 0) fling(pull.x, pull.y);
});
function nextLevel() { if (level + 1 < LEVELS.length) play(level + 1); else mode = "map"; }

/* ---------- drawing ---------- */
const ell = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
function round(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function baobab(x, y, h, c, top) { const w = h * .17; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 1.25, y); g.quadraticCurveTo(x - w * .95, y - h * .4, x - w * .8, y - h * .78); g.lineTo(x + w * .8, y - h * .78); g.quadraticCurveTo(x + w * .95, y - h * .4, x + w * 1.25, y); g.fill(); g.strokeStyle = c; g.lineCap = "round"; for (const [a, l, k] of [[-1.05, .3, .1], [-.55, .32, .12], [-.1, .28, .11], [.35, .33, .12], [.95, .3, .1]]) { const ex = x + Math.sin(a) * h * l, ey = y - h * .78 - Math.cos(a) * h * l * .72; g.lineWidth = h * k * .55; g.beginPath(); g.moveTo(x + Math.sin(a) * w * .6, y - h * .76); g.quadraticCurveTo(x + Math.sin(a) * h * l * .7, y - h * .84, ex, ey); g.stroke(); ell(ex, ey - h * .02, h * .13, h * .06, 0, top); } }
/* ---------- pictures kept ready, so a phone only has to copy them ---------- */
let Q = 60, SP = new Map(), layers = null;
function sheet(w, h) { const c = document.createElement("canvas"); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
function fresh() { const k = cv.width / W, q = Math.min(96, ppm * k * 1.12), l = [cv.width, cv.height, groundY].join(); if (Math.abs(q - Q) > .5) { Q = q; SP.clear(); } if (l !== fresh.l) { fresh.l = l; layers = null; } }
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const line = (c, col, w, pts) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const PADM = .06;
function paint(m, w, h, stage, v) {
  const key = m + "|" + w.toFixed(2) + "|" + h.toFixed(2) + "|" + stage + "|" + v; let s = SP.get(key); if (s) return s; s = sheet((w + PADM * 2) * Q, (h + PADM * 2) * Q); const c = s.getContext("2d"), W2 = w * Q, H2 = h * Q, e = Q * .035; c.translate(s.width / 2, s.height / 2); c.lineCap = c.lineJoin = "round"; const up = H2 > W2;
  if (m === "wood") { c.fillStyle = "#6e4a22"; rr(c, -W2 / 2 - e * .4, -H2 / 2 - e * .4, W2 + e * .8, H2 + e * .8, Q * .09); c.fill(); c.fillStyle = v ? "#d9a75c" : "#e0b269"; rr(c, -W2 / 2 + e, -H2 / 2 + e, W2 - e * 2, H2 - e * 2, Q * .07); c.fill(); c.fillStyle = "rgba(255,240,190,.55)"; if (up) c.fillRect(-W2 * .3, -H2 / 2 + e * 2, W2 * .16, H2 - e * 4); else c.fillRect(-W2 / 2 + e * 2, -H2 * .3, W2 - e * 4, H2 * .16); c.fillStyle = "#a87632"; const n = Math.max(1, Math.round((up ? h : w) / .7)); for (let i = 1; i <= n; i++) { const q = (up ? H2 : W2) * (i / (n + 1) - .5); if (up) c.fillRect(-W2 / 2 + e, q - e, W2 - e * 2, e * 1.7); else c.fillRect(q - e, -H2 / 2 + e, e * 1.7, H2 - e * 2); } if (stage) for (let i = 0; i < stage + 1; i++) { const q = (i - .5) * .22 * (up ? H2 : W2); line(c, "#4e3114", Q * .04, up ? [[-W2 / 2, q - Q * .08], [0, q], [W2 * .1, q + Q * .07], [W2 / 2, q]] : [[q - Q * .07, -H2 / 2], [q, 0], [q + Q * .06, H2 / 2]]); } }
  else if (m === "brick") { c.fillStyle = "#7c3021"; rr(c, -W2 / 2 - e * .3, -H2 / 2 - e * .3, W2 + e * .6, H2 + e * .6, Q * .07); c.fill(); c.fillStyle = ["#e0805a", "#d6724d", "#e88f68"][v]; rr(c, -W2 / 2 + e * .7, -H2 / 2 + e * .7, W2 - e * 1.4, H2 - e * 1.4, Q * .05); c.fill(); c.fillStyle = "rgba(255,226,196,.5)"; c.fillRect(-W2 / 2 + e * 2, -H2 / 2 + e * 1.5, W2 - e * 4, H2 * .13); c.fillStyle = "rgba(120,44,28,.28)"; c.fillRect(-W2 / 2 + e * 1.5, H2 / 2 - e * 3, W2 - e * 3, e * 1.8); c.beginPath(); c.arc(W2 * (.12 + v * .1), 0, e * .9, 0, TAU); c.arc(-W2 * .24, H2 * .1, e * .7, 0, TAU); c.fill(); if (stage) line(c, "#5c1f13", Q * .035, [[-W2 * .1, -H2 / 2], [W2 * .02, -H2 * .05], [-W2 * .05, H2 * .2], [W2 * .06, H2 / 2]]); }
  else if (m === "stone") { c.fillStyle = "#4b525d"; rr(c, -W2 / 2 - e * .4, -H2 / 2 - e * .4, W2 + e * .8, H2 + e * .8, Q * .1); c.fill(); c.fillStyle = "#a3acb6"; rr(c, -W2 / 2 + e, -H2 / 2 + e, W2 - e * 2, H2 - e * 2, Q * .08); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-W2 / 2 + e * 3, -H2 / 2 + e * 2, W2 - e * 6, Math.max(2, Q * .05)); c.fillStyle = "rgba(60,66,76,.28)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(Math.sin(i * 2.3 + w) * W2 * .4, Math.cos(i * 1.7 + h) * H2 * .3, Q * .05, Q * .034, i, 0, TAU); c.fill(); } const L = up ? H2 : W2, D = up ? W2 : H2; for (let i = 0; i < stage * 2; i++) { const q = (((i * 7 + 3) % 10) / 10 - .45) * L * .8, z = i % 2 ? 1 : -1, P = [[q, -D / 2 * z], [q + Q * .1, -D * .15 * z], [q - Q * .05, D * .12 * z], [q + Q * .12, (stage > 1 ? D / 2 : D * .3) * z]]; line(c, "#2f343d", Q * .045, up ? P.map((p) => [p[1], p[0]]) : P); } }
  else if (m === "thatch") { const P = () => { c.beginPath(); c.moveTo(-W2 / 2, H2 / 2); c.lineTo(-W2 * .2, -H2 / 2); c.lineTo(W2 * .2, -H2 / 2); c.lineTo(W2 / 2, H2 / 2); c.closePath(); }; c.strokeStyle = "#7a5a24"; c.lineWidth = e * 2; P(); c.stroke(); c.fillStyle = "#e3c36c"; P(); c.fill(); c.save(); P(); c.clip(); for (let r = 0; r < 4; r++) { c.fillStyle = ["#f0d68a", "#dcb95f", "#ebce7d", "#cfa94f"][r]; const y0 = -H2 / 2 + r * H2 / 4; c.beginPath(); c.moveTo(-W2, y0); for (let i = 0; i <= 26; i++) c.lineTo(-W2 / 2 + i * W2 / 26, y0 + H2 / 4 + (i % 2 ? H2 * .1 : 0)); c.lineTo(W2, y0); c.fill(); } for (let i = 0; i < 26; i++) line(c, "rgba(130,92,32,.4)", Math.max(1, e * .5), [[(i / 26 - .5) * W2 * .5, -H2 / 2], [(i / 26 - .5) * W2, H2 / 2]]); c.restore(); if (stage) line(c, "#6b4d1c", Q * .05, [[-W2 * .05, -H2 / 2], [W2 * .05, 0], [-W2 * .02, H2 / 2]]); }
  else { const body = () => { c.beginPath(); c.moveTo(-W2 * .34, -H2 / 2); c.lineTo(W2 * .34, -H2 / 2); c.quadraticCurveTo(W2 * .22, -H2 * .32, W2 / 2, -H2 * .02); c.quadraticCurveTo(W2 * .52, H2 * .36, W2 * .28, H2 / 2); c.lineTo(-W2 * .28, H2 / 2); c.quadraticCurveTo(-W2 * .52, H2 * .36, -W2 / 2, -H2 * .02); c.quadraticCurveTo(-W2 * .22, -H2 * .32, -W2 * .34, -H2 / 2); }; c.fillStyle = "#6d3220"; body(); c.fill(); c.save(); c.scale(.88, .92); c.fillStyle = "#3f9d9a"; body(); c.fill(); c.restore(); line(c, "#fbe7b4", e * 1.3, Array.from({ length: 9 }, (_, i) => [-W2 * .4 + i * W2 * .1, H2 * .08 + (i % 2 ? -1 : 1) * e * 1.6])); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(-W2 * .24, -H2 * .06, W2 * .06, H2 * .13, .3, 0, TAU); c.fill(); c.fillStyle = "#4e2114"; c.fillRect(-W2 * .32, -H2 / 2, W2 * .64, H2 * .08); if (stage) line(c, "#1f4b4a", Q * .035, [[-W2 * .1, -H2 * .3], [W2 * .08, -H2 * .08], [-W2 * .04, H2 * .16]]); }
  s.k = 1 / Q; SP.set(key, s); return s;
}
const INSIDE = { wood: "#fbe9bf", brick: "#f6b393", pot: "#d98d5f", stone: "#d9dfe5", thatch: "#fff0b8" }, EDGE = { wood: "#5a3a18", brick: "#6b2719", pot: "#3b2018", stone: "#3b414b", thatch: "#7a5a24" };
const FLAT = { wood: "#dcab60", brick: "#dd7a54", pot: "#3f9d9a", stone: "#a3acb6", thatch: "#e3c36c" }; let made = 0;
/* a broken piece: the picture of the whole thing, kept only inside its outline. A few are made in each frame, the rest wait. */
function chunk(z) {
  if (z.sp) return z.sp; if (made >= 4) return null; made++; let r = 0; for (const p of z.poly) r = Math.max(r, Math.abs(p.x), Math.abs(p.y)); r += .05; const s = sheet(r * 2 * Q, r * 2 * Q), c = s.getContext("2d"), X = s.width / 2, Y = s.height / 2, path = () => { c.beginPath(); z.poly.forEach((p, i) => i ? c.lineTo(X + p.x * Q, Y - p.y * Q) : c.moveTo(X + p.x * Q, Y - p.y * Q)); c.closePath(); };
  c.lineJoin = "round"; path(); c.fillStyle = FLAT[z.m]; c.fill(); c.globalCompositeOperation = "source-atop"; const w = paint(z.m, z.w, z.h, 0, 0); c.drawImage(w, X - z.cx * Q - w.width / 2, Y + z.cy * Q - w.height / 2); c.strokeStyle = INSIDE[z.m]; c.lineWidth = Q * .13; path(); c.stroke(); c.globalCompositeOperation = "source-over"; c.strokeStyle = EDGE[z.m]; c.lineWidth = Math.max(1.5, Q * .035); c.stroke(); s.k = 1 / Q; z.sp = s; return s;
}
function piece(z, x, y, a, u) { const s = chunk(z); if (s) { stamp(s, x, y, a, u); return; } const c = Math.cos(a), n = Math.sin(a); g.fillStyle = FLAT[z.m]; g.beginPath(); z.poly.forEach((p, i) => { const X = sx(x + p.x * c - p.y * n), Y = sy(y + p.x * n + p.y * c); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); }
function stamp(s, x, y, a, u) { const k = u * s.k, X = sx(x), Y = sy(y); if (X < -160 || X > W + 160 || Y < -160 || Y > H + 160) return; g.save(); g.translate(X, Y); if (a) g.rotate(-a); g.scale(k, k); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); }

/* ---------- the land ---------- */
function makeLayers() {
  const k = cv.width / W, M = 130, w = W + M * 2, main = g, s = sheet(w * k, (groundY + 30) * k); g = s.getContext("2d", { alpha: false }); g.setTransform(k, 0, 0, k, M * k, 0); layers = { M, w, h: groundY + 30, all: s };
  const q = g.createLinearGradient(0, 0, 0, groundY); q.addColorStop(0, "#3fa7b8"); q.addColorStop(.55, "#a9dbc6"); q.addColorStop(1, "#ffe3ad"); g.fillStyle = q; g.fillRect(-M, 0, w, groundY + 30); const X = W * .8, Y = groundY - Math.min(groundY * .72, 380), r = g.createRadialGradient(X, Y, 8, X, Y, 150); r.addColorStop(0, "rgba(255,247,214,.95)"); r.addColorStop(.25, "rgba(255,240,190,.5)"); r.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = r; g.fillRect(X - 160, Y - 160, 320, 320); ell(X, Y, 34, 34, 0, "#fff6d2");
  const hill = (y, am, l, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-M, groundY + 30); for (let x = -M; x <= W + M; x += 20) { const u = x / l; g.lineTo(x, y - Math.sin(u) * am - Math.sin(u * 2.1 + 1) * am * .4); } g.lineTo(W + M, groundY + 30); g.fill(); };
  /* pale on purpose: what can be broken has to stand out */
  hill(groundY - 92, 26, 190, "#8fc3a6"); for (let i = 0; i < 6; i++) baobab(W * (.02 + i * .2), groundY - 30, 120 + (i * 37) % 60, "#9db39a", "#83b08c"); hill(groundY - 34, 15, 130, "#d2bd7a"); for (let i = 0; i < 4; i++) baobab(W * (.02 + i * .33), groundY + 6, 205 + (i * 53) % 70, "#c39a78", "#8db47f"); g = main;
}
function scene() {
  if (!layers) makeLayers(); const L = layers, up = cam.y * ppm * cam.z * .5, q = cv.width / W, k = 1 + (cam.z - 1) * .4, X = W / 2 + (-L.M - cam.x * ppm * .25 - W / 2) * k, Y = groundY + 30 - L.h * k + up;
  if (Y > 0) { g.fillStyle = "#3fa7b8"; g.fillRect(-20, -20, W + 40, Y + 24); } if (Math.abs(k - 1) < .0015) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.all, Math.round(X * q), Math.round(Y * q)); g.restore(); } else g.drawImage(L.all, X, Y, L.w * k, L.h * k); /* standing still: copied pixel by pixel, which is much cheaper */
  g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); for (let i = 0; i < 4; i++) { const cx = ((i * 310 + t * (4 + i)) % (W + 300)) - 150, cy = groundY * (.12 + i * .08) + up * .6; g.moveTo(cx + 62, cy); g.ellipse(cx, cy, 62, 11, 0, 0, TAU); g.moveTo(cx + 60, cy - 9); g.ellipse(cx + 26, cy - 9, 34, 11, 0, 0, TAU); } g.fill();
  const y = sy(0); if (y < H) { if (!scene.g || scene.y !== H) { scene.g = g.createLinearGradient(0, H - 260, 0, H); scene.g.addColorStop(0, "#c9663d"); scene.g.addColorStop(1, "#7c3726"); scene.y = H; } g.fillStyle = scene.g; g.fillRect(0, y, W, H - y); g.fillStyle = "#8fae4f"; g.fillRect(0, y - 2, W, 9); g.fillStyle = "#6f9142"; g.beginPath(); const st = 13 * cam.z; for (let x = -((cam.x * ppm * cam.z) % st) - st; x < W + st; x += st) { g.moveTo(x, y + 3); g.lineTo(x + 3, y - 8); g.lineTo(x + 7, y + 3); } g.fill(); }
}
function homeTree() {
  const u = ppm * cam.z, x = sx(1.05), y = sy(0); g.fillStyle = "#6b4630"; g.beginPath(); g.moveTo(x - u * .75, y + 4); g.quadraticCurveTo(x - u * .35, sy(2.4), x - u * .42, sy(5.4)); g.lineTo(x + u * .3, sy(5.4)); g.quadraticCurveTo(x + u * .28, sy(2.4), x + u * .7, y + 4); g.fill();
  g.strokeStyle = "#6b4630"; g.lineCap = "round"; g.lineWidth = u * .3; g.beginPath(); g.moveTo(x, sy(3.3)); g.quadraticCurveTo(sx(1.9), sy(3.95), sx(3.5), sy(3.84)); g.stroke(); g.strokeStyle = "#8d6243"; g.lineWidth = u * .08; g.beginPath(); g.moveTo(sx(1.5), sy(3.78)); g.quadraticCurveTo(sx(2.2), sy(4.02), sx(3.4), sy(3.92)); g.stroke();
  for (const [a, b, r, c] of [[.2, 5.9, 1.25, "#4f8048"], [1.6, 6.15, 1.2, "#5d9452"], [.9, 6.7, 1.15, "#6faa5c"], [2.5, 5.85, .75, "#6faa5c"], [3.55, 3.95, .34, "#5d9452"], [3.75, 3.78, .26, "#6faa5c"]]) ell(sx(a), sy(b + Math.sin(t * 1.1 + a) * .03), u * r, u * r * .62, 0, c);
}
let mix = 1; /* how far between two physics steps this picture is */
const at = (o) => { const p = o.body.getPosition(); return o.body.isAwake() ? { x: o.px + (p.x - o.px) * mix, y: o.py + (p.y - o.py) * mix, a: o.pa + (o.body.getAngle() - o.pa) * mix } : { x: p.x, y: p.y, a: o.body.getAngle() }; };
function drawItem(o) {
  const p = at(o), u = ppm * cam.z;
  if (o.kind === "solid") { const k = o.hp / o.max; stamp(paint(o.m, o.w, o.h, k < .4 ? 2 : k < .8 ? 1 : 0, Math.abs(Math.round(o.x0 * 3 + o.y0 * 5)) % (o.m === "brick" ? 3 : 2)), p.x, p.y, p.a, u); return; }
  g.save(); g.translate(sx(p.x), sy(p.y)); g.rotate(-p.a); const w = (o.w || 0) * u, h = (o.h || 0) * u;
  if (o.kind === "rock") { g.fillStyle = "#5d3a2b"; round(-w / 2, -h / 2, w, h, u * .12); g.fill(); g.fillStyle = "#9b6246"; round(-w / 2 + 2, -h / 2 + 2, w - 4, h - 6, u * .1); g.fill(); g.fillStyle = "#8fae4f"; round(-w / 2 - 2, -h / 2 - 3, w + 4, Math.min(9, h * .4), 5); g.fill(); g.strokeStyle = "rgba(80,45,32,.45)"; g.lineWidth = 2; for (let i = 1; i < (h / u) * 1.6; i++) { const y = -h / 2 + i * u * .6; if (y < h / 2 - 5) { g.beginPath(); g.moveTo(-w / 2 + 5, y); g.quadraticCurveTo(0, y + Math.sin(o.seed + i) * 6, w / 2 - 5, y); g.stroke(); } } }
  else if (o.kind === "fruit") mango(o.r * u);
  g.restore();
}
function mango(r) { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, "#ffd84d"); q.addColorStop(.55, "#ff9a3c"); q.addColorStop(1, "#e2503a"); ell(0, 0, r * 1.16, r * 1.14, 0, "#8a3420"); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, r * 1.04, r * 1.02, 0, 0, TAU); g.fill(); ell(-r * .36, -r * .38, r * .26, r * .16, -.7, "rgba(255,255,255,.65)"); g.strokeStyle = "#5b3a1e"; g.lineWidth = r * .2; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -r * .95); g.lineTo(r * .06, -r * 1.3); g.stroke(); g.fillStyle = "#5d9452"; g.beginPath(); g.moveTo(r * .05, -r * 1.2); g.quadraticCurveTo(r * .6, -r * 1.8, r * 1.1, -r * 1.2); g.quadraticCurveTo(r * .6, -r * 1, r * .05, -r * 1.2); g.fill(); }

/* Four real lemurs: b fur, l legs, a chest, f face, m eye patch, e eyes, ears, tail rings */
const LOOK = {
  R: { b: "#8d8893", l: "#77727d", a: "#f3f0ea", f: "#f8f6f1", m: "#2c2a35", e: "#ffb02e", t: ["#f3f0ea", "#2c2a35"], n: 14, tw: 11 },
  S: { b: "#fbf6ea", l: "#efe6d2", a: "#ffffff", f: "#3a3338", m: "#2a2428", e: "#ffd257", t: ["#fffdf6", "#f1e7d2"], n: 12, tw: 10, cap: "#7a4a2e" },
  A: { b: "#4a3d3a", l: "#3a302e", a: "#6d5c55", f: "#b9a698", m: "#7a675c", e: "#ff9d3c", t: ["#4a3d3a", "#5c4c47"], n: 12, tw: 17, ear: 1 },
  I: { b: "#2a2a32", l: "#f1eee6", a: "#f1eee6", f: "#2a2a32", m: "#17171c", e: "#ffe36b", t: ["#2a2a32", "#2a2a32"], n: 3, tw: 9, fluffy: 1 },
};
/* Drawn around the hips; about 62 units tall. pose: hang, fly, glide, sit */
function lemur(k, x, y, u, rot, pose, o) {
  const c = LOOK[k], q = u * (k === "I" ? 1.22 : 1) / 50; o = o || {}; g.save(); g.translate(x, y); g.rotate(-(rot || 0)); g.scale(q * (o.sx || 1), q * (o.sy || 1)); g.translate(-2, 24); g.lineCap = "round";
  if (!o.noTail) { let px = -13, py = -13; const n = c.n; for (let i = 1; i <= n; i++) { const v = i / n, L = k === "I" ? .24 : 1, sw = Math.sin(t * 9) * 5, xx = -13 - (pose === "sit" ? 30 * Math.sin(v * 2.5) + sw * .5 * v : 52 * v) * L, yy = -13 - (pose === "sit" ? (62 * v - 10 * v * v) : 14 * Math.sin(v * 3) - sw * v) * L; g.strokeStyle = c.t[i % 2]; g.lineWidth = c.tw * (k === "A" ? 1 - .15 * v : 1 - .2 * v); g.beginPath(); g.moveTo(px, py); g.lineTo(xx, yy); g.stroke(); px = xx; py = yy; } }
  g.strokeStyle = c.l; g.lineWidth = 8.5; g.beginPath();
  if (pose === "glide") { g.moveTo(-9, -12); g.lineTo(-32, 2); g.moveTo(-8, -26); g.lineTo(-30, -44); g.moveTo(9, -28); g.lineTo(28, -52); g.moveTo(9, -12); g.lineTo(26, 8); g.stroke(); g.globalAlpha = .55; g.fillStyle = c.a; g.beginPath(); g.moveTo(-32, 2); g.lineTo(-30, -44); g.lineTo(0, -34); g.lineTo(28, -52); g.lineTo(26, 8); g.lineTo(0, -8); g.fill(); g.globalAlpha = 1; }
  else if (pose === "hang") { g.moveTo(-6, -10); g.lineTo(-14, 6); g.moveTo(5, -10); g.lineTo(4, 8); g.moveTo(10, -26); g.lineTo(26, -16); g.moveTo(-6, -28); g.lineTo(-20, -16); g.stroke(); }
  else if (pose === "sit") { g.moveTo(-8, -10); g.lineTo(-11, -2); g.moveTo(6, -10); g.lineTo(9, -2); g.moveTo(11, -23); g.lineTo(17, -8); g.stroke(); }
  else { g.moveTo(-9, -12); g.lineTo(-24, -1); g.moveTo(-4, -10); g.lineTo(-15, 6); g.moveTo(11, -26); g.lineTo(31, -34); g.moveTo(10, -21); g.lineTo(30, -21); g.stroke(); }
  if (k === "A") { g.strokeStyle = "#e7d2bf"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(pose === "sit" ? 17 : 30, pose === "sit" ? -8 : -34); g.lineTo(pose === "sit" ? 25 : 46, pose === "sit" ? -6 : -39); g.stroke(); }
  ell(-1, -20, 17, 18, .25, c.b); ell(6, -18, 8, 13, .2, c.a); if (k === "S") { g.strokeStyle = "#7a4a2e"; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -28); g.lineTo(2, -14); g.stroke(); }
  g.translate(11, -43); if (rot) g.rotate(rot * .5);
  if (c.ear) { ell(-14, -15, 9, 14, -.55, "#2e2624"); ell(12, -17, 8.5, 14, .45, "#2e2624"); ell(-14, -14, 5, 9, -.55, "#8b6b60"); ell(12, -16, 4.6, 9, .45, "#8b6b60"); } else if (c.fluffy) { ell(-13, -12, 9, 9, 0, "#2a2a32"); ell(12, -13, 9, 9, 0, "#2a2a32"); } else { ell(-11, -13, 6, 8, -.5, c.a); ell(10, -14, 6, 8, .5, c.a); }
  ell(0, -3, 16, 14.5, 0, c.b); if (c.cap) { g.fillStyle = c.cap; g.beginPath(); g.ellipse(0, -7, 15, 10.5, 0, Math.PI, TAU); g.fill(); } ell(2, 0, 13, 11.5, 0, c.f);
  const wide = o.wow ? 1.35 : 1; ell(-4, -2, 5.6 * wide, 6.2 * wide, .25, c.m); ell(8.4, -2, 5.2 * wide, 6.2 * wide, -.25, c.m); if (!((t + k.charCodeAt(0)) % 3.7 < .12) || o.wow) { ell(-3.4, -2, 3.8 * wide, 3.8 * wide, 0, c.e); ell(8.2, -2, 3.7 * wide, 3.7 * wide, 0, c.e); ell(-2.4, -2, 1.6, 1.6, 0, "#1a1820"); ell(9, -2, 1.6, 1.6, 0, "#1a1820"); }
  ell(4, 5.4, 3.6, 2.6, 0, "#17151c"); if (o.open) ell(5, 11, 5, 5.5, 0, "#7d2c33"); g.restore();
}
/* the tail: wound round the branch, stretching like a spring */
function tail(k, x, y, stretch) { const c = LOOK[k], u = ppm * cam.z, ax = sx(ANCHOR.x), ay = sy(ANCHOR.y + .12), bx = sx(x), by = sy(y), d = Math.hypot(bx - ax, by - ay), w = u * (k === "A" ? .3 : .22) * Math.max(.5, 1 - stretch * .16), n = 16; g.lineCap = "round"; let px = ax, py = ay; for (let i = 1; i <= n; i++) { const v = i / n, wob = Math.sin(v * Math.PI) * (pull ? Math.sin(t * 60) * stretch * .6 : u * .16), nx = ax + (bx - ax) * v + (by - ay) / (d || 1) * wob, ny = ay + (by - ay) * v - (bx - ax) / (d || 1) * wob; g.strokeStyle = c.t[i % 2]; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; } for (let i = -1; i < 2; i++) { g.strokeStyle = c.t[(i + 2) % 2]; g.lineWidth = u * .15; g.beginPath(); g.ellipse(ax + i * u * .15, ay - u * .02, u * .07, u * .22, .25, 0, TAU); g.stroke(); } }
function baby(b) { const u = ppm * cam.z, run = Math.abs(b.vx) > .1, y = sy(0) - Math.abs(Math.sin(t * (run ? 13 : b.full > t ? 11 : 2) + b.hop * 2)) * u * (run ? .16 : b.full > t ? .2 : .02); g.save(); g.translate(sx(b.x), y); g.scale(b.dir, 1); lemur("R", 0, -u * .22, u * .52, 0, "sit", { wow: b.full > t, open: b.full > t && Math.sin(t * 22) > 0 }); g.restore(); }
const words = new Map();
/* outlined writing, kept as a picture; k makes it bigger without writing it again */
function word(s, px, col, wt) { const q = cv.width / W, key = s + "|" + px + "|" + col + "|" + wt + "|" + q; let w = words.get(key); if (w) return w; if (words.size > 260) words.clear(); g.font = wt + " " + px + "px " + FONT; const tw = g.measureText(s).width, lw = Math.max(3, px * .17), c = sheet((tw + lw * 2 + 4) * q, px * 1.5 * q), h = c.getContext("2d"); h.scale(q, q); h.font = g.font; h.textBaseline = "middle"; h.lineJoin = "round"; h.lineWidth = lw; h.strokeStyle = "rgba(38,46,60,.75)"; h.strokeText(s, lw + 2, px * .75); h.fillStyle = col; h.fillText(s, lw + 2, px * .75); w = { c, tw, w: c.width / q, h: c.height / q, pad: lw + 2 }; words.set(key, w); return w; }
function text(s, x, y, px, al, col, wt, max, k) { px = Math.max(8, Math.round(px)); col = col || "#fff"; wt = wt || 700; let w = word(s, px, col, wt); k = k || 1; if (max && w.tw > max) k *= max / w.tw; const X = al === "left" ? x - w.pad * k : al === "right" ? x - (w.w - w.pad) * k : x - w.w / 2 * k; g.drawImage(w.c, X, y - w.h / 2 * k, w.w * k, w.h * k); }
/* numbers that change all the time are put together from single digits */
function digits(n, x, y, px, col, k) { const l = String(n).split("").map((c) => word(c, px, col, 700)); let tw = 0; for (const w of l) tw += w.tw * k; let X = x - tw / 2; for (const w of l) { g.drawImage(w.c, X - w.pad * k, y - w.h / 2 * k, w.w * k, w.h * k); X += w.tw * k; } }
function button(s, x, y, w, h, run, main, px) { btn.push({ x: x - w / 2, y: y - h / 2, w, h, run }); g.fillStyle = "rgba(40,30,20,.3)"; round(x - w / 2, y - h / 2 + 5, w, h, h * .3); g.fill(); g.fillStyle = main ? "#F4B526" : "#fdf6e6"; round(x - w / 2, y - h / 2, w, h, h * .3); g.fill(); g.font = "700 " + (px || 22) + "px " + FONT; const m = g.measureText(s).width; if (m > w - 24) g.font = "700 " + Math.floor((px || 22) * (w - 24) / m) + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1c2240"; g.fillText(s, x, y + 1); }
function star(x, y, r, on, pop) { g.save(); g.translate(x, y); g.scale(pop || 1, pop || 1); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = "round"; g.lineWidth = r * .3; g.strokeStyle = on ? "#9c6410" : "rgba(40,44,56,.5)"; g.stroke(); g.fillStyle = on ? "#ffcc33" : "rgba(255,255,255,.35)"; g.fill(); g.restore(); }
function shade(a) { g.fillStyle = "rgba(28,34,52," + a + ")"; g.fillRect(0, 0, W, H); }
function aimDots() { if (!pull || Math.hypot(pull.x, pull.y) < .5) return; const vx = -pull.x * SPEED, vy = -pull.y * SPEED; for (let i = 1; i <= 11; i++) { const d = i * .075, x = ANCHOR.x + vx * d, y = ANCHOR.y + vy * d - 5 * d * d; if (y < 0) break; g.globalAlpha = 1 - i * .075; ell(sx(x), sy(y), Math.max(2.6, 6 - i * .3), Math.max(2.6, 6 - i * .3), 0, "#fff"); } g.globalAlpha = 1; }
function icon(x, y, draw, run) { btn.push({ x: x - 27, y: y - 27, w: 54, h: 54, run }); g.fillStyle = "rgba(253,246,230,.9)"; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = "#1c2240"; g.lineWidth = 3; g.lineCap = g.lineJoin = "round"; draw(); g.restore(); }
function pow(p) { return p < 1 ? 1 + Math.sin(p * Math.PI) * .45 * (1 - p) : 1; }
function draw(d) {
  btn = []; scene(); g.save(); if (shake > .3) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); const u = ppm * cam.z, now = performance.now(); homeTree();
  if (gold > 0) { const c = focus || { x: 12, y: 2 }, X = sx(c.x), Y = sy(c.y); g.save(); g.translate(X, Y); g.rotate(now / 1600); g.fillStyle = "rgba(255,240,170," + gold * .34 + ")"; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * W, Math.sin(a) * W); g.lineTo(Math.cos(a + .16) * W, Math.sin(a + .16) * W); } g.fill(); g.restore(); }
  for (const v of vines) { const p = v.cut ? null : at(v.o); if (v.cut && t - v.cut > 1) continue; g.globalAlpha = v.cut ? 1 - (t - v.cut) : 1; g.strokeStyle = "#5d7a3a"; g.lineWidth = u * .07; g.beginPath(); g.moveTo(sx(v.x), sy(v.y)); if (p) g.lineTo(sx(p.x), sy(p.y + .3)); else g.lineTo(sx(v.x + Math.sin(t * 8) * .2), sy(v.y - v.len * .4)); g.stroke(); if (p) for (let i = 1; i < 4; i++) ell(sx(v.x + (p.x - v.x) * i / 4) + (i % 2 ? 6 : -6), sy(v.y + (p.y - v.y) * i / 4), 7, 3.5, i, "#7db45a"); g.globalAlpha = 1; }
  if (flyer) { g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); for (const p of flyer.trail) { const X = sx(p.x), Y = sy(p.y); g.moveTo(X + 3.4, Y); g.arc(X, Y, 3.4, 0, TAU); } g.fill(); }
  made = 0; for (const z of rubble) piece(z, z.x, z.y, z.a, u);
  for (const o of items) if (o.kind !== "lemur" && !o.gone) drawItem(o); for (const z of pieces) { const p = at(z); if (z.fade) g.globalAlpha = Math.max(0, 1 - Math.max(0, t - z.fade - 1.4) / .8); piece(z, p.x, p.y, p.a, u); g.globalAlpha = 1; } babies.forEach(baby);
  if (mode === "play" || mode === "win" || mode === "lose") team.forEach((k, i) => lemur(k, sx(2.05 + i * .85), sy(.38 + Math.abs(Math.sin(t * 2.4 + i * 1.3)) * (combo > 5 && flyer ? .22 : .06)), u * .8, 0, "sit"));
  if (loose && mode !== "map") { const s = pull ? Math.hypot(pull.x, pull.y) : 0; tail(loose.k, loose.x, loose.y + .1, s); aimDots(); const a = pull ? Math.atan2(-pull.y, -pull.x) : 0; lemur(loose.k, sx(loose.x), sy(loose.y), u, pull ? Math.max(-1.1, Math.min(1.2, a)) * .8 : Math.sin(t * 1.6) * .12, "hang", { noTail: true, wow: s > 1.6, sx: 1 + s * .05, sy: 1 - s * .04 }); }
  if (flyer && !flyer.gone) { const f = flyer, p = at(f), rot = f.rot === null ? p.a : f.rot, q = f.squash, fast = f.v && !f.hit ? Math.min(.16, Math.hypot(f.v.x, f.v.y) * .009) : 0; if (!f.free) tail(f.k, p.x, p.y, 1.4); lemur(f.k, sx(p.x), sy(p.y), u, rot, f.glide > 0 ? "glide" : "fly", { noTail: !f.free, wow: f.free && !f.hit, open: (f.k === "I" && f.used && t - f.used < .7) || f.slam || f.stomps, sx: 1 + fast - q * .4, sy: 1 - fast + q * .5 }); }
  for (const q of fingers) { if (q.a.gone) continue; const f = at(q.a), o = q.o.gone ? q : at(q.o); g.strokeStyle = "#e7d2bf"; g.lineWidth = u * .08; g.lineCap = "round"; g.beginPath(); g.moveTo(sx(f.x + .4), sy(f.y + .2)); g.quadraticCurveTo(sx((f.x + o.x) / 2), sy((f.y + o.y) / 2 + .5), sx(o.x), sy(o.y)); g.stroke(); ell(sx(o.x), sy(o.y), u * .11, u * .11, 0, "#fff3e2"); }
  for (const d of dust) { g.globalAlpha = Math.min(.5, d.l * .55); g.fillStyle = d.c; g.beginPath(); g.arc(sx(d.x), sy(d.y), d.r * (1.7 - d.l * .7) * u, 0, TAU); g.fill(); } g.globalAlpha = 1;
  for (const w of waves) for (let i = 0; i < 3; i++) { const r = w.r - i * .55; if (r > 0) { g.strokeStyle = "rgba(255,250,220," + Math.max(0, 1 - r / (w.max + 1.5)) + ")"; g.lineWidth = (8 - i * 2) * cam.z; g.beginPath(); g.arc(sx(w.x), sy(w.y), r * u, 0, TAU); g.stroke(); } }
  for (const b of bits) { g.globalAlpha = Math.min(1, b.l * 1.8); g.fillStyle = b.c; const X = sx(b.x), Y = sy(b.y), r = b.r * u; if (b.w) { const c = Math.cos(b.a) * r, s = Math.sin(b.a) * r, k = b.w === 2 ? .26 : .8; g.beginPath(); g.moveTo(X - c - s * k, Y - s + c * k); g.lineTo(X + c - s * k, Y + s + c * k); g.lineTo(X + c + s * k, Y + s - c * k); g.lineTo(X - c + s * k, Y - s - c * k); g.fill(); } else { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  for (const f of flashes) { const k = f.l / .15, X = sx(f.x), Y = sy(f.y), r = f.s * u * (.55 + k * .9); g.globalAlpha = 1 - k; g.save(); g.translate(X, Y); g.rotate(f.a); g.fillStyle = "#fff6c9"; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = i % 2 ? r * .42 : r * (1 + (i % 4 ? .25 : 0)); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore();  g.strokeStyle = "#fff"; g.lineWidth = 5 * (1 - k); g.beginPath(); g.arc(X, Y, f.s * u * (.6 + k * 1.7), 0, TAU); g.stroke(); } g.globalAlpha = 1;
  if (gold > .88) { g.fillStyle = "rgba(255,246,205," + (gold - .88) * 3.4 + ")"; g.fillRect(-20, -20, W + 40, H + 40); }
  if (!window.fling.clean) for (const p of pops) { const k = p.l / .9, z = pow(Math.min(1, p.pop * 5)); g.globalAlpha = Math.min(1, (1 - k) * 2.6); text("+" + p.n, sx(p.x), sy(p.y) - 26 - p.l * 70, 34, "center", p.c, 700, 0, p.s * z / 34); } g.globalAlpha = 1; g.restore(); if (!window.fling.clean) hud(now);
}
function hud(now) {
  const cx = W / 2, bw = Math.min(340, W - 60), up = H > W, L = LEVELS[level];
  if (mode === "title") { const y = Math.min(H * .2, groundY - 330); text(T.name, cx, y, Math.min(68, W * .105)); text(T.how, cx, y + 58, 26, "center", "#ffe27a", 700, W - 40); text(T.sub, cx, y + 94, 20, "center", "#fff", 600, W - 40); button(T.start, cx, y + 164, bw * .8, 62, () => { mode = "map"; }, true, 25); }
  else if (mode === "map") { shade(.45); text(T.map, cx, up ? H * .11 : 46, 34); const n = up ? 3 : 5, s = Math.min(up ? 104 : 92, (W - 60) / n), top = up ? H * .17 : 84, open = reached(); for (let i = 0; i < LEVELS.length; i++) { const x = cx + (i % n - (n - 1) / 2) * s * 1.16, y = top + s / 2 + Math.floor(i / n) * s * 1.28, ok = i <= open; g.globalAlpha = ok ? 1 : .45; if (ok) button(String(i + 1), x, y, s, s * .86, () => play(i), i === open && !save[i], 30); else { g.fillStyle = "#fdf6e6"; round(x - s / 2, y - s * .43, s, s * .86, 22); g.fill(); g.font = "700 28px " + FONT; g.textAlign = "center"; g.fillStyle = "#1c2240"; g.fillText(String(i + 1), x, y); } if (LEVELS[i].smash) stampFlat("brick", x + s * .3, y - s * .27, 24); g.globalAlpha = 1; for (let q = 0; q < 3; q++) star(x + (q - 1) * s * .26, y + s * .46, s * .115, (save[i] || 0) > q); } }
  else {
    text(T.level.replace("{n}", level + 1), 20, 32, 22, "left", "#fff"); icon(W - 90, 36, () => { g.beginPath(); g.arc(0, 0, 9.5, -.3, 4.6); g.stroke(); g.beginPath(); g.moveTo(-6, -13); g.lineTo(0, -9); g.lineTo(-5, -3); g.stroke(); }, () => play(level)); icon(W - 146, 36, () => { for (const [a, b] of [[-8, -8], [2, -8], [-8, 2], [2, 2]]) { round(a, b, 7, 7, 2); g.fill(); } }, () => { mode = "map"; });
    if (mode === "play") {
      const w = 148, k = Math.min(1, bar); g.fillStyle = "rgba(38,46,60,.55)"; round(18, 52, w, 15, 7.5); g.fill(); if (k > .02) { g.fillStyle = k > .9 ? "#ffd23f" : k > .6 ? "#ffb23e" : "#ff8a4c"; round(20, 54, Math.max(11, (w - 4) * k), 11, 5.5); g.fill(); } if (L.smash) { g.fillStyle = "#fff"; g.fillRect(18 + w * L.smash - 1.5, 49, 3, 21); } text(T.wreck + " " + Math.round(k * 100) + "%", 20, 84, 17, "left", "#ffe9c4");
      const top = up ? 108 : 40, sz = 1 + Math.min(.25, (score - shown) / 1800); if (score > 0 || used) digits(Math.round(shown), cx, top, 38, "#fff", sz);
      const age = t - comboAt; if (combo > 2 && age < 1.5) { const z = 1 + Math.max(0, .5 - age * 5), c = combo > 19 ? "#ff6a4d" : combo > 11 ? "#ff9a3c" : "#ffe27a"; g.globalAlpha = Math.min(1, (1.5 - age) * 3); text(T.chain + " ×" + combo, up ? cx : W * .24, up ? top + 48 : H * .39, 40, "center", c, 700, 0, (30 + Math.min(16, combo * .6)) * z / 40); g.globalAlpha = 1; }
      if (praise) { const a = t - praise.t, z = a < .12 ? .4 + a / .12 * .85 : a < .2 ? 1.25 - (a - .12) * 3 : 1; if (a > 1.1) praise = null; else { g.globalAlpha = Math.min(1, (1.1 - a) * 4); g.save(); g.translate(up ? cx : W * .24, up ? top + 106 : H * .255); g.rotate(-.05); text(praise.s, 0, 0, 64, "center", praise.big > 30 ? "#ffd23f" : "#fff3c4", 700, 0, Math.min(W * .12, 48 + Math.min(20, praise.big * .6)) * z / 64); g.restore(); g.globalAlpha = 1; } }
      const k2 = loose ? loose.k : flyer && flyer.k, low = up ? groundY + 58 : Math.min(H - 20, sy(0) + (H - sy(0)) * .55); if (level === 0 && used === 0 && loose && !pull) { const p = (t % 1.8) / 1.8, hx = sx(ANCHOR.x - p * 1.9), hy = sy(ANCHOR.y - 1 - p * .5); g.globalAlpha = p < .85 ? 1 : (1 - p) * 6; ell(hx, hy, 15, 15, 0, "rgba(255,255,255,.35)"); ell(hx, hy, 8, 8, 0, "#fff"); g.globalAlpha = 1; text(T.how, cx, low, 25, "center", "#ffe27a", 700, W - 40); }
      else if (k2 && !cleared) { const fly = flyer && flyer.free && flyer.hops > 0 && !flyer.hit; if (L.smash && !used && loose && !up) text(T.need.replace("{p}", L.smash * 100), cx, 84, 24, "center", "#ffe27a"); if (up) { text(T.kinds[k2][0], cx, low, 22, "center", "#fff"); text(T.tap + T.kinds[k2][1], cx, low + 32, 19, "center", fly ? "#ffe27a" : "#fff4d8", 600, W - 40); if (L.smash) text(T.need.replace("{p}", L.smash * 100), cx, low + 66, 19, "center", "#ffe27a", 700, W - 40); } else text(T.kinds[k2][0] + (zh ? "：" : ": ") + T.tap + T.kinds[k2][1], cx, low, 19, "center", fly ? "#ffe27a" : "#fff4d8", fly ? 700 : 600, W - 40); }
      if (up && level < 2) text(T.turn, cx, H - 70, 18, "center", "#f3cdb4", 600, W - 40);
    } else {
      shade(.42); const e = (now - panelAt) / 1000, y = Math.max(104, H * .24); if (mode === "win") {
        const k = Math.max(0, Math.min(1, (e - .15) / .75)), n = Math.round(score * (1 - Math.pow(1 - k, 3))); if (k > 0 && k < 1 && Math.floor(k * 14) !== tock) { tock = Math.floor(k * 14); note(500 + k * 700, .05, "triangle", .09); } text(T.win[stars - 1], cx, y - 62, 38); digits(n, cx, y - 8, 58, "#ffe27a", k < 1 ? 1 : pow(Math.min(1, (e - .9) * 4))); text(T.wreck + " " + Math.round(wreck * 100) + "%", cx, y + 34, 20, "center", "#ffe9c4", 600);
        for (let i = 0; i < 3; i++) { const on3 = i === 0 || (i === 1 ? wreck >= .6 : extra && extra.spare > 0), a = Math.max(0, Math.min(1, (e - .75 - i * .22) * 5)), on = on3 && a > 0, X = cx + (i - 1) * 104; star(X, y + 78, 25, on, on ? pow(a) : 1); text(T.stars[i], X, y + 116, 15, "center", on3 ? "#fff" : "#c9cfda", 600, 100); }
        const last = level + 1 >= LEVELS.length, left = (team.length || loose) && wreck < .95; if (last) text(T.all, cx, y - 100, 22, "center", "#ffe27a"); button(last ? T.map : T.next, cx, y + 166, bw * .8, 54, nextLevel, true); if (left) button(T.more, cx - bw * .27, y + 228, bw * .5, 46, goOn, false, 17); button(T.again, left ? cx + bw * .27 : cx, y + 228, bw * .5, 46, () => play(level), false, 17);
      } else { text(T.lose, cx, y, 40); if (L.smash) text(T.wreck + " " + Math.round(wreck * 100) + "%", cx, y + 36, 20, "center", "#ffe9c4", 600); button(T.again, cx, y + 88, bw * .8, 58, () => play(level), true); const s = fails[level] > 2 && level + 1 < LEVELS.length; if (s) button(T.skip, cx, y + 156, bw * .8, 50, skip, false, 20); button(T.map, cx, y + (s ? 220 : 156), bw * .6, 46, () => { mode = "map"; }, false, 18); }
    }
  }
  icon(W - 34, 36, () => { g.beginPath(); g.moveTo(-10, -4); g.lineTo(-5, -4); g.lineTo(1, -9); g.lineTo(1, 9); g.lineTo(-5, 4); g.lineTo(-10, 4); g.closePath(); g.fill(); g.lineWidth = 2.4; g.beginPath(); if (mute) { g.moveTo(5, -4); g.lineTo(12, 4); g.moveTo(12, -4); g.lineTo(5, 4); } else { g.arc(1, 0, 7, -.8, .8); g.moveTo(9.6, -7.6); g.arc(1, 0, 11.4, -.72, .72); } g.stroke(); }, () => { mute = !mute; });
}
let bar = 0, tock = -1; function stampFlat(m, x, y, w) { const s = paint(m, .66, .38, 0, 0); g.save(); g.translate(x, y); g.rotate(-.25); g.drawImage(s, -w / 2, -w * .3, w, w * .6); g.restore(); }
function look(d) {
  const up = H > W; let z = 1, p = null, f = flyer && !flyer.gone && flyer.free ? flyer.body.getPosition() : null;
  if (mode === "play" && slowFor > 0 && focus) { z = up ? 1.5 : 1.2; p = focus; } else if (mode === "play" && f && !cleared) { z = up ? 1.3 : 1.05; p = { x: f.x + 1, y: f.y - 1 }; } else if (mode === "play" && punch > .02 && focus) p = focus;
  const k = 1 - Math.exp(-(slowFor > 0 ? 7 : 3.4) * d); cam.b = (cam.b || 1) + (z - (cam.b || 1)) * k; cam.z = cam.b * (1 + punch); const room = V.w * (1 - 1 / cam.z) / 2, tx = p ? Math.max(-room, Math.min(room, p.x - V.x - V.w / 2)) : 0, see = groundY / (ppm * cam.z), ty = p ? Math.max(0, p.y + 1.6 - see) : 0; cam.x += (tx - cam.x) * k; cam.x = Math.max(-room - .01, Math.min(room + .01, cam.x)); cam.y += (ty - cam.y) * (1 - Math.exp(-6 * d));
}
/* one frame of things that run on the real clock, not on the slowed-down one */
function lively(d, now) {
  shake *= Math.exp(-6.5 * d); punch *= Math.exp(-7 * d); if (gold > 0) gold -= d / 1.7; bar += (wreck - bar) * (1 - Math.exp(-7 * d)); shown += (score - shown) * (1 - Math.exp(-9 * d)); if (score - shown < 1) shown = score;
  for (const f of flashes) f.l += d; flashes = flashes.filter((f) => f.l < .15); for (const p of pops) { p.l += d; p.pop += d; } pops = pops.filter((p) => p.l < .9);
  while (queue.length > 30) { const a = queue.shift(); queue[0].n += a.n; }
  if (queue.length && now >= popAt) { if (now - popAt > 500) popN = 0; const q = queue.shift(); popAt = now + Math.max(26, 85 - queue.length * 4); popN++; const near = pops.find((p) => p.l < .5 && p.n < 2000 && q.n < 2000 && Math.hypot(p.x - q.x, p.y - q.y) < 1.5); if (near) { near.n += q.n; near.l = Math.min(near.l, .1); near.pop = 0; near.s = Math.min(40, 21 + Math.sqrt(near.n) * .62); near.c = near.n >= 400 ? "#ffd23f" : "#ffe9a8"; } else pops.push({ pop: 0,  x: q.x + (Math.random() - .5) * .5, y: q.y + .3, n: q.n, l: 0, s: q.n >= 2000 ? 46 : q.n >= 500 ? 33 : q.n >= 200 ? 26 : 21, c: q.m === "fruit" ? "#ffb23e" : q.n >= 400 ? "#ffd23f" : q.n >= 150 ? "#ffe9a8" : "#fff" }); if (pops.length > 7) pops.shift(); note(560 * Math.pow(1.045, Math.min(popN, 28)), .06, "triangle", .075); }
}
const STEP = 1 / 60; const ready = size; size = () => { ready(); fresh(); }; removeEventListener("resize", ready); addEventListener("resize", () => size()); size();
load(0); let last = 0, acc = 0, pace = 1;
function loop(n) {
  let d = Math.min(.05, (n - last) / 1000 || 0); last = n; look(d); lively(d, n); let to = 1; if (freeze > 0) { freeze -= d; to = pace = .02; } else if (slowFor > 0) { slowFor -= d; to = slowTo; } pace += (to - pace) * (1 - Math.exp(-(to < pace ? 40 : 7) * d)); if (freeze <= 0 && pace < .1) pace = to;
  acc += d * pace; let c = 0; while (acc >= STEP) { step(STEP); acc -= STEP; if (++c > 3) { acc = 0; break; } } mix = Math.min(1, acc / STEP); draw(d); bgm(ac, "fifties", mute ? 0 : .38); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.fling = { get state() { return { mode, level, fruits: fruits.filter((f) => !f.gone).length, team: team.join(""), now: loose ? loose.k : null, wait: loose && loose.wait, flying: !!flyer, stars, score, combo, wreck, bodies: items.length + pieces.length, pieces: pieces.length, pace, slow: slowFor, anchor: [sx(ANCHOR.x) / S, sy(ANCHOR.y) / S], ppm: ppm * cam.z / S, btn: btn.map((b) => [(b.x + b.w / 2) / S, (b.y + b.h / 2) / S]) }; },
  bench(i, [a, p, tap]) { play(i); cam.b = 1; const S1 = [], S2 = []; let n = 1e6, k = 0, c = 0, peak = 0; const real = performance.now.bind(performance); while (loose.wait > 0) step(STEP); fling(-Math.cos(a) * p, -Math.sin(a) * p); const taps = [...tap]; while (k++ < 210) { const t0 = real(); look(STEP); lively(STEP, real()); if (taps.length && flyer && t - flyer.born > taps[0]) { taps.shift(); ability(); } step(STEP); const t1 = real(); draw(STEP); const t2 = real(); S1.push(t1 - t0); S2.push(t2 - t1); peak = Math.max(peak, items.length + pieces.length); } const f = (x) => { x.sort((q, w) => q - w); return [x[x.length >> 1], x[Math.floor(x.length * .95)], x[x.length - 1]].map((v) => +v.toFixed(1)); }; return { physics: f(S1), drawing: f(S2), both95: f(S1.map((v, i) => v + S2[i]))[1], bodies: peak }; },
  /* used by the level test: plays a list of shots without drawing */
  trial(i, shots) { quiet = true; play(i); let n = 0, top = 0, w = 0; const list = []; const run = (s) => { for (let k = 0; k < s * 60; k++) step(STEP); }; for (const [a, p, tap] of shots) { w = 0; while (!(loose && loose.wait <= 0) && mode === "play" && !cleared && w++ < 1000) step(STEP); if (mode !== "play" || cleared) break; n++; const b = wreck; fling(-Math.cos(a) * p, -Math.sin(a) * p); let c = 0; for (const q of tap) { while (flyer && t - flyer.born < q && c++ < 700) step(STEP); ability(); } w = 0; while (mode === "play" && flyer && !cleared && w++ < 1200) step(STEP); top = Math.max(top, combo); list.push(Math.round((wreck - b) * 100)); } w = 0; while (mode === "play" && (cleared || !loose) && w++ < 1200) step(STEP); const r = { mode, left: fruits.filter((f) => !f.gone).length, n, stars, wreck, score, top, list }; quiet = false; shown = score; bar = wreck; return r; } };
