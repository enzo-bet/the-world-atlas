/* World Atlases: phone layout, settings and app install. Shared by every atlas. */
(function () {
  "use strict";
  if (window.__atlasMobile) return;
  window.__atlasMobile = true;

  var KEY = "atlas-settings";
  var S = { text: 100, view: "auto", hideHeader: true, motion: "auto", pics: true };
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
  function apply() {
    root.style.zoom = S.text === 100 ? "" : String(S.text / 100);
    var reduce = S.motion === "reduce" || (S.motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    root.classList.toggle("m-reduce", reduce);
    root.classList.toggle("m-nopics", !S.pics);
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
        S = { text: 100, view: "auto", hideHeader: true, motion: "auto", pics: true };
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
    html += '<button type="button" data-a="top">' + I.up + "<span>Top</span></button>" +
      '<button type="button" data-a="settings" aria-haspopup="dialog">' + I.gear + "<span>Settings</span></button>";
    bar.innerHTML = html;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var a = b.dataset.a;
      if (a === "search") goSearch();
      else if (a === "random") { var r = randomBtn(); if (r) r.click(); }
      else if (a === "top") { root.classList.remove("m-hdr-up"); window.scrollTo({ top: 0, behavior: "smooth" }); }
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

  function init() {
    apply();
    setupApp();
    buildBar();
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
