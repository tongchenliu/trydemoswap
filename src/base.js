// Small helpers shared by the account and game code.
import { random, sha256 } from "./crypto.js";

export const SESSION = "__Host-ds_session";
export const FLOW = "__Host-ds_flow";
export const DAY = 86400;
export const TOPICS = ["general", "bug", "idea", "developer"];
export const now = () => Math.floor(Date.now() / 1000);

export class Fail extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

/* ---------- small helpers ---------- */
export const cookie = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
export function readCookie(req, name) {
  for (const part of (req.headers.get("Cookie") || "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}
export function json(data, status = 200, cookies = []) {
  const h = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(JSON.stringify(data), { status, headers: h });
}
export function redirect(to, cookies = []) {
  const h = new Headers({ Location: to, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers: h });
}
// Only our own pages may change anything.
export function checkOrigin(req, url) { if (req.headers.get("Origin") !== url.origin) throw new Fail(403, "bad_origin"); }
export async function body(req, url) {
  checkOrigin(req, url);
  if (!(req.headers.get("Content-Type") || "").startsWith("application/json")) throw new Fail(415, "bad_type");
  const text = await req.text();
  if (text.length > 12000) throw new Fail(413, "too_long");
  let data;
  try { data = JSON.parse(text); } catch { throw new Fail(400, "bad_json"); }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Fail(400, "bad_json");
  return data;
}
export const str = (v) => (typeof v === "string" ? v.trim() : "");
export function cleanName(v) {
  const s = str(v).replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim();
  const n = [...s].length;
  if (n < 1 || n > 24) throw new Fail(400, "bad_name");
  return s;
}
export function cleanEmail(v) {
  const s = str(v).toLowerCase();
  if (s.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(s)) throw new Fail(400, "bad_email");
  return s;
}
export const cleanKey = (v) => { if (!/^[A-Za-z0-9_-]{43}$/.test(str(v))) throw new Fail(400, "bad_password"); return str(v); };

/* ---------- throttling ---------- */
export const ipOf = (req) => req.headers.get("CF-Connecting-IP") || "local";
export async function tooMany(db, key, max, seconds) {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM throttle WHERE key=? AND at>?").bind(await sha256(key), now() - seconds).first();
  return r.n >= max;
}
export async function hit(db, ...keys) {
  const at = now(), rows = await Promise.all(keys.map(sha256));
  await db.batch([
    ...rows.map((k) => db.prepare("INSERT INTO throttle(key,at) VALUES(?,?)").bind(k, at)),
    db.prepare("DELETE FROM throttle WHERE at<?").bind(at - DAY),
    db.prepare("DELETE FROM codes WHERE expires_at<?").bind(at),
  ]);
}

/* ---------- sessions ---------- */
export async function startSession(db, userId) {
  const token = random(), t = now();
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at<?").bind(t),
    db.prepare("INSERT INTO sessions(id,user_id,expires_at) VALUES(?,?,?)").bind(await sha256(token), userId, t + 30 * DAY),
  ]);
  return cookie(SESSION, token, 30 * DAY);
}
export async function currentUser(req, db) {
  const token = readCookie(req, SESSION);
  if (!token) return null;
  return db.prepare("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>?")
    .bind(await sha256(token), now()).first();
}
export async function mustUser(req, db) {
  const u = await currentUser(req, db);
  if (!u) throw new Fail(401, "signed_out");
  return u;
}
export const isAdmin = async (db, user) => !!(await db.prepare("SELECT 1 FROM owners WHERE user_id=?").bind(user.id).first());
