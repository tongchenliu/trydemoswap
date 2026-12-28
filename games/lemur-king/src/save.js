// The pet's life in numbers: no drawing here, so the balance script can run it in node.
export const VERSION = 1, KEY = "lemurking";
const HOUR = 3600e3, DAY = 24 * HOUR;
export const FOODS = [
  { id: "leaf", cost: 0, full: 14, mood: 0 },
  { id: "fig", cost: 8, full: 24, mood: 3, stat: "str", up: 1 },
  { id: "banana", cost: 8, full: 24, mood: 3, stat: "spd", up: 1 },
  { id: "mango", cost: 8, full: 24, mood: 3, stat: "agi", up: 1 },
  { id: "melon", cost: 20, full: 40, mood: 12, stat: "all", up: 1 },
  { id: "cake", cost: 45, full: 55, mood: 40, stat: "all", up: 2 },
];
export const food = (id) => FOODS.find((f) => f.id === id);
export const STATS = ["str", "spd", "agi"], TRAIN = { up: 3, hungry: 24, xp: 5 };
export const NAMES = { zh: ["团团", "豆豆", "果果", "毛毛", "栗子", "小圈", "阿跳", "丸子", "奶糖", "皮皮"], en: ["Coco", "Bean", "Figgy", "Momo", "Ringo", "Tuku", "Pip", "Mango", "Loop", "Nibs"] };
/* the lemurs of the forest, all played by the computer; the last one is the king */
export const RIVALS = [
  { zh: "慢吞吞", en: "Slowpoke", skin: "brown", w: {}, str: 4, spd: 3, agi: 4 },
  { zh: "小辣椒", en: "Pepper", skin: "red", w: { neck: "bow" }, str: 6, spd: 9, agi: 7 },
  { zh: "阿白", en: "Snowy", skin: "white", w: { hat: "leaf" }, str: 12, spd: 13, agi: 16 },
  { zh: "夜猫子", en: "Night Owl", skin: "black", w: { face: "round" }, str: 20, spd: 18, agi: 22 },
  { zh: "木头哥", en: "Logger", skin: "brown", w: { hat: "straw" }, str: 36, spd: 24, agi: 27 },
  { zh: "闪电", en: "Bolt", skin: "gold", w: { face: "shades" }, str: 31, spd: 46, agi: 39 },
  { zh: "红围脖", en: "Red Scarf", skin: "red", w: { neck: "scarf", back: "bag" }, str: 52, spd: 49, agi: 56 },
  { zh: "白云", en: "Cloud", skin: "white", w: { back: "wings" }, str: 66, spd: 78, agi: 80 },
  { zh: "鼓手", en: "Drummer", skin: "black", w: { hat: "phones", neck: "bell" }, str: 104, spd: 88, agi: 96 },
  { zh: "披风侠", en: "Captain Cape", skin: "red", w: { back: "cape", face: "shades" }, str: 124, spd: 132, agi: 128 },
  { zh: "金毛将军", en: "General Gold", skin: "gold", w: { neck: "scarf", back: "cape" }, str: 168, spd: 156, agi: 164 },
  { zh: "老狐猴王", en: "The Old King", skin: "ring", w: { hat: "crown", back: "cape", face: "round" }, str: 212, spd: 206, agi: 210 },
];
export const fresh = (now) => ({ v: VERSION, born: now, last: now, name: "", gold: 0, full: 38, mood: 70, str: 1, spd: 1, agi: 1, xp: 0, own: [], worn: {}, larder: { fig: 1, banana: 1, mango: 1 }, best: {}, plays: {}, rank: 0, wins: 0, gift: { day: 0, n: 0 }, found: [], fling: {}, tip: 0, earned: 0, mute: false, lang: "" });
/* saves only ever gain fields: an old one is filled up, a damaged one is repaired, never thrown away */
export function revive(json, now) {
  let o = null; try { o = JSON.parse(json); } catch (e) { } if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  const f = fresh(now), num = (k, a, b) => { const n = Number(o[k]); f[k] = Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : f[k]; };
  for (const [k, a, b] of [["born", 0, now], ["gold", 0, 1e7], ["full", 0, 100], ["mood", 0, 100], ["str", 1, 9999], ["spd", 1, 9999], ["agi", 1, 9999], ["xp", 0, 1e7], ["rank", 0, RIVALS.length], ["wins", 0, 1e6], ["tip", 0, 99], ["earned", 0, 1e9]]) num(k, a, b);
  // a clock that was set back must not freeze the pet, one that ran ahead must not starve it
  f.last = Number.isFinite(+o.last) ? Math.min(now, +o.last) : now; f.name = typeof o.name === "string" ? o.name.slice(0, 12) : ""; f.mute = !!o.mute; f.lang = o.lang === "zh" || o.lang === "en" ? o.lang : "";
  if (Array.isArray(o.own)) f.own = o.own.filter((x) => typeof x === "string"); if (Array.isArray(o.found)) f.found = o.found.filter((x) => typeof x === "string").slice(0, 3);
  for (const k of ["worn", "larder", "best", "plays", "fling"]) if (o[k] && typeof o[k] === "object") f[k] = Object.assign({}, o[k]); if (o.gift && typeof o.gift === "object") f.gift = { day: +o.gift.day || 0, n: +o.gift.n || 0 };
  return f;
}
export const stage = (s) => Math.min(12, 1 + Math.floor(Math.sqrt(s.xp / 9)));
export const need = (lv) => 9 * lv * lv;
export const grown = (s) => Math.min(1, (stage(s) - 1) / 6 + (s.xp - need(stage(s) - 1)) / (need(stage(s)) - need(stage(s) - 1)) / 6);
/* time away: it gets hungry in about a day, never below a floor, and it brings things home */
export function pass(s, now) {
  const h = Math.max(0, now - s.last) / HOUR; s.last = now;
  s.full = Math.min(s.full, Math.max(12, s.full - h * 4.2)); s.mood = Math.min(s.mood, Math.max(25, s.mood - h * 2.4));
  const n = h >= 8 ? 3 : h >= 3 ? 2 : h >= .75 ? 1 : 0; let k = Math.floor(now / 1000) % 7; for (let i = 0; i < n && s.found.length < 3; i++) { s.found.push(["coins", "fig", "coins", "banana", "mango", "coins", "melon"][k % 7]); k += 3; }
  return h;
}
const day = (now) => { const d = new Date(now); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
export const giftReady = (s, now) => day(now) > s.gift.day;
// day by day, counted by visits: skipping a day loses nothing
export const GIFTS = [{ gold: 30 }, { gold: 20, food: "melon" }, { gold: 40 }, { gold: 25, food: "cake" }, { gold: 50 }, { gold: 30, food: "melon" }, { gold: 100, food: "cake" }];
export function takeGift(s, now) { const g = GIFTS[s.gift.n % 7]; s.gift = { day: day(now), n: s.gift.n + 1 }; earn(s, g.gold); if (g.food) s.larder[g.food] = (s.larder[g.food] || 0) + 1; return g; }
export function earn(s, n) { n = Math.max(0, Math.round(n)); s.gold += n; s.earned += n; return n; }
export function feed(s, id) {
  const f = food(id); if (s.full > 96) return "full"; const have = s.larder[id] || 0; if (!have && s.gold < f.cost) return "poor";
  if (have) s.larder[id] = have - 1; else s.gold -= f.cost; s.full = Math.min(100, s.full + f.full); s.mood = Math.min(100, s.mood + f.mood); const ups = f.stat === "all" ? STATS : f.stat ? [f.stat] : []; ups.forEach((k) => (s[k] += f.up)); s.xp += f.cost ? 2 + Math.floor(f.cost / 10) : 1; return "ok";
}
export function train(s, k, reps) { if (s.full < TRAIN.hungry) return 0; s.full = Math.max(10, s.full - TRAIN.hungry); s[k] += TRAIN.up; s.xp += TRAIN.xp; s.mood = Math.max(25, s.mood - 2); return TRAIN.up; }
/* gold for a round: grows more slowly than the score, so that it pays for time spent, not only for skill;
   the numbers come from tools/balance.mjs */
export const WORTH = { leap: (n) => 1.35 * Math.pow(n, .6), catch: (n) => 2.7 * Math.pow(n, .39) };
export function played(s, id, score, worth) { const old = s.best[id] || 0, best = score > old, n = earn(s, Math.min(120, worth === undefined ? 3 + WORTH[id](score) : worth) + (best && old && worth === undefined ? 8 : 0)); if (best) s.best[id] = score; s.plays[id] = (s.plays[id] || 0) + 1; s.xp += 3 + Math.min(6, Math.floor(n / 12)); s.mood = Math.min(100, s.mood + 14); s.full = Math.max(12, s.full - 5); return { gold: n, best }; }
/* PK: how well they are raised decides; luck only matters between equals */
export const KINDS = { arm: ["str", "agi"], race: ["spd", "agi"] };
export const power = (l, kind) => l[KINDS[kind][0]] * .75 + l[KINDS[kind][1]] * .25;
export function odds(s, r, kind) { const a = power(s, kind) + 2, b = power(r, kind) + 2, x = Math.log(a / b); return 1 / (1 + Math.exp(-x * 9)); }
export function duel(s, i, kind, luck) { const r = RIVALS[i], win = luck < odds(s, r, kind), first = win && i === s.rank; let gold = win ? (first ? 30 + i * 10 : 8) : 5; gold = earn(s, gold); if (win) s.wins++; if (first) { s.rank++; if (s.rank === RIVALS.length && !s.own.includes("crown")) s.own.push("crown"); } s.xp += win ? 6 : 3; s.full = Math.max(12, s.full - 4); s.mood = Math.min(100, s.mood + (win ? 12 : 4)); return { win, first, gold }; }
export const title = (s) => (s.rank >= RIVALS.length ? 3 : stage(s) >= 7 ? 2 : stage(s) >= 4 ? 1 : 0);
