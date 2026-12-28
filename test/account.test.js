import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { getPlatformProxy } from "wrangler";
import worker from "../src/worker.js";
import { readFile } from "node:fs/promises";
import { assetKey } from "../src/crypto.js";
import play from "../play/worker.js";

const O = "https://trydemoswap.com";
let proxy, env, mails, steamSays, google, realFetch = globalThis.fetch;
before(async () => { proxy = await getPlatformProxy({ persist: false }); });
after(async () => { globalThis.fetch = realFetch; await proxy.dispose(); });
// Node can't pass a stream with a known length to the storage stand-in, so hand it the bytes.
const store = { put: async (k, v) => proxy.env.GAMES.put(k, v instanceof ReadableStream ? await new Response(v).arrayBuffer() : v), get: (...a) => proxy.env.GAMES.get(...a), head: (k) => proxy.env.GAMES.head(k), createMultipartUpload: (k) => proxy.env.GAMES.createMultipartUpload(k), resumeMultipartUpload: (k, u) => { const m = proxy.env.GAMES.resumeMultipartUpload(k, u); return { uploadPart: async (n, v) => (await m).uploadPart(n, await new Response(v).arrayBuffer()), complete: async (p) => (await m).complete(p) }; }, list: (o) => proxy.env.GAMES.list(o), delete: (k) => proxy.env.GAMES.delete(k) };
beforeEach(async () => {
  mails = []; steamSays = "ns:x\nis_valid:true\n"; google = null;
  env = { DB: proxy.env.DB, RESEND_API_KEY: "test", GAMES: store, PLAY_ORIGIN: "https://*.trydemoswap.com" };
  await worker.fetch(new Request(O + "/api/me"), env, ctx);
  await env.DB.batch(["messages", "throttle", "codes", "users", "settings", "uploads", "drafts"].map((t) => env.DB.prepare("DELETE FROM " + t)));
  globalThis.fetch = async (u, o) => {
    u = String(u);
    if (u.includes("api.resend.com")) { mails.push(JSON.parse(o.body)); return new Response("{}"); }
    if (u.includes("steamcommunity.com")) return new Response(steamSays);
    if (u.includes("oauth2.googleapis.com")) return Response.json({ id_token: "x." + Buffer.from(JSON.stringify(google)).toString("base64url") + ".y" });
    throw new Error("unexpected call " + u);
  };
});
const waits = [], ctx = { waitUntil: (p) => waits.push(p) };
const key = (c) => c.repeat(43);
class Browser {
  jar = {}; constructor(ip = "1.1.1.1") { this.ip = ip; }
  async go(path, data, headers = {}) {
    const h = { "CF-Connecting-IP": this.ip, Cookie: Object.entries(this.jar).map(([k, v]) => k + "=" + v).join("; "), ...(data !== undefined && { Origin: O, "Content-Type": "application/json" }), ...headers };
    const r = await worker.fetch(new Request(O + path, { method: data === undefined ? "GET" : "POST", headers: h, body: data === undefined ? undefined : JSON.stringify(data) }), env, ctx);
    for (const c of r.headers.getSetCookie()) {
      assert.match(c, /^__Host-\w+=[^;]*; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/);
      const [k, v] = c.split(";")[0].split(/=(.*)/); if (/Max-Age=0;/.test(c)) delete this.jar[k]; else this.jar[k] = v;
    }
    return { status: r.status, to: r.headers.get("Location"), body: r.status === 302 ? null : await r.json() };
  }
  me = async () => (await this.go("/api/me")).body.user;
  async join(email, k = key("a"), name = "Tong") {
    assert.deepEqual((await this.go("/api/signup", { agree: true, name, email, key: k })).body, { step: "code" });
    return this.go("/api/signup/verify", { email, code: lastCode() });
  }
  async steam(id = "76561198000000001", { link = "?agree=1", edit = (p) => p } = {}) {
    const s = await this.go("/auth/steam" + link), q = new URL(s.to).searchParams, back = new URL(q.get("openid.return_to"));
    const p = { "openid.mode": "id_res", "openid.op_endpoint": "https://steamcommunity.com/openid/login", "openid.claimed_id": "https://steamcommunity.com/openid/id/" + id, "openid.identity": "https://steamcommunity.com/openid/id/" + id, "openid.return_to": back.href, "openid.response_nonce": "n", "openid.signed": "signed,op_endpoint,claimed_id,identity,return_to,response_nonce,assoc_handle" };
    for (const [k, v] of Object.entries(edit(p))) back.searchParams.set(k, v);
    return this.go(back.pathname + back.search);
  }
}
const own = (name) => env.DB.prepare("INSERT INTO owners(user_id) SELECT id FROM users WHERE name=?").bind(name).run();
const lastCode = () => /\b\d{6}\b/.exec(mails.at(-1).text)[0];

