// The head of our mascot, taken over from Lemur King (games/lemur-king/src/lemur.js): same face, other bodies.
export const K = { g: null, t: 0 }, INK = "#241f27", TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function ell(x, y, a, b, r, c) { const g = K.g; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r || 0, 0, TAU); g.fill(); }
export const face0 = () => ({ lx: 0, ly: 0, blink: 0, eyes: "open", mouth: "smile", open: 0, ear: 0, brow: 0, blush: 0 });
function part(path, fill, line) { const g = K.g; g.beginPath(); path(g); g.lineJoin = g.lineCap = "round"; if (line !== 0) { g.strokeStyle = INK; g.lineWidth = (line || 6) * 2; g.stroke(); } g.fillStyle = fill; g.fill(); }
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
  face(s, o);
}
