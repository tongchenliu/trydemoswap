// The living lemur: blinking, looking, moods, idle motions and reactions. The home, the training, PK and the
// result card all use it, so it always behaves like the same animal.
import { K, TAU, clamp, lerp, rnd, pick, voice, ell, heart, tone } from "./kit.js";
import { lemur, pose, SKINS, spots } from "./lemur.js";
const REST = (o) => [[-44 - o.sit * 4, -46], [44 + o.sit * 4, -46]];
const swing = (t, f, a) => Math.sin(t * f) * a;
// each motion writes what it wants into q; k runs from 0 to 1, t is seconds
const ACTS = {
  hi: [1.5, (q, k, t) => { q.aR = [78, -150 + swing(t, 13, 12)]; q.eyes = "happy"; q.open = .5; q.tilt = .07; q.wag = 2; }],
  look: [2.6, (q, k) => { q.gx = k < .45 ? -1 : k < .9 ? 1 : 0; q.gy = -.2; q.tilt = k < .45 ? -.07 : .07; q.ear = -.25; }],
  up: [2, (q) => { q.gy = -1; q.gx = .3; q.tilt = -.05; q.mouth = "o"; q.open = .12; }],
  yawn: [2.2, (q, k, t) => { const a = Math.sin(clamp((k - .1) / .75, 0, 1) * Math.PI); q.eyes = a > .25 ? "shut" : "sleepy"; q.mouth = "o"; q.open = a * 1.5; q.hy = -a * 6; q.tilt = a * .08; if (a > .2) q.aL = [-18, -104, -1]; q.ear = a * .5; }],
  scratch: [1.7, (q, k, t) => { q.aR = [58 + swing(t, 26, 4), -158 + swing(t, 26, 5)]; q.tilt = .16; q.eyes = "shut"; q.mouth = "grin"; q.ear = swing(t, 26, .2); }],
  sneeze: [1.5, (q, k) => { if (k < .55) { q.eyes = "shut"; q.hy = -k * 12; q.mouth = "o"; q.open = k * .8; q.tilt = -k * .1; } else if (k < .72) { q.eyes = "shut"; q.hy = 9; q.sq = .1; q.open = .5; q.mouth = "o"; q.ear = 1; } else { q.eyes = "wow"; q.blush = 1; q.mouth = "flat"; } }],
  hum: [3.4, (q, k, t) => { q.tilt = swing(t, 4.7, .13); q.hx = swing(t, 4.7, 4); q.step = swing(t, 4.7, .8); q.eyes = "happy"; q.mouth = "o"; q.open = .1 + Math.abs(swing(t, 9.4, .16)); q.aL = [-52, -66 + swing(t, 9.4, 8)]; q.aR = [52, -66 - swing(t, 9.4, 8)]; q.wag = 2; }],
  sit: [6, (q, k, t) => { q.sit = 1; q.aL = [-13, -58]; q.aR = [13, -58]; q.gx = swing(t, 1, .6); q.wag = 1.4; }],
  tail: [2.4, (q, k, t) => { q.gx = 1.1; q.gy = .5; q.tilt = .13; q.wag = 4; q.mouth = "o"; q.open = .1; }],
  stretch: [1.8, (q, k) => { const a = Math.sin(k * Math.PI); q.aL = [-52, -140 - a * 22]; q.aR = [52, -140 - a * 22]; q.eyes = "shut"; q.sq = -a * .1; q.mouth = "grin"; q.lean = Math.sin(k * TAU) * .06; }],
  giggle: [1, (q, k, t) => { q.eyes = "happy"; q.open = .75; q.hy = swing(t, 26, 3); q.blush = 1; q.wag = 3; q.sq = swing(t, 26, .025); }],
  tickle: [1.25, (q, k, t) => { q.eyes = "happy"; q.open = 1; q.lean = swing(t, 19, .07); q.aL = [-20 + swing(t, 24, 5), -54]; q.aR = [20 - swing(t, 24, 5), -54]; q.blush = 1; q.wag = 3; q.step = swing(t, 19, 1); }],
  purr: [.7, (q, k, t) => { q.eyes = "happy"; q.mouth = "grin"; q.blush = 1; q.ear = .55; q.hy = 3 + swing(t, 30, .7); q.wag = 1.8; }],
  five: [.9, (q, k, t) => { q[t < 9 && q.left ? "aL" : "aR"] = [q.left ? -88 : 88, -132]; q.eyes = "happy"; q.open = .7; q.wag = 2.5; }],
  oh: [.9, (q, k) => { q.eyes = "wow"; q.mouth = "o"; q.open = .55; q.ear = -.45; q.sq = -.05 * (1 - k); q.wag = 3; }],
  cross: [1.7, (q, k, t) => { q.eyes = "cross"; q.mouth = "cross"; q.aL = [16, -62, -1]; q.aR = [-16, -66, 1]; q.gx = -.7; q.tilt = -.05; q.ear = .5; q.wag = .3; q.step = k < .5 ? Math.max(0, swing(t, 16, 1)) : 0; }],
  jump: [1.15, (q, k, t) => { const a = (t * 1.75) % 1; q.y = -Math.sin(a * Math.PI) * 46; q.sq = a < .1 || a > .9 ? .12 : -.05; q.eyes = "happy"; q.open = 1; q.aL = [-82, -152]; q.aR = [82, -152]; q.wag = 3; }],
  hop: [.45, (q, k) => { q.y = -Math.sin(k * Math.PI) * 26; q.eyes = "wow"; q.sq = k > .85 ? .1 : -.03; q.ear = -.3; }],
  want: [.3, (q) => { q.open = 1; q.eyes = "wow"; q.hy = -4; q.wag = 3; q.aL = [-56, -86]; q.aR = [56, -86]; }],
  chew: [1.5, (q, k, t) => { q.eyes = k > .72 ? "happy" : "open"; q.mouth = "o"; q.open = k > .76 ? 0 : .08 + Math.abs(swing(t, 13, .24)); if (k > .76) q.mouth = "grin"; q.blush = 1; q.hy = swing(t, 13, 1.6); q.aL = [-15, -84, -1]; q.aR = [15, -84, 1]; q.belly = .5; q.wag = 2.4; }],
  no: [1.1, (q, k, t) => { q.hx = swing(t, 17, 7); q.eyes = "shut"; q.mouth = "flat"; q.belly = .8; q.aL = [-18, -44]; q.aR = [18, -44]; }],
  show: [1.5, (q, k, t) => { q.lean = swing(t, 5, .05); q.eyes = "happy"; q.mouth = "grin"; q.open = .25; q.aL = [-58, -62, -1]; q.aR = [80, -140]; q.wag = 2.5; q.tilt = -.06; }],
  sad: [2.6, (q) => { q.eyes = "sad"; q.mouth = "sad"; q.ear = .9; q.hy = 6; q.wag = .2; q.gy = .7; }],
  dizzy: [2, (q, k, t) => { q.eyes = "dizzy"; q.mouth = "o"; q.open = .15; q.tilt = swing(t, 6, .12); q.lean = swing(t, 6, .05); }],
  wake: [1.3, (q, k) => { q.eyes = k < .4 ? "sleepy" : k < .7 ? "wow" : "happy"; q.tilt = (1 - k) * .16; q.open = k > .7 ? .4 : 0; }],
};
export function makePet(skin, seed) {
  const o = pose(); o.aL = [-44, -46]; o.aR = [44, -46];
  const pet = {
    o, skin: SKINS[skin] || SKINS.ring, w: {}, x: 0, y: 0, k: 1, act: null, at: 0, len: 1, asleep: false, gaze: null, bits: [], base: {}, idle: 1.5 + (seed || 0), blink: 1 + rnd(2), quiet: false, still: false, zz: 0,
    play(name, len) { const a = ACTS[name]; if (!a) return pet; if (pet.act !== name || pet.at > .25) pet.at = 0; if (pet.act !== name) pet.at = 0; pet.act = name; pet.len = len || a[0]; pet.idle = rnd(1.4, 3.6); return pet; },
    stop() { pet.act = null; },
    // mood: 0..100, full: 0..100
    feel(mood, full) { pet.mood = mood; pet.full = full; },
    bit(kind, x, y, n) { for (let i = 0; i < (n || 1); i++) pet.bits.push({ kind, x: x + rnd(-22, 22), y: y + rnd(-14, 14), vx: rnd(-40, 40), vy: rnd(-120, -60), a: rnd(-.5, .5), r: rnd(7, 11), t: 0, life: rnd(.8, 1.3), w: i * .07 }); },
    update(dt) {
      pet.at += dt; const name = pet.act; if (name && pet.at >= pet.len) { pet.act = null; if (pet.then) { const f = pet.then; pet.then = null; f(); } }
      if (!pet.act && !pet.asleep && !pet.still && (pet.idle -= dt) < 0) { pet.idle = rnd(1.6, 4.2); const low = pet.mood < 40 || pet.full < 28, list = low ? ["look", "yawn", "sad", "sit", "up", "scratch"] : ["look", "look", "up", "scratch", "sneeze", "hum", "sit", "tail", "stretch", "yawn", "hop"]; const a = pick(list.filter((x) => x !== pet.lastIdle)); pet.lastIdle = a; pet.play(a); if (!pet.quiet) ({ yawn: voice.yawn, sneeze: voice.sneeze, hum: voice.hum, hop: () => tone(500, .1, "triangle", .05, 760) }[a] || (() => { }))(); }
      /* what it wants right now */
      const q = { eyes: "open", mouth: "smile", open: 0, tilt: 0, hx: 0, hy: 0, sq: 0, ear: 0, brow: 0, blush: 0, wag: 1, step: 0, lift: 0, belly: 0, lean: 0, sit: 0, y: 0, aL: null, aR: null, gx: 0, gy: 0, left: pet.left };
      if (pet.asleep) { q.eyes = "shut"; q.mouth = "smile"; q.tilt = .15; q.hy = 5 + swing(K.t, 1.5, 2.4); q.sit = 1; q.aL = [-14, -50]; q.aR = [14, -50]; q.wag = .25; q.ear = .35; }
      else { if (pet.mood < 34 || pet.full < 20) { q.eyes = "sad"; q.mouth = "sad"; q.ear = .6; q.wag = .3; } else if (pet.mood > 82) { q.mouth = "grin"; q.wag = 1.6; } if (pet.gaze) { q.gx = pet.gaze[0]; q.gy = pet.gaze[1]; q.tilt = q.gx * .05; if (pet.gaze[2]) q.ear = -.2; } }
      Object.assign(q, pet.base); if (pet.act) ACTS[pet.act][1](q, clamp(pet.at / pet.len, 0, 1), pet.at);
      const e = 1 - Math.exp(-dt * 16), rest = REST(q);
      for (const k of ["open", "tilt", "hx", "hy", "sq", "ear", "brow", "blush", "belly", "lean", "sit", "lift"]) o[k] = lerp(o[k], q[k], e); o.step = q.step; o.wag = lerp(o.wag, q.wag, 1 - Math.exp(-dt * 3)); pet.y = lerp(pet.y, q.y, 1 - Math.exp(-dt * 30));
      const f = 1 - Math.exp(-dt * 11); o.lx = lerp(o.lx, clamp(q.gx, -1.1, 1.1), f); o.ly = lerp(o.ly, clamp(q.gy, -1.1, 1.1), f); o.eyes = q.eyes; o.mouth = q.mouth;
      for (const [k, i] of [["aL", 0], ["aR", 1]]) { const to = q[k] || rest[i], a = o[k]; a[0] = lerp(a[0], to[0], e); a[1] = lerp(a[1], to[1], e); a[2] = to[2] === undefined ? (i ? 1 : -1) : to[2]; a[3] = to[3]; }
      /* blinking, now and then twice */
      if ((pet.blink -= dt) < -.13) pet.blink = Math.random() < .2 ? .12 : rnd(1.6, 4.6); o.blink = pet.blink < 0 ? 1 - Math.abs(pet.blink + .065) / .065 : 0;
      if (pet.asleep && (pet.zz -= dt) < 0) { pet.zz = 1.5; pet.bits.push({ kind: "z", x: 34, y: -196, vx: 14, vy: -34, a: 0, r: rnd(13, 20), t: 0, life: 2.4, w: 0 }); }
      for (const b of pet.bits) { if ((b.w -= dt) > 0) continue; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.kind === "z") b.x += Math.sin(b.t * 3) * .4; else if (b.kind !== "heart" && b.kind !== "note") b.vy += 420 * dt; } pet.bits = pet.bits.filter((b) => b.t < b.life);
    },
    draw(x, y, k) {
      const g = K.g; if (x !== undefined) { pet.x = x; pet.yy = y; pet.k = k; } g.save(); g.translate(pet.x, pet.yy); const s = 1 + pet.y * .004; if (!pet.noShade) ell(0, 2 * pet.k, 66 * pet.k * s, 13 * pet.k * s, 0, "rgba(40,20,30,.2)"); g.scale(pet.k, pet.k); g.translate(0, pet.y); lemur(pet.skin, o, pet.w); g.translate(0, -pet.y);
      for (const b of pet.bits) { if (b.w > 0) continue; const a = clamp((b.life - b.t) * 3, 0, 1); g.globalAlpha = a; if (b.kind === "heart") heart(b.x, b.y, b.r, "#ff5d73", "#fff"); else if (b.kind === "z") { g.font = "900 " + b.r + 'px "Trebuchet MS",sans-serif'; g.fillStyle = "#fff"; g.strokeStyle = "#4b5a8a"; g.lineWidth = 4; g.lineJoin = "round"; g.textAlign = "center"; g.strokeText("z", b.x, b.y); g.fillText("z", b.x, b.y); } else ell(b.x, b.y, b.r * .5, b.r * .5, 0, b.kind); } g.globalAlpha = 1; g.restore();
    },
    // a point on the screen in the lemur's own units
    local(x, y) { return [(x - pet.x) / pet.k, (y - pet.yy) / pet.k - pet.y]; },
    look(x, y, near) { const p = pet.local(x, y), h = spots(o).head; pet.gaze = [clamp((p[0] - h[0]) / 90, -1, 1), clamp((p[1] - h[1]) / 90, -1, 1), near]; },
    where(x, y) { const p = pet.local(x, y), h = spots(o).head, big = 1 + (1 - o.grow) * .13; if (Math.hypot((p[0] - h[0]) / (74 * big), (p[1] - h[1] + 8) / (70 * big)) < 1) return "head"; for (const [n, a] of [["left", o.aL], ["right", o.aR]]) if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 24) return n; if (Math.abs(p[0]) < 56 && p[1] < -14 && p[1] > -112) return "belly"; if (Math.abs(p[0]) < 62 && p[1] >= -14 && p[1] < 18) return "feet"; if (p[0] > 40 && p[0] < 165 && p[1] < 0 && p[1] > -165) return "tail"; return ""; },
    mouth() { const m = spots(o).mouth; return [pet.x + m[0] * pet.k, pet.yy + (m[1] + pet.y) * pet.k]; },
    top() { return pet.yy + (spots(o).top + pet.y) * pet.k; },
  };
  return pet;
}
