// Developers upload web games here. The game files are served by a separate worker (play/worker.js)
// on their own address, so a game can never act as the visitor on trydemoswap.com.
import { Fail, DAY, now, json, body, checkOrigin, str, ipOf, tooMany, hit, currentUser, mustUser, isAdmin } from "./base.js";
import { random, sha256 } from "./crypto.js";

const MB = 1048576;
export const LIMITS = { games: 5, files: 1000, piece: 60 * MB, build: 300 * MB, image: 1.5 * MB, all: 8000 * MB }; // storage is free up to 10 GB, and drafts from AIs (src/ai.js) may use some of it
export const TAGS = ["horror", "puzzle", "action", "shooter", "platformer", "adventure", "rpg", "strategy", "sim", "racing", "casual", "story", "single", "multi", "cartoon", "pixel", "realistic"];
const REASONS = ["stolen", "unsafe", "adult", "broken", "other"];
const BLOCKED = /\.(exe|msi|dll|com|scr|bat|cmd|ps1|vbs|lnk|reg|jar|apk|aab|ipa|dmg|pkg|app|deb|rpm|sh|iso|hta)$/i;

function text(v, max, code, min = 0) {
  const s = str(v).replace(/[^\S\n]+/g, " ").replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" || c === "\u200d" ? c : "")).replace(/\n{3,}/g, "\n\n").trim();
  const n = [...s].length;
  if (n < min || n > max) throw new Fail(400, code);
  return s;
}
function details(d) {
  const tags = Array.isArray(d.tags) ? [...new Set(d.tags)].filter((t) => TAGS.includes(t)) : [];
  if (tags.length < 1 || tags.length > 4) throw new Fail(400, "bad_tags");
  return [text(d.title, 40, "bad_title", 1).replace(/\n/g, " "), text(d.tagline, 80, "bad_tagline", 1).replace(/\n/g, " "), text(d.about, 3000, "bad_about"), text(d.controls, 600, "bad_controls"), tags.join(","), d.phone === true ? 1 : 0, ["public", "link", "private"].includes(d.visibility) ? d.visibility : "private"];
}
export function goodPath(p) {
  return typeof p === "string" && p.length > 0 && p.length <= 240 && !/[\\\p{Cc}]/u.test(p) && !BLOCKED.test(p) && p.split("/").every((s) => s && s !== "." && s !== "..");
}

const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
const verified = async (db, u) => !!u.email_verified || !!(await db.prepare("SELECT 1 FROM identities WHERE user_id=?").bind(u.id).first());
const load = (db, id) => db.prepare("SELECT g.*, u.name AS dev FROM games g JOIN users u ON u.id=g.user_id WHERE g.id=?").bind(id).first();
async function mine(req, env, id) {
  const u = await mustUser(req, env.DB), g = await load(env.DB, id);
  if (!g || g.user_id !== u.id) throw new Fail(404, "no_game");
  if (g.removed) throw new Fail(403, "removed");
  return g;
}
async function wipe(env, prefix) {
  if (!env.GAMES) return;
  for (;;) {
    const l = await env.GAMES.list({ prefix, limit: 1000 });
    if (l.objects.length) await env.GAMES.delete(l.objects.map((o) => o.key));
    if (!l.truncated) return;
  }
}
async function wipeBuild(env, gameId, build) {
  await wipe(env, `g/${gameId}/${build}/`);
  await env.DB.prepare("DELETE FROM uploads WHERE build=?").bind(build).run(); // only once the files are really gone
}
async function wipeGame(env, id) {
  await wipe(env, `g/${id}/`); await wipe(env, `img/${id}/`);
  await env.DB.prepare("DELETE FROM uploads WHERE game_id=?").bind(id).run();
}
export async function removeAll(env, userId) {
  const r = await env.DB.prepare("SELECT id FROM games WHERE user_id=?").bind(userId).all();
  for (const g of r.results) await wipeGame(env, g.id);
}

