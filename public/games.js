(function () {
  "use strict";
  var TAGS = ["horror", "puzzle", "action", "shooter", "platformer", "adventure", "rpg", "strategy", "sim", "racing", "casual", "story", "single", "multi", "cartoon", "pixel", "realistic"];
  var MB = 1048576, PIECE = 50 * MB, MAX = { files: 1000, build: 300 * MB };
  window.DStext = {
    en: {
      g_mine: "My games", g_none: "Made a game? Upload a web build and players can try it right on the page.", g_new: "Upload a game", g_edit: "Edit", g_open: "Open", g_delete: "Delete", g_sure: "Delete {n} and all its files for good?", g_deleted: "Deleted.",
      g_row: "No. {id}, {v}, started {n} times", g_nobuild: "No. {id}, no game file yet", g_removed: "No. {id}, taken down by DemoSwap",
      g_reports: "Reported games", g_reports_none: "No reports.", g_restore: "Allow again",
      tag_horror: "Horror", tag_puzzle: "Puzzle", tag_action: "Action", tag_shooter: "Shooter", tag_platformer: "Platformer", tag_adventure: "Adventure", tag_rpg: "RPG", tag_strategy: "Strategy", tag_sim: "Simulation", tag_racing: "Racing", tag_casual: "Casual", tag_story: "Story", tag_single: "Single-player", tag_multi: "Multiplayer", tag_cartoon: "Cartoon", tag_pixel: "Pixel art", tag_realistic: "Realistic",
      u_title: "Upload your game", u_title2: "Edit your game", u_sub: "Players try it right on the page, with nothing to install. It's free and goes live as soon as it's uploaded.",
      u_zip: "Game file", u_pick: "Choose a .zip, or drop it here", u_pick_s: "The web build of your game with index.html inside, up to 300 MB", u_pick2: "Choose a new .zip to replace the current version", u_pick2_s: "Leave this empty to keep the version that's live", u_ready: "{n} files, {mb} MB. Ready to upload.",
      u_how: "What goes in the zip? Steps for Unity, Godot and others", u_ai: "Made it with AI? Let your AI send it here",
      l_title: "Lemur games", l_sub: "Open one and play. Works on phones and computers, nothing to download, no account needed.", l_more: "Making a game yourself?", l_up: "Upload it and let people play", l_multi: "With a friend online", l_phone: "Works on phones", a_copy: "Copy", a_copied: "Copied", a_here: "Your AI sent this game. It isn't public yet. Look it over, tick the last box, then press the button at the bottom.", a_new: "Your AI sent a new version of this game. Players still get the old one until you press the button at the bottom.", a_get: "Getting the game your AI sent…", a_signin: "Your AI sent a game. Sign in and you'll come straight back to it.", a_cover: "Made from the name. Click to use your own picture", e_no_draft: "This link has expired or was already used. Ask your AI to send the game again, or choose the file yourself.",
      c_none: "Checked. No problems found.", c_title: "Checked. Please look at this before you upload:", c_case: "Upper and lower case don't match: the code asks for \"{a}\", but the file is called \"{b}\". It won't load.", c_missing: "\"{a}\" is used in {b} but isn't in the zip.", c_outside: "It loads something from {a}. Other sites are blocked here, so put that file in the zip.", c_online: "It seems to use an online server. That can't connect here yet.", c_heavy: "Players download about {a} MB before they can start. Under 50 MB is best, or many will leave.", c_maps: "We left out {a} source map files (.map). They would show your source code to players.", c_more: "and {a} more like this",
      u_name: "Name", u_tag: "One line about it", u_tags: "Type (pick 1 to 4)", u_cover: "Cover", u_cover_s: "Choose a picture, 16:9 looks best", u_cover_c: "Change picture", u_shots: "Screenshots (up to 4, optional)", u_shots_b: "Choose pictures", u_about: "About the game (optional)", u_controls: "Controls (optional)",
      u_who: "Who can play", v_public: "Everyone", v_public_s: "Anyone can play it. It joins the game list when that opens.", v_link: "People with the link", v_link_s: "It isn't listed. Only people you send the link to will find it.", v_private: "Only me", v_private_s: "Try it yourself first, then open it up.",
      u_phone: "It works on phones", u_threads: "Needs threads (SharedArrayBuffer)", u_threads_s: "Only for Unreal, or if you turned threads on in Unity or Godot. Leave it off if you're not sure.",
      u_agree: "I made this game, or I have permission to share it", u_terms: "Read the upload agreement", u_go: "Upload and publish", u_save: "Save",
      u_signin: "Sign in first, so your game is saved to your account.", u_link: "Link Steam once before your first upload. It shows players and other developers that a real person is behind the game.", u_link_b: "Link Steam", u_off: "Uploads open very soon. Tell us about your game and we'll let you know.", u_off_b: "Write to us",
      up_info: "Saving the details…", up_pics: "Uploading pictures…", up_files: "Uploading the game, {p}%. Keep this page open.", up_done: "Finishing…",
      w_title: "Your game stays yours", w1: "You keep every right", w1d: "You only let us run it here. We don't sell it or change it.", w2: "Take it down any time", w2d: "Press delete and the files leave our storage right away.", w3: "We never ask for source code", w3d: "Send the exported web build. Keep the project on your own computer.", w4: "You choose who can play", w4d: "Everyone, only people with your link, or just you.", w5: "No download button", w5d: "The game only runs on the page. Skilled people can copy files from any web game, on any site, so send a demo and not the full game.", w6: "Every game runs in its own box", w6d: "It can't touch player accounts or reach other sites. Games that need their own online server won't connect yet.", w_terms: "Upload agreement", w_ask: "Ask us anything",
      p_play: "Play", p_nobuild: "This game has no file yet.", p_full: "Full screen", p_again: "Restart", p_leave: "Close", p_pc: "This game is made for a keyboard and mouse. Open it on a computer.", p_about: "About", p_dev: "Made by", p_code: "Game number", p_controls: "Controls", p_copy: "Copy link", p_copied: "Link copied", p_edit: "Edit this game", p_down: "Take this game down", p_private: "Only you can see this page. Change it to Everyone when you're ready.", p_link: "This game isn't listed. Only people with the link can find it.", p_removed: "This game has been taken down.",
      k_title: "Test report", k_only: "Only you can see this.", k_wait: "Press Play. Anything that goes wrong in the game is listed here.", k_ok: "The game loaded and nothing went wrong so far. Play it through once yourself.", k_file: "File not found: {a}", k_outside: "Blocked, because it's on another site: {a}", k_error: "Error in the game: {a}",
      r_open: "Report this game", r_why: "What's wrong?", r_broken: "It doesn't work", r_stolen: "It's stolen or uses someone's work", r_unsafe: "It looks unsafe", r_adult: "Not suitable for this site", r_other: "Something else", r_note: "Details, and how to reach you", r_send: "Send report", r_sent: "Report sent. Thank you, we'll look into it.",
      e_no_game: "This game doesn't exist, or it isn't open to you.", e_removed: "This game has been taken down. Write to us if you think that's a mistake.", e_uploads_off: "Uploads aren't open yet.", e_need_link: "Link Steam to your account first.", e_not_agreed: "Tick the box to say the game is yours to share.", e_bad_title: "Give the game a name, up to 40 characters.", e_bad_tagline: "Write one line about it, up to 80 characters.", e_bad_tags: "Pick 1 to 4 types.", e_bad_about: "The description is too long.", e_bad_controls: "The controls text is too long.", e_bad_image: "That picture can't be used. Try a JPG or PNG.", e_need_cover: "Choose a cover picture.", e_need_zip: "Choose the game's .zip file.",
      e_too_many_games: "Each account can have 5 games for now. Delete one first, or write to us.", e_too_many_files: "This zip has more than 1,000 files. Pack the assets together and try again.", e_too_big: "The game is over 300 MB unpacked. Make it smaller and try again.", e_bad_file: "A file inside has a name or type we don't accept.", e_site_full: "Our storage is full right now. Write to us and we'll make room.", e_upload_closed: "The upload was interrupted. Press the button to try again.", e_no_index: "There's no index.html in the zip.",
      e_zip_bad: "This file isn't a zip we can open. Compress the web build to .zip and try again.", e_zip_locked: "This zip has a password. Make one without a password.", e_zip_old: "Your browser can't unpack zips. Update it, or use Chrome or Edge.", e_is_windows: "This is a Windows or phone version. Export for web instead. The link under the file box shows how.", e_is_project: "This looks like your source project. Keep that private! Export for web and send only the result."
    },
    zh: {
      g_mine: "我的游戏", g_none: "做了游戏？传一个网页版，玩家点开就能试玩。", g_new: "上传游戏", g_edit: "修改", g_open: "打开", g_delete: "删除", g_sure: "确定永久删除《{n}》和它的全部文件吗？", g_deleted: "已删除。",
      g_row: "编号 {id}，{v}，被打开 {n} 次", g_nobuild: "编号 {id}，还没有游戏文件", g_removed: "编号 {id}，已被 DemoSwap 下架",
      g_reports: "被举报的游戏", g_reports_none: "没有举报。", g_restore: "允许重新上传",
      tag_horror: "恐怖", tag_puzzle: "解谜", tag_action: "动作", tag_shooter: "射击", tag_platformer: "平台跳跃", tag_adventure: "冒险", tag_rpg: "角色扮演", tag_strategy: "策略", tag_sim: "模拟经营", tag_racing: "竞速", tag_casual: "休闲", tag_story: "剧情", tag_single: "单人", tag_multi: "多人", tag_cartoon: "卡通", tag_pixel: "像素", tag_realistic: "写实",
      u_title: "上传你的游戏", u_title2: "修改游戏", u_sub: "玩家在网页里点开就能玩，不用安装。免费，传完马上上线。",
      u_zip: "游戏文件", u_pick: "选一个 .zip，或者拖到这里", u_pick_s: "游戏的网页版，里面要有 index.html，最大 300 MB", u_pick2: "选一个新的 .zip，换掉现在的版本", u_pick2_s: "不选就保留现在的版本", u_ready: "{n} 个文件，{mb} MB，可以上传。",
      u_how: "压缩包里要放什么？看 Unity、Godot 等怎么导出", u_ai: "用 AI 做的？让它直接传过来",
      l_title: "狐猴小游戏", l_sub: "点开就能玩，手机电脑都行，不用下载，也不用登录。", l_more: "你也在做游戏？", l_up: "传上来，让大家玩", l_multi: "能和朋友联机", l_phone: "手机能玩", a_copy: "复制", a_copied: "已复制", a_here: "你的 AI 把游戏送到了，现在还没公开。看一遍，勾上最后一格，再点最下面的按钮。", a_new: "你的 AI 送来了这款游戏的新版本。点最下面的按钮之前，玩家玩到的还是旧版。", a_get: "正在取你的 AI 送来的游戏…", a_signin: "你的 AI 送来了一款游戏。先登录，登录完会直接回到这里。", a_cover: "先用名字做了一张，点这里换成你自己的图", e_no_draft: "这个链接过期了，或者已经用过了。让你的 AI 再传一次，或者自己选文件。",
      c_none: "检查完了，没发现问题。", c_title: "检查完了，上传前先看一下：", c_case: "大小写对不上：代码里写的是\"{a}\"，文件其实叫\"{b}\"，这样会加载不出来。", c_missing: "{b} 里用到了\"{a}\"，但压缩包里没有这个文件。", c_outside: "它要从 {a} 加载东西。我们这里会拦住外部网站，请把那个文件放进压缩包。", c_online: "它好像要连自己的服务器，暂时还连不上。", c_heavy: "玩家要先下载大约 {a} MB 才能开始。最好在 50 MB 以内，不然很多人会等不及。", c_maps: "已经帮你去掉 {a} 个源码映射文件（.map），它们会让玩家看到你的源代码。", c_more: "还有 {a} 处类似的问题",
      u_name: "游戏名字", u_tag: "一句话介绍", u_tags: "类别（选 1 到 4 个）", u_cover: "封面", u_cover_s: "选一张图，16:9 的横图最好看", u_cover_c: "换一张", u_shots: "截图（最多 4 张，可不传）", u_shots_b: "选图片", u_about: "详细介绍（可不填）", u_controls: "怎么操作（可不填）",
      u_who: "谁能玩", v_public: "所有人", v_public_s: "谁都能玩。游戏大厅开放后，也会出现在里面。", v_link: "拿到链接的人", v_link_s: "不会出现在列表里，只有你发了链接的人才能找到。", v_private: "只有我自己", v_private_s: "先自己试一遍，再开放给别人。",
      u_phone: "手机上也能玩", u_threads: "需要多线程（SharedArrayBuffer）", u_threads_s: "用虚幻引擎，或者在 Unity、Godot 里开了多线程才勾。不确定就别勾。",
      u_agree: "这款游戏是我做的，或者我有权发布它", u_terms: "看上传约定", u_go: "上传并发布", u_save: "保存",
      u_signin: "先登录，游戏会存在你的账号下面。", u_link: "第一次上传前，绑定一下 Steam。这样玩家和其他开发者都知道，游戏背后是一个真人。", u_link_b: "绑定 Steam", u_off: "上传功能马上开放。先跟我们说说你的游戏，开放了告诉你。", u_off_b: "给我们留言",
      up_info: "正在保存介绍…", up_pics: "正在上传图片…", up_files: "正在上传游戏，{p}%，先别关页面。", up_done: "快好了…",
      w_title: "你的游戏还是你的", w1: "版权全归你", w1d: "你只是允许我们在这里运行它。我们不会拿去卖，也不会改。", w2: "随时可以撤", w2d: "点删除，文件马上从我们的存储里删掉。", w3: "从不要你的源代码", w3d: "只传导出来的网页版，工程文件留在你自己电脑上。", w4: "谁能玩，你说了算", w4d: "所有人、只给拿到链接的人，或者只有你自己。", w5: "没有下载按钮", w5d: "游戏只在网页里运行。不过任何网站上的网页游戏，懂技术的人都有办法复制文件，所以请传试玩版，别传完整版。", w6: "每款游戏单独隔开", w6d: "它碰不到玩家的账号，也连不上别的网站。需要自己服务器的联网游戏，暂时还连不上。", w_terms: "上传约定", w_ask: "有问题，直接问我们",
      p_play: "开始试玩", p_nobuild: "这款游戏还没有文件。", p_full: "全屏", p_again: "重新开始", p_leave: "退出", p_pc: "这款游戏要用键盘和鼠标，请在电脑上打开。", p_about: "介绍", p_dev: "作者", p_code: "游戏编号", p_controls: "怎么操作", p_copy: "复制链接", p_copied: "链接已复制", p_edit: "修改这款游戏", p_down: "下架这款游戏", p_private: "现在只有你能看到这个页面。准备好了，就改成\"所有人\"。", p_link: "这款游戏不会出现在列表里，只有拿到链接的人能找到。", p_removed: "这款游戏已经下架。",
      k_title: "试运行报告", k_only: "只有你能看到。", k_wait: "点\"开始试玩\"，游戏里出的错会列在这里。", k_ok: "游戏加载好了，目前没有出错。你自己再完整玩一遍。", k_file: "找不到文件：{a}", k_outside: "被拦下了，因为在别的网站上：{a}", k_error: "游戏程序报错：{a}",
      r_open: "举报这款游戏", r_why: "哪里有问题？", r_broken: "打不开、玩不了", r_stolen: "盗用了别人的作品", r_unsafe: "看起来不安全", r_adult: "内容不适合放在这里", r_other: "其他", r_note: "具体说说，留个联系方式", r_send: "发送举报", r_sent: "已收到举报，谢谢，我们会去查。",
      e_no_game: "这款游戏不存在，或者没有对你开放。", e_removed: "这款游戏已经被下架。觉得弄错了，写信告诉我们。", e_uploads_off: "上传功能还没开放。", e_need_link: "先给账号绑定 Steam。", e_not_agreed: "请勾选确认：这款游戏你有权发布。", e_bad_title: "给游戏起个名字，最多 40 个字。", e_bad_tagline: "写一句话介绍，最多 80 个字。", e_bad_tags: "选 1 到 4 个类别。", e_bad_about: "介绍太长了。", e_bad_controls: "操作说明太长了。", e_bad_image: "这张图用不了，换一张 JPG 或 PNG。", e_need_cover: "选一张封面图。", e_need_zip: "选一下游戏的 .zip 文件。",
      e_too_many_games: "现在每个账号最多放 5 款游戏。先删掉一款，或者写信告诉我们。", e_too_many_files: "压缩包里超过 1000 个文件，把素材打包到一起再试。", e_too_big: "游戏解压后超过 300 MB，缩小一点再试。", e_bad_file: "里面有我们不收的文件类型或文件名。", e_site_full: "我们的存储空间暂时满了，写信告诉我们，我们来腾地方。", e_upload_closed: "上传中断了，再点一次按钮重试。", e_no_index: "压缩包里没有 index.html。",
      e_zip_bad: "这个文件打不开。把网页版压缩成 .zip 再试。", e_zip_locked: "这个压缩包有密码，请换一个没有密码的。", e_zip_old: "你的浏览器太旧，解不开压缩包。更新一下，或者用 Chrome、Edge。", e_is_windows: "这是电脑版或手机版，我们要网页版。文件框下面的链接里写了怎么导出。", e_is_project: "这好像是你的工程源文件，千万别外传！导出成网页版，只传导出的结果。"
    }
  };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function pic(src, cls) { var i = new Image(); i.src = src; i.alt = ""; i.className = cls || ""; i.loading = "lazy"; return i; }

  /* ---------- unpack the zip in the browser: only the web build's own files are sent ---------- */
  async function readZip(file) {
    if (/\.html?$/i.test(file.name)) { var only = { path: "index.html", size: file.size, packed: file.size }; if (file.size > MAX.build) throw new Error("too_big"); return { files: [only], bytes: file.size, maps: 0, threads: false, open: async function () { return file; } }; }
    if (!window.DecompressionStream) throw new Error("zip_old");
    var tail = new DataView(await file.slice(Math.max(0, file.size - 65557)).arrayBuffer()), at = -1, i;
    for (i = tail.byteLength - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { at = i; break; }
    if (at < 0) throw new Error("zip_bad");
    var count = tail.getUint16(at + 10, true), size = tail.getUint32(at + 12, true), start = tail.getUint32(at + 16, true);
    if (start === 0xffffffff || start + size > file.size) throw new Error("zip_bad");
    var buf = await file.slice(start, start + size).arrayBuffer(), d = new DataView(buf), p = 0, all = [];
    function name(bytes, utf8) { try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (e) { return new TextDecoder(utf8 ? "utf-8" : "gbk").decode(bytes); } }
    for (i = 0; i < count; i++) {
      if (p + 46 > size || d.getUint32(p, true) !== 0x02014b50) throw new Error("zip_bad");
      var flags = d.getUint16(p + 8, true), n = d.getUint16(p + 28, true), f = { path: name(new Uint8Array(buf, p + 46, n), flags & 0x800).replace(/\\/g, "/").replace(/^\.?\/+/, ""), method: d.getUint16(p + 10, true), packed: d.getUint32(p + 20, true), size: d.getUint32(p + 24, true), at: d.getUint32(p + 42, true) };
      p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
      if (/\/$/.test(f.path) || /(^|\/)(__MACOSX\/|\.|Thumbs\.db$|desktop\.ini$)/i.test(f.path)) continue;
      if (flags & 1) throw new Error("zip_locked");
      if (f.method !== 0 && f.method !== 8) throw new Error("zip_bad");
      all.push(f);
    }
    return arrange(all, async function (f) {
      var h = new DataView(await file.slice(f.at, f.at + 30).arrayBuffer()); if (h.byteLength < 30 || h.getUint32(0, true) !== 0x04034b50) throw new Error("zip_bad");
      var from = f.at + 30 + h.getUint16(26, true) + h.getUint16(28, true), raw = file.slice(from, from + f.packed), b = raw;
      if (f.method === 8) { try { b = await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob(); } catch (e) { throw new Error("zip_bad"); } }
      if (b.size !== f.size) throw new Error("zip_bad");
      return b;
    });
  }
  // A game an AI wrote out as text files.
  function readFiles(list) {
    return arrange(list.map(function (f) { var b = new Blob([f.encoding === "base64" ? Uint8Array.from(atob(f.content.replace(/\s+/g, "")), function (c) { return c.charCodeAt(0); }) : f.content]); return { path: f.path, size: b.size, packed: b.size, blob: b }; }), async function (f) { return f.blob; });
  }
  // Finds the first page, drops the folder around it and anything that shouldn't be sent.
  async function arrange(all, open) {
    if (all.some(function (f) { return /\.uproject$|(^|\/)project\.godot$|(^|\/)ProjectSettings\/|\.(unity|blend|cs|cpp|uasset)$/i.test(f.path); })) throw new Error("is_project");
    var depth = function (f) { return f.path.split("/").length; }, pages = all.filter(function (f) { return /\.html?$/i.test(f.path); }).sort(function (a, b) { return depth(a) - depth(b); });
    var main = pages.filter(function (f) { return /(^|\/)index\.html?$/i.test(f.path); })[0];
    var top = pages.length ? pages.filter(function (f) { return depth(f) === depth(pages[0]); }) : [];
    if (!main || (depth(main) > depth(pages[0]) && top.length === 1)) main = top.length === 1 ? top[0] : main;
    if (!main) throw new Error(all.some(function (f) { return /\.(exe|apk|app|dmg|dll)$/i.test(f.path); }) ? "is_windows" : "no_index");
    var root = main.path.slice(0, main.path.lastIndexOf("/") + 1);
    all = all.filter(function (f) { return f.path.indexOf(root) === 0; }).map(function (f) { f.path = f === main ? "index.html" : f.path.slice(root.length); return f; });
    var maps = all.length; all = all.filter(function (f) { return !/\.map$/i.test(f.path); }); maps -= all.length; // source maps would give away the source code
    var bytes = all.reduce(function (a, f) { return a + f.size; }, 0);
    if (all.some(function (f) { return /\.(exe|msi|dll|com|scr|bat|cmd|ps1|vbs|lnk|reg|jar|apk|aab|ipa|dmg|pkg|app|deb|rpm|sh|iso|hta)$/i.test(f.path) || f.path.length > 240; })) throw new Error("bad_file");
    if (all.length > MAX.files) throw new Error("too_many_files");
    if (bytes > MAX.build) throw new Error("too_big");
    var zip = { files: all, bytes: bytes, maps: maps, open: open };
    var html = await (await zip.open(main)).text(); zip.threads = /"?ensureCrossOriginIsolationHeaders"?\s*:\s*true/.test(html);
    return zip;
  }
  /* ---------- look for the usual mistakes before anything is sent ---------- */
  var OK_HOSTS = /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|code\.jquery\.com|fonts\.(googleapis|gstatic)\.com)$/;
  async function inspect(zip) {
    var has = {}, low = {}, notes = [], seen = {}, left = 40 * MB, words = 0;
    zip.files.forEach(function (f) { has[f.path] = 1; low[f.path.toLowerCase()] = f.path; });
    function note(k, a, b) { var id = k + "|" + a; if (seen[id]) return; seen[id] = 1; notes.push({ k: k, a: a, b: b }); }
    function link(from, ref, base) {
      ref = (ref || "").trim(); if (!ref || /^(data|blob|javascript|about|mailto):|^#|[{}<>]/i.test(ref)) return; var u;
      try { u = new URL(ref, new URL(base || "", "http://game.invalid/" + from.split("/").map(encodeURIComponent).join("/"))); } catch (e) { return; }
      if (u.hostname !== "game.invalid") { if (!OK_HOSTS.test(u.hostname)) note("outside", u.hostname); return; }
      var p; try { p = decodeURIComponent(u.pathname.slice(1)); } catch (e) { return; } if (!p || /\/$/.test(p) || has[p]) return;
      if (low[p.toLowerCase()]) note("case", p, low[p.toLowerCase()]); else note("missing", p, from);
    }
    function css(from, s) { s.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, function (_, q, ref) { link(from, ref); }); }
    function js(s) {
      if (/["'`]wss?:\/\/[^"'`\s]{3,}/.test(s)) note("online", "");
      s.replace(/["'`]([^"'`\\\n\r${}<>]{1,200}\.(?:png|jpe?g|webp|gif|svg|mp3|ogg|wav|m4a|mp4|webm|json|glb|gltf|woff2?|ttf|wasm|data|pck|atlas|fnt|bin)(?:\.br|\.gz)?)(?:\?[^"'`]*)?["'`]/gi, function (_, ref) {
        if (/^(https?:)?\/\//i.test(ref) || words++ > 4000) return; ref = ref.replace(/^(\.{0,2}\/)+/, ""); var l = ref.toLowerCase(), hit = null;
        for (var p in has) { if (p === ref || p.slice(-ref.length - 1) === "/" + ref) return; var q = p.toLowerCase(); if (q === l || q.slice(-l.length - 1) === "/" + l) hit = p; }
        if (hit) note("case", ref, hit.slice(-ref.length));
      });
    }
    var order = zip.files.filter(function (f) { return /\.(html?|css|m?js|json)$/i.test(f.path) && f.size < 12 * MB; }).sort(function (a, b) { return /html?$/i.test(b.path) - /html?$/i.test(a.path) || a.size - b.size; });
    for (var i = 0; i < order.length && left > 0; i++) {
      var f = order[i], s = await (await zip.open(f)).text(); left -= f.size;
      if (/html?$/i.test(f.path)) {
        var doc = new DOMParser().parseFromString(s, "text/html"), b = doc.querySelector("base[href]"); b = b && b.getAttribute("href");
        doc.querySelectorAll("script[src],img[src],audio[src],video[src],source[src],iframe[src]").forEach(function (e) { link(f.path, e.getAttribute("src"), b); });
        doc.querySelectorAll("link[href]").forEach(function (e) { if (/stylesheet|icon|preload|manifest/i.test(e.rel)) link(f.path, e.getAttribute("href"), b); });
        doc.querySelectorAll("style").forEach(function (e) { css(f.path, e.textContent); }); doc.querySelectorAll("script:not([src])").forEach(function (e) { js(e.textContent); });
      } else if (/css$/i.test(f.path)) css(f.path, s); else js(s);
    }
    var first = zip.files.reduce(function (a, f) { return a + f.packed; }, 0) / MB; if (first > 50) note("heavy", Math.round(first));
    if (zip.maps) note("maps", zip.maps);
    var rank = ["case", "missing", "outside", "online", "heavy", "maps"]; return notes.sort(function (a, b) { return rank.indexOf(a.k) - rank.indexOf(b.k); });
  }
  function put(url, blob, moved) {
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("Content-Type", "application/octet-stream");
      x.upload.onprogress = function (e) { if (moved) moved(e.loaded); };
      x.onload = function () { var c = "server", d = {}; try { d = JSON.parse(x.responseText); } catch (e) { } if (x.status < 300) return ok(d); c = d.error || c; var err = new Error(c); err.again = x.status >= 500 && x.status !== 507; no(err); };
      x.onerror = function () { var err = new Error("offline"); err.again = true; no(err); }; x.send(blob);
    });
  }
  async function patient(run, stopped) { for (var n = 0; ; n++) { try { return await run(); } catch (e) { if (!e.again || n >= 3 || stopped()) throw e; await new Promise(function (r) { setTimeout(r, 800 * Math.pow(2, n)); }); } } }
  async function shrink(file, w, h) {
    var b; try { b = await createImageBitmap(file); } catch (e) { throw new Error("bad_image"); }
    var c = document.createElement("canvas"), k;
    if (h) { c.width = w; c.height = h; k = Math.max(w / b.width, h / b.height); } else { k = Math.min(1, w / b.width, w / b.height); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); }
    var g = c.getContext("2d"); g.fillStyle = "#15213B"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(b, (c.width - b.width * k) / 2, (c.height - b.height * k) / 2, b.width * k, b.height * k);
    var make = function (type, q) { return new Promise(function (r) { c.toBlob(r, type, q); }); }, o = await make("image/webp", .86);
    if (!o || o.type !== "image/webp") o = await make("image/jpeg", .86);
    if (o.size > 1.4 * MB) o = await make("image/jpeg", .6);
    return o;
  }
  // Until the developer picks a picture: the game's name on the site's yellow.
  function nameCover(name) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), size = 176, lines, words = name.match(/[\u2e80-\uffff]|[^\s\u2e80-\uffff]+\s*/g) || [name]; c.width = 1280; c.height = 720;
    do { size -= 8; g.font = "800 " + size + "px 'Bricolage Grotesque Variable', system-ui, sans-serif"; lines = [""]; words.forEach(function (w) { var l = lines.length - 1; if (lines[l] && g.measureText((lines[l] + w).trim()).width > 1060) lines.push(w); else lines[l] += w; }); } while (size > 48 && (lines.length * size * 1.08 > 520 || lines.some(function (l) { return g.measureText(l.trim()).width > 1060; })));
    g.fillStyle = "#F4B526"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#15213B"; g.textBaseline = "middle";
    lines.forEach(function (l, i) { g.fillText(l.trim(), 110, 360 + (i - (lines.length - 1) / 2) * size * 1.08); });
    return new Promise(function (r) { c.toBlob(r, "image/png"); });
  }

  var pages = {
    upload: async function (D) {
      var t = D.t, $ = D.$, id = Number(D.q.get("id")) || null, now = null, zip = null, cover = null, shots = [], zipErr = null, draft = null, secret = D.q.get("draft"), KEEP = "ds_draft";
      // The link from an AI stays valid through signing in, which leaves this page for a moment.
      function keep(v) { try { if (v) localStorage.setItem(KEEP, JSON.stringify(v)); else localStorage.removeItem(KEEP); } catch (e) { } }
      if (secret) keep({ id: secret, at: Date.now() }); else if (!id) secret = waiting();
      if (secret && !/^[\w-]{24}$/.test(secret)) { secret = null; keep(); D.say("no_draft"); }
      function gate(key, links) { D.onLang.push(function () { $("gateText").textContent = t(key); $("gateLinks").replaceChildren.apply($("gateLinks"), links.map(function (l, i) { var a = el("a", "btn small" + (i ? " line" : ""), t(l[0])); a.href = l[1]; return a; })); }); $("gate").hidden = false; D.paint(); }
      TAGS.forEach(function (x) { var l = el("label"), i = el("input"), s = el("span"); i.type = "checkbox"; i.value = x; s.dataset.t = "tag_" + x; l.append(i, s); $("tags").append(l); });
      D.paint();
      var me; try { me = await D.api("/api/me"); } catch (e) { D.say(e.message); return; }
      if (!me.uploads) return gate("u_off", [["u_off_b", "/feedback?topic=developer"]]);
      if (!me.user) { if (secret) keep({ id: secret, at: Date.now(), wait: true }); return gate(secret ? "a_signin" : "u_signin", [["steam", "/auth/steam?to=upload"], ["do_signup", "/signup"], ["do_login", "/login"]]); }
      var mine = await D.api("/api/my-games");
      if (!mine.verified) return gate("u_link", [["u_link_b", "/auth/steam?link=1&to=upload"]]);
      if (secret) try { draft = await D.api("/api/drafts/" + secret); keep({ id: secret, at: Date.now() }); } catch (e) { secret = null; keep(); D.say(e.message); }
      if (draft && draft.game && mine.games.some(function (g) { return g.id === draft.game && !g.removed; })) id = draft.game;
      if (id) { now = mine.games.filter(function (g) { return g.id === id; })[0]; if (!now) { D.say("no_game"); return; } if (now.removed) { D.say("removed"); return; } }
      else if (mine.games.length >= mine.max) { D.say("too_many_games"); return; }
      function fill(g) {
        $("title").value = g.title; $("tagline").value = g.tagline; $("about").value = g.about; $("controls").value = g.controls; $("phone").checked = g.phone; $("agree").checked = true; $("agreeRow").hidden = true;
        $("tags").querySelectorAll("input").forEach(function (i) { i.checked = g.tags.indexOf(i.value) >= 0; }); document.querySelector("[name=vis][value=" + g.visibility + "]").checked = true;
        if (g.cover) { $("coverBox").style.backgroundImage = "url(" + g.cover + ")"; $("coverBox").classList.add("good"); $("coverBox").querySelector("span").dataset.t = "u_cover_c"; $("coverBox").querySelector("span").textContent = t("u_cover_c"); } $("thumbs").replaceChildren.apply($("thumbs"), g.shots.map(function (s) { return pic(s); }));
        $("upTitle").dataset.t = "u_title2"; $("go").dataset.t = "u_save"; if (g.play) { $("zipName").dataset.t = "u_pick2"; $("zipNote").dataset.t = "u_pick2_s"; }
      }
      if (now) fill(now);
      $("form").hidden = false;
      D.onLang.push(function () { if (zip) { $("zipName").textContent = zip.name; $("zipNote").textContent = t("u_ready", { n: zip.files.length, mb: Math.max(.1, zip.bytes / MB).toFixed(zip.bytes < 10 * MB ? 1 : 0) }); } });
      D.paint();
      D.onLang.push(function () {
        $("checks").hidden = !zip; if (!zip) return; var bad = zip.notes.length, kinds = {}, items = [];
        zip.notes.forEach(function (n) { kinds[n.k] = (kinds[n.k] || 0) + 1; if (kinds[n.k] <= 4) items.push(el("li", "", t("c_" + n.k, n))); else if (kinds[n.k] === 5) items.push(el("li", "", t("c_more", { a: zip.notes.filter(function (x) { return x.k === n.k; }).length - 4 }))); });
        $("checks").className = "checks" + (bad ? "" : " fine"); $("checks").replaceChildren(el("b", "", t(bad ? "c_title" : "c_none"))); if (bad) { var u = el("ul"); u.append.apply(u, items); $("checks").append(u); }
      });
      async function load(name, read) {
        zip = null; zipErr = null; $("drop").classList.remove("good"); D.say(); $("checks").hidden = true;
        try { zip = await read(); zip.name = name; zip.notes = await inspect(zip); $("drop").classList.add("good"); if (zip.threads) $("threads").checked = true; } catch (e) { zipErr = e.message; $("zip").value = ""; D.say(e.message); $("msg").scrollIntoView({ block: "center" }); }
        D.paint();
      }
      $("zip").addEventListener("change", function () { var f = $("zip").files[0]; if (f) load(f.name, function () { return readZip(f); }); });
      ["dragenter", "dragover"].forEach(function (n) { $("drop").addEventListener(n, function () { $("drop").classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (n) { $("drop").addEventListener(n, function () { $("drop").classList.remove("over"); }); });
      async function setCover(f, label) { cover = await shrink(f, 1280, 720); var s = $("coverBox").querySelector("span"); $("coverBox").style.backgroundImage = "url(" + URL.createObjectURL(cover) + ")"; $("coverBox").classList.add("good"); s.dataset.t = label; s.textContent = t(label); }
      $("cover").addEventListener("change", async function () { var f = $("cover").files[0]; if (!f) return; try { await setCover(f, "u_cover_c"); D.say(); } catch (e) { D.say(e.message); } });
      $("shots").addEventListener("change", async function () { try { shots = await Promise.all(Array.from($("shots").files).slice(0, 4).map(function (f) { return shrink(f, 1600); })); $("thumbs").replaceChildren.apply($("thumbs"), shots.map(function (b) { return pic(URL.createObjectURL(b)); })); D.say(); } catch (e) { shots = []; D.say(e.message); } });
      function step(key, p) { $("prog").hidden = false; $("progText").textContent = t(key, { p: p }); if (p !== undefined) $("fill").style.width = p + "%"; }
      var busy = false; window.addEventListener("beforeunload", function (e) { if (busy) e.preventDefault(); });
      function wrong(code, node) { (node || $("msg")).scrollIntoView({ block: "center" }); if (node && node.focus) node.focus({ preventScroll: true }); throw new Error(code); }
      D.submit($("form"), async function () {
        var tags = Array.from($("tags").querySelectorAll("input:checked"), function (i) { return i.value; });
        if (!zip && !(now && now.play)) wrong(zipErr || "need_zip");
        if (!$("title").value.trim() || Array.from($("title").value.trim()).length > 40) wrong("bad_title", $("title"));
        if (!$("tagline").value.trim() || Array.from($("tagline").value.trim()).length > 80) wrong("bad_tagline", $("tagline"));
        if (!tags.length || tags.length > 4) wrong("bad_tags", $("tags"));
        if (!cover && !(now && now.cover)) wrong("need_cover", $("coverBox"));
        if (!$("agree").checked) wrong("not_agreed", $("agree"));
        var data = { title: $("title").value, tagline: $("tagline").value, about: $("about").value, controls: $("controls").value, tags: tags, phone: $("phone").checked, visibility: document.querySelector("[name=vis]:checked").value, agree: true };
        busy = true;
        try {
          step("up_info", 0);
          if (id) await D.api("/api/games/" + id, data); else { id = (await D.api("/api/games", data)).id; now = { shots: [] }; history.replaceState(null, "", "/upload?id=" + id); }
          var base = "/api/games/" + id;
          if (cover || shots.length) step("up_pics", 0);
          if (cover) { await put(base + "/image?slot=cover", cover); now.cover = true; cover = null; }
          for (var i = 0; i < shots.length; i++) await put(base + "/image?slot=" + i + (i ? "" : "&reset=1"), shots[i]);
          shots = [];
          if (zip) {
            var build = (await D.api(base + "/start", { files: zip.files.length, bytes: zip.bytes, threads: $("threads").checked })).build, sent = 0, part = {}, queue = zip.files.slice(), stop = null;
            var tell = function () { var n = sent; for (var k in part) n += part[k]; step("up_files", Math.min(99, Math.floor(n / zip.bytes * 100))); }; tell();
            var send = async function (f, b, w) {
              var to = base + "/file?b=" + build + "&p=" + encodeURIComponent(f.path), halted = function () { return !!stop; };
              if (b.size <= PIECE) return patient(function () { return put(to, b, function (x) { part[w] = Math.min(x, f.size); tell(); }); }, halted);
              var open = (await D.api(base + "/big", { build: build, path: f.path })).upload, tags = [];
              for (var at = 0; at < b.size; at += PIECE) await (async function (at) { tags.push((await patient(function () { return put(to + "&u=" + encodeURIComponent(open) + "&n=" + (tags.length + 1), b.slice(at, at + PIECE), function (x) { part[w] = Math.min(at + x, f.size); tell(); }); }, halted)).etag); })(at);
              await D.api(base + "/big", { build: build, path: f.path, upload: open, parts: tags });
            };
            await Promise.all([0, 1, 2, 3].map(async function (w) {
              for (var f; !stop && (f = queue.shift());) {
                var b = await zip.open(f);
                try { await send(f, b, w); } catch (e) { part[w] = 0; stop = stop || e; throw e; }
                part[w] = 0; sent += f.size; tell();
              }
            }));
            step("up_done", 100); await D.api(base + "/publish", { build: build });
          }
          if (draft) { keep(); try { await D.api("/api/drafts/" + secret + "/done", {}); } catch (e) { } }
          busy = false; location.href = "/g/" + id;
        } catch (e) { busy = false; $("prog").hidden = true; $("msg").scrollIntoView({ block: "center" }); throw e; }
      });
      if (draft) {
        $("sent").dataset.t = now ? "a_new" : "a_here"; $("sent").hidden = false; $("zipName").textContent = t("a_get"); $("zipNote").textContent = "";
        if (!now) { $("title").value = draft.title; $("tagline").value = draft.tagline; $("about").value = draft.about; $("controls").value = draft.controls; $("phone").checked = draft.phone; $("tags").querySelectorAll("input").forEach(function (i) { i.checked = draft.tags.indexOf(i.value) >= 0; }); }
        $("threads").checked = draft.threads;
        var bring = async function (what) { var r = await fetch("/api/drafts/" + secret + "/" + what, { headers: { "X-DS": "1" } }); if (!r.ok) throw new Error("no_draft"); return r.blob(); };
        await load(draft.title || "game", async function () { var b = await bring("game"); if (draft.kind === "files") return readFiles(JSON.parse(await b.text())); b.name = draft.kind === "html" ? "index.html" : "game.zip"; return readZip(b); });
        try { if (draft.cover) await setCover(await bring("cover"), "u_cover_c"); else if (!now) { if (document.fonts) await document.fonts.load("800 100px 'Bricolage Grotesque Variable'").catch(function () { }); await setCover(await nameCover(draft.title || "Demo"), "a_cover"); } } catch (e) { }
        D.paint();
      }
    },

    lemurs: async function (D) {
      var t = D.t, $ = D.$, list; try { list = (await D.api("/api/lemurs")).games; } catch (e) { D.say(e.message); return; }
      D.onLang.push(function () {
        var zh = window.DS.lang() === "zh"; document.title = t("l_title") + " | DemoSwap";
        $("lgrid").replaceChildren.apply($("lgrid"), list.map(function (g, i) {
          var a = el("a", "lgame"), img = pic(g.cover), two = /^(.*?[\u4e00-\u9fff]\S*)\s+([A-Za-z].*)$/.exec(g.title), d = el("div", "txt"), c = el("p", "chips flat"); a.href = "/g/" + g.id; img.width = 1280; img.height = 720; if (i < 2) img.loading = "eager";
          d.append(el("h2", "", two ? two[zh ? 1 : 2] : g.title), el("p", "", !zh && g.en || g.tagline)); if (g.tags.indexOf("multi") >= 0) c.append(el("span", "", t("l_multi"))); if (g.phone) c.append(el("span", "", t("l_phone"))); d.append(c); a.append(img, d); return a;
        }));
      }); D.paint(); $("lmore").hidden = false;
    },

    ai: async function (D) {
      document.querySelectorAll("[data-copy]").forEach(function (b) { b.addEventListener("click", async function () {
        try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = D.t("a_copied"); setTimeout(function () { b.textContent = D.t(b.dataset.t); }, 2500); } catch (e) { prompt("", b.dataset.copy); }
      }); });
    },

    game: async function (D) {
      var t = D.t, $ = D.$, m = /^\/g\/(\d+)/.exec(location.pathname), g, room = (/^\d{5}$/.exec(D.q.get("room") || "") || [""])[0]; // an invitation to play together
      if (!m) { location.replace("/"); return; }
      try { g = await D.api("/api/games/" + m[1]); } catch (e) { D.say(e.message); return; }
      $("info").hidden = false; $("gTitle").textContent = g.title; $("gTag").textContent = g.tagline; $("gDev").textContent = g.dev; $("gCode").textContent = g.id; $("gAbout").textContent = g.about; $("aboutSec").hidden = !g.about; $("gControls").textContent = g.controls; $("ctlT").hidden = $("gControls").hidden = !g.controls;
      if (g.cover) { $("coverImg").src = g.cover; $("coverImg").hidden = false; }
      $("gShots").replaceChildren.apply($("gShots"), g.shots.map(function (s) { return pic(s); }));
      $("play").hidden = !g.play; $("noBuild").hidden = !!g.play; $("phoneNote").hidden = g.phone || !matchMedia("(pointer:coarse)").matches; $("editRow").hidden = !g.mine; $("edit").href = "/upload?id=" + g.id; $("bossRow").hidden = !g.boss || g.removed;
      var state = g.removed ? "p_removed" : g.mine && g.visibility === "private" ? "p_private" : g.mine && g.visibility === "link" ? "p_link" : null;
      D.onLang.push(function () { document.title = g.title + " | DemoSwap"; $("state").hidden = !state; if (state) $("state").textContent = t(state); $("gTags").replaceChildren.apply($("gTags"), g.tags.map(function (x) { return el("span", "", t("tag_" + x)); })); }); D.paint();
      var found = [], loaded = false;
      function draw() { $("check").hidden = !g.mine || !g.play; $("checkText").textContent = t(found.length ? "k_only" : loaded ? "k_ok" : "k_wait"); $("checkList").replaceChildren.apply($("checkList"), found.map(function (x) { return el("li", "", t("k_" + x.kind, { a: x.what })); })); }
      D.onLang.push(draw); draw();
      if (g.mine && g.play) window.addEventListener("message", function (e) {
        var f = $("stage").querySelector("iframe"), d = e.data; if (!f || e.source !== f.contentWindow || e.origin !== new URL(g.play).origin || !d || d.ds !== "check") return;
        if (d.kind === "loaded") loaded = true;
        else if (/^(file|outside|error)$/.test(d.kind) && found.length < 40) { // a blocked address also fails to load: list it once
          var w = String(d.what).slice(0, 300); if (d.kind === "outside") found = found.filter(function (x) { return x.what !== w; }); if (!found.some(function (x) { return x.what === w; })) found.push({ kind: d.kind, what: w });
        }
        draw();
      });
      function run() {
        found = []; loaded = false; draw();
        var old = $("stage").querySelector("iframe"); if (old) old.remove();
        var f = el("iframe"); f.title = g.title; f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock"); f.allow = "autoplay; fullscreen; gamepad; cross-origin-isolated"; f.referrerPolicy = "no-referrer"; f.src = g.play + (g.mine || room ? "?" + [g.mine && "ds=check", room && "room=" + room].filter(Boolean).join("&") : "");
        f.addEventListener("load", function () { f.focus(); }); $("stage").append(f); $("play").hidden = $("coverImg").hidden = true; $("full").hidden = $("again").hidden = false;
      }
      function fill(on) { $("stage").classList.toggle("fill", on); document.body.style.overflow = on ? "hidden" : ""; }
      $("barName").textContent = g.title;
      $("leave").addEventListener("click", function () { fill(false); var f = $("stage").querySelector("iframe"); if (f) f.remove(); $("play").hidden = false; $("coverImg").hidden = !g.cover; $("full").hidden = $("again").hidden = true; });
      function begin() { if (g.phone && matchMedia("(pointer:coarse)").matches) fill(true); run(); D.api("/api/games/" + g.id + "/play", {}).catch(function () { }); }
      $("play").addEventListener("click", begin);
      if (room && g.play) begin(); // came through a friend's link: go straight in
      $("again").addEventListener("click", function () { room = ""; run(); });
      $("full").addEventListener("click", function () { var s = $("stage").querySelector("iframe"), go = s.requestFullscreen || s.webkitRequestFullscreen; if (go && !matchMedia("(pointer:coarse)").matches) go.call(s); else fill(true); s.focus(); });
      $("copy").addEventListener("click", async function () { try { await navigator.clipboard.writeText(location.origin + "/g/" + g.id); $("copy").textContent = t("p_copied"); setTimeout(function () { $("copy").textContent = t("p_copy"); }, 2500); } catch (e) { prompt("", location.origin + "/g/" + g.id); } });
      D.submit($("form"), async function () { await D.api("/api/games/" + g.id + "/report", { reason: $("reason").value, note: $("note").value }); $("note").value = ""; document.querySelector(".rep").open = false; D.say("r_sent", true); $("msg").scrollIntoView({ block: "center" }); });
      $("down").addEventListener("click", async function () { try { await D.api("/api/games/" + g.id + "/takedown", { on: true }); location.reload(); } catch (e) { D.say(e.message); } });
    }
  };
  // A game an AI handed in less than an hour ago that hasn't been published yet.
  function waiting(signedIn) { try { var k = JSON.parse(localStorage.getItem("ds_draft") || "null"); return k && Date.now() - k.at < 3600000 && (!signedIn || k.wait) ? k.id : null; } catch (e) { return null; } }
  window.DSpage = function (D) { if (pages[D.page]) pages[D.page](D); };

  /* ---------- on the account page ---------- */
  window.DSgames = async function (D) {
    if (waiting(true)) { location.replace("/upload"); return; }
    var t = D.t, $ = D.$, list = [], asking = null, reports = null;
    function act(key, run) { var b = el("button", "link", t(key)); b.type = "button"; b.addEventListener("click", run); return b; }
    function go(key, href) { var a = el("a", "link", t(key)); a.href = href; return a; }
    function row(g) {
      var a = el("div", "acts"), l;
      if (asking === g.id) {
        l = D.li(t("g_sure", { n: g.title }), "", a);
        a.append(act("yes_delete", async function () { try { await D.api("/api/games/" + g.id + "/delete", { confirm: true }); list = list.filter(function (x) { return x !== g; }); D.say("g_deleted", true); } catch (e) { D.say(e.message); } asking = null; draw(); }), act("cancel", function () { asking = null; draw(); }));
      } else {
        l = D.li(g.title, g.removed ? t("g_removed", { id: g.id }) : g.play ? t("g_row", { id: g.id, v: t("v_" + g.visibility), n: g.plays }) : t("g_nobuild", { id: g.id }), a);
        a.append(go("g_open", "/g/" + g.id)); if (!g.removed) a.append(go("g_edit", "/upload?id=" + g.id)); a.append(act("g_delete", function () { asking = g.id; draw(); }));
      }
      l.prepend(g.cover ? pic(g.cover, "gthumb") : el("div", "gthumb")); return l;
    }
    function draw() {
      $("myGames").replaceChildren.apply($("myGames"), list.map(row)); $("noGames").hidden = list.length > 0; $("newGame").hidden = false;
      if (reports) { $("reportsSec").hidden = false; $("noReports").hidden = reports.length > 0; $("reports").replaceChildren.apply($("reports"), reports.map(function (r) { var a = el("div", "acts"); a.append(go("g_open", "/g/" + r.game_id)); if (r.removed) a.append(act("g_restore", async function () { try { await D.api("/api/games/" + r.game_id + "/takedown", { on: false }); reports.forEach(function (x) { if (x.game_id === r.game_id) x.removed = 0; }); draw(); } catch (e) { D.say(e.message); } })); return D.li(r.title + ", " + t("r_" + r.reason), (r.note ? r.note + "\n" : "") + D.day(r.created_at), a); })); }
    }
    try { list = (await D.api("/api/my-games")).games; if (D.me.user.admin) reports = (await D.api("/api/reports")).reports; } catch (e) { return; }
    D.onLang.push(draw); D.paint();
  };
})();
