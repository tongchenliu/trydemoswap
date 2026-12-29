// does a full basket come to rest? how deep do fruits press into each other? does it start again exactly from a saved game?
import { game, SIZE, BOX } from "./core.js";
let worst = 0, still = 0, deep = 0, n = 0, move = 0;
for (let s = 0; s < 12; s++) {
  const G = game(500 + s * 13); let f = 0;
  while (G.state === "play" && f < 60 * 140 && G.top > 70) { f++; G.step(); G.events.length = 0; if (f % 50 === 0) G.drop((Math.random() * 2 - 1) * G.reach(G.cur)); }
  if (G.state !== "play") continue; for (let i = 0; i < 360; i++) { G.step(); } const p = G.list.map((b) => [b.id, b.x, b.y, b.a]); let v = 0;
  for (let i = 0; i < 240; i++) { G.step(); for (const b of G.list) v = Math.max(v, Math.hypot(b.vx, b.vy)); }
  for (const b of G.list) { const q = p.find((q) => q[0] === b.id); if (q) move = Math.max(move, Math.hypot(b.x - q[1], b.y - q[2])); for (const c of G.list) if (c.id > b.id) { const g = Math.hypot(b.x - c.x, b.y - c.y) - b.r - c.r; if (g < 0) { deep = Math.max(deep, -g / Math.min(b.r, c.r)); } } }
  worst = Math.max(worst, v); n++; const S = JSON.parse(JSON.stringify(G.save())), K = game(1, S); for (let i = 0; i < 60; i++) K.step(); console.log("fruits", G.list.length, "fastest", v.toFixed(1), "after reload", K.list.length, Math.max(...K.list.map((b, i) => Math.hypot(b.x - S.list[i]?.[1], b.y - S.list[i]?.[2]) || 0)).toFixed(2));
}
console.log("games", n, "fastest at rest", worst.toFixed(1), "px/s; crept in 4 s", move.toFixed(2), "px; deepest overlap", (deep * 100).toFixed(1) + "% of the smaller radius");
