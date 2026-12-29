import { game, SIZE, TOP, BOX, WILD, OVER } from "./core.js";
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
function play(seed, skill, cap) {
  const G = game(seed); let wait = 0, bad = "", jit = 0, jitN = 0, f = 0, maxOver = 0, ch = {}; const rnd = Math.random;
  while (G.state === "play" && f < cap * 60) {
    f++; G.step();
    for (const e of G.events) if (e.squeezed) ch.burst = (ch.burst || 0) + 1; else if (e.type === "end") ch[e.n] = (ch[e.n] || 0) + 1; G.events.length = 0;
    for (const b of G.list) { if (b.age > 1.2 && G.shaking <= 0 && b.y < (ch.lift || 0)) ch.lift = Math.round(b.y); if (![b.x, b.y, b.vx, b.vy, b.a, b.w].every(Number.isFinite)) bad = "nan"; const w = BOX.wide - (BOX.wide - BOX.low) * b.y / BOX.deep; if (Math.abs(b.x) + b.r > w + 5 || b.y + b.r > BOX.deep + 5) maxOver = Math.max(maxOver, Math.abs(b.x) + b.r - w, b.y + b.r - BOX.deep); }
    if (f % 10 === 0) for (const b of G.list) for (const c of G.list) if (c.id > b.id && b.r === b.R && c.r === c.R) { const g = 1 - Math.hypot(b.x - c.x, b.y - c.y) / (b.r + c.r); if (g > 0) { jitN++; const d = g * (b.r + c.r) / Math.min(b.r, c.r); if (d > jit) jit = d; if (d > .12) ch.deep = (ch.deep || 0) + 1; if (d > .35) { b.jam[c.id] = (b.jam[c.id] || 0) + 10; ch.longest = Math.max(ch.longest || 0, b.jam[c.id]); } else b.jam[c.id] = 0; } }
    if ((wait -= 1 / 60) <= 0 && G.ready()) {
      const m = G.reach(G.cur); let x = (rnd() * 2 - 1) * m;
      if (skill) { let best = -1e9; for (let i = 0; i <= 40; i++) { const px = -m + 2 * m * i / 40, r = G.cur === WILD ? 27 : SIZE[G.cur]; let y = BOX.deep - r, on = null; for (const b of G.list) { const dx = Math.abs(b.x - px), s = b.r + r; if (dx < s) { const yy = b.y - Math.sqrt(s * s - dx * dx); if (yy < y) { y = yy; on = b; } } } let v = y / 6; if (on && (on.k === G.cur || G.cur === WILD)) v += 90 + (G.cur === WILD ? on.k * 12 : 0); else if (on && on.k === G.cur + 1) v += 25; else if (on && on.k < G.cur) v -= 25; v += (rnd() - .5) * (skill === 2 ? 8 : 70); if (v > best) { best = v; x = px; } }
        if (skill > 1 && G.top < 40 && G.shake) G.jolt(); if (skill > 1 && G.top < 20 && G.bird) G.take(G.list.filter((b) => b.k < 4).sort((a, b) => a.y - b.y)[0]); }
      G.drop(x + (rnd() - .5) * (skill > 1 ? 6 : 22)); wait = skill > 2 ? .15 + rnd() * .2 : skill > 1 ? 1.5 + rnd() : skill ? 1 + rnd() * .8 : .7 + rnd() * .7;
    }
  }
  ch.pairs = jitN; return { deepest: jit, t: f / 60, score: G.score, high: G.high, king: G.king, n: G.list.length, bad, maxOver, ch, longest: G.longest, drops: G.drops };
}
const n = +process.argv[2] || 20, cap = +process.argv[3] || 1500;
for (const [name, s] of [["careless", 0], ["normal", 1], ["careful", 2], ["fast", 3]]) {
  const t0 = Date.now(), R = []; for (let i = 0; i < n; i++) R.push(play(1000 + i * 77, s, cap)); const T = R.map((r) => r.t).sort((a, b) => a - b), ch = {}; R.forEach((r) => { for (const k in r.ch) ch[k] = k === 'lift' ? Math.min(ch[k] || 0, r.ch[k]) : k === 'longest' ? Math.max(ch[k] || 0, r.ch[k]) : (ch[k] || 0) + r.ch[k] / n; });
  console.log(name, "sec", T[n * .1 | 0].toFixed(0), T[n >> 1].toFixed(0), T[n * .9 | 0].toFixed(0), "| score", med(R.map((r) => r.score)), "| highest", R.map((r) => r.high + 1).sort((a, b) => a - b).join(" "), "| kings", R.reduce((a, r) => a + r.king, 0), "| drops", med(R.map((r) => r.drops)), "| max fruit", Math.max(...R.map((r) => r.n)), "| out", Math.max(...R.map((r) => r.maxOver)).toFixed(1), "| deepest press", Math.max(...R.map((r) => r.deepest)).toFixed(2), "| bad", R.filter((r) => r.bad).length, "| runs per game", Object.entries(ch).map(([k, v]) => k + ":" + v.toFixed(1)).join(" "), "| ms", Date.now() - t0);
}
