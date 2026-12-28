import { World, Box, Circle, DistanceJoint, RopeJoint } from "planck";
const cv = document.getElementById("c"), g = cv.getContext("2d"), TAU = Math.PI * 2;
let W = 960, H = 600, S = 1, ppm = 50, groundY = 460;
const zh = /^zh/i.test(navigator.language || "");
const T = zh ? { name: "狐猴甩尾巴", how: "往后拉，松手甩出去", turn: "手机横过来，画面更大", sub: "把果子都弄到地上，给小狐猴吃", start: "开始玩", again: "再来一次", skip: "先跳过这关", next: "下一关", map: "选关", win: ["吃饱啦！", "真不错！", "太准了！"], lose: "还差一点点", level: "第 {n} 关", all: "全部通关！", tap: "飞的时候点一下：",
  kinds: { R: ["环尾狐猴", "张开手脚滑翔"], S: ["冕狐猴", "再蹦一次，能蹦好几下"], A: ["指猴", "用长手指勾东西"], I: ["大狐猴", "大吼一声，震飞旁边的东西"] } }
  : { name: "Tail Fling", how: "Pull back, let go, fly", turn: "Turn your phone sideways for a bigger view", sub: "Knock every fruit down for the baby lemurs", start: "Play", again: "Try again", skip: "Skip this level", next: "Next level", map: "Levels", win: ["Yum!", "Nice one!", "Spot on!"], lose: "So close", level: "Level {n}", all: "All levels done!", tap: "Tap while flying: ",
  kinds: { R: ["Ring-tailed lemur", "spread out and glide"], S: ["Sifaka", "hop again, up to three times"], A: ["Aye-aye", "hook things with the long finger"], I: ["Indri", "call so loud that things fly"] } };
const FONT = '"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';

/* ---------- screen: metres, y up, ground at 0 ---------- */
const WIDE = 18.2, ANCHOR = { x: 2.9, y: 3.7 }, PULL = 2.5, SPEED = 6.1;
let cam = { x: 0, y: 0, z: 1 }, V = { x: 0, w: WIDE }, edge = 13;
function size() {
  const w = innerWidth || 960, h = innerHeight || 600, d = Math.min(devicePixelRatio || 1, 2);
  S = Math.max(700 / w, 520 / h); W = w * S; H = h * S; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  V = H > W ? { x: .25, w: Math.max(12.4, edge + .6) - .25 } : { x: 0, w: WIDE }; /* upright phones: as close as the level allows */
  ppm = Math.min(W / V.w, H / 10.6); groundY = H > W ? H * .64 : H - Math.max(58, ppm * 1.25);
}
addEventListener("resize", size); size();
const sx = (x) => (x - V.x - cam.x) * ppm * cam.z + (W - V.w * ppm * cam.z) / 2, sy = (y) => groundY - (y - cam.y) * ppm * cam.z;
const wx = (X) => (X - (W - V.w * ppm * cam.z) / 2) / (ppm * cam.z) + cam.x + V.x, wy = (Y) => (groundY - Y) / (ppm * cam.z) + cam.y;

