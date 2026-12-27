import { ready } from "./schema.js";
import { mailOn, sendMail, codeMail, noteMail } from "./mail.js";
import { b64u, unb64u, random, sha256, sameText, hashKey, assetKey } from "./crypto.js";

const SESSION = "__Host-ds_session";
const FLOW = "__Host-ds_flow";
const DAY = 86400;
const PRIVACY = "2026-12-26"; // change together with the date on public/privacy.html
const TOPICS = ["general", "bug", "idea", "developer"];
const now = () => Math.floor(Date.now() / 1000);

class Fail extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

/* ---------- small helpers ---------- */
const cookie = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
function readCookie(req, name) {
  for (const part of (req.headers.get("Cookie") || "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}
function json(data, status = 200, cookies = []) {
  const h = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(JSON.stringify(data), { status, headers: h });
}
function redirect(to, cookies = []) {
  const h = new Headers({ Location: to, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers: h });
}
async function body(req, url) {
  // Only our own pages may change anything.
  if (req.headers.get("Origin") !== url.origin) throw new Fail(403, "bad_origin");
  if (!(req.headers.get("Content-Type") || "").startsWith("application/json")) throw new Fail(415, "bad_type");
  const text = await req.text();
  if (text.length > 12000) throw new Fail(413, "too_long");
  let data;
  try { data = JSON.parse(text); } catch { throw new Fail(400, "bad_json"); }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Fail(400, "bad_json");
  return data;
}
const str = (v) => (typeof v === "string" ? v.trim() : "");
function cleanName(v) {
  const s = str(v).replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim();
  const n = [...s].length;
  if (n < 1 || n > 24) throw new Fail(400, "bad_name");
  return s;
}
function cleanEmail(v) {
  const s = str(v).toLowerCase();
  if (s.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(s)) throw new Fail(400, "bad_email");
  return s;
}
const cleanKey = (v) => { if (!/^[A-Za-z0-9_-]{43}$/.test(str(v))) throw new Fail(400, "bad_password"); return str(v); };

/* ---------- throttling ---------- */
const ipOf = (req) => req.headers.get("CF-Connecting-IP") || "local";
async function tooMany(db, key, max, seconds) {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM throttle WHERE key=? AND at>?").bind(await sha256(key), now() - seconds).first();
  return r.n >= max;
}
async function hit(db, ...keys) {
  const at = now(), rows = await Promise.all(keys.map(sha256));
  await db.batch([
    ...rows.map((k) => db.prepare("INSERT INTO throttle(key,at) VALUES(?,?)").bind(k, at)),
    db.prepare("DELETE FROM throttle WHERE at<?").bind(at - DAY),
    db.prepare("DELETE FROM codes WHERE expires_at<?").bind(at),
  ]);
}

/* ---------- sessions ---------- */
async function startSession(db, userId) {
  const token = random(), t = now();
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at<?").bind(t),
    db.prepare("INSERT INTO sessions(id,user_id,expires_at) VALUES(?,?,?)").bind(await sha256(token), userId, t + 30 * DAY),
  ]);
  return cookie(SESSION, token, 30 * DAY);
}
async function currentUser(req, db) {
  const token = readCookie(req, SESSION);
  if (!token) return null;
  return db.prepare("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>?")
    .bind(await sha256(token), now()).first();
}
async function mustUser(req, db) {
  const u = await currentUser(req, db);
  if (!u) throw new Fail(401, "signed_out");
  return u;
}
const isAdmin = async (db, user) => !!(await db.prepare("SELECT 1 FROM owners WHERE user_id=?").bind(user.id).first());
const isDeveloper = async (db, user) => !!(await db.prepare("SELECT 1 FROM developers WHERE user_id=?").bind(user.id).first());
async function profile(db, env, u) {
  const [ids, pw, pts, log] = await db.batch([
    db.prepare("SELECT provider, uid FROM identities WHERE user_id=?").bind(u.id),
    db.prepare("SELECT email FROM passwords WHERE user_id=?").bind(u.id),
    db.prepare("SELECT COALESCE(SUM(delta),0) AS n FROM points WHERE user_id=?").bind(u.id),
    db.prepare("SELECT delta, reason, created_at FROM points WHERE user_id=? ORDER BY id DESC LIMIT 20").bind(u.id),
  ]);
  const by = Object.fromEntries(ids.results.map((r) => [r.provider, r.uid]));
  const admin = await isAdmin(db, u);
  return {
    name: u.name, avatar: u.avatar, email: u.email, since: u.created_at,
    points: pts.results[0].n, history: log.results,
    logins: { email: pw.results[0]?.email || null, steam: by.steam || null, google: !!by.google },
    admin, developer: admin || (await isDeveloper(db, u)),
  };
}

/* ---------- email + password ---------- */
async function sendCode(req, db, env, email, purpose, data, lang) {
  const ip = ipOf(req);
  if ((await tooMany(db, "mail:" + email, 5, 3600)) || (await tooMany(db, "mail:" + ip, 10, 3600))) throw new Fail(429, "slow_down");
  await hit(db, "mail:" + email, "mail:" + ip);
  let n; do { n = crypto.getRandomValues(new Uint32Array(1))[0]; } while (n >= 4294000000);
  const code = String(n % 1000000).padStart(6, "0");
  await db.prepare("INSERT OR REPLACE INTO codes(email,purpose,hash,data,tries,expires_at) VALUES(?,?,?,?,0,?)")
    .bind(email, purpose, await sha256(`${email}|${purpose}|${code}`), data ? JSON.stringify(data) : null, now() + 600).run();
  if (!(await sendMail(env, { to: email, ...codeMail(code, purpose, lang) }))) throw new Fail(502, "mail_failed");
}
async function useCode(db, email, purpose, code) {
  // Count the try first, so parallel guesses can't get extra ones.
  const row = await db.prepare("UPDATE codes SET tries=tries+1 WHERE email=? AND purpose=? AND expires_at>? AND tries<5 RETURNING hash, data")
    .bind(email, purpose, now()).first();
  if (!row) throw new Fail(400, "code_expired");
  if (!sameText(row.hash, await sha256(`${email}|${purpose}|${str(code)}`))) throw new Fail(400, "wrong_code");
  await db.prepare("DELETE FROM codes WHERE email=? AND purpose=?").bind(email, purpose).run();
  return row.data ? JSON.parse(row.data) : null;
}
const agreed = (db, id, at) => db.prepare("INSERT INTO consents(user_id,version,agreed_at) VALUES(?,?,?)").bind(id, PRIVACY, at);
async function createWithPassword(db, { name, email, salt, hash }, verified) {
  const id = crypto.randomUUID(), t = now();
  try {
    await db.batch([
      db.prepare("INSERT INTO users(id,name,email,email_verified,created_at) VALUES(?,?,?,?,?)").bind(id, name, email, verified, t),
      db.prepare("INSERT INTO passwords(email,user_id,salt,hash,created_at) VALUES(?,?,?,?,?)").bind(email, id, salt, hash, t),
      agreed(db, id, t),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String(e))) throw new Fail(409, "email_taken");
    throw e;
  }
  return json({ ok: true }, 200, [await startSession(db, id)]);
}
async function signup(req, url, env) {
  const db = env.DB, d = await body(req, url), ip = ipOf(req);
  const name = cleanName(d.name), email = cleanEmail(d.email), key = cleanKey(d.key);
  if (d.agree !== true) throw new Fail(400, "need_agree");
  if (await tooMany(db, "signup:" + ip, 10, 3600)) throw new Fail(429, "slow_down");
  await hit(db, "signup:" + ip);
  if (await db.prepare("SELECT 1 FROM passwords WHERE email=?").bind(email).first()) throw new Fail(409, "email_taken");
  const salt = random(16), hash = await hashKey(key, salt);
  if (!mailOn(env)) return createWithPassword(db, { name, email, salt, hash }, 0);
  await sendCode(req, db, env, email, "signup", { name, salt, hash }, d.lang);
  return json({ step: "code" });
}
async function signupVerify(req, url, env) {
  const d = await body(req, url), email = cleanEmail(d.email);
  const w = await useCode(env.DB, email, "signup", d.code);
  return createWithPassword(env.DB, { ...w, email }, 1);
}
async function reset(req, url, env) {
  const db = env.DB, d = await body(req, url), email = cleanEmail(d.email);
  if (!mailOn(env)) throw new Fail(503, "mail_off");
  // Same answer either way, so this can't be used to look up who has an account.
  if (await db.prepare("SELECT 1 FROM passwords WHERE email=?").bind(email).first()) await sendCode(req, db, env, email, "reset", null, d.lang);
  else {
    if (await tooMany(db, "mail:" + ipOf(req), 10, 3600)) throw new Fail(429, "slow_down");
    await hit(db, "mail:" + ipOf(req));
  }
  return json({ step: "code" });
}
async function resetVerify(req, url, env) {
  const db = env.DB, d = await body(req, url), email = cleanEmail(d.email), key = cleanKey(d.key);
  await useCode(db, email, "reset", d.code);
  const row = await db.prepare("SELECT user_id FROM passwords WHERE email=?").bind(email).first();
  if (!row) throw new Fail(400, "code_expired");
  const salt = random(16);
  await db.batch([
    db.prepare("UPDATE passwords SET salt=?, hash=? WHERE email=?").bind(salt, await hashKey(key, salt), email),
    db.prepare("UPDATE users SET email_verified=1 WHERE id=?").bind(row.user_id),
    db.prepare("DELETE FROM sessions WHERE user_id=?").bind(row.user_id), // sign out everywhere else
  ]);
  return json({ ok: true }, 200, [await startSession(db, row.user_id)]);
}
async function login(req, url, env) {
  const db = env.DB, d = await body(req, url), ip = ipOf(req);
  const email = cleanEmail(d.email), key = cleanKey(d.key);
  const kPair = `login:${email}|${ip}`, kIp = "login:" + ip, kMail = "login:" + email;
  if ((await tooMany(db, kPair, 8, 900)) || (await tooMany(db, kIp, 40, 900)) || (await tooMany(db, kMail, 60, 3600))) throw new Fail(429, "slow_down");
  const row = await db.prepare("SELECT * FROM passwords WHERE email=?").bind(email).first();
  // Same work whether or not the address exists.
  const hash = await hashKey(key, row ? row.salt : "AAAAAAAAAAAAAAAAAAAAAA");
  if (!row || !sameText(hash, row.hash)) {
    await hit(db, kPair, kIp, kMail);
    throw new Fail(401, "wrong_login");
  }
  return json({ ok: true }, 200, [await startSession(db, row.user_id)]);
}

/* ---------- Steam and Google ---------- */
function beginFlow(url, extra = {}) {
  const flow = { state: random(16), link: url.searchParams.get("link") === "1", agree: url.searchParams.get("agree") === "1", ...extra };
  return { flow, set: cookie(FLOW, b64u(new TextEncoder().encode(JSON.stringify(flow))), 600) };
}
function readFlow(req, url) {
  let flow;
  try { flow = JSON.parse(new TextDecoder().decode(unb64u(readCookie(req, FLOW) || ""))); } catch { throw new Fail(400, "expired"); }
  if (!flow?.state || !sameText(url.searchParams.get("state") || "", flow.state)) throw new Fail(400, "expired");
  return flow;
}
function steamStart(url) {
  const { flow, set } = beginFlow(url);
  const q = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0", "openid.mode": "checkid_setup",
    "openid.return_to": `${url.origin}/auth/steam/callback?state=${flow.state}`, "openid.realm": url.origin,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });
  return redirect("https://steamcommunity.com/openid/login?" + q, [set]);
}
async function steamIdentity(req, url, env) {
  const flow = readFlow(req, url), p = url.searchParams;
  if (p.get("openid.mode") === "cancel") throw new Fail(400, "cancelled");
  const send = new URLSearchParams();
  for (const [k, v] of p) if (k.startsWith("openid.")) { if (send.has(k)) throw new Fail(400, "steam_failed"); send.set(k, v); }
  const signed = (p.get("openid.signed") || "").split(",");
  const id = /^https?:\/\/steamcommunity\.com\/openid\/id\/(7656\d{13})$/.exec(p.get("openid.claimed_id") || "");
  const good = id && p.get("openid.mode") === "id_res" && p.get("openid.claimed_id") === p.get("openid.identity") &&
    p.get("openid.op_endpoint") === "https://steamcommunity.com/openid/login" &&
    p.get("openid.return_to") === `${url.origin}/auth/steam/callback?state=${flow.state}` &&
    ["claimed_id", "identity", "return_to", "response_nonce", "op_endpoint"].every((k) => signed.includes(k));
  if (!good) throw new Fail(400, "steam_failed");
  // Ask Steam itself whether it really issued this answer.
  send.set("openid.mode", "check_authentication");
  const r = await fetch("https://steamcommunity.com/openid/login", { method: "POST", body: send });
  if (!r.ok || !/^is_valid:true$/m.test(await r.text())) throw new Fail(400, "steam_failed");
  const who = { provider: "steam", uid: id[1], name: "Steam player", avatar: null, link: flow.link, agree: flow.agree };
  if (env.STEAM_API_KEY) {
    try {
      const s = await fetch(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(env.STEAM_API_KEY)}&steamids=${id[1]}`);
      const pl = (await s.json()).response.players[0];
      if (pl?.personaname) who.name = pl.personaname;
      if (/^https:\/\//.test(pl?.avatarfull || "")) who.avatar = pl.avatarfull;
    } catch { /* sign-in still works without the nickname */ }
  }
  return who;
}
const googleOn = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
async function googleStart(url, env) {
  if (!googleOn(env)) throw new Fail(404, "google_off");
  const { flow, set } = beginFlow(url, { nonce: random(16), verifier: random(32) });
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: url.origin + "/auth/google/callback", response_type: "code",
    scope: "openid email profile", state: flow.state, nonce: flow.nonce, prompt: "select_account",
    code_challenge: await sha256(flow.verifier), code_challenge_method: "S256",
  });
  return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + q, [set]);
}
async function googleIdentity(req, url, env) {
  if (!googleOn(env)) throw new Fail(404, "google_off");
  const flow = readFlow(req, url);
  if (url.searchParams.get("error")) throw new Fail(400, "cancelled");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code: url.searchParams.get("code") || "", client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: url.origin + "/auth/google/callback", grant_type: "authorization_code", code_verifier: flow.verifier || "",
    }),
  });
  if (!r.ok) throw new Fail(400, "google_failed");
  let c;
  // The token comes straight from Google over HTTPS, so its claims are checked but not its signature.
  try { c = JSON.parse(new TextDecoder().decode(unb64u((await r.json()).id_token.split(".")[1]))); } catch { throw new Fail(400, "google_failed"); }
  const ok = ["https://accounts.google.com", "accounts.google.com"].includes(c.iss) && c.aud === env.GOOGLE_CLIENT_ID &&
    c.exp > now() && flow.nonce && c.nonce === flow.nonce && c.sub;
  if (!ok) throw new Fail(400, "google_failed");
  return {
    provider: "google", uid: String(c.sub), name: c.given_name || c.name || "Player", link: flow.link, agree: flow.agree,
    avatar: /^https:\/\//.test(c.picture || "") ? c.picture : null, email: c.email_verified ? String(c.email).toLowerCase() : null,
  };
}
async function finish(req, env, who) {
  const db = env.DB, clear = cookie(FLOW, "", 0), t = now();
  const find = () => db.prepare("SELECT user_id FROM identities WHERE provider=? AND uid=?").bind(who.provider, who.uid).first();
  let owner = await find();
  if (who.link) {
    const me = await currentUser(req, db);
    if (!me) throw new Fail(401, "signed_out");
    if (owner && owner.user_id !== me.id) throw new Fail(409, "already_linked");
    if (!owner) {
      try {
        await db.batch([
          db.prepare("INSERT INTO identities(provider,uid,user_id,created_at) VALUES(?,?,?,?)").bind(who.provider, who.uid, me.id, t),
          db.prepare("UPDATE users SET avatar=COALESCE(avatar,?) WHERE id=?").bind(who.avatar, me.id),
        ]);
      } catch (e) { if (/UNIQUE/i.test(String(e))) throw new Fail(409, "already_linked"); throw e; }
    }
    return redirect("/account?ok=linked", [clear]);
  }
  const fresh = !owner;
  if (!owner) {
    if (!who.agree) throw new Fail(400, "need_agree");
    const id = crypto.randomUUID();
    const name = [...String(who.name).replace(/[\p{Cc}\p{Cf}]/gu, "").trim()].slice(0, 24).join("") || "Player";
    try {
      await db.batch([
        db.prepare("INSERT INTO users(id,name,avatar,email,email_verified,created_at) VALUES(?,?,?,?,?,?)").bind(id, name, who.avatar, who.email || null, who.email ? 1 : 0, t),
        db.prepare("INSERT INTO identities(provider,uid,user_id,created_at) VALUES(?,?,?,?)").bind(who.provider, who.uid, id, t),
        agreed(db, id, t),
      ]);
      owner = { user_id: id };
    } catch (e) { owner = await find(); if (!owner) throw e; }
  }
  return redirect(fresh ? "/account?ok=new" : "/account", [clear, await startSession(db, owner.user_id)]);
}

/* ---------- account and feedback ---------- */
async function saveProfile(req, url, env) {
  const db = env.DB, u = await mustUser(req, db), d = await body(req, url), name = cleanName(d.name);
  const pw = await db.prepare("SELECT 1 FROM passwords WHERE user_id=?").bind(u.id).first();
  if (pw || d.email === undefined) await db.prepare("UPDATE users SET name=? WHERE id=?").bind(name, u.id).run();
  else {
    const email = str(d.email) ? cleanEmail(d.email) : null;
    await db.prepare("UPDATE users SET name=?, email_verified=CASE WHEN email IS ? THEN email_verified ELSE 0 END, email=? WHERE id=?").bind(name, email, email, u.id).run();
  }
  return json({ ok: true });
}
async function logout(req, url, env) {
  await body(req, url);
  const token = readCookie(req, SESSION);
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE id=?").bind(await sha256(token)).run();
  return json({ ok: true }, 200, [cookie(SESSION, "", 0)]);
}
async function deleteAccount(req, url, env) {
  const u = await mustUser(req, env.DB), d = await body(req, url);
  if (d.confirm !== true) throw new Fail(400, "not_confirmed");
  await env.DB.prepare("DELETE FROM users WHERE id=?").bind(u.id).run();
  return json({ ok: true }, 200, [cookie(SESSION, "", 0)]);
}
async function feedback(req, url, env, ctx) {
  const db = env.DB, d = await body(req, url), ip = ipOf(req);
  if (str(d.website)) return json({ ok: true }); // hidden box only bots fill in
  const text = str(d.message), topic = TOPICS.includes(d.topic) ? d.topic : "general";
  if (text.length < 5 || text.length > 4000) throw new Fail(400, "bad_message");
  const email = str(d.email) ? cleanEmail(d.email) : null;
  if (await tooMany(db, "feedback:" + ip, 5, 3600)) throw new Fail(429, "slow_down");
  await hit(db, "feedback:" + ip);
  const u = await currentUser(req, db);
  await db.prepare("INSERT INTO messages(user_id,topic,email,body,created_at) VALUES(?,?,?,?,?)").bind(u?.id || null, topic, email, text, now()).run();
  if (mailOn(env) && env.OWNER_EMAIL) ctx.waitUntil(sendMail(env, { to: env.OWNER_EMAIL, replyTo: email, ...noteMail({ topic, body: text, email, name: u?.name }) }));
  return json({ ok: true });
}
async function inbox(req, env) {
  const u = await mustUser(req, env.DB);
  if (!(await isAdmin(env.DB, u))) throw new Fail(403, "not_admin");
  const r = await env.DB.prepare("SELECT m.id, m.topic, m.email, m.body, m.created_at, u.name FROM messages m LEFT JOIN users u ON u.id=m.user_id ORDER BY m.id DESC LIMIT 100").all();
  return json({ messages: r.results });
}

/* ---------- stats: totals only, never names or emails ---------- */
const dayOf = (s) => new Date(s * 1000).toLocaleDateString("sv-SE", { timeZone: "America/New_York" }); // 2026-12-23
function lastDays(n) {
  const end = Date.parse(dayOf(now()) + "T00:00:00Z") / 1000;
  return Array.from({ length: n }, (_, i) => new Date((end - (n - 1 - i) * DAY) * 1000).toISOString().slice(0, 10));
}
const sawToday = (db, u) => db.prepare("INSERT OR IGNORE INTO seen(user_id,day) VALUES(?,?)").bind(u.id, dayOf(now())).run();
const shareKey = async (db) => (await db.prepare("SELECT value FROM settings WHERE key='stats_key'").first())?.value || null;
async function mustOwner(req, db) {
  const u = await mustUser(req, db);
  if (!(await isAdmin(db, u))) throw new Fail(403, "not_admin");
}
async function stats(req, env) {
  const db = env.DB, given = req.headers.get("X-Stats-Key"), saved = await shareKey(db);
  if (given === null) await mustOwner(req, db);
  else if (!saved || !sameText(given, saved)) throw new Fail(404, "link_off");
  const days = lastDays(30), other = "NOT IN (SELECT user_id FROM owners)";
  const [users, hours, active, back, pw, ids, notes] = await db.batch([
    db.prepare(`SELECT COUNT(*) AS n FROM users WHERE id ${other}`),
    db.prepare(`SELECT created_at/3600 AS h, COUNT(*) AS n FROM users WHERE created_at>? AND id ${other} GROUP BY h`).bind(now() - 32 * DAY),
    db.prepare(`SELECT COUNT(DISTINCT user_id) AS n FROM seen WHERE day>=? AND user_id ${other}`).bind(days[23]),
    db.prepare(`SELECT COUNT(*) AS n FROM (SELECT user_id FROM seen WHERE user_id ${other} GROUP BY user_id HAVING COUNT(*)>1)`),
    db.prepare(`SELECT COUNT(*) AS n FROM passwords WHERE user_id ${other}`),
    db.prepare(`SELECT provider, COUNT(*) AS n FROM identities WHERE user_id ${other} GROUP BY provider`),
    db.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(topic='developer'),0) AS dev FROM messages WHERE user_id IS NULL OR user_id ${other}`),
  ]);
  const per = Object.fromEntries(days.map((d) => [d, 0]));
  for (const r of hours.results) { const d = dayOf(r.h * 3600); if (d in per) per[d] += r.n; }
  const by = Object.fromEntries(ids.results.map((r) => [r.provider, r.n])), joined = days.map((d) => per[d]);
  return json({
    users: users.results[0].n, week: joined.slice(-7).reduce((a, b) => a + b, 0), active: active.results[0].n, back: back.results[0].n,
    messages: notes.results[0].n, developers: notes.results[0].dev, days, joined,
    logins: { email: pw.results[0].n, steam: by.steam || 0, google: by.google || 0 }, at: now(),
    ...(given === null && { owner: true, share: saved }),
  });
}
async function shareStats(req, url, env) {
  const d = await body(req, url); await mustOwner(req, env.DB);
  const value = d.on === true ? random() : null; // a new link always replaces the old one
  if (value) await env.DB.prepare("INSERT OR REPLACE INTO settings(key,value) VALUES('stats_key',?)").bind(value).run();
  else await env.DB.prepare("DELETE FROM settings WHERE key='stats_key'").run();
  return json({ share: value });
}

