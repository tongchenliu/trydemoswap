// Rules and physics of Lemur Merge. No drawing, no clock, no browser: the same code runs in the page and in the tests.
// Circles in a basket. Each step is cut into short pieces ("soft step"): push apart gently, move, then take the push out of the speed again.
export const SIZE = [16, 22.5, 30, 38.5, 48, 58.5, 70, 83, 97, 112, 129]; // how big each fruit is
export const TOP = SIZE.length - 1, WILD = 99; // the biggest one; the rainbow fruit
export const BOX = { low: 192, wide: 212, deep: 560 }; // half width at the floor and at the rim; the rim is y = 0, the floor y = deep
export const HAND = -96, OVER = 3; // where the lemur lets go; seconds a fruit may stay over the rim
const CHAIN = 1.2, SUB = 8, DT = 1 / 60, H = DT / SUB, GRAV = 1900, MU = .32, PUSH = 520, FAST = 1500;
const LEAN = Math.atan2(BOX.wide - BOX.low, BOX.deep), WX = Math.cos(LEAN), WY = Math.sin(LEAN);
const soft = (hz, z) => { const o = 2 * Math.PI * hz, a = 2 * z + H * o, b = H * o * a, c = 1 / (1 + b); return { rate: o / a, mass: b * c, keep: c }; };
const PAIR = soft(52, 8), WALL = soft(104, 8);
const heavy = (r) => Math.pow(r / 30, 1.2); // big fruit is heavier, but not so much that it squashes the small ones
export const points = (n) => [1, 3, 6, 10, 16, 24, 36, 52, 75, 110, 160][n] || 0;