/* ---------- sound ---------- */
let ac = null, mute = false, nb = null, quiet = false;
function wake() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { } }
function note(f, t, type, v, to, wait) { if (mute || !ac || quiet) return; const o = ac.createOscillator(), k = ac.createGain(), n = ac.currentTime + (wait || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t); k.gain.setValueAtTime(.0001, n); k.gain.exponentialRampToValueAtTime(v || .12, n + .012); k.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(k); k.connect(ac.destination); o.start(n); o.stop(n + t + .02); }
function noise(v, f, t, type) { if (mute || !ac || quiet) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), k = ac.createGain(), n = ac.currentTime; s.buffer = nb; q.type = type || "lowpass"; q.frequency.value = f; k.gain.setValueAtTime(v, n); k.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(q); q.connect(k); k.connect(ac.destination); s.start(n); s.stop(n + t + .02); }
function buzz(ms) { try { if (!mute && !quiet && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

/* ---------- levels ---------- */
const KIND = { R: { r: .42, d: 1.1, b: .15 }, S: { r: .42, d: 1, b: .62 }, A: { r: .4, d: 1.1, b: .1 }, I: { r: .56, d: 1.7, b: .08 } };
const house = (L, x, y, w, h, m) => { const k = m || "wood"; L.box(x - w / 2 + .16, y + h / 2, .3, h, k); L.box(x + w / 2 - .16, y + h / 2, .3, h, k); L.box(x, y + h + .14, w + .3, .28, k); return y + h + .28; };
const LEVELS = [
  { team: "RRR", make(L) { const y = house(L, 11, 0, 2.4, 1.9); L.fruit(11, y); } },
  { team: "RRR", make(L) { let y = house(L, 9.6, 0, 2, 1.7); L.fruit(9.6, y); y = house(L, 13.4, 0, 2, 2.9); L.fruit(13.4, y); } },
  { team: "RRRR", make(L) { let y = house(L, 12, 0, 3, 1.8); L.fruit(12, y); y = house(L, 12, y, 2.3, 1.5); L.fruit(12, y); L.pot(9.3, 0); L.pot(15, 0); } },
  { team: "SSS", make(L) { L.rock(9.6, 1.3, .8, 2.6); let y = house(L, 13, 0, 3.4, 1.5); L.fruit(12.1, y); L.fruit(13.9, y); L.pot(13, y); } },
  { team: "IIR", make(L) { L.box(10.6, 1, .5, 2, "stone"); L.box(14, 1, .5, 2, "stone"); L.box(12.3, 2.2, 4.4, .4, "stone"); L.pot(11.6, 0); L.pot(13, 0); L.fruit(12.3, 2.4); const y = house(L, 12.3, 2.4, 2, 1.3); L.fruit(12.3, y); } },
  { team: "AAA", make(L) { L.rock(13, 2.2, 4, .4); L.rock(13.4, 4.9, 3.2, .4); L.rock(14.9, 3.55, .3, 2.3); L.box(11.7, 3.15, .3, 1.5, "wood"); L.fruit(13, 2.4); L.fruit(14, 2.4); } },
  { team: "RSAR", make(L) { L.rock(11.6, 7.2, 5.6, .35); L.hang(9.6, 7, 2.6); L.hang(11.6, 7, 3.9); L.hang(13.6, 7, 2.2); L.pot(10.6, 0); L.pot(11.6, 0); L.pot(12.6, 0); } },
  { team: "RSIR", make(L) { L.rock(12.6, .9, 5.4, 1.8); let y = house(L, 11.2, 1.8, 1.9, 1.6); L.fruit(11.2, 1.8); y = house(L, 14, 1.8, 1.9, 1.6); L.fruit(14, 1.8); L.box(12.6, y + .14, 4, .28, "wood"); L.pot(11.6, y + .28); L.fruit(12.6, y + .28); L.pot(13.6, y + .28); } },
  { team: "ASRI", make(L) { let y = house(L, 10, 0, 1.8, 2.4); y = house(L, 10, y, 1.5, 1.4); L.fruit(10, 2.68); L.fruit(10, y); L.rock(13.2, 3.9, 1.8, .35); L.hang(12.7, 3.75, 1.3); L.hang(13.7, 3.75, 1.9); L.fruit(13.2, 4.08); y = house(L, 16, 0, 1.7, 2, "stone"); L.fruit(16, y); } },
  { team: "SAIRR", make(L) { L.rock(9, .6, 1.4, 1.2); let y = house(L, 11.4, 0, 2.2, 2); const m = house(L, 14, 0, 2.2, 2); L.box(12.7, y + .14, 5, .28, "wood"); y += .28; L.fruit(10.9, y); let t = house(L, 12.7, y, 2.2, 1.7, "stone"); L.fruit(12.7, y); L.fruit(14.5, y); t = house(L, 12.7, t, 1.6, 1.2); L.fruit(12.7, t); L.pot(11.4, 0); L.pot(14, 0); } },
];

/* ---------- the world ---------- */
let world, items = [], fruits = [], vines = [], flyer = null, team = [], level = 0, mode = "title", t = 0, calm = 0, bits = [], floats = [], babies = [], shake = 0, slow = 0, won = 0, stars = 0, used = 0, pull = null, loose = null, hint = 0, dead = [], waves = [], finger = null, eaten = 0;
let save = {}; try { save = JSON.parse(localStorage.getItem("fling") || "{}") || {}; } catch (e) { }
const reached = () => { let n = 0; while (n < LEVELS.length && (save[n] || save["s" + n])) n++; return Math.min(n, LEVELS.length - 1); };
const MAT = { wood: { density: .55, friction: .6, hp: 5.2 }, stone: { density: 1.7, friction: .7, hp: 1e9 }, pot: { density: .5, friction: .5, hp: 2.1 } };
function add(kind, body, extra) { const o = { kind, body, hp: 1, max: 1, ...extra }; body.setUserData(o); items.push(o); return o; }
const builder = {
  box(x, y, w, h, m) { const b = world.createBody({ type: "dynamic", position: { x, y } }); b.createFixture({ shape: new Box(w / 2, h / 2), density: MAT[m].density, friction: MAT[m].friction, restitution: .05 }); add("box", b, { m, w, h, hp: MAT[m].hp, max: MAT[m].hp, seed: x * 7 + y * 3 }); },
  pot(x, y) { const b = world.createBody({ type: "dynamic", position: { x, y: y + .4 } }); b.createFixture({ shape: new Box(.34, .4), density: .5, friction: .5, restitution: .05 }); add("pot", b, { m: "pot", w: .68, h: .8, hp: MAT.pot.hp, max: MAT.pot.hp }); },
  rock(x, y, w, h) { const b = world.createBody({ position: { x, y } }); b.createFixture({ shape: new Box(w / 2, h / 2), friction: .8, restitution: .1 }); add("rock", b, { w, h, seed: x + y }); },
  fruit(x, y, up) { const b = world.createBody({ type: "dynamic", position: { x, y: y + .36 }, angularDamping: 1.2 }); b.createFixture({ shape: new Circle(.35), density: .5, friction: .8, restitution: .15 }); const o = add("fruit", b, { r: .35, face: Math.random() * TAU }); fruits.push(o); return o; },
  hang(x, y, len) { const top = world.createBody({ position: { x, y } }), o = builder.fruit(x, y - len - .36), j = world.createJoint(new RopeJoint({ maxLength: len, localAnchorA: { x: 0, y: 0 }, localAnchorB: { x: 0, y: .3 } }, top, o.body)); const v = { x, y, len, o, j, cut: 0 }; o.vine = v; vines.push(v); },
};
function load(i) {
  level = i; items = []; fruits = []; vines = []; bits = []; floats = []; dead = []; waves = []; flyer = null; finger = null; pull = null; loose = null; won = 0; calm = 0; used = 0; eaten = 0; slow = 0; cam = { x: 0, y: 0, z: 1 };
  world = new World({ gravity: { x: 0, y: -10 } });
  const ground = world.createBody({ position: { x: 9, y: -1 } }); ground.createFixture({ shape: new Box(60, 1), friction: .8, restitution: .1 }); ground.setUserData({ kind: "ground" });
  LEVELS[i].make(builder); edge = 0; items.forEach((o) => { edge = Math.max(edge, o.body.getPosition().x + (o.w || .8) / 2); if (o.body.isDynamic()) o.body.setAwake(false); }); size();
  team = LEVELS[i].team.split(""); babies = [0, 1].map((k) => ({ x: 6.2 + k * .8, vx: 0, hop: k, full: 0, dir: 1 })); hint = 6;
  world.on("post-solve", (c, imp) => {
    let n = 0; for (const v of imp.normalImpulses) n = Math.max(n, v); if (n < .35) return; const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData();
    for (const [o, other] of [[a, b], [b, a]]) { if (!o || !o.m) continue; let f = other && other.kind === "lemur" ? (other.k === "I" ? 1.9 : 1.25) : .8; o.hp -= Math.max(0, n * f - .9); if (o.hp <= 0 && !o.gone) { o.gone = 1; dead.push(o); } }
    if (n > .8 && t - (load.last || 0) > .05) { load.last = t; noise(Math.min(.3, n * .05), 300 + Math.random() * 500, .09); }
    if (n > 2.4) shake = Math.max(shake, Math.min(9, n));
  });
  world.on("begin-contact", (c) => {
    const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData();
    for (const [o, other] of [[a, b], [b, a]]) if (o && other && o.kind === "fruit" && !o.gone && (other.kind === "ground" || other.kind === "lemur")) { o.gone = 1; dead.push(o); }
    for (const [o, other] of [[a, b], [b, a]]) if (o && o.kind === "lemur" && other && !o.hit) { o.hit = t; if (o.glide) o.glide = 0; }
  });
  climb();
}
function climb() { flyer = null; pull = null; const k = team.shift(); if (k) loose = { k, x: ANCHOR.x, y: ANCHOR.y - 1, vx: 0, vy: 0, wait: .45 }; }

/* ---------- flying ---------- */
function fling(px, py) {
  const k = loose.k, q = KIND[k], x = ANCHOR.x + px, y = ANCHOR.y + py, b = world.createBody({ type: "dynamic", bullet: true, position: { x, y }, angularDamping: 1.6, linearVelocity: { x: -px * SPEED, y: -py * SPEED } });
  b.createFixture({ shape: new Circle(q.r), density: q.d, friction: .55, restitution: q.b }); b.setGravityScale(0);
  flyer = add("lemur", b, { k, r: q.r, off: Math.hypot(px, py), free: false, born: t, hops: k === "S" ? 3 : 1, used: 0, hit: 0, from: { x, y }, trail: [], rot: 0 }); loose = null; pull = null; used++; calm = 0;
  noise(.22, 1500, .22, "bandpass"); note(240, .25, "triangle", .14, 620); buzz(18);
}
function ability() {
  const f = flyer; if (!f || f.gone || !f.free || f.hops <= 0) return false; const b = f.body, p = b.getPosition(), v = b.getLinearVelocity();
  if (f.k !== "S" && f.hit && t - f.hit > .5) return false; f.hops--; f.used = t;
  if (f.k === "R") { f.glide = 1.5; b.setLinearVelocity({ x: Math.max(7.5, v.x * 1.05), y: Math.max(v.y, .8) }); noise(.14, 900, .4, "bandpass"); note(520, .3, "sine", .08, 760); }
  else if (f.k === "S") { b.setLinearVelocity({ x: Math.max(v.x * .75, 4.6), y: 6.6 }); b.setAngularVelocity(-6); f.hit = 0; note(420 + (3 - f.hops) * 110, .16, "triangle", .15, 880); puff(p.x, p.y - .4, "#fff4d8", 9, 2.4); }
  else if (f.k === "I") { waves.push({ x: p.x, y: p.y, l: 0 }); howl(); shake = 10; buzz(70);
    for (const o of items) { if (o === f || o.gone || !o.body.isDynamic()) continue; const q = o.body.getPosition(), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > 4.2) continue; const s = (1 - d / 4.2) * 11 * o.body.getMass(), n = Math.max(d, .3); o.body.setAwake(true); o.body.applyLinearImpulse({ x: dx / n * s, y: (dy / n + .35) * s }, q); if (o.m) { o.hp -= (1 - d / 4.2) * 3.4; if (o.hp <= 0) { o.gone = 1; dead.push(o); } } if (o.vine && d < 3) snap(o); } }
  else { let best = null, bd = 4.4; for (const o of items) { if (o.gone || !o.body.isDynamic() || o === f) continue; const q = o.body.getPosition(), dx = q.x - p.x, d = Math.hypot(dx, q.y - p.y) - (o.kind === "fruit" ? 1.3 : 0); if (dx > -1.6 && d < bd) { bd = d; best = o; } }
    if (!best) { f.hops++; f.used = 0; return false; } const q = best.body.getPosition(), dx = p.x - q.x, dy = p.y - q.y, d = Math.max(.4, Math.hypot(dx, dy)), m = best.body.getMass(); if (best.vine) snap(best); finger = { a: f, o: best, l: .45 }; best.body.setAwake(true); best.body.applyLinearImpulse({ x: dx / d * m * 11, y: (dy / d * 9 + 3.2) * m }, q); b.setLinearVelocity({ x: v.x * .35, y: Math.max(v.y, 1.6) }); note(700, .1, "square", .05, 300); noise(.16, 2400, .08, "highpass"); }
  return true;
}
function howl() { note(300, .5, "sawtooth", .09, 620); note(303, .9, "triangle", .16, 410, .3); note(150, .9, "sine", .16, 210, .1); }
function snap(o) { const v = o.vine; if (!v || v.cut) return; v.cut = t; try { world.destroyJoint(v.j); } catch (e) { } o.vine = null; }
function puff(x, y, col, n, sp) { if (quiet) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 1.2, l: 1, c: col, r: .05 + Math.random() * .09, w: 0, a: Math.random() * 6 }); } }
function shards(o) { if (quiet) return; const p = o.body.getPosition(), c = o.m === "pot" ? ["#c96f43", "#a9532f", "#e39a6a"] : ["#b98a4e", "#8f6433", "#dcb47a"], n = o.m === "pot" ? 12 : 9; for (let i = 0; i < n; i++) bits.push({ x: p.x + (Math.random() - .5) * o.w, y: p.y + (Math.random() - .5) * o.h, vx: (Math.random() - .5) * 6, vy: Math.random() * 5, l: 1.2, c: c[i % 3], r: .08 + Math.random() * .12, w: 1, a: Math.random() * 6 }); }

