// Shared by every screen: the canvas, sizes, drawing helpers and sounds. Nothing here knows about the platform
// except through P, the adapter in platform.web.js.
export const TAU = Math.PI * 2;
export const FONT = '"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
export const K = { g: null, P: null, W: 420, H: 860, S: 1, t: 0, zh: true, mute: false, quiet: false, wide: false, top: 0, bottom: 0 };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const back = (k) => { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); };

/* ---------- sizes: every screen is laid out in its own units, 420 wide upright, 520 high sideways ---------- */
export function fit() {
  const { w, h, d, safe } = K.P.size(); K.S = Math.max(420 / w, 520 / h); K.W = w * K.S; K.H = h * K.S; K.wide = K.W > K.H * 1.05; K.top = safe.top * K.S; K.bottom = safe.bottom * K.S; K.d = d;
  use();
}
export function use() { const c = K.P.canvas; K.g.setTransform(c.width / K.W, 0, 0, c.height / K.H, 0, 0); K.g.globalAlpha = 1; }

/* ---------- drawing ---------- */
export function ell(x, y, a, b, r, c) { const g = K.g; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r || 0, 0, TAU); g.fill(); }
export function round(x, y, w, h, r) { const g = K.g; r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function box(x, y, w, h, r, c) { round(x, y, w, h, r); K.g.fillStyle = c; K.g.fill(); }
export function width(s, px, wt) { K.g.font = (wt || 700) + " " + px + "px " + FONT; return K.g.measureText(s).width; }
// o: align, wt, max (shrinks to fit), line (outline colour)
export function text(s, x, y, px, c, o) {
  const g = K.g; o = o || {}; const wt = o.wt || 700; g.font = wt + " " + px + "px " + FONT;
  if (o.max) { const m = g.measureText(s).width; if (m > o.max) { px = px * o.max / m; g.font = wt + " " + px + "px " + FONT; } }
  g.textAlign = o.align || "center"; g.textBaseline = "middle";
  if (o.line) { g.lineJoin = "round"; g.lineWidth = Math.max(3, px * .2); g.strokeStyle = o.line; g.strokeText(s, x, y); }
  g.fillStyle = c || "#2b2430"; g.fillText(s, x, y);
}
export function star(x, y, r, c, line) { const g = K.g; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); if (line) { g.lineJoin = "round"; g.lineWidth = r * .32; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); }
export function heart(x, y, r, c, line) { const g = K.g; g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, r * .95); g.bezierCurveTo(-r * 1.6, -r * .1, -r * .85, -r * 1.25, 0, -r * .45); g.bezierCurveTo(r * .85, -r * 1.25, r * 1.6, -r * .1, 0, r * .95); if (line) { g.lineJoin = "round"; g.lineWidth = r * .34; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); g.restore(); }
export function coin(x, y, r, spin) { const g = K.g, k = spin === undefined ? 1 : Math.max(.12, Math.abs(Math.cos(spin))); g.save(); g.translate(x, y); g.scale(k, 1); ell(0, 0, r, r, 0, "#a86a10"); ell(0, -r * .06, r * .88, r * .88, 0, "#ffc72e"); ell(0, -r * .06, r * .64, r * .64, 0, "#f3a916"); star(0, -r * .04, r * .46, "#fff0b0"); g.restore(); }
export function leaf(x, y, l, w, a, c) { const g = K.g; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -w, l, 0); g.quadraticCurveTo(l * .45, w, 0, 0); g.fill(); g.restore(); }

/* ---------- things to press: collected while drawing, run when the finger lifts on the same one ---------- */
let areas = [], held = null;
export const ui = {
  clear() { areas = []; },
  area(key, x, y, w, h, run) { areas.push({ key, x, y, w, h, run }); return held === key; },
  at(x, y) { for (let i = areas.length - 1; i >= 0; i--) { const a = areas[i]; if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return a; } return null; },
  down(x, y) { const a = this.at(x, y); held = a ? a.key : null; if (a && a.run) tick(); return !!a; },
  up(x, y) { const a = this.at(x, y), h = held; held = null; if (a && a.key === h && a.run) { a.run(); return true; } return h !== null; },
  drop() { held = null; },
  list() { return areas; },
};
// one look for all buttons: a wooden sign that sinks a little
export function button(key, s, x, y, w, h, run, o) {
  o = o || {}; const g = K.g, on = ui.area(key, x - w / 2, y - h / 2 - 4, w, h + 10, run), d = on ? 4 : 0, r = Math.min(h * .36, 20);
  const c = o.off ? ["#cfc6b6", "#b4aa99", "#7d7468"] : o.main ? ["#ffbf30", "#d18a0c", "#4a2b05"] : ["#fff8e8", "#d8c7a6", "#4d3a2a"];
  box(x - w / 2, y - h / 2 + 5, w, h, r, c[1]); box(x - w / 2, y - h / 2 + d, w, h, r, c[0]); g.fillStyle = "rgba(255,255,255,.4)"; round(x - w / 2 + 8, y - h / 2 + 4 + d, w - 16, h * .16, h * .08); g.fill();
  if (o.icon) { const px = o.px || 20, tw = Math.min(width(s, px), w - 50); o.icon(x - tw / 2 - 5, y + d); text(s, x + 13, y + d + 1, px, c[2], { max: w - 56 }); } else text(s, x, y + d + 1, o.px || 21, c[2], { max: w - 22 });
}

