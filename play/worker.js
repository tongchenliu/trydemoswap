// Serves uploaded game files on their own address, inside a tight box: a game can draw, make sound and
// save progress, but it can't reach other sites, open pop-ups, start downloads or see DemoSwap accounts.
// Each copy of a game has its own address: https://<build>-<game number>.trydemoswap.com/
const TYPES = {
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", map: "application/json", wasm: "application/wasm", txt: "text/plain; charset=utf-8", xml: "text/xml", csv: "text/plain; charset=utf-8",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", svg: "image/svg+xml", ico: "image/x-icon", bmp: "image/bmp",
  mp3: "audio/mpeg", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4", aac: "audio/aac", flac: "audio/flac", mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf", glb: "model/gltf-binary", gltf: "model/gltf+json",
};
const CDN = "https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com https://code.jquery.com";
const csp = (main, live) => "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: " + CDN + "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com " + CDN + "; font-src 'self' data: https://fonts.gstatic.com " + CDN + "; connect-src 'self' data: blob:" + (live ? " " + live : "") + "; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors " + main;


// Added only when the developer opens their own game: tells the game page what went wrong, so it can list it.
const REPORT = [
  '<script>(function(){var seen={};function tell(kind,what){what=String(what||"").slice(0,300);var k=kind+what;if(!what||seen[k]||Object.keys(seen).length>40)return;seen[k]=1;parent.postMessage({ds:"check",kind:kind,what:what},"MAIN")}',
  'function name(u){try{u=new URL(u,location.href);return u.origin===location.origin?decodeURIComponent(u.pathname.slice(1)):u.href}catch(e){return u}}',
  'addEventListener("error",function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href))tell("file",name(t.src||t.href));else if(e.message)tell("error",e.message+(e.filename?" ("+name(e.filename)+":"+e.lineno+")":""))},true);',
  'addEventListener("unhandledrejection",function(e){var r=e.reason;tell("error",r&&r.message||r)});',
  'document.addEventListener("securitypolicyviolation",function(e){if(e.blockedURI&&/^(https?|wss?):/.test(e.blockedURI)&&name(e.blockedURI)===e.blockedURI)tell("outside",e.blockedURI);else if(/^(https?|wss?):/.test(e.blockedURI))try{tell("outside",new URL(e.blockedURI).origin)}catch(x){}});',
  'var f=window.fetch;window.fetch=function(u){var p=f.apply(this,arguments);p.then(function(r){if(r.status>=400)tell("file",name(r.url))},function(){});return p};',
  'var o=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(){this.addEventListener("load",function(){if(this.status>=400)tell("file",name(this.responseURL))});return o.apply(this,arguments)};',
  'addEventListener("load",function(){setTimeout(function(){parent.postMessage({ds:"check",kind:"loaded"},"MAIN")},2500)})})()</script>',
].join("\n");