function step(dt) {
  t += dt; shake *= Math.exp(-7 * dt);
  if (loose) { if (loose.wait > 0) loose.wait -= dt; const tx = pull ? ANCHOR.x + pull.x : ANCHOR.x + Math.sin(t * 1.6) * .16, ty = pull ? ANCHOR.y + pull.y : ANCHOR.y - 1 + Math.cos(t * 3.2) * .03, k = pull ? 26 : 9; loose.x += (tx - loose.x) * (1 - Math.exp(-k * dt)); loose.y += (ty - loose.y) * (1 - Math.exp(-k * dt)); }
  const f = flyer;
  if (f && !f.gone) {
    const p = f.body.getPosition(), v = f.body.getLinearVelocity();
    if (!f.free) { const dx = p.x - ANCHOR.x, dy = p.y - ANCHOR.y; if (dx * v.x + dy * v.y >= 0) { f.free = true; f.let = t; f.body.setGravityScale(1); } }
    else if (f.glide > 0) { f.glide -= dt; if (v.y < -.9) f.body.setLinearVelocity({ x: Math.max(v.x, 6.2), y: -.9 }); }
    if (!f.hit && !quiet && f.free && t - (f.dot || 0) > .055) { f.dot = t; f.trail.push({ x: p.x, y: p.y }); }
    if (!f.hit) f.rot = f.glide > 0 ? 0 : Math.atan2(v.y, Math.max(2, v.x)) * .6; else f.rot = null;
  }
  world.step(dt, 8, 4);
  for (const o of dead) {
    const p = o.body.getPosition();
    if (o.kind === "fruit") { eaten++; if (o.vine) snap(o); puff(p.x, p.y, "#ffb23e", 14, 4); puff(p.x, p.y, "#ff7a3c", 8, 3); const n = eaten; [0, 4, 7].forEach((s, i) => note(523 * Math.pow(2, (s + Math.min(n - 1, 5) * 2) / 12), .22, "triangle", .13, 0, i * .06)); buzz(24); babies.forEach((b, i) => { b.goal = Math.max(5.4, Math.min(17.4, p.x + (i - .5) * .9)); b.full = t + 1.6; }); if (fruits.every((q) => q.gone)) slow = .5; }
    else { shards(o); noise(o.m === "pot" ? .3 : .24, o.m === "pot" ? 3200 : 900, o.m === "pot" ? .22 : .14, o.m === "pot" ? "highpass" : "lowpass"); }
    world.destroyBody(o.body); items.splice(items.indexOf(o), 1);
  } dead.length = 0;
  for (const o of items) { if (!o.body.isDynamic() || o.gone) continue; const p = o.body.getPosition(); if (p.y < -3 || p.x < -9 || p.x > 28) { o.gone = 1; dead.push(o); } }
  if (finger && ((finger.l -= dt) < 0 || finger.o.gone)) finger = null;
  waves = waves.filter((w) => (w.l += dt * 1.7) < 1);
  for (const b of bits) { b.l -= dt * 1.1; b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 7; if (b.y < .05 && b.vy < 0) { b.y = .05; b.vy *= -.3; b.vx *= .7; } } bits = bits.filter((b) => b.l > 0);
  for (const b of babies) { const d = (b.goal ?? b.x) - b.x; b.vx = Math.abs(d) > .08 ? Math.sign(d) * Math.min(4.6, Math.abs(d) * 4) : 0; b.x += b.vx * dt; if (Math.abs(b.vx) > .1) b.dir = Math.sign(b.vx); }
  if (mode === "play") referee(dt);
}
function moving() { return items.some((o) => o.body.isDynamic() && o.body.isAwake() && o.body.getLinearVelocity().length() + Math.abs(o.body.getAngularVelocity()) * .25 > .22); }
function referee(dt) {
  if (!won && fruits.every((o) => o.gone)) { won = t; stars = Math.max(1, Math.min(3, 1 + team.length + (loose ? 1 : 0))); return; }
  if (won) { if (t - won > 1.3) { mode = "win"; const old = save[level] || 0; if (stars > old) { save[level] = stars; try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { } } fanfare(); mode_at = t; } return; }
  const f = flyer; if (!f) return; const age = t - f.born, p = f.gone ? null : f.body.getPosition(), slowNow = !p || (f.hit && f.body.getLinearVelocity().length() < .5);
  calm = (slowNow || p.x > 21) && !moving() ? calm + dt : slowNow ? calm + dt * .25 : 0;
  if (calm > .55 || age > 9 || (p && (p.x > 24 || p.x < -4))) { if (!f.gone) { puff(p.x, p.y, "#f3ead8", 12, 2.4); f.gone = 1; world.destroyBody(f.body); items.splice(items.indexOf(f), 1); } if (team.length) { climb(); if (!quiet) note(500, .1, "triangle", .07, 700); } else { flyer = null; mode = "lose"; mode_at = t; fails[level] = (fails[level] || 0) + 1; note(300, .5, "triangle", .1, 170); } }
}
let mode_at = 0; const fails = {};
function skip() { save["s" + level] = 1; try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { } nextLevel(); }
function fanfare() { for (let i = 0; i < stars; i++) note(660 * Math.pow(1.26, i), .3, "triangle", .15, 0, .25 + i * .22); }

