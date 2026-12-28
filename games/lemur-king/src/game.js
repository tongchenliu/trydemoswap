// The frame around the small games: they share the canvas, the lemur with its clothes, the sound and the gold.
import { K, ell, text, ui, button, sfx, chord } from "./kit.js";
import { A } from "./app.js";
import * as R from "./save.js";
import { t } from "./texts.js";
import { icon } from "./icons.js";
import { worn } from "./home.js";
import { card } from "./card.js";
import { leap } from "./games/leap.js";
import { catcher } from "./games/catch.js";
import { flinger } from "./games/fling.js";
const MAKE = { leap, catch: catcher, fling: flinger }, made = {};
let id = "", g = null, paused = false, over = null, step = 0;
const host = { seed: 0, name: () => A.s.name, over(score, o) {
  const s = A.s, old = s.best[id] || 0, r = R.played(s, id, score, o && o.worth); if (s.tip === 2) s.tip = 3; const cheer = o ? o.good : r.best && old > 0; if (cheer) { sfx.level(); A.confetti(K.W / 2, K.H * .4, 34); } else chord([0, 4, 7], 440, .08, .08); A.save();
  over = o ? Object.assign(o, { gold: r.gold, again: () => { over = null; sfx.open(); o.go(); }, close: () => { over = null; }, home: () => A.go("home") }) : { title: t(cheer ? "record" : id), good: cheer, big: score, lines: [t("best") + " " + s.best[id]], gold: r.gold, again: () => A.go("game", id), home: () => A.go("home") };
} };
const pt = (x, y) => [x / K.S * g.S, y / K.S * g.S];
export const game = {
  has: (n) => !!MAKE[n],
  enter(name) { id = name; g = made[id] || (made[id] = MAKE[id](host)); g.dress(worn(A.s)); g.begin(A.s.best[id] || 0, A.s.fling); paused = false; over = null; step = 0; },
  update(dt) { step += dt; if (!paused) g.frame(dt); },
  draw() {
    g.draw(); K.P && ui.clear(); const q = K.g, c = K.P.canvas; q.setTransform(c.width / K.W, 0, 0, c.height / K.H, 0, 0); q.globalAlpha = 1; const { W, H } = K;
    if (over) card(over, step); else if (paused) { q.fillStyle = "rgba(22,16,34,.55)"; q.fillRect(0, 0, W, H); const y = H / 2; text(t("paused"), W / 2, y - 92, 34, "#fff", { wt: 900 }); button("go", t("go"), W / 2, y - 18, 220, 58, () => { paused = false; }, { main: true, px: 23 }); button("home", t("home"), W / 2, y + 56, 220, 54, () => A.go("home"), { px: 21 }); }
    else { const on = ui.area("pause", W - 58, K.top, 58, 58, () => { paused = true; g.rest(); }); ell(W - 31, 31 + K.top + (on ? 2 : 0), 19, 19, 0, "rgba(255,250,238,.85)"); icon("pause", W - 31, 31 + K.top + (on ? 2 : 0), .8); } step = 0;
  },
  down(x, y, p) { if (ui.at(x, y)) return ui.down(x, y); if (!over && !paused) g.down(...pt(x, y), p); },
  move(x, y, p, hover) { if (!over && !paused && (!hover || g.hover)) g.move(...pt(x, y), p); },
  up(x, y, p, lost) { if (lost) ui.drop(); if (!ui.up(x, y) && !over) g.up(...pt(x, y), p, lost); },
  key(c, on) { if (on && (c === "Escape" || c === "KeyP") && !over) { paused = !paused; g.rest(); return; } if (on && (c === "Space" || c === "Enter")) { if (over) { if (over.t > .7) over.again(); return; } if (paused) { paused = false; return; } } if (!over && !paused) g.key(c, on); },
  hide() { if (!over) { paused = true; g.rest(); } ui.drop(); A.save(); }, resize() { g.resize(); }, leave() { g.rest(); }, peek: () => ({ id, g, paused, over }), host,
};