test("create account needs the emailed code, then signs in", async () => {
  const b = new Browser();
  await b.go("/api/signup", { agree: true, name: "Tong", email: "A@Ex.com", key: key("a"), lang: "zh" });
  assert.equal(await b.me(), null);
  assert.equal(mails[0].to[0], "a@ex.com"); assert.match(mails[0].subject, /验证码/);
  assert.equal((await b.go("/api/signup/verify", { email: "a@ex.com", code: lastCode() === "000000" ? "000001" : "000000" })).body.error, "wrong_code");
  assert.equal((await b.go("/api/signup/verify", { email: "a@ex.com", code: lastCode() })).status, 200);
  const me = await b.me(); assert.equal(me.name, "Tong"); assert.equal(me.points, 0); assert.equal(me.logins.email, "a@ex.com");
  assert.equal((await b.go("/api/signup/verify", { email: "a@ex.com", code: lastCode() })).body.error, "code_expired");
  assert.equal((await new Browser().go("/api/signup", { agree: true, name: "X", email: "a@ex.com", key: key("b") })).body.error, "email_taken");
});
test("five wrong codes burn the code, even sent at once", async () => {
  const b = new Browser(); await b.go("/api/signup", { agree: true, name: "T", email: "a@ex.com", key: key("a") });
  const good = lastCode(), wrong = good === "111111" ? "222222" : "111111";
  await Promise.all(Array.from({ length: 12 }, () => b.go("/api/signup/verify", { email: "a@ex.com", code: wrong })));
  assert.equal((await b.go("/api/signup/verify", { email: "a@ex.com", code: good })).body.error, "code_expired");
});
test("sign in, wrong password, lockout, sign out", async () => {
  await new Browser().join("a@ex.com"); const b = new Browser("2.2.2.2");
  const w = await b.go("/api/login", { email: "a@ex.com", key: key("z") }), u = await b.go("/api/login", { email: "no@ex.com", key: key("z") });
  assert.deepEqual([w.status, w.body], [u.status, u.body]);
  assert.equal((await b.go("/api/login", { email: "A@EX.com ", key: key("a") })).status, 200); assert.ok(await b.me());
  const old = { ...b.jar }; await b.go("/api/logout", {}); assert.equal(await b.me(), null);
  b.jar = old; assert.equal(await b.me(), null, "old cookie must be dead");
  for (let i = 0; i < 8; i++) await b.go("/api/login", { email: "a@ex.com", key: key("z") });
  assert.equal((await b.go("/api/login", { email: "a@ex.com", key: key("a") })).status, 429);
  assert.equal((await new Browser("3.3.3.3").go("/api/login", { email: "a@ex.com", key: key("a") })).status, 200, "someone else's guesses must not lock the owner out");
});
test("reset changes the password and signs out other devices", async () => {
  const a = new Browser(); await a.join("a@ex.com"); const b = new Browser("2.2.2.2"), n = mails.length;
  assert.deepEqual((await b.go("/api/reset", { email: "no@ex.com" })).body, { step: "code" }); assert.equal(mails.length, n);
  assert.deepEqual((await b.go("/api/reset", { email: "a@ex.com" })).body, { step: "code" });
  assert.equal((await b.go("/api/signup/verify", { email: "a@ex.com", code: lastCode() })).status, 400, "a reset code is no sign-up code");
  assert.equal((await b.go("/api/reset/verify", { email: "a@ex.com", code: lastCode(), key: key("n") })).status, 200);
  assert.ok(await b.me()); assert.equal(await a.me(), null);
  assert.equal((await a.go("/api/login", { email: "a@ex.com", key: key("a") })).status, 401);
  assert.equal((await a.go("/api/login", { email: "a@ex.com", key: key("n") })).status, 200);
});
test("Steam: sign in, come back, and refuse anything forged", async () => {
  const b = new Browser(); assert.equal((await b.steam()).to, "/account?ok=new"); assert.equal((await b.me()).logins.steam, "76561198000000001");
  const c = new Browser(); await c.steam(); assert.equal((await env.DB.prepare("SELECT COUNT(*) n FROM users").first()).n, 1);
  const bad = async (opt, says) => { const x = new Browser(); if (says) steamSays = says; const r = await x.steam("76561198000000002", opt); assert.match(r.to, /^\/login\?error=/); assert.equal(await x.me(), null); steamSays = "is_valid:true\n"; };
  await bad({}, "is_valid:false\n");
  await bad({ edit: (p) => ({ ...p, "openid.op_endpoint": "https://evil.example/openid" }) });
  await bad({ edit: (p) => ({ ...p, "openid.claimed_id": "https://evil.example/openid/id/76561198000000002" }) });
  await bad({ edit: (p) => ({ ...p, "openid.return_to": "https://evil.example/" }) });
  await bad({ edit: (p) => ({ ...p, "openid.signed": "mode" }) });
  const s = await b.go("/auth/steam"), v = new Browser(); // victim opens the attacker's link without the matching cookie
  assert.equal((await v.go(new URL(new URL(s.to).searchParams.get("openid.return_to")).pathname + new URL(new URL(s.to).searchParams.get("openid.return_to")).search)).to, "/login?error=expired");
});
test("linking Steam to an email account, and not stealing a linked one", async () => {
  const b = new Browser(); await b.join("a@ex.com"); assert.equal((await b.steam("76561198000000009", { link: "?link=1" })).to, "/account?ok=linked");
  const me = await b.me(); assert.equal(me.logins.email, "a@ex.com"); assert.equal(me.logins.steam, "76561198000000009");
  const c = new Browser("2.2.2.2"); await c.join("c@ex.com"); assert.equal((await c.steam("76561198000000009", { link: "?link=1" })).to, "/account?error=already_linked");
  assert.equal((await c.me()).logins.steam, null);
});
test("Google: works when set up, checks the token, never merges by email", async () => {
  assert.equal((await new Browser().go("/auth/google")).to, "/login?error=google_off");
  Object.assign(env, { GOOGLE_CLIENT_ID: "cid", GOOGLE_CLIENT_SECRET: "s" });
  const run = async (b, over = {}) => { const q = new URL((await b.go("/auth/google?agree=1")).to).searchParams; google = { iss: "https://accounts.google.com", aud: "cid", exp: 9e9, nonce: q.get("nonce"), sub: "g1", name: "Tong Liu", given_name: "Tong", email: "a@ex.com", email_verified: true, ...over }; return b.go("/auth/google/callback?code=c&state=" + q.get("state")); };
  await new Browser().join("a@ex.com");
  const b = new Browser(); assert.equal((await run(b)).to, "/account?ok=new"); const me = await b.me(); assert.equal(me.logins.google, true); assert.equal(me.logins.email, null);
  for (const o of [{ aud: "other" }, { nonce: "x" }, { exp: 1 }, { iss: "https://evil.example" }]) assert.equal((await run(new Browser(), o)).to, "/login?error=google_failed");
});
test("other sites can't post, and odd input is refused", async () => {
  const b = new Browser(); await b.join("a@ex.com");
  assert.equal((await b.go("/api/delete-account", { confirm: true }, { Origin: "https://evil.example" })).status, 403);
  assert.equal((await b.go("/api/logout", {}, { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await b.go("/api/profile", { name: " " })).body.error, "bad_name"); assert.equal((await b.go("/api/profile", { name: "字".repeat(25) })).body.error, "bad_name");
  await b.go("/api/profile", { name: "新名字", email: "evil@ex.com", points: 999 }); const me = await b.me();
  assert.deepEqual([me.name, me.email, me.points], ["新名字", "a@ex.com", 0]);
  assert.equal((await b.go("/api/signup", { agree: true, name: "x", email: "a@b", key: key("a") })).body.error, "bad_email");
  assert.equal((await b.go("/api/nope")).status, 404); assert.equal((await b.go("/api/me")).body.user.hash, undefined);
});
test("feedback is stored, emailed, limited, and only the owner can read it", async () => {
  env.OWNER_EMAIL = "me@ex.com"; const b = new Browser();
  assert.equal((await b.go("/api/feedback", { topic: "bug", message: "<b>按钮坏了</b>", email: "p@ex.com" })).status, 200); await Promise.all(waits);
  assert.equal(mails.at(-1).to[0], "me@ex.com"); assert.ok(!mails.at(-1).html.includes("<b>按钮")); assert.equal(mails.at(-1).reply_to, "p@ex.com");
  await b.go("/api/feedback", { message: "spam spam", website: "x" });
  for (let i = 0; i < 4; i++) await b.go("/api/feedback", { message: "hello there" });
  assert.equal((await b.go("/api/feedback", { message: "hello there" })).status, 429);
  assert.equal((await b.go("/api/inbox")).status, 401); const o = new Browser(); await o.steam(); await own("Steam player"); const r = await o.go("/api/inbox"); assert.equal(r.body.messages.length, 5);
  const c = new Browser("4.4.4.4"); await c.join("c@ex.com"); assert.equal((await c.go("/api/inbox")).status, 403);
});
test("no account without the personal-data tick, and the tick is kept", async () => {
  const b = new Browser(), count = async (t) => (await env.DB.prepare(`SELECT COUNT(*) n FROM ${t}`).first()).n;
  for (const agree of [undefined, false, "yes"]) assert.equal((await b.go("/api/signup", { name: "T", email: "a@ex.com", key: key("a"), ...{ agree } })).body.error, "need_agree");
  assert.equal((await b.steam(undefined, { link: "" })).to, "/signup?error=need_agree"); assert.equal(await b.me(), null); assert.equal(await count("users"), 0);
  await b.steam(); assert.equal(await count("consents"), 1);
  const back = new Browser(); assert.equal((await back.steam(undefined, { link: "" })).to, "/account", "someone who already has an account just signs in");
  await new Browser().join("a@ex.com"); const page = await readFile(new URL("../public/privacy.html", import.meta.url), "utf8");
  const rows = (await env.DB.prepare("SELECT version, agreed_at FROM consents").all()).results; assert.equal(rows.length, 2); assert.ok(rows.every((r) => r.agreed_at > 1e9));
  assert.ok(page.includes(new Date(rows[0].version + "T00:00:00Z").toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })), "privacy page date and stored version must match");
  await b.go("/api/delete-account", { confirm: true }); assert.equal(await count("consents"), 1);
});
test("deleting an account removes everything tied to it", async () => {
  const b = new Browser(); await b.join("a@ex.com"); await b.steam("76561198000000001", { link: "?link=1" });
  assert.equal((await b.go("/api/delete-account", {})).status, 400); assert.equal((await b.go("/api/delete-account", { confirm: true })).status, 200);
  for (const t of ["users", "passwords", "identities", "sessions"]) assert.equal((await env.DB.prepare(`SELECT COUNT(*) n FROM ${t}`).first()).n, 0, t);
});
test("without an email service, sign-up still works and reset says so", async () => {
  delete env.RESEND_API_KEY; const b = new Browser(); assert.deepEqual((await b.go("/api/signup", { agree: true, name: "T", email: "a@ex.com", key: key("a") })).body, { ok: true }); assert.ok(await b.me());
  assert.equal((await b.go("/api/reset", { email: "a@ex.com" })).body.error, "mail_off");
});

