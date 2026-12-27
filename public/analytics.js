/* Google Analytics. Nothing is loaded from Google until the visitor says yes, and never on the
   pages that take a password (login, signup, reset) or on the private stats page. */
(function () {
  "use strict";
  var ID = ""; // Measurement ID, "G-…", from Google Analytics > Admin > Data streams. Empty = off.
  if (!/^G-[A-Z0-9]+$/.test(ID)) return;
  var W = {
    en: { ask: "Can we count your visit with Google Analytics? It uses cookies and helps us show that real people come here.", yes: "Yes, count me", no: "No thanks", is_yes: "Right now: your visits are counted.", is_no: "Right now: your visits are not counted.", more: "Privacy" },
    zh: { ask: "能用 Google Analytics 统计一下你的访问吗？它会用到 Cookie，帮我们证明来这里的是真人。", yes: "可以统计", no: "不用了", is_yes: "现在：会统计你的访问。", is_no: "现在：不统计你的访问。", more: "隐私说明" }
  };
  var root = document.documentElement, choice = null, bar = null;
  var from = new URLSearchParams(location.search); // read now: app.js tidies the address later
  function w(k) { return W[/^zh/.test(root.lang) ? "zh" : "en"][k]; }
  try { choice = localStorage.getItem("ds_count"); } catch (e) { }

  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    if (window.dataLayer) return;
    // Send only the path and campaign tags: account pages have a nickname in the title.
    var keep = new URLSearchParams();
    from.forEach(function (v, k) { if (/^utm_/.test(k)) keep.set(k, v); });
    var joined = document.body.dataset.page === "account" && from.get("ok") === "new", tags = keep.toString();
    window.dataLayer = [];
    gtag("js", new Date());
    gtag("config", ID, {
      page_title: location.pathname, page_location: location.origin + location.pathname + (tags ? "?" + tags : ""),
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    if (joined) gtag("event", "sign_up");
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(s);
  }
  function forget() {
    window["ga-disable-" + ID] = true;
    document.cookie.split(/;\s*/).forEach(function (c) {
      var n = c.split("=")[0]; if (!/^_ga/.test(n)) return;
      ["", "; Domain=" + location.hostname, "; Domain=." + location.hostname].forEach(function (d) { document.cookie = n + "=; Path=/; Max-Age=0" + d; });
    });
  }
  function choose(v) {
    var before = choice; choice = v;
    try { localStorage.setItem("ds_count", v); } catch (e) { }
    if (bar) { bar.remove(); bar = null; }
    if (v === "no") forget(); else if (before === "no" && window.dataLayer) location.reload(); else start();
    words();
  }
  function button(k, line) { var b = document.createElement("button"); b.type = "button"; b.dataset.w = k; if (line) b.className = "line"; b.addEventListener("click", function () { choose(k); }); return b; }
  function ask() {
    var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/analytics.css"; document.head.append(css);
    bar = document.createElement("section"); bar.className = "count-bar"; bar.setAttribute("aria-label", "Google Analytics");
    var p = document.createElement("p"), s = document.createElement("span"), a = document.createElement("a");
    s.dataset.w = "ask"; a.dataset.w = "more"; a.href = "/privacy"; p.append(s, " ", a);
    bar.append(p, button("no", true), button("yes", true)); document.body.append(bar);
  }
  function words() {
    document.querySelectorAll("[data-w]").forEach(function (el) { el.textContent = w(el.dataset.w); });
    document.querySelectorAll("[data-count-state]").forEach(function (el) { el.textContent = w(choice === "yes" ? "is_yes" : "is_no"); });
  }

  if (choice === "yes") start(); else if (choice !== "no") ask();
  // The privacy page has the same two buttons, so a choice can be changed later.
  document.querySelectorAll("[data-count]").forEach(function (box) {
    var now = document.createElement("p"); now.dataset.countState = ""; now.setAttribute("role", "status");
    var row = document.createElement("div"); row.className = "count-row"; row.append(button("yes", true), button("no", true)); box.append(now, row);
  });
  words();
  new MutationObserver(words).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
