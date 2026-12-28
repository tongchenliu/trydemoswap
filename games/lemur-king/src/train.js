// The three exercises: what the lemur does with its body, and the things it does it with.
import { K, TAU, clamp, ell, leaf } from "./kit.js";
const INK = "#2f2530";
const log = (x, y, a) => { const g = K.g; g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = "#a9713f"; g.beginPath(); g.rect(-104, -19, 208, 38); g.stroke(); g.fill(); g.fillStyle = "rgba(70,34,12,.35)"; g.fillRect(-88, -7, 60, 4); g.fillRect(-8, 3, 74, 4); g.fillRect(20, -10, 40, 3); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 104, 0, 11, 19, 0, 0, TAU); g.stroke(); g.fillStyle = "#e8c08a"; g.fill(); g.lineWidth = 2.4; g.beginPath(); g.ellipse(q * 104, 0, 5, 10, 0, 0, TAU); g.stroke(); g.lineWidth = 7; } g.restore(); };
export const props = {
  // w.v is 1 right after a tap and runs back to 0
  pose(w, grow) {
    const v = w.v, up = Math.sin(clamp(1 - v, 0, 1) * Math.PI), tired = w.n / w.goal; w.y = 0; if (w.done) { w.up = Math.min(1, (w.up || 0) + .1); }
    if (w.k === "str") { const h = w.done ? 1 : v > 0 ? up : 0; w.h = h; return { aL: [-74, -100 - h * 72], aR: [74, -100 - h * 72], eyes: h > .3 ? (w.done ? "happy" : "shut") : "open", mouth: h > .3 && !w.done ? "cross" : "grin", open: w.done ? .8 : 0, sq: h > .3 ? -.05 : .06, step: 0, blush: tired, brow: .8, hx: Math.sin(K.t * 40) * h * (w.done ? 0 : 1.6) }; }
    if (w.k === "spd") { w.spin = (w.spin || 0) + .02 + v * .32; const f = K.t * (6 + v * 18); return { step: Math.sin(f) * (.35 + v * .65), lean: .05 + v * .07, y: -Math.abs(Math.sin(f)) * (3 + v * 9), aL: [-50 + Math.sin(f) * 14 * v, -74], aR: [50 + Math.sin(f) * 14 * v, -74], eyes: w.done ? "happy" : v > .5 ? "wow" : "open", open: .2 + v * .45, blush: tired, gx: .8, wag: 3, tail: 1 }; }
    w.a = Math.sin((1 - v) * Math.PI * 1) * (w.n % 2 ? 1 : -1) * (v > 0 ? .27 : 0) + Math.sin(K.t * 2.2) * .04; return { aL: [-13, -232 - (1 - grow) * 48, -1, 1], aR: [13, -240 - (1 - grow) * 48, 1, 1], eyes: w.done ? "happy" : v > .4 ? "wow" : "open", open: .25 + v * .6, lift: 10 + v * 8, wag: 3, y: -34, blush: tired * .6 };
  },
  behind(w, pet) {
    const g = K.g; g.save(); g.translate(pet.x, pet.yy); g.scale(pet.k, pet.k);
    if (w.k === "spd") { g.translate(0, -122); for (const [c, l] of [[INK, 25], ["#d99a4e", 16]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0, 0, 136, 0, TAU); g.stroke(); } g.save(); g.rotate(-(w.spin || 0)); g.strokeStyle = "rgba(120,70,28,.75)"; g.lineWidth = 8; g.lineCap = "round"; for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); g.beginPath(); g.moveTo(0, 122); g.lineTo(0, 134); g.stroke(); } g.strokeStyle = "rgba(255,240,205,.28)"; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 12); g.lineTo(0, 120); g.stroke(); } g.restore(); }
    g.restore();
  },
  // the vine is the pivot: the whole lemur swings with it
  hang(w, pet, draw) { const g = K.g; if (w.k !== "agi") return draw(); const py = pet.yy - 420 * pet.k, a = w.a || 0; pet.noShade = true; ell(pet.x - a * 420 * pet.k, pet.yy + 2, 50 * pet.k, 10 * pet.k, 0, "rgba(40,20,30,.18)"); g.save(); g.translate(pet.x, py); g.rotate(a); g.translate(-pet.x, -py); for (const [c, l] of [[INK, 13], ["#5b9a3e", 7]]) { g.strokeStyle = c; g.lineWidth = l * pet.k; g.lineCap = "round"; g.beginPath(); g.moveTo(pet.x, py - 260); g.lineTo(pet.x, pet.yy - 160 * pet.k); g.stroke(); } for (let i = 0; i < 7; i++) leaf(pet.x, py + i * 34 * pet.k, 24 * pet.k, 9 * pet.k, i % 2 ? .4 : 2.75, i % 3 ? "#79c25e" : "#5ca04a"); draw(); g.restore(); pet.noShade = false; },
  front(w, pet) { if (w.k !== "str") return; const g = K.g, h = w.h || 0; g.save(); g.translate(pet.x, pet.yy); g.scale(pet.k, pet.k); log(0, -102 - h * 88, Math.sin(K.t * 31) * .016 * h * (w.done ? 0 : 1)); for (const q of [-1, 1]) { ell(q * 74, -96 - h * 84, 14.5, 11, 0, INK); ell(q * 74, -96 - h * 84, 11, 8, 0, pet.skin.d); } g.restore(); },
};
