/* The World Atlas language selector (same as World Money Atlas).
   Adds a language menu to the header and translates the page in place with Google Translate.
   The chosen language is remembered across pages through Google's "googtrans" cookie. */
(function () {
  var LANGS = [
    ["en", "English"], ["es", "Español"], ["fr", "Français"], ["pt", "Português"],
    ["de", "Deutsch"], ["it", "Italiano"], ["nl", "Nederlands"], ["pl", "Polski"],
    ["ru", "Русский"], ["uk", "Українська"], ["tr", "Türkçe"], ["ar", "العربية"],
    ["hi", "हिन्दी"], ["bn", "বাংলা"], ["zh-CN", "中文 (简体)"], ["zh-TW", "中文 (繁體)"],
    ["ja", "日本語"], ["ko", "한국어"], ["vi", "Tiếng Việt"], ["id", "Bahasa Indonesia"],
    ["th", "ไทย"], ["tl", "Filipino"], ["sw", "Kiswahili"]
  ];

  function current() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "en";
  }

  function setCookie(value) {
    var host = location.hostname;
    var parts = host.split(".");
    var base = parts.length > 1 ? "." + parts.slice(-2).join(".") : "";
    var exp = value ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    var v = value || "";
    document.cookie = "googtrans=" + v + exp + "; path=/";
    if (base) document.cookie = "googtrans=" + v + exp + "; path=/; domain=" + base;
    if (base && host !== base.slice(1)) document.cookie = "googtrans=" + v + exp + "; path=/; domain=" + host;
  }

  function choose(code) {
    try { localStorage.setItem("wmd-lang", code); } catch (e) {}
    if (code === "en") setCookie(null); else setCookie("/en/" + code);
    location.reload();
  }

  function buildMenu() {
    var header = document.querySelector("header.site");
    if (!header || document.getElementById("wmd-lang")) return;
    var wrap = document.createElement("label");
    wrap.className = "lang-pick notranslate";
    wrap.setAttribute("translate", "no");
    wrap.title = "Read this site in another language";
    wrap.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
    var sel = document.createElement("select");
    sel.id = "wmd-lang";
    sel.setAttribute("aria-label", "Language");
    var cur = current();
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l[0]; o.textContent = l[1];
      if (l[0] === cur) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () { choose(sel.value); });
    wrap.appendChild(sel);
    var logo = header.querySelector(".logo");
    if (logo && logo.nextSibling) logo.parentNode.insertBefore(wrap, logo.nextSibling); else header.appendChild(wrap);
  }

  function loadTranslator() {
    var holder = document.createElement("div");
    holder.id = "google_translate_element";
    holder.style.display = "none";
    document.body.appendChild(holder);
    window.wmdTranslateInit = function () {
      /* global google */
      new google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=wmdTranslateInit";
    s.async = true;
    document.body.appendChild(s);
  }

  function protectBrand() {
    /* keep the site name "The World Atlas" untranslated */
    var els = document.querySelectorAll(".logo");
    for (var i = 0; i < els.length; i++) { els[i].classList.add("notranslate"); els[i].setAttribute("translate", "no"); }
  }

  function start() {
    protectBrand();
    buildMenu();
    if (current() !== "en") loadTranslator();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
