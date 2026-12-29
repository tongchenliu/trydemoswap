import { K, TAU } from "./kit.js"; import { PAINT, paintWild, face, NAMES } from "./fruit.js"; import { SIZE, WILD } from "./core.js";
const c = document.getElementById("c"), g = (K.g = c.getContext("2d")); c.width = 1500; c.height = 1000; g.fillStyle = "#f3dcb0"; g.fillRect(0, 0, 1500, 1000);
const M = ["calm", "happy", "wow", "scared"]; PAINT.forEach((p, k) => { const x = 120 + (k % 6) * 245, y = 130 + Math.floor(k / 6) * 260; g.save(); g.translate(x, y); p(90); face(k, 90, M[k % 4], .5, .6, 0); g.restore(); g.fillStyle = "#333"; g.font = "18px sans-serif"; g.fillText(NAMES[k][0], x - 30, y + 122); });
g.save(); g.translate(120 + 5 * 245, 390); paintWild(90, .4); face(WILD, 90, "happy", 0, 0, 0); g.restore();
let x = 20; PAINT.forEach((p, k) => { const r = SIZE[k]; x += r + 4; g.save(); g.translate(x, 990 - r - 12); p(r); face(k, r, "calm", .4, -.6, 0); g.restore(); x += r + 4; }); document.title = "ok";