/* ---------- free assets for developers ---------- */
async function unlockAsset(req, url, env) {
  const db = env.DB, u = await mustUser(req, db), d = await body(req, url), id = str(d.id);
  if (!/^[a-z0-9-]{1,60}$/.test(id)) throw new Fail(404, "not_found");
  if (!(await isAdmin(db, u)) && !(await isDeveloper(db, u))) throw new Fail(403, "not_developer");
  const master = (await db.prepare("SELECT value FROM settings WHERE key='asset_key'").first())?.value;
  if (!master) throw new Fail(503, "assets_off");
  return json({ key: await assetKey(master, id) });
}

/* Safari only plays a video that can be sent in pieces, which static files alone don't do. */
async function clip(req, env) {
  const r = await env.ASSETS.fetch(new Request(req.url)), h = new Headers(r.headers);
  if (r.status !== 200) return r;
  const all = await r.arrayBuffer(), size = all.byteLength, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range") || "");
  h.set("Accept-Ranges", "bytes"); h.set("Cache-Control", "public, max-age=86400");
  const send = (status, part) => { h.set("Content-Length", String(part.byteLength)); return new Response(req.method === "HEAD" ? null : part, { status, headers: h }); };
  if (!m || (!m[1] && !m[2])) return send(200, all);
  const from = m[1] ? +m[1] : Math.max(size - +m[2], 0), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (from >= size || from > to) { h.set("Content-Range", "bytes */" + size); return send(416, new ArrayBuffer(0)); }
  h.set("Content-Range", `bytes ${from}-${to}/${size}`);
  return send(206, all.slice(from, to + 1));
}

