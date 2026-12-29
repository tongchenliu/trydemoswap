import { K, INK, TAU, face0, head } from "./head.js";
/* 狐猴叠罗汉 / Lemur Pile: one tap lets go, the tower grows. World: x to the right, y up, U pixels are one metre. */
const cv = document.getElementById("c"), g = cv.getContext("2d", { alpha: false }), U = 74, zh = /^zh/i.test(navigator.language || "");
let W = 420, H = 860, S = 1, R = 1, wide = false, sharp = 2, slow = 0, poster = false;
const FONT = '"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const T = zh ? {
  name: "狐猴叠罗汉", how: "点一下，松手落下", start: "点一下开始", m: "米", best: "最高", centre: "正中间！", edge: "好险！", miss: "哎呀！", tip: "歪倒啦！", rec: "新纪录！", again: "点一下再来",
  place: ["", "爬上树冠", "钻进云里", "夜空里", "到太空了", "更远的太空"], near: ["", "树冠", "云里", "夜空", "太空", "更远的太空"], more: "再高 {n} 米就到{p}", got: "叠了 {n} 只狐猴", longest: "最长连中：",
  epic: ["", "", "二连正中", "步步登高", "稳如泰山", "直上青云", "一柱擎天", "一柱擎天", "手可摘星", "手可摘星", "天外有猴"], stand: "塔站直了", fever: "全员来劲！随便点，都稳", life: "多一颗心", other: "往另一边放，能扶正",
  wind: "起风了", bird: "小鸟来歇脚", star: "流星！下一只稳稳的", cloud: "云朵扶了一把", paused: "点一下继续",
  who: { indri: "大狐猴：又大又沉，头顶宽", mouse: "鼠狐猴：小不点，荡得快", sifaka: "冕狐猴：困了，老点头", red: "红领狐猴：抱得紧，能扶正", aye: "指猴：荡到头会停一下" },
} : {
  name: "Lemur Pile", how: "Tap to let go", start: "Tap to start", m: "m", best: "Best", centre: "Dead centre!", edge: "Phew!", miss: "Oops!", tip: "Whoa, timber!", rec: "New best!", again: "Tap to play again",
  place: ["", "Into the treetops", "Into the clouds", "The night sky", "Outer space", "Deeper space"], near: ["", "the treetops", "the clouds", "the night sky", "space", "deeper space"], more: "{n} m more to {p}", got: "{n} lemurs in the pile", longest: "Longest run: ",
  epic: ["", "", "Two in a row", "Step by step", "Steady as a rock", "Into the blue", "Pillar of the sky", "Pillar of the sky", "Touching stars", "Touching stars", "Beyond the sky"], stand: "Standing tall again", fever: "Fever! Tap away, they all hold", life: "One more heart", other: "Drop on the other side to straighten up",
  wind: "Here comes the wind", bird: "A bird takes a rest", star: "Shooting star! The next one is safe", cloud: "A cloud lends a hand", paused: "Tap to go on",
  who: { indri: "Indri: big, heavy, wide head", mouse: "Mouse lemur: tiny and quick", sifaka: "Sifaka: sleepy, keeps nodding", red: "Red ruffed: hugs tight, steadies the pile", aye: "Aye-aye: hangs on at each end" },
};
/* s: size; m: weight; w: speed of the swing */
const SP = {
  ring: { s: 1, m: 1, w: 1, tail: 1, k: { b: "#9a949d", d: "#5a545e", a: "#fdf3e2", e: "#f59a1e", m: "#2d2832", r1: "#fdf3e2", r2: "#35303b", ear: "#f59a94", hair: "#8d8791" } },
  red: { s: 1.06, m: .8, w: 1, tail: 2, k: { b: "#c9572f", d: "#33211f", a: "#f7d9bd", e: "#f2c53d", m: "#2b1d1f", r1: "#33211f", r2: "#33211f", ear: "#e79c7c", hair: "#a03f20" } },
  sifaka: { s: 1.12, m: 1, w: .84, tail: 2, k: { b: "#fbf5e8", d: "#4e3d39", a: "#fffdf6", e: "#e9b22a", m: "#3a3036", r1: "#f3ead6", r2: "#f3ead6", ear: "#d99a8d", hair: "#6d4027" } },
  indri: { s: 1.42, m: 1.5, w: .9, tail: 0, k: { b: "#2f2c36", d: "#1f1d25", a: "#f2eee4", e: "#a9c94a", m: "#1d1b22", r1: "#fff", r2: "#fff", ear: "#4a4552", hair: "#23212a" } },
  mouse: { s: .62, m: .5, w: 1.18, tail: 2, k: { b: "#b98a5a", d: "#76512f", a: "#fff0d8", e: "#8a4a1a", m: "#7a5433", r1: "#94693f", r2: "#94693f", ear: "#f2b49c", hair: "#a2764a" } },
  aye: { s: 1.02, m: 1, w: .96, tail: 2, k: { b: "#4a3f45", d: "#2a2328", a: "#b7a79b", e: "#ff9d2e", m: "#2b2429", r1: "#3a3036", r2: "#3a3036", ear: "#8e7a78", hair: "#e9e0d2" } },
};
const NAMES = Object.keys(SP), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rnd = (a, b) => a + Math.random() * (b - a), mix = (a, b, u) => a + (b - a) * u;
function size() { const w = innerWidth || 390, h = innerHeight || 844, d = Math.min(devicePixelRatio || 1, sharp); S = Math.max(420 / w, (w > h * 1.05 ? 740 : 640) / h); W = w * S; H = h * S; wide = W > H * 1.05; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const r = cv.width / W; if (Math.abs(r - R) > .01) { R = r; pics = {}; } }

