(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, DS = window.DS, t = DS.t;
  Object.assign(DS.words.en, {
    a_title: "Free assets for developers", a_sub: "3D models and character motions for your own game. They're free for developers who upload a game to DemoSwap.",
    a_search: "Search assets", a_empty: "Nothing matches. Try another word.", a_all: "Everything", a_model: "3D models", a_motion: "Character motions", a_count: "{n} assets",
    a_drag: "Drag to turn it", a_tap: "Tap to pause or play", a_format: "File", a_tris: "Triangles", a_size: "Real size", a_len: "Length", a_bones: "Skeleton", a_ue: "Unreal Engine 5 bone names",
    a_secs: "{n} seconds, 30 fps", a_scale: "Not to scale: resize it in your engine.", a_glass: "Comes white. Give it your engine's glass material.", a_nomesh: "Bones and motion only, no character model inside.",
    a_get: "Download", a_getting: "Downloading…", a_got: "Downloaded.", a_login: "Sign in to download", a_apply: "Tell us about your game", a_why_out: "You need an account first. Looking around is open to everyone.",
    a_why_dev: "Downloads open once your game is on DemoSwap. Uploading isn't open yet, so leave us a note and we'll get back to you.", a_agree: "By downloading, you agree to the terms below.",
    a_terms: "What you can do with it", a_t1: "Use it in your own games, free or paid, and change it as you like.", a_t2: "Put a demo of the game you use it in on DemoSwap when it's ready.", a_t3: "Don't resell it or share the files on their own.",
    a_close: "Close", e_not_developer: "Downloads are for developers with a game on DemoSwap.", e_assets_off: "Downloads aren't open yet.", e_not_found: "That asset isn't here any more."
  });
  Object.assign(DS.words.zh, {
    a_title: "给开发者的免费素材", a_sub: "可以直接用在你游戏里的 3D 模型和人物动作。在 DemoSwap 上传游戏的开发者免费使用。",
    a_search: "搜索素材", a_empty: "没有找到，换个词试试。", a_all: "全部", a_model: "3D 模型", a_motion: "人物动作", a_count: "{n} 个素材",
    a_drag: "左右拖动可以转着看", a_tap: "点一下暂停或继续", a_format: "文件", a_tris: "面数", a_size: "实际大小", a_len: "时长", a_bones: "骨骼", a_ue: "虚幻引擎 5 骨骼命名",
    a_secs: "{n} 秒，30 帧/秒", a_scale: "没有按真实大小制作，导入引擎后自己缩放一下。", a_glass: "默认是白色的，需要换上引擎里的玻璃材质。", a_nomesh: "只有骨骼和动作，不含人物模型。",
    a_get: "下载", a_getting: "正在下载…", a_got: "已下载。", a_login: "登录后下载", a_apply: "跟我们说说你的游戏", a_why_out: "下载需要先有账号，随便逛不用登录。",
    a_why_dev: "你的游戏上了 DemoSwap 就能下载。上传功能还没开放，先给我们留言，我们会联系你。", a_agree: "下载即表示同意下面的使用规则。",
    a_terms: "使用规则", a_t1: "可以用在自己的游戏里，免费或收费的都行，也可以随意修改。", a_t2: "用了素材的游戏，试玩版做好后要放到 DemoSwap 上。", a_t3: "不能转卖，也不能单独把素材文件发给别人。",
    a_close: "关闭", e_not_developer: "只有在 DemoSwap 有游戏的开发者才能下载。", e_assets_off: "下载还没开放。", e_not_found: "这个素材已经不在了。"
  });
  var data = null, me = null, cat = "", open = null, frame = 0, timer = 0;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function name(x) { return x[DS.lang()]; }
  function kind(x) { return x.ext === "fbx" ? "motion" : "model"; }
  function brief(x) { return x.sec ? t("a_secs", { n: x.sec }) : "GLB, " + x.mb + " MB"; }

  function drawCats() {
    var list = [], n = function (id) { return data.items.filter(function (x) { return !id || x.cat === id; }).length; };
    function add(id, label) { var b = el("button", "", label); b.type = "button"; b.append(el("span", "", n(id))); b.setAttribute("aria-pressed", String(cat === id)); b.addEventListener("click", function () { cat = id; drawCats(); drawItems(); }); list.push(b); }
    add("", t("a_all"));
    ["model", "motion"].forEach(function (k) { list.push(el("b", "", t("a_" + k))); data.cats.forEach(function (c) { if (c.kind === k) add(c.id, name(c)); }); });
    var left = $("cats").scrollLeft; $("cats").replaceChildren.apply($("cats"), list); $("cats").scrollLeft = left;
  }
  function drawItems() {
    var q = $("q").value.trim().toLowerCase(), total = 0;
    var groups = data.cats.filter(function (c) { return !cat || c.id === cat; }).map(function (c) {
      var hits = data.items.filter(function (x) { return x.cat === c.id && (!q || (x.zh + " " + x.en + " " + c.zh + " " + c.en).toLowerCase().indexOf(q) >= 0); });
      if (!hits.length) return null; total += hits.length;
      var g = el("section", "group"), ul = el("ul", "items"); g.append(el("h2", "", name(c)));
      hits.forEach(function (x) {
        var li = el("li"), b = el("button", "item"), i = new Image(360, 360); b.type = "button"; i.loading = "lazy"; i.alt = ""; i.src = "/files/" + x.id + ".webp";
        b.append(i, el("strong", "", name(x)), el("span", "", brief(x))); b.addEventListener("click", function () { show(x); }); li.append(b); ul.append(li);
      });
      g.append(ul); return g;
    }).filter(Boolean);
    $("groups").replaceChildren.apply($("groups"), groups); $("empty").hidden = total > 0; $("count").textContent = t("a_count", { n: total });
  }

  /* One picture holds every view: 24 around a model, or 48 steps of a motion. */
  function grid() { return kind(open) === "motion" ? [8, 6] : [6, 4]; }
  function paintFrame() { var g = grid(), c = frame % g[0], r = Math.floor(frame / g[0]); $("view").style.backgroundPosition = c / (g[0] - 1) * 100 + "% " + r / (g[1] - 1) * 100 + "%"; }
  function step(n) { var g = grid(), all = g[0] * g[1]; frame = ((frame + n) % all + all) % all; paintFrame(); }
  function play(on) { clearInterval(timer); timer = 0; if (on) timer = setInterval(function () { step(1); }, open.sec * 1000 / 48); }
  function show(x) {
    open = x; frame = 0; say(); var v = $("view"), g = grid();
    v.style.backgroundImage = "url(/files/" + x.id + ".turn.webp), url(/files/" + x.id + ".webp)"; v.style.backgroundSize = g[0] * 100 + "% " + g[1] * 100 + "%, 100% 100%";
    v.classList.toggle("turn", kind(x) === "model"); paintFrame(); drawSheet();
    if (!$("sheet").open) $("sheet").showModal(); $("sheet").scrollTop = 0;
    play(kind(x) === "motion" && !matchMedia("(prefers-reduced-motion:reduce)").matches);
    history.replaceState(null, "", "#" + x.id);
  }
  function drawSheet() {
    if (!open) return; var x = open, m = kind(x) === "motion", rows = [[t("a_format"), x.ext.toUpperCase() + ", " + x.mb + " MB"]];
    if (m) rows.push([t("a_len"), t("a_secs", { n: x.sec })], [t("a_bones"), t("a_ue")]);
    else { rows.push([t("a_tris"), x.tris.toLocaleString("en-US")]); if (x.cm) rows.push([t("a_size"), x.cm.join(" × ") + " cm"]); }
    $("dName").textContent = name(x); $("facts").replaceChildren.apply($("facts"), rows.reduce(function (a, r) { return a.concat(el("dt", "", r[0]), el("dd", "", r[1])); }, []));
    $("note").textContent = m ? t("a_nomesh") : [x.cm ? "" : t("a_scale"), x.glass ? t("a_glass") : ""].join(" ").trim();
    $("view").setAttribute("aria-label", name(x)); $("viewHint").textContent = t(m ? "a_tap" : "a_drag"); $("close").setAttribute("aria-label", t("a_close"));
    var ok = me && me.developer; $("get").hidden = !ok; $("go").hidden = !!ok; $("get").textContent = t("a_get");
    $("go").textContent = t(me ? "a_apply" : "a_login"); $("go").href = me ? "/feedback?topic=developer" : "/login";
    $("why").textContent = t(ok ? "a_agree" : me ? "a_why_dev" : "a_why_out");
    $("terms").replaceChildren(el("li", "", t("a_t1")), el("li", "", t("a_t2")), el("li", "", t("a_t3")));
  }
  function say(k, good) { var m = $("dMsg"); m.hidden = !k; m.className = "msg" + (good ? " good" : ""); m.textContent = k ? t(k) : ""; }
  function bytes(s) { return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); }); }
  $("get").addEventListener("click", async function () {
    var x = open, b = $("get"); say(); b.disabled = true; b.textContent = t("a_getting");
    try {
      var k = await DS.api("/api/assets/key", { id: x.id }), r;
      try { r = await fetch("/files/" + x.id + ".bin"); } catch (e) { throw new Error("offline"); }
      if (!r.ok) throw new Error("not_found");
      var buf = new Uint8Array(await r.arrayBuffer()), key = await crypto.subtle.importKey("raw", bytes(k.key), "AES-GCM", false, ["decrypt"]);
      var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12), additionalData: new TextEncoder().encode(x.id) }, key, buf.slice(12));
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([plain], { type: x.ext === "glb" ? "model/gltf-binary" : "application/octet-stream" })); a.download = "demoswap-" + x.id + "." + x.ext;
      document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      if (open === x) say("a_got", true);
    } catch (e) { if (open === x) say(DS.words.en["e_" + e.message] ? "e_" + e.message : "e_server"); }
    b.disabled = false; b.textContent = t("a_get");
  });
  var v = $("view"), from = null;
  v.addEventListener("pointerdown", function (e) { from = { x: e.clientX, f: frame }; if (kind(open) === "model") v.setPointerCapture(e.pointerId); });
  v.addEventListener("pointermove", function (e) { if (!from || kind(open) !== "model") return; frame = from.f; step(Math.round((e.clientX - from.x) / v.clientWidth * 24)); });
  ["pointerup", "pointercancel"].forEach(function (n) { v.addEventListener(n, function () { from = null; }); });
  v.addEventListener("click", function () { if (kind(open) === "motion") play(!timer); });
  v.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === " " && kind(open) === "motion") { e.preventDefault(); play(!timer); } });
  $("close").addEventListener("click", function () { $("sheet").close(); });
  $("sheet").addEventListener("click", function (e) { if (e.target === $("sheet")) $("sheet").close(); });
  $("sheet").addEventListener("close", function () { play(false); open = null; history.replaceState(null, "", location.pathname); });
  $("q").addEventListener("input", function () { if (data) drawItems(); });
  DS.onLang.push(function () { $("q").placeholder = t("a_search"); $("acct").textContent = me ? me.name : t("do_login"); if (data) { drawCats(); drawItems(); drawSheet(); } });
  DS.paint();
  DS.api("/api/me").then(function (r) { me = r.user; if (me) { $("acct").removeAttribute("data-t"); $("acct").href = "/account"; $("acct").textContent = me.name; } drawSheet(); }).catch(function () { });
  DS.api("/files/catalog.json").then(function (c) { data = c; DS.paint(); var x = c.items.find(function (i) { return "#" + i.id === location.hash; }); if (x) show(x); })
    .catch(function (e) { $("msg").hidden = false; $("msg").textContent = t(e.message === "offline" ? "e_offline" : "e_server"); });
})();
