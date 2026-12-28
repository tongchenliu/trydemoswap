// The lemur itself, seen from the front, in the style of the site's mascot. Feet at 0,0; about 235 units tall.
import { K, TAU, clamp, ell, lerp } from "./kit.js";
import { wear } from "./wear.js";
export const INK = "#241f27";
export const SKINS = {
  ring: { b: "#9a949d", d: "#5a545e", a: "#fdf3e2", e: "#f59a1e", m: "#2d2832", r1: "#fdf3e2", r2: "#35303b", ear: "#f59a94", hair: "#8d8791" },
  white: { b: "#fbf5e8", d: "#5b4a42", a: "#ffffff", e: "#e9b22a", m: "#3a3036", r1: "#fffaf0", r2: "#f0e4cd", ear: "#e7a79c", hair: "#7a4c30" },
  black: { b: "#4a4552", d: "#2f2b36", a: "#8f8798", e: "#58c1f2", m: "#29242f", r1: "#5d5767", r2: "#37323f", ear: "#b38ea3", hair: "#3b3643" },
  red: { b: "#c4633a", d: "#4a2c22", a: "#fbe9d2", e: "#f2c53d", m: "#33241f", r1: "#7c3d26", r2: "#54281a", ear: "#e79c7c", hair: "#a94e2b" },
  brown: { b: "#8b6b57", d: "#513b30", a: "#f0dcc2", e: "#f08a2c", m: "#3b2b25", r1: "#a5836b", r2: "#6d5141", ear: "#d99c86", hair: "#6f523f" },
  gold: { b: "#dba548", d: "#7a5220", a: "#fff4d2", e: "#69b35a", m: "#4e3616", r1: "#fff0c0", r2: "#b67d28", ear: "#f3b087", hair: "#c48d33" },
};
/* everything that can change from one moment to the next */
export const pose = () => ({ lx: 0, ly: 0, blink: 0, eyes: "open", mouth: "smile", open: 0, tilt: 0, hx: 0, hy: 0, sq: 0, ear: 0, brow: 0, blush: 0, wag: 1, step: 0, lift: 0, aL: null, aR: null, belly: 0, grow: 1, lean: 0, sit: 0, tail: 1, side: 1, hold: null, noTail: false });