/* ---------- sound ---------- */
let ac = null, mute = false, nb = null, quiet = false;
function wake() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { } }
function note(f, t, type, v, to, wait) { if (mute || quiet || !ac) return; const o = ac.createOscillator(), k = ac.createGain(), n = ac.currentTime + (wait || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t); k.gain.setValueAtTime(.0001, n); k.gain.linearRampToValueAtTime(v || .1, n + .006); k.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(k); k.connect(ac.destination); o.start(n); o.stop(n + t + .02); }
function hiss(v, f, t, type, wait) { if (mute || quiet || !ac) return; if (!nb) { nb = ac.createBuffer(1, Math.floor(ac.sampleRate * .5), ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), k = ac.createGain(), n = ac.currentTime + (wait || 0); s.buffer = nb; q.type = type || "lowpass"; q.frequency.value = f; k.gain.setValueAtTime(v, n); k.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(q); q.connect(k); k.connect(ac.destination); s.start(n); s.stop(n + t + .02); }
function buzz(m) { try { if (!mute && navigator.vibrate) navigator.vibrate(m); } catch (e) { } }
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
function chime(n) { const a = SCALE[Math.min(n - 1, 14)], f = 523.25 * Math.pow(2, a / 12); note(f, .36, "triangle", .17); note(f * 2, .28, "sine", .07); if (n > 2) note(f * Math.pow(2, (a % 12 === 11 || a % 12 === 2 ? 3 : 4) / 12), .3, "sine", .06); if (n > 5) note(f * 1.4983, .3, "sine", .05); }
function yips(n, base) { for (let i = 0; i < n; i++) { const f = base * rnd(.9, 1.25); note(f, .1, "triangle", .035, f * 1.5, .06 + i * .055 + rnd(0, .02)); } }
const VOICE = { indri() { note(392, .7, "triangle", .1, 523, .05); note(784, .6, "sine", .04, 1046, .1); }, mouse() { note(1500, .09, "sine", .07, 2100, .03); note(1800, .09, "sine", .06, 2400, .13); }, sifaka() { note(300, .5, "sine", .07, 210, .08); }, red() { [0, .08, .16].forEach((w) => note(620, .07, "square", .025, 500, w)); }, aye() { note(900, .16, "sine", .05, 520, .05); }, ring() { note(700, .1, "triangle", .06, 960, .04); } };

/* ---------- state ---------- */
let mode = "title", t = 0, paused = false, A = [], Q = [], P = [], msg = [], hang = null, drop = null, wait = 0, high = 0, cam = 0, cx = 0, lean = 0, leanS = 0, wob = 0, ph = 0, run = 0, hand = 0, fever = 0, hearts = 3, top = 0, epic = null, ban = null, shake = 0, stop = 0, punch = 0, flash = 0, over = 0, count = 0, place = 0, ev = null, evIn = 0, wish = false, bird = null, wind = 0, recd = false, tapped = false, known = {}, told = false, heap = [], fall = null, meteor = null, puff = null, warnT = 0, isBest = false, before = 0;
let best = 0; try { best = +localStorage.getItem("pile.best") || 0; mute = localStorage.getItem("pile.mute") === "1"; } catch (e) { }
const PL = [0, 9, 21, 34, 50, 72], metres = () => high / U, placeOf = (m) => { let i = 0; while (i < 5 && m >= PL[i + 1]) i++; return i; };
const one = (sp) => ({ sp, h: SP[sp].s * U, y: 0, off: 0, sq: 0, sv: 0, hit: -1, hitV: 0, cheer: 0, fear: 0, side: Math.random() < .5 ? -1 : 1, seed: rnd(0, 9), helm: false, x: 0, tx: 0 });
function begin() {
  A = []; Q = []; P = []; msg = []; drop = null; lean = leanS = wob = run = hand = fever = top = shake = stop = punch = flash = wind = count = place = 0; hearts = 3; epic = ban = ev = bird = meteor = puff = fall = null; wish = recd = tapped = told = isBest = false; heap = []; cx = 0; ph = 0; evIn = 6;
  const a = one("ring"); A.push(a); high = a.h; count = 1; cam = 0; before = best; next();
}
const last = () => A[A.length - 1];
/* what comes next depends on where we are */
function choose() {
  const n = A.length, p = placeOf(metres()); if (fever > 0) return "ring"; if (n < 4) return "ring"; if (n === 4) return "red"; if (n === 7) return "mouse"; if (n === 11) return "indri"; if (n === 15) return "sifaka";
  const bag = [["ring", "ring", "red", "mouse"], ["ring", "ring", "red", "mouse", "sifaka", "indri"], ["ring", "red", "sifaka", "indri", "mouse"], ["aye", "aye", "ring", "mouse", "sifaka", "red"], NAMES, NAMES][p]; return bag[Math.floor(Math.random() * bag.length)];
}
function next() {
  const sp = choose(), m = metres(), from = hang ? -hang.from : -1; hang = { sp, a: 0, from, side: Math.random() < .5 ? -1 : 1, seed: rnd(0, 9), T: (1.62 + 1.55 * Math.exp(-m / 30) - .3 * clamp((m - 60) / 100, 0, 1)) / SP[sp].w, A: Math.min(W / 2 - 30 - 26 * SP[sp].s, 118 + 50 * (1 - Math.exp(-m / 26))), helm: placeOf(m) > 3 }; ph = from * Math.PI / 2; if (fever > 0) hang.T = 1.25;
  if (sp !== "ring" && !known[sp] && mode === "play") { known[sp] = 1; hang.tag = 2.6; }
}
const swingX = () => { const s = Math.sin(ph); return hang.A * (hang.sp === "aye" ? clamp(s * 1.42, -1, 1) : s) + cx + wind * 30; };
/* the pile bends most at the top; i counts from the bottom */
function bend(i) { const w = clamp(1 - (A.length - 1 - i) / 9, 0, 1); return w; }
const swayAmp = () => 3 + 13 * (1 - Math.exp(-metres() / 42)) + wob;
function posX(i) { const w = bend(i), k = Math.min(1, A.length / 7), nod = i === A.length - 1 && A[i].sp === "sifaka" ? Math.sin(t * 2.1) * 9 : 0; return A[i].x + (leanS * 82 + wind * 14) * w * w * (.35 + .65 * k) + Math.sin(t * 1.9 - (A.length - 1 - i) * .16) * swayAmp() * Math.pow(w, 1.5) * k + nod; }
const topX = () => posX(A.length - 1);
const zone = () => 21 * SP[last().sp].s + 21 * SP[hang ? hang.sp : drop.sp].s, CENTRE = 14;

function tap() {
  if (paused) { paused = false; return; }
  if (mode === "title") { mode = "play"; chime(1); chime(3); return; }
  if (mode === "over") { if (t - over > .55) { begin(); mode = "play"; note(520, .16, "triangle", .12, 900); } return; }
  if (mode !== "play") return;
  if (!hang || hang.a < .1) { if (fever > 0) tapped = true; return; }
  let d = swingX() - topX(); const z = zone(); if (fever > 0) d = 0; else if (wish) { if (Math.abs(d) < z + 10) d = 0; }
  drop = { sp: hang.sp, d, a: 0, y0: hangY(), side: hang.side, seed: hang.seed, helm: hang.helm, x0: swingX() - topX(), L: fever > 0 ? .13 : placeOf(metres()) > 3 ? .36 : .27, v: Math.cos(ph) * hang.A * TAU / hang.T }; hang.gone = 1; const h = hang; hang = null; drop.from = h.from; vine = { x: swingX0(h), a: 0, from: h }; note(760, .2, "sine", .07, 300); hiss(.05, 2600, .1, "highpass");
}
let vine = null; const swingX0 = (h) => h.A * Math.sin(ph) + cx + wind * 30;
/* ---------- landing ---------- */
function land() {
  const d = drop.d, z = zone(), sp = drop.sp, q = SP[sp], below = last(), ad = Math.abs(d), centred = ad <= CENTRE + (sp === "indri" || below.sp === "indri" ? 3 : 0), x = topX(), yy = high;
  if (ad > z + 10) return missed(d, z);
  const a = one(sp); a.side = drop.side; a.seed = drop.seed; a.helm = drop.helm; a.y = high; a.off = centred ? 0 : clamp(d, -z, z); a.x = below.x + a.off; a.tx = below.x + a.off * .4; A.push(a); high += a.h; count++; const wished = wish; wish = false; if (meteor) meteor.used = true;
  if (bird && bird.on) { bird.on = false; bird.vx = rnd(120, 200) * (Math.random() < .5 ? -1 : 1); bird.vy = 260; note(1100, .12, "square", .04, 1700); for (let i = 0; i < 6; i++) P.push(bit(x, yy + 20, "#4aa3df", 5, 160)); }
  /* everyone below feels it, one after the other */
  const f = q.m * (centred ? .3 : .24); for (let i = A.length - 1, k = 0; i >= 0 && k < 12; i--, k++) { A[i].hit = k * .034; A[i].hitV = (k ? f : .5) * Math.pow(.84, k); if (centred) A[i].cheer = Math.max(A[i].cheer, .55 + k * .03 + (run > 3 ? .35 : 0)); else if (ad > z * .72) A[i].fear = .8; }
  hiss(.2 + q.m * .16, 420 + 260 / q.m, .17); note(150 / q.m, .15, "sine", .14 * q.m, 60); VOICE[sp](); shake = Math.max(shake, 2 + q.m * 3); dust(x, yy, centred ? "#ffe9a8" : "#ffffff", centred ? 14 : 7, centred ? 220 : 120);
  if (sp === "red") lean *= .62; if (sp === "indri") { shake = 11; wob += 4; buzz(40); }
  if (centred) {
    run++; if (fever <= 0) hand++; lean *= .58; wob *= .5; stop = run > 2 ? .07 : .045; punch = Math.min(1, .3 + run * .07); shake = Math.max(shake, 4 + Math.min(run, 8)); chime(run); buzz(run > 4 ? 40 : 22); yips(Math.min(2 + run, 6), 620); ring(x, yy, run); if (run > top) top = run;
    if (run === 1) say(T.centre, x + 70, yy + 34, "#ffe27a", 24); else glory(run);
    if (run === 3 && fever <= 0) { lean = 0; wob = 0; sub = T.stand; note(392, .5, "triangle", .08, 784, .12); }
    if (run === 8 && hearts < 5) { hearts++; sub = T.life; heartPop = 1; }
    if (hand === 5 && fever <= 0) { fever = 9; hand = 0; sub = T.fever; lean = 0; wob = 0; flash = .5;[0, 4, 7, 12, 16].forEach((n, i) => note(392 * Math.pow(2, n / 12), .3, "triangle", .1, 0, .1 + i * .06)); }
  } else {
    run = 0; hand = 0; const u = Math.min(1.2, ad / z), dir = Math.sign(d); lean = lean * .9 + dir * Math.pow(u, 1.25) * .42 * q.m; wob = Math.min(16, wob + u * 7); buzz(14);
    if (ad > z * .72) { say(T.edge, x + dir * 60, yy + SP[sp].s * U + 34, "#ffd0a8", 24); a.edge = 1; a.edgeD = dir; note(520, .1, "square", .035, 300); note(430, .12, "square", .035, 640, .12); } else if (!wished) note(330, .12, "triangle", .07, 420, .02);
  }
  if (fever > 0) { fever--; if (fever === 0) hand = 0; }
  if (Math.abs(lean) > 1) { tipOver(); return; }
  if (Math.abs(lean) > .6 && !told) { told = true; ban = { s: T.other, l: 2.6, small: 1 }; }
  if (!recd && before > 3 && metres() > before) { recd = true; ban = { s: T.rec, l: 2.2, c: "#ffd24a" }; confetti(x, yy + 60, 40);[0, 4, 7, 12, 7, 12, 16].forEach((n, i) => note(523 * Math.pow(2, n / 12), .22, "triangle", .1, 0, i * .08)); }
  const p = placeOf(metres()); if (p !== place) { place = p; ban = { s: T.place[p], l: 2.4 };[0, 5, 9, 12].forEach((n, i) => note(330 * Math.pow(2, n / 12), .3, "triangle", .09, 0, i * .1)); }
  events(); wait = fever > 0 ? .02 : .16;
}
let sub = "", heartPop = 0;
function lose() { hearts--; run = 0; hand = 0; fever = 0; heartPop = -1; shake = 12; stop = .06; note(330, .4, "sawtooth", .05, 90); hiss(.3, 500, .25); buzz([30, 40, 60]); }
/* it slips past: bonk, tumble, and a leaf opens */
function missed(d, z) {
  const x = topX() + d, side = Math.sign(d), near = Math.abs(d) < z + 46; Q.push(body(drop.sp, x, high - (near ? 0 : 20), side * (near ? 150 : 30), near ? 260 : -200, side * (near ? 7 : 3), drop.helm)); if (near) { hiss(.35, 900, .12); last().hit = 0; last().hitV = .3; lean = clamp(lean + side * .12, -1, 1); wob = Math.min(16, wob + 5); }
  say(T.miss, x + side * 30, high + 120, "#ffb3a8", 26); lose(); A.slice(-7).forEach((a) => (a.fear = 1.1)); if (hearts <= 0) { topple(side); return; } wait = .75;
}
/* leaned too far: the top ones slide off, the rest stands straight again */
function tipOver() {
  const side = Math.sign(lean), n = Math.min(3, A.length - 1); say(T.tip, topX() + side * 30, high + 60, "#ffb3a8", 28); for (let k = 0; k < n; k++) { const i = A.length - 1, a = A[i]; Q.push(body(a.sp, posX(i), a.y, side * rnd(150, 260), rnd(160, 330), side * rnd(3, 7), a.helm)); high -= a.h; A.pop(); }
  lose(); lean = 0; wob = 6; A.slice(-7).forEach((a) => (a.fear = 1)); if (hearts <= 0) { topple(side); return; } wait = .85;
}
const body = (sp, x, y, vx, vy, vr, helm) => ({ sp, x, y, vx, vy, rot: 0, vr, a: 0, leaf: false, helm, seed: rnd(0, 9), side: 1 });
function topple(side) {
  mode = "fall"; over = 0; ev = null; bird = null; wind = 0; const n = A.length, from = Math.max(0, n - 11); fall = { a: 0, L: clamp(1.1 + metres() * .03, 1.2, 2.4), h: cam, m: metres(), c: count };
  for (let i = n - 1; i >= from; i--) { const u = (i - from) / 10, a = A[i]; Q.push(body(a.sp, posX(i), a.y, side * rnd(20, 60 + 230 * u) + rnd(-50, 50), rnd(60, 300), rnd(-7, 7), a.helm)); const k = i - from, z = Q[Q.length - 1]; z.tx = ((k * 0.382 + .11) % 1 - .5) * Math.min(W - 90, 560); z.ty = anchor() - H * (.86 - (k + .5) / Math.max(5, n - from) * .62); }
  const m = metres(); isBest = m > best + .001; if (isBest) { best = Math.round(m * 10) / 10; try { localStorage.setItem("pile.best", best); } catch (e) { } }
  fall.kinds = A.slice(-10).map((a) => a.sp); A = []; hang = null; drop = null; shake = 18; stop = .12; hiss(.5, 340, .6);[0, .12, .24, .36, .5].forEach((w, i) => note(760 - i * 110, .16, "triangle", .06, 420 - i * 60, w));
}
/* ---------- small surprises ---------- */
function events() {
  if (fever > 0 || --evIn > 0 || A.length < 8) return; const p = placeOf(metres()), r = Math.random(); evIn = 4 + Math.floor(Math.random() * 4);
  if (p <= 0) { if (r < .5) callBird(); } else if (p === 1) r < .5 ? callBird() : blow(); else if (p === 2) r < .4 ? blow() : r < .65 && Math.abs(lean) > .15 ? cushion() : callBird(); else if (p === 3) r < .5 ? shoot() : r < .8 ? callBird() : blow(); else r < .75 ? shoot() : 0;
}
function blow() { ev = { k: "wind", n: 4, dir: Math.random() < .5 ? -1 : 1 }; ban = { s: T.wind, l: 1.6, small: 1 }; hiss(.12, 900, .5, "bandpass"); hiss(.1, 700, .5, "bandpass", .3); }
function callBird() { if (bird) return; const s = Math.random() < .5 ? -1 : 1; bird = { x: cx + s * (W / 2 + 40), y: high + 190, s, on: false, coming: true, a: 0 }; ban = { s: T.bird, l: 1.5, small: 1 }; note(1300, .1, "sine", .05, 1700); note(1500, .1, "sine", .05, 1900, .14); }
function shoot() { meteor = { a: 0, x: cx - W * .5, y: high + H * .36, used: false }; wish = true; ban = { s: T.star, l: 2, small: 1, c: "#bff3ff" };[0, 7, 12, 19].forEach((n, i) => note(880 * Math.pow(2, n / 12), .3, "sine", .05, 0, i * .07)); }
function cushion() { puff = { a: 0, y: high - 50 }; lean = 0; wob = 0; ban = { s: T.cloud, l: 1.6, small: 1 }; hiss(.14, 500, .4); }
/* ---------- bits and words ---------- */
const bit = (x, y, c, r, v) => { const a = rnd(0, TAU), s = v * rnd(.3, 1.2); return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .8 + 60, l: rnd(.5, .9), c, r: rnd(.5, 1.2) * r }; };
function dust(x, y, c, n, v) { for (let i = 0; i < n; i++) P.push(bit(x, y, c, 4, v)); }
function ring(x, y, n) { P.push({ ring: 1, x, y: y + 6, l: .42, L: .42, r: 40 + Math.min(n, 9) * 12, c: "#ffe27a" }); }
function confetti(x, y, n) { for (let i = 0; i < n; i++) { const b = bit(x, y, ["#ff6f61", "#ffd24a", "#5fd0c5", "#7fb8ff", "#ff9fd0"][i % 5], 5, 420); b.sq = 1; b.l = rnd(1, 1.7); P.push(b); } }
function say(s, x, y, c, px) { msg.push({ s, x, y, l: 1, c, px }); }
function glory(n) { epic = { n, a: 0, L: 1.05 + Math.min(n, 10) * .12, s: T.epic[Math.min(n, 10)] + (n < 3 ? "" : zh ? "·" + (NUM[n] || n) : " ×" + n) }; sub = ""; if (n < 3) return; const f = 330 * Math.pow(2, Math.min(n - 3, 9) * 2 / 12); [0, 7, 12, 16, 19].forEach((q, i) => note(f * Math.pow(2, q / 12), .32, "triangle", .07, 0, i * .045)); note(98, .8, "sine", .17, 65); if (n > 5) { stop = Math.max(stop, fever > 0 ? .06 : .13); hiss(.3, 2400, .3); } dust(topX(), high - 20, EC[lev(n)][1], 10 + Math.min(n, 12) * 2, 260 + Math.min(n, 12) * 18); }
const NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"];
const EC = [["#ffffff", "#8fe3ff"], ["#ffffff", "#9be08a"], ["#fff3b8", "#ff9d3c"], ["#fffbe0", "#ffb400"], ["#ffe3ff", "#b566ff"], ["#ffffff", "#ff5c8a"]], lev = (n) => (n < 4 ? 0 : n < 5 ? 1 : n < 6 ? 2 : n < 8 ? 3 : n < 10 ? 4 : 5);