const POST = { "/api/signup": signup, "/api/signup/verify": signupVerify, "/api/reset": reset, "/api/reset/verify": resetVerify, "/api/login": login, "/api/logout": logout, "/api/profile": saveProfile, "/api/delete-account": deleteAccount, "/api/feedback": feedback, "/api/stats/share": shareStats, "/api/assets/key": unlockAsset };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname;
    if (path.startsWith("/clips/") && (req.method === "GET" || req.method === "HEAD")) return clip(req, env);
    if (!path.startsWith("/api/") && !path.startsWith("/auth/")) return env.ASSETS.fetch(req);
    try {
      await ready(env.DB);
      if (req.method === "POST" && POST[path]) return await POST[path](req, url, env, ctx);
      if (req.method === "GET") {
        if (path === "/api/me") { const u = await currentUser(req, env.DB); if (u) ctx.waitUntil(sawToday(env.DB, u)); return json({ user: u && (await profile(env.DB, env, u)), google: googleOn(env), mail: mailOn(env) }); }
        if (path === "/api/stats") return await stats(req, env);
        if (path === "/api/inbox") return await inbox(req, env);
        if (path === "/auth/steam") return steamStart(url);
        if (path === "/auth/google") return await googleStart(url, env);
        if (path === "/auth/steam/callback") return await finish(req, env, await steamIdentity(req, url, env));
        if (path === "/auth/google/callback") return await finish(req, env, await googleIdentity(req, url, env));
      }
      throw new Fail(404, "not_found");
    } catch (e) {
      const known = e instanceof Fail;
      if (!known) console.error(path, e?.stack || e);
      const code = known ? e.code : "server";
      if (path.startsWith("/auth/")) {
        const back = code === "already_linked" ? "/account" : code === "need_agree" ? "/signup" : "/login";
        return redirect(`${back}?error=${code}`, [cookie(FLOW, "", 0)]);
      }
      return json({ error: code }, known ? e.status : 500);
    }
  },
};
