// Serves uploaded game files on their own address, inside a tight box: a game can draw, make sound and
// save progress, but it can't reach other sites, open pop-ups, start downloads or see DemoSwap accounts.
const TYPES = {
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", map: "application/json", wasm: "application/wasm", txt: "text/plain; charset=utf-8", xml: "text/xml", csv: "text/plain; charset=utf-8",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", svg: "image/svg+xml", ico: "image/x-icon", bmp: "image/bmp",
  mp3: "audio/mpeg", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4", aac: "audio/aac", flac: "audio/flac", mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf", glb: "model/gltf-binary", gltf: "model/gltf+json",
};
const CDN = "https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com https://code.jquery.com";
const csp = (main) => `default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: ${CDN}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com ${CDN}; font-src 'self' data: https://fonts.gstatic.com ${CDN}; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors ${main}`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), main = env.MAIN_ORIGIN, no = (status) => new Response(status === 404 ? "Not found" : "Not allowed", { status, headers: { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" } });
    if (req.method !== "GET" && req.method !== "HEAD") return no(405);
    let path; try { path = decodeURIComponent(url.pathname); } catch { return no(404); }
    const m = /^\/(\d{1,9})\/([st][\w-]{16})\/(.*)$/s.exec(path);
    // Opened on its own instead of inside the game page: go to the game page.
    if (req.headers.get("Sec-Fetch-Dest") === "document") return Response.redirect(m ? `${main}/g/${m[1]}` : main, 302);
    if (!m || req.headers.get("Service-Worker")) return no(m ? 403 : 404);
    const file = m[3] || "index.html", key = `g/${m[1]}/${m[2]}/${file}`;
    const o = await env.GAMES.get(key, { range: req.headers, onlyIf: req.headers });
    if (!o) return no(404);
    const h = new Headers({ ETag: o.httpEtag, "Accept-Ranges": "bytes", "Cache-Control": /\.html?$/i.test(file) ? "no-cache" : "private, max-age=86400", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Origin-Agent-Cluster": "?1", "Cross-Origin-Resource-Policy": "cross-origin", "X-Robots-Tag": "noindex", "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), display-capture=()", "Content-Security-Policy": csp(main) });
    if (m[2][0] === "t") h.set("Cross-Origin-Embedder-Policy", "require-corp");
    const packed = /\.(br|gz)$/i.exec(file), ext = (packed ? file.slice(0, -3) : file).split(".").pop().toLowerCase();
    h.set("Content-Type", TYPES[ext] || "application/octet-stream");
    if (packed) h.set("Content-Encoding", packed[1].toLowerCase() === "br" ? "br" : "gzip");
    if (!("body" in o) || !o.body) return new Response(null, { status: 304, headers: h });
    let status = 200;
    if (req.headers.get("Range") && o.range && !packed) {
      const from = o.range.offset ?? o.size - o.range.suffix, len = o.range.length ?? o.size - from;
      h.set("Content-Range", `bytes ${from}-${from + len - 1}/${o.size}`); h.set("Content-Length", String(len)); status = 206;
    } else if (!packed) h.set("Content-Length", String(o.size));
    return new Response(req.method === "HEAD" ? null : o.body, { status, headers: h, encodeBody: packed ? "manual" : "automatic" });
  },
};