test("stats: owner only, totals only, owner left out, link can be replaced and turned off", async () => {
  const o = new Browser("9.9.9.1"); await o.join("boss@ex.com", key("a"), "Boss"); await own("Boss"); await o.me();
  const a = new Browser("9.9.9.2"), b = new Browser("9.9.9.3"); await a.join("a@ex.com", key("a"), "Ann"); await b.steam(); await a.me(); await b.me();
  await a.steam("76561198000000002", { link: "?link=1" });
  const ann = (await env.DB.prepare("SELECT id FROM users WHERE name='Ann'").first()).id, t = Math.floor(Date.now() / 1000);
  await env.DB.batch([env.DB.prepare("INSERT INTO seen VALUES(?,'2020-01-01')").bind(ann), env.DB.prepare("INSERT INTO users(id,name,created_at) VALUES('old','Old',?)").bind(t - 60 * 86400), env.DB.prepare("INSERT INTO users(id,name,created_at) VALUES('mid','Mid',?)").bind(t - 12 * 86400)]);
  await a.go("/api/feedback", { topic: "developer", message: "list my game" }); await o.go("/api/feedback", { message: "note to self" }); await Promise.all(waits);
  const anon = new Browser("9.9.9.4");
  assert.equal((await anon.go("/api/stats")).status, 401); assert.equal((await a.go("/api/stats")).status, 403);
  assert.equal((await anon.go("/api/stats", undefined, { "X-Stats-Key": "" })).status, 404);
  const s = (await o.go("/api/stats")).body;
  assert.deepEqual([s.users, s.week, s.active, s.back, s.messages, s.developers], [4, 2, 2, 1, 1, 1]);
  assert.deepEqual(s.logins, { email: 1, steam: 2, google: 0 }); assert.equal(s.days.length, 30); assert.equal(s.joined.reduce((x, y) => x + y), 3); assert.equal(s.joined[29], 2);
  assert.equal(s.owner, true); assert.equal(s.share, null);
  assert.equal((await a.go("/api/stats/share", { on: true })).status, 403); assert.equal((await anon.go("/api/stats/share", { on: true })).status, 401);
  assert.equal((await o.go("/api/stats/share", { on: true }, { Origin: "https://evil.example" })).status, 403);
  const k1 = (await o.go("/api/stats/share", { on: true })).body.share, seen = await anon.go("/api/stats", undefined, { "X-Stats-Key": k1 });
  assert.equal(seen.status, 200); assert.equal(seen.body.users, 4); assert.ok(!("share" in seen.body) && !("owner" in seen.body));
  assert.doesNotMatch(JSON.stringify(seen.body), /Ann|Boss|Mid|@|7656/);
  const k2 = (await o.go("/api/stats/share", { on: true })).body.share;
  assert.equal((await anon.go("/api/stats", undefined, { "X-Stats-Key": k1 })).body.error, "link_off"); assert.equal((await anon.go("/api/stats", undefined, { "X-Stats-Key": k2 })).status, 200);
  await o.go("/api/stats/share", { on: false }); assert.equal((await anon.go("/api/stats", undefined, { "X-Stats-Key": k2 })).status, 404);
});

