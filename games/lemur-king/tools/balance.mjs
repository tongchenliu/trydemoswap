// Plays whole first sessions and whole weeks with the real rules (src/save.js) and measured rounds (rounds.json:
// seconds and score of rounds played by bots). node tools/balance.mjs
import * as R from "../src/save.js"; import { CLOTHES } from "../src/wear.js"; import fs from "node:fs";
const M = JSON.parse(fs.readFileSync(new URL("./rounds.json", import.meta.url))), pick = (a) => a[Math.floor(Math.random() * a.length)], q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
/* people are worse than the bots: many first rounds end early */
function round(kind, skill) { if (kind === "fling") { const win = Math.random() < (skill ? .8 : .6), st = win ? 1 + (Math.random() < .5) + (Math.random() < .6) : 0; return { t: 22 + Math.random() * 25, score: st, worth: win ? 7 + st * 3 + (Math.random() < .6 ? st * 5 : 0) : 3 + Math.random() * 6 }; } const r = pick(M[kind][skill ? "beginner" : "clumsy"]), cut = skill ? .35 + Math.random() * .5 : .12 + Math.random() * .5; return { t: Math.max(7, r[0] * cut), score: Math.max(kind === "leap" ? 2 : 8, Math.round(r[1] * Math.pow(cut, 1.25))) }; }
const now0 = Date.UTC(2026, 11, 28, 15); let first = [], perMin = { leap: [], catch: [], fling: [] };
for (let i = 0; i < 4000; i++) { const s = R.fresh(now0); let t = 25 + 12 + 10, n = 0; R.feed(s, "fig"); while (true) { const k = ["leap", "catch", "fling"][(i + n) % 3], r = round(k, 0); t += r.t + 8; const g = R.played(s, k, r.score, r.worth).gold; perMin[k].push(g / (r.t + 8) * 60); if (!n++) { R.takeGift(s, now0); t += 6; } if (s.gold >= CLOTHES.scarf.cost) { t += 9; break; } } first.push(t); }
console.log("first clothes after (min): 10% " + (q(first, .1) / 60).toFixed(1) + ", half " + (q(first, .5) / 60).toFixed(1) + ", 90% " + (q(first, .9) / 60).toFixed(1) + ", within five minutes: " + Math.round(first.filter((x) => x < 300).length / first.length * 100) + "%");
for (const k in perMin) console.log("gold per minute, beginner,", k, q(perMin[k], .5).toFixed(0));
/* weeks: some short visits a day; half of the gold goes to clothes, the rest to food; trains whenever it is full enough */
for (const [name, visits, mins] of [["one visit, 4 min", 1, 4], ["two visits, 4 min", 2, 4], ["three visits, 8 min", 3, 8]]) {
  const s = R.fresh(now0), ids = Object.keys(CLOTHES).filter((k) => CLOTHES[k].cost).sort((a, b) => CLOTHES[a].cost - CLOTHES[b].cost); let log = [], cl = [], played = 0, king = 0; let skill = 0;
  for (let d = 0; d < 120 && !(king && !ids.length); d++) for (let v = 0; v < visits; v++) {
    const now = now0 + d * 864e5 + v * 5 * 36e5; R.pass(s, now); let t = 15; for (const f of s.found.splice(0)) f === "coins" ? R.earn(s, 11) : (s.larder[f] = (s.larder[f] || 0) + 1); if (R.giftReady(s, now)) { R.takeGift(s, now); t += 8; } skill = d > 3 ? 1 : 0;
    while (t < mins * 60) {
      const low = R.STATS.slice().sort((a, b) => s[a] - s[b])[0], f = R.FOODS.filter((x) => (s.larder[x.id] || 0) > 0)[0] || R.FOODS.find((x) => x.stat === low); let did = false;
      if (s.full < 70 && ((s.larder[f.id] || 0) || s.gold > f.cost + (ids.length ? 15 : 0))) { R.feed(s, f.id); t += 4; did = true; } if (s.full >= 45) { R.train(s, low); t += 11; did = true; }
      if (s.rank < 12) for (const kind of ["arm", "race"]) if (R.odds(s, R.RIVALS[s.rank], kind) > .45) { const r = R.duel(s, s.rank, kind, Math.random()); t += 18; if (r.first) { log.push(d + 1); if (s.rank === 12) king = d + 1; } break; }
      const k = pick(["leap", "catch", "fling"]), r = round(k, skill); if (t + r.t > mins * 60 + 30) break; R.played(s, k, r.score, r.worth); played += r.t; t += r.t + 6; if (ids.length && s.gold >= CLOTHES[ids[0]].cost) { s.gold -= CLOTHES[ids[0]].cost; cl.push(d + 1); ids.shift(); }
    } }
  console.log(name + ": beaten on day", log.join(" "), "| clothes on day", cl.join(" "), "| level", R.stage(s), "stats", s.str, s.spd, s.agi, "gold", s.gold);
}
