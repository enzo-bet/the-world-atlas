/* World Atlases: phone layout, settings and app install. Shared by every atlas. */
(function () {
  "use strict";
  if (window.__atlasMobile) return;
  window.__atlasMobile = true;

  var KEY = "atlas-settings";
  var S = { text: 100, view: "auto", hideHeader: true, motion: "auto", pics: true, kids: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var root = document.documentElement;
  var isTouch = matchMedia("(pointer: coarse)").matches;
  var phoneMQ = matchMedia("(max-width: 760px)");
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) root.classList.add("m-app");

  /* ---------- styles ---------- */
  var css = [
    "html.m-reduce *,html.m-reduce *::before,html.m-reduce *::after{animation-duration:.001s!important;animation-iteration-count:1!important;transition-duration:.001s!important;scroll-behavior:auto!important}",
    "html.m-reduce [class*=reveal],html.m-reduce .reveal{opacity:1!important;transform:none!important}",
    "html.m-nopics img:not(.m-keep):not([src$='.svg']){display:none!important}",
    "html.m-nopics .pic,html.m-nopics .cover{background-image:none!important}",
    "#m-bar,#m-gear,#m-sheet,#m-shade{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-tap-highlight-color:transparent}",
    "#m-bar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:9990;background:rgba(14,13,22,.96);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid rgba(255,255,255,.1);padding:4px 4px calc(4px + env(safe-area-inset-bottom));justify-content:space-around}",
    "#m-bar button,#m-bar a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:#cfd2e6;font-size:11px;padding:6px 2px;min-height:50px;text-decoration:none;cursor:pointer;border-radius:10px}",
    "#m-bar button:active,#m-bar a:active{background:rgba(255,255,255,.08)}",
    "#m-bar svg,#m-gear svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
    "#m-gear{position:fixed;left:16px;bottom:16px;z-index:9990;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:rgba(20,19,30,.92);color:#e6e8f5;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.35)}",
    "#m-shade{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9995;opacity:0;pointer-events:none;transition:opacity .2s}",
    "#m-shade.on{opacity:1;pointer-events:auto}",
    "#m-sheet{position:fixed;z-index:9996;left:50%;bottom:0;width:min(440px,100%);max-height:88vh;overflow:auto;transform:translate(-50%,105%);transition:transform .25s ease;background:#16151f;color:#e9eaf4;border-radius:18px 18px 0 0;border:1px solid rgba(255,255,255,.1);padding:8px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.5)}",
    "#m-sheet.on{transform:translate(-50%,0)}",
    "#m-sheet .m-grab{width:40px;height:4px;border-radius:2px;background:rgba(255,255,255,.25);margin:4px auto 10px}",
    "#m-sheet h2{font-size:18px;margin:0 0 4px;font-weight:700;color:#fff}",
    "#m-sheet .m-sub{font-size:13px;color:#a3a6bd;margin:0 0 12px}",
    "#m-sheet .m-row{padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}",
    "#m-sheet .m-lab{font-size:14px;font-weight:600;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px}",
    "#m-sheet .m-hint{font-size:12px;color:#9a9db3;font-weight:400;margin-top:4px}",
    "#m-sheet .m-seg{display:flex;gap:6px;flex-wrap:wrap}",
    "#m-sheet .m-seg button{flex:1;min-width:64px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#e9eaf4;font-size:13px;cursor:pointer}",
    "#m-sheet .m-seg button[aria-pressed=true]{background:#7c6cff;border-color:#7c6cff;color:#fff;font-weight:700}",
    "#m-sheet .m-sw{position:relative;width:48px;height:28px;flex:none;border-radius:14px;border:0;background:rgba(255,255,255,.18);cursor:pointer}",
    "#m-sheet .m-sw::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}",
    "#m-sheet .m-sw[aria-checked=true]{background:#7c6cff}",
    "#m-sheet .m-sw[aria-checked=true]::after{left:23px}",
    "#m-sheet select{width:100%;min-height:42px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#211f2e;color:#e9eaf4;font-size:15px;padding:0 10px}",
    "#m-sheet .m-btn{width:100%;min-height:44px;border-radius:12px;border:0;background:#7c6cff;color:#fff;font-size:15px;font-weight:700;cursor:pointer}",
    "#m-sheet .m-btn.m-ghost{background:rgba(255,255,255,.08);color:#e9eaf4;font-weight:600;margin-top:8px}",
    "#m-sheet .m-steps{font-size:13px;color:#c9cbe0;line-height:1.55;margin:6px 0 0;padding-left:18px}",
    "@media (max-width:760px){",
    "  html.m-on #m-bar{display:flex}",
    "  html.m-on #m-gear{display:none}",
    "  html.m-on body{padding-bottom:calc(64px + var(--m-ad,0px) + env(safe-area-inset-bottom))!important}",
    "  html.m-on input,html.m-on select,html.m-on textarea{font-size:16px!important}",
    "  html.m-on .m-langhide{display:none!important}",
    "  html.m-on .m-hdr{transition:transform .25s ease}",
    "  html.m-on.m-hdr-up .m-hdr{transform:translateY(-110%)}",
    "  html.m-on a,html.m-on button{touch-action:manipulation}",
    "}",
    "html.m-desktop #m-bar{display:none!important}",
    "html.m-desktop #m-gear{display:flex!important}",
    "@media print{#m-bar,#m-gear,#m-sheet,#m-shade{display:none!important}}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "m-style";
  st.textContent = css;
  (document.head || root).appendChild(st);

  /* ---------- apply settings ---------- */
  var MATURE = /\b(wars?|warfare|battles?|sieges?|massacres?|genocides?|terror\w*|weapons?|firearms?|guns?|rifles?|bombs?|missiles?|crimes?|criminals?|murder\w*|killers?|assassin\w*|executions?|prisons?|torture|drugs?|narcotics?|cocktails?|beers?|wines?|spirits|liquors?|whisk\w*|vodka|rum|gin|sake|alcohol\w*|brewer\w*|distiller\w*|tobacco|cigars?|cannabis|sex\w*|erotic|nud\w*|horror|slasher|epidemics?|pandemics?|plagues?|poisons?|deaths?|disasters?|crash\w*|shipwrecks?|attacks?|military|armies|army|conflicts?)\b/i;
  function kidsCss() {
    var el = document.getElementById("m-kidscss"); if (!S.kids) { if (el) el.textContent = ""; return; }
    if (!el) { el = document.createElement("style"); el.id = "m-kidscss"; (document.head || root).appendChild(el); }
    var K = (window.MA && MA.KINDS) || {}, hide = [];
    Object.keys(K).forEach(function (k) { if (MATURE.test(k + " " + (K[k][0] || ""))) hide.push(k); });
    var css = "html.m-kids{font-size:112%}html.m-kids .card .pic{aspect-ratio:1/1}html.m-kids .grid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))!important}";
    hide.forEach(function (k) { css += "html.m-kids .k-" + k + ",html.m-kids [data-k=\"" + k + "\"]:not(#m-x),html.m-kids a[href*=\"kind=" + k + "&\"],html.m-kids a[href$=\"kind=" + k + "\"]{display:none!important}"; });
    if (/alcohol|drinks|beer|wine/i.test(location.hostname + " " + document.title)) css += "html.m-kids body>*:not(#m-bar):not(#m-sheet):not(#m-shade):not(#m-gear){filter:blur(14px);pointer-events:none}html.m-kids body::before{content:\"This atlas is about alcoholic drinks and is for adults. Turn off Kids mode in Settings to see it.\";position:fixed;z-index:9;inset:40% 10% auto;text-align:center;font:700 20px sans-serif;color:#fff;background:#222a;padding:20px;border-radius:16px}";
    el.textContent = css;
  }
  window.addEventListener("load", function () { if (S.kids) kidsCss(); });
  function apply() {
    root.style.zoom = S.text === 100 ? "" : String(S.text / 100);
    var reduce = S.motion === "reduce" || (S.motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    root.classList.toggle("m-reduce", reduce);
    root.classList.toggle("m-nopics", !S.pics);
    root.classList.toggle("m-kids", !!S.kids); kidsCss();
    root.classList.toggle("m-desktop", S.view === "desktop");
    root.classList.toggle("m-on", S.view !== "desktop");
    var vp = document.querySelector("meta[name=viewport]");
    if (!vp) { vp = document.createElement("meta"); vp.name = "viewport"; document.head.appendChild(vp); }
    if (!vp.dataset.orig) vp.dataset.orig = vp.content || "width=device-width, initial-scale=1";
    var want = S.view === "desktop" && isTouch ? "width=1200" : vp.dataset.orig;
    if (vp.content !== want) vp.content = want;
    if (!S.hideHeader) root.classList.remove("m-hdr-up");
    liftFixed();
  }

  /* ---------- helpers that find each site's own controls ---------- */
  function q(sel) { return document.querySelector(sel); }
  function header() { return q("body > header") || q("header.site-header") || q("header") || q(".topbar") || q("nav.top"); }
  function langSelect() {
    var all = document.querySelectorAll("select");
    for (var i = 0; i < all.length; i++) {
      var s = all[i];
      if (s.id === "m-lang") continue;
      if (s.querySelector("option[value=es]") && s.querySelector("option[value=fr]")) return s;
    }
    return null;
  }
  function searchBox() {
    var all = document.querySelectorAll("input[type=search], input[placeholder]");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest("#m-sheet")) continue;
      if (el.type === "search" || /search|look up|find/i.test(el.placeholder)) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 || el.offsetParent) return el;
      }
    }
    return null;
  }
  function randomBtn() {
    var all = document.querySelectorAll("button, a");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest("#m-bar,#m-sheet")) continue;
      var t = (el.getAttribute("aria-label") || "") + " " + (el.title || "") + " " + el.textContent;
      if (/random|surprise me/i.test(t) && t.length < 80) return el;
    }
    return null;
  }
  function homeHref() {
    var h = header();
    var a = h && h.querySelector("a[href]");
    var href = a ? a.getAttribute("href") : "/";
    if (!href || href.charAt(0) === "#") href = "/";
    return href;
  }
  function siteName() {
    var t = document.title.split(/\s[·|–—-]\s/);
    var m = q("link[rel=manifest]");
    return (t.length > 1 ? t[t.length - 1] : t[0]).trim() || "this atlas";
  }

  /* Move floating buttons (chat, back to top) above the tab bar on phones */
  var lifted = [];
  function liftFixed() {
    lifted.forEach(function (o) { o.el.style.bottom = o.orig; });
    lifted = [];
    if (!(phoneMQ.matches && S.view !== "desktop")) return;
    var els = document.body ? document.body.querySelectorAll("body > *, body > * > button, body > * > a") : [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (/^m-/.test(el.id || "")) continue;
      if (isAd(el)) continue; // never move ads
      var cs = getComputedStyle(el);
      if (cs.position !== "fixed") continue;
      var b = parseFloat(cs.bottom);
      if (isNaN(b) || b > 120 || el.offsetHeight > 200) continue;
      lifted.push({ el: el, orig: el.style.bottom });
      el.style.bottom = "calc(" + (b + 66 + (adH > 0 ? adH : 0)) + "px + env(safe-area-inset-bottom))";
    }
  }

  /* Ads: AdSense is never moved or covered. If a bottom anchor ad shows, the tab bar sits above it. */
  function isAd(el) {
    return !!(el.matches && el.matches("ins.adsbygoogle, iframe[id^=google_ads], iframe[id^=aswift], [id^=google_ads], .google-auto-placed, [data-anchor-status]")) ||
      !!(el.querySelector && el.querySelector("ins.adsbygoogle, iframe[id^=aswift], iframe[id^=google_ads]"));
  }
  function bottomAdHeight() {
    var ads = document.querySelectorAll("ins.adsbygoogle[data-anchor-status], ins.adsbygoogle[data-anchor-shown]");
    var h = 0;
    for (var i = 0; i < ads.length; i++) {
      var a = ads[i];
      if (a.getAttribute("data-anchor-status") === "dismissed") continue;
      var r = a.getBoundingClientRect();
      if (r.height > 0 && r.bottom >= innerHeight - 2 && r.top > innerHeight / 2) h = Math.max(h, r.height);
    }
    return h;
  }
  var adH = -1;
  function fitAds() {
    var bar = document.getElementById("m-bar");
    if (!bar) return;
    var h = bottomAdHeight();
    if (h === adH) return;
    adH = h;
    bar.style.bottom = h ? h + "px" : "";
    if (document.body) document.body.style.setProperty("--m-ad", h + "px");
    liftFixed();
  }
  function watchAds() {
    if (!window.MutationObserver || !document.body) return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; fitAds(); }, 300);
    }).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ["style", "data-anchor-status"] });
    setInterval(fitAds, 2000);
    window.addEventListener("resize", fitAds);
  }

  /* ---------- icons ---------- */
  var I = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    dice: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
  };

  /* ---------- settings sheet ---------- */
  var installEvt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; renderInstall(); });
  window.addEventListener("appinstalled", function () { installEvt = null; renderInstall(); });

  var sheet, shade, lastFocus;
  function seg(name, opts, cur) {
    return '<div class="m-seg" role="group">' + opts.map(function (o) {
      return '<button type="button" data-set="' + name + '" data-val="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + "</button>";
    }).join("") + "</div>";
  }
  function sw(name, on) {
    return '<button type="button" class="m-sw" role="switch" data-sw="' + name + '" aria-checked="' + !!on + '" aria-label="' + name + '"></button>';
  }
  function buildSheet() {
    shade = document.createElement("div");
    shade.id = "m-shade";
    shade.addEventListener("click", closeSheet);
    sheet = document.createElement("div");
    sheet.id = "m-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "Settings");
    document.body.appendChild(shade);
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.set) {
        var v = b.dataset.val;
        S[b.dataset.set] = /^\d+$/.test(v) ? +v : v;
      } else if (b.dataset.sw) {
        S[b.dataset.sw] = !S[b.dataset.sw];
      } else if (b.id === "m-install") {
        if (installEvt) { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; renderInstall(); }); }
        return;
      } else if (b.id === "m-reset") {
        S = { text: 100, view: "auto", hideHeader: true, motion: "auto", pics: true, kids: false };
      } else if (b.id === "m-close") {
        closeSheet(); return;
      } else return;
      save(); apply(); renderSheet();
    });
    sheet.addEventListener("change", function (e) {
      if (e.target.id === "m-lang") {
        var orig = langSelect();
        if (orig) { orig.value = e.target.value; orig.dispatchEvent(new Event("change", { bubbles: true })); orig.dispatchEvent(new Event("input", { bubbles: true })); }
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("on")) closeSheet(); });
  }
  function renderInstall() {
    var box = sheet && sheet.querySelector("#m-installbox");
    if (!box) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (standalone) {
      box.innerHTML = '<div class="m-hint">You are using the app. 👍</div>';
    } else if (installEvt) {
      box.innerHTML = '<button type="button" class="m-btn" id="m-install">Install the app</button><div class="m-hint">Adds ' + siteName() + ' to your home screen. Works offline for pages you have opened.</div>';
    } else if (ios) {
      box.innerHTML = '<ol class="m-steps"><li>Tap the <b>Share</b> button in Safari (the square with an arrow).</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. It opens full screen like an app.</li></ol>';
    } else {
      box.innerHTML = '<ol class="m-steps"><li>Android: open the browser menu <b>⋮</b> and tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Computer: click the install icon at the right end of the address bar.</li></ol>';
    }
  }
  function renderSheet() {
    var lang = langSelect();
    var langHtml = "";
    if (lang) {
      langHtml = '<div class="m-row"><div class="m-lab">Language</div><select id="m-lang" aria-label="Language">' + lang.innerHTML + "</select></div>";
    }
    sheet.innerHTML =
      '<div class="m-grab"></div>' +
      '<h2>Settings</h2><p class="m-sub">Saved on this device for ' + siteName() + ".</p>" +
      langHtml +
      '<div class="m-row"><div class="m-lab">Text size</div>' + seg("text", [[90, "Small"], [100, "Normal"], [115, "Large"], [130, "Extra large"]], S.text) + "</div>" +
      '<div class="m-row"><div class="m-lab">Layout</div>' + seg("view", [["auto", "Fit my screen"], ["desktop", "Desktop site"]], S.view) + '<div class="m-hint">Desktop site shows the full computer layout on a phone.</div></div>' +
      '<div class="m-row"><div class="m-lab">Hide the top bar while scrolling ' + sw("hideHeader", S.hideHeader) + '</div><div class="m-hint">More room to read on phones. Scroll up to bring it back.</div></div>' +
      '<div class="m-row"><div class="m-lab">Show pictures ' + sw("pics", S.pics) + '</div><div class="m-hint">Turn off to save mobile data.</div></div>' +
      '<div class="m-row"><div class="m-lab">Kids mode ' + sw("kids", S.kids) + '</div><div class="m-hint">Bigger pictures and text, and hides lists about wars, crimes, weapons, alcohol and other grown-up topics.</div></div>' +
      '<div class="m-row"><div class="m-lab">Animations</div>' + seg("motion", [["auto", "Auto"], ["full", "On"], ["reduce", "Off"]], S.motion) + "</div>" +
      '<div class="m-row"><div class="m-lab">Get the app</div><div id="m-installbox"></div></div>' +
      '<div class="m-row"><button type="button" class="m-btn m-ghost" id="m-reset">Reset settings</button><button type="button" class="m-btn m-ghost" id="m-close">Done</button></div>';
    if (lang) sheet.querySelector("#m-lang").value = lang.value;
    renderInstall();
  }
  function openSheet() {
    if (!sheet) buildSheet();
    renderSheet();
    lastFocus = document.activeElement;
    shade.classList.add("on");
    sheet.classList.add("on");
    var f = sheet.querySelector("button, select");
    if (f) f.focus({ preventScroll: true });
  }
  function closeSheet() {
    shade.classList.remove("on");
    sheet.classList.remove("on");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  window.atlasSettings = openSheet;

  /* ---------- tab bar ---------- */
  function goSearch() {
    var s = searchBox();
    if (s) {
      root.classList.remove("m-hdr-up");
      s.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(function () { s.focus(); }, 250);
    } else {
      try { sessionStorage.setItem("m-focus-search", "1"); } catch (e) {}
      location.href = homeHref();
    }
  }
  function buildBar() {
    var bar = document.createElement("nav");
    bar.id = "m-bar";
    bar.setAttribute("aria-label", "Quick menu");
    var rnd = randomBtn();
    var html = '<a href="' + homeHref().replace(/"/g, "&quot;") + '">' + I.home + "<span>Home</span></a>" +
      '<button type="button" data-a="search">' + I.search + "<span>Search</span></button>";
    if (rnd) html += '<button type="button" data-a="random">' + I.dice + "<span>Random</span></button>";
    html += '<button type="button" data-a="favs" aria-haspopup="dialog">' + STAR + "<span>Favorites</span><span class=\"m-fcount\" hidden></span></button>" +
      '<button type="button" data-a="settings" aria-haspopup="dialog">' + I.gear + "<span>Settings</span></button>";
    bar.innerHTML = html;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var a = b.dataset.a;
      if (a === "search") goSearch();
      else if (a === "random") { var r = randomBtn(); if (r) r.click(); }
      else if (a === "top") { root.classList.remove("m-hdr-up"); window.scrollTo({ top: 0, behavior: "smooth" }); }
      else if (a === "favs") openFavs();
      else if (a === "settings") openSheet();
    });
    document.body.appendChild(bar);

    var gear = document.createElement("button");
    gear.id = "m-gear";
    gear.type = "button";
    gear.title = "Settings";
    gear.setAttribute("aria-label", "Settings");
    gear.innerHTML = I.gear;
    gear.addEventListener("click", openSheet);
    document.body.appendChild(gear);
  }

  /* ---------- header: hide on scroll down, language moved into settings ---------- */
  function setupHeader() {
    var h = header();
    if (h) {
      var cs = getComputedStyle(h);
      if (cs.position === "sticky" || cs.position === "fixed") h.classList.add("m-hdr");
    }
    function hideLang() {
      var hh = header();
      var lang = langSelect();
      if (lang && hh && hh.contains(lang)) {
        var box = lang.closest("label") || lang;
        if (box.parentElement && box.parentElement !== hh && box.parentElement.children.length === 1 && box.parentElement.tagName !== "NAV") box = box.parentElement;
        box.classList.add("m-langhide");
      }
    }
    hideLang();
    window.addEventListener("load", hideLang);
    setTimeout(hideLang, 1200);
    setTimeout(hideLang, 3500);
    var lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.scrollY;
        if (!S.hideHeader || !phoneMQ.matches || y < 120) root.classList.remove("m-hdr-up");
        else if (y > lastY + 6) root.classList.add("m-hdr-up");
        else if (y < lastY - 6) root.classList.remove("m-hdr-up");
        lastY = y;
      });
    }, { passive: true });
    document.addEventListener("focusin", function (e) { if (h && h.contains(e.target)) root.classList.remove("m-hdr-up"); });
  }

  /* ---------- app install: manifest + offline worker ---------- */
  function setupApp() {
    if (!q("link[rel=manifest]")) {
      var l = document.createElement("link");
      l.rel = "manifest";
      l.href = "/manifest.webmanifest";
      document.head.appendChild(l);
    }
    if (!q("meta[name=theme-color]")) {
      var m = document.createElement("meta");
      m.name = "theme-color";
      m.content = "#0e0d16";
      document.head.appendChild(m);
    }
    if (!q("link[rel=apple-touch-icon]")) {
      var a = document.createElement("link");
      a.rel = "apple-touch-icon";
      a.href = "/icon-180.png";
      document.head.appendChild(a);
    }
    [["apple-mobile-web-app-capable", "yes"], ["mobile-web-app-capable", "yes"], ["apple-mobile-web-app-status-bar-style", "black-translucent"]].forEach(function (p) {
      if (!q("meta[name=" + p[0] + "]")) { var e = document.createElement("meta"); e.name = p[0]; e.content = p[1]; document.head.appendChild(e); }
    });
    if (!q("meta[name=apple-mobile-web-app-title]")) {
      var t = document.createElement("meta"); t.name = "apple-mobile-web-app-title"; t.content = siteName(); document.head.appendChild(t);
    }
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
    }
  }

  /* ---------- favorites: a star on every card and entry window, and a Favorites tab ---------- */
  var FKEY = "atlas-favs", favs = [], fsheet, fshade, fLastFocus;
  function loadFavs() { try { favs = JSON.parse(localStorage.getItem(FKEY) || "[]") || []; } catch (e) { favs = []; } if (!Array.isArray(favs)) favs = []; }
  function saveFavs() { try { localStorage.setItem(FKEY, JSON.stringify(favs)); } catch (e) {} refreshStars(); }
  function favIdx(id) { for (var i = 0; i < favs.length; i++) if (favs[i].id === id) return i; return -1; }
  function fesc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';
  var FCSS = [
    ".m-star{position:absolute;bottom:6px;right:6px;z-index:3;width:34px;height:34px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;background:rgba(10,10,18,.62);color:#fff;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);transition:transform .12s,background .12s;-webkit-tap-highlight-color:transparent}",
    ".m-star svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round}",
    ".m-star:hover{transform:scale(1.1);background:rgba(10,10,18,.8)}",
    ".m-star.on{color:#ffc83d}.m-star.on svg{fill:#ffc83d;stroke:#ffc83d}",
    ".m-star.m-pop{animation:mpop .3s ease}@keyframes mpop{50%{transform:scale(1.35)}}",
    ".m-dstar{display:inline-flex;align-items:center;gap:7px;margin:4px 0 10px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,200,61,.55);background:rgba(255,200,61,.1);color:inherit;font:600 14px system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;cursor:pointer}",
    ".m-dstar svg{width:18px;height:18px;fill:none;stroke:#ffc83d;stroke-width:1.9;stroke-linejoin:round}",
    ".m-dstar.on{background:#ffc83d;border-color:#ffc83d;color:#1a1400}.m-dstar.on svg{fill:#1a1400;stroke:#1a1400}",
    "#m-fsheet,#m-fshade{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
    "#m-fshade{position:fixed;inset:0;z-index:9995;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s}#m-fshade.on{opacity:1;pointer-events:auto}",
    "#m-fsheet{position:fixed;z-index:9996;left:50%;bottom:0;width:min(560px,100%);max-height:88vh;overflow:auto;transform:translate(-50%,105%);transition:transform .25s ease;background:#16151f;color:#e9eaf4;border-radius:20px 20px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.5)}",
    "#m-fsheet.on{transform:translate(-50%,0)}",
    "@media (min-width:761px){#m-fsheet{bottom:auto;top:50%;border-radius:20px;transform:translate(-50%,-40%);opacity:0;pointer-events:none;transition:transform .2s,opacity .2s}#m-fsheet.on{transform:translate(-50%,-50%);opacity:1;pointer-events:auto}}",
    "#m-fsheet .m-grab{width:40px;height:4px;border-radius:2px;background:rgba(255,255,255,.25);margin:4px auto 10px}",
    "#m-fsheet .m-fhead{display:flex;align-items:center;justify-content:space-between;gap:10px}",
    "#m-fsheet h2{font-size:19px;margin:0;font-weight:700;color:#fff;display:flex;align-items:center;gap:8px}#m-fsheet h2 svg{width:22px;height:22px;fill:#ffc83d;stroke:#ffc83d;stroke-width:1.5}",
    "#m-fsheet .m-x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;font-size:22px;cursor:pointer}",
    "#m-fsheet .m-sub{font-size:13px;color:#a3a6bd;margin:6px 0 12px}",
    "#m-fsheet .m-ftools{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}",
    "#m-fsheet .m-ftools button,#m-fsheet .m-ftools select{min-height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#e9eaf4;font-size:13px;padding:0 10px;cursor:pointer}",
    "#m-fsheet .m-ftools input{flex:1;min-width:120px;min-height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#211f2e;color:#e9eaf4;font-size:14px;padding:0 10px}",
    "#m-fsheet .m-flist{display:grid;grid-template-columns:1fr;gap:8px}",
    "#m-fsheet .m-fi{display:flex;align-items:center;gap:12px;padding:8px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}",
    "#m-fsheet .m-fopen{flex:1;display:flex;align-items:center;gap:12px;min-width:0;background:none;border:0;color:inherit;text-align:left;cursor:pointer;padding:0;font:inherit}",
    "#m-fsheet .m-fpic{width:54px;height:54px;flex:none;border-radius:10px;background:#262434 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:24px;overflow:hidden}",
    "#m-fsheet .m-fpic img{width:100%;height:100%;object-fit:cover}",
    "#m-fsheet .m-fname{display:block;font-weight:650;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#m-fsheet .m-fkind{display:block;font-size:12.5px;color:#a3a6bd;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#m-fsheet .m-fdel{width:36px;height:36px;flex:none;border-radius:50%;border:0;background:transparent;color:#ffc83d;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    "#m-fsheet .m-fdel svg{width:20px;height:20px;fill:#ffc83d;stroke:#ffc83d;stroke-width:1.5}",
    "#m-fsheet .m-fempty{text-align:center;padding:26px 10px;color:#a3a6bd;font-size:14px;line-height:1.6}#m-fsheet .m-fempty b{color:#ffc83d}",
    "#m-fsheet .m-fbtn{width:100%;min-height:44px;border-radius:12px;border:0;background:rgba(255,255,255,.08);color:#e9eaf4;font-size:14px;font-weight:600;cursor:pointer;margin-top:12px}",
    "#m-fgear{position:fixed;left:16px;bottom:68px;z-index:9990;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:rgba(20,19,30,.92);color:#ffc83d;display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}",
    "#m-fgear svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}#m-fgear.has svg{fill:#ffc83d}",
    "@media (min-width:761px){#m-fgear{display:flex}}html.m-desktop #m-fgear{display:flex}",
    ".m-favlink svg{width:15px;height:15px;fill:#ffc83d;stroke:#ffc83d;vertical-align:-2px;margin-right:4px}",
    "@media (max-width:760px){html.m-on .m-favlink{display:none!important}}",
    ".m-fcount{position:absolute;top:2px;left:50%;margin-left:6px;min-width:16px;height:16px;border-radius:8px;background:#ffc83d;color:#1a1400;font-size:10px;font-weight:800;line-height:16px;text-align:center;padding:0 4px}",
    "#m-ftoast{position:fixed;left:50%;bottom:calc(84px + var(--m-ad,0px));transform:translate(-50%,20px);z-index:9997;background:#ffc83d;color:#1a1400;font:700 14px system-ui,sans-serif;padding:10px 16px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;box-shadow:0 6px 20px rgba(0,0,0,.35)}",
    "#m-ftoast.on{opacity:1;transform:translate(-50%,0)}",
    "#m-bar button{position:relative}",
    "@media print{.m-star,.m-dstar,#m-fgear,#m-fsheet,#m-fshade,#m-ftoast{display:none!important}}"
  ].join("\n");

  // what a card or entry is: [id, name, picture, what kind, how to open it]
  function cardInfo(el) {
    var k = el.getAttribute("data-k"), q = el.getAttribute("data-q"), href = el.tagName === "A" ? el.getAttribute("href") : "";
    var id = k && q ? k + ":" + q : href ? "u:" + href : "";
    if (!id) return null;
    var h = el.querySelector("h3,h4,figcaption b,figcaption,.name,b,strong");
    var name = (h && h.textContent.trim()) || (el.getAttribute("aria-label") || el.title || "").replace(/: more details$/, "").trim();
    if (!name) return null;
    var img = el.querySelector("img"), pic = img ? (img.currentSrc || img.getAttribute("src") || "") : "";
    if (/^data:/.test(pic)) pic = "";
    var kind = "";
    if (k && window.MA && MA.KINDS && MA.KINDS[k]) kind = MA.KINDS[k][1] + " " + MA.KINDS[k][0];
    else { var m = el.querySelector(".meta,small,.sub,p"); kind = m ? m.textContent.trim().slice(0, 80) : ""; }
    var ico = k && window.MA && MA.KINDS && MA.KINDS[k] ? MA.KINDS[k][1] : "";
    return { id: id, k: k || "", q: q || "", u: href && !k ? href : "", n: name.slice(0, 140), p: pic, s: kind, i: ico, t: Date.now() };
  }
  var CARDS = ".card[data-k][data-q], article[data-k][data-q], figure[data-k][data-q], a.card[href^='#/e/'], a.gcard[href^='#/e/'], a.vcard[href]";
  function addStars(root0) {
    var els = (root0 || document).querySelectorAll(CARDS);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.querySelector(":scope > .m-star, :scope .pic > .m-star, :scope .epic > .m-star") || el.closest("#m-fsheet,#dbody .links")) continue;
      var box = el.querySelector(".pic") || el;
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      var b = document.createElement("button");
      b.type = "button"; b.className = "m-star"; b.innerHTML = STAR;
      box.appendChild(b);
      setStar(b, el);
    }
  }
  function setStar(b, el) {
    var inf = cardInfo(el); if (!inf) { b.remove(); return; }
    var on = favIdx(inf.id) >= 0;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", (on ? "Remove " : "Add ") + inf.n + (on ? " from favorites" : " to favorites"));
    b.title = on ? "Remove from favorites" : "Add to favorites";
  }
  function refreshStars() {
    var bs = document.querySelectorAll(".m-star");
    for (var i = 0; i < bs.length; i++) { var el = bs[i].closest(CARDS); if (el) setStar(bs[i], el); }
    var d = document.querySelectorAll(".m-dstar");
    for (var j = 0; j < d.length; j++) paintDStar(d[j]);
    var n = favs.length, c = document.querySelectorAll(".m-fcount");
    for (var k = 0; k < c.length; k++) { c[k].textContent = n > 99 ? "99+" : n; c[k].hidden = !n; }
    var g = document.getElementById("m-fgear"); if (g) g.classList.toggle("has", n > 0);
    if (fsheet && fsheet.classList.contains("on")) renderFavs();
  }
  var toastT;
  function toast(msg) {
    var t = document.getElementById("m-ftoast");
    if (!t) { t = document.createElement("div"); t.id = "m-ftoast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 1600);
  }
  function toggleFav(inf, btn) {
    loadFavs();
    var i = favIdx(inf.id);
    if (i >= 0) { favs.splice(i, 1); toast("Removed from favorites"); }
    else { favs.unshift(inf); toast("★ Added to favorites"); }
    saveFavs();
    if (btn) { btn.classList.remove("m-pop"); void btn.offsetWidth; btn.classList.add("m-pop"); }
  }
  // the entry window of the atlas sites (common.js tells us which entry it shows)
  var curEntry = null;
  function paintDStar(b) {
    var inf = b._inf; if (!inf) return;
    var on = favIdx(inf.id) >= 0;
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    b.innerHTML = STAR + "<span>" + (on ? "In your favorites" : "Add to favorites") + "</span>";
  }
  function putDStar(where, inf) {
    if (!where || !inf) return;
    var old = where.parentNode && where.parentNode.querySelector(".m-dstar"); if (old) old.remove();
    var b = document.createElement("button"); b.type = "button"; b.className = "m-dstar"; b._inf = inf;
    where.insertAdjacentElement("afterend", b); paintDStar(b);
  }
  function onDetail(k, x) {
    var body = document.getElementById("dbody"); if (!body || !x) return;
    var h = body.querySelector("h2"); var img = body.querySelector(".dpic img");
    var K = window.MA && MA.KINDS && MA.KINDS[k];
    curEntry = { id: k + ":" + x[1], k: k, q: String(x[1]), u: "", n: (h ? h.textContent.trim() : String(x[0])).slice(0, 140), p: img ? (img.getAttribute("src") || "") : "", s: K ? K[1] + " " + K[0] : "", i: K ? K[1] : "", t: Date.now() };
    putDStar(h, curEntry);
  }
  // The World Atlas: entries are pages of its own (#/e/atlas/kind/id)
  function onRoute() {
    if (!/^#\/e\//.test(location.hash)) return;
    var tries = 0, h0 = location.hash;
    (function look() {
      var h = document.querySelector("main h1");
      if (!h || location.hash !== h0) { if (tries++ < 20 && location.hash === h0) setTimeout(look, 150); return; }
      if (h.nextElementSibling && h.nextElementSibling.classList.contains("m-dstar")) return;
      var img = document.querySelector("main .epic img, main .dpic img, main article img"), kick = h.previousElementSibling;
      putDStar(h, { id: "u:" + h0, k: "", q: "", u: h0, n: h.textContent.trim().slice(0, 140), p: img ? img.getAttribute("src") || "" : "", s: kick ? kick.textContent.trim().slice(0, 80) : "", i: "", t: Date.now() });
    })();
  }
  function openFav(f) {
    closeFavs();
    if (f.k && f.q && window.MA && MA.open) { MA.open(f.k, f.q); return; }
    if (f.u) { if (f.u.charAt(0) === "#") location.hash = f.u.slice(1); else if (/^https?:/.test(f.u) && f.u.indexOf(location.origin) !== 0) window.open(f.u, "_blank", "noopener"); else location.href = f.u; return; }
    if (f.k && f.q) location.href = homeHref().replace(/[^/]*$/, "") + "browse.html?kind=" + encodeURIComponent(f.k) + "#q" + f.q;
  }
  var fSort = "new", fFind = "";
  function renderFavs() {
    var list = favs.slice();
    if (fSort === "az") list.sort(function (a, b) { return a.n.localeCompare(b.n); });
    else if (fSort === "kind") list.sort(function (a, b) { return (a.s || "").localeCompare(b.s || "") || a.n.localeCompare(b.n); });
    else if (fSort === "old") list.reverse();
    var f = fFind.toLowerCase(); if (f) list = list.filter(function (x) { return (x.n + " " + x.s).toLowerCase().indexOf(f) >= 0; });
    var items = list.map(function (x) {
      var pic = x.p ? '<img src="' + fesc(x.p) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : "";
      return '<div class="m-fi"><button type="button" class="m-fopen" data-fid="' + fesc(x.id) + '"><span class="m-fpic">' + (pic || fesc(x.i || "★")) + '</span><span style="min-width:0"><span class="m-fname">' + fesc(x.n) + '</span><span class="m-fkind">' + fesc(x.s || (x.u ? "Saved page" : "")) + "</span></span></button>" +
        '<button type="button" class="m-fdel" data-fdel="' + fesc(x.id) + '" aria-label="Remove ' + fesc(x.n) + ' from favorites" title="Remove from favorites">' + STAR + "</button></div>";
    }).join("");
    var empty = favs.length ? '<div class="m-fempty">Nothing matches “' + fesc(fFind) + '”.</div>' : '<div class="m-fempty">No favorites yet.<br>Tap the <b>☆ star</b> on any card, or <b>Add to favorites</b> in an entry, to keep it here.<br>Favorites stay on this device.</div>';
    fsheet.innerHTML = '<div class="m-grab"></div><div class="m-fhead"><h2>' + STAR + "Favorites" + (favs.length ? " (" + favs.length + ")" : "") + '</h2><button type="button" class="m-x" data-fx aria-label="Close">×</button></div>' +
      '<p class="m-sub">Your starred entries on the ' + fesc(siteName()) + ". They are saved on this device only.</p>" +
      (favs.length > 1 ? '<div class="m-ftools"><input type="search" placeholder="Find in favorites…" aria-label="Find in favorites" value="' + fesc(fFind) + '"><select aria-label="Sort favorites"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">A to Z</option><option value="kind">By kind</option></select></div>' : "") +
      '<div class="m-flist">' + (items || empty) + "</div>" +
      '<button type="button" class="m-fbtn" data-fpage>☆ Save this page</button>' +
      (favs.length ? '<button type="button" class="m-fbtn" data-fclear>Remove all favorites</button>' : "");
    var sel = fsheet.querySelector("select"); if (sel) sel.value = fSort;
  }
  function buildFavs() {
    fshade = document.createElement("div"); fshade.id = "m-fshade"; fshade.addEventListener("click", closeFavs);
    fsheet = document.createElement("div"); fsheet.id = "m-fsheet"; fsheet.setAttribute("role", "dialog"); fsheet.setAttribute("aria-modal", "true"); fsheet.setAttribute("aria-label", "Favorites");
    document.body.appendChild(fshade); document.body.appendChild(fsheet);
    fsheet.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-fx")) closeFavs();
      else if (b.dataset.fid) { var i = favIdx(b.dataset.fid); if (i >= 0) openFav(favs[i]); }
      else if (b.dataset.fdel) { var j = favIdx(b.dataset.fdel); if (j >= 0) { favs.splice(j, 1); saveFavs(); toast("Removed from favorites"); } }
      else if (b.hasAttribute("data-fclear")) { if (confirm("Remove all " + favs.length + " favorites from this device?")) { favs = []; saveFavs(); } }
      else if (b.hasAttribute("data-fpage")) {
        var u = location.pathname + location.search + location.hash;
        var inf = { id: "u:" + u, k: "", q: "", u: u, n: pageName(u), p: "", s: "Saved page · " + (document.title || "").split(" · ")[0], i: "📄", t: Date.now() };
        if (favIdx(inf.id) < 0) { favs.unshift(inf); saveFavs(); toast("★ Page saved"); } else toast("This page is already saved");
      }
    });
    fsheet.addEventListener("input", function (e) { if (e.target.matches("input")) { fFind = e.target.value; var pos = e.target.selectionStart; renderFavs(); var n = fsheet.querySelector("input"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } } });
    fsheet.addEventListener("change", function (e) { if (e.target.matches("select")) { fSort = e.target.value; renderFavs(); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && fsheet.classList.contains("on")) closeFavs(); });
  }
  function pageName(u) {
    var hs = [].slice.call(document.querySelectorAll("[role=dialog] h1, [role=dialog] h2, dialog[open] h1, dialog[open] h2, .modal h1, .modal h2")).filter(function (h) { return !h.closest("#m-fsheet,#m-sheet"); }).concat([].slice.call(document.querySelectorAll("main h1, main h2, h1")));
    for (var i = 0; i < hs.length; i++) { var r = hs[i].getBoundingClientRect(); var t = hs[i].textContent.trim(); if (t && r.width && r.bottom > 0 && !hs[i].closest("#m-fsheet")) return t.slice(0, 140); }
    return (document.title || u).split(" · ")[0].slice(0, 140);
  }
  function openFavs() {
    if (!fsheet) buildFavs();
    loadFavs(); renderFavs();
    fLastFocus = document.activeElement;
    fshade.classList.add("on"); fsheet.classList.add("on");
    var x = fsheet.querySelector("[data-fx]"); if (x) x.focus({ preventScroll: true });
  }
  function closeFavs() {
    if (!fsheet) return;
    fshade.classList.remove("on"); fsheet.classList.remove("on");
    if (fLastFocus && fLastFocus.focus) fLastFocus.focus({ preventScroll: true });
  }
  window.atlasFavorites = openFavs;
  function setupFavs() {
    loadFavs();
    var st2 = document.createElement("style"); st2.id = "m-fstyle"; st2.textContent = FCSS; document.head.appendChild(st2);
    // stars: clicks are caught before the card's own click opens it
    window.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".m-star, .m-dstar"); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      if (b.classList.contains("m-dstar")) { toggleFav(b._inf); return; }
      var el = b.closest(CARDS), inf = el && cardInfo(el); if (inf) toggleFav(inf, b);
    }, true);
    window.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList && (e.target.classList.contains("m-star") || e.target.classList.contains("m-dstar"))) { e.stopPropagation(); } }, true);
    window.addEventListener("atlas:detail", function (e) { setTimeout(function () { onDetail(e.detail.k, e.detail.x); }, 0); });
    window.addEventListener("hashchange", onRoute); onRoute();
    window.addEventListener("storage", function (e) { if (e.key === FKEY) { loadFavs(); refreshStars(); } });
    // header link on computers, a star button above the settings gear
    var nav = document.querySelector("header nav, .topbar nav, nav.top, header .nav");
    if (nav && !nav.querySelector(".m-favlink")) {
      var ref = nav.querySelector("a.nav-link, a");
      var a = document.createElement("a"); a.href = "#favorites"; a.className = "m-favlink" + (ref && ref.className ? " " + ref.className.replace(/\bon\b|\bactive\b|\bnav-disc\b/g, "").trim() : "");
      a.innerHTML = STAR + "Favorites"; a.addEventListener("click", function (e) { e.preventDefault(); openFavs(); });
      var about = nav.querySelector('a[href$="about.html"], a[href="#/about"]');
      if (about) about.parentNode.insertBefore(a, about); else nav.appendChild(a);
    }
    var fg = document.createElement("button"); fg.id = "m-fgear"; fg.type = "button"; fg.title = "Favorites"; fg.setAttribute("aria-label", "Favorites"); fg.innerHTML = STAR;
    fg.addEventListener("click", openFavs); document.body.appendChild(fg);
    if (location.hash === "#favorites") setTimeout(openFavs, 300);
    // stars on cards, also on cards added later
    addStars();
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; addStars(); }, 120); }).observe(document.body, { childList: true, subtree: true });
    refreshStars();
  }

  function init() {
    apply();
    setupApp();
    buildBar();
    setupFavs();
    setupHeader();
    liftFixed();
    setTimeout(liftFixed, 1500);
    watchAds();
    fitAds();
    window.addEventListener("load", liftFixed);
    if (phoneMQ.addEventListener) phoneMQ.addEventListener("change", liftFixed);
    try {
      if (sessionStorage.getItem("m-focus-search")) {
        sessionStorage.removeItem("m-focus-search");
        setTimeout(goSearch, 400);
      }
    } catch (e) {}
  }
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
