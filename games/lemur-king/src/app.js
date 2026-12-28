// What all scenes share: the saved pet, the way from one scene to the next, flying coins, confetti and short notes.
import { K, clamp, lerp, rnd, pick, ease, coin, text, box, width, sfx, use } from "./kit.js";
import * as R from "./save.js";
export const A = {
  s: null, scenes: {}, now: null, name: "", next: null, cut: 0, shown: 0, fx: [], note: null, age: 0, stage: 1,
  open(now) { const raw = K.P.load(R.KEY), old = raw && R.revive(raw, now); if (raw && !old) K.P.save(R.KEY + ".broken", raw); A.s = old || R.fresh(now); A.isNew = !A.s.name; A.stage = R.stage(A.s); A.shown = A.s.gold; K.mute = A.s.mute; K.zh = A.s.lang ? A.s.lang === "zh" : K.P.lang === "zh"; },
  save() { if (A.s.name) K.P.save(R.KEY, JSON.stringify(A.s)); },
  go(name, arg) { if (A.next) return; A.next = [name, arg]; A.cut = 0; sfx.whoosh(); },
  swap() { const [name, arg] = A.next; if (A.now && A.now.leave) A.now.leave(); A.now = A.scenes[name]; A.name = name; K.quiet = false; A.now.enter(arg); A.next = null; A.save(); },
  start(name, arg) { A.next = [name, arg]; A.swap(); A.cut = 1; },
  say(s, good) { A.note = { s, t: 0, good }; },
  coins(x, y, n) { const m = Math.min(12, Math.max(1, Math.round(n / 3))); for (let i = 0; i < m; i++) A.fx.push({ k: "coin", x, y, vx: rnd(-130, 130), vy: rnd(-260, -90), t: -i * .045, life: .85 + rnd(.25), s: rnd(6) }); },
  confetti(x, y, n) { for (let i = 0; i < n; i++) A.fx.push({ k: "bit", x, y, vx: rnd(-300, 300), vy: rnd(-520, -120), t: 0, life: rnd(1.1, 2), c: pick(["#e2574c", "#ffc62e", "#4fa38c", "#5a8fd6", "#ff9fc6"]), s: rnd(6), w: rnd(5, 10) }); },
  // growing up is noticed wherever it happens
  grew() { const n = R.stage(A.s); if (n > A.stage) { A.stage = n; return true; } return false; },
  update(dt) {
    A.shown = Math.abs(A.s.gold - A.shown) < 1 ? A.s.gold : lerp(A.shown, A.s.gold, 1 - Math.exp(-dt * 6)); if (A.note && (A.note.t += dt) > 2.1) A.note = null;
    for (const f of A.fx) { f.t += dt; if (f.t < 0) continue; const k = f.t / f.life; if (f.k === "coin") { if (k < .45) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; } else { const a = 1 - Math.exp(-dt * 13); f.x = lerp(f.x, A.chip[0], a); f.y = lerp(f.y, A.chip[1], a); } if (k >= 1 && !f.rung) { f.rung = 1; sfx.coin(0); } } else { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - dt * 1.4; f.vy += 620 * dt; f.s += dt * 7; } } A.fx = A.fx.filter((f) => f.t < f.life);
    if (A.next) { if ((A.cut += dt * 4.4) >= 1) { A.cut = 1; A.swap(); } } else if (A.cut > 0) A.cut = Math.max(0, A.cut - dt * 3.6);
  },
  chip: [30, 30],
  over() {
    const g = K.g; use(); for (const f of A.fx) { if (f.t < 0) continue; if (f.k === "coin") coin(f.x, f.y, 10, f.s + f.t * 9); else { g.save(); g.translate(f.x, f.y); g.rotate(f.s); g.scale(1, Math.cos(f.s * 1.7)); g.globalAlpha = clamp((f.life - f.t) * 3, 0, 1); g.fillStyle = f.c; g.fillRect(-f.w / 2, -f.w / 3, f.w, f.w * .66); g.restore(); } }
    if (A.note) { const n = A.note, k = ease(n.t * 6) * clamp((2.1 - n.t) * 5, 0, 1), w = Math.min(K.W - 40, width(n.s, 19, 800) + 44), y = (K.wide ? 46 : K.H * .27) - 12 + 12 * k; g.globalAlpha = k; box(K.W / 2 - w / 2, y - 22, w, 44, 22, n.good ? "#2e8a5b" : "#3a2f3d"); text(n.s, K.W / 2, y + 1, 19, "#fff", { wt: 800, max: w - 30 }); g.globalAlpha = 1; }
    if (A.cut > 0) { const r = Math.hypot(K.W, K.H) / 2 + 20, k = A.next ? 1 - A.cut : 1 - A.cut; g.fillStyle = "#2a1c2b"; g.beginPath(); g.rect(-5, -5, K.W + 10, K.H + 10); if (k > .01) g.arc(K.W / 2, K.H / 2, r * k * k, 0, 7, true); g.fill("evenodd"); }
  },
};
export const gold = (x, y, n, px, c) => { coin(x, y, px * .52); text(String(n), x + px * .75, y + 1, px, c || "#4a2b05", { align: "left", wt: 800 }); };