function part(path, fill, line) { const g = K.g; g.beginPath(); path(g); g.lineJoin = g.lineCap = "round"; if (line !== 0) { g.strokeStyle = INK; g.lineWidth = (line || 6) * 2; g.stroke(); } g.fillStyle = fill; g.fill(); }
export function limb(pts, w, c) { const g = K.g; g.lineCap = g.lineJoin = "round"; for (let i = 0; i < 2; i++) { g.strokeStyle = i ? c : INK; g.lineWidth = i ? w : w + 11; g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length > 4) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else g.lineTo(pts[2], pts[3]); g.stroke(); } }
/* the tail: goes out, stands up beside the body and curls at the top; it never stops swaying */
function tail(s, o) {
  const g = K.g, n = 34, p = [], w = 31, sway = Math.sin(K.t * (1.5 * o.wag + .3)) * (.5 + .5 * o.wag) + Math.sin(K.t * .7) * .3, side = o.side || 1; let x = 26, y = -26, a = .05;
  for (let i = 0; i <= n; i++) { const u = i / n; p.push([x * side, y]); a += (u < .06 ? -.03 : u < .27 ? -.262 : u < .53 ? .028 : u < .97 ? .235 : .1) * (o.tail || 1) + sway * (u < .5 ? .008 : .016) + Math.sin(K.t * 2.2 - u * 5) * .008 * o.wag; x += Math.cos(a) * 7.9; y += Math.sin(a) * 7.9; }
  const go = (from, to) => { g.beginPath(); for (let i = from; i <= to; i++) i > from ? g.lineTo(p[i][0], p[i][1]) : g.moveTo(p[i][0], p[i][1]); g.stroke(); };
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = w + 12; go(0, n); g.strokeStyle = s.r2; g.lineWidth = w; go(0, n);
  for (let i = 0; i < n; i += 4) { const ring = i / 4, e = Math.min(n, i + 4); if (!(ring % 2)) continue; g.strokeStyle = ring % 2 ? s.r1 : s.r2; g.lineWidth = w; if (e >= n - 1) { g.lineCap = "round"; go(Math.min(i + 1, n - 1), n); g.lineCap = "butt"; go(i, n); break; } g.lineCap = "butt"; go(i, Math.min(n, e)); }
}
function arm(s, side, to, rest) {
  // to: where the hand is, in body units; null = hanging down
  const x0 = side * 33, y0 = -92, h = to || rest, dx = h[0] - x0, dy = h[1] - y0, d = Math.hypot(dx, dy), bend = Math.max(0, 62 - d) * .75 + 6, nx = -dy / (d || 1), ny = dx / (d || 1), out = h[2] === undefined ? side : h[2];
  limb([x0, y0, (x0 + h[0]) / 2 + nx * bend * -out, (y0 + h[1]) / 2 + ny * bend * -out, h[0], h[1]], 19, s.b);
  part((g) => { g.ellipse(h[0], h[1], 13, 12, 0, 0, TAU); }, s.d); const g = K.g; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); const a = Math.atan2(dy, dx); for (const q of [-.55, .1]) { g.moveTo(h[0] + Math.cos(a + q) * 5, h[1] + Math.sin(a + q) * 5); g.lineTo(h[0] + Math.cos(a + q) * 12, h[1] + Math.sin(a + q) * 12); } g.stroke();
}
function face(s, o) {
  const g = K.g, lx = o.lx * 4.6, ly = o.ly * 4.2, eye = o.eyes, b = clamp(o.blink, 0, 1);
  for (const q of [-1, 1]) {
    const x = q * 28 + o.lx * 2, y = -1 + o.ly * 1.5; ell(x, y, 21.5, 25.5, q * .24, s.m);
    if (eye === "happy" || eye === "shut" || b > .85) { g.strokeStyle = eye === "happy" ? s.e : "#cfc4b4"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); if (eye === "happy") g.arc(x - q, y + 6, 10.5, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x - q, y - 5, 10.5, Math.PI * .14, Math.PI * .86); g.stroke(); continue; }
    if (eye === "dizzy") { g.strokeStyle = s.e; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i * .55 + K.t * 7 * q, r = i * .56; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); continue; }
    const big = eye === "wow" ? 1.13 : eye === "sleepy" ? .96 : 1, r = 15.8 * big; g.save(); g.beginPath(); g.ellipse(x - q, y, r, r * 1.04, 0, 0, TAU); g.fillStyle = "#fffaf0"; g.fill(); g.clip();
    ell(x - q + lx, y + ly, r * .84, r * .87, 0, s.e); ell(x - q + lx, y + ly + r * .3, r * .6, r * .46, 0, "rgba(255,214,120,.55)"); const pu = eye === "wow" ? .5 : .57; ell(x - q + lx * 1.1, y + ly * 1.1, r * pu, r * (pu + .04), 0, "#17131a");
    const lid = eye === "sleepy" ? .56 : eye === "sad" ? .2 : eye === "cross" ? .3 : 0, k = Math.max(lid, b); if (k > .02) { g.fillStyle = s.m; g.save(); g.translate(x - q, y); g.rotate(eye === "sad" ? q * .34 : eye === "cross" ? -q * .38 : 0); g.fillRect(-r * 1.5, -r * 1.7, r * 3, r * (.66 + k * 2.06)); g.restore(); } g.restore();
    if (k < .6) { ell(x - q + lx - 5, y + ly - 6.5, 4.6, 5.2, .4, "#fff"); ell(x - q + lx + 5, y + ly + 5.5, 2.3, 2.5, 0, "rgba(255,255,255,.9)"); }
  }
  if (o.blush > .02) { g.globalAlpha *= Math.min(1, o.blush); ell(-47, 25, 10, 6, -.1, "rgba(255,120,110,.55)"); ell(47, 25, 10, 6, .1, "rgba(255,120,110,.55)"); g.globalAlpha /= Math.min(1, o.blush) || 1; }
  if (o.brow > .12) { g.strokeStyle = s.hair; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * 17, -32 - o.brow * 5); g.lineTo(q * 38, -30 + o.brow * 5); } g.stroke(); }
  /* mouth, then nose on top */
  const mx = o.lx * 3, my = 22 + o.ly * 2, m = o.mouth, op = o.open; g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = g.lineJoin = "round";
  if (op > .06) { const w = m === "o" ? 8 + op * 7 : 13 + op * 8, h = m === "o" ? 6 + op * 9 : 5 + op * 11.5; g.beginPath(); if (m === "o") g.ellipse(mx, my + h * .75, w, h, 0, 0, TAU); else { g.moveTo(mx - w, my + 3); g.quadraticCurveTo(mx, my + 9, mx + w, my + 3); g.bezierCurveTo(mx + w * .95, my + 4 + h, mx + w * .45, my + 8 + h * 1.15, mx, my + 8 + h * 1.15); g.bezierCurveTo(mx - w * .45, my + 8 + h * 1.15, mx - w * .95, my + 4 + h, mx - w, my + 3); } g.closePath(); g.fillStyle = "#7c2530"; g.fill(); g.save(); g.clip(); ell(mx, my + (m === "o" ? h * 1.5 : 6 + h * 1.1), w * .72, h * .55, 0, "#ff8b88"); g.restore(); g.stroke(); }
  else { g.beginPath(); if (m === "sad") { g.moveTo(mx - 9, my + 12); g.quadraticCurveTo(mx, my + 4, mx + 9, my + 12); } else if (m === "flat") { g.moveTo(mx - 9, my + 8); g.lineTo(mx + 9, my + 8); } else if (m === "cross") { g.moveTo(mx - 11, my + 8); g.quadraticCurveTo(mx - 5, my + 3, mx, my + 8); g.quadraticCurveTo(mx + 5, my + 13, mx + 11, my + 7); } else { const w = m === "grin" ? 18 : 12; g.moveTo(mx - w, my + 2); g.quadraticCurveTo(mx - w * .55, my + 11, mx, my + 4); g.quadraticCurveTo(mx + w * .55, my + 11, mx + w, my + 2); } g.stroke(); }
  g.beginPath(); g.moveTo(mx - 9.5, 9 + o.ly * 2); g.quadraticCurveTo(mx, 4 + o.ly * 2, mx + 9.5, 9 + o.ly * 2); g.quadraticCurveTo(mx + 8, 18 + o.ly * 2, mx, 20 + o.ly * 2); g.quadraticCurveTo(mx - 8, 18 + o.ly * 2, mx - 9.5, 9 + o.ly * 2); g.fillStyle = "#2b252e"; g.fill(); ell(mx - 3, 10 + o.ly * 2, 3, 1.7, -.2, "rgba(255,255,255,.65)");
}
export function head(s, o, w) {
  const g = K.g; w = w || {};
  /* ears */
  for (const q of [-1, 1]) { g.save(); g.translate(q * 50, -40); g.rotate(q * (.5 + o.ear * .5) + Math.sin(K.t * 1.3 + q) * .02); part((c) => { c.moveTo(-20, 16); c.bezierCurveTo(-30, -18, -16, -40, 3, -40); c.bezierCurveTo(24, -38, 29, -12, 19, 16); }, s.a); g.beginPath(); g.moveTo(-10, 8); g.bezierCurveTo(-17, -14, -8, -29, 3, -29); g.bezierCurveTo(16, -27, 18, -10, 11, 8); g.fillStyle = s.ear; g.fill(); g.restore(); }
  const tuft = (c) => { c.moveTo(-24, -52); c.quadraticCurveTo(-26, -68, -34, -72); c.quadraticCurveTo(-18, -74, -11, -66); c.quadraticCurveTo(-12, -80, -20, -86); c.quadraticCurveTo(0, -84, 7, -67); c.quadraticCurveTo(12, -76, 22, -77); c.quadraticCurveTo(18, -64, 25, -52); };
  if (!w.hat) part(tuft, s.hair);
  const skull = (c) => { c.moveTo(-60, -6); c.bezierCurveTo(-63, -44, -36, -62, 0, -62); c.bezierCurveTo(36, -62, 63, -44, 60, -6); c.bezierCurveTo(73, 14, 64, 46, 24, 51); c.bezierCurveTo(9, 54, -9, 54, -24, 51); c.bezierCurveTo(-64, 46, -73, 14, -60, -6); c.closePath(); };
  part(skull, s.a); g.save(); g.beginPath(); skull(g); g.clip();
  g.fillStyle = s.b; g.beginPath(); g.moveTo(-80, -70); g.lineTo(80, -70); g.lineTo(80, -4); g.quadraticCurveTo(58, -38, 34, -42); g.quadraticCurveTo(12, -42, 0, -14); g.quadraticCurveTo(-12, -42, -34, -42); g.quadraticCurveTo(-58, -38, -80, -4); g.fill();
  g.fillStyle = "rgba(70,40,50,.1)"; g.beginPath(); g.moveTo(-80, 60); g.quadraticCurveTo(0, 38, 80, 60); g.lineTo(80, 80); g.lineTo(-80, 80); g.fill(); g.restore();
  if (!w.hat) { g.fillStyle = s.hair; g.beginPath(); g.moveTo(-22, -48); g.quadraticCurveTo(0, -56, 23, -48); g.lineTo(18, -62); g.lineTo(-18, -62); g.fill(); }
  face(s, o); if (w.face) wear(w.face, "face"); if (w.hat) wear(w.hat, "hat");
}
/* w: { hat, face, neck, back } */
export function lemur(s, o, w) {
  const g = K.g; w = w || {}; const baby = 1 - o.grow, hs = 1 + baby * .13, bs = 1 - baby * .2, breath = Math.sin(K.t * 2.1) * .012, top = -100 * bs;
  g.save(); g.scale(1 + o.sq * .5 - breath * .4, 1 - o.sq * .55 + breath); g.rotate(o.lean);
  if (!o.noTail) { g.save(); g.scale(lerp(1, .82, baby), lerp(1, .8, baby)); tail(s, o); g.restore(); }
  g.save(); g.scale(bs, bs); if (w.back) wear(w.back, "back");
  /* legs and feet */
  for (const q of [-1, 1]) { const up = Math.max(0, q * o.step) * 16 + o.lift; part((c) => { c.ellipse(q * (24 + o.sit * 10), -9 - up, 20, 11.5, q * (.1 + o.sit * .5), 0, TAU); }, s.d); g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); for (const z of [-6, 1, 8]) { g.moveTo(q * (24 + o.sit * 10) + z * .9 + q * 2, -5 - up); g.lineTo(q * (24 + o.sit * 10) + z + q * 3, .5 - up); } g.stroke(); }
  const fat = 1 + o.belly * .09, body = (c) => { c.moveTo(-30 * fat, -110); c.bezierCurveTo(-46 * fat, -92, -54 * fat, -62, -50 * fat, -38); c.bezierCurveTo(-48 * fat, -10, -26, -5, 0, -5); c.bezierCurveTo(26, -5, 48 * fat, -10, 50 * fat, -38); c.bezierCurveTo(54 * fat, -62, 46 * fat, -92, 30 * fat, -110); c.closePath(); };
  part(body, s.b); g.save(); g.beginPath(); body(g); g.clip(); ell(0, -45, 34 * fat, 42, 0, s.a); g.restore();
  const swing = Math.sin(K.t * 2.1) * 1.6, back = [o.aL && o.aL[3], o.aR && o.aR[3]];
  if (back[0]) arm(s, -1, o.aL, null); if (back[1]) arm(s, 1, o.aR, null);
  if (w.neck) { g.save(); g.translate(0, 13); wear(w.neck, "neck"); g.restore(); }
  const front = () => { if (!back[0] && !o.noL) arm(s, -1, o.aL, [-44 - o.sit * 4, -46 + swing]); if (!back[1] && !o.noR) arm(s, 1, o.aR, [44 + o.sit * 4, -46 - swing]); if (o.hold) o.hold(); };
  const high = (o.aL && o.aL[1] < -104) || (o.aR && o.aR[1] < -104); if (!high) front(); g.restore();
  g.save(); g.translate(o.hx, top - 45 * hs + o.hy); g.rotate(o.tilt); g.scale(hs, hs); head(s, o, w); g.restore();
  if (high) { g.save(); g.scale(bs, bs); front(); g.restore(); }
  g.restore();
}
/* where the head and hands are, for touching and for food */
export const spots = (o) => { const baby = 1 - o.grow; return { head: [o.hx, -100 * (1 - baby * .2) - 45 * (1 + baby * .13) + o.hy], mouth: [o.hx, -100 * (1 - baby * .2) - 16 + o.hy], belly: [0, -50], top: -100 * (1 - baby * .2) - 110 }; };
