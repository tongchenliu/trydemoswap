// Lets a developer's own AI (ChatGPT, Claude, Cursor and others) hand in a game.
// The AI only drops off a draft and gets back a secret link. Nothing is published here: the developer
// opens the link, signs in, looks the game over and presses publish on the normal upload page.
// So no account key is ever given to an AI, and an AI that is tricked can't publish or change anything.
import { Fail, DAY, now, json, body, str, ipOf, tooMany, hit, mustUser } from "./base.js";
import { random, sha256 } from "./crypto.js";
import { TAGS, goodPath } from "./games.js";

const MB = 1048576;
const MAX = { zip: 95 * MB, json: 4 * MB, files: 200, cover: 8 * MB, all: 1400 * MB, days: 2 }; // 95 MB: Cloudflare's limit for one request
const cut = (v, n) => [...str(v).replace(/[^\S\n]+/g, " ").replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" ? c : ""))].slice(0, n).join("").trim();
const keyOf = async (secret) => { if (!/^[\w-]{24}$/.test(secret || "")) throw new Fail(404, "no_draft"); return sha256("draft:" + secret); };

/* ---------- what an AI is told when something is wrong ---------- */
class Problem extends Error {}
const no = (s) => { throw new Problem(s); };
const WHY = {
  empty: "Nothing to upload. Send the game as `files`, `zip` or `zip_url`.",
  type: "That isn't a .zip or an .html file. Zip the web build (index.html and everything it needs) and send that. Not .rar or .7z.",
  big: "The game is too big for this way in (95 MB zipped). Ask the developer to upload it at https://trydemoswap.com/upload, which takes up to 300 MB unpacked.",
  index: "There is no .html page in it. Send the web export of the game, starting from index.html.",
  windows: "This looks like a Windows, Mac or phone version. DemoSwap runs games in the browser, so export the game for web (HTML5) and send that.",
  project: "This looks like the source project, not the exported game. Don't send source code. Export the game for web and send only the result.",
  count: "Too many files. The limit is 1,000 in a zip.",
  slow: "Too many uploads for now. Try again later, or upload at https://trydemoswap.com/upload.",
  off: "Uploads are closed at the moment. Try again later.",
};

/* ---------- a quick look inside, so the AI can fix mistakes right away ---------- */
function look(paths) {
  const depth = (p) => p.split("/").length;
  if (paths.some((p) => /\.uproject$|(^|\/)project\.godot$|(^|\/)ProjectSettings\/|\.(unity|blend|cs|cpp|uasset)$/i.test(p))) no(WHY.project);
  const pages = paths.filter((p) => /\.html?$/i.test(p)).sort((a, b) => depth(a) - depth(b));
  if (!pages.length) no(paths.some((p) => /\.(exe|apk|app|dmg|dll|ipa)$/i.test(p)) ? WHY.windows : WHY.index);
  const index = pages.find((p) => /(^|\/)index\.html?$/i.test(p));
  if (!index && pages.filter((p) => depth(p) === depth(pages[0])).length > 1) no("Several .html files and none is called index.html. Name the first page index.html.");
  if (paths.length > 1000) no(WHY.count);
  const bad = paths.find((p) => !goodPath(p));
  if (bad) no(`"${bad.slice(0, 120)}" can't be in the game: that file type or name isn't accepted.`);
  return index || pages[0];
}
// Reads only the list at the end of the zip.
async function zipPaths(env, key, size) {
  const read = async (from, length) => new Uint8Array(await (await env.GAMES.get(key, { range: { offset: from, length } })).arrayBuffer());
  const from = Math.max(0, size - 65557), tail = await read(from, size - from), t = new DataView(tail.buffer);
  let at = tail.length - 22; while (at >= 0 && t.getUint32(at, true) !== 0x06054b50) at--;
  if (at < 0) no("The zip is damaged or cut off. Make it again and send the whole file.");
  const count = t.getUint16(at + 10, true), length = t.getUint32(at + 12, true), start = t.getUint32(at + 16, true);
  if (count > 4000) no(WHY.count);
  if (length > 2 * MB || start + length > size) no("The zip can't be read. Make a plain .zip without a password.");
  const list = start >= from ? tail.subarray(start - from, start - from + length) : await read(start, length), d = new DataView(list.buffer, list.byteOffset, list.length), out = [];
  for (let i = 0, p = 0; i < count; i++) {
    if (p + 46 > length || d.getUint32(p, true) !== 0x02014b50) no("The zip can't be read. Make a plain .zip without a password.");
    if (d.getUint16(p + 8, true) & 1) no("The zip has a password. Make one without a password.");
    const n = d.getUint16(p + 28, true), name = new TextDecoder().decode(list.subarray(p + 46, p + 46 + n)).replace(/\\/g, "/").replace(/^\.?\/+/, "");
    p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    if (name && !name.endsWith("/") && !/(^|\/)(__MACOSX\/|\.|Thumbs\.db$|desktop\.ini$)/i.test(name)) out.push(name);
  }
  return out;
}
const CDN = /^(https?:)?\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|code\.jquery\.com|fonts\.(googleapis|gstatic)\.com)\//;
function textNotes(files, index) {
  const notes = [], root = index.slice(0, index.lastIndexOf("/") + 1), has = new Set(files.map((f) => f.path));
  for (const f of files) {
    if (!/\.html?$/i.test(f.path) || f.encoding === "base64") continue;
    for (const m of f.content.matchAll(/<(?:script|img|audio|video|source|link)\b[^>]*?\s(?:src|href)\s*=\s*["']([^"'<>{}]+)["']/gi)) {
      const ref = m[1].trim();
      if (/^(data|blob|javascript|about):|^#/i.test(ref) || CDN.test(ref)) continue;
      if (/^(https?:)?\/\//i.test(ref)) { notes.push(`${f.path} loads ${ref.slice(0, 120)}, which is blocked. Put that file in the game.`); continue; }
      let path; try { path = decodeURIComponent(new URL(ref, "http://x/" + (ref.startsWith("/") ? root : f.path)).pathname.slice(1)); } catch { continue; }
      if (ref.startsWith("/")) path = root + path;
      if (path && !path.endsWith("/") && !has.has(path)) notes.push(`${f.path} uses "${ref.slice(0, 120)}", but that file wasn't sent.`);
    }
  }
  return [...new Set(notes)].slice(0, 12);
}

/* ---------- saving a draft ---------- */
export const sweep = (env) => clean(env, "created_at<?", now() - MAX.days * DAY); // also runs once a day
async function clean(env, where, ...values) {
  const old = await env.DB.prepare(`SELECT id FROM drafts WHERE ${where} LIMIT 20`).bind(...values).all();
  for (const o of old.results) {
    await env.GAMES.delete([`draft/${o.id}/game`, `draft/${o.id}/cover`]);
    await env.DB.prepare("DELETE FROM drafts WHERE id=?").bind(o.id).run();
  }
}
async function allowed(req, env) {
  if (!env.GAMES || !env.PLAY_ORIGIN) no(WHY.off);
  // ChatGPT and Claude call from shared addresses, so one address may do a fair number.
  const who = "draft:" + ipOf(req);
  if ((await tooMany(env.DB, who, 60, DAY)) || (await tooMany(env.DB, "draft:all", 400, DAY))) no(WHY.slow);
  await hit(env.DB, who, "draft:all");
  await sweep(env);
}
function details(d) {
  const tags = (Array.isArray(d.tags) ? d.tags : str(d.tags).split(",")).map((t) => str(t).toLowerCase()).filter((t) => TAGS.includes(t));
  const yes = (v) => v === true || v === "1" || v === "true", game = Number(d.game_number);
  return { title: cut(d.title, 40), tagline: cut(d.tagline, 80), about: cut(d.about, 3000), controls: cut(d.controls, 600), tags: [...new Set(tags)].slice(0, 4), phone: yes(d.phone), threads: yes(d.threads), game: Number.isInteger(game) && game > 0 && game < 1e9 ? game : null };
}
const room = (env, id, more) => env.DB.prepare("UPDATE drafts SET bytes=bytes+?1 WHERE id=?2 AND (SELECT SUM(bytes) FROM drafts)+?1<=?3").bind(more, id, MAX.all).run().then((r) => { if (!r.meta.changes) no(WHY.off); });
const sized = (r, max) => { // the length is only right when nothing is packed on the way
  const n = r.headers.get("Content-Encoding") ? NaN : Number(r.headers.get("Content-Length") ?? NaN);
  if (n > max) no(max === MAX.cover ? "The cover picture is over 8 MB." : WHY.big);
  return Number.isInteger(n) && n > 0 ? n : null;
};
async function store(env, id, name, source, max) {
  const size = sized(source, max), key = `draft/${id}/${name}`;
  if (size) { await room(env, id, size); await env.GAMES.put(key, source.body); return size; }
  const b = await take(source, Math.min(max, 25 * MB)); if (!b.length) no(WHY.empty);
  await room(env, id, b.length); await env.GAMES.put(key, b); return b.length;
}
// Reads a file whose length wasn't announced, and stops as soon as it gets too long.
async function take(source, max) {
  const parts = []; let n = 0;
  if (source.body) for await (const c of source.body) { n += c.length; if (n > max) no(WHY.big); parts.push(c); }
  const b = new Uint8Array(n); let at = 0; for (const c of parts) { b.set(c, at); at += c.length; }
  return b;
}
async function fetched(link, what) {
  let u; try { u = new URL(link); } catch { no(`The ${what} link isn't a web address.`); }
  if (u.protocol !== "https:" || u.port || u.username || /(^|\.)trydemoswap\.com$/i.test(u.hostname)) no(`The ${what} link has to be a public https address.`);
  let r; try { r = await fetch(u.href, { headers: { "Accept-Encoding": "identity" }, redirect: "follow", signal: AbortSignal.timeout(60000) }); } catch { no(`The ${what} couldn't be downloaded from that link.`); }
  if (!r.ok || !r.body) no(`The ${what} couldn't be downloaded: the link answered ${r.status}.`);
  return r;
}
const isPicture = (b) => (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57);
async function storeCover(env, id, source) {
  await store(env, id, "cover", source, MAX.cover);
  const b = new Uint8Array(await (await env.GAMES.get(`draft/${id}/cover`, { range: { offset: 0, length: 12 } })).arrayBuffer());
  if (!isPicture(b)) { await env.GAMES.delete(`draft/${id}/cover`); no("The cover has to be a JPG, PNG or WebP picture."); }
  await env.DB.prepare("UPDATE drafts SET cover=1 WHERE id=?").bind(id).run();
}

// source: { files } or { get: async () => Response-like } for a zip or a single html page
async function drop(req, env, d, source, cover) {
  await allowed(req, env);
  const secret = random(18), id = await keyOf(secret), key = `draft/${id}/game`, notes = [], info = details(d);
  let kind = "zip", paths, size;
  await env.DB.prepare("INSERT INTO drafts(id,kind,bytes,data,created_at) VALUES(?,?,0,?,?)").bind(id, kind, JSON.stringify(info), now()).run();
  try {
    if (source.files) {
      const index = look(source.files.map((f) => f.path)), text = new TextEncoder().encode(JSON.stringify(source.files));
      kind = "files"; paths = source.files.length; size = text.length; notes.push(...textNotes(source.files, index));
      await room(env, id, size); await env.GAMES.put(key, text);
    } else {
      size = await store(env, id, "game", await source.get(), MAX.zip);
      const b = new Uint8Array(await (await env.GAMES.get(key, { range: { offset: 0, length: Math.min(size, 64) } })).arrayBuffer());
      if (b[0] === 0x50 && b[1] === 0x4b) { const list = await zipPaths(env, key, size); look(list); paths = list.length; if (size > 50 * MB) notes.push("Players download the whole game before it starts. Under 50 MB is best."); }
      else if (/^\ufeff?\s*<(!doctype html|html|head|body|!--|script|meta|canvas|title)/i.test(new TextDecoder().decode(b))) { kind = "html"; paths = 1; }
      else no(WHY.type);
    }
    if (kind !== "zip") await env.DB.prepare("UPDATE drafts SET kind=? WHERE id=?").bind(kind, id).run();
  } catch (e) { await clean(env, "id=?", id); throw e; }
  if (cover) try { await storeCover(env, id, await cover()); } catch (e) { if (!(e instanceof Problem)) throw e; notes.push(e.message + " The developer can choose a picture on the page."); }
  return { secret, files: paths, bytes: size, notes };
}
function fromText(list) {
  if (!Array.isArray(list) || !list.length) no(WHY.empty);
  if (list.length > MAX.files) no(`Too many files to send as text. The limit is ${MAX.files}. Send a .zip instead.`);
  const seen = new Set();
  return list.map((f) => {
    const path = str(f?.path).replace(/\\/g, "/").replace(/^\.?\/+/, "");
    if (!path || typeof f.content !== "string") no("Every file needs a `path` and its `content`.");
    if (seen.has(path)) no(`"${path.slice(0, 120)}" was sent twice.`); seen.add(path);
    if (f.encoding === "base64" && !/^[A-Za-z0-9+/\s]*={0,2}\s*$/.test(f.content)) no(`"${path.slice(0, 120)}" isn't valid base64.`);
    return { path, content: f.content, ...(f.encoding === "base64" && { encoding: "base64" }) };
  });
}

/* ---------- plain web address for coding tools: curl -T game.zip "https://trydemoswap.com/api/ai/upload?title=..." ---------- */
async function direct(req, url, env) {
  const q = Object.fromEntries(url.searchParams), m = /^\/api\/ai\/cover\/([\w-]{24})$/.exec(url.pathname);
  if (!m && url.pathname !== "/api/ai/upload") return json({ error: "This upload link isn't complete." }, 404);
  try {
    if (m) {
      const id = await keyOf(m[1]);
      if (!(await env.DB.prepare("SELECT 1 FROM drafts WHERE id=? AND cover=0").bind(id).first())) return json({ error: "This upload link has expired, or it already has a cover." }, 404);
      await storeCover(env, id, req); return json({ ok: true });
    }
    if (!req.body) no(WHY.empty);
    const r = await drop(req, env, q, { get: async () => req });
    return json({ link: `${url.origin}/upload?draft=${r.secret}`, cover_url: `${url.origin}/api/ai/cover/${r.secret}`, files: r.files, notes: r.notes, next: "Give `link` to the developer. They open it, sign in, check the game and press publish. It works for 2 days. Nothing is public before that. Optional: send a 16:9 cover picture first with curl -T cover.png <cover_url>." });
  } catch (e) { if (!(e instanceof Problem)) throw e; return json({ error: e.message }, 400); }
}

/* ---------- MCP ---------- */
const INFO = { name: "demoswap", title: "DemoSwap", version: "1.0.0", websiteUrl: "https://trydemoswap.com", icons: [{ src: "https://trydemoswap.com/apple-touch-icon.png", mimeType: "image/png" }] };
const ABOUT = "DemoSwap (trydemoswap.com) is a free site where developers put playable web builds of unfinished games and players try them in the browser. When the user wants their game on DemoSwap, call upload_game with a .zip of the web export or the game's files as text, starting from index.html. It returns a private link. Give that link to the user: they open it, sign in, check the game and publish it themselves. Nothing is public before that.";
const RULES = `Upload rules for DemoSwap

What to send: the web (HTML5) build of the game, starting from index.html, with everything it needs. A .zip, a single .html file, or text files. Never the source project.
Size: up to 95 MB zipped through here, best under 50 MB. Bigger games (up to 300 MB unpacked, 1,000 files) go through https://trydemoswap.com/upload.
Names: upper and lower case must match the code exactly.
Internet: the game can't reach other sites or its own server. Allowed: jsDelivr, cdnjs, unpkg, jQuery and Google Fonts. Put every other file in the game.
Saving with localStorage works. Pop-ups, downloads, camera and microphone don't.
Cover: a 16:9 JPG or PNG, best at 1280 x 720. If the developer has none, offer to make one.

Exports
Unity: Build Profiles, Web, Build. Zip index.html, Build and TemplateData. HDRP can't run on the web.
Godot 4: Compatibility renderer, export preset Web, file name index.html, Thread Support off. C# projects can't be exported to the web yet.
GameMaker, Construct, RPG Maker: export for HTML5 or web browsers.
Phaser, three.js and others: run the build and zip what is inside dist.
Games you write yourself: one index.html with the script inside it is fine. Make it fit any window size, and add touch controls if it should work on phones.

Types (pick 1 to 4): ${TAGS.join(", ")}

Full page: https://trydemoswap.com/format`;
const FILE = (description) => ({ type: "object", description, properties: { download_url: { type: "string", description: "Temporary download address" }, file_id: { type: "string" }, mime_type: { type: "string" }, file_name: { type: "string" } }, required: ["download_url", "file_id"] });
const open = [{ type: "noauth" }];
const TOOLS = [
  { name: "upload_rules", title: "Read DemoSwap's upload rules", description: "Use this before making or exporting a web game for DemoSwap: what the files must look like, size limits, export steps for Unity, Godot and other engines, and the list of game types.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: { title: "Read DemoSwap's upload rules", readOnlyHint: true, destructiveHint: false, openWorldHint: false }, securitySchemes: open, _meta: { securitySchemes: open } },
  { name: "upload_game", title: "Send a game to DemoSwap", description: "Use this when the user wants to put a web game they made on DemoSwap, or replace the version that is there. Send the game in exactly one way: `zip` (an attached or generated .zip or .html file), `zip_url` (a public https link to one), or `files` (text files, best for small games). Returns a private link that the user must open to check and publish the game. Nothing is public before that. Only for games the user made or may share.",
    inputSchema: { type: "object", required: ["title", "tagline", "tags"], additionalProperties: false, properties: {
      title: { type: "string", description: "Name of the game, up to 40 characters" },
      tagline: { type: "string", description: "One plain line about what you do in it, up to 80 characters" },
      tags: { type: "array", items: { type: "string", enum: TAGS }, minItems: 1, maxItems: 4, description: "1 to 4 types" },
      controls: { type: "string", description: "How to play, for example: arrow keys to move, space to jump" },
      about: { type: "string", description: "Longer description, optional" },
      phone: { type: "boolean", description: "True only if it can be played by touch" },
      threads: { type: "boolean", description: "True only if the build needs SharedArrayBuffer (Unreal, or threads turned on in Unity or Godot)" },
      zip: FILE("The web build as a .zip, or one .html file"),
      zip_url: { type: "string", description: "Public https link to the .zip or .html file" },
      files: { type: "array", description: "The game as files. Paths are relative and start from index.html.", items: { type: "object", required: ["path", "content"], additionalProperties: false, properties: { path: { type: "string", description: "For example index.html or js/game.js" }, content: { type: "string", description: "The whole file" }, encoding: { type: "string", enum: ["text", "base64"], description: "base64 for pictures and sounds. Default: text" } } } },
      cover: FILE("Cover picture, 16:9 JPG or PNG, optional"),
      game_number: { type: "integer", description: "Only to replace a game that is already on DemoSwap: its number, as in trydemoswap.com/g/1001" },
    } },
    annotations: { title: "Send a game to DemoSwap", readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }, securitySchemes: open,
    _meta: { securitySchemes: open, "openai/fileParams": ["zip", "cover"], "openai/toolInvocation/invoking": "Sending the game", "openai/toolInvocation/invoked": "Game sent" } },
];
async function call(req, url, env, name, a) {
  if (name === "upload_rules") return { content: [{ type: "text", text: RULES }] };
  try {
    if (!a || typeof a !== "object") no(WHY.empty);
    const ways = [a.zip, a.zip_url, a.files].filter((x) => x && (!Array.isArray(x) || x.length));
    if (!ways.length) no(WHY.empty);
    if (ways.length > 1) no("Send the game in one way only: `zip`, `zip_url` or `files`.");
    if (!cut(a.title, 40)) no("The game needs a title.");
    const link = str(a.zip?.download_url) || str(a.zip_url), cover = str(a.cover?.download_url);
    const r = await drop(req, env, a, a.files?.length ? { files: fromText(a.files) } : { get: () => fetched(link, "game") }, cover && (() => fetched(cover, "cover")));
    const page = `${url.origin}/upload?draft=${r.secret}`, mb = Math.max(0.1, r.bytes / MB).toFixed(1);
    const text = [`The game reached DemoSwap (${r.files} ${r.files === 1 ? "file" : "files"}, ${mb} MB). It isn't public yet.`, `Give the user this link, in full: ${page}`, "They open it, sign in to DemoSwap, check the game and press the publish button at the bottom. The link works for 2 days and is only for them.", ...(r.notes.length ? ["Worth fixing first. If you can, correct it and call upload_game again:", ...r.notes.map((n) => "- " + n)] : [])].join("\n");
    return { content: [{ type: "text", text }], structuredContent: { link: page, files: r.files, megabytes: Number(mb), problems: r.notes } };
  } catch (e) {
    if (!(e instanceof Problem)) { console.error("mcp", e?.stack || e); return { content: [{ type: "text", text: "Something went wrong on DemoSwap's side. Try once more, or upload at https://trydemoswap.com/upload." }], isError: true }; }
    return { content: [{ type: "text", text: e.message }], isError: true };
  }
}

const NEW = "2026-07-28", OLD = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"], P = "io.modelcontextprotocol/";
const plain = (v) => { const m = /^=\?base64\?(.*)\?=$/.exec(v || ""); try { return m ? new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))) : v; } catch { return null; } };
// Anyone may call this address from anywhere: it uses no cookies and knows nothing about who is signed in.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id", "Access-Control-Max-Age": "86400" };
export async function mcp(req, url, env) {
  const send = (data, status = 200) => new Response(data && JSON.stringify(data), { status, headers: { ...CORS, ...(data && { "Content-Type": "application/json" }), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (req.method === "OPTIONS") return send(null, 204);
  // A person who opens the address in a browser gets the instructions.
  if (req.method === "GET" && /text\/html/.test(req.headers.get("Accept") || "")) return Response.redirect(url.origin + "/ai", 302);
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
  const wrong = (id, code, message, status = 400, data) => send({ jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data && { data }) } }, status);
  if (Number(req.headers.get("Content-Length")) > MAX.json) return wrong(null, -32600, "Too big. Send large games as a .zip.", 413);
  let m; try { const b = await take(req, MAX.json); m = JSON.parse(new TextDecoder().decode(b)); } catch (e) { return e instanceof Problem ? wrong(null, -32600, "Too big. Send large games as a .zip.", 413) : wrong(null, -32700, "Parse error"); }
  if (!m || typeof m !== "object" || Array.isArray(m) || m.jsonrpc !== "2.0" || typeof m.method !== "string") return wrong(m?.id, -32600, "Invalid request");
  if (m.id === undefined || m.id === null) return send(null, 202);
  const params = m.params && typeof m.params === "object" ? m.params : {}, said = params._meta?.[P + "protocolVersion"], head = req.headers.get("MCP-Protocol-Version");
  const other = (v) => wrong(m.id, -32022, "Unsupported protocol version", 400, { supported: [NEW, ...OLD], requested: String(v).slice(0, 40) });
  if (said !== undefined || head === NEW) { // the newer kind of client says everything in each request
    if (said !== head) return wrong(m.id, -32020, "Header mismatch: MCP-Protocol-Version");
    if (said !== NEW) return other(said);
    if (req.headers.get("Mcp-Method") !== m.method) return wrong(m.id, -32020, "Header mismatch: Mcp-Method");
    if (m.method === "tools/call" && plain(req.headers.get("Mcp-Name")) !== params.name) return wrong(m.id, -32020, "Header mismatch: Mcp-Name");
  } else if (head && !OLD.includes(head)) return other(head);
  const modern = said === NEW, done = (result, keep) => send({ jsonrpc: "2.0", id: m.id, result: modern ? { resultType: "complete", ...result, ...(keep && { ttlMs: 3600000, cacheScope: "public" }), _meta: { [P + "serverInfo"]: INFO } } : result });
  if (m.method === "server/discover") return done({ supportedVersions: [NEW, ...OLD], capabilities: { tools: {} }, instructions: ABOUT }, true);
  if (m.method === "tools/list") return done({ tools: TOOLS }, true);
  if (m.method === "tools/call") return TOOLS.some((t) => t.name === params.name) ? done(await call(req, url, env, params.name, params.arguments)) : wrong(m.id, -32602, "Unknown tool", modern ? 400 : 200);
  if (!modern && m.method === "initialize") return done({ protocolVersion: OLD.includes(params.protocolVersion) ? params.protocolVersion : OLD[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: ABOUT });
  if (!modern && m.method === "ping") return done({});
  return wrong(m.id, -32601, "Method not found", modern ? 404 : 200);
}

/* ---------- the developer opens the link ---------- */
export async function ai(req, url, env) {
  const p = url.pathname;
  if (p.startsWith("/api/ai/") && (req.method === "PUT" || req.method === "POST") && (p === "/api/ai/upload" || p.startsWith("/api/ai/cover/"))) return direct(req, url, env);
  const x = /^\/api\/drafts\/([\w-]{24})(?:\/(game|cover|done))?$/.exec(p); if (!x) return null;
  const id = await keyOf(x[1]);
  if (x[2] === "done" && req.method === "POST") { await body(req, url); await mustUser(req, env.DB); await clean(env, "id=?", id); return json({ ok: true }); }
  if (req.method !== "GET") return null;
  await mustUser(req, env.DB);
  const d = await env.DB.prepare("SELECT * FROM drafts WHERE id=? AND created_at>=?").bind(id, now() - MAX.days * DAY).first();
  if (!d) throw new Fail(404, "no_draft");
  if (!x[2]) return json({ kind: d.kind, bytes: d.bytes, cover: !!d.cover, ...JSON.parse(d.data) });
  // Only our own page may fetch the file, so this can't be used to hand out downloads.
  if (req.headers.get("X-DS") !== "1") throw new Fail(403, "bad_origin");
  const o = await env.GAMES.get(`draft/${id}/${x[2]}`); if (!o) throw new Fail(404, "no_draft");
  return new Response(o.body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": "attachment", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
}