export function game(seed, old) {
  const G = { t: 0, score: 0, list: [], cur: 0, next: 0, drops: 0, chain: 0, chainT: 0, best: 0, high: 0, shake: 1, bird: 1, gift: 0, wildIn: 0, over: 0, state: "play", events: [], seed: seed || 1, id: 1, tilt: 0, shaking: 0, wait: 0, king: 0, longest: 0, top: BOX.deep, fill: 0 };
  const rnd = () => { G.seed = (G.seed * 16807) % 2147483647; return G.seed / 2147483647; }, say = (type, o) => G.events.push(Object.assign({ type }, o));
  const start = [0, 0, 1, 0, 1, 2];
  function draw() {
    const n = G.drops + 2; if (--G.wildIn <= 0 && n > 8) { G.wildIn = 34 + Math.floor(rnd() * 16); if (n > 20) return WILD; }
    if (G.drawn < start.length) return start[G.drawn++]; const r = rnd() * 100; return r < 27 ? 0 : r < 53 ? 1 : r < 76 ? 2 : r < 91 ? 3 : 4;
  }
  G.drawn = 0;
  function put(k, x, y, o) { const R = k === WILD ? 27 : SIZE[k], b = Object.assign({ id: G.id++, k, x, y, vx: 0, vy: 0, a: 0, w: 0, r: R, R, age: 0, over: 0, hit: 0, q: 0, qv: 0, qa: 0, jam: {} }, o); weigh(b); G.list.push(b); return b; }
  function weigh(b) { const m = heavy(b.r); b.im = 1 / m; b.ii = 1 / (.5 * m * b.r * b.r); }
  if (old) { Object.assign(G, old.g); G.events = []; for (const q of old.list) put(q[0], q[1], q[2], { a: q[3], age: 9 }); }
  else { G.wildIn = 26 + Math.floor(rnd() * 10); G.cur = draw(); G.next = draw(); }
  G.save = () => { const g = {}; for (const k of ["score", "cur", "next", "drops", "drawn", "best", "high", "shake", "bird", "gift", "wildIn", "seed", "t", "king", "longest"]) g[k] = G[k]; return { g, list: G.list.map((b) => [b.k, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.round(b.a * 100) / 100]) }; };
  const edge = (y) => BOX.wide - (BOX.wide - BOX.low) * Math.max(-.4, y / BOX.deep); // half the inside width at this height
  G.reach = (k) => edge(HAND) - (k === WILD ? 27 : SIZE[k]) - 3;
  G.ready = () => G.state === "play" && G.wait <= 0;
  G.drop = (x) => {
    if (!G.ready()) return null; const m = G.reach(G.cur), k = G.cur; x = Math.max(-m, Math.min(m, x));
    const b = put(k, x + (rnd() - .5) * .6, HAND, { vy: 260, w: (rnd() - .5) * .8 }); G.drops++; G.cur = G.next; G.next = draw(); G.wait = .42; say("drop", { b }); return b;
  };
  G.jolt = () => { if (G.shake < 1 || G.shaking > 0 || G.state !== "play" || !G.list.length) return false; G.shake--; G.shaking = 1.5; say("shake", {}); return true; };
  G.take = (b) => { if (G.bird < 1 || G.state !== "play" || !b) return false; const i = G.list.indexOf(b); if (i < 0) return false; G.bird--; G.list.splice(i, 1); say("bird", { b }); return true; };
  G.at = (x, y) => { let c = null, d = 1e9; for (const b of G.list) { const e = Math.hypot(b.x - x, b.y - y) - b.r; if (e < 14 && e < d) { d = e; c = b; } } return c; };
  function merge(a, b) {
    const wild = a.k === WILD || b.k === WILD, k = a.k === WILD ? b.k : a.k, big = k === WILD ? 4 : k, up = big + 1, x = (a.x * a.r + b.x * b.r) / (a.r + b.r), y = (a.y * a.r + b.y * b.r) / (a.r + b.r);
    a.gone = b.gone = true; G.chain = G.chainT > 0 ? G.chain + 1 : 1; G.chainT = Math.max(.5, CHAIN - G.chain * .1); G.longest = Math.max(G.longest, G.chain);
    const add = Math.round((points(up) || 260) * (1 + (G.chain - 1) * .5)); G.score += add;
    if (up > TOP) { G.king++; G.score += 1000; say("king", { x, y, add: add + 1000, chain: G.chain }); for (const c of G.list) if (!c.gone && c.k < 2) { c.gone = true; say("pop", { b: c }); } return; }
    const c = put(up, x, y, { vx: (a.vx + b.vx) * .25, vy: Math.min(60, (a.vy + b.vy) * .25), w: (a.w + b.w) * .3, a: a.r > b.r ? a.a : b.a, r: Math.max(a.r, b.r) * .97 }); weigh(c);
    for (const o of G.list) { if (o.gone || o === c) continue; const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1, near = c.R + o.r + 26; if (d < near) { const v = (34 + up * 9) * (1 - Math.max(0, d - o.r) / near) * Math.min(1, 1.4 * Math.sqrt(o.im)); o.vx += dx / d * v; o.vy += dy / d * v * .8; o.qv += 2 + up * .25; o.qa = Math.atan2(dy, dx); } }
    if (up > G.high) { G.high = up; if (up > 4) say("first", { k: up, b: c }); }
    say("merge", { k: up, b: c, a1: a, b1: b, x, y, add, chain: G.chain, wild });
    G.gift += up > 6 ? up - 5 : 0; if (G.gift >= 5 && G.shake + G.bird < 4) { G.gift -= 5; const w = G.shake <= G.bird ? "shake" : "bird"; G[w]++; say("help", { w, x, y }); }
  }
  const N = [], solve = (c, back) => {
    // c: a, b (or a wall: nx, ny, wall distance), jn and jt are what this contact pushed so far
    const a = c.a, b = c.b; let nx, ny, gap;
    if (b) { nx = b.x - a.x; ny = b.y - a.y; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; gap = d - a.r - b.r; }
    else { nx = c.nx; ny = c.ny; gap = c.far - (a.x * nx + a.y * ny) - a.r; } // the normal points out of the basket
    const wa = a.im, wb = b ? b.im : 0, bx = b ? b.vx : c.vx, by = b ? b.vy : c.vy, S = b ? PAIR : WALL; let bias = 0, ms = 1, is = 0;
    if (gap > 0) bias = gap / H; else if (back) { bias = Math.max(S.rate * (gap + .4), -PUSH); ms = S.mass; is = S.keep; if (gap > -.4) { bias = 0; } }
    const vn = (bx - a.vx) * nx + (by - a.vy) * ny; let j = -(vn + bias) / (wa + wb) * ms - is * c.jn; const nj = Math.max(0, c.jn + j); j = nj - c.jn; c.jn = nj;
    a.vx -= nx * j * wa; a.vy -= ny * j * wa; if (b) { b.vx += nx * j * wb; b.vy += ny * j * wb; }
    // friction along the touching point
    const tx = -ny, ty = nx, vt = ((b ? b.vx : c.vx) - a.vx) * tx + ((b ? b.vy : c.vy) - a.vy) * ty - a.w * a.r - (b ? b.w * b.r : 0), kt = wa + wb + a.r * a.r * a.ii + (b ? b.r * b.r * b.ii : 0); let f = -vt / kt; const m = a.tight > 0 || (b && b.tight > 0) ? 0 : MU * c.jn, nf = Math.max(-m, Math.min(m, c.jt + f)); f = nf - c.jt; c.jt = nf;
    a.vx -= tx * f * wa; a.vy -= ty * f * wa; a.w -= f * a.r * a.ii; if (b) { b.vx += tx * f * wb; b.vy += ty * f * wb; b.w -= f * b.r * b.ii; }
    c.gap = gap; c.nx0 = nx; c.ny0 = ny; return gap;
  };
  let warm = new Map();
  function physics() {
    const L = G.list, C = []; let sx = 0, sy = 0, sw = 0; // the basket itself moves when it is shaken
    if (G.shaking > 0) { const u = G.shaking, k = Math.min(1, u * 2, (1.5 - u) * 8); sx = Math.sin(u * 25) * 330 * k; sy = -Math.abs(Math.sin(u * 19)) * 210 * k; }
    const walls = [[0, 1, BOX.deep], [WX, WY, 0], [-WX, WY, 0]]; walls[1][2] = BOX.low * WX + BOX.deep * WY; walls[2][2] = walls[1][2];
    for (let i = 0; i < L.length; i++) {
      const a = L[i], reach = a.r + Math.hypot(a.vx, a.vy) * DT + 3;
      for (let w = 0; w < 3; w++) { const [nx, ny, far] = walls[w]; if (far - (a.x * nx + a.y * ny) < reach) { const key = a.id * 4096 + w, o = warm.get(key); C.push({ a, b: null, nx, ny, far, vx: w ? sx : sx * .6, vy: sy, key, jn: o ? o.jn : 0, jt: o ? o.jt : 0, v0: a.vx * nx + a.vy * ny }); } }
      for (let q = i + 1; q < L.length; q++) { const b = L[q], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r + 6 + (Math.abs(a.vx - b.vx) + Math.abs(a.vy - b.vy)) * DT; if (dx < s && dx > -s && dy < s && dy > -s && dx * dx + dy * dy < s * s) { const key = a.id * 1e6 + b.id + 4e9, o = warm.get(key), d = Math.hypot(dx, dy) || 1; C.push({ a, b, key, jn: o ? o.jn : 0, jt: o ? o.jt : 0, v0: ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d }); } }
    }
    const low = C.slice().sort((p, q) => (q.b ? Math.max(q.a.y, q.b.y) : 1e4) - (p.b ? Math.max(p.a.y, p.b.y) : 1e4));
    // fruits that are squeezed into each other slide freely, or friction would lock them between the walls
    for (const c of C) if (c.b) { const d = c.a.r + c.b.r - Math.hypot(c.a.x - c.b.x, c.a.y - c.b.y); if (d > 5) c.a.tight = c.b.tight = 4; }
    for (const b of L) b.tight = Math.max(0, (b.tight || 0) - 1);
    for (let s = 0; s < SUB; s++) {
      for (const b of L) { b.vy += GRAV * H; const v = Math.hypot(b.vx, b.vy); if (v > FAST) { b.vx *= FAST / v; b.vy *= FAST / v; } }
      for (const c of C) { // start from what held last time
        const a = c.a, b = c.b; let nx = c.nx, ny = c.ny; if (b) { nx = b.x - a.x; ny = b.y - a.y; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; } const tx = -ny, ty = nx, px = nx * c.jn + tx * c.jt, py = ny * c.jn + ty * c.jt;
        a.vx -= px * a.im; a.vy -= py * a.im; a.w -= c.jt * a.r * a.ii; if (b) { b.vx += px * b.im; b.vy += py * b.im; b.w -= c.jt * b.r * b.ii; }
      }
      for (const c of C) solve(c, true);
      for (const b of L) { b.x += b.vx * H; b.y += b.vy * H; b.a += b.w * H; }
      for (const c of low) solve(c, false); for (const c of low) solve(c, false); // from the floor up, so that nothing keeps the speed of being pushed apart
    }
    warm = new Map();
    for (const c of C) {
      if (c.jn > 0) {
        warm.set(c.key, c); const v = c.v0; // speed at the start of this step, along the contact
        if (v > 190 && c.gap < 1) { const a = c.a, b = c.b, e = v * (b ? .1 : .16), wa = a.im, wb = b ? b.im : 0, j = e / (wa + wb); a.vx -= c.nx0 * j * wa; a.vy -= c.ny0 * j * wa; if (b) { b.vx += c.nx0 * j * wb; b.vy += c.ny0 * j * wb; } const an = Math.atan2(c.ny0, c.nx0), p = Math.min(1, v / 1000); a.qa = an; a.qv += p * 9; if (b) { b.qa = an; b.qv += p * 7; } if (a.hit <= 0 || (b && b.hit <= 0)) { say("hit", { v, k: b ? Math.max(a.k === WILD ? 1 : a.k, b.k === WILD ? 1 : b.k) : a.k === WILD ? 1 : a.k, wall: !b }); a.hit = .12; if (b) b.hit = .12; } }
        if (c.b && c.gap < 1.2) { c.a.touched = true; c.b.touched = true; } else if (!c.b && c.nx === 0) c.a.touched = true;
      }
    }
    // two alike that touch become one
    const M = C.filter((c) => c.b && c.gap < 1.2 && (c.a.k === c.b.k || c.a.k === WILD || c.b.k === WILD) && c.a.age > .03 && c.b.age > .03); if (M.length > 1) M.sort((p, q) => q.a.y + q.b.y - p.a.y - p.b.y || p.a.id - q.a.id);
    for (const c of M) if (!c.a.gone && !c.b.gone && (c.a.k !== WILD || c.b.k !== WILD || true)) merge(c.a, c.b);
    if (M.length) G.list = L.filter((b) => !b.gone).concat(G.list.filter((b) => !b.gone && !L.includes(b)));
  }
  G.step = () => {
    if (G.state !== "play") return; G.t += DT; G.wait = Math.max(0, G.wait - DT); G.shaking = Math.max(0, G.shaking - DT); G.chainT -= DT; if (G.chainT <= 0 && G.chain) { if (G.chain > 1) say("end", { n: G.chain }); G.chain = 0; }
    physics(); let worst = 0, fill = BOX.deep;
    // a small one squeezed half flat for half a second bursts, so nothing stays stuck inside a big one
    for (const a of G.list) for (const b of G.list) if (b.k < a.k && a.r === a.R && !b.gone) { const d = Math.hypot(a.x - b.x, a.y - b.y); if (a.r + b.r - d > b.r * .4) { b.squeeze = (b.squeeze || 0) + DT * 2; if (b.squeeze > 1) { b.gone = true; G.score += points(b.k); say("pop", { b, squeezed: true }); } } }
    for (const b of G.list) b.squeeze = Math.max(0, (b.squeeze || 0) - DT); if (G.list.some((b) => b.gone)) G.list = G.list.filter((b) => !b.gone);
    for (const b of G.list) {
      b.age += DT; b.hit -= DT; if (b.r < b.R) { b.r = Math.min(b.R, b.r + (b.R * .55) * DT / .13); weigh(b); }
      if (G.shaking <= 0) b.vy = Math.max(b.vy, -110 - 6500 / b.r); b.vx *= .9985; b.vy *= .9995; b.w *= .992; if (Math.abs(b.w) > 22) b.w *= .9;
      // the wicker gives way a little, but never lets a fruit through
      const e = (BOX.low * WX + BOX.deep * WY - b.y * WY - b.r + 3) / WX; if (b.x > e) { b.x = e; if (b.vx > 0) b.vx = 0; } else if (b.x < -e) { b.x = -e; if (b.vx < 0) b.vx = 0; } if (b.y > BOX.deep - b.r + 3) { b.y = BOX.deep - b.r + 3; if (b.vy > 0) b.vy = 0; }
      if (b.touched && b.age > .7) fill = Math.min(fill, b.y - b.r); if (b.touched && b.age > .9 && b.y - b.r < 0 && G.shaking <= 0) b.over += DT; else b.over = Math.max(0, b.over - DT * 3); worst = Math.max(worst, b.over);
    }
    G.fill = 1 - Math.max(0, fill) / BOX.deep; G.top = fill; G.over = worst; if (worst > OVER) { G.state = "over"; G.best = Math.max(G.best, G.score); say("over", {}); }
  };
  return G;
}