test("free assets: only developers and the owner get a key", async () => {
  const b = new Browser(), ask = (id = "life-jacket") => b.go("/api/assets/key", { id });
  await env.DB.prepare("INSERT INTO settings(key,value) VALUES('asset_key','secret')").run();
  assert.equal((await ask()).body.error, "signed_out");
  await b.join("dev@ex.com", key("a"), "Dev");
  assert.equal((await b.me()).developer, false); assert.equal((await ask()).body.error, "not_developer");
  await env.DB.prepare("INSERT INTO developers(user_id,created_at) SELECT id, 1 FROM users WHERE name='Dev'").run();
  assert.equal((await b.me()).developer, true);
  assert.equal((await ask()).body.key, await assetKey("secret", "life-jacket"));
  assert.notEqual((await ask("dive-tank")).body.key, (await ask()).body.key);
  assert.equal((await ask("../x")).status, 404);
  await env.DB.prepare("DELETE FROM developers").run(); await own("Dev");
  assert.equal((await ask()).status, 200);
});

test("every asset in the catalog has its files", async () => {
  const dir = new URL("../public/files/", import.meta.url), c = JSON.parse(await readFile(new URL("catalog.json", dir)));
  for (const x of c.items) { assert.ok(c.cats.some((k) => k.id === x.cat)); for (const e of [".bin", ".webp", ...(x.spin ? [".turn.webp"] : []), ...(x.film ? ["../clips/" + x.id + ".mp4", "../clips/" + x.id + ".small.mp4"] : [])]) await readFile(new URL(e.startsWith("..") ? e : x.id + e, dir)); }
});

test("clips can be sent in pieces, as Safari asks", async () => {
  const E = { ASSETS: { fetch: async (q) => new URL(q.url).pathname === "/clips/a.mp4" ? new Response("0123456789", { headers: { "Content-Type": "video/mp4" } }) : new Response("no", { status: 404 }) } };
  const get = (range, path = "/clips/a.mp4", method = "GET") => worker.fetch(new Request(O + path, { method, headers: range ? { Range: range } : {} }), E, { waitUntil() {} });
  let r = await get(); assert.equal(r.status, 200); assert.equal(r.headers.get("Accept-Ranges"), "bytes"); assert.equal(await r.text(), "0123456789");
  r = await get("bytes=0-1"); assert.equal(r.status, 206); assert.equal(r.headers.get("Content-Range"), "bytes 0-1/10"); assert.equal(r.headers.get("Content-Type"), "video/mp4"); assert.equal(await r.text(), "01");
  assert.equal(await (await get("bytes=7-")).text(), "789"); assert.equal(await (await get("bytes=-2")).text(), "89"); assert.equal(await (await get("bytes=8-99")).text(), "89");
  r = await get("bytes=10-"); assert.equal(r.status, 416); assert.equal(r.headers.get("Content-Range"), "bytes */10");
  assert.equal((await get("", "/clips/b.mp4")).status, 404); assert.equal(await (await get("bytes=0-1", "/clips/a.mp4", "HEAD")).text(), "");
});

const card = { title: "Paper Fox", tagline: "Fold your way home", about: "A short puzzle.", controls: "Arrow keys", tags: ["puzzle", "single"], phone: false, visibility: "public", agree: true };
async function put(b, path, data, headers = {}) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const r = await worker.fetch(new Request(O + path, { method: "PUT", duplex: "half", headers: { "CF-Connecting-IP": b.ip, Cookie: Object.entries(b.jar).map(([k, v]) => k + "=" + v).join("; "), Origin: O, "Content-Length": String(bytes.length), ...headers }, body: bytes }), env, ctx);
  return { status: r.status, body: await r.json() };
}
async function ship(b, files, extra = {}) {
  const id = extra.id || (await b.go("/api/games", { ...card, ...extra })).body.id, list = Object.entries(files);
  const { build } = (await b.go(`/api/games/${id}/start`, { files: list.length, bytes: 100, threads: extra.threads })).body;
  for (const [p, d] of list) assert.equal((await put(b, `/api/games/${id}/file?b=${build}&p=${encodeURIComponent(p)}`, d)).status, 200, p);
  const r = await b.go(`/api/games/${id}/publish`, { build }); await Promise.all(waits); return { id, build, r };
}
const open = (at, h = {}, method = "GET") => play.fetch(new Request(at, { method, headers: { "Sec-Fetch-Dest": "iframe", ...h } }), { GAMES: env.GAMES, MAIN_ORIGIN: O });
const keys = async (prefix) => (await env.GAMES.list({ prefix })).objects.map((o) => o.key);
const from = (g, build, file) => `https://${build}-${g.id}.trydemoswap.com/${file}`;

