/* Chat panel: "Ask AI" (the site's /api/chat assistant) and "Visitors" (Giscus, one thread per tab plus a general one).
   Configure on the script tag: data-site, data-repo, data-repo-id, data-category, data-category-id. */
(function () {
  "use strict";
  var me = document.currentScript, cfg = me ? me.dataset : {};
  var SITE = cfg.site || document.title;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };
  // which tab this page is: the file name plus a kind/type parameter if it has one
  function pageKey() {
    var p = location.pathname.replace(/\/$/, "/index.html"), q = new URLSearchParams(location.search), k = q.get("kind") || q.get("type");
    return (p.split("/").pop() || "index.html").replace(/\.html$/, "") + (k ? ":" + k : "");
  }
  function pageName() { var h = document.querySelector("h1"); return (h ? h.textContent.trim() : document.title).slice(0, 80); }
  var css = ".wchat-btn{position:fixed;right:18px;bottom:18px;z-index:200;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;border:0;cursor:pointer;font:700 14px Inter,system-ui,sans-serif;color:#fff;background:linear-gradient(135deg,#7c5cff,#ff5fa2);box-shadow:0 10px 30px rgba(0,0,0,.35)}" +
    ".wchat{position:fixed;right:18px;bottom:76px;z-index:200;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 100px));display:flex;flex-direction:column;background:#14131c;color:#eeecf7;border:1px solid #2c2944;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.55);overflow:hidden;font:14px/1.5 Inter,system-ui,sans-serif}" +
    ".wchat[hidden]{display:none}.wchat header{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid #2c2944}.wchat header b{flex:1;font-size:14px}" +
    ".wchat .wtabs button,.wchat .wscope button{border:1px solid #2c2944;background:#1c1a29;color:#a29fbd;border-radius:999px;padding:5px 11px;font:600 12.5px inherit;cursor:pointer}.wchat .wtabs button.on,.wchat .wscope button.on{background:#7c5cff;border-color:#7c5cff;color:#fff}" +
    ".wchat .wx{border:0;background:none;color:#a29fbd;font-size:22px;cursor:pointer;line-height:1}.wpane{flex:1;display:flex;flex-direction:column;min-height:0}.wpane[hidden]{display:none}" +
    ".wmsgs{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}.wm{max-width:88%;padding:8px 11px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}.wm.u{align-self:flex-end;background:#7c5cff;color:#fff;border-bottom-right-radius:4px}.wm.a{align-self:flex-start;background:#201e31;border-bottom-left-radius:4px}.wm.e{align-self:center;background:none;color:#ff8a9a;font-size:12.5px}" +
    ".wform{display:flex;gap:6px;padding:10px;border-top:1px solid #2c2944}.wform textarea{flex:1;resize:none;height:42px;background:#1c1a29;color:#eeecf7;border:1px solid #2c2944;border-radius:12px;padding:9px 11px;font:inherit}.wform button{border:0;border-radius:12px;padding:0 14px;background:#7c5cff;color:#fff;font-weight:700;cursor:pointer}" +
    ".wnote{font-size:11.5px;color:#a29fbd;padding:0 12px 8px}.wscope{display:flex;gap:6px;padding:10px 12px 6px;align-items:center;flex-wrap:wrap}.wscope span{font-size:12px;color:#a29fbd}.wgiscus{flex:1;overflow:auto;padding:0 10px 10px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement("button"); btn.className = "wchat-btn notranslate"; btn.type = "button"; btn.innerHTML = "💬 Chat"; btn.setAttribute("aria-expanded", "false");
  var box = document.createElement("section"); box.className = "wchat"; box.hidden = true; box.setAttribute("aria-label", "Chat");
  box.innerHTML = '<header><b>Chat</b><span class="wtabs"><button type="button" data-t="ai" class="on">🤖 Ask AI</button> <button type="button" data-t="vis">👥 Visitors</button></span><button type="button" class="wx" aria-label="Close chat">×</button></header>' +
    '<div class="wpane" data-p="ai"><div class="wmsgs" aria-live="polite"></div><p class="wnote">AI answers can be wrong; check important facts in the linked sources. Your questions and the page text are sent to the assistant to answer them.</p><form class="wform"><textarea placeholder="Ask about this page or the site…" aria-label="Your question" maxlength="2000"></textarea><button type="submit">Send</button></form></div>' +
    '<div class="wpane" data-p="vis" hidden><div class="wscope"><span>Chat about:</span><button type="button" data-s="page" class="on"></button><button type="button" data-s="general">🌍 Everything on ' + esc(SITE) + '</button></div><div class="wgiscus"></div></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var msgs = box.querySelector(".wmsgs"), ta = box.querySelector("textarea"), history = [];
  box.querySelector('[data-s="page"]').textContent = "📄 " + pageName();
  function add(role, text) { var d = document.createElement("div"); d.className = "wm " + role; d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  add("a", "Hi! Ask me anything about " + pageName() + " or anything else on " + SITE + ".");
  btn.addEventListener("click", function () { box.hidden = !box.hidden; btn.setAttribute("aria-expanded", String(!box.hidden)); if (!box.hidden) ta.focus(); });
  box.querySelector(".wx").addEventListener("click", function () { box.hidden = true; btn.setAttribute("aria-expanded", "false"); });
  box.querySelector(".wtabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    box.querySelectorAll(".wtabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
    box.querySelectorAll(".wpane").forEach(function (p) { p.hidden = p.dataset.p !== b.dataset.t; });
    if (b.dataset.t === "vis" && !box.querySelector(".wgiscus iframe, .wgiscus script")) loadGiscus("page");
  });
  box.querySelector(".wscope").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    box.querySelectorAll(".wscope button").forEach(function (x) { x.classList.toggle("on", x === b); }); loadGiscus(b.dataset.s);
  });
  function loadGiscus(scope) {
    var g = box.querySelector(".wgiscus"); g.innerHTML = "";
    if (!cfg.repoId || !cfg.categoryId) { g.innerHTML = '<p class="wnote" style="padding-top:12px">Visitor chat is being set up and will open here soon.</p>'; return; }
    var s = document.createElement("script"); s.src = "https://giscus.app/client.js"; s.async = true; s.crossOrigin = "anonymous";
    var a = { repo: cfg.repo, "repo-id": cfg.repoId, category: cfg.category || "General", "category-id": cfg.categoryId, mapping: "specific", term: scope === "general" ? "General chat" : "Tab: " + pageKey(),
      strict: "1", "reactions-enabled": "1", "emit-metadata": "0", "input-position": "top", theme: "transparent_dark", lang: "en" };
    Object.keys(a).forEach(function (k) { s.setAttribute("data-" + k, a[k]); }); g.appendChild(s);
  }
  box.querySelector(".wform").addEventListener("submit", function (e) {
    e.preventDefault(); var q = ta.value.trim(); if (!q) return; ta.value = "";
    add("u", q); history.push({ role: "user", content: q });
    var wait = add("a", "…"), main = document.querySelector("main");
    fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-12), page: { title: pageName(), path: location.pathname + location.search, text: (main ? main.innerText : document.body.innerText).slice(0, 6000) } }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { if (x.ok && x.j.reply) { wait.textContent = x.j.reply; history.push({ role: "assistant", content: x.j.reply }); } else { wait.className = "wm e"; wait.textContent = x.j.error || "The assistant could not answer."; history.pop(); } })
      .catch(function () { wait.className = "wm e"; wait.textContent = "Could not reach the assistant. Check your connection."; history.pop(); });
  });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); box.querySelector(".wform").requestSubmit(); } });
})();