/* ---------- input ---------- */
let btn = [], aim = null;
const hit = (x, y) => { for (let i = btn.length - 1; i >= 0; i--) { const b = btn[i]; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return b; } return null; };
const play = (i) => { load(i); mode = "play"; };
function setPull(x, y) { let dx = x, dy = y, d = Math.hypot(dx, dy); if (d > PULL) { dx *= PULL / d; dy *= PULL / d; d = PULL; } if (dx > .3) dx = .3; const was = pull ? Math.hypot(pull.x, pull.y) : 0; pull = { x: dx, y: dy }; if (Math.floor(d * 5) !== Math.floor(was * 5)) note(150 + d * 95, .05, "triangle", .045); }
cv.addEventListener("pointerdown", (e) => {
  e.preventDefault(); cv.focus(); wake(); const x = e.clientX * S, y = e.clientY * S, b = hit(x, y); if (b) { note(440, .08, "triangle", .1, 600); b.run(); return; }
  if (mode !== "play") return; if (flyer) { ability(); return; } if (loose && !won) aim = { id: e.pointerId, x: wx(x), y: wy(y), ox: loose.x - ANCHOR.x, oy: loose.y - ANCHOR.y };
});
addEventListener("pointermove", (e) => { if (!aim || e.pointerId !== aim.id || !loose) return; const x = wx(e.clientX * S), y = wy(e.clientY * S), k = H > W ? 1.25 : 1; setPull((x - aim.x) * k + aim.ox * .3, (y - aim.y) * k + aim.oy * .3); });
function lift(e) { if (!aim || e.pointerId !== aim.id) return; aim = null; if (loose && pull) { if (Math.hypot(pull.x, pull.y) > .55 && loose.wait <= 0) fling(pull.x, pull.y); else pull = null; } }
addEventListener("pointerup", lift); addEventListener("pointercancel", () => { aim = null; pull = null; });
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (/^(Arrow|Space|Enter)/.test(c)) e.preventDefault(); wake(); if (c === "KeyM" && !e.repeat) { mute = !mute; return; }
  const go = c === "Space" || c === "Enter"; if (go && !e.repeat) { if (mode === "title") { mode = "map"; return; } if (mode === "map") { play(reached()); return; } if (mode === "win") { nextLevel(); return; } if (mode === "lose") { play(level); return; } }
  if (mode !== "play") return; if (c === "KeyR" && !e.repeat) { play(level); return; } if (c === "Escape") { mode = "map"; return; }
  if (flyer) { if (go && !e.repeat) ability(); return; } if (!loose) return; const p = pull || { x: -1.9, y: -.7 }; if (c === "ArrowLeft") setPull(p.x - .07, p.y); else if (c === "ArrowRight") setPull(p.x + .07, p.y); else if (c === "ArrowUp") setPull(p.x, p.y + .07); else if (c === "ArrowDown") setPull(p.x, p.y - .07); else if (go && !e.repeat && pull && loose.wait <= 0) fling(pull.x, pull.y);
});
function nextLevel() { if (level + 1 < LEVELS.length) play(level + 1); else mode = "map"; }