test("upload: publish, play, replace, delete", async () => {
  const b = new Browser("5.0.0.1"), anon = new Browser("5.0.0.2"); await b.steam(); await own("nobody");
  const one = await ship(b, { "index.html": "<h1>v1</h1>", "Build/game.wasm.br": "packed", "图片/猫.png": "png" });
  assert.equal(one.id, 1001); assert.equal(one.r.status, 200);
  const g = (await anon.go("/api/games/1001")).body; assert.equal(g.title, "Paper Fox"); assert.equal(g.mine, false); assert.ok(!JSON.stringify(g).includes("7656"));
  const page = await open(g.play); assert.equal(await page.text(), "<h1>v1</h1>"); assert.match(page.headers.get("Content-Security-Policy"), /connect-src 'self' data: blob:;.*form-action 'none'; frame-ancestors https:\/\/trydemoswap\.com$/);
  const w = await open(from(g, one.build, "Build/game.wasm.br")); assert.equal(w.headers.get("Content-Encoding"), "br"); assert.equal(w.headers.get("Content-Type"), "application/wasm"); await w.body.cancel();
  assert.equal((await open(from(g, one.build, encodeURIComponent("图片/猫.png")))).status, 200);
  assert.match(g.play, /^https:\/\/s[0-9a-f]{20}-1001\.trydemoswap\.com\/$/); assert.equal((await open(g.play.replace("-1001.", "-1002."))).status, 404); assert.equal((await open("https://www.trydemoswap.com/index.html")).status, 404);
  const part = await open(g.play, { Range: "bytes=1-2" }); assert.equal(part.status, 206); assert.equal(part.headers.get("Content-Range"), "bytes 1-2/11"); assert.equal(await part.text(), "h1");
  const alone = await open(g.play, { "Sec-Fetch-Dest": "document" }); assert.equal(alone.status, 302); assert.equal(alone.headers.get("Location"), O + "/g/1001");
  assert.equal((await open(g.play, { "Service-Worker": "script" })).status, 403); assert.equal((await open(g.play, {}, "POST")).status, 405);
  const two = await ship(b, { "index.html": "<h1>v2</h1>" }, { id: 1001 });
  assert.notEqual(two.build, one.build); assert.deepEqual(await keys("g/1001/"), [`g/1001/${two.build}/index.html`]); assert.equal((await open(g.play)).status, 404, "old version is gone");
  assert.equal((await b.go("/api/games/1001/delete", {})).status, 400); assert.equal((await b.go("/api/games/1001/delete", { confirm: true })).status, 200);
  assert.deepEqual(await keys("g/1001/"), []); assert.equal((await anon.go("/api/games/1001")).status, 404); assert.equal((await b.go("/api/games", card)).body.id, 1002, "numbers are never reused");
  await b.go("/api/games/1002/delete", { confirm: true });
});
test("upload: nobody can touch someone else's game or see a private one", async () => {
  const b = new Browser("5.0.1.1"), x = new Browser("5.0.1.2"), anon = new Browser("5.0.1.3"); await b.steam(); await x.steam("76561198000000009");
  const { id, build } = await ship(b, { "index.html": "secret" }, { visibility: "private" });
  for (const v of [x, anon]) { assert.equal((await v.go("/api/games/" + id)).status, 404); assert.equal((await v.go(`/api/games/${id}/play`, {})).status, 404); assert.equal((await v.go(`/api/games/${id}/report`, { reason: "other", note: "" })).status, 404); }
  assert.equal((await b.go("/api/games/" + id)).status, 200);
  for (const [p, d] of [["", card], ["/start", { files: 1, bytes: 1 }], ["/publish", { build }], ["/delete", { confirm: true }]]) { assert.equal((await x.go(`/api/games/${id}${p}`, d)).status, 404, p); assert.equal((await anon.go(`/api/games/${id}${p}`, d)).status, 401, p); }
  const live = (await b.go(`/api/games/${id}/start`, { files: 1, bytes: 5 })).body.build;
  assert.equal((await put(x, `/api/games/${id}/file?b=${live}&p=index.html`, "evil")).status, 404); assert.equal((await put(b, `/api/games/${id}/file?b=${live}&p=a.js`, "x", { Origin: "https://play.trydemoswap.com" })).status, 403, "a game can't upload for its player");
  assert.equal((await put(b, `/api/games/${id}/file?b=${build}&p=index.html`, "swap")).status, 409, "the live copy can't be changed in place");
  assert.equal((await b.go("/api/logout", {}, { Origin: "https://play.trydemoswap.com" })).status, 403); assert.equal((await x.go(`/api/games/${id}/takedown`, { on: true })).status, 403);
  await b.go(`/api/games/${id}/delete`, { confirm: true });
});
test("upload: bad files, sizes and unverified accounts are refused", async () => {
  const e = new Browser("5.0.2.1"); env.RESEND_API_KEY = ""; await e.go("/api/signup", { name: "E", email: "e@ex.com", key: key("a"), agree: true }); env.RESEND_API_KEY = "test";
  assert.equal((await e.go("/api/games", card)).body.error, "need_link"); await e.steam("76561198000000005", { link: "?link=1&to=upload" });
  for (const [k, v, err] of [["agree", false, "not_agreed"], ["title", " ", "bad_title"], ["title", "字".repeat(41), "bad_title"], ["tags", [], "bad_tags"], ["tags", ["nope"], "bad_tags"], ["tagline", "", "bad_tagline"]]) assert.equal((await e.go("/api/games", { ...card, [k]: v })).body.error, err);
  const id = (await e.go("/api/games", card)).body.id, begin = (d) => e.go(`/api/games/${id}/start`, { files: 1, bytes: 10, ...d });
  assert.equal((await begin({ files: 1001 })).body.error, "too_many_files"); assert.equal((await begin({ bytes: 301 * 1048576 })).body.error, "too_big"); assert.equal((await begin({ bytes: "x" })).status, 400);
  const { build } = (await begin()).body, up = (p, d = "x", h) => put(e, `/api/games/${id}/file?b=${build}&p=${encodeURIComponent(p)}`, d, h);
  for (const p of ["../x.js", "a/../../x", "/etc", "a//b", "a\\b", "setup.EXE", "x.apk", "", "a\nb", "x".repeat(241)]) assert.equal((await up(p)).body.error, "bad_file", p);
  assert.equal((await up("big.bin", "x", { "Content-Length": String(61 * 1048576) })).status, 413);
  const join = (d) => e.go(`/api/games/${id}/big`, { build, path: "data/big.bin", ...d }), u = (await join()).body.upload, five = new Uint8Array(5 * 1048576).fill(7), tags = [];
  for (const [n, d] of [[1, five], [2, "tail"]]) tags.push((await put(e, `/api/games/${id}/file?b=${build}&p=data/big.bin&u=${encodeURIComponent(u)}&n=${n}`, d)).body.etag);
  assert.equal((await put(e, `/api/games/${id}/file?b=${build}&p=data/big.bin&u=nope&n=1`, "x")).status, 409); assert.equal((await put(e, `/api/games/${id}/file?b=${build}&p=data/big.bin&u=${encodeURIComponent(u)}&n=99`, "x")).status, 413);
  assert.equal((await join({ upload: u, parts: ["bad"] })).status, 409); assert.equal((await join({ upload: u, parts: tags })).status, 200); assert.equal((await env.GAMES.head(`g/${id}/${build}/data/big.bin`)).size, 5 * 1048576 + 4); assert.equal((await join({ path: "../x" })).body.error, "bad_file"); assert.equal((await new Browser("5.0.2.9").go(`/api/games/${id}/big`, { build, path: "a" })).status, 401);
  await up("main.js"); assert.equal((await e.go(`/api/games/${id}/publish`, { build })).body.error, "no_index");
  await env.DB.prepare("INSERT INTO uploads(build,game_id,bytes,live,created_at) VALUES('huge',1,?,1,?)").bind(8999 * 1048576, Math.floor(Date.now() / 1000)).run();
  assert.equal((await up("b.bin", new Uint8Array(1048577))).status, 409, "the site-wide limit holds"); assert.equal((await begin({ bytes: 2 * 1048576 })).body.error, "site_full");
  await env.DB.prepare("DELETE FROM uploads WHERE build='huge'").run();
  for (let i = 0; i < 4; i++) assert.equal((await e.go("/api/games", card)).status, 200); assert.equal((await e.go("/api/games", card)).body.error, "too_many_games");
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal((await put(e, `/api/games/${id}/image?slot=cover`, "<svg onload=alert(1)>")).body.error, "bad_image"); assert.equal((await put(e, `/api/games/${id}/image?slot=cover`, png)).status, 200); assert.equal((await put(e, `/api/games/${id}/image?slot=1`, png)).status, 200);
  const g = (await e.go("/api/games/" + id)).body, img = await worker.fetch(new Request(O + g.cover), env, ctx); assert.equal(img.headers.get("Content-Type"), "image/png"); await img.body.cancel(); assert.equal(g.shots.length, 1);
  assert.equal((await e.go("/api/delete-account", { confirm: true })).status, 200); assert.deepEqual([...(await keys("g/" + id)), ...(await keys("img/" + id))], [], "deleting the account deletes the files");
});
test("plays are counted once a day, reports reach the owner, takedown removes the files", async () => {
  const b = new Browser("5.0.3.1"), o = new Browser("5.0.3.2"), p = new Browser("5.0.3.3"); await b.steam(); await o.join("boss@ex.com", key("a"), "Boss"); await own("Boss");
  const { id } = await ship(b, { "index.html": "game" }, { threads: true }), go = `/api/games/${id}`;
  for (const v of [b, p, p, o]) assert.equal((await v.go(go + "/play", {})).status, 200);
  assert.equal((await b.go("/api/my-games")).body.games[0].plays, 2); const s = (await o.go("/api/stats")).body; assert.deepEqual([s.games, s.plays], [1, 1]);
  assert.equal((await p.go(go + "/report", { reason: "stolen", note: "mine" })).status, 200); assert.equal((await p.go("/api/reports")).status, 401); assert.equal((await b.go("/api/reports")).status, 403);
  assert.equal((await o.go("/api/reports")).body.reports[0].reason, "stolen");
  const at = (await p.go(go)).body.play; assert.match(at, /\/\/t/); const f = await open(at); assert.equal(f.headers.get("Cross-Origin-Embedder-Policy"), "require-corp"); await f.body.cancel();
  await o.go(go + "/takedown", { on: true }); assert.equal((await p.go(go)).status, 404); assert.equal((await open(at)).status, 404); assert.equal((await b.go(go + "/start", { files: 1, bytes: 1 })).body.error, "removed");
  await o.go(go + "/takedown", { on: false }); assert.equal((await b.go(go + "/start", { files: 1, bytes: 1 })).status, 200); await b.go(go + "/delete", { confirm: true });
});

