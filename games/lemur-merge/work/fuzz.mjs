import { game, SIZE, BOX, WILD } from "./core.js"; // everything at once: wild dropping, shaking, birds, saved and loaded in the middle
let n = 0, steps = 0, max = 0, out = 0, kings = 0, bursts = 0, tops = 0; const t0 = Date.now();
while (Date.now() - t0 < 40000) {
  let G = game(1 + Math.floor(Math.random() * 2e9)); n++; const pace = 5 + Math.random() * 60;
  for (let f = 0; f < 60 * 900 && G.state === "play"; f++) {
    steps++; G.step(); for (const e of G.events) { if (e.squeezed) bursts++; if (e.type === "first" && e.k === 10) tops++; } G.events.length = 0; if (Math.random() < 1 / pace) { if (Math.random() < .05) G.cur = Math.random() < .3 ? 10 : 9; G.drop((Math.random() * 2 - 1) * 300); } if (Math.random() < .002) { G.shake = 1; G.jolt(); } if (Math.random() < .002 && G.list.length) { G.bird = 1; G.take(G.list[Math.floor(Math.random() * G.list.length)]); } if (Math.random() < .0005) G = game(1, JSON.parse(JSON.stringify(G.save())));
    max = Math.max(max, G.list.length); for (const b of G.list) { if (!Number.isFinite(b.x + b.y + b.a + b.vx + b.vy + b.w)) throw new Error("not a number"); const lim = BOX.wide - (BOX.wide - BOX.low) * b.y / BOX.deep; out = Math.max(out, Math.abs(b.x) + b.r - lim, b.y + b.r - BOX.deep); if (b.k !== WILD && (b.k < 0 || b.k > 10)) throw new Error("kind"); }
    if (new Set(G.list.map((b) => b.id)).size !== G.list.length) throw new Error("same id twice");
  } kings += G.king;
}
console.log("games", n, "steps", steps, "most fruit", max, "furthest out", out.toFixed(2), "balloons", kings, "biggest", tops, "burst when squeezed", bursts);