// Two people play one game together: whatever one of them sends goes to the other. Nothing is stored and there
// is no chat. For now only for the games listed in ROOM_GAMES.
const roomsFor = (env, id) => !!env.ROOMS && String(env.ROOM_GAMES || "").split(",").includes(id);
export class Room {
  constructor(ctx) { this.ctx = ctx; this.sent = new WeakMap(); }
  here(not) { return this.ctx.getWebSockets().filter((w) => w !== not && w.readyState === 1); }
  async fetch(req) {
    const all = this.here(), make = new URL(req.url).searchParams.get("new") === "1", pair = new WebSocketPair(), client = pair[0], server = pair[1];
    const answer = new Response(null, { status: 101, webSocket: client });
    if (all.length >= 2 || (make && all.length)) { server.accept(); server.close(4001, "full"); return answer; }
    if (!make && !all.length) { server.accept(); server.close(4004, "none"); return answer; }
    const me = all.some((w) => w.deserializeAttachment().me === 0) ? 1 : 0;
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ me });
    server.send(JSON.stringify({ t: "in", me, n: all.length + 1 }));
    for (const w of all) w.send('{"t":"on"}');
    return answer;
  }
  webSocketMessage(ws, m) {
    const now = Date.now(), r = this.sent.get(ws) || { left: 90, at: now };
    r.left = Math.min(90, r.left + (now - r.at) * 0.03) - 1; r.at = now; this.sent.set(ws, r); // 30 a second
    if (typeof m !== "string" || m.length > 400 || m[0] !== "[" || r.left < 0) return ws.close(1008, "no");
    for (const w of this.here(ws)) w.send(m);
  }
  webSocketClose(ws) { for (const w of this.here(ws)) w.send('{"t":"off"}'); }
  webSocketError(ws) { this.webSocketClose(ws); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), main = env.MAIN_ORIGIN, no = (status) => new Response(status === 404 ? "Not found" : "Not allowed", { status, headers: { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
    const host = /^([st][0-9a-f]{20})-(\d{1,9})\./.exec(url.hostname);
    if (req.method !== "GET" && req.method !== "HEAD") return no(405);
    // Opened on its own instead of inside the game page: go to the game page.
    if (req.headers.get("Sec-Fetch-Dest") === "document") return Response.redirect(host ? main + "/g/" + host[2] : main, 302);
    if (!host) return no(404);
    const room = /^\/_room\/(\d{5})$/.exec(url.pathname);
    if (room) {
      if (!roomsFor(env, host[2])) return no(404);
      if (req.headers.get("Upgrade") !== "websocket" || req.headers.get("Origin") !== url.origin) return no(403);
      if (env.JOINS && !(await env.JOINS.limit({ key: req.headers.get("CF-Connecting-IP") || "local" })).success) return no(429);
      return env.ROOMS.get(env.ROOMS.idFromName(host[2] + ":" + room[1])).fetch(req);
    }
    if (req.headers.get("Service-Worker")) return no(403);
    let file; try { file = decodeURIComponent(url.pathname).slice(1); } catch { return no(404); }
    if (!file || file.endsWith("/")) file += "index.html";
    const check = file === "index.html" && url.searchParams.get("ds") === "check", key = "g/" + host[2] + "/" + host[1] + "/" + file;
    const o = await env.GAMES.get(key, check ? {} : { range: req.headers, onlyIf: req.headers });
    if (!o) return no(404);
    // no-transform: Cloudflare must not add its own visitor counter to someone's game.
    const h = new Headers({ ETag: o.httpEtag, "Accept-Ranges": "bytes", "Cache-Control": /\.html?$/i.test(file) ? "no-cache, no-transform" : "private, max-age=86400", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Origin-Agent-Cluster": "?1", "Cross-Origin-Resource-Policy": "cross-origin", "X-Robots-Tag": "noindex", "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), display-capture=()", "Content-Security-Policy": csp(main, roomsFor(env, host[2]) && "wss://" + url.hostname) });
    if (host[1][0] === "t") h.set("Cross-Origin-Embedder-Policy", "require-corp");
    const packed = /\.(br|gz)$/i.exec(file), ext = (packed ? file.slice(0, -3) : file).split(".").pop().toLowerCase();
    h.set("Content-Type", TYPES[ext] || "application/octet-stream");
    if (packed) h.set("Content-Encoding", packed[1].toLowerCase() === "br" ? "br" : "gzip");
    if (!("body" in o) || !o.body) return new Response(null, { status: 304, headers: h });
    if (check) {
      h.delete("ETag"); h.set("Cache-Control", "no-store, no-transform");
      const tag = REPORT.replaceAll("MAIN", main); let done = false;
      const add = { element(e) { if (!done) { done = true; e.tagName === "head" ? e.prepend(tag, { html: true }) : e.before(tag, { html: true }); } } };
      return new HTMLRewriter().on("head", add).on("script", add).transform(new Response(o.body, { headers: h }));
    }
    let status = 200;
    if (req.headers.get("Range") && o.range && !packed) {
      const from = o.range.offset ?? o.size - o.range.suffix, len = o.range.length ?? o.size - from;
      h.set("Content-Range", "bytes " + from + "-" + (from + len - 1) + "/" + o.size); h.set("Content-Length", String(len)); status = 206;
    } else if (!packed) h.set("Content-Length", String(o.size));
    return new Response(req.method === "HEAD" ? null : o.body, { status, headers: h, encodeBody: packed ? "manual" : "automatic" });
  },
};