/* ---------- an AI hands in a game ---------- */
const rpc = async (method, params, { headers = {}, id = 1 } = {}) => {
  const r = await worker.fetch(new Request(O + "/mcp", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "CF-Connecting-IP": "9.9.9.9", ...headers }, body: JSON.stringify({ jsonrpc: "2.0", ...(id !== null && { id }), method, ...(params && { params }) }) }), env, ctx);
  const text = await r.text(); return { status: r.status, body: text ? JSON.parse(text) : null };
};
const M = "io.modelcontextprotocol/", meta = { [M + "protocolVersion"]: "2026-07-28", [M + "clientCapabilities"]: {} };
const send = async (args) => (await rpc("tools/call", { name: "upload_game", arguments: { title: "Lemur Leap", tagline: "Jump", tags: ["casual"], ...args } })).body.result;
const page = [{ path: "index.html", content: "<!doctype html><script src=\"game.js\"></script>" }, { path: "game.js", content: "let a = 1;" }];
const secretOf = (r) => new URL(r.structuredContent.link).searchParams.get("draft");
const zipOf = (names) => { // stored, empty files
  const parts = [], dir = []; let at = 0;
  for (const n of names) { const b = Buffer.from(n), l = Buffer.alloc(30), c = Buffer.alloc(46); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(b.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(b.length, 28); c.writeUInt32LE(at, 42); parts.push(l, b); dir.push(c, b); at += 30 + b.length; }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(names.length, 8); e.writeUInt16LE(names.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, d, e]);
};

