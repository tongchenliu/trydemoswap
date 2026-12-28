// The lemur in the small games: small body, but the same head, face and clothes as at home.
import { K, ell } from "./kit.js";
import { head, pose, SKINS, INK } from "./lemur.js";
import { wearAt } from "./wear.js";
export const skin = SKINS.ring, face = pose();
// face: a pose with what the moment needs; w: clothes
export function headAt(x, y, k, rot, look, w, s) { const g = K.g; Object.assign(face, { lx: 0, ly: 0, eyes: "open", mouth: "smile", open: 0, blink: (K.t % 3.7) < .11 ? 1 : 0, ear: 0, brow: 0, blush: 0 }, look); g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(k, k); head(s || skin, face, { hat: w.hat, face: w.face }); g.restore(); }
export const backAt = (x, y, k, r, w) => w.back && wearAt(w.back, "back", x, y, k, r);
export const neckAt = (x, y, k, r, w) => w.neck && wearAt(w.neck, "neck", x, y, k, r);
export function line(pts, w, c, edge) { const g = K.g; g.lineCap = g.lineJoin = "round"; for (let i = 0; i < 2; i++) { g.strokeStyle = i ? c : INK; g.lineWidth = i ? w : w + (edge || 3.4); g.beginPath(); pts.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); } }
export function blob(x, y, a, b, r, c, edge) { edge = edge === undefined ? 1.7 : edge; ell(x, y, a + edge, b + edge, r, INK); ell(x, y, a, b, r, c); }
export function rings(p, w, s) { const g = K.g; s = s || skin; g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = w + 3.4; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.strokeStyle = s.r2; g.lineWidth = w; g.stroke(); g.lineCap = "butt"; g.strokeStyle = s.r1; for (let i = 2; i < p.length - 1; i += 4) { g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(p[i + 1][0], p[i + 1][1]); if (p[i + 2]) g.lineTo(p[i + 2][0], p[i + 2][1]); g.stroke(); } g.lineCap = "round"; }