// Every copy of a game gets an address of its own, so "/file" paths work and games can't read each other's saves.
const playOrigin = (env, g) => env.PLAY_ORIGIN.replace("*", `${g.build}-${g.id}`);
const view = (env, g) => ({
  id: g.id, title: g.title, tagline: g.tagline, about: g.about, controls: g.controls, tags: g.tags.split(","), phone: !!g.phone, visibility: g.visibility,
  cover: g.cover && `/img/${g.id}/${g.cover}`, shots: JSON.parse(g.shots).filter(Boolean).map((s) => `/img/${g.id}/${s}`),
  play: g.build && !g.removed && env.PLAY_ORIGIN ? playOrigin(env, g) + "/" : null, size: g.bytes, dev: g.dev, updated: g.updated_at, removed: !!g.removed,
});
async function visible(req, env, g) {
  if (!g) return null;
  if (g.build && !g.removed && g.visibility !== "private") return { ours: false };
  const u = await currentUser(req, env.DB);
  return u && (u.id === g.user_id || (await isAdmin(env.DB, u))) ? { ours: true } : null;
}

/* ---------- the developer's side ---------- */
async function create(req, url, env) {
  const db = env.DB, d = await body(req, url), u = await mustUser(req, db);
  if (!env.GAMES || !env.PLAY_ORIGIN) throw new Fail(503, "uploads_off");
  if (!(await verified(db, u))) throw new Fail(403, "need_link");
  if (d.agree !== true) throw new Fail(400, "not_agreed");
  const v = details(d);
  if ((await db.prepare("SELECT COUNT(*) AS n FROM games WHERE user_id=?").bind(u.id).first()).n >= LIMITS.games) throw new Fail(409, "too_many_games");
  // A number is never handed out twice, even after a game is deleted.
  const id = Number((await db.prepare("INSERT INTO settings(key,value) VALUES('last_game','1001') ON CONFLICT(key) DO UPDATE SET value=CAST(value AS INTEGER)+1 RETURNING value").first()).value);
  await db.prepare("INSERT INTO games(id,user_id,title,tagline,about,controls,tags,phone,visibility,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(id, u.id, ...v, now(), now()).run();
  return json({ id });
}
async function edit(req, url, env, id) {
  const d = await body(req, url); await mine(req, env, id);
  await env.DB.prepare("UPDATE games SET title=?,tagline=?,about=?,controls=?,tags=?,phone=?,visibility=?,updated_at=? WHERE id=?").bind(...details(d), now(), id).run();
  return json({ ok: true });
}
async function start(req, url, env, id) {
  const db = env.DB, d = await body(req, url), g = await mine(req, env, id);
  if (!env.GAMES) throw new Fail(503, "uploads_off");
  if (!(d.files >= 1 && d.files <= LIMITS.files)) throw new Fail(400, "too_many_files");
  if (!(d.bytes >= 1 && d.bytes <= LIMITS.build)) throw new Fail(400, "too_big");
  if (await tooMany(db, "build:" + g.user_id, 30, DAY)) throw new Fail(429, "slow_down");
  await hit(db, "build:" + g.user_id);
  // Clear away unfinished copies: this game's, and one forgotten elsewhere.
  const old = await db.prepare("SELECT build, game_id FROM uploads WHERE live=0 AND (game_id=? OR created_at<?) LIMIT 4").bind(id, now() - DAY).all();
  for (const o of old.results) await wipeBuild(env, o.game_id, o.build);
  if ((await db.prepare("SELECT COALESCE(SUM(bytes),0) AS n FROM uploads").first()).n + d.bytes > LIMITS.all) throw new Fail(507, "site_full");
  const build = (d.threads === true ? "t" : "s") + hex(10);
  await db.prepare("INSERT INTO uploads(build,game_id,created_at) VALUES(?,?,?)").bind(build, id, now()).run();
  return json({ build });
}
// One file, or one piece of a big file (u = upload id, n = piece number).
async function file(req, url, env, id) {
  checkOrigin(req, url); await mine(req, env, id);
  const q = url.searchParams, build = q.get("b") || "", path = q.get("p"), big = q.get("u"), n = Number(q.get("n")), size = Number(req.headers.get("Content-Length") ?? NaN);
  if (!goodPath(path)) throw new Fail(400, "bad_file");
  if (!Number.isInteger(size) || size < (big ? 1 : 0) || size > LIMITS.piece || (big && !(Number.isInteger(n) && n >= 1 && n <= 20))) throw new Fail(413, "too_big");
  const r = await env.DB.prepare(`UPDATE uploads SET files=files+1, bytes=bytes+?1 WHERE build=?2 AND game_id=?3 AND live=0 AND files<?4 AND bytes+?1<=?5
    AND (SELECT SUM(bytes) FROM uploads)+?1<=?6`).bind(size, build, id, LIMITS.files + 50, LIMITS.build + 20 * MB, LIMITS.all).run();
  if (!r.meta.changes) throw new Fail(409, "upload_closed");
  const key = `g/${id}/${build}/${path}`;
  if (!big) { await env.GAMES.put(key, size ? req.body : new Uint8Array(0)); return json({ ok: true }); }
  try { return json({ etag: (await env.GAMES.resumeMultipartUpload(key, big).uploadPart(n, req.body)).etag }); } catch { throw new Fail(409, "upload_closed"); }
}
// Big files travel in pieces: open, send the pieces to /file, then join them.
async function big(req, url, env, id) {
  const d = await body(req, url); await mine(req, env, id);
  if (!goodPath(d.path)) throw new Fail(400, "bad_file");
  if (!(await env.DB.prepare("SELECT 1 FROM uploads WHERE build=? AND game_id=? AND live=0").bind(str(d.build), id).first())) throw new Fail(409, "upload_closed");
  const key = `g/${id}/${d.build}/${d.path}`;
  if (!d.upload) return json({ upload: (await env.GAMES.createMultipartUpload(key)).uploadId });
  if (!Array.isArray(d.parts) || d.parts.length > 20) throw new Fail(400, "bad_file");
  try { await env.GAMES.resumeMultipartUpload(key, str(d.upload)).complete(d.parts.map((e, i) => ({ partNumber: i + 1, etag: str(e) }))); } catch { throw new Fail(409, "upload_closed"); }
  return json({ ok: true });
}
async function publish(req, url, env, id, ctx) {
  const db = env.DB, d = await body(req, url), g = await mine(req, env, id), build = str(d.build);
  const up = await db.prepare("SELECT * FROM uploads WHERE build=? AND game_id=? AND live=0").bind(build, id).first();
  if (!up) throw new Fail(409, "upload_closed");
  if (!(await env.GAMES.head(`g/${id}/${build}/index.html`))) throw new Fail(400, "no_index");
  await db.batch([db.prepare("UPDATE uploads SET live=1 WHERE build=?").bind(build), db.prepare("UPDATE games SET build=?, bytes=?, updated_at=? WHERE id=?").bind(build, up.bytes, now(), id)]);
  if (g.build) { await db.prepare("UPDATE uploads SET live=0, created_at=0 WHERE build=?").bind(g.build).run(); ctx.waitUntil(wipeBuild(env, id, g.build)); }
  return json({ ok: true });
}
async function picture(req, url, env, id) {
  checkOrigin(req, url); const g = await mine(req, env, id), slot = url.searchParams.get("slot");
  if (!env.GAMES) throw new Fail(503, "uploads_off");
  if (!/^(cover|[0-3])$/.test(slot || "")) throw new Fail(400, "bad_image");
  if (Number(req.headers.get("Content-Length")) > LIMITS.image) throw new Fail(413, "bad_image");
  if (await tooMany(env.DB, "image:" + g.user_id, 80, DAY)) throw new Fail(429, "slow_down");
  await hit(env.DB, "image:" + g.user_id);
  const b = new Uint8Array(await req.arrayBuffer()), is = (at, ...x) => x.every((v, i) => b[at + i] === v);
  const type = is(0, 0xff, 0xd8, 0xff) ? "jpg" : is(0, 0x89, 0x50, 0x4e, 0x47) ? "png" : is(0, 82, 73, 70, 70) && is(8, 87, 69, 66, 80) ? "webp" : null;
  if (!type || b.length > LIMITS.image) throw new Fail(400, "bad_image");
  const name = random(9) + "." + type, shots = url.searchParams.get("reset") === "1" ? [] : JSON.parse(g.shots), old = slot === "cover" ? [g.cover] : url.searchParams.get("reset") === "1" ? JSON.parse(g.shots) : [shots[slot]];
  await env.GAMES.put(`img/${id}/${name}`, b);
  if (slot === "cover") await env.DB.prepare("UPDATE games SET cover=? WHERE id=?").bind(name, id).run();
  else { shots[slot] = name; await env.DB.prepare("UPDATE games SET shots=? WHERE id=?").bind(JSON.stringify(Array.from(shots, (s) => s || null)), id).run(); }
  const gone = old.filter(Boolean).map((n) => `img/${id}/${n}`);
  if (gone.length) await env.GAMES.delete(gone);
  return json({ ok: true });
}
async function remove(req, url, env, id) {
  const d = await body(req, url), u = await mustUser(req, env.DB), g = await load(env.DB, id);
  if (!g || g.user_id !== u.id) throw new Fail(404, "no_game");
  if (d.confirm !== true) throw new Fail(400, "not_confirmed");
  await wipeGame(env, id);
  await env.DB.prepare("DELETE FROM games WHERE id=?").bind(id).run();
  return json({ ok: true });
}
async function myGames(req, env) {
  const db = env.DB, u = await mustUser(req, db);
  const r = await db.prepare("SELECT g.*, (SELECT COUNT(*) FROM plays p WHERE p.game_id=g.id AND p.who<>g.user_id) AS n FROM games g WHERE user_id=? ORDER BY id DESC").bind(u.id).all();
  return json({ verified: await verified(db, u), max: LIMITS.games, games: r.results.map((g) => ({ ...view(env, { ...g, dev: u.name }), plays: g.n })) });
}

/* ---------- the player's side ---------- */
async function one(req, env, id) {
  const g = await load(env.DB, id), ok = await visible(req, env, g);
  if (!ok) throw new Fail(404, "no_game");
  const u = await currentUser(req, env.DB);
  return json({ ...view(env, g), mine: u?.id === g.user_id, boss: !!u && (await isAdmin(env.DB, u)) });
}
async function played(req, url, env, id) {
  await body(req, url); const g = await load(env.DB, id);
  if (!(await visible(req, env, g)) || !g.build) throw new Fail(404, "no_game");
  const u = await currentUser(req, env.DB), day = new Date().toISOString().slice(0, 10);
  // Visitors who aren't signed in are counted by a scrambled value that changes every day.
  const who = u ? u.id : "v:" + (await sha256(["play", ipOf(req), day, g.build].join("|")));
  await env.DB.prepare("INSERT OR IGNORE INTO plays(game_id,day,who) VALUES(?,?,?)").bind(id, day, who).run();
  return json({ ok: true });
}
async function report(req, url, env, id) {
  const db = env.DB, d = await body(req, url), g = await load(db, id), k = "report:" + ipOf(req);
  if (!(await visible(req, env, g))) throw new Fail(404, "no_game");
  if (!REASONS.includes(d.reason)) throw new Fail(400, "bad_message");
  const note = text(d.note, 1000, "bad_message");
  if (await tooMany(db, k, 10, DAY)) throw new Fail(429, "slow_down");
  await hit(db, k);
  await db.prepare("INSERT INTO reports(game_id,reason,note,created_at) VALUES(?,?,?,?)").bind(id, d.reason, note, now()).run();
  return json({ ok: true });
}

// The site's own lemur games, in the order they're listed in settings: [{"id":1001,"en":"..."}]
async function lemurs(env) {
  const s = await env.DB.prepare("SELECT value FROM settings WHERE key='lemur_games'").first(), list = s ? JSON.parse(s.value) : [], out = [];
  if (list.length) {
    const r = await env.DB.prepare(`SELECT g.*, u.name AS dev FROM games g JOIN users u ON u.id=g.user_id WHERE g.id IN (${list.map(() => "?").join()}) AND g.removed=0 AND g.build IS NOT NULL AND g.visibility='public'`).bind(...list.map((x) => x.id)).all();
    for (const x of list) { const g = r.results.find((y) => y.id === x.id); if (g) { const v = view(env, g); out.push({ id: v.id, title: v.title, tagline: v.tagline, en: x.en || "", cover: v.cover, tags: v.tags, phone: v.phone }); } }
  }
  return json({ games: out });
}

/* ---------- the site owner's side ---------- */
async function boss(req, env) { const u = await mustUser(req, env.DB); if (!(await isAdmin(env.DB, u))) throw new Fail(403, "not_admin"); }
async function reports(req, env) {
  await boss(req, env);
  const r = await env.DB.prepare("SELECT r.id, r.game_id, r.reason, r.note, r.created_at, g.title, g.removed FROM reports r JOIN games g ON g.id=r.game_id ORDER BY r.id DESC LIMIT 100").all();
  return json({ reports: r.results });
}
async function takedown(req, url, env, id) {
  const d = await body(req, url); await boss(req, env);
  const g = await load(env.DB, id); if (!g) throw new Fail(404, "no_game");
  // Taking a game down deletes its files, so an old address stops working too. The developer has to upload again.
  if (d.on === true) { await env.DB.prepare("UPDATE games SET removed=1, build=NULL, bytes=0 WHERE id=?").bind(id).run(); await wipe(env, `g/${id}/`); await env.DB.prepare("DELETE FROM uploads WHERE game_id=?").bind(id).run(); }
  else await env.DB.prepare("UPDATE games SET removed=0 WHERE id=?").bind(id).run();
  return json({ ok: true });
}

export async function games(req, url, env, ctx) {
  const m = req.method, p = url.pathname;
  if (p === "/api/games" && m === "POST") return create(req, url, env);
  if (p === "/api/my-games" && m === "GET") return myGames(req, env);
  if (p === "/api/lemurs" && m === "GET") return lemurs(env);
  if (p === "/api/reports" && m === "GET") return reports(req, env);
  const x = /^\/api\/games\/(\d{1,9})(?:\/([a-z]+))?$/.exec(p); if (!x) return null;
  const id = Number(x[1]), act = x[2] || "";
  if (m === "GET" && !act) return one(req, env, id);
  if (m === "PUT" && act === "file") return file(req, url, env, id);
  if (m === "PUT" && act === "image") return picture(req, url, env, id);
  if (m !== "POST") return null;
  const go = { "": edit, start, big, publish, delete: remove, play: played, report, takedown }[act];
  return go ? go(req, url, env, id, ctx) : null;
}

/* ---------- pages and pictures ---------- */
export async function image(req, url, env) {
  const m = /^\/img\/(\d{1,9}\/[\w-]{12}\.(jpg|png|webp))$/.exec(url.pathname);
  const o = m && env.GAMES && (await env.GAMES.get("img/" + m[1]));
  if (!o) return new Response("Not found", { status: 404 });
  return new Response(o.body, { headers: { "Content-Type": m[2] === "jpg" ? "image/jpeg" : "image/" + m[2], "Cache-Control": "public, max-age=604800, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'", "Cross-Origin-Resource-Policy": "cross-origin" } });
}
export async function gamePage(req, url, env) {
  const m = /^\/g\/(\d{1,9})\/?$/.exec(url.pathname), g = m && (await load(env.DB, Number(m[1]))), ok = await visible(req, env, g);
  if (!ok) { const r = await env.ASSETS.fetch(new Request(url.origin + "/404")); return new Response(r.body, { status: 404, headers: r.headers }); }
  const page = await env.ASSETS.fetch(new Request(url.origin + "/game")), h = new Headers(page.headers), play = g.build && env.PLAY_ORIGIN ? playOrigin(env, g) : "'none'";
  h.set("Content-Security-Policy", `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' data:; frame-src ${play}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`);
  h.set("Cache-Control", "no-cache"); h.delete("ETag");
  // Games built with threads (some Unreal, Unity and Godot exports) need an isolated page.
  if (g.build?.startsWith("t")) { h.set("Cross-Origin-Opener-Policy", "same-origin"); h.set("Cross-Origin-Embedder-Policy", "require-corp"); }
  if (ok.ours || g.visibility !== "public") h.set("X-Robots-Tag", "noindex");
  const meta = { "og:title": g.title, "og:description": g.tagline, description: g.tagline, "og:url": `${url.origin}/g/${g.id}`, "og:image": g.cover ? `${url.origin}/img/${g.id}/${g.cover}` : `${url.origin}/apple-touch-icon.png` };
  return new HTMLRewriter()
    .on("title", { element: (e) => { e.setInnerContent(`${g.title} | DemoSwap`); } })
    .on("meta", { element: (e) => { const k = e.getAttribute("property") || e.getAttribute("name"); if (k in meta) e.setAttribute("content", meta[k]); } })
    .transform(new Response(page.body, { status: 200, headers: h }));
}