/* ---------- one step ---------- */
const anchor = () => H * (wide ? .61 : .575), hangY = () => cam + anchor() - H * (wide ? .3 : .26);
function step(dt) {
  t += dt; K.t = t; shake *= Math.exp(-8 * dt); punch = Math.max(0, punch - dt * 3); flash = Math.max(0, flash - dt * 1.6); heartPop *= Math.exp(-4 * dt);
  if (epic && (epic.a += dt) > epic.L) { epic = null; sub = ""; } if (ban && (ban.l -= dt) < 0) ban = null;
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; if ((p.l -= dt) <= 0) { P.splice(i, 1); continue; } if (!p.ring) { p.vy -= (p.sq ? 380 : 520) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.sq) { p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; } } }
  for (let i = msg.length - 1; i >= 0; i--) if ((msg[i].l -= dt * .95) < 0) msg.splice(i, 1);
  for (let i = Math.max(0, A.length - 16); i < A.length; i++) { const a = A[i]; if (a.hit >= 0 && (a.hit -= dt) < 0) a.sv += a.hitV * 19; a.sv += (-a.sq * 430 - a.sv * 15) * dt; a.sq += a.sv * dt; a.cheer = Math.max(0, a.cheer - dt); a.fear = Math.max(0, a.fear - dt); if (a.edge) a.edge = Math.max(0, a.edge - dt * 1.7); a.x += (a.tx - a.x) * (1 - Math.exp(-5 * dt)); }
  wob *= Math.exp(-.22 * dt); leanS += (lean - leanS) * (1 - Math.exp(-7 * dt)); const wt = ev && ev.k === "wind" ? ev.dir : 0; wind += (wt - wind) * (1 - Math.exp(-3 * dt)); if (wt && Math.random() < dt * 26) P.push({ x: cx - wt * (W / 2 + 10), y: cam + rnd(-H * .3, H * .45), vx: wt * rnd(420, 700), vy: rnd(20, 120), l: 1.4, c: placeOf(metres()) < 2 ? "#8fbf5a" : "#ffffff", r: rnd(2.5, 5.5) });
  if (vine && (vine.a += dt * 2.6) > 1) vine = null; if (meteor && (meteor.a += dt * .9) > 1) meteor = null; if (puff && (puff.a += dt * .7) > 1) puff = null;
  if (bird) flyBird(dt);
  for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; q.a += dt; const free = mode === "fall"; if (!q.leaf && q.a > (free ? .55 : .5)) { q.leaf = true; if (i % 3 === 0) hiss(.08, 1500, .12); } if (q.leaf) { q.vy += (-(free ? 40 : 190) - q.vy) * (1 - Math.exp(-4 * dt)); q.vx = q.vx * (1 - dt * 1.4) + Math.sin(t * 2.4 + q.seed) * 90 * dt; if (free && q.tx !== undefined) { const e = 1 - Math.exp(-2.6 * dt); q.x += (cx + q.tx - q.x) * e; q.y += (cam + q.ty + Math.sin(t * 2 + q.seed) * 16 - q.y) * e; } q.vr = 0; q.rot = mix(q.rot, Math.sin(t * 2.4 + q.seed) * .22, 1 - Math.exp(-7 * dt)); } else q.vy -= 1250 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; q.x = clamp(q.x, cx - W / 2 + 20, cx + W / 2 - 20); if (!free && q.y < cam - H * .6) Q.splice(i, 1); }
  if (mode === "fall") return falling(dt);
  if (mode === "over") { settle(dt); return; }
  const g0 = Math.max(high, wide ? 130 : 200); cam += (g0 - cam) * (1 - Math.exp(-(fever > 0 ? 9 : 5) * dt)); if (A.length) cx += (last().x - cx) * (1 - Math.exp(-2.4 * dt));
  if (mode === "title") { if (hang) { ph += dt * TAU / 3.4; hang.a += dt; } return; }
  if (Math.abs(lean) > .68 && (warnT -= dt) < 0) { warnT = .5; note(210, .16, "sawtooth", .02, 160); A.slice(-5).forEach((a) => (a.fear = Math.max(a.fear, .55))); }
  if (hang) { hang.a += dt; ph += dt * TAU / hang.T; if (hang.tag) hang.tag = Math.max(0, hang.tag - dt); if (tapped && hang.a > .1) { tapped = false; tap(); } }
  else if (drop) { drop.a += dt; if (drop.a >= drop.L) { land(); drop = null; if (mode === "play" && ev && --ev.n <= 0) ev = null; } }
  else if ((wait -= dt) <= 0) { if (hearts > 0) next(); }
}
function flyBird(dt) {
  bird.a += dt; if (bird.coming) { const tx = topX(), ty = high + 2, k = 1 - Math.exp(-2.6 * dt); bird.x += (tx - bird.x) * k; bird.y += (ty - bird.y) * k; if (Math.hypot(tx - bird.x, ty - bird.y) < 9 && !drop) { bird.coming = false; bird.on = true; wob = Math.min(16, wob + 4); note(1250, .09, "sine", .06, 1600); } if (bird.a > 3.2) { bird.coming = false; bird.vx = 160; bird.vy = 200; } }
  else if (bird.on) { bird.x = topX(); bird.y = high + 2; } else { bird.x += bird.vx * dt; bird.y += bird.vy * dt; bird.vy += 60 * dt; if (bird.y > cam + H) bird = null; }
}
/* down through every place we climbed, and into a heap of leaves */
function falling(dt) {
  const f = fall; f.a += dt; const u = clamp((f.a - .35) / f.L, 0, 1), e = u * u * (3 - 2 * u), to = wide ? 130 : 200, c = mix(f.h, Math.min(f.h, to), e), dy = c - cam; cam = c; for (const q of Q) q.y += dy; for (const p of P) p.y += dy * .6; if (u < 1 && Math.random() < dt * 40) P.push({ x: cx + rnd(-W / 2, W / 2), y: cam - H * .4, vx: 0, vy: 900, l: .5, c: "rgba(255,255,255,.6)", r: 2 });
  if (u >= 1 && !f.done) { f.done = 1; const n = Math.min(10, Math.max(3, f.kinds.length)), slot = [[-66, 0], [66, 0], [-22, 0], [22, 0], [-44, 34], [44, 34], [0, 36], [-22, 70], [22, 70], [0, 104]]; heap = []; for (let i = 0; i < n; i++) heap.push({ sp: f.kinds[i % f.kinds.length], x: slot[i][0] * 1.05 + cx, y: slot[i][1] * .92, wait: i * .075, z: 420, v: 0, sq: 0, sv: 0, down: false, seed: rnd(0, 9), side: i % 2 ? 1 : -1, rot: rnd(-.3, .3) }); Q = []; }
  if (f.done && f.a > f.L + .35 + .95) { mode = "over"; over = t; if (isBest) { confetti(cx, 260, 60);[0, 4, 7, 12, 16].forEach((n, i) => note(523 * Math.pow(2, n / 12), .3, "triangle", .1, 0, i * .09)); } }
  settle(dt);
}
function settle(dt) { for (const h of heap) { if ((h.wait -= dt) > 0) continue; if (!h.down) { h.v += 2600 * dt; h.z -= h.v * dt; if (h.z <= 0) { h.z = 0; h.down = true; h.sv = 7; shake = Math.max(shake, 5); hiss(.22, 600, .14); note(rnd(300, 520), .1, "triangle", .06, 200); for (let i = 0; i < 6; i++) P.push(bit(h.x, h.y + 6, ["#d98f3c", "#b5542c", "#e3b84a"][i % 3], 6, 190)); } } h.sv += (-h.sq * 430 - h.sv * 14) * dt; h.sq += h.sv * dt; } }
