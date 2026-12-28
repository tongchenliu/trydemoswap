(function () {
  "use strict";
  var T = {
    en: {
      t_signup: "Create your account", s_signup: "Play demos, give feedback, collect points for games.",
      t_login: "Welcome back", s_login: "Sign in to see your points and playtests.",
      t_reset: "Reset your password", s_reset: "Enter your email and we'll send you a 6-digit code.",
      t_code: "Check your email", s_code: "We sent a 6-digit code to {email}. It works for 10 minutes.",
      t_feedback: "Talk to us", s_feedback: "Found a bug, have an idea, or want to list your game? Write it here.",
      name: "Nickname", email: "Email", password: "Password", new_password: "New password", code: "6-digit code",
      show: "Show", hide: "Hide", pw_hint: "At least 8 characters.",
      do_signup: "Create account", do_login: "Sign in", do_code: "Send code", do_verify: "Confirm", do_reset: "Save new password",
      agree_a: "I agree that DemoSwap collects and uses my personal data as described in the", agree_link: "privacy notice", agree_b: ".", e_need_agree: "To create an account, first tick the box about your personal data.",
      busy: "One moment…", or_email: "or use email", steam: "Continue with Steam", google: "Continue with Google",
      have: "Already have an account?", none: "New here?", forgot: "Forgot password?", back_login: "Back to sign in",
      resend: "Send a new code", resend_in: "Send a new code in {n}s", resent: "New code sent.",
      topic: "What is it about?", tp_general: "General", tp_bug: "Something is broken", tp_idea: "An idea", tp_developer: "I want to list my game",
      message: "Your message", dev_hint: "What's the game called, how far along is it, and is there a link or a video we can look at?", reply_to: "Email for a reply (optional)", do_send: "Send", sent: "Sent. Thank you, we read every message.",
      signout: "Sign out", points: "Points", pts: "points", no_points: "No points yet. When a developer marks your feedback helpful, the points show up here.",
      logins: "Ways to sign in", linked: "Linked", link: "Link", not_linked: "Not linked", steam_why: "Needed to check playtime and receive keys",
      google_why: "Sign in with one click", email_pw: "Email and password", profile: "Profile", contact: "Contact email", login_email: "This is your sign-in email.",
      save: "Save", saved: "Saved.", linked_ok: "Linked.", danger: "Delete account", danger_s: "Removes your profile, points, sign-in methods and uploaded games for good. This can't be undone.",
      do_delete: "Delete my account", sure: "Delete your account and all your points for good?", yes_delete: "Yes, delete it", cancel: "Keep it",
      inbox: "Messages from visitors", inbox_none: "No messages yet.", since: "Member since {d}",
      f_privacy: "Privacy", f_feedback: "Feedback", home: "Home",
      e_bad_name: "Nickname needs 1 to 24 characters.", e_bad_email: "That email doesn't look right.", e_short: "Password needs at least 8 characters.",
      e_email_taken: "This email already has an account. Sign in instead.", e_wrong_login: "Email or password is wrong.",
      e_wrong_code: "That code isn't right. Check the email and try again.", e_code_expired: "This code has expired. Send a new one.",
      e_slow_down: "Too many tries. Wait a while, then try again.", e_mail_failed: "The email didn't go out. Try again in a minute.",
      e_mail_off: "Password reset isn't open yet. Send us a message and we'll help.", e_bad_message: "Write at least 5 characters.",
      e_cancelled: "Sign-in was cancelled.", e_expired: "That sign-in took too long. Try again.", e_steam_failed: "Steam didn't confirm the sign-in. Try again.",
      e_google_failed: "Google didn't confirm the sign-in. Try again.", e_google_off: "Google sign-in isn't open yet.",
      e_already_linked: "That account is already linked to another DemoSwap account.", e_signed_out: "You've been signed out. Sign in again.",
      t_stats: "DemoSwap in numbers", s_stats: "Counted live from our database. The owner's own account is left out.",
      st_users: "people signed up", st_week: "{n} new in the last 7 days", st_active: "active in the last 7 days", st_back: "came back on another day", st_messages: "messages received", st_dev: "from developers who want to list a game",
      st_new: "New sign-ups per day", st_new_s: "Last 30 days, New York time", st_none: "No sign-ups in the last 30 days yet.", st_table: "Show as a table", st_day: "Day", st_count: "Sign-ups",
      st_how: "How people sign in", st_how_s: "One person can use more than one.", st_email: "Email", st_play: "Games and playtests", st_games: "Games listed", st_plays: "Times a game was started", st_done: "Playtests finished with feedback", st_keys: "Games traded for points", st_soon: "Not open yet",
      st_share: "Show it to someone", st_share_s: "Anyone with the link sees these totals, never names or emails. They can't open your account.", st_make: "Create a link", st_copy: "Copy link", st_copied: "Link copied.", st_stop: "Turn the link off", st_stopped: "The link no longer works.",
      st_at: "Updated {d}", st_open: "See site stats", e_link_off: "This link has been turned off. Ask the person who sent it for a new one.", e_not_admin: "Only the site owner can open this page.",
      e_offline: "Can't reach DemoSwap. Check your connection and try again.", e_server: "Something broke on our side. Try again in a minute."
    },
    zh: {
      t_signup: "创建账号", s_signup: "试玩、写反馈、攒积分换游戏。",
      t_login: "欢迎回来", s_login: "登录后查看你的积分和试玩。",
      t_reset: "重设密码", s_reset: "填上你的邮箱，我们发一个 6 位验证码给你。",
      t_code: "去邮箱看一下", s_code: "我们给 {email} 发了一个 6 位验证码，10 分钟内有效。",
      t_feedback: "跟我们说", s_feedback: "发现问题、有想法，或者想上架你的游戏，都写在这里。",
      name: "昵称", email: "邮箱", password: "密码", new_password: "新密码", code: "6 位验证码",
      show: "显示", hide: "隐藏", pw_hint: "至少 8 个字符。",
      do_signup: "创建账号", do_login: "登录", do_code: "发送验证码", do_verify: "确认", do_reset: "保存新密码",
      agree_a: "我同意 DemoSwap 按照", agree_link: "隐私说明", agree_b: "收集和使用我的个人信息。", e_need_agree: "创建账号前，请先勾选同意个人信息那一项。",
      busy: "请稍等…", or_email: "或者用邮箱", steam: "用 Steam 继续", google: "用 Google 继续",
      have: "已经有账号了？", none: "还没有账号？", forgot: "忘记密码？", back_login: "回到登录",
      resend: "重新发送验证码", resend_in: "{n} 秒后可以重新发送", resent: "新的验证码已发送。",
      topic: "关于什么？", tp_general: "随便聊聊", tp_bug: "哪里坏了", tp_idea: "我有个想法", tp_developer: "我想上架我的游戏",
      message: "你想说的话", dev_hint: "游戏叫什么、做到哪一步了、有没有能看的链接或视频？", reply_to: "你的邮箱，方便我们回复（可不填）", do_send: "发送", sent: "已发送，谢谢你，每一条我们都会看。",
      signout: "退出登录", points: "积分", pts: "积分", no_points: "还没有积分。开发者把你的反馈标为有用以后，积分就会出现在这里。",
      logins: "登录方式", linked: "已绑定", link: "绑定", not_linked: "未绑定", steam_why: "核实试玩时长、领取激活码要用到",
      google_why: "以后一键登录", email_pw: "邮箱和密码", profile: "个人资料", contact: "联系邮箱", login_email: "这是你的登录邮箱。",
      save: "保存", saved: "已保存。", linked_ok: "绑定成功。", danger: "删除账号", danger_s: "个人资料、积分、登录方式和你上传的游戏会永久删除，无法恢复。",
      do_delete: "删除我的账号", sure: "确定永久删除账号和全部积分吗？", yes_delete: "确定删除", cancel: "先不删",
      inbox: "访客留言", inbox_none: "还没有留言。", since: "{d} 加入",
      f_privacy: "隐私说明", f_feedback: "反馈", home: "首页",
      e_bad_name: "昵称需要 1 到 24 个字。", e_bad_email: "这个邮箱看起来不对。", e_short: "密码至少要 8 个字符。",
      e_email_taken: "这个邮箱已经注册过了，直接登录吧。", e_wrong_login: "邮箱或密码不对。",
      e_wrong_code: "验证码不对，看一下邮件再试一次。", e_code_expired: "验证码过期了，重新发送一个吧。",
      e_slow_down: "试的次数太多了，过一会儿再来。", e_mail_failed: "邮件没发出去，一分钟后再试。",
      e_mail_off: "找回密码还没开通，给我们留言，我们帮你处理。", e_bad_message: "至少写 5 个字。",
      e_cancelled: "登录已取消。", e_expired: "登录等太久了，再试一次。", e_steam_failed: "Steam 没有确认这次登录，再试一次。",
      e_google_failed: "Google 没有确认这次登录，再试一次。", e_google_off: "Google 登录还没开通。",
      e_already_linked: "这个账号已经绑定了另一个 DemoSwap 账号。", e_signed_out: "你已经退出了，重新登录一下。",
      t_stats: "DemoSwap 数据", s_stats: "直接从数据库里实时算出来的，不算站长自己的账号。",
      st_users: "人注册", st_week: "最近 7 天新增 {n} 人", st_active: "人最近 7 天来过", st_back: "人不止来过一天", st_messages: "条留言", st_dev: "条来自想上架游戏的开发者",
      st_new: "每天新增用户", st_new_s: "最近 30 天，按纽约时间", st_none: "最近 30 天还没有人注册。", st_table: "用表格看", st_day: "日期", st_count: "新增",
      st_how: "大家怎么登录", st_how_s: "一个人可以用好几种方式。", st_email: "邮箱", st_play: "游戏和试玩", st_games: "上架的游戏", st_plays: "开始试玩的次数", st_done: "写了反馈的试玩", st_keys: "用积分换走的游戏", st_soon: "还没开放",
      st_share: "给别人看", st_share_s: "拿到链接的人只能看到这些总数，看不到任何人的名字和邮箱，也进不了你的账号。", st_make: "生成链接", st_copy: "复制链接", st_copied: "链接已复制。", st_stop: "停用链接", st_stopped: "链接已经失效。",
      st_at: "更新于 {d}", st_open: "看网站数据", e_link_off: "这个链接已经停用了，找发给你的人要一个新的。", e_not_admin: "只有站长能打开这个页面。",
      e_offline: "连不上 DemoSwap，检查一下网络再试。", e_server: "我们这边出了点问题，一分钟后再试。"
    }
  };
  if (window.DStext) for (var L in T) Object.assign(T[L], window.DStext[L]);
  var lang = "en", $ = function (id) { return document.getElementById(id); }, page = document.body.dataset.page;
  try { lang = localStorage.getItem("ds_lang") || ""; } catch (e) { lang = ""; }
  if (lang !== "zh" && lang !== "en") lang = /^zh/i.test(navigator.language || "") ? "zh" : "en";
  var onLang = [];
  function t(k, v) { var s = T[lang][k] || T.en[k] || k; for (var x in v || {}) s = s.replace("{" + x + "}", v[x]); return s; }
  function paint() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(function (el) { el.hidden = el.dataset.lang !== lang; });
    var h = document.querySelector("h1[data-t]"); document.title = (h ? h.textContent + " | " : "") + "DemoSwap";
    $("lang").textContent = lang === "zh" ? "EN" : "中文";
    onLang.forEach(function (f) { f(); });
  }
  $("lang").addEventListener("click", function () { lang = lang === "zh" ? "en" : "zh"; try { localStorage.setItem("ds_lang", lang); } catch (e) { } paint(); });

  /* The password never leaves this page: only this stretched version does. */
  async function stretch(email, password) {
    var enc = new TextEncoder(), base = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    var bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("trydemoswap.com:v1:" + email.trim().toLowerCase()), iterations: 600000 }, base, 256);
    return btoa(String.fromCharCode.apply(null, new Uint8Array(bits))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  async function api(path, data, headers) {
    var r, j;
    try { r = await fetch(path, data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : { headers: headers || {} }); } catch (e) { throw new Error("offline"); }
    try { j = await r.json(); } catch (e) { throw new Error("server"); }
    if (!r.ok) throw new Error(j.error || "server");
    return j;
  }
  var said = null;
  function say(code, good) { said = code ? [code, good] : null; var m = $("msg"); m.hidden = !code; if (!code) return; m.className = "msg" + (good ? " good" : ""); m.textContent = t(good ? code : T.en["e_" + code] ? "e_" + code : "e_server"); }
  onLang.push(function () { if (said) say(said[0], said[1]); });
  function bad(el, code) { el.setAttribute("aria-invalid", "true"); el.focus(); say(code); return false; }
  function submit(form, run) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault(); var b = form.querySelector("[type=submit]"); if (b.disabled) return;
      form.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); }); say();
      b.disabled = true; var k = b.dataset.t; b.textContent = t("busy");
      try { await run(); } catch (err) { say(err.message); }
      b.disabled = false; b.textContent = t(k);
    });
  }
  var okEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); };
  document.querySelectorAll(".pw button").forEach(function (b) {
    b.addEventListener("click", function () { var i = b.parentNode.querySelector("input"), on = i.type === "password"; i.type = on ? "text" : "password"; b.dataset.t = on ? "hide" : "show"; b.textContent = t(b.dataset.t); });
  });
  function cooldown() {
    var b = $("again"), n = 60; b.disabled = true;
    (function step() { if (n <= 0) { b.disabled = false; b.textContent = t("resend"); return; } b.textContent = t("resend_in", { n: n--, }); setTimeout(step, 1000); })();
  }
  function codeStep(email) { $("step1").hidden = true; $("step2").hidden = false; onLang.push(function () { $("codeNote").textContent = t("s_code", { email: email }); }); paint(); $("code").focus(); cooldown(); }
  var q = new URLSearchParams(location.search);

  var pages = {
    signup: function () {
      var last;
      submit($("form"), async function () {
        var n = $("name"), m = $("email"), p = $("password");
        if (!n.value.trim() || Array.from(n.value.trim()).length > 24) return bad(n, "bad_name");
        if (!okEmail(m.value)) return bad(m, "bad_email");
        if (p.value.length < 8) return bad(p, "short");
        if (!$("agree").checked) return bad($("agree"), "need_agree");
        last = { agree: true, name: n.value, email: m.value, key: await stretch(m.value, p.value), lang: lang };
        var r = await api("/api/signup", last);
        if (r.step === "code") codeStep(m.value.trim()); else location.href = "/account?ok=new";
      });
      submit($("codeForm"), async function () { await api("/api/signup/verify", { email: last.email, code: $("code").value.replace(/\D/g, "") }); location.href = "/account?ok=new"; });
      // Steam and Google can create an account too, so they need the same tick.
      document.querySelectorAll(".stack a").forEach(function (a) {
        a.addEventListener("click", function (e) { if (!$("agree").checked) { e.preventDefault(); bad($("agree"), "need_agree"); } });
        a.href += "?agree=1";
      });
      $("again").addEventListener("click", async function () { try { await api("/api/signup", last); say("resent", true); cooldown(); } catch (e) { say(e.message); } });
    },
    login: function () {
      submit($("form"), async function () {
        var m = $("email"), p = $("password");
        if (!okEmail(m.value)) return bad(m, "bad_email");
        if (!p.value) return bad(p, "wrong_login");
        await api("/api/login", { email: m.value, key: await stretch(m.value, p.value) }); location.href = "/account";
      });
    },
    reset: function () {
      var email;
      async function send() { await api("/api/reset", { email: email, lang: lang }); }
      submit($("form"), async function () { var m = $("email"); if (!okEmail(m.value)) return bad(m, "bad_email"); email = m.value.trim(); await send(); codeStep(email); });
      submit($("codeForm"), async function () {
        var p = $("password"); if (p.value.length < 8) return bad(p, "short");
        await api("/api/reset/verify", { email: email, code: $("code").value.replace(/\D/g, ""), key: await stretch(email, p.value) }); location.href = "/account";
      });
      $("again").addEventListener("click", async function () { try { await send(); say("resent", true); cooldown(); } catch (e) { say(e.message); } });
    },
    feedback: function () {
      if (["general", "bug", "idea", "developer"].indexOf(q.get("topic")) >= 0) $("topic").value = q.get("topic");
      function hint() { $("message").placeholder = $("topic").value === "developer" ? t("dev_hint") : ""; }
      $("topic").addEventListener("change", hint); onLang.push(hint); hint();
      submit($("form"), async function () {
        var b = $("message"), m = $("email");
        if (b.value.trim().length < 5) return bad(b, "bad_message");
        if (m.value.trim() && !okEmail(m.value)) return bad(m, "bad_email");
        await api("/api/feedback", { topic: $("topic").value, message: b.value, email: m.value, website: $("website").value });
        b.value = ""; say("sent", true); $("msg").scrollIntoView({ block: "center" });
      });
    },
    account: function (me) {
      if (!me.user) { location.replace("/login" + (q.get("error") ? "?error=" + encodeURIComponent(q.get("error")) : "")); return; }
      var u = me.user, day = function (s) { return new Date(s * 1000).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "short", day: "numeric" }); };
      function li(title, note, right) { var l = document.createElement("li"), d = document.createElement("div"), b = document.createElement("b"), s = document.createElement("span"); d.className = "t"; b.textContent = title; s.textContent = note; d.append(b, s); l.append(d); if (right) l.append(right); return l; }
      function tag() { var s = document.createElement("span"); s.className = "ok"; s.textContent = t("linked"); return s; }
      function linkTo(href) { var a = document.createElement("a"); a.className = "btn line small"; a.href = href; a.textContent = t("link"); return a; }
      function draw() {
        $("hello").textContent = u.name; $("since").textContent = t("since", { d: day(u.since) });
        var f = $("face"); f.textContent = ""; if (u.avatar) { var i = new Image(); i.src = u.avatar; i.alt = ""; i.referrerPolicy = "no-referrer"; f.append(i); } else f.textContent = Array.from(u.name)[0].toUpperCase();
        $("total").textContent = u.points; $("noPoints").hidden = u.history.length > 0;
        $("history").replaceChildren.apply($("history"), u.history.map(function (h) { var s = document.createElement("span"); s.className = "ok"; s.textContent = (h.delta > 0 ? "+" : "") + h.delta; return li(h.reason, day(h.created_at), s); }));
        var rows = [li("Steam", u.logins.steam || t("steam_why"), u.logins.steam ? tag() : linkTo("/auth/steam?link=1"))];
        if (u.logins.google || me.google) rows.push(li("Google", u.logins.google ? "" : t("google_why"), u.logins.google ? tag() : linkTo("/auth/google?link=1")));
        if (u.logins.email) rows.push(li(t("email_pw"), u.logins.email, tag()));
        $("logins").replaceChildren.apply($("logins"), rows);
        document.title = u.name + " | DemoSwap";
      }
      $("name").value = u.name; $("email").value = u.email || ""; if (u.logins.email) { $("email").readOnly = true; $("emailHint").hidden = false; }
      onLang.push(draw); $("body").hidden = false;
      submit($("form"), async function () {
        var n = $("name"), m = $("email"); if (!n.value.trim() || Array.from(n.value.trim()).length > 24) return bad(n, "bad_name");
        if (m.value.trim() && !okEmail(m.value)) return bad(m, "bad_email");
        await api("/api/profile", { name: n.value, email: m.value }); u.name = n.value.trim(); draw(); say("saved", true); $("msg").scrollIntoView({ block: "center" });
      });
      $("signout").addEventListener("click", async function () { try { await api("/api/logout", {}); location.href = "/"; } catch (e) { say(e.message); } });
      $("del").addEventListener("click", function () { $("ask").hidden = false; $("del").hidden = true; $("no").focus(); });
      $("no").addEventListener("click", function () { $("ask").hidden = true; $("del").hidden = false; $("del").focus(); });
      $("yes").addEventListener("click", async function () { try { await api("/api/delete-account", { confirm: true }); location.href = "/"; } catch (e) { say(e.message); } });
      if (window.DSgames) window.DSgames({ me: me, li: li, day: day, t: t, $: $, api: api, say: say, onLang: onLang, paint: paint });
      if (u.admin) $("toStats").hidden = false;
      if (u.admin) api("/api/inbox").then(function (r) {
        $("inbox").hidden = false; $("inboxNone").hidden = r.messages.length > 0;
        onLang.push(function () { $("messages").replaceChildren.apply($("messages"), r.messages.map(function (m) { return li(t("tp_" + m.topic) + (m.name ? ", " + m.name : "") + (m.email ? ", " + m.email : ""), m.body + "\n" + day(m.created_at)); })); }); paint();
      });
      if (q.get("ok") === "linked") say("linked_ok", true);
    },
    stats: async function () {
      var key = location.hash.slice(1), s, tip = $("tip");
      try { s = await api("/api/stats", null, key ? { "X-Stats-Key": key } : {}); } catch (e) { if (e.message === "signed_out") location.replace("/login"); else say(e.message); return; }
      var date = function (d) { return new Date(d + "T00:00:00Z").toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { month: "short", day: "numeric", timeZone: "UTC" }); };
      var num = function (n) { return n.toLocaleString("en-US"); };
      function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
      function row(name, value, soon) { var l = el("li"), d = el("div", "t"); d.append(el("b", "", name)); l.append(d, el("span", soon ? "hint" : "num", value)); return l; }
      function link() { return location.origin + "/stats#" + s.share; }
      function draw() {
        $("users").textContent = num(s.users); $("week").textContent = t("st_week", { n: num(s.week) });
        [["active", s.active], ["back", s.back], ["messages", s.messages], ["dev", s.developers]].forEach(function (x) { $("n_" + x[0]).textContent = num(x[1]); });
        var most = Math.max.apply(null, s.joined), top = Math.max(4, Math.ceil(most / 4) * 4);
        $("none").hidden = most > 0;
        $("grid").replaceChildren.apply($("grid"), [1, .75, .5, .25, 0].map(function (f) { var g = el("div", "gl"); g.style.bottom = f * 100 + "%"; g.append(el("span", "", num(top * f))); return g; }));
        $("bars").replaceChildren.apply($("bars"), s.joined.map(function (n, i) {
          var c = el("div", "slot"), b = el("i"); b.style.height = n / top * 100 + "%"; c.append(b); c.tabIndex = n ? 0 : -1;
          c.setAttribute("role", "img"); c.setAttribute("aria-label", date(s.days[i]) + ": " + n);
          function on() { tip.replaceChildren(el("b", "", num(n)), el("span", "", date(s.days[i]))); tip.hidden = false; var p = (i + .5) / s.days.length; tip.style.left = p * 100 + "%"; tip.style.transform = "translateX(" + -p * 100 + "%)"; }
          function off() { tip.hidden = true; }
          c.addEventListener("pointerenter", on); c.addEventListener("pointerleave", off); c.addEventListener("focus", on); c.addEventListener("blur", off); return c;
        }));
        $("x0").textContent = date(s.days[0]); $("x1").textContent = date(s.days[15]); $("x2").textContent = date(s.days[29]);
        $("rows").replaceChildren.apply($("rows"), s.days.map(function (d, i) { var r = el("tr"); r.append(el("td", "", date(d)), el("td", "", num(s.joined[i]))); return r; }).reverse());
        $("how").replaceChildren(row(t("st_email"), num(s.logins.email)), row("Steam", num(s.logins.steam)), row("Google", num(s.logins.google)));
        $("play").replaceChildren(row(t("st_done"), t("st_soon"), true), row(t("st_keys"), t("st_soon"), true));
        $("play").prepend(row(t("st_games"), num(s.games)), row(t("st_plays"), num(s.plays)));
        $("at").textContent = t("st_at", { d: new Date(s.at * 1000).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { dateStyle: "medium", timeStyle: "short" }) });
        $("share").hidden = !s.owner; $("off").hidden = !!s.share; $("on").hidden = !s.share; if (s.share) $("url").value = link();
      }
      onLang.push(draw); $("body").hidden = false; draw();
      async function set(on) { try { s.share = (await api("/api/stats/share", { on: on })).share; draw(); say(on ? undefined : "st_stopped", true); } catch (e) { say(e.message); } }
      $("make").addEventListener("click", function () { set(true); }); $("stop").addEventListener("click", function () { set(false); });
      $("copy").addEventListener("click", async function () { $("url").select(); try { await navigator.clipboard.writeText(link()); } catch (e) { document.execCommand("copy"); } $("copy").textContent = t("st_copied"); setTimeout(function () { $("copy").textContent = t("st_copy"); }, 2500); });
    }
  };

  window.DS = { t: t, api: api, paint: paint, onLang: onLang, lang: function () { return lang; }, words: T };

  (async function () {
    paint();
    if (q.get("error")) say(q.get("error"));
    if (page === "privacy" || page === "404" || page === "assets") return;
    if (!pages[page]) { if (window.DSpage) window.DSpage({ page: page, t: t, $: $, api: api, say: say, bad: bad, submit: submit, onLang: onLang, paint: paint, q: q }); return; }
    if (page === "stats") { pages.stats(); return; }
    if (page !== "account") pages[page]({});
    var me; try { me = await api("/api/me"); } catch (e) { me = { user: null }; if (page === "account") { say(e.message); return; } }
    if ($("google")) $("google").hidden = !me.google;
    if ($("forgot")) $("forgot").hidden = !me.mail;
    if (me.user && (page === "login" || page === "signup")) { location.replace("/account"); return; }
    if (me.user && page === "feedback" && !$("email").value) $("email").value = me.user.email || "";
    if (page === "account") pages.account(me);
    paint();
    if (location.search && history.replaceState && page !== "feedback") history.replaceState(null, "", location.pathname);
  })();
})();
