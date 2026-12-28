// The card after a round or a contest: how it went, the gold, and what next.
import { K, clamp, ease, back, box, text, coin, star, ui, button } from "./kit.js";
import { A } from "./app.js";
import { t } from "./texts.js";
import { icon } from "./icons.js";
// o: title, good, lines [], big, gold, badge, again(), home(), t
export function card(o, dt) {
  const g = K.g, { W, H, wide } = K; o.t = (o.t || 0) + dt; const k = back(o.t * 3), w = Math.min(350, W - 36), h = 250 + (o.big !== undefined ? 48 : 0) + (o.stars >= 0 ? 74 : 0) + (o.skip ? 48 : 0) + o.lines.length * 25, x = W / 2, y = H / 2 + (wide ? 0 : -6); g.fillStyle = "rgba(30,14,20," + .5 * clamp(o.t * 4, 0, 1) + ")"; g.fillRect(0, 0, W, H); ui.clear(); ui.area("mod", 0, 0, W, H, null);
  g.save(); g.translate(x, y); g.scale(k, k); box(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 30, "#6b3a1a"); box(-w / 2, -h / 2, w, h, 25, "#fbf0da");
  if (o.good) { g.save(); g.translate(0, -h / 2 + 4); g.rotate(-.05); box(-w * .4, -25, w * .8, 50, 14, "#d18a0c"); box(-w * .4, -28, w * .8, 50, 14, "#ffbf30"); text(o.title, 0, -2, 27, "#4a2b05", { wt: 900, max: w * .74 }); g.restore(); } else text(o.title, 0, -h / 2 + 38, 27, "#4d2f1c", { wt: 900, max: w - 30 });
  let Y = -h / 2 + 66; if (o.big !== undefined) { text(String(o.big), 0, Y + 20, 50, "#4d2f1c", { wt: 900, max: w - 40 }); Y += 56; } if (o.stars >= 0) { for (let i = 0; i < 3; i++) { const on = i < o.stars, p = clamp((o.t - .3 - i * .22) * 4, 0, 1); star((i - 1) * 88, Y + 18, on ? 23 * back(p) : 17, on && p ? "#ffc62e" : "#e3d3b0", on && p ? "#8a5a10" : "#c9b58c"); text(o.names[i], (i - 1) * 88, Y + 54, 13, on ? "#7d6148" : "#b5a180", { wt: 700, max: 84 }); } Y += 74; } for (const l of o.lines) { text(l, 0, Y + 6, 17, "#7d6148", { wt: 700, max: w - 36 }); Y += 25; }
  const n = Math.round(o.gold * ease((o.t - .35) * 1.4)); box(-78, Y + 4, 156, 46, 23, "#f3e3c2"); coin(-38, Y + 27, 15, o.t < 1.2 ? o.t * 9 : 0); text("+" + n, 8, Y + 28, 25, "#4a2b05", { wt: 900 }); if (o.badge) icon(o.badge, w / 2 - 42, Y + 26, 1); g.restore();
  if (!o.paid && o.t > .4) { o.paid = true; A.coins(x, y + Y + 62, o.gold); }
  if (o.t > .45) { const by = y + h / 2 - 44 - (o.skip ? 50 : 0); if (o.skip) button("skip", o.skip.s, x, y + h / 2 - 36, w / 2, 40, () => { o.close(); o.skip.go(); }, { px: 16 }); button("again", o.next || t("again"), x - w / 4 + 3, by, w / 2 - 24, 54, o.again, { main: true, px: 20 }); button("home", t("home"), x + w / 4 - 3, by, w / 2 - 24, 54, o.home, { px: 20 }); }
}