test("MCP works for today's clients and for older ones", async () => {
  const hello = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
  assert.equal(hello.body.result.protocolVersion, "2025-06-18"); assert.ok(hello.body.result.capabilities.tools); assert.ok(hello.body.result.instructions.length <= 512, "the part ChatGPT reads: " + hello.body.result.instructions.length);
  assert.equal((await rpc("notifications/initialized", undefined, { id: null })).status, 202);
  const old = await rpc("tools/list", undefined, { headers: { "MCP-Protocol-Version": "2025-06-18" } });
  assert.deepEqual(old.body.result.tools.map((t) => t.name), ["upload_rules", "upload_game"]); assert.equal(old.body.result.resultType, undefined);
  const h = { "MCP-Protocol-Version": "2026-07-28" };
  const found = (await rpc("server/discover", { _meta: meta }, { headers: { ...h, "Mcp-Method": "server/discover" } })).body.result;
  assert.equal(found.resultType, "complete"); assert.equal(found.supportedVersions[0], "2026-07-28"); assert.ok(found.ttlMs > 0);
  const list = (await rpc("tools/list", { _meta: meta }, { headers: { ...h, "Mcp-Method": "tools/list" } })).body.result;
  assert.equal(list.cacheScope, "public"); assert.equal(list.tools.length, 2);
  const rules = await rpc("tools/call", { name: "upload_rules", _meta: meta }, { headers: { ...h, "Mcp-Method": "tools/call", "Mcp-Name": "upload_rules" } });
  assert.match(rules.body.result.content[0].text, /index\.html/);
  let r = await rpc("tools/call", { name: "upload_rules", _meta: meta }, { headers: { ...h, "Mcp-Method": "tools/call", "Mcp-Name": "upload_game" } }); assert.equal(r.status, 400); assert.equal(r.body.error.code, -32020);
  r = await rpc("tools/list", { _meta: { ...meta, [M + "protocolVersion"]: "1999-01-01" } }, { headers: { "MCP-Protocol-Version": "1999-01-01", "Mcp-Method": "tools/list" } }); assert.equal(r.status, 400); assert.equal(r.body.error.code, -32022); assert.ok(r.body.error.data.supported.includes("2025-11-25"));
  r = await rpc("resources/list", { _meta: meta }, { headers: { ...h, "Mcp-Method": "resources/list" } }); assert.equal(r.status, 404); assert.equal(r.body.error.code, -32601);
  const get = (accept) => worker.fetch(new Request(O + "/mcp", { headers: { Accept: accept } }), env, ctx);
  assert.equal((await get("text/event-stream")).status, 405); assert.equal((await get("text/html")).headers.get("Location"), O + "/ai");
});

test("an AI can only leave a draft: the developer signs in and publishes", async () => {
  const r = await send({ files: page, controls: "Space", phone: true });
  assert.equal(r.isError, undefined); assert.match(r.content[0].text, /https:\/\/trydemoswap\.com\/upload\?draft=[\w-]{24}/); assert.deepEqual(r.structuredContent.problems, []);
  const s = secretOf(r);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM games").first()).n, 0, "nothing is published");
  assert.ok(!JSON.stringify((await env.DB.prepare("SELECT * FROM drafts").all()).results).includes(s), "the secret isn't stored");
  const b = new Browser();
  assert.equal((await b.go("/api/drafts/" + s)).status, 401);
  await b.join("a@ex.com");
  const d = (await b.go("/api/drafts/" + s)).body;
  assert.equal(d.kind, "files"); assert.equal(d.title, "Lemur Leap"); assert.equal(d.phone, true); assert.deepEqual(d.tags, ["casual"]); assert.equal(d.game, null);
  assert.equal((await b.go("/api/drafts/" + s + "/game")).status, 403, "can't be used as a download link");
  assert.deepEqual((await b.go("/api/drafts/" + s + "/game", undefined, { "X-DS": "1" })).body, page);
  assert.equal((await b.go("/api/drafts/" + "x".repeat(24))).body.error, "no_draft");
  assert.equal((await b.go("/api/drafts/" + s + "/done", {})).status, 200);
  assert.equal((await b.go("/api/drafts/" + s)).status, 404); assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM drafts").first()).n, 0);
});

