// The tree house: where the lemur lives. Everything else opens from here.
import { K, TAU, clamp, lerp, rnd, pick, ease, back, ell, box, round, text, width, star, coin, ui, button, voice, sfx, chord, buzz, tone, hiss } from "./kit.js";
import { A, gold } from "./app.js";
import * as R from "./save.js";
import { t } from "./texts.js";
import { icon } from "./icons.js";
import { room, lamp, place, night, hour } from "./room.js";
import { makePet } from "./pet.js";
import { lemur, pose, SKINS } from "./lemur.js";
import { CLOTHES, show } from "./wear.js";
import { props } from "./train.js";
const SHEETS = ["food", "train", "dress", "play", "pk"], nm = (o) => (K.zh ? o.zh : o.en);
let pet, sheet = "", last = "", sk = 0, cam = [0, 0], press = null, drag = null, bite = null, poke = [], fly = null, flyIn = 9, bub = 0, trying = null, work = null, modal = null, foe = 0, dark = false, touches = 0, rub = 0, intro = null, mouse = null, saveIn = 0;
const S = () => A.s;
export const worn = (s) => ({ hat: s.worn.hat, face: s.worn.face, neck: s.worn.neck, back: s.worn.back });
function sync() { pet.w = worn(S()); if (trying) pet.w[CLOTHES[trying].slot] = trying; pet.o.grow = R.grown(S()); pet.feel(S().mood, S().full); pet.asleep = dark; }
/* ---------- where the lemur stands ---------- */
function rect() { const { W, H, wide } = K; if (wide) return [W - 430, 0, 430, H]; const h = Math.min({ food: 348, train: 300, dress: 398, play: 346, pk: 372, set: 270 }[sheet || last] || 340, H * .62); return [0, H - h, W, h]; }
function stand() {
  const { W, H, wide } = K, r = rect(), k = ease(sk);
  const a = wide ? [W / 2 - 14, H - 122] : [W / 2 - 14, H - 208], size = Math.min(1.22, (a[1] - (wide ? 86 : 118)) / 246) * (.84 + .16 * R.grown(S()));
  if (wide) return { x: a[0], y: a[1], k: size, cam: [-215 * k, 0] };
  const up = r[1] - 22, s2 = Math.min(size, (up - 104) / 246); return { x: a[0], y: a[1], k: lerp(size, s2, k), cam: [0, (up - a[1]) * k] };
}
function open(name) { if (sheet === name) return; if (dark && name !== "set") wake(); sheet = last = name; trying = null; foe = Math.min(S().rank, R.RIVALS.length - 1); sfx.open(); if (name === "dress") pet.play("show"); if (name === "food" && S().full < 90) pet.play("want", .5); }
function close() { if (!sheet) return; sheet = ""; trying = null; sfx.shut(); sync(); }
function wake() { dark = false; pet.asleep = false; pet.play("wake"); voice.hi(); }
/* ---------- eating ---------- */
function eat(id, x, y) {
  if (bite || work) return; const s = S(), r = R.feed(s, id); if (r === "full") { pet.play("no"); voice.no(); return A.say(t("stuffed")); } if (r === "poor") { pet.play("sad", 1.2); voice.no(); return A.say(t("poor")); }
  bite = { id, x, y, t: 0 }; pet.play("want", .5); if (s.tip === 1) s.tip = 2; A.save();
}
function ate(id) { const f = R.food(id); pet.play("chew"); voice.yum(); buzz([12, 60, 12]); const m = pet.local(...pet.mouth()); pet.bit({ leaf: "#6fb04a", fig: "#7d4a8c", banana: "#ffd23f", mango: "#ff9d2e", melon: "#f2514e", cake: "#fff6ea" }[id], m[0], m[1], 9); pet.then = () => { if (f.cost) { pet.bit("heart", 40, -210, id === "cake" ? 6 : 3); pet.play(id === "cake" || id === "melon" ? "jump" : "giggle", .9); } }; if (f.stat) grow.push({ ks: f.stat === "all" ? R.STATS : [f.stat], n: f.up, t: 0 }); grewUp(); }
let grow = [];
function grewUp() { if (A.grew()) { const n = R.earn(S(), 15); modal = { k: "up", t: 0, n }; sfx.level(); A.confetti(K.W / 2, K.H * .45, 40); pet.play("jump", 2); } }
/* ---------- training: eight taps, then it is stronger ---------- */
const WORK = { str: "lift", spd: "run", agi: "swing" };
function begin(k) { const s = S(); if (s.full < R.TRAIN.hungry) { pet.play("sad", 1.4); voice.sad(); return A.say(t("tired")); } sheet = ""; work = { k, n: 0, t: 0, v: 0, done: 0, goal: 8 }; pet.still = true; pet.stop(); sfx.open(); }
function rep() { const w = work; if (!w || w.done || w.v > .42) return; w.v = 1; w.n++; w.hit = 1; buzz(12); tone(330 * Math.pow(2, w.n * 2 / 12), .12, "triangle", .1); ({ str: () => sfx.thud(.1), spd: () => hiss(.08, 1400, .12, "bandpass"), agi: () => sfx.whoosh() })[w.k](); if (w.n >= w.goal) w.done = .001; }
function finish() { const k = work.k, n = R.train(S(), k); work = null; pet.still = false; grow.push({ ks: [k], n, t: 0 }); chord([0, 4, 7, 12], 587, .07); pet.play("jump", 1.15); voice.cheer(); A.save(); sheet = last = "train"; grewUp(); }
/* ---------- touching ---------- */
function touch(where) {
  const s = S(), n = K.t; poke = poke.filter((p) => n - p < 3.2); poke.push(n); touches++; if (s.tip === 0 && touches > 2) s.tip = 1; buzz(8);
  if (poke.length > 9) { poke = []; pet.play("cross"); return voice.no(); } s.mood = Math.min(100, s.mood + .8);
  const say = { head: ["giggle", voice.giggle], belly: ["tickle", voice.giggle], tail: ["tail", voice.oh], feet: ["hop", () => tone(420, .14, "triangle", .1, 820)], left: ["five", sfx.pop], right: ["five", sfx.pop] }[where]; pet.left = where === "left"; pet.play(say[0]); say[1](); if (Math.random() < .5) pet.bit("heart", 46, -215, 1); if (where === "left" || where === "right") pet.bit("#ffe27a", where === "left" ? -88 : 88, -135, 6);
}
function grab(i) { const s = S(), id = s.found[i], p = spot(i); s.found.splice(i, 1); if (id === "coins") { const n = R.earn(s, 8 + Math.floor(rnd(6))); A.coins(p[0] + cam[0], p[1] + cam[1], n); A.say(t("got", n), true); } else { s.larder[id] = (s.larder[id] || 0) + 1; sfx.pop(); A.say(t("found") + "： " + t(id) + " +1", true); } pet.play("jump", .58); voice.hi(); A.save(); }
const spot = (i) => { const p = place().lie; return [p[0] + [0, 32, -26][i], p[1] + [0, 13, 15][i]]; };
/* ---------- small drawings ---------- */
function meter(x, y, w, v, ic, c) { icon(ic, x + 11, y, .58); box(x + 27, y - 7.5, w - 27, 15, 7.5, "rgba(43,24,18,.62)"); const q = (w - 31) * clamp(v / 100, .06, 1); box(x + 29, y - 5.5, q, 11, 5.5, v < 28 ? "#f0704f" : c); K.g.fillStyle = "rgba(255,255,255,.35)"; round(x + 32, y - 4, Math.max(3, q - 6), 3, 1.5); K.g.fill(); }
function hud() {
  const s = S(), { W, wide } = K, y = 31 + K.top, g = K.g; const gw = Math.max(86, width(String(Math.round(A.shown)), 20, 800) + 52); box(12, y - 17, gw, 34, 17, "rgba(43,24,18,.72)"); gold(32, y, Math.round(A.shown), 20, "#ffe9b0"); A.chip = [32, y];
  const lv = R.stage(s), name = s.name, tw = width(name, 19, 800), cx = wide ? 210 : W / 2 + 14; if (name) { star(cx - tw / 2 - 15, y - 1, 14, "#ffc62e", "#2b1812"); text(String(lv), cx - tw / 2 - 15, y, 12.5, "#4a2b05", { wt: 900 }); text(name, cx + 6, y, 19, "#fff", { wt: 800, line: "#2b1812" }); }
  const on = ui.area("set", W - 56, y - 22, 50, 44, () => (sheet === "set" ? close() : open("set"))); if (!(wide && sheet)) { ell(W - 31, y + (on ? 2 : 0), 19, 19, 0, "rgba(43,24,18,.72)"); icon("gear", W - 31, y + (on ? 2 : 0), .72); }
  if (wide) { meter(12, y + 34, 158, s.full, "fig", "#f2a637"); meter(182, y + 34, 158, s.mood, "mood", "#ff7f8f"); } else { meter(14, y + 38, 184, s.full, "fig", "#f2a637"); meter(222, y + 38, 184, s.mood, "mood", "#ff7f8f"); }
}
function nav(k) {
  const { W, H, wide } = K, n = SHEETS.length, step = wide ? 104 : (W - 16) / n, x0 = W / 2 - step * (n - 1) / 2, y = H - 60 - K.bottom + (1 - k) * 150; if (k < .02) return;
  box(x0 - step / 2 - 2, y - 38, step * n + 4, 90, 26, "rgba(58,28,14,.55)");
  SHEETS.forEach((id, i) => { const x = x0 + i * step, on = ui.area(id, x - step / 2, y - 46, step, 98, () => open(id)), big = id === "play", r = big ? 35 : 30, yy = y - (big ? 11 : 6) + (on ? 3 : 0); ell(x, yy + 4, r, r, 0, big ? "#b26d08" : "#8d5a30"); ell(x, yy, r, r, 0, big ? "#ffc434" : "#fff3dc"); ell(x, yy, r - 4, r - 4, 0, big ? "#ffd564" : "#fffaf0"); icon(id === "pk" && S().rank >= 12 ? "crown" : id, x, yy, big ? 1.22 : 1.02); text(t(id), x, y + 37, 14.5, "#fff", { wt: 800, max: step - 4 }); });
}
/* ---------- the sheets ---------- */
function paper(x, y, w, h, title, ic) { const g = K.g, wide = K.wide; if (wide) { g.fillStyle = "#6b3a1a"; g.fillRect(x - 8, 0, w + 8, K.H); g.fillStyle = "#fbf0da"; g.fillRect(x, 0, w, K.H); } else { box(x - 6, y - 7, w + 12, h + 60, 30, "#6b3a1a"); box(x, y, w, h + 50, 25, "#fbf0da"); } ui.area("paper", x, y, w, h, null); icon(ic, x + 32, y + 30, .76); text(title, x + 60, y + 31, 22, "#4d2f1c", { align: "left", wt: 800 }); const on = ui.area("close", x + w - 60, y + 2, 58, 54, close); ell(x + w - 31, y + 30, 18, 18, 0, on ? "#dcc7a0" : "#eedfbf"); icon("close", x + w - 31, y + 30, .8); }
function card(key, x, y, w, h, run, o) { o = o || {}; const on = ui.area(key, x, y, w, h, run), d = on ? 3 : 0; box(x, y + 4, w, h, 16, o.edge || "#d9c199"); box(x, y + d, w, h, 16, o.fill || "#fffaf0"); return y + d; }
const DRAW = {
  food(x, y, w, h) {
    const s = S(), cw = (w - 52) / 3, wide = K.wide, ch = wide ? 172 : Math.min(118, (h - 108) / 2); R.FOODS.forEach((f, i) => { const X = x + 16 + (i % 3) * (cw + 10), Y0 = y + 58 + Math.floor(i / 3) * (ch + 12), have = s.larder[f.id] || 0, can = have || s.gold >= f.cost, held = drag && drag.id === f.id && drag.on, Y = card("food:" + f.id, X, Y0, cw, ch, () => eat(f.id, X + cw / 2, Y0 + 40)), g = K.g;
      if (!can) g.globalAlpha = .45; if (!held) icon(f.id, X + cw / 2 - (f.stat ? 8 : 0), Y + ch * .32, ch / 92 * (wide ? .92 : 1)); if (f.stat) { const ks = f.stat === "all" ? R.STATS : [f.stat]; ks.forEach((k, n) => icon(k, X + cw - 16, Y + 18 + n * 21, .5)); } text(t(f.id), X + cw / 2, Y + ch * .66, 16, "#4d2f1c", { wt: 700, max: cw - 10 }); if (have) text("× " + have, X + cw / 2, Y + ch * .86, 17, "#2e8a5b", { wt: 800 }); else if (!f.cost) text(t("free"), X + cw / 2, Y + ch * .86, 15, "#2e8a5b", { wt: 800 }); else gold(X + cw / 2 - 11 - String(f.cost).length * 3, Y + ch * .86, f.cost, 17); g.globalAlpha = 1; });
    text(t("foodtip"), x + w / 2, y + 58 + 2 * (ch + 12) + 8, 14, "#8a6b4c", { wt: 600 });
  },
  train(x, y, w, h) {
    const s = S(), cw = (w - 52) / 3, ch = K.wide ? 230 : Math.min(186, h - 100); R.STATS.forEach((k, i) => { const X = x + 16 + i * (cw + 10), Y = card("train:" + k, X, y + 58, cw, ch, () => begin(k)); icon(WORK[k], X + cw / 2, Y + ch * .22, 1.35); text(t(WORK[k]), X + cw / 2, Y + ch * .46, 17, "#4d2f1c", { wt: 800, max: cw - 8 }); box(X + 12, Y + ch * .58, cw - 24, ch * .33, 12, "#f3e3c2"); icon(k, X + 33, Y + ch * .745, .72); text(String(s[k]), X + cw / 2 + 16, Y + ch * .69, 23, "#4d2f1c", { wt: 800 }); text(t(k), X + cw / 2 + 16, Y + ch * .835, 13, "#8a6b4c", { wt: 700, max: cw - 62 }); });
    text(t("traintip"), x + w / 2, y + 58 + ch + 24, 14, "#8a6b4c", { wt: 600, max: w - 30 });
  },
  dress(x, y, w, h) {
    const s = S(), ids = Object.keys(CLOTHES), cw = (w - 32 - 24) / 4, ch = K.wide ? 108 : Math.min(86, (h - 128) / 3 - 7); ids.forEach((id, i) => { const c = CLOTHES[id], own = s.own.includes(id), on = s.worn[c.slot] === id, X = x + 16 + (i % 4) * (cw + 8), Y = card("wear:" + id, X, y + 56 + Math.floor(i / 4) * (ch + 8), cw, ch, () => { if (own) { if (on && trying === null) { delete s.worn[c.slot]; sfx.shut(); } else { s.worn[c.slot] = id; sfx.pop(); pet.play("show"); } trying = null; A.save(); } else { trying = trying === id ? null : id; if (trying) { pet.play("show"); sfx.pop(); } } sync(); }, { fill: trying === id ? "#ffe9ad" : on ? "#d9f0dd" : "#fffaf0", edge: trying === id ? "#e2ab35" : on ? "#8fc49b" : "#d9c199" });
      const g = K.g; g.save(); g.beginPath(); g.rect(X, Y, cw, ch - 20); g.clip(); show(id, X + cw / 2, Y + ch * .37, .4 * Math.min(1.2, ch / 86)); g.restore(); if (on) icon("tick", X + cw / 2, Y + ch - 13, .8); else if (own) text(K.zh ? "有" : "Yours", X + cw / 2, Y + ch - 13, 14, "#2e8a5b", { wt: 800 }); else if (c.prize) icon("crown", X + cw / 2, Y + ch - 13, .5); else { gold(X + cw / 2 - 5 - String(c.cost).length * 3.4, Y + ch - 13, c.cost, 15, s.gold >= c.cost ? "#4a2b05" : "#a08a70"); } });
    const by = y + 56 + 3 * (ch + 8) + 26; if (trying) { const c = CLOTHES[trying]; text(nm(c), x + 20, by, 19, "#4d2f1c", { align: "left", wt: 800, max: w - 210 }); if (c.prize) text(t("prize"), x + w - 18, by, 14, "#8a6b4c", { align: "right", wt: 700, max: w - 130 }); else button("buy", t("buy") + " " + c.cost, x + w - 92, by, 150, 42, () => buy(trying), { main: true, off: s.gold < c.cost, icon: (a, b) => coin(a, b, 11), px: 19 }); } else text(t("dresstip"), x + w / 2, by, 14.5, "#8a6b4c", { wt: 600 });
  },
  play(x, y, w, h) {
    const s = S(), ch = K.wide ? 122 : Math.min(84, (h - 72) / 3 - 8); [["leap", "leapg"], ["catch", "catchg"], ["fling", "flingg"]].filter((q) => A.scenes.game.has(q[0])).forEach(([id, ic], i) => { const Y = card("game:" + id, x + 16, y + 56 + i * (ch + 9), w - 32, ch, () => A.go("game", id), { fill: ["#fff4d3", "#e4f4dd", "#e2effb"][i], edge: ["#e2bd63", "#9cc596", "#93b9dc"][i] }); ell(x + 60, Y + ch / 2, 31, 31, 0, "#fff"); icon(ic, x + 60, Y + ch / 2, 1.2); text(t(id), x + 106, Y + ch * .33, 20, "#4d2f1c", { align: "left", wt: 800 }); text(t(id + "d"), x + 106, Y + ch * .66, 15, "#7d6148", { align: "left", wt: 600, max: w - 250 }); const b = s.best[id]; text(b ? t("best") : t("none"), x + w - 60, Y + ch * .32, b ? 13 : 12.5, "#8a6b4c", { wt: 700, max: 84 }); if (b) text(id === "fling" ? "★ " + b : String(b), x + w - 60, Y + ch * .64, 22, "#4d2f1c", { wt: 800 }); });
  },
  pk(x, y, w, h) {
    const s = S(), r = R.RIVALS[foe], g = K.g, wide = K.wide, top = y + 58, ph = wide ? 220 : 160, beaten = foe < s.rank; box(x + 16, top, w - 32, ph, 18, "#e5f0dc"); g.save(); round(x + 16, top, w - 32, ph, 18); g.clip(); ell(x + 100, top + ph, 120, 26, 0, "#c4dcb1"); rival(foe, x + 92, top + ph - 12, wide ? .8 : .56); g.restore();
    if (foe > 0) { button("prev", "‹", x + 34, top + 26, 34, 34, () => { foe--; sfx.pop(); }, { px: 24 }); } if (foe < Math.min(s.rank, 11)) button("next", "›", x + 172, top + 26, 34, 34, () => { foe++; sfx.pop(); }, { px: 24 });
    const X = x + 196; text(nm(r), X, top + 25, 21, "#33422c", { align: "left", wt: 800, max: w - 260 }); if (beaten) icon("tick", x + w - 40, top + 25, .8); text(t("next", foe + 1) + " · " + t("cpu"), X, top + 49, 13.5, "#5f7355", { align: "left", wt: 700, max: w - 220 });
    const most = Math.max(...R.STATS.map((k) => Math.max(s[k], r[k]))), bw = w - 16 - 18 - 196 - 24; R.STATS.forEach((k, i) => { const Y = top + (wide ? 78 : 72) + i * (wide ? 40 : 25); icon(k, X + 9, Y + 4, .56); box(X + 26, Y - 5, bw, 8, 4, "rgba(60,80,50,.14)"); box(X + 26, Y - 5, Math.max(7, bw * s[k] / most), 8, 4, "#f2a637"); box(X + 26, Y + 5, bw, 8, 4, "rgba(60,80,50,.14)"); box(X + 26, Y + 5, Math.max(7, bw * r[k] / most), 8, 4, "#7f9a74"); });
    text(s.name, X + 26, top + ph - 12, 12.5, "#b97408", { align: "left", wt: 800, max: bw / 2 }); text(nm(r), X + 26 + bw, top + ph - 12, 12.5, "#5f7355", { align: "right", wt: 800, max: bw / 2 });
    ["arm", "race"].forEach((k, i) => { const bx = x + 16 + (w - 42) / 4 + i * ((w - 42) / 2 + 10), o = R.odds(s, r, k), by = top + ph + 38; button("duel:" + k, t(k), bx, by, (w - 42) / 2, 52, () => A.go("duel", { i: foe, kind: k }), { main: o > .3, px: 21, icon: (a, b) => icon(k === "arm" ? "str" : "spd", a, b, .72) }); text(t(o > .72 ? "easy" : o > .3 ? "even" : "hard"), bx, by + 44, 15, o > .72 ? "#2e8a5b" : o > .3 ? "#9a6a14" : "#b4473a", { wt: 800 }); });
  },
  set(x, y, w, h) {
    const s = S(); button("name", t("rename") + "： " + s.name, x + w / 2, y + 88, w - 60, 46, () => { sheet = ""; intro = { step: 2, t: 9, i: names().indexOf(s.name), again: true }; }, { px: 19 }); button("mute", t("sound") + "： " + t(K.mute ? "offf" : "on"), x + w / 2, y + 146, w - 60, 46, () => { K.mute = s.mute = !K.mute; A.save(); sfx.pop(); }, { px: 19 }); if (K.P.share) button("share", t("share"), x + w / 2, y + 262, w - 60, 46, () => K.P.share(s.name), { px: 19 }); button("lang", K.zh ? "English" : "中文", x + w / 2, y + 204, w - 60, 46, () => { K.zh = !K.zh; s.lang = K.zh ? "zh" : "en"; A.save(); }, { px: 19 });
  },
};
const poses = R.RIVALS.map((r, i) => Object.assign(pose(), { side: -1, tail: 1, mouth: i % 3 ? "smile" : "grin", brow: i > 8 ? .7 : 0 }));
export function rival(i, x, y, k) { const r = R.RIVALS[i], o = poses[i]; o.blink = (K.t * .33 + i * .37) % 1 < .035 ? 1 : 0; o.lx = Math.sin(K.t * .8 + i) * .7; const g = K.g; g.save(); g.translate(x, y); g.scale(k, k); lemur(SKINS[r.skin], o, r.w); g.restore(); }
function buy(id) { const s = S(), c = CLOTHES[id]; if (s.gold < c.cost) { pet.play("sad", 1.3); voice.no(); return A.say(t("poor")); } s.gold -= c.cost; s.own.push(id); s.worn[c.slot] = id; trying = null; sync(); sfx.buy(); A.confetti(pet.x + cam[0], pet.yy - 200 + cam[1], 26); pet.play("jump", 1.15); voice.cheer(); s.mood = Math.min(100, s.mood + 12); if (s.tip === 3) s.tip = 4; A.save(); }
const names = () => R.NAMES[K.zh ? "zh" : "en"];
/* ---------- first visit ---------- */
function basket(x, y, k, shake) { const g = K.g; g.save(); g.translate(x, y); g.rotate(shake); g.scale(k, k); g.lineWidth = 7; g.strokeStyle = "#2f2530"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-74, -58); g.quadraticCurveTo(-66, 0, -44, 4); g.lineTo(44, 4); g.quadraticCurveTo(66, 0, 74, -58); g.closePath(); g.stroke(); g.fillStyle = "#cf9147"; g.fill(); g.save(); g.clip(); g.strokeStyle = "rgba(110,60,20,.4)"; g.lineWidth = 5; for (let r = 0; r < 5; r++) for (let i = -6; i < 7; i++) { g.beginPath(); g.moveTo(i * 24 + (r % 2) * 12 - 9, -52 + r * 13); g.quadraticCurveTo(i * 24 + (r % 2) * 12, -46 + r * 13, i * 24 + (r % 2) * 12 + 9, -52 + r * 13); g.stroke(); } g.restore(); round(-82, -72, 164, 21, 10); g.lineWidth = 7; g.strokeStyle = "#2f2530"; g.stroke(); g.fillStyle = "#e5ab5e"; g.fill(); g.restore(); }
function introDraw() {
  const st = stand(), g = K.g, q = intro; if (q.step === 0) { const sh = Math.sin(K.t * 22) * .05 * Math.max(0, Math.sin(K.t * 1.7)); g.save(); g.translate(st.x + 14, st.y); g.scale(1.5, 1.5); const pk = Math.max(0, Math.sin(K.t * 1.7 + 2.4)); g.save(); g.beginPath(); g.rect(-120, -190, 240, 128); g.clip(); for (const s of [-1, 1]) { g.save(); g.translate(s * 34, -50 - pk * 22); g.rotate(s * .45); ell(0, 0, 17, 25, 0, "#241f27"); ell(0, 0, 12.5, 20, 0, "#fdf3e2"); ell(0, 3, 7, 13, 0, "#f59a94"); g.restore(); } g.restore(); g.restore(); basket(st.x + 14, st.y, 1.5, sh); caption(t("start"), st.y + 48); ui.area("basket", 0, 60, K.W, K.H - 60, () => { q.step = 1; q.t = 0; sfx.pop(); voice.oh(); buzz([20, 50, 20]); A.confetti(st.x, st.y - 100, 30); pet.play("jump", 1.15); }); }
  else if (q.step === 1) { if (q.t < .5) { g.globalAlpha = 1 - q.t * 2; basket(st.x + 14, st.y + q.t * 60, 1.5 + q.t, 0); g.globalAlpha = 1; } }
  else { const w = Math.min(380, K.W - 30), x = K.wide ? K.W - w / 2 - 40 : K.W / 2, y = K.wide ? K.H / 2 : K.H - 112, k = back(q.t * 3), nme = names()[(q.i + 10) % 10] || names()[0]; ui.area("mod", 0, 0, K.W, K.H, null); g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); box(x - w / 2 - 6, y - 96, w + 12, 192, 28, "#6b3a1a"); box(x - w / 2, y - 90, w, 180, 24, "#fbf0da"); text(t("callit"), x, y - 62, 18, "#7d6148", { wt: 700 }); text(nme, x, y - 18, 38, "#4d2f1c", { wt: 900 }); button("dice", t("other"), x - w / 4 + 2, y + 50, w / 2 - 22, 50, () => { q.i = (q.i + 1) % 10; pet.play(pick(["look", "giggle", "hop"])); }, { px: 19, icon: (a, b) => icon("dice", a, b, .7) }); button("named", t("ok"), x + w / 4 - 2, y + 50, w / 2 - 22, 50, () => { S().name = nme; intro = null; sync(); pet.play("jump", 1.15); voice.cheer(); A.confetti(pet.x, pet.yy - 120, 30); A.save(); }, { main: true, px: 20 }); g.restore(); }
}
function caption(s, y) { const w = Math.min(K.W - 30, width(s, 19, 800) + 40); box(K.W / 2 - w / 2, y - 22, w, 44, 22, "rgba(43,24,18,.82)"); text(s, K.W / 2, y + 1, 19, "#fff", { wt: 800, max: w - 24 }); }
/* ---------- a hand that shows the next step, only during the first minutes ---------- */
function guide() {
  const s = S(); if (intro || modal || work || A.next || dark || s.tip > 4 || bite) return; const { W, H, wide } = K, step = wide ? 104 : (W - 16) / 5, nx = (i) => W / 2 + (i - 2) * step; let at = null, say = "";
  if (s.tip === 0) { if (!sheet) { at = [pet.x + 34 + Math.sin(K.t * 3) * 30, pet.top() + 62 * pet.k]; say = t("tap1"); } } else if (s.tip === 1) { if (!sheet) { at = [nx(0), H - 78]; say = t("tap2"); } else if (sheet === "food") { const r = rect(), cw = (r[2] - 52) / 3; at = [r[0] + 26 + cw * 1.5 + 6, r[1] + 122]; } } else if (s.tip === 2) { if (!sheet) { at = [nx(3), H - 82]; say = t("tap3"); } } else if (s.tip === 3 && s.gold >= 60 && !giftOn()) { if (!sheet) { at = [nx(2), H - 78]; say = t("tap4"); } } else if (s.tip === 4 && s.str + s.spd + s.agi > 8) { if (!sheet) { at = [nx(4), H - 78]; say = t("tap5"); } }
  if (!at) return; const b = Math.abs(Math.sin(K.t * 4)) * 9; icon("hand", at[0] + 9, at[1] + 26 + b, 1.15, -.25); if (say) { const w = width(say, 17, 800) + 34, y = wide ? H - 58 : H - 140, x = wide ? W / 2 + 276 + w / 2 : clamp(s.tip === 0 ? W / 2 : at[0], w / 2 + 8, W - w / 2 - 8); box(x - w / 2, y - 19, w, 38, 19, "#2e8a5b"); text(say, x, y + 1, 17, "#fff", { wt: 800 }); }
}
const giftOn = () => S().tip >= 3 && R.giftReady(S(), K.P.now());
/* ---------- a thought: only a picture, now and then ---------- */
function thought() { const s = S(); if (sheet || work || dark || bite || modal || intro || s.tip < 3) return; const id = giftOn() ? "gift" : s.full < 34 ? "food" : s.mood < 42 ? "play" : ""; if (!id) return; const c = (K.t - bub) % 13; if (c > 5) return; const k = back(c * 4) * clamp((5 - c) * 6, 0, 1), x = pet.x + 92 * pet.k, y = Math.max(108, pet.top() - 2), g = K.g; g.save(); g.translate(x, y); g.scale(k, k); ell(-28, 38, 5, 5, 0, "#fff"); ell(-18, 27, 8, 8, 0, "#fff"); ell(0, 0, 31, 28, 0, "#fff"); icon(id === "food" ? "fig" : id, 0, 0, .95); g.restore(); ui.area("think", x - 34, y - 34, 68, 72, () => (id === "gift" ? openGift() : open(id))); }
function openGift() { const g = R.takeGift(S(), K.P.now()); modal = { k: "gift", t: 0, g, n: (S().gift.n - 1) % 7 }; sfx.level(); buzz([15, 40, 15]); A.save(); }
function modalDraw() {
  const g = K.g, m = modal, { W, H } = K, x = W / 2, y = H / 2 - 10, k = back(m.t * 3.2), w = Math.min(360, W - 36); g.fillStyle = "rgba(30,14,20," + .55 * clamp(m.t * 5, 0, 1) + ")"; g.fillRect(0, 0, W, H); ui.area("mod", 0, 0, W, H, null); g.save(); g.translate(x, y); g.scale(k, k); const hh = m.k === "gift" ? 168 : 132; box(-w / 2 - 6, -hh - 6, w + 12, hh * 2 + 12, 30, "#6b3a1a"); box(-w / 2, -hh, w, hh * 2, 25, "#fbf0da");
  if (m.k === "gift") { text(t("gift"), 0, -134, 25, "#4d2f1c", { wt: 900 }); const both = m.g.food; g.save(); g.translate(both ? -62 : 0, -66); g.rotate(K.t * .4); g.fillStyle = "rgba(255,205,80,.35)"; for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-13, -56); g.lineTo(13, -56); g.fill(); } g.restore(); coin(both ? -62 : 0, -70, 27, Math.sin(K.t * 2) * .5); text("+" + m.g.gold, both ? -62 : 0, -24, 23, "#4a2b05", { wt: 900 }); if (both) { icon(both, 62, -70, 1.7); text(t(both) + " +1", 62, -24, 18, "#4a2b05", { wt: 800, max: 130 }); }
    for (let i = 0; i < 7; i++) { const X = (i - 3) * 44, on = i <= m.n; ell(X, 28, 17, 17, 0, on ? "#ffc62e" : "#ecdcb9"); if (on) icon("tick", X, 28, .7); else text(String(i + 1), X, 29, 15, "#a08a70", { wt: 800 }); } text(t("day", m.n + 1) + " · " + t("tomorrow"), 0, 66, 15, "#8a6b4c", { wt: 700 }); }
  else { star(0, -74, 34, "#ffc62e", "#4d2f1c"); text(String(A.stage), 0, -71, 27, "#4a2b05", { wt: 900 }); text(t("up"), 0, -14, 23, "#4d2f1c", { wt: 900, max: w - 30 }); text(S().name + " · " + t("t" + R.title(S())) + " · " + t("lv", A.stage), 0, 16, 16, "#8a6b4c", { wt: 700, max: w - 30 }); gold(-24, 44, "+" + m.n, 20); }
  g.restore(); if (m.t > .35) button("okay", t(m.k === "gift" ? "take" : "go"), x, y + hh - 40, 190, 52, () => { if (m.k === "gift") A.coins(x, y - 60, m.g.gold); else A.coins(x, y, m.n); modal = null; pet.play("jump", 1.15); voice.cheer(); }, { main: true, px: 22 });
}
/* ---------- the scene ---------- */
export const home = {
  enter(arg) { const s = S(), away = R.pass(s, K.P.now()), n = night(hour()); if (!pet) pet = makePet("ring"); pet.quiet = false; pet.still = false; pet.stop(); sheet = ""; sk = 0; drag = bite = work = modal = fly = press = null; trying = null; flyIn = rnd(7, 13); bub = K.t; dark = s.name && n > .9 && away > 2; pet.asleep = dark; intro = s.name ? null : { step: 0, t: 0, i: 0 }; sync(); if (!intro && !dark) { if (away > .75) { pet.play("jump", 1.72); A.say(t("away"), true); } else pet.play("hi"); } home.greet = !dark; if (arg && arg.sheet) open(arg.sheet); grewUp(); },
  update(dt) {
    const s = S(); sk = clamp(sk + (sheet ? dt : -dt) * 4.5, 0, 1); if (intro) { intro.t += dt; if (intro.step === 1 && intro.t > 1.5) { intro.step = 2; intro.t = 0; intro.i = Math.floor(rnd(10)); pet.play("hi"); voice.hi(); } } if (modal) modal.t += dt; for (const q of grow) q.t += dt; grow = grow.filter((q) => q.t < 1.7);
    if ((saveIn += dt) > 20) { saveIn = 0; R.pass(s, K.P.now()); A.save(); }
    const st = stand(); pet.x = st.x; pet.yy = st.y; pet.k = st.k; cam = st.cam;
    /* what it looks at: the finger, the food, the butterfly */
    if (drag && drag.on) pet.look(drag.x - cam[0], drag.y - cam[1], true); else if (press) pet.look(press.x - cam[0], press.y - cam[1], true); else if (fly) pet.look(fly.x, fly.y); else if (mouse && K.t - mouse.t < 2.4) pet.look(mouse.x - cam[0], mouse.y - cam[1]); else pet.gaze = null;
    if (drag && drag.on) { const m = pet.mouth(), d = Math.hypot(drag.x - cam[0] - m[0], drag.y - cam[1] - m[1]); if (d < 120 && !dark) pet.play("want", .3); }
    if (bite) { bite.t += dt * 3.4; if (bite.t >= 1) { const id = bite.id; bite = null; ate(id); } }
    if (work) { const w = work; w.t += dt; w.v = Math.max(0, w.v - dt * 2.3); if (w.done && (w.done += dt) > .75) finish(); } pet.base = work ? props.pose(work, R.grown(s)) : {}; sync();
    if (!sheet && !work && !dark && !intro && !modal) { if (fly) { fly.t += dt; fly.x = lerp(-30, K.W + 30, fly.t / 9); if (fly.dir < 0) fly.x = K.W - fly.x; fly.y = pet.top() - 6 + Math.sin(fly.t * 1.7) * 46 + Math.sin(fly.t * 5) * 9; if (fly.t > 9) { fly = null; flyIn = rnd(16, 34); } } else if ((flyIn -= dt) < 0) fly = { t: 0, x: -40, y: 200, dir: pick([-1, 1]), c: pick(["#ff9f43", "#5aa9e6", "#ff7f9f", "#b48cf2"]) }; } else fly = null;
    pet.update(dt); if (work) pet.y += work.y || 0;
  },
  draw() {
    const g = K.g, s = S(); ui.clear(); g.save(); g.translate(Math.round(cam[0] / K.S * K.d) * K.S / K.d, Math.round(cam[1] / K.S * K.d) * K.S / K.d); const { p, n } = room({ rank: s.rank, dark });
    if (!intro) { if (giftOn() && !work) { const b = Math.max(0, Math.sin(K.t * 2.2)) ** 6 * 9, [x, y] = p.gift; ell(x, y + 21, 26, 6, 0, "rgba(40,16,6,.3)"); icon("gift", x, y - b, 1.35, Math.sin(K.t * 9) * .02 * b); if (!sheet) ui.area("gift", x - 36, y - 40, 72, 76, openGift); } s.found.forEach((id, i) => { const [x, y] = spot(i); ell(x, y + 14, 17, 5, 0, "rgba(40,16,6,.28)"); if (id === "coins") { coin(x - 7, y + 3, 10); coin(x + 7, y + 4, 10); coin(x, y - 5, 11); } else icon(id, x, y, .85); if (Math.sin(K.t * 3 + i * 2) > .93) star(x + 11, y - 13, 6, "#fff"); if (!sheet && !work) ui.area("find" + i, x - 22, y - 26, 44, 50, () => grab(i)); }); }
    lamp({ dark }, p, n); if (!sheet && !work && !intro) ui.area("lamp", p.lamp[0] - 30, p.lamp[1] - 40, 60, 76, () => { if (dark) wake(); else { dark = true; pet.stop(); fly = null; voice.yawn(); } });
    if (!(intro && intro.step === 0) && !(intro && intro.step === 1 && intro.t < .05)) { if (work) props.behind(work, pet); if (work && props.hang) props.hang(work, pet, () => pet.draw()); else pet.draw(); if (work) props.front(work, pet); }
    if (dark) { g.fillStyle = "rgba(18,18,58,.28)"; g.fillRect(-300, -300, K.W + 600, K.H + 600); }
    if (fly) { const f = Math.abs(Math.sin(K.t * 13)); g.save(); g.translate(fly.x, fly.y); g.rotate(Math.sin(fly.t * 2) * .25); for (const q of [-1, 1]) { ell(q * 8 * (.35 + f * .65), -4, 9 * (.35 + f * .65), 9, q * .4, "#2f2530"); ell(q * 8 * (.35 + f * .65), -4, 6.6 * (.35 + f * .65), 6.6, q * .4, fly.c); ell(q * 6 * (.35 + f * .65), 6, 5.4 * (.35 + f * .65), 6, 0, "#2f2530"); ell(q * 6 * (.35 + f * .65), 6, 3.6 * (.35 + f * .65), 4, 0, "#fff3c9"); } ell(0, 0, 2.3, 8, 0, "#2f2530"); g.restore(); ui.area("fly", fly.x - 28, fly.y - 28, 56, 56, () => { A.coins(fly.x, fly.y, 3); R.earn(s, 2); s.mood = Math.min(100, s.mood + 2); pet.play("jump", 1.15); voice.giggle(); fly = null; flyIn = rnd(25, 45); }); }
    if (bite) { const m = pet.mouth(), k = clamp(bite.t, 0, 1), fx = bite.x - cam[0], fy = bite.y - cam[1]; icon(bite.id, lerp(fx, m[0], k), lerp(fy, m[1], k) - Math.sin(k * Math.PI) * 60, lerp(1.4, .7, k), k * 2); }
    for (const q of grow) { const k = q.t / 1.7; g.globalAlpha = clamp((1 - k) * 3, 0, 1); q.ks.forEach((id, i) => { const x = Math.max(30, pet.x - 136 * pet.k), y = pet.yy - 150 * pet.k - k * 46 + i * 31; icon(id, x - 12, y, .85); text("+" + q.n, x + 18, y + 1, 22, "#fff", { wt: 900, line: "#2b1812" }); }); g.globalAlpha = 1; }
    thought(); g.restore(); /* areas inside the room move with the camera */ for (const a of ui.list()) { a.x += cam[0]; a.y += cam[1]; }
    if (!intro) { hud(); nav(work ? 0 : 1 - ease(sk)); } if (sk > .01) { const r = rect(), k = 1 - ease(sk), id = sheet || last; g.save(); if (K.wide) g.translate(r[2] * k + 12 * k, 0); else g.translate(0, (r[3] + 14) * k); paper(r[0], r[1], r[2], r[3], id === "set" ? s.name + " · " + t("t" + R.title(s)) : t(id), id === "set" ? "home" : id); DRAW[id](r[0], r[1], r[2], r[3]); g.restore(); if (!sheet) ui.clear(); }
    if (work) workHud(); if (intro) introDraw(); guide(); if (drag && drag.on) icon(drag.id, drag.x, drag.y - 14, 1.6, Math.sin(K.t * 8) * .08); if (modal) modalDraw();
  },
  down(x, y, id) { if (press) return; const a = ui.at(x, y); press = { x, y, x0: x, y0: y, id, far: 0, ui: !!a }; if (a && a.key.startsWith("food:")) { const f = a.key.slice(5), s = S(); if ((s.larder[f] || 0) || s.gold >= R.food(f).cost) drag = { id: f, x, y, on: false }; } if (work) { rep(); press.ui = true; return; } if (a) ui.down(x, y); rub = 0; },
  move(x, y, id, hover) {
    if (hover) { mouse = { x, y, t: K.t }; return; } if (!press || press.id !== id) return; const d = Math.hypot(x - press.x, y - press.y); press.far += d; if (drag) { drag.x = x; drag.y = y; if (!drag.on && press.far > 14) { drag.on = true; ui.drop(); sfx.pop(); } }
    else if (!press.ui && !work && !intro && !modal) { const w = pet.where(x - cam[0], y - cam[1]); if (w === "head" || w === "belly") { rub += d; if (rub > 46) { if (dark) { rub = 0; } else if (pet.act !== "purr" || pet.at > .4) { pet.play("purr"); voice.purr(); buzz(14); if (rub > 150) { rub = 47; pet.bit("heart", 40, -218, 1); const s = S(); s.mood = Math.min(100, s.mood + 1.6); touches += 2; if (s.tip === 0 && touches > 2) s.tip = 1; } } } } }
    press.x = x; press.y = y;
  },
  up(x, y, id, lost) {
    if (!press || press.id !== id) return; const q = press; press = null; mouse = { x, y, t: K.t }; if (drag) { const d = drag; drag = null; if (d.on) { const m = pet.mouth(); if (!lost && Math.hypot(x - cam[0] - m[0], y - cam[1] - m[1]) < 105 * pet.k + 20) eat(d.id, x, y); return; } } if (lost) return ui.drop(); if (q.ui) { if (!work) ui.up(x, y); return; }
    if (intro || modal || q.far > 24) return; const w = pet.where(x - cam[0], y - cam[1]); if (dark) { if (w) wake(); return; } if (w) touch(w);
  },
  key(c, on) { if (!on) return; if (work && /Space|Enter/.test(c)) return rep(); if (c === "Escape") return close(); const n = "Digit1 Digit2 Digit3 Digit4 Digit5".split(" ").indexOf(c); if (n >= 0 && !intro && !modal && !work) open(SHEETS[n]); },
  hide() { R.pass(S(), K.P.now()); A.save(); press = drag = null; ui.drop(); }, leave() { ui.clear(); pet.then = null; },
  back() { const h = R.pass(S(), K.P.now()); if (h > .75 && !intro) { A.say(t("away"), true); if (dark) return; pet.play("jump", 1.72); } },
  cam: () => cam, peek: () => ({ sheet, dark, work, modal: modal && modal.k, intro: intro && intro.step, act: pet && pet.act, trying, pet, foe, fly }),
};
function workHud() { const w = work, y = K.wide ? K.H - 52 : K.H - 104, bw = Math.min(330, K.W - 50); box(K.W / 2 - bw / 2, y - 40, bw, 80, 26, "rgba(43,24,18,.8)"); text(t("tapit"), K.W / 2, y - 18, 18, "#ffe9b0", { wt: 800 }); for (let i = 0; i < w.goal; i++) { const x = K.W / 2 + (i - (w.goal - 1) / 2) * 33, on = i < w.n; star(x, y + 14, on ? 12 + (i === w.n - 1 ? w.v * 7 : 0) : 9, on ? "#ffc62e" : "rgba(255,255,255,.25)"); } }