/* ---------- drawing ---------- */
const ell = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
function round(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function baobab(x, y, h, c, top) { const w = h * .17; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 1.25, y); g.quadraticCurveTo(x - w * .95, y - h * .4, x - w * .8, y - h * .78); g.lineTo(x + w * .8, y - h * .78); g.quadraticCurveTo(x + w * .95, y - h * .4, x + w * 1.25, y); g.fill(); g.strokeStyle = c; g.lineCap = "round"; for (const [a, l, k] of [[-1.05, .3, .1], [-.55, .32, .12], [-.1, .28, .11], [.35, .33, .12], [.95, .3, .1]]) { const ex = x + Math.sin(a) * h * l, ey = y - h * .78 - Math.cos(a) * h * l * .72; g.lineWidth = h * k * .55; g.beginPath(); g.moveTo(x + Math.sin(a) * w * .6, y - h * .76); g.quadraticCurveTo(x + Math.sin(a) * h * l * .7, y - h * .84, ex, ey); g.stroke(); ell(ex, ey - h * .02, h * .13, h * .06, 0, top); } }
function scene() {
  const q = g.createLinearGradient(0, 0, 0, groundY); q.addColorStop(0, "#3fa7b8"); q.addColorStop(.55, "#a9dbc6"); q.addColorStop(1, "#ffe3ad"); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const px = cam.x * ppm; const sunx = W * .8 - px * .05, suny = groundY - Math.min(groundY * .72, 380); const s = g.createRadialGradient(sunx, suny, 8, sunx, suny, 150); s.addColorStop(0, "rgba(255,247,214,.95)"); s.addColorStop(.25, "rgba(255,240,190,.5)"); s.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = s; g.fillRect(sunx - 160, suny - 160, 320, 320); ell(sunx, suny, 34, 34, 0, "#fff6d2");
  g.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 4; i++) { const cx = ((i * 310 + t * (4 + i)) % (W + 300)) - 150, cy = groundY * (.12 + i * .09); g.beginPath(); g.ellipse(cx, cy, 62, 11, 0, 0, TAU); g.ellipse(cx + 26, cy - 9, 34, 11, 0, 0, TAU); g.fill(); }
  const hill = (y, a, l, c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, groundY + 4); for (let x = 0; x <= W + 20; x += 20) { const u = (x + px * k) / l; g.lineTo(x, y - Math.sin(u) * a - Math.sin(u * 2.1 + 1) * a * .4); } g.lineTo(W + 20, groundY + 4); g.fill(); };
  hill(groundY - 92, 26, 190, "#8fc3a6", .1); for (let i = 0; i < 5; i++) baobab(W * (.12 + i * .21) - px * .16, groundY - 30, 120 + (i * 37) % 60, "#8a9f84", "#6fa07a"); hill(groundY - 34, 15, 130, "#c9b069", .22);
  for (let i = 0; i < 3; i++) baobab(W * (.3 + i * .31) - px * .3, groundY + 2, 205 + (i * 53) % 70, "#a2714d", "#5d8a55");
  const e = g.createLinearGradient(0, groundY, 0, H); e.addColorStop(0, "#c9663d"); e.addColorStop(1, "#7c3726"); g.fillStyle = e; g.fillRect(0, groundY, W, H - groundY); g.fillStyle = "#8fae4f"; g.fillRect(0, groundY - 2, W, 9); g.fillStyle = "#6f9142"; for (let x = -((cam.x * ppm * cam.z) % 26); x < W + 26; x += 13) { g.beginPath(); g.moveTo(x, groundY + 3); g.lineTo(x + 3, groundY - 7 - Math.sin(x) * 3); g.lineTo(x + 7, groundY + 3); g.fill(); }
}
function homeTree() {
  const u = ppm * cam.z, x = sx(1.05), y = sy(0); g.fillStyle = "#6b4630"; g.beginPath(); g.moveTo(x - u * .75, y + 4); g.quadraticCurveTo(x - u * .35, sy(2.4), x - u * .42, sy(5.4)); g.lineTo(x + u * .3, sy(5.4)); g.quadraticCurveTo(x + u * .28, sy(2.4), x + u * .7, y + 4); g.fill();
  g.strokeStyle = "#6b4630"; g.lineCap = "round"; g.lineWidth = u * .3; g.beginPath(); g.moveTo(x, sy(3.3)); g.quadraticCurveTo(sx(1.9), sy(3.95), sx(3.5), sy(3.84)); g.stroke(); g.strokeStyle = "#8d6243"; g.lineWidth = u * .08; g.beginPath(); g.moveTo(sx(1.5), sy(3.78)); g.quadraticCurveTo(sx(2.2), sy(4.02), sx(3.4), sy(3.92)); g.stroke();
  for (const [a, b, r, c] of [[.2, 5.9, 1.25, "#4f8048"], [1.6, 6.15, 1.2, "#5d9452"], [.9, 6.7, 1.15, "#6faa5c"], [2.5, 5.85, .75, "#6faa5c"], [3.55, 3.95, .34, "#5d9452"], [3.75, 3.78, .26, "#6faa5c"]]) ell(sx(a), sy(b + Math.sin(t * 1.1 + a) * .03), u * r, u * r * .62, 0, c);
}
function drawItem(o) {
  const p = o.body.getPosition(), u = ppm * cam.z; g.save(); g.translate(sx(p.x), sy(p.y)); g.rotate(-o.body.getAngle()); const w = (o.w || 0) * u, h = (o.h || 0) * u, hurt = 1 - Math.max(0, o.hp) / o.max;
  if (o.kind === "box" && o.m === "wood") { const up = h > w; g.fillStyle = "#6e4a22"; round(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 5); g.fill(); g.fillStyle = "#d9a75c"; round(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 4); g.fill(); g.fillStyle = "rgba(255,236,180,.55)"; if (up) g.fillRect(-w * .3, -h / 2 + 3, w * .16, h - 6); else g.fillRect(-w / 2 + 3, -h * .3, w - 6, h * .16); g.fillStyle = "#a87632"; const n = Math.max(1, Math.round((up ? h : w) / u / .7)); for (let i = 1; i < n + 1; i++) { const q = (up ? h : w) * (i / (n + 1) - .5); if (up) g.fillRect(-w / 2 + 1, q - 1.5, w - 2, 3); else g.fillRect(q - 1.5, -h / 2 + 1, 3, h - 2); }
    if (hurt > .3) { g.strokeStyle = "#5a3a18"; g.lineWidth = 2; g.beginPath(); if (up) { g.moveTo(-w / 2, -h * .1); g.lineTo(0, 0); g.lineTo(w / 2, -h * .05); } else { g.moveTo(-w * .05, -h / 2); g.lineTo(w * .02, 0); g.lineTo(-w * .02, h / 2); } g.stroke(); } }
  else if (o.kind === "box") { g.fillStyle = "#4e5560"; round(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 5); g.fill(); g.fillStyle = "#9aa3ad"; round(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 4); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(-w / 2 + 4, -h / 2 + 3, w - 8, Math.max(2, h * .1)); g.fillStyle = "rgba(60,66,76,.3)"; for (let i = 0; i < 4; i++) ell(Math.sin(o.seed + i * 2.3) * w * .36, Math.cos(o.seed * 2 + i * 1.7) * h * .32, u * .05, u * .035, 0, "rgba(60,66,76,.3)"); }
  else if (o.kind === "pot") { g.fillStyle = "#7d3b22"; g.beginPath(); g.moveTo(-w * .34, -h / 2); g.lineTo(w * .34, -h / 2); g.quadraticCurveTo(w * .22, -h * .32, w / 2, -h * .02); g.quadraticCurveTo(w * .52, h * .36, w * .28, h / 2); g.lineTo(-w * .28, h / 2); g.quadraticCurveTo(-w * .52, h * .36, -w / 2, -h * .02); g.quadraticCurveTo(-w * .22, -h * .32, -w * .34, -h / 2); g.fill(); g.save(); g.scale(.88, .92); g.fillStyle = "#cf7a4a"; g.fill(); g.restore(); g.strokeStyle = "#f3d9a4"; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 8; i++) { const x = -w * .4 + i * w * .1, y = h * .08 + (i % 2 ? -4 : 4); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = "#5b2917"; g.fillRect(-w * .32, -h / 2, w * .64, h * .07); if (hurt > .25) { g.strokeStyle = "#4a2010"; g.lineWidth = 2; g.beginPath(); g.moveTo(-w * .1, -h * .3); g.lineTo(w * .08, -h * .08); g.lineTo(-w * .04, h * .16); g.stroke(); } }
  else if (o.kind === "rock") { g.fillStyle = "#5d3a2b"; round(-w / 2, -h / 2, w, h, u * .12); g.fill(); g.fillStyle = "#a86a49"; round(-w / 2 + 2, -h / 2 + 2, w - 4, h - 6, u * .1); g.fill(); g.fillStyle = "#8fae4f"; round(-w / 2 - 2, -h / 2 - 3, w + 4, Math.min(9, h * .4), 5); g.fill(); g.strokeStyle = "rgba(80,45,32,.45)"; g.lineWidth = 2; for (let i = 1; i < (h / u) * 1.6; i++) { const y = -h / 2 + i * u * .6; if (y < h / 2 - 5) { g.beginPath(); g.moveTo(-w / 2 + 5, y); g.quadraticCurveTo(0, y + Math.sin(o.seed + i) * 6, w / 2 - 5, y); g.stroke(); } } }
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
function text(s, x, y, px, al, col, wt, max) { g.font = (wt || 700) + " " + px + "px " + FONT; if (max) { const m = g.measureText(s).width; if (m > max) { px = Math.floor(px * max / m); g.font = (wt || 700) + " " + px + "px " + FONT; } } g.textAlign = al || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = Math.max(3, px * .17); g.strokeStyle = "rgba(38,46,60,.75)"; g.strokeText(s, x, y); g.fillStyle = col || "#fff"; g.fillText(s, x, y); }
function button(s, x, y, w, h, run, main, px) { btn.push({ x: x - w / 2, y: y - h / 2, w, h, run }); g.fillStyle = "rgba(40,30,20,.3)"; round(x - w / 2, y - h / 2 + 5, w, h, h * .3); g.fill(); g.fillStyle = main ? "#F4B526" : "#fdf6e6"; round(x - w / 2, y - h / 2, w, h, h * .3); g.fill(); g.font = "700 " + (px || 22) + "px " + FONT; const m = g.measureText(s).width; if (m > w - 24) g.font = "700 " + Math.floor((px || 22) * (w - 24) / m) + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1c2240"; g.fillText(s, x, y + 1); }
function star(x, y, r, on, pop) { g.save(); g.translate(x, y); g.scale(pop || 1, pop || 1); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = "round"; g.lineWidth = r * .3; g.strokeStyle = on ? "#9c6410" : "rgba(40,44,56,.5)"; g.stroke(); g.fillStyle = on ? "#ffcc33" : "rgba(255,255,255,.35)"; g.fill(); g.restore(); }
function shade(a) { g.fillStyle = "rgba(28,34,52," + a + ")"; g.fillRect(0, 0, W, H); }
function aimDots() { if (!pull || Math.hypot(pull.x, pull.y) < .5) return; const vx = -pull.x * SPEED, vy = -pull.y * SPEED; for (let i = 1; i <= 11; i++) { const d = i * .075, x = ANCHOR.x + vx * d, y = ANCHOR.y + vy * d - 5 * d * d; if (y < 0) break; g.globalAlpha = 1 - i * .075; ell(sx(x), sy(y), Math.max(2.6, 6 - i * .3), Math.max(2.6, 6 - i * .3), 0, "#fff"); } g.globalAlpha = 1; }
function icon(x, y, draw, run) { btn.push({ x: x - 27, y: y - 27, w: 54, h: 54, run }); g.fillStyle = "rgba(253,246,230,.9)"; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = "#1c2240"; g.lineWidth = 3; g.lineCap = g.lineJoin = "round"; draw(); g.restore(); }
function draw() {
  btn = []; scene(); g.save(); if (shake > .3) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); const u = ppm * cam.z; homeTree();
  for (const v of vines) { const p = v.cut ? null : v.o.body.getPosition(); if (v.cut && t - v.cut > 1) continue; g.globalAlpha = v.cut ? 1 - (t - v.cut) : 1; g.strokeStyle = "#5d7a3a"; g.lineWidth = u * .07; g.beginPath(); g.moveTo(sx(v.x), sy(v.y)); if (p) g.lineTo(sx(p.x), sy(p.y + .3)); else g.lineTo(sx(v.x + Math.sin(t * 8) * .2), sy(v.y - v.len * .4)); g.stroke(); if (p) for (let i = 1; i < 4; i++) ell(sx(v.x + (p.x - v.x) * i / 4) + (i % 2 ? 6 : -6), sy(v.y + (p.y - v.y) * i / 4), 7, 3.5, i, "#7db45a"); g.globalAlpha = 1; }
  if (flyer) flyer.trail.forEach((p, i) => ell(sx(p.x), sy(p.y), 3.4, 3.4, 0, "rgba(255,255,255,.75)"));
  for (const o of items) if (o.kind !== "lemur") drawItem(o); babies.forEach(baby);
  if (mode === "play" || mode === "win" || mode === "lose") team.forEach((k, i) => lemur(k, sx(2.05 + i * .85), sy(.38 + Math.abs(Math.sin(t * 2.4 + i * 1.3)) * .06), u * .8, 0, "sit"));
  if (loose && mode !== "map") { const s = pull ? Math.hypot(pull.x, pull.y) : 0; tail(loose.k, loose.x, loose.y + .1, s); aimDots(); const a = pull ? Math.atan2(-pull.y, -pull.x) : 0; lemur(loose.k, sx(loose.x), sy(loose.y), u, pull ? Math.max(-1.1, Math.min(1.2, a)) * .8 : Math.sin(t * 1.6) * .12, "hang", { noTail: true, wow: s > 1.6, sx: 1 + s * .05, sy: 1 - s * .04 }); }
  if (flyer && !flyer.gone) { const f = flyer, p = f.body.getPosition(), rot = f.rot === null ? f.body.getAngle() : f.rot; if (!f.free) tail(f.k, p.x, p.y, 1.4); lemur(f.k, sx(p.x), sy(p.y), u, rot, f.glide > 0 ? "glide" : "fly", { noTail: !f.free, wow: f.free && !f.hit, open: f.k === "I" && f.used && t - f.used < .7 }); }
  if (finger) { const f = finger.a.gone ? null : finger.a.body.getPosition(), o = finger.o.body.getPosition(); if (f) { g.strokeStyle = "#e7d2bf"; g.lineWidth = u * .07; g.lineCap = "round"; g.beginPath(); g.moveTo(sx(f.x + .4), sy(f.y + .2)); g.quadraticCurveTo(sx((f.x + o.x) / 2), sy((f.y + o.y) / 2 + .5), sx(o.x), sy(o.y)); g.stroke(); } }
  for (const w of waves) for (let i = 0; i < 3; i++) { const l = w.l - i * .13; if (l > 0) { g.strokeStyle = "rgba(255,250,220," + (1 - w.l) * .9 + ")"; g.lineWidth = 6 - i; g.beginPath(); g.arc(sx(w.x), sy(w.y), l * 4.4 * u, 0, TAU); g.stroke(); } }
  for (const b of bits) { g.globalAlpha = Math.min(1, b.l * 1.6); g.fillStyle = b.c; const X = sx(b.x), Y = sy(b.y), r = b.r * u; if (b.w) { g.save(); g.translate(X, Y); g.rotate(b.a); g.fillRect(-r, -r * .5, r * 2, r); g.restore(); } else { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); } } g.globalAlpha = 1; g.restore(); if (!window.fling.clean) hud();
}
function hud() {
  const cx = W / 2, bw = Math.min(340, W - 60), up = H > W;
  if (mode === "title") { const y = Math.min(H * .2, groundY - 330); text(T.name, cx, y, Math.min(68, W * .105)); text(T.how, cx, y + 58, 26, "center", "#ffe27a", 700, W - 40); text(T.sub, cx, y + 94, 20, "center", "#fff", 600, W - 40); button(T.start, cx, y + 164, bw * .8, 62, () => { mode = "map"; }, true, 25); }
  else if (mode === "map") { shade(.45); text(T.map, cx, up ? H * .14 : 52, 34); const n = up ? 3 : 5, s = Math.min(104, (W - 60) / n), top = up ? H * .22 : 120, open = reached(); for (let i = 0; i < LEVELS.length; i++) { const x = cx + (i % n - (n - 1) / 2) * s * 1.16, y = top + s / 2 + Math.floor(i / n) * s * 1.28, ok = i <= open; g.globalAlpha = ok ? 1 : .45; if (ok) button(String(i + 1), x, y, s, s * .86, () => play(i), i === open && !save[i], 30); else { g.fillStyle = "#fdf6e6"; round(x - s / 2, y - s * .43, s, s * .86, 22); g.fill(); g.font = "700 28px " + FONT; g.textAlign = "center"; g.fillStyle = "#1c2240"; g.fillText(String(i + 1), x, y); } g.globalAlpha = 1; for (let q = 0; q < 3; q++) star(x + (q - 1) * s * .26, y + s * .46, s * .115, (save[i] || 0) > q); } }
  else {
    text(T.level.replace("{n}", level + 1), 20, 34, 22, "left", "#fff"); icon(W - 90, 36, () => { g.beginPath(); g.arc(0, 0, 9.5, -.3, 4.6); g.stroke(); g.beginPath(); g.moveTo(-6, -13); g.lineTo(0, -9); g.lineTo(-5, -3); g.stroke(); }, () => play(level)); icon(W - 146, 36, () => { for (const [a, b] of [[-8, -8], [2, -8], [-8, 2], [2, 2]]) { round(a, b, 7, 7, 2); g.fill(); } }, () => { mode = "map"; });
    if (mode === "play") {
      if (up && level < 2) text(T.turn, cx, H - 70, 18, "center", "#f3cdb4", 600, W - 40);
      const k = loose ? loose.k : flyer && flyer.k; if (level === 0 && used === 0 && loose && !pull) { const p = (t % 1.8) / 1.8, hx = sx(ANCHOR.x - p * 1.9), hy = sy(ANCHOR.y - 1 - p * .5); g.globalAlpha = p < .85 ? 1 : (1 - p) * 6; ell(hx, hy, 15, 15, 0, "rgba(255,255,255,.35)"); ell(hx, hy, 8, 8, 0, "#fff"); g.globalAlpha = 1; text(T.how, cx, up ? groundY + 70 : 84, 25, "center", "#ffe27a", 700, W - 40); }
      else if (k && !won) { const first = LEVELS.findIndex((l) => l.team.includes(k)); if (level === first || flyer || level < 2) { const fly = flyer && flyer.free && flyer.hops > 0 && !flyer.hit; text(T.kinds[k][0], cx, up ? groundY + 62 : 40, 22, "center", "#fff"); text(T.tap + T.kinds[k][1], cx, up ? groundY + 94 : 70, 19, "center", fly ? "#ffe27a" : "#fff4d8", fly ? 700 : 600, up ? W - 40 : W - 420); } else text(T.kinds[k][0], cx, up ? groundY + 62 : 40, 22, "center", "#fff"); }
    } else { shade(.38); const y = Math.max(110, H * .28); if (mode === "win") { text(T.win[stars - 1], cx, y - 50, 44); for (let i = 0; i < 3; i++) { const a = Math.max(0, Math.min(1, (t - mode_at - .2 - i * .22) * 5)), on = i < stars && a > 0; star(cx + (i - 1) * 84, y + 24 - (i === 1 ? 12 : 0), 32, on, on ? 1 + Math.sin(a * Math.PI) * .35 : 1); } const last = level + 1 >= LEVELS.length; if (last) text(T.all, cx, y + 86, 24, "center", "#ffe27a"); button(last ? T.map : T.next, cx, y + 138, bw * .8, 58, nextLevel, true); button(T.again, cx, y + 206, bw * .6, 46, () => play(level), false, 18); } else { text(T.lose, cx, y, 40); button(T.again, cx, y + 80, bw * .8, 58, () => play(level), true); const s = fails[level] > 2 && level + 1 < LEVELS.length; if (s) button(T.skip, cx, y + 148, bw * .8, 50, skip, false, 20); button(T.map, cx, y + (s ? 212 : 148), bw * .6, 46, () => { mode = "map"; }, false, 18); } }
  }
  icon(W - 34, 36, () => { g.beginPath(); g.moveTo(-10, -4); g.lineTo(-5, -4); g.lineTo(1, -9); g.lineTo(1, 9); g.lineTo(-5, 4); g.lineTo(-10, 4); g.closePath(); g.fill(); g.lineWidth = 2.4; g.beginPath(); if (mute) { g.moveTo(5, -4); g.lineTo(12, 4); g.moveTo(12, -4); g.lineTo(5, 4); } else { g.arc(1, 0, 7, -.8, .8); g.moveTo(9.6, -7.6); g.arc(1, 0, 11.4, -.72, .72); } g.stroke(); }, () => { mute = !mute; });
}
function look(dt) { let z = 1, x = 0, y = 0; const up = H > W; if (flyer && !flyer.gone && flyer.free && mode === "play" && !won) { const p = flyer.body.getPosition(); if (up) { z = 1.3; x = Math.max(-V.w * .115, Math.min(V.w * .115, p.x + 1 - V.x - V.w / 2)); } const top = p.y - (groundY / (ppm * z)) + 1.4; y = Math.max(0, top); } else if (up && (pull || loose) && mode === "play") z = 1; const k = 1 - Math.exp(-3.2 * dt); cam.z += (z - cam.z) * k; cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * (1 - Math.exp(-6 * dt)); }
load(0); let last = 0, acc = 0;
function loop(n) { let d = Math.min(.05, (n - last) / 1000 || 0); last = n; look(d); if (slow > 0) { slow -= d; d *= .3; } acc += d; while (acc >= 1 / 90) { step(1 / 90); acc -= 1 / 90; } draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
window.fling = { get state() { return { mode, level, fruits: fruits.filter((f) => !f.gone).length, team: team.join(""), now: loose ? loose.k : null, wait: loose && loose.wait, flying: !!flyer, stars, anchor: [sx(ANCHOR.x) / S, sy(ANCHOR.y) / S], ppm: ppm * cam.z / S, btn: btn.map((b) => [(b.x + b.w / 2) / S, (b.y + b.h / 2) / S]) }; },
  /* used by the level test: plays a list of shots without drawing */
  trial(i, shots) { quiet = true; play(i); let n = 0; const run = (s) => { for (let k = 0; k < s * 90; k++) step(1 / 90); }; for (const [a, p, tap] of shots) { let w = 0; while (!(loose && loose.wait <= 0) && mode === "play" && w++ < 1400) step(1 / 90); if (mode !== "play") break; n++; fling(-Math.cos(a) * p, -Math.sin(a) * p); let c = 0; for (const q of tap) { while (flyer && t - flyer.born < q && c++ < 900) step(1 / 90); ability(); } } let w = 0; while (mode === "play" && !loose && w++ < 1600) step(1 / 90); if (won) run(1.5); const r = { mode, left: fruits.filter((f) => !f.gone).length, n, stars }; quiet = false; return r; } };
