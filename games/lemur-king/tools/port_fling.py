#!/usr/bin/env python3
"""Tail Fling as a scene. Reads /home/claude/fling/game.js, never writes to it."""
import sys; sys.path.insert(0,'/home/claude/king/tools')
from port import S,OUT
HEAD='''// Copied from the web game by tools/port_fling.py, then fitted in here: shared canvas, sound, lemur and gold.
import { World, Box, Circle, Polygon, RopeJoint } from "planck";
import { K, buzz, sound, context } from "../kit.js";
import { SKINS } from "../lemur.js";
import * as M from "../mini.js";
export function flinger(host) {
'''
s=S('/home/claude/fling/game.js','import { World, Box, Circle, Polygon, RopeJoint } from "planck";\n','\nrequestAnimationFrame(loop);\nwindow.fling')
s.cut('const cv = document','let W = 960','const cv = K.P.canvas, TAU = Math.PI * 2; let WORN = {};\nlet g = K.g;\n')
s.cut('const zh = /^zh/i','const T = zh ?','let zh = true;\n').r('const T = zh ? { name: "狐猴甩尾巴",','const ZH = { name: "狐猴甩尾巴",').r('  : { name: "Tail Fling",','  , EN = { name: "Tail Fling",')
s.r('["Indri", "call out and shatter everything around"] } };','["Indri", "call out and shatter everything around"] } }; let T = ZH;')
s.r('["环尾狐猴", "滑翔过去一记飞扑"]','["", "滑翔过去一记飞扑"]').r('["Ring-tailed lemur", "glide in for a body slam"]','["", "glide in for a body slam"]')
s.r('const w = innerWidth || 960, h = innerHeight || 600, d = Math.min(devicePixelRatio || 1, 2);\n','const { w, h } = K.P.size();\n')
s.r('const cw = Math.round(w * d), ch = Math.round(h * d); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } ','')
s.r('addEventListener("resize", size); size();\n','')
s.r('let ac = null, out = null, mute = false, nb = null, quiet','let ac = null, out = null, nb = null, quiet')
s.r('function wake() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out =','function wake() { const have = context(); if (!have || ac === have) return; try { { ac = have; out =').r(' if (ac.state === "suspended") ac.resume(); } catch (e) { } }',' } catch (e) { } }')
s.r('if (mute || !ac || quiet) return false;','wake(); if (!sound() || !ac || quiet) return false;').cut('function buzz(ms)','\n/* ---------- what things')
s.r('let save = {}; try { save = JSON.parse(localStorage.getItem("fling") || "{}") || {}; } catch (e) { }','let save = {};')
s.r('mode = "title", t = 0','mode = "play", t = 0')
s.t=s.t.replace('performance.now()','now()'); s.r('function rnd() { seed','const now = () => K.t * 1000;\nfunction rnd() { seed')
s.r('function slowly(s, to, p) { const now = now(); if (now - slowAt','function slowly(s, to, p) { const n = now(); if (n - slowAt').r('return; slowAt = now; slowFor','return; slowAt = n; slowFor')
s.r('cam.z, now = now(); homeTree();','cam.z, clock = now(); homeTree();').r('g.rotate(now / 1600)','g.rotate(clock / 1600)').r('if (!window.fling.clean) for','for').r('if (!window.fling.clean) hud(now);','hud();').r('function hud(now) {','function hud() {')
s.r(' save["p" + level] = Math.max(save["p" + level] || 0, score); try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { }',' save["p" + level] = Math.max(save["p" + level] || 0, score);')
s.r('panelAt = now(); if (stars > (save[level] || 0)) {','fresher = Math.max(0, stars - (save[level] || 0)); if (stars > (save[level] || 0)) {')
s.cut('/* lemurs are left over','let mode_at = 0, panelAt = 0;').r('let mode_at = 0, panelAt = 0;','let fresher = 0, mode_at = 0;')
s.r('save["s" + level] = 1; try { localStorage.setItem("fling", JSON.stringify(save)); } catch (e) { } nextLevel();','save["s" + level] = 1; nextLevel();')
s.cut('cv.addEventListener("pointerdown"','function nextLevel()','''const IN = {
  down(X, Y, id) { const b = hit(X, Y); if (b) { note(440, .08, "triangle", .1, 600); b.run(); return; }
    if (mode !== "play") return; if (flyer) { ability(); return; } if (loose && !cleared) aim = { id, x: wx(X), y: wy(Y), ox: loose.x - ANCHOR.x, oy: loose.y - ANCHOR.y }; },
  move(X, Y, id) { if (!aim || id !== aim.id || !loose) return; const x = wx(X), y = wy(Y), k = H > W ? 1.25 : 1; setPull((x - aim.x) * k + aim.ox * .3, (y - aim.y) * k + aim.oy * .3); },
  up(X, Y, id, lost) { if (!aim || id !== aim.id) return; aim = null; if (lost) { pull = null; return; } if (loose && pull) { if (Math.hypot(pull.x, pull.y) > .55 && loose.wait <= 0) fling(pull.x, pull.y); else pull = null; } },
  key(c, on) { if (!on || mode !== "play") return; const go = c === "Space" || c === "Enter"; if (flyer) { if (go) ability(); return; } if (!loose) return; const p = pull || { x: -1.9, y: -.7 }; if (c === "ArrowLeft") setPull(p.x - .14, p.y); else if (c === "ArrowRight") setPull(p.x + .14, p.y); else if (c === "ArrowUp") setPull(p.x, p.y + .14); else if (c === "ArrowDown") setPull(p.x, p.y - .14); else if (go && pull && loose.wait <= 0) fling(pull.x, pull.y); },
};
''')
s.r('const c = document.createElement("canvas"); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }','return K.P.offscreen(Math.max(2, Math.ceil(w)), Math.max(2, Math.ceil(h))); }')
s.cut('/* Four real lemurs:','/* the tail: wound','''/* Your own lemur (R) and three friends from the forest: S sifaka, A aye-aye, I indri. Drawn around the hips. */
const LOOK = { R: SKINS.ring, S: SKINS.white, A: SKINS.brown, I: SKINS.black };
function lemur(k, x, y, u, rot, pose, o) {
  const c = LOOK[k], q = u * (k === "I" ? 1.22 : 1) / 50, w = k === "R" && !(o && o.small) ? WORN : {}; o = o || {}; g.save(); g.translate(x, y); g.rotate(-(rot || 0)); g.scale(q * (o.sx || 1), q * (o.sy || 1)); g.translate(-2, 24);
  if (!o.noTail) { const p = [[-10, -14]], n = 16; for (let i = 1; i <= n; i++) { const v = i / n, L = k === "I" ? .34 : 1, sw = Math.sin(t * 9) * 5; p.push([-13 - (pose === "sit" ? 30 * Math.sin(v * 2.5) + sw * .5 * v : 52 * v) * L, -13 - (pose === "sit" ? (62 * v - 10 * v * v) : 14 * Math.sin(v * 3) - sw * v) * L]); } M.rings(p, 11.5, c); }
  M.backAt(-3, -22, .3, 0, w); const A = (a, b, e, f) => { M.line([[a, b], [e, f]], 7, c.b); M.blob(e, f, 4.3, 3.8, 0, c.d, 1.5); };
  if (pose === "glide") { g.globalAlpha = .6; g.fillStyle = c.a; g.beginPath(); g.moveTo(-32, 2); g.lineTo(-30, -44); g.lineTo(0, -34); g.lineTo(28, -52); g.lineTo(26, 8); g.lineTo(0, -8); g.fill(); g.globalAlpha = 1; A(-9, -12, -32, 2); A(9, -12, 26, 8); A(-8, -26, -30, -44); }
  else if (pose === "hang") { A(-6, -10, -14, 5); A(5, -10, 4, 7); A(-6, -28, -20, -16); } else if (pose === "sit") { A(-8, -10, -11, -3); A(6, -10, 9, -3); } else { A(-9, -12, -24, -1); A(-4, -10, -15, 6); }
  M.blob(-1, -20, 16.5, 17.5, .25, c.b); g.save(); g.beginPath(); g.ellipse(-1, -20, 16.5, 17.5, .25, 0, TAU); g.clip(); ell(6, -18, 9, 14, .2, c.a); g.restore(); M.neckAt(8, -29, .29, 0, w);
  if (pose === "glide") A(9, -28, 28, -52); else if (pose === "hang") A(10, -26, 26, -16); else if (pose === "sit") A(11, -23, 17, -9); else { A(10, -21, 29, -20); A(11, -26, 31, -34); }
  if (k === "A") { g.strokeStyle = "#e7d2bf"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(pose === "sit" ? 18 : 32, pose === "sit" ? -9 : -34); g.lineTo(pose === "sit" ? 27 : 48, pose === "sit" ? -7 : -39); g.stroke(); }
  M.headAt(9, -47, .3, rot ? rot * .5 : 0, { lx: 1, ly: pose === "sit" ? 0 : .2, eyes: o.wow ? "wow" : "open", mouth: "smile", open: o.open ? 1 : o.wow ? .45 : 0, ear: pose === "fly" ? .5 : 0 }, w, c); g.restore();
}
''')
s.r('const c = LOOK[k], u = ppm * cam.z, ax','const c = { t: [LOOK[k].r1, LOOK[k].r2] }, u = ppm * cam.z, ax')
s.r('n = 16; g.lineCap = "round"; let px = ax, py = ay; for (let i = 1','n = 16; g.lineCap = "round"; const bend = (v) => { const wob = Math.sin(v * Math.PI) * (pull ? Math.sin(t * 60) * stretch * .6 : u * .16); return [ax + (bx - ax) * v + (by - ay) / (d || 1) * wob, ay + (by - ay) * v - (bx - ax) / (d || 1) * wob]; }; g.strokeStyle = "#241f27"; g.lineWidth = w + 4; g.beginPath(); for (let i = 0; i <= n; i++) { const e = bend(i / n); i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]); } g.stroke(); let px = ax, py = ay; for (let i = 1')
s.r('"sit", { wow: b.full > t, open','"sit", { small: 1, wow: b.full > t, open')
s.r('function icon(x, y, draw, run) { btn.push({ x: x - 27, y: y - 27, w: 54, h: 54, run }); g.fillStyle = "rgba(253,246,230,.9)"; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); g.save(); g.translate(x, y);','function icon(x, y, draw, run) { const u = H > W ? 1.45 : 1; btn.push({ x: x - 27 * u, y: y - 27 * u, w: 54 * u, h: 54 * u, run }); g.fillStyle = "rgba(255,250,238,.85)"; g.beginPath(); g.arc(x, y, 22 * u, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.scale(u, u);')
s.cut('  if (mode === "title") {','  else if (mode === "map")').r('  else if (mode === "map") { shade(.45);','  if (mode === "map") { shade(.45);')
s.r('icon(W - 146, 36, () => {','icon(up ? W - 218 : W - 148, up ? 52 : 36, () => {').r('icon(W - 90, 36, () => {','icon(up ? W - 136 : W - 92, up ? 52 : 36, () => {')
s.r('text(T.how, cx, low, 25, "center", "#ffe27a", 700, W - 40); }','text(T.how, cx, low, up ? 34 : 25, "center", "#ffe27a", 700, W - 40); }')
s.r('if (up) { text(T.kinds[k2][0], cx, low, 22, "center", "#fff"); text(T.tap + T.kinds[k2][1], cx, low + 32, 19, "center",','const nk = T.kinds[k2][0] || host.name(); if (up) { text(nk, cx, low, 30, "center", "#fff"); text(T.tap + T.kinds[k2][1], cx, low + 42, 25, "center",').r('cx, low + 66, 19, "center", "#ffe27a", 700, W - 40); } else text(T.kinds[k2][0] + (zh','cx, low + 84, 25, "center", "#ffe27a", 700, W - 40); } else text(nk + (zh')
s.r('cx, H - 70, 18, "center", "#f3cdb4", 600, W - 40)','cx, H - 60, 24, "center", "#f3cdb4", 600, W - 40)')
s.r('text(T.level.replace("{n}", level + 1), 20, 32, 22, "left", "#fff");','text(T.level.replace("{n}", level + 1), 20, 32, up ? 30 : 22, "left", "#fff");').r('g.fillStyle = "rgba(38,46,60,.55)"; round(18, 52, w, 15, 7.5);','g.save(); if (up) g.translate(0, 8); g.fillStyle = "rgba(38,46,60,.55)"; round(18, 52, w, 15, 7.5);').r('20, 84, 17, "left", "#ffe9c4");','20, up ? 90 : 84, up ? 23 : 17, "left", "#ffe9c4"); g.restore();').r('top = up ? 108 : 40','top = up ? 150 : 40')
s.cut('    } else {\n      shade(.42);','let bar = 0','    }\n  }\n}\n')
s.r('let bar = 0, tock = -1;','let bar = 0;')
s.cut('const STEP = 1 / 60;','let last = 0','const STEP = 1 / 60; const ready = size; size = () => { ready(); fresh(); };\n') if s.t.count('let last = 0')==1 else None
s.r('load(0); ','',0) if 'load(0); ' in s.t else None
s.r('let last = 0, acc = 0, pace = 1;','let acc = 0, pace = 1, told = 0;')
s.r('function loop(n) {\n  let d = Math.min(.05, (n - last) / 1000 || 0); last = n; look(d);','function loop(d) {\n  const n = now(); if (mode === "map") return; look(d);')
s.r('mix = Math.min(1, acc / STEP); draw(d); requestAnimationFrame(loop);','mix = Math.min(1, acc / STEP);\n  if (mode === "play") told = 0; else if (mode === "win" || mode === "lose") { told += d; if (told > .55 && told < 9) { told = 9; tell(); } }')
s.t+='''
/* how it went, for the card that all games share */
const total = () => LEVELS.reduce((a, _, i) => a + (save[i] || 0), 0);
function tell() {
  const win = mode === "win", last = level + 1 >= LEVELS.length, lines = [T.level.replace("{n}", level + 1) + " · " + T.wreck + " " + Math.round(wreck * 100) + "%"];
  host.over(total(), { title: win ? T.win[stars - 1] : T.lose, good: win, stars: win ? stars : -1, names: T.stars, lines, worth: win ? 9 + stars * 4 + fresher * 6 : 3 + wreck * 8, next: win ? (last ? T.map : T.next) : "", go: () => { if (win) nextLevel(); else play(level); }, skip: !win && fails[level] > 2 && !last ? { s: T.skip, go: skip } : null });
}
return {
  get S() { return S; }, get mode() { return mode; }, get state() { return { level, mode, stars, wreck, flying: !!flyer, loose, wait: loose && loose.wait, anchor: [sx(ANCHOR.x), sy(ANCHOR.y)], u: ppm * cam.z, team: team.join(""), fruits: fruits.filter((f) => !f.gone).length, bodies: items.length + pieces.length, btn }; }, score: total, LEVELS, shoot(x, y) { fling(x, y); }, ability, play,
  begin(b, keep) { zh = K.zh; T = zh ? ZH : EN; save = keep; g = K.g; told = 0; aim = null; size(); play(reached()); acc = 0; pace = 1; bar = 0; }, resize() { layers = null; words.clear(); size(); }, dress(w) { WORN = w; },
  frame(d) { loop(d); }, draw() { g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); draw(0); }, down: IN.down, move: IN.move, up: IN.up, key: IN.key, rest() { aim = null; pull = null; },
}; }
'''
open(OUT+'fling.js','w',encoding='utf-8').write(HEAD+s.t); print('fling ok')