/* ---------- sound: everything is synthesised ---------- */
let ac = null, out = null, nb = null;
export function wake() { if (!ac) { ac = K.P.audio(); if (ac) { out = ac.createDynamicsCompressor(); out.connect(ac.destination); } } if (ac && ac.state === "suspended") ac.resume(); }
// quiet loops from our own pieces: one plays at a time, the next one fades in
const LEN = { piano: 102.807347, swing: 33.965442, fifties: 39.170068, sixties: 38.695238 }, bufs = {}, busy = {}; let cur = null;
function fetchTune(n) { if (bufs[n] || busy[n]) return; busy[n] = 1; K.P.music(n).then((a) => new Promise((ok, no) => { const p = ac.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); })).then((b) => { bufs[n] = b; }, () => { setTimeout(() => { busy[n] = 0; }, 20000); }); }
export function music(n, v) {
  if (!ac || ac.state !== "running") return; if (K.mute) v = 0;
  if (!cur || cur.n !== n) { if (v > 0) fetchTune(n); if (bufs[n]) { if (cur) { cur.g.gain.setTargetAtTime(0, ac.currentTime, .4); cur.s.stop(ac.currentTime + 2.5); } const g = ac.createGain(), s = ac.createBufferSource(); g.gain.value = 0; s.buffer = bufs[n]; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + LEN[n]; s.connect(g); g.connect(ac.destination); s.start(0, .1); cur = { n, g, s, v: 0 }; } }
  if (cur && cur.n === n && cur.v !== v) { cur.v = v; cur.g.gain.cancelScheduledValues(ac.currentTime); cur.g.gain.setTargetAtTime(v, ac.currentTime, v ? .7 : .08); }
}
export const hush = (on) => { if (ac) on ? ac.suspend() : ac.resume(); };
export const sound = () => (K.mute || K.quiet ? null : ac);
export const context = () => ac;
export function tone(f, len, type, v, to, wait) { if (!sound()) return; const o = ac.createOscillator(), k = ac.createGain(), n = ac.currentTime + (wait || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + len); k.gain.setValueAtTime(.0001, n); k.gain.exponentialRampToValueAtTime(v || .1, n + .01); k.gain.exponentialRampToValueAtTime(.0001, n + len); o.connect(k); k.connect(out); o.start(n); o.stop(n + len + .02); }
export function hiss(v, f, len, type, wait) { if (!sound()) return; if (!nb) { nb = ac.createBuffer(1, Math.floor(ac.sampleRate * .5), ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), k = ac.createGain(), n = ac.currentTime + (wait || 0); s.buffer = nb; q.type = type || "lowpass"; q.frequency.value = f; k.gain.setValueAtTime(v, n); k.gain.exponentialRampToValueAtTime(.0001, n + len); s.connect(q); q.connect(k); k.connect(out); s.start(n); s.stop(n + len + .02); }
export function buzz(ms) { if (!K.mute && !K.quiet) K.P.vibrate(ms); }
export const tick = () => { tone(520, .05, "triangle", .06, 700); buzz(6); };
export const chord = (notes, f, gap, v) => notes.forEach((n, i) => tone((f || 523) * Math.pow(2, n / 12), .32, "triangle", v || .11, 0, i * (gap || .07)));
// its voice: short squeaks and purrs, like a small animal
export const voice = {
  hi() { tone(620, .13, "triangle", .11, 980); tone(980, .16, "sine", .07, 760, .12); },
  yum() { [0, .13, .26].forEach((w) => { hiss(.09, 1500, .05, "bandpass", w); tone(210, .06, "triangle", .06, 150, w); }); tone(700, .14, "triangle", .08, 1050, .42); },
  giggle() { [760, 690, 780, 700, 820].forEach((f, i) => tone(f, .07, "triangle", .08, f * 1.25, i * .085)); },
  purr() { for (let i = 0; i < 5; i++) tone(74 + (i % 2) * 8, .055, "sawtooth", .035, 60, i * .062); },
  no() { tone(430, .13, "triangle", .09, 330); tone(360, .18, "triangle", .09, 250, .15); },
  oh() { tone(500, .24, "triangle", .11, 1150); },
  yawn() { tone(420, .5, "sine", .08, 640); tone(640, .6, "sine", .07, 230, .45); },
  sneeze() { tone(700, .16, "sine", .06, 900); hiss(.22, 3200, .16, "highpass", .26); tone(900, .1, "triangle", .1, 380, .26); },
  sad() { tone(520, .4, "triangle", .07, 330); },
  cheer() { chord([0, 4, 7, 12], 587, .08, .12); tone(900, .2, "triangle", .08, 1400, .3); },
  hum() { [0, 4, 7, 4, 5, 2, 0].forEach((n, i) => tone(392 * Math.pow(2, n / 12), .2, "sine", .045, 0, i * .21)); },
};
export const sfx = {
  coin(i) { tone(988, .08, "square", .035, 0, (i || 0) * .05); tone(1319, .18, "square", .035, 0, (i || 0) * .05 + .06); },
  open() { tone(300, .12, "triangle", .07, 480); hiss(.05, 1200, .07, "bandpass"); }, shut() { tone(420, .1, "triangle", .06, 260); },
  pop() { tone(380, .09, "sine", .13, 820); }, buy() { sfx.coin(0); sfx.coin(2); chord([0, 7, 12], 659, .07, .08); },
  whoosh() { hiss(.12, 900, .2, "bandpass"); }, thud(v) { hiss(v || .22, 420, .14); tone(120, .12, "sine", .16, 60); }, level() { chord([0, 4, 7, 12, 16], 523, .09, .13); },
};
