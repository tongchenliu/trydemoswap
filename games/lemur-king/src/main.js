import { K, fit, use, wake, ui } from "./kit.js";
import { platform } from "./platform.web.js";
import { A } from "./app.js";
import * as R from "./save.js";
import { home } from "./home.js";
import { game } from "./game.js";
import { duel } from "./duel.js";
K.P = platform(); K.g = K.P.canvas.getContext("2d"); fit(); A.open(K.P.now()); Object.assign(A.scenes, { home, game, duel });
const pt = (e) => [e.x * K.S, e.y * K.S, e.id];
K.P.onInput({ down(e) { wake(); if (A.next) return; A.now.down(...pt(e)); }, move(e) { A.now.move(...pt(e), e.hover); }, up(e) { A.now.up(...pt(e), e.lost); }, key(c, on) { wake(); if (!A.next) A.now.key(c, on); } });
K.P.onResize(() => { fit(); if (A.now.resize) A.now.resize(); }); K.P.onHide(() => A.now.hide && A.now.hide()); K.P.onShow(() => { fit(); if (A.now.back) A.now.back(); });
A.start("home");
export function tick(dt) { K.t += dt; A.now.update(dt); A.update(dt); }
export function paint() { use(); A.now.draw(); A.over(); }
let was = 0, held = false; function loop(ms) { const dt = Math.min(.05, (ms - was) / 1000 || 0); was = ms; if (!held) { tick(dt); paint(); } K.P.frame(loop); } K.P.frame(loop);
/* only for tests on a local file */
if (typeof location !== "undefined" && location.protocol === "file:") window.king = { A, K, ui, home, game, duel, R, tick, paint, hold: (v) => (held = v) };