test("an AI is told what's wrong and what's missing", async () => {
  const says = async (args, re) => { const r = await send(args); assert.equal(r.isError, true, JSON.stringify(r)); assert.match(r.content[0].text, re); };
  await says({}, /Nothing to upload/);
  await says({ files: page, zip_url: "https://ex.com/a.zip" }, /one way only/);
  await says({ files: [{ path: "main.js", content: "" }] }, /no \.html/);
  await says({ files: [...page, { path: "run.exe", content: "" }] }, /run\.exe/);
  await says({ files: [...page, { path: "../up.js", content: "" }] }, /isn't accepted/);
  await says({ files: [...page, { path: "project.godot", content: "" }] }, /source project/);
  await says({ files: page, title: " " }, /title/);
  for (const u of ["http://ex.com/a.zip", "https://trydemoswap.com/mcp", "https://play.trydemoswap.com/x", "https://ex.com:8443/a", "file:///etc/passwd", "nope"]) await says({ zip_url: u }, /link/);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM drafts").first()).n, 0, "nothing is left behind");
  const r = await send({ files: [{ path: "game/index.html", content: '<img src="Hero.png"><script src="https://evil.example/x.js"></script><script src="https://unpkg.com/three"></script><img src="ok.png">' }, { path: "game/ok.png", content: "aGk=", encoding: "base64" }] });
  assert.equal(r.structuredContent.problems.length, 2); assert.match(r.structuredContent.problems.join(), /Hero\.png/); assert.match(r.structuredContent.problems.join(), /evil\.example/);
});

test("an AI can send a zip by link or by address, with a cover", async () => {
  const good = zipOf(["game/index.html", "game/a.js", "__MACOSX/x"]), png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(40)]), was = globalThis.fetch;
  const at = { "https://files.example/good.zip": good, "https://files.example/win.zip": zipOf(["Game.exe", "Data/a.dll"]), "https://files.example/src.zip": zipOf(["project.godot", "index.html"]), "https://files.example/x.rar": Buffer.from("Rar!....."), "https://files.example/one.html": Buffer.from("<!DOCTYPE html><canvas></canvas>"), "https://files.example/c.png": png, "https://files.example/cut.zip": good.subarray(0, 60) };
  globalThis.fetch = async (u, o) => (at[u] ? new Response(at[u], { headers: { "Content-Length": String(at[u].length) } }) : String(u).startsWith("https://files.") ? new Response("no", { status: 404 }) : was(u, o));
  const zip = (n) => ({ zip: { download_url: "https://files.example/" + n, file_id: "f1" } });
  let r = await send({ ...zip("good.zip"), cover: { download_url: "https://files.example/c.png", file_id: "f2" }, game_number: 1002 });
  assert.equal(r.structuredContent.files, 2, JSON.stringify(r));
  const b = new Browser(); await b.join("a@ex.com");
  let d = (await b.go("/api/drafts/" + secretOf(r))).body; assert.equal(d.kind, "zip"); assert.equal(d.cover, true); assert.equal(d.game, 1002);
  r = await send({ zip_url: "https://files.example/one.html" }); assert.equal((await b.go("/api/drafts/" + secretOf(r))).body.kind, "html");
  for (const [n, re] of [["win.zip", /Windows/], ["src.zip", /source project/], ["x.rar", /isn't a \.zip/], ["cut.zip", /damaged/], ["gone.zip", /404/]]) { const e = await send(zip(n)); assert.equal(e.isError, true, n); assert.match(e.content[0].text, re); }
  r = await send({ ...zip("good.zip"), cover: { download_url: "https://files.example/good.zip", file_id: "f2" } }); assert.match(r.structuredContent.problems[0], /cover/); // a bad cover doesn't stop the game
  // the plain address for coding tools
  const curl = async (path, body) => { const x = await worker.fetch(new Request(O + path, { method: "PUT", headers: { "Content-Length": String(body.length), "CF-Connecting-IP": "8.8.8.8" }, body }), env, ctx); return { status: x.status, body: await x.json() }; };
  const u = await curl("/api/ai/upload?title=My%20Game&tagline=Go&tags=puzzle,nonsense,pixel&phone=1", good); assert.equal(u.status, 200, JSON.stringify(u.body));
  assert.equal((await curl(new URL(u.body.cover_url).pathname, png)).status, 200); assert.equal((await curl(new URL(u.body.cover_url).pathname, png)).status, 404, "one cover per draft");
  d = (await b.go("/api/drafts/" + new URL(u.body.link).searchParams.get("draft"))).body; assert.deepEqual(d.tags, ["puzzle", "pixel"]); assert.equal(d.cover, true); assert.equal(d.title, "My Game");
  assert.equal((await curl("/api/ai/upload?title=x", Buffer.from("hello"))).status, 400); assert.equal((await curl("/api/ai/cover/short", png)).status, 404);
});

test("forgotten drafts are thrown away, and there's a daily limit", async () => {
  const s = secretOf(await send({ files: page }));
  await env.DB.prepare("UPDATE drafts SET created_at=created_at-?").bind(2 * 86400 + 5).run();
  const b = new Browser(); await b.join("a@ex.com"); assert.equal((await b.go("/api/drafts/" + s)).status, 404);
  const id = (await env.DB.prepare("SELECT id FROM drafts").first()).id; assert.ok(await proxy.env.GAMES.head(`draft/${id}/game`));
  await worker.scheduled({}, env); assert.equal(await proxy.env.GAMES.head(`draft/${id}/game`), null); assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM drafts").first()).n, 0);
  let last; for (let i = 0; i < 61; i++) last = await send({ files: page }); assert.equal(last.isError, true); assert.match(last.content[0].text, /Too many/);
});

test("the lemur page lists only what's in the setting and open to everyone", async () => {
  const b = new Browser(); await b.join("a@ex.com"); assert.deepEqual((await b.go("/api/lemurs")).body, { games: [] });
  const u = (await env.DB.prepare("SELECT id FROM users").first()).id, add = (id, vis, removed = 0) => env.DB.prepare("INSERT INTO games(id,user_id,title,tagline,about,controls,tags,phone,visibility,cover,build,removed,created_at,updated_at) VALUES(?,?,?,?,'secret notes','','casual,multi',1,?,'c.webp','s1',?,1,1)").bind(id, u, "狐猴 " + id, "line", vis, removed).run();
  await add(1001, "public"); await add(1002, "link"); await add(1003, "public", 1); await add(1004, "public"); await add(1005, "public");
  await env.DB.prepare("INSERT INTO settings(key,value) VALUES('lemur_games',?)").bind(JSON.stringify([{ id: 1004 }, { id: 1002 }, { id: 1003 }, { id: 1001, en: "Hop" }])).run();
  const r = (await new Browser("7.7.7.7").go("/api/lemurs")).body.games; assert.deepEqual(r.map((g) => g.id), [1004, 1001]); assert.equal(r[1].en, "Hop"); assert.ok(!JSON.stringify(r).includes("secret")); assert.match(r[0].cover, /^\/img\/1004\//);
});
