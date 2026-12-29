// Small drawing helpers shared by all pictures.
export const TAU = Math.PI * 2, INK = "#2b1d28";
export const K = { g: null, t: 0, S: 1, W: 500, H: 1010 };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export function ell(x, y, a, b, r, c) { const g = K.g; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r || 0, 0, TAU); g.fill(); }
export function star(x, y, r, c, line) { const g = K.g; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); if (line) { g.lineJoin = "round"; g.lineWidth = r * .32; g.strokeStyle = line; g.stroke(); } g.fillStyle = c; g.fill(); }
