/* The World Atlas: all 24 World Atlases in one site.
   atlas.js says what each atlas holds; the entries, the Wikipedia text and the related links load from the atlases themselves.
   Addresses: #/ home · #/globe the globe · #/a/<atlas> · #/l/<atlas>/<list> · #/e/<atlas>/<list>/<Wikidata id> (an entry) · #/s/<words> (search) · #/about */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const commons = (f, w) => /^https?:\/\//.test(f) ? f : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(String(f).replace(/^~/, "")) + "?width=" + (w || 360);
  const yearTxt = y => y < 0 ? -y + " BC" : String(y);
  const clean = s => (s || "").split("|").filter(v => v && !/^list of /i.test(v)).join("|");
  const first = s => clean(s).split("|")[0];
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, "") + " billion" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million" : Math.round(n).toLocaleString("en");
  const nm = x => (x[4] && (/^[A-Z][a-z]+ [a-z]+$/.test(x[0]) || /^[A-Z][a-z]+(idae|inae|aceae|oideae|ales|oidea|formes|phyta|mycetes|opsida)$/.test(x[0])) && x[4] !== x[0]) ? x[4].replace(/ \([^)]*\)$/, "") : x[0];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const num = n => Number(n).toLocaleString("en");
  const $ = s => document.querySelector(s);

  // ---------- what every atlas holds ----------
  const COL = { animal: "#ff9a3c", plant: "#6fe08f", geo: "#5ec8e0", weather: "#60a5fa", history: "#d9a441", politics: "#4f7dff", myth: "#b28bff", media: "#ff6f91", music: "#fb923c", food: "#ff6b3d", fashion: "#e85d9a", sports: "#2fd475",
    health: "#2ec4b6", card: "#ff4d63", games: "#22d3a8", vg: "#a78bfa", comic: "#ffcf2e", film: "#f5c518", tv: "#38bdf8", book: "#e8b04a", anime: "#ff5fa2", school: "#60a5fa", lang: "#2dd4bf", alcohol: "#b4233c", atom: "#22d3ee", plumb: "#0ea5e9", woodwork: "#d97706", electric: "#facc15", mason: "#ef6c4a", weld: "#f97316", space: "#818cf8", mineral: "#a78bfa", art: "#f472b6", transport: "#38bdf8", travel: "#2dd4bf", holiday: "#f472b6", relig: "#c4b5fd", invent: "#fbbf24", math: "#60a5fa", disaster: "#f97316", toy: "#f472b6", hobby: "#a78bfa", dino: "#84cc16", job: "#38bdf8", theatre: "#f43f5e", ocean: "#0ea5e9", science: "#22d3ee", net: "#6366f1", pet: "#f59e0b", castle: "#a78bfa", cars: "#5ab4ff", arch: "#e6d3a3", money: "#ffd166", storage: "#38bdf8", tech: "#3ee0d0", brands: "#facc15", trades: "#c08457", pokemon: "#f97316", mtg: "#f59e0b", know: "#7c8cff" };
  const META = window.ATLAS_META, AT = {}, ORDER = [];
  (window.ATLASES || []).forEach(a => {
    const m = META[a.id]; a.url = m[0]; a.icon = m[1]; a.name = m[2]; a.desc = m[3]; a.short = m[2].replace(/^World | Atlas$/g, ""); a.col = COL[a.id] || "#7cc4ff";
    if (a.x) {
      a.K = {}; a.T = {}; a.NUM = {}; a.G = [a.short === "Money" ? "Finance and economics" : "Motorsport and roads"]; a.GI = {}; a.GN = {};
      Object.keys(a.XK).forEach(k => { const v = a.XK[k]; a.K["x-" + k] = [v[0], v[1], v[2], a.G[0]]; if (v[3]) a.NUM["x-" + k] = [v[3], v[4] || ""]; if (a.XT[k]) a.T["x-" + k] = a.XT[k]; });
    }
    a.NUM = a.NUM || {}; a.GI = a.GI || {}; a.GN = a.GN || {};
    a.kinds = Object.keys(a.K).filter(k => a.T[k] && a.T[k].count > 0);
    a.count = a.kinds.reduce((s, k) => s + a.T[k].count, 0);
    AT[a.id] = a; ORDER.push(a.id);
  });
  const TOTAL = ORDER.reduce((s, id) => s + AT[id].count, 0), LISTS = ORDER.reduce((s, id) => s + AT[id].kinds.length, 0);
  const groupOf = (a, k) => a.K[k][3] || "More";
  const kindName = (a, k) => (a.T[k] && a.T[k].n) || a.K[k][0];
  const onAtlas = (a, k, q) => k.indexOf("x-") === 0 ? a.url + a.page + "?list=" + k.slice(2) + "#open=" + k + ":" + q : a.url + "index.html#open=" + k + ":" + q;
  const groupsOf = a => { const g = []; a.kinds.forEach(k => { const v = groupOf(a, k); if (!g.includes(v)) g.push(v); }); return (a.G || []).filter(v => g.includes(v)).concat(g.filter(v => !(a.G || []).includes(v))); };

  // ---------- loading from the atlases ----------
  const cache = {};
  const text = url => cache[url] || (cache[url] = fetch(url).then(r => r.ok ? r.text() : "").catch(() => ""));
  const json = url => cache[url] || (cache[url] = fetch(url).then(r => r.ok ? r.json() : null).catch(() => null));
  const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  // the atlases' data files set window.<NAME>[list] = [...]: run them against a stand-in window and take the list out
  function run(t) { const w = {}; try { new Function("window", t)(w); } catch (e) { } return w; }
  const lists = {};
  function rows(id, k) {
    const key = id + "/" + k;
    return lists[key] || (lists[key] = text(AT[id].url + "data-" + k + ".js").then(t => {
      const w = run(t); for (const g of Object.values(w)) { if (g && typeof g === "object") { const v = g[k] || g[k.replace(/^x-/, "")]; if (Array.isArray(v)) return v; } } return [];
    }));
  }
  // each atlas's best-known entries, all lists together: [[row, list], ...], best known first
  const tops = {};
  function top(id) {
    if (tops[id]) return tops[id];
    const a = AT[id];
    const p = a.x ? Promise.all(a.kinds.map(k => rows(id, k).then(L => L.slice(0, 14).map(x => [x, k])))).then(z => [].concat(...z))
      : text(a.url + "data-top.js").then(t => { const w = run(t), n = Object.keys(w).find(v => /_TOP$/.test(v)), T = (n && w[n]) || {};
        return [].concat(...Object.keys(T).filter(k => a.T[k] && Array.isArray(T[k])).map(k => T[k].map(x => [x, k]))); });
    return tops[id] = p.then(L => { const seen = new Set(); return L.sort((p, r) => (r[0][5] || 0) - (p[0][5] || 0)).filter(([x]) => !seen.has(x[1]) && seen.add(x[1])); });
  }
  const hasPic = ([x, k]) => x[3] && k !== "element";

  // ---------- search ----------
  const IDA = {}; let IDX = null; const IDXL = [];
  function idxOf(id) {
    if (IDA[id]) return IDA[id];
    const a = AT[id], out = [];
    const p = a.x ? Promise.all(a.kinds.map(k => rows(id, k).then(L => L.forEach(x => out.push([x[0], id, k, x[1], x[2], x[5]])))))
      : text(a.url + "data-search.js").then(t => { const S = run(t)[a.search] || {}; Object.keys(S).forEach(k => { if (a.T[k]) S[k].forEach(x => out.push([x[0], id, k, x[1], x[2], x[3]])); }); });
    return IDA[id] = p.then(() => { out.forEach(r => r.l = String(r[0]).toLowerCase()); return out; });
  }
  function index(progress) {
    if (IDX) return IDX;
    let done = 0;
    IDX = Promise.all(ORDER.map(id => idxOf(id).then(L => { L.forEach(r => IDXL.push(r)); done++; if (progress) progress(done, ORDER.length); }))).then(() => IDXL);
    return IDX;
  }
  function find(q, max, L) {
    q = q.trim().toLowerCase(); if (!q) return [];
    const out = [];
    for (const r of (L || IDXL)) {
      const l = r.l; const i = l.indexOf(q); if (i < 0) continue;
      out.push([(l === q ? 4 : i === 0 ? 3 : /[\s(-]/.test(l[i - 1]) ? 2 : 1) * 1000 + Math.min(r[5] || 0, 999), r]);
    }
    out.sort((a, b) => b[0] - a[0]);
    const seen = new Set(), res = [];
    for (const [, r] of out) { const key = r[1] + r[2] + r[3]; if (seen.has(key)) continue; seen.add(key); res.push(r); if (res.length >= (max || 60)) break; }
    return res;
  }
  const hitHtml = r => { const a = AT[r[1]]; return `<a class="hit" href="#/e/${r[1]}/${r[2]}/${r[3]}" style="--c:${a.col}"><span class="hic">${a.K[r[2]][1]}</span><span><b>${esc(cap(r[0]))}</b><small>${esc(kindName(a, r[2]))}${r[4] ? " · " + yearTxt(r[4]) : ""} · ${a.icon} ${esc(a.short)}</small></span></a>`; };

  // ---------- header with the atlas tabs, footer ----------
  document.body.insertAdjacentHTML("afterbegin", `<header class="site"><div class="hrow"><a class="logo" href="#/"><span class="lg">🌐</span> THE WORLD <b>ATLAS</b></a>
    <div class="hsearch top"><input type="search" id="q" placeholder="Search all 60 atlases…" aria-label="Search all 60 atlases" autocomplete="off"><div class="hres" id="qres" hidden></div></div>
    <nav class="hnav"><a href="#/about">About</a><button type="button" id="rnd" title="Open a random entry">🎲 Surprise me</button></nav></div>
    <nav class="atabs" id="atabs" aria-label="The atlases"><a data-t="home" href="#/" style="--c:#7cc4ff">🏠 Home</a><a data-t="globe" href="#/globe" style="--c:#56c7ff">🌍 Globe</a><a data-t="wiki" href="#/w" style="--c:#e9ecf8">📖 Wikipedia</a><span class="tsep"></span>${ORDER.map(id => `<a data-t="${id}" href="#/a/${id}" style="--c:${AT[id].col}">${AT[id].icon} ${esc(AT[id].short)}</a>`).join("")}</nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="site"><p><b>The World Atlas</b> puts all 24 World Atlases in one place: ${num(TOTAL)} entries in ${LISTS} lists.</p>
    <p class="fam">${ORDER.map(id => `<a href="${AT[id].url}" target="_blank" rel="noopener">${AT[id].icon} ${esc(AT[id].short)}</a>`).join("")}</p>
    <p class="muted">Facts from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0). Text from <a href="https://en.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a> by its many authors (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>). Pictures from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> under free licences. Map outlines from <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>. Check the sources for anything important.
    · <a href="https://world-atlases.vercel.app/" target="_blank" rel="noopener">All the atlases</a> · <a href="privacy.html">Privacy</a></p></footer>`);
  function setTab(t, col) {
    document.body.style.setProperty("--at", col || "#7cc4ff");
    const nav = $("#atabs"); let on = null;
    nav.querySelectorAll("a").forEach(a => { const y = a.dataset.t === t; a.classList.toggle("on", y); if (y) { on = a; a.setAttribute("aria-current", "page"); } else a.removeAttribute("aria-current"); });
    if (on) { const l = on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2; nav.scrollTo({ left: Math.max(0, l), behavior: "smooth" }); }
  }
  // a search box with a dropdown; "only" keeps it to one atlas
  function searchBox(inp, box, only) {
    let tm;
    const show = () => { const q = inp.value.trim(); if (!q) { box.hidden = true; return; }
      box.hidden = false;
      const ready = only ? idxOf(only) : index((d, n) => { if (inp.value.trim() === q && d < n) box.innerHTML = `<p class="muted pad">Loading the search… ${d} of ${n} atlases</p>`; });
      if (!only && !IDXL.length) box.innerHTML = `<p class="muted pad">Loading the search…</p>`;
      ready.then(L => { if (inp.value.trim() !== q) return;
        const R = find(q, only ? 20 : 12, L); box.innerHTML = R.length ? R.map(hitHtml).join("") + (only ? "" : `<a class="hit all" href="#/s/${encodeURIComponent(q)}">See every result for “${esc(q)}” →</a>`) : `<p class="muted pad">Nothing found.</p>`; }); };
    inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(show, 160); });
    inp.addEventListener("focus", () => { if (only) idxOf(only); else index(); if (inp.value.trim()) show(); });
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter" && inp.value.trim()) { if (only) { const f = box.querySelector(".hit"); if (f) { box.hidden = true; location.hash = f.getAttribute("href"); } } else { box.hidden = true; location.hash = "#/s/" + encodeURIComponent(inp.value.trim()); } }
      if (e.key === "Escape") box.hidden = true; });
  }
  document.addEventListener("click", e => {
    document.querySelectorAll(".hres").forEach(b => { if (!b.parentNode.contains(e.target) || e.target.closest(".hit")) b.hidden = true; });
    const s = e.target.closest(".sbtn"); if (s) { const row = s.parentNode.querySelector(".srow"); row.scrollBy({ left: (s.classList.contains("l") ? -1 : 1) * row.clientWidth * 0.85, behavior: "smooth" }); }
  });
  searchBox($("#q"), $("#qres"));
  // press / to search
  document.addEventListener("keydown", e => { if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); $("#q").focus(); } });
  // recently viewed entries, kept only in this browser
  function recent() { try { return JSON.parse(localStorage.getItem("wa-recent") || "[]"); } catch (e) { return []; } }
  function remember(r) { try { const L = recent().filter(v => !(v[0] === r[0] && v[1] === r[1] && String(v[2]) === String(r[2]))); L.unshift(r); localStorage.setItem("wa-recent", JSON.stringify(L.slice(0, 16))); } catch (e) { } }
  $("#rnd").addEventListener("click", () => surprise());
  async function surprise(only) {
    const ids = only ? [only] : ORDER.filter(id => AT[id].kinds.length), id = ids[Math.floor(Math.random() * ids.length)], a = AT[id], k = a.kinds[Math.floor(Math.random() * a.kinds.length)];
    const L = await rows(id, k); if (!L.length) return surprise(only);
    const x = L[Math.floor(Math.random() * Math.min(L.length, 80))]; location.hash = `#/e/${id}/${k}/${x[1]}`;
  }

  // ---------- cards and strips ----------
  function card(id, k, x, r, badge) {
    const a = AT[id], K = a.K[k], meta = [x[2] ? yearTxt(x[2]) : "", first(x[8]), a.NUM[k] && x[7] ? fmt(x[7]) + a.NUM[k][1] : first(x[9])].filter((v, i, s) => v && s.indexOf(v) === i).slice(0, 2);
    return `<a class="card" href="#/e/${id}/${k}/${x[1]}" style="--c:${a.col}"><div class="pic" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(nm(x))}</b>${hasPic([x, k]) ? `<img src="${commons(x[3])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}${r ? `<i class="rank">#${r}</i>` : ""}${badge ? `<i class="abadge">${a.icon} ${esc(a.short)}</i>` : ""}</div>
      <div class="cb"><h3>${esc(cap(nm(x)))}</h3><p>${badge ? esc(kindName(a, k)) : meta.map(esc).join(" · ") || "&nbsp;"}</p></div></a>`;
  }
  const strip = html => `<div class="strip"><button type="button" class="sbtn l" aria-label="Scroll left">‹</button><div class="srow">${html}</div><button type="button" class="sbtn r" aria-label="Scroll right">›</button></div>`;
  const skel = n => strip(`<div class="card ghost"><div class="pic"></div><div class="cb"><h3>&nbsp;</h3><p>&nbsp;</p></div></div>`.repeat(n));

  // ---------- home: the atlases, or the globe ----------
  const main = $("#main");
  const day = Math.floor(Date.now() / 864e5);
  function home(tab) {
    document.title = tab === "globe" ? "Globe · The World Atlas" : "The World Atlas · All 24 World Atlases in one";
    main.innerHTML = `<section class="hero${tab === "globe" ? " slim" : ""}"><p class="kicker">Free · ${num(TOTAL)} entries · ${LISTS} lists · 60 atlases</p>
      <h1>The whole world <span class="grad">in one atlas</span></h1>
      ${tab === "globe" ? "" : `<p class="lead">Every World Atlas fused into one. Search everything at once, open any entry with its Wikipedia article and facts box, spin the globe to see what comes from where, and jump between related entries from every atlas.</p>`}
      <div class="hsearch big"><input type="search" id="hq" placeholder="Search everything: Leonardo da Vinci, Taylor Swift, Hurricane Katrina, pizza…" aria-label="Search everything" autocomplete="off"><div class="hres" id="hres" hidden></div></div>
      ${tab === "globe" ? "" : `<p class="tries">Try: ${["Leonardo da Vinci", "Taylor Swift", "Tyrannosaurus", "Pizza", "Eiffel Tower", "Albert Einstein", "Hurricane Katrina", "Chess", "Bitcoin", "Zeus"].map(t => `<a href="#/s/${encodeURIComponent(t)}">${t}</a>`).join("")}</p>`}</section>
      <nav class="htabs" role="tablist"><a href="#/" role="tab" aria-selected="${tab !== "globe"}" class="${tab !== "globe" ? "on" : ""}">🗂️ Atlases</a><a href="#/globe" role="tab" aria-selected="${tab === "globe"}" class="${tab === "globe" ? "on" : ""}">🌍 Globe</a><a href="#/w" role="tab" aria-selected="false">📖 Wikipedia</a></nav>
      <div id="hbody"></div>`;
    searchBox($("#hq"), $("#hres"));
    if (tab === "globe") return globe($("#hbody"));
    setTimeout(() => { const c = $("#rvclear"); if (c) c.onclick = () => { try { localStorage.removeItem("wa-recent"); } catch (e) { } c.closest("section").remove(); }; });
    const RV = recent();
    $("#hbody").innerHTML = (RV.length ? `<section class="picks"><div class="shead"><h2>🕘 Recently viewed</h2><button type="button" class="linkbtn" id="rvclear">Clear</button></div>${strip(RV.filter(r => AT[r[0]] && AT[r[0]].K[r[1]]).map(r => { const a = AT[r[0]];
      return `<a class="card" href="#/e/${r[0]}/${r[1]}/${r[2]}" style="--c:${a.col}"><div class="pic" style="--h:${hue(r[3])}"><span>${a.K[r[1]][1]}</span><b>${esc(r[3])}</b>${r[4] ? `<img src="${commons(r[4])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<i class="abadge">${a.icon} ${esc(a.short)}</i></div><div class="cb"><h3>${esc(r[3])}</h3><p>${esc(kindName(a, r[1]))}</p></div></a>`; }).join(""))}</section>` : "") +
      `<section class="picks"><div class="shead"><h2>✨ Today's picks</h2><p class="muted">A different handful from across the atlases every day.</p></div><div id="picks">${skel(8)}</div></section>
      <section><div class="shead"><h2>🗂️ All 60 atlases</h2><p class="muted">Pick one, or use the tabs at the top.</p></div>
      <div class="atlases">${ORDER.map(id => { const a = AT[id]; return `<a class="atile" href="#/a/${id}" style="--c:${a.col}" data-id="${id}"><div class="mos"><i></i><i></i><i></i><i></i></div><div class="atxt"><span class="ai">${a.icon}</span><b>${esc(a.short)}</b><small>${esc(a.desc)}</small><em>${num(a.count)} entries · ${a.kinds.length} lists</em></div></a>`; }).join("")}</div></section>`;
    // today's picks: one well-known entry from each of 10 atlases, changing daily
    const ids = ORDER.map((id, i) => ORDER[(i + day) % ORDER.length]).slice(0, 10);
    Promise.all(ids.map(id => top(id).then(L => { const P = L.filter(hasPic).slice(0, 60); return P.length ? [id, P[(day * 7 + id.length) % P.length]] : null; })))
      .then(R => { const el = $("#picks"); if (el) el.innerHTML = strip(R.filter(Boolean).map(([id, [x, k]]) => card(id, k, x, 0, 1)).join("")); });
    // picture mosaics on the atlas tiles, as they come into view
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const t = e.target;
      top(t.dataset.id).then(L => { const used = new Set(), P = []; L.filter(hasPic).forEach(p => { if (P.length < 4 && !used.has(p[1])) { used.add(p[1]); P.push(p); } }); L.filter(hasPic).forEach(p => { if (P.length < 4 && P.indexOf(p) < 0) P.push(p); });
        t.querySelectorAll(".mos i").forEach((i, n) => { if (P[n]) i.innerHTML = `<img src="${commons(P[n][0][3], 240)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`; }); }); }), { rootMargin: "200px" });
    document.querySelectorAll(".atile").forEach(t => io.observe(t));
  }

  // ---------- the globe ----------
  const CDN = "https://cdn.jsdelivr.net/npm/";
  // map names (Natural Earth) to the names the entries use (Wikidata)
  const ALIAS = { "United States of America": "United States", "China": "People's Republic of China", "Dem. Rep. Congo": "Democratic Republic of the Congo", "Congo": "Republic of the Congo", "Czechia": "Czech Republic",
    "Bosnia and Herz.": "Bosnia and Herzegovina", "Central African Rep.": "Central African Republic", "Dominican Rep.": "Dominican Republic", "Eq. Guinea": "Equatorial Guinea", "S. Sudan": "South Sudan", "Solomon Is.": "Solomon Islands",
    "Côte d'Ivoire": "Ivory Coast", "eSwatini": "Eswatini", "Macedonia": "North Macedonia", "Timor-Leste": "East Timor", "Bahamas": "The Bahamas", "Gambia": "The Gambia", "W. Sahara": "Western Sahara", "Falkland Is.": "Falkland Islands",
    "Palestine": "State of Palestine", "Faeroe Is.": "Faroe Islands", "Antigua and Barb.": "Antigua and Barbuda", "St. Kitts and Nevis": "Saint Kitts and Nevis", "St. Vin. and Gren.": "Saint Vincent and the Grenadines", "Saint Lucia": "Saint Lucia",
    "Marshall Is.": "Marshall Islands", "Micronesia": "Federated States of Micronesia", "N. Cyprus": "Northern Cyprus", "Cabo Verde": "Cape Verde", "São Tomé and Principe": "São Tomé and Príncipe", "Fr. Polynesia": "French Polynesia",
    "Cook Is.": "Cook Islands", "Cayman Is.": "Cayman Islands", "Turks and Caicos Is.": "Turks and Caicos Islands", "British Virgin Is.": "British Virgin Islands", "U.S. Virgin Is.": "United States Virgin Islands", "N. Mariana Is.": "Northern Mariana Islands",
    "Heard I. and McDonald Is.": "Heard Island and McDonald Islands", "Fr. S. Antarctic Lands": "French Southern and Antarctic Lands", "S. Geo. and the Is.": "South Georgia and the South Sandwich Islands", "Wallis and Futuna Is.": "Wallis and Futuna",
    "St. Pierre and Miquelon": "Saint Pierre and Miquelon", "Pitcairn Is.": "Pitcairn Islands", "Åland": "Åland Islands", "Vatican": "Vatican City", "Brunei": "Brunei", "Myanmar": "Myanmar", "Korea": "South Korea", "Dem. Rep. Korea": "North Korea", "Lao PDR": "Laos", "Macao": "Macau" };
  const ALSO = { "Palestine": ["Palestine"], "Netherlands": ["Kingdom of the Netherlands"], "People's Republic of China": ["China"] };
  let GLIB = null;
  function globeData() {
    return GLIB || (GLIB = Promise.all([window.d3 ? 0 : script(CDN + "d3@7.9.0/dist/d3.min.js"), window.WA_COUNTRIES ? 0 : script("countries.js")])
      .then(() => window.topojson ? 0 : script(CDN + "topojson-client@3.1.0/dist/topojson-client.min.js"))
      .then(() => json(CDN + "world-atlas@2.0.2/countries-50m.json")).then(w => { if (!w) throw new Error("map"); return w; })
      .catch(e => { GLIB = null; throw e; }));
  }
  const place = key => { const WA = window.WA_COUNTRIES, d = WA[key]; if (!d) return null; const out = [d[0], Object.assign({}, d[1]), d[2].slice()];
    (ALSO[key] || []).forEach(o => { const e = WA[o]; if (!e) return; out[0] += e[0]; Object.keys(e[1]).forEach(a => out[1][a] = (out[1][a] || 0) + e[1][a]); out[2] = out[2].concat(e[2]).sort((p, r) => r[5] - p[5]).slice(0, 30); });
    return out; };
  function globe(host) {
    host.innerHTML = `<div class="gwrap"><div class="gstage" id="gstage"><canvas id="gc" aria-label="A globe: drag to turn it, click a country to see its entries"></canvas><div class="gtip" id="gtip" hidden></div>
      <div class="gctl"><button type="button" data-z="1.3" title="Zoom in">＋</button><button type="button" data-z="0.77" title="Zoom out">－</button><button type="button" id="gspin" title="Spin">⟳</button></div>
      <p class="gload" id="gload">Loading the globe…</p><div class="glegend"><span>fewer</span><i></i><span>more entries</span></div></div><aside class="gside" id="gside"></aside></div>`;
    globeData().then(world => { if (host.isConnected) drawGlobe(host, world); }).catch(() => { const l = $("#gload"); if (l) l.innerHTML = `The globe could not load. <button type="button" class="more" id="gretry">Try again</button>`; const b = $("#gretry"); if (b) b.onclick = () => globe(host); });
  }
  function drawGlobe(host, world) {
    const d3 = window.d3, WA = window.WA_COUNTRIES;
    $("#gload").remove();
    const feats = topojson.feature(world, world.objects.countries).features;
    feats.forEach(f => { const n = f.properties.name; f.key = WA[n] ? n : ALIAS[n] && WA[ALIAS[n]] ? ALIAS[n] : (ALIAS[n] || n); f.d = place(f.key); });
    const borders = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);
    const maxN = d3.max(feats, f => f.d ? f.d[0] : 1);
    const col = d3.scaleSequentialLog([5, maxN], d3.interpolateRgbBasis(["#1d3576", "#2f6fd0", "#3fb8f0", "#9b8cff", "#ff8fc7", "#ffd166"])).clamp(true);
    $(".glegend i").style.background = `linear-gradient(90deg,${[0, .2, .4, .6, .8, 1].map(t => col(Math.exp(Math.log(5) + t * (Math.log(maxN) - Math.log(5))))).join(",")})`;
    const canvas = $("#gc"), ctx = canvas.getContext("2d"), stage = $("#gstage"), tip = $("#gtip");
    const proj = d3.geoOrthographic().clipAngle(90).rotate([-15, -25]), path = d3.geoPath(proj, ctx), grat = d3.geoGraticule10();
    let W = 0, zoom = 1, sel = null, hov = null, spin = true, tw = null;
    function size() { W = stage.clientWidth; const dpr = window.devicePixelRatio || 1; canvas.width = W * dpr; canvas.height = W * dpr; canvas.style.width = canvas.style.height = W + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); proj.translate([W / 2, W / 2]).scale(W / 2 * 0.9 * zoom); draw(); }
    function draw() {
      if (!W) return; ctx.clearRect(0, 0, W, W); const r = proj.scale(), c = W / 2;
      const g = ctx.createRadialGradient(c, c, r * 0.92, c, c, r * 1.1); g.addColorStop(0, "rgba(110,180,255,.38)"); g.addColorStop(1, "rgba(110,180,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, r * 1.1, 0, 7); ctx.fill();
      const o = ctx.createRadialGradient(c - r * .4, c - r * .4, r * .05, c, c, r); o.addColorStop(0, "#1c3270"); o.addColorStop(1, "#060c22"); ctx.fillStyle = o; ctx.beginPath(); path({ type: "Sphere" }); ctx.fill();
      ctx.beginPath(); path(grat); ctx.strokeStyle = "rgba(160,190,255,.09)"; ctx.lineWidth = .6; ctx.stroke();
      for (const f of feats) { ctx.beginPath(); path(f); ctx.fillStyle = f === sel ? "#fff4c2" : f.d ? col(f.d[0]) : "#26305a"; ctx.fill(); }
      if (hov && hov !== sel) { ctx.beginPath(); path(hov); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill(); }
      ctx.beginPath(); path(borders); ctx.strokeStyle = "rgba(4,8,26,.6)"; ctx.lineWidth = .5; ctx.stroke();
      if (sel) { ctx.beginPath(); path(sel); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); }
      const s = ctx.createRadialGradient(c - r * .5, c - r * .5, 0, c - r * .5, c - r * .5, r * 1.2); s.addColorStop(0, "rgba(255,255,255,.10)"); s.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = s; ctx.beginPath(); path({ type: "Sphere" }); ctx.fill();
    }
    const at = e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (Math.hypot(x - W / 2, y - W / 2) > proj.scale()) return null;
      const p = proj.invert([x, y]); return p ? feats.find(f => d3.geoContains(f, p)) || null : null; };
    const setSpin = v => { spin = v; $("#gspin").classList.toggle("on", v); };
    function turnTo(f) {
      const g = f.geometry.type === "MultiPolygon" ? { type: "Polygon", coordinates: f.geometry.coordinates.reduce((b, p) => d3.geoArea({ type: "Polygon", coordinates: p }) > d3.geoArea({ type: "Polygon", coordinates: b }) ? p : b) } : f;
      const c = d3.geoCentroid(g), r0 = proj.rotate(), r1 = [-c[0], -c[1], 0]; while (r1[0] - r0[0] > 180) r1[0] -= 360; while (r1[0] - r0[0] < -180) r1[0] += 360;
      const ip = d3.interpolate(r0, r1); if (tw) tw.stop(); tw = d3.timer(t => { const k = Math.min(1, t / 750); proj.rotate(ip(d3.easeCubicInOut(k))); draw(); if (k >= 1) { tw.stop(); tw = null; } });
    }
    function choose(key, f) { f = f || feats.find(v => v.key === key) || null; sel = f; setSpin(false); if (f) turnTo(f); else draw(); side(key); }
    d3.select(canvas).call(d3.drag().on("start", () => { setSpin(false); if (tw) { tw.stop(); tw = null; } canvas.classList.add("grab"); tip.hidden = true; })
      .on("drag", e => { const r = proj.rotate(), k = 70 / proj.scale(); proj.rotate([r[0] + e.dx * k, Math.max(-85, Math.min(85, r[1] - e.dy * k)), r[2]]); draw(); })
      .on("end", () => canvas.classList.remove("grab")));
    canvas.addEventListener("click", e => { const f = at(e); if (f) choose(f.key, f); });
    let raf = 0;
    canvas.addEventListener("mousemove", e => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const f = at(e);
      if (f !== hov) { hov = f; if (!spin) draw(); canvas.style.cursor = f ? "pointer" : "grab"; }
      if (!f) { tip.hidden = true; return; } const b = stage.getBoundingClientRect();
      tip.hidden = false; tip.innerHTML = `<b>${esc(f.key)}</b><br>${f.d ? num(f.d[0]) + " entries" : "No entries yet"}`; tip.style.left = (e.clientX - b.left + 14) + "px"; tip.style.top = (e.clientY - b.top + 10) + "px"; }); });
    canvas.addEventListener("mouseleave", () => { hov = null; tip.hidden = true; if (!spin) draw(); });
    canvas.addEventListener("wheel", e => { e.preventDefault(); zoom = Math.max(0.7, Math.min(10, zoom * (e.deltaY < 0 ? 1.15 : 0.87))); proj.scale(W / 2 * 0.9 * zoom); draw(); }, { passive: false });
    host.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { zoom = Math.max(0.7, Math.min(10, zoom * +b.dataset.z)); proj.scale(W / 2 * 0.9 * zoom); draw(); });
    $("#gspin").onclick = () => setSpin(!spin);
    const timer = d3.timer(() => { if (!host.isConnected) { timer.stop(); ro.disconnect(); return; } if (spin && !document.hidden) { const r = proj.rotate(); proj.rotate([r[0] + 0.15, r[1], r[2]]); draw(); } });
    const ro = new ResizeObserver(() => { if (stage.clientWidth !== W) size(); }); ro.observe(stage);
    setSpin(true); size();
    // the side panel: the places with the most entries, or one place
    const keys = Object.keys(WA);
    function side(key) {
      const el = $("#gside"); if (!el) return;
      if (!key) {
        const T = keys.slice(0, 30), mx = WA[T[0]][0];
        el.innerHTML = `<h2>Where the entries come from</h2><p class="muted">Each country's colour shows how many entries in all 60 atlases name it as their country or place. Drag the globe, scroll to zoom, click a country.</p>
          <div class="hsearch"><input type="search" id="gq" list="gql" placeholder="Find a country or place…" aria-label="Find a country or place"><datalist id="gql">${keys.map(k => `<option value="${esc(k)}">`).join("")}</datalist></div>
          <h3>Most entries</h3><ol class="grank">${T.map(k => `<li><button type="button" data-k="${esc(k)}"><span>${esc(k)}</span><i style="width:${Math.max(3, WA[k][0] / mx * 100)}%"></i><b>${num(WA[k][0])}</b></button></li>`).join("")}</ol>`;
        const q = $("#gq"); q.addEventListener("change", () => { if (WA[q.value]) choose(q.value); });
        el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => choose(b.dataset.k)); return;
      }
      const d = place(key);
      if (!d) { el.innerHTML = `<button type="button" class="gback">← All places</button><h2>${esc(key)}</h2><p class="muted">No entries in the atlases name ${esc(key)} as their country yet.</p>`; el.querySelector(".gback").onclick = () => { sel = null; draw(); side(); }; return; }
      const A = Object.entries(d[1]).filter(([id]) => AT[id]).sort((p, r) => r[1] - p[1]), mx = A.length ? A[0][1] : 1;
      el.innerHTML = `<button type="button" class="gback">← All places</button><h2>${esc(key)}</h2><p class="gstat"><b>${num(d[0])}</b> entries in <b>${A.length}</b> atlases name ${esc(key)}</p>
        <div class="gbars">${A.map(([id, n]) => `<a class="gbar" href="#/a/${id}" style="--c:${AT[id].col}"><span>${AT[id].icon} ${esc(AT[id].short)}</span><i><u style="width:${Math.max(2, n / mx * 100)}%"></u></i><b>${num(n)}</b></a>`).join("")}</div>
        <h3>Best known from ${esc(key)}</h3><div class="ggrid">${d[2].filter(r => AT[r[1]] && AT[r[1]].K[r[2]]).map(r => { const a = AT[r[1]];
          return `<a class="gcard" href="#/e/${r[1]}/${r[2]}/${r[3]}" style="--c:${a.col}"><span class="gpic" style="--h:${hue(r[0])}">${a.K[r[2]][1]}${r[4] && r[2] !== "element" ? `<img src="${commons(r[4], 200)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</span><b>${esc(cap(r[0]))}</b><small>${a.icon} ${esc(kindName(a, r[2]))}</small></a>`; }).join("")}</div>`;
      el.querySelector(".gback").onclick = () => { sel = null; draw(); side(); };
      el.scrollTop = 0;
    }
    side();
  }

  // ---------- one atlas ----------
  function atlas(id) {
    const a = AT[id]; if (!a) return home();
    document.title = a.short + " · The World Atlas";
    const order = groupsOf(a);
    main.innerHTML = `<section class="ahero" style="--c:${a.col}"><div class="amos" id="amos"></div><div class="ahtxt">
      <p class="crumbs"><a href="#/">The World Atlas</a> › ${esc(a.short)}</p><div class="atitle"><span class="ai">${a.icon}</span><div><h1>${esc(a.short)}</h1><p class="lead">${esc(a.desc)}</p></div></div>
      <div class="stats"><span><b>${num(a.count)}</b> entries</span><span><b>${a.kinds.length}</b> lists</span><span><b>${order.length}</b> ${order.length === 1 ? "section" : "sections"}</span></div>
      <div class="hsearch asearch"><input type="search" id="aq" placeholder="Search the ${esc(a.short)} atlas…" aria-label="Search the ${esc(a.short)} atlas" autocomplete="off"><div class="hres" id="ares" hidden></div></div>
      <div class="abtns"><button type="button" id="arnd">🎲 Random entry</button><a href="${a.url}" target="_blank" rel="noopener">Open the original ${esc(a.name)} ↗</a></div></div></section>
      ${order.length > 1 ? `<nav class="gjump">${order.map((g, i) => `<button type="button" data-j="${i}">${a.GI[g] ? a.GI[g] + " " : ""}${esc(g)}</button>`).join("")}</nav>` : ""}
      <section class="best"><div class="shead"><h2>⭐ Best known</h2><p class="muted">The entries with Wikipedia articles in the most languages.</p></div><div id="abest">${skel(8)}</div></section>` +
      order.map((g, i) => `<section class="grp" id="g-${i}"><div class="shead"><h2>${a.GI[g] ? a.GI[g] + " " : ""}${esc(g)}</h2>${a.GN[g] ? `<p class="muted">${esc(a.GN[g])}</p>` : ""}</div><div class="gstrip" data-g="${i}"></div><div class="kinds">` +
        a.kinds.filter(k => groupOf(a, k) === g).map(k => `<a class="ktile" href="#/l/${id}/${k}" style="--c:${a.K[k][2] || a.col}" data-k="${k}"><i class="kth"><span>${a.K[k][1]}</span></i><span class="kt"><b>${esc(kindName(a, k))}</b><small>${num(a.T[k].count)} entries</small></span></a>`).join("") + `</div></section>`).join("");
    searchBox($("#aq"), $("#ares"), id);
    $("#arnd").onclick = () => surprise(id);
    main.querySelectorAll("[data-j]").forEach(b => b.onclick = () => document.getElementById("g-" + b.dataset.j).scrollIntoView({ behavior: "smooth" }));
    top(id).then(L => { if (!$("#abest") || shown !== "#/a/" + id) return;
      $("#abest").innerHTML = strip(L.slice(0, 30).map(([x, k], i) => card(id, k, x, i + 1)).join(""));
      const P = L.filter(hasPic).slice(0, 6); $("#amos").innerHTML = P.map(([x]) => `<img src="${commons(x[3], 320)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`).join("");
      main.querySelectorAll(".ktile").forEach(t => { const p = L.find(v => v[1] === t.dataset.k && hasPic(v)); if (p) t.querySelector(".kth").insertAdjacentHTML("beforeend", `<img src="${commons(p[0][3], 160)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`); });
      if (order.length > 1) main.querySelectorAll(".gstrip").forEach(s => { const g = order[+s.dataset.g], G = L.filter(([, k]) => groupOf(a, k) === g).slice(0, 16); if (G.length >= 4) s.innerHTML = strip(G.map(([x, k]) => card(id, k, x, 0)).join("")); });
    });
  }

  // ---------- one list, with search, grouping and sorting ----------
  let LS = null;
  const noWd = (id, k) => (id === "pokemon" && k !== "species") || id === "mtg";
  function fields(a, k) { const t = a.T[k] || {}; const F = (t.f || []).map((f, i) => [f, 10 + i]); if (!(t.f || []).includes("Field")) F.push([a.id === "mtg" ? (k === "commander" ? "Colors" : k === "set" || k === "artist" ? "" : "Main type") : a.id === "pokemon" ? (["trainer", "energy"].includes(k) ? "Card type" : k === "set" || k === "species" ? "" : k === "artist" ? "Role" : "Series") : t.person ? "Known for" : "Type", 9]); F.push([t.person ? "Country" : "Place", 8], [t.person ? "Birth century" : "Century", -1]); return F; }
  const val = (x, i) => i === -1 ? (x[2] ? String(Math.floor(x[2] / 100) * 100) + "s" : "") : clean(x[i]);
  async function list(id, k, by, v) {
    const a = AT[id]; if (!a || !a.K[k]) return atlas(id);
    document.title = kindName(a, k) + " · " + a.short + " · The World Atlas";
    if (!LS || LS.id !== id || LS.k !== k) LS = { id, k, q: "", by: "", v: "", sort: "s", limit: 60 };
    if (by !== undefined) { LS.by = by; LS.v = v || ""; LS.limit = 60; }
    const F = fields(a, k); if (!F.some(f => f[0] === LS.by)) LS.by = F[0][0];
    const sibs = a.kinds.filter(o => groupOf(a, o) === groupOf(a, k));
    main.innerHTML = `<section class="lhead" style="--c:${a.col}"><p class="crumbs"><a href="#/">The World Atlas</a> › <a href="#/a/${id}">${a.icon} ${esc(a.short)}</a> › ${esc(groupOf(a, k))}</p>
      <h1 class="lh"><span>${a.K[k][1]}</span> ${esc(kindName(a, k))}</h1><p class="muted">${num(a.T[k].count)} entries, best known first</p>
      ${sibs.length > 1 ? `<nav class="ksibs">${sibs.map(o => `<a href="#/l/${id}/${o}"${o === k ? ' class="on"' : ""}>${a.K[o][1]} ${esc(kindName(a, o))}</a>`).join("")}</nav>` : ""}</section>
      <div class="bar"><input type="search" id="lq" placeholder="Search this list…" aria-label="Search this list" value="${esc(LS.q)}"><select id="lby" aria-label="Group by">${F.map(f => `<option${f[0] === LS.by ? " selected" : ""}>${esc(f[0])}</option>`).join("")}</select><select id="lv" aria-label="Pick a group"></select>
      <select id="ls" aria-label="Sort"><option value="s">Best known first</option><option value="n">A to Z</option><option value="-y">Newest first</option><option value="y">Oldest first</option>${a.NUM[k] ? `<option value="f">Biggest ${esc(a.NUM[k][0].toLowerCase())} first</option>` : ""}</select></div>
      <p class="muted" id="lc">Loading…</p><div class="grid" id="lg">${`<div class="card ghost"><div class="pic"></div><div class="cb"><h3>&nbsp;</h3><p>&nbsp;</p></div></div>`.repeat(12)}</div><p class="center"><button type="button" class="more" id="lm" hidden>Show more</button></p>`;
    const on = main.querySelector(".ksibs .on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
    $("#ls").value = LS.sort;
    const all = await rows(id, k); if (!LS || LS.id !== id || LS.k !== k || !$("#lg")) return;
    const draw = () => {
      const i = F.find(f => f[0] === LS.by)[1], q = LS.q.toLowerCase(), tally = {};
      all.forEach(x => val(x, i).split("|").filter(Boolean).forEach(g => tally[g] = (tally[g] || 0) + 1));
      const G = Object.entries(tally).sort((p, r) => i === -1 ? r[0].localeCompare(p[0]) : r[1] - p[1]).slice(0, 300);
      $("#lv").innerHTML = `<option value="">Any ${esc(LS.by.toLowerCase())}</option>` + G.map(([g, n]) => `<option value="${esc(g)}"${g === LS.v ? " selected" : ""}>${esc(g)} (${n})</option>`).join("");
      let L = all.map((x, n) => [x, n + 1]).filter(([x]) => (!LS.v || val(x, i).split("|").includes(LS.v)) && (!q || [x[0], x[4], ...x.slice(8)].join(" ").toLowerCase().includes(q)));
      if (LS.sort === "n") L.sort((p, r) => nm(p[0]).localeCompare(nm(r[0])));
      if (LS.sort === "y") L = L.filter(([x]) => x[2]).sort((p, r) => p[0][2] - r[0][2]);
      if (LS.sort === "-y") L = L.filter(([x]) => x[2]).sort((p, r) => r[0][2] - p[0][2]);
      if (LS.sort === "f") L = L.filter(([x]) => x[7]).sort((p, r) => r[0][7] - p[0][7]);
      $("#lc").textContent = `${num(L.length)} of ${num(all.length)} · best known first, by how many Wikipedias have an article`;
      $("#lg").innerHTML = L.slice(0, LS.limit).map(([x, r]) => card(id, k, x, LS.sort === "s" && !LS.v && !q ? r : 0)).join("") || "<p>Nothing matches.</p>";
      $("#lm").hidden = L.length <= LS.limit;
    };
    draw();
    if (pendingScroll) { window.scrollTo(0, pendingScroll); pendingScroll = 0; }
    $("#lq").addEventListener("input", e => { LS.q = e.target.value.trim(); LS.limit = 60; draw(); });
    $("#lby").addEventListener("change", e => { LS.by = e.target.value; LS.v = ""; draw(); });
    $("#lv").addEventListener("change", e => { LS.v = e.target.value; LS.limit = 60; draw(); });
    $("#ls").addEventListener("change", e => { LS.sort = e.target.value; LS.limit = 60; draw(); });
    $("#lm").addEventListener("click", () => { LS.limit += 60; draw(); });
  }
  async function results(q) {
    document.title = "“" + q + "” · The World Atlas";
    main.innerHTML = `<p class="crumbs"><a href="#/">The World Atlas</a> ›</p><h1 class="lh">Results for “${esc(q)}”</h1><p class="muted" id="sc">Searching all 60 atlases…</p><div class="hits" id="sh"></div>`;
    $("#q").value = q; await index((d, n) => { const c = $("#sc"); if (c) c.textContent = `Searching… ${d} of ${n} atlases`; });
    const R = find(q, 300), by = {}; R.forEach(r => (by[r[1]] = by[r[1]] || []).push(r));
    if (!$("#sh")) return;
    $("#sc").textContent = R.length ? `${R.length}${R.length === 300 ? "+" : ""} entries in ${Object.keys(by).length} atlases` : "Nothing found. Try fewer or other words.";
    $("#sh").innerHTML = Object.keys(by)
      .map(id => `<section class="sgrp" style="--c:${AT[id].col}"><h2>${AT[id].icon} ${esc(AT[id].short)} <small>${by[id].length}</small></h2><div class="hitgrid">${by[id].map(hitHtml).join("")}</div></section>`).join("") +
      `<p class="wmore"><a href="#/ws/${encodeURIComponent(q)}">📖 Search all of Wikipedia for “${esc(q)}” →</a></p>`;
  }

  // ---------- Wikipedia: every English article, read here, loaded live from Wikipedia ----------
  const WREST = "https://en.wikipedia.org/api/rest_v1/", WSRCH = "https://en.wikipedia.org/w/rest.php/v1/search/";
  const wt = t => encodeURIComponent(String(t).replace(/ /g, "_"));
  const wlink = t => "#/w/" + wt(t);
  const untag = h => String(h || "").replace(/<[^>]*>/g, "");
  const wcard = (title, desc, img) => `<a class="card" href="${wlink(title)}"><div class="pic" style="--h:${hue(title)}"><span>📖</span><b>${esc(title)}</b>${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</div><div class="cb"><h3>${esc(title)}</h3><p>${esc(desc || "") || "&nbsp;"}</p></div></a>`;
  const wcredit = (title, url) => `<p class="wsrc">From the Wikipedia article <a href="${url}" target="_blank" rel="noopener">${esc(title)}</a>, loaded live from Wikipedia, by its many authors (<a href="${url}?action=history" target="_blank" rel="noopener">history</a>), under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Pictures: click one for its author and licence. <a href="${url}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`;
  function wsearchBox(inp, box) {
    let tm, n = 0;
    inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => { const q = inp.value.trim(), me = ++n; if (!q) { box.hidden = true; return; }
      fetch(WSRCH + "title?limit=10&q=" + encodeURIComponent(q)).then(r => r.json()).then(d => { if (me !== n) return; const P = (d && d.pages) || []; box.hidden = false;
        box.innerHTML = P.length ? P.map(p => `<a class="hit" href="${wlink(p.title)}"><span class="hic">${p.thumbnail ? `<img src="https:${esc(p.thumbnail.url)}" alt="" referrerpolicy="no-referrer">` : "📖"}</span><span><b>${esc(p.title)}</b><small>${esc(p.description || "")}</small></span></a>`).join("") + `<a class="hit all" href="#/ws/${encodeURIComponent(q)}">Search Wikipedia for “${esc(q)}” →</a>` : `<p class="muted pad">Nothing found.</p>`; }).catch(() => {}); }, 180); });
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && inp.value.trim()) { box.hidden = true; location.hash = "#/ws/" + encodeURIComponent(inp.value.trim()); } if (e.key === "Escape") box.hidden = true; });
  }
  const wtop = (sub) => `<section class="whero"><p class="kicker">📖 Every English Wikipedia article, about 7 million, loaded live from Wikipedia</p><h1>Wikipedia, <span class="grad">read here</span></h1>
    <div class="hsearch big"><input type="search" id="wq" placeholder="Search all of Wikipedia…" aria-label="Search Wikipedia" autocomplete="off"><div class="hres" id="wres" hidden></div></div>${sub || ""}</section>`;
  function wikiHome() {
    document.title = "Wikipedia · The World Atlas";
    main.innerHTML = wtop(`<p class="tries">Try: ${["Moon landing", "Ancient Egypt", "Black hole", "The Beatles", "Photosynthesis", "Roman Empire", "Internet", "Mount Everest"].map(t => `<a href="${wlink(t)}">${t}</a>`).join("")}<a href="#/w/Special:Random" id="wrnd">🎲 Random article</a></p>`) +
      `<div id="wfeed"><p class="muted center">Loading today's Wikipedia…</p></div>`;
    wsearchBox($("#wq"), $("#wres"));
    $("#wrnd").onclick = e => { e.preventDefault(); fetch(WREST + "page/random/summary").then(r => r.json()).then(s => { location.hash = wlink(s.title); }).catch(() => {}); };
    const d = new Date(), ymd = d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + String(d.getUTCDate()).padStart(2, "0");
    json(WREST + "feed/featured/" + ymd).then(f => { const el = $("#wfeed"); if (!el) return; if (!f) { el.innerHTML = ""; return; }
      const t = f.tfa, M = ((f.mostread && f.mostread.articles) || []).filter(a => !/^(Main_Page|Special:)/.test(a.title)).slice(0, 16), O = (f.onthisday || []).slice(0, 6), img = f.image;
      el.innerHTML = (t ? `<section><div class="shead"><h2>⭐ Today's featured article</h2></div><a class="wtfa" href="${wlink(t.titles.normalized)}">${t.thumbnail ? `<img src="${esc(t.thumbnail.source)}" alt="" referrerpolicy="no-referrer">` : ""}<div><h3>${esc(t.titles.normalized)}</h3><p>${esc(t.extract)}</p><span>Read the article →</span></div></a></section>` : "") +
        (M.length ? `<section><div class="shead"><h2>🔥 Most read yesterday</h2></div>${strip(M.map(a => wcard(a.titles.normalized, a.description, a.thumbnail && a.thumbnail.source)).join(""))}</section>` : "") +
        (O.length ? `<section><div class="shead"><h2>📅 On this day</h2></div><ul class="wotd">${O.map(o => `<li><b>${o.year < 0 ? -o.year + " BC" : o.year}</b> <span>${esc(o.text)}</span> ${(o.pages || []).slice(0, 2).map(p => `<a class="chip" href="${wlink(p.titles.normalized)}">${esc(p.titles.normalized)}</a>`).join(" ")}</li>`).join("")}</ul></section>` : "") +
        (img ? `<section><div class="shead"><h2>🖼️ Picture of the day</h2></div><figure class="wpotd"><a href="${esc(img.file_page)}" target="_blank" rel="noopener"><img src="${esc((img.thumbnail || img.image).source)}" alt="" referrerpolicy="no-referrer"></a><figcaption>${esc(untag(img.description && img.description.html || img.description && img.description.text || ""))} <span class="muted">· ${esc(untag(img.artist && img.artist.html || ""))}, ${esc(img.license && img.license.type || "")} (Wikimedia Commons)</span></figcaption></figure></section>` : "") +
        `<p class="wsrc">From Wikipedia's main page feed, by Wikipedia's many authors, under CC BY-SA 4.0.</p>`; });
  }
  async function wikiSearch(q) {
    document.title = "“" + q + "” · Wikipedia · The World Atlas";
    main.innerHTML = wtop() + `<h2 class="lh">Wikipedia articles for “${esc(q)}”</h2><div class="wlist" id="wl"><p class="muted">Searching Wikipedia…</p></div>`;
    $("#wq").value = q; wsearchBox($("#wq"), $("#wres"));
    const d = await fetch(WSRCH + "page?limit=40&q=" + encodeURIComponent(q)).then(r => r.json()).catch(() => null); const el = $("#wl"); if (!el) return;
    const P = (d && d.pages) || [];
    el.innerHTML = P.length ? P.map(p => `<a class="wrow" href="${wlink(p.title)}">${p.thumbnail ? `<img src="https:${esc(p.thumbnail.url)}" alt="" referrerpolicy="no-referrer">` : `<span>📖</span>`}<div><b>${esc(p.title)}</b>${p.description ? `<small>${esc(p.description)}</small>` : ""}<p>${esc(untag(p.excerpt))}…</p></div></a>`).join("") : `<p>Nothing found. Try other words.</p>`;
  }
  async function wikiPage(title) { const my = shown;
    if (/^Special:Random$/i.test(title)) { const s = await fetch(WREST + "page/random/summary").then(r => r.json()).catch(() => null); if (s) location.replace(wlink(s.title)); return; }
    document.title = title.replace(/_/g, " ") + " · Wikipedia · The World Atlas";
    main.innerHTML = `<p class="crumbs"><a href="#/w">📖 Wikipedia</a> ›</p><div class="hsearch wtopq"><input type="search" id="wq" placeholder="Search all of Wikipedia…" aria-label="Search Wikipedia" autocomplete="off"><div class="hres" id="wres" hidden></div></div><p class="muted pad">Loading the article from Wikipedia…</p>`;
    wsearchBox($("#wq"), $("#wres"));
    const A = await wikiArticle(title);
    if (shown !== my) return;
    if (!A) { main.querySelector(".pad").innerHTML = `There is no English Wikipedia article called “${esc(title)}”. <a href="#/ws/${encodeURIComponent(title)}">Search for it →</a>`; return; }
    const { s, name, url } = A;
    document.title = name + " · Wikipedia · The World Atlas";
    main.innerHTML = `<p class="crumbs"><a href="#/w">📖 Wikipedia</a> › ${esc(name)}</p><div class="hsearch wtopq"><input type="search" id="wq" placeholder="Search all of Wikipedia…" aria-label="Search Wikipedia" autocomplete="off"><div class="hres" id="wres" hidden></div></div>
      <header class="whead"><div><h1>${esc(name)}</h1>${s.description ? `<p class="lead">${esc(s.description)}</p>` : ""}<div class="links"><a href="${url}" target="_blank" rel="noopener">Open on Wikipedia ↗</a>${s.wikibase_item ? `<a href="https://www.wikidata.org/wiki/${esc(s.wikibase_item)}" target="_blank" rel="noopener">🗂️ Wikidata</a>` : ""}</div><div id="wat"></div></div></header>` + A.layout;
    wsearchBox($("#wq"), $("#wres"));
    // is it in the atlases too?
    if (s.wikibase_item) { const q = s.wikibase_item.slice(1); index().then(L => { const el = $("#wat"); if (!el || shown !== my) return; const R = L.filter(r => String(r[3]) === q);
      if (R.length) el.innerHTML = `<div class="wrel"><p class="wrel-h">🗂️ In the atlases</p><div class="wrel-row"><div>${R.slice(0, 8).map(r => `<a class="wrel-a" style="--c:${AT[r[1]].col}" href="#/e/${r[1]}/${r[2]}/${r[3]}">${AT[r[1]].icon} ${esc(AT[r[1]].short)} › ${esc(kindName(AT[r[1]], r[2]))}</a>`).join("")}</div></div></div>`; }); }
  }
  // one Wikipedia article, cleaned for this site: { s: summary, name, url, layout: contents + article + credit }, or null
  async function wikiArticle(title) {
    const [s, h] = await Promise.all([json(WREST + "page/summary/" + wt(title)), text(WREST + "page/html/" + wt(title))]);
    if (!s || !h || !s.title || /not_found/.test(s.type || "")) return null;
    const name = s.title, url = "https://en.wikipedia.org/wiki/" + wt(name), self = name.replace(/ /g, "_");
    // clean the article: keep the text, tables, pictures and references; no scripts, no page colours; links stay on this site
    const doc = new DOMParser().parseFromString(h, "text/html"), body = doc.body;
    body.querySelectorAll("script,style,link,meta,iframe,object,embed,noscript,form,input,button,.mw-editsection,.navbox,.navbox-styles,.vertical-navbox,.sistersitebox,.mbox-small,.ambox,.portalbox,.noprint,.mw-empty-elt").forEach(e => e.remove());
    body.querySelectorAll("*").forEach(e => {
      [...e.attributes].forEach(a => { const n = a.name.toLowerCase(); if (n.startsWith("on") || n === "data-mw" || n === "about" || n === "typeof" || n === "srcdoc") e.removeAttribute(a.name); });
      if (e.id) e.id = "w-" + e.id;
      if (e.style && e.getAttribute("style")) { ["background", "background-color", "background-image", "color", "border-color"].forEach(p => e.style.removeProperty(p)); }
      if (e.hasAttribute("bgcolor")) e.removeAttribute("bgcolor");
    });
    body.querySelectorAll("img").forEach(i => { ["src", "srcset"].forEach(at => { const v = i.getAttribute(at); if (v) i.setAttribute(at, v.replace(/(^|,\s*)\/\//g, "$1https://")); }); i.setAttribute("loading", "lazy"); i.setAttribute("referrerpolicy", "no-referrer"); });
    body.querySelectorAll("a[href]").forEach(a => {
      let href = a.getAttribute("href");
      if (href.startsWith("./")) { const [t, frag] = href.slice(2).split("#"), tt = decodeURIComponent(t);
        if (tt === self && frag) { a.setAttribute("href", ""); a.dataset.a = "w-" + decodeURIComponent(frag); }
        else if (/^(File|Image|Category|Help|Special|Template|Wikipedia|Portal|Talk|User|Module|Draft|MediaWiki|TimedText|WP|Wiktionary|wikt|Commons|Wikisource|Wikiquote|Wikibooks|Wikinews|Wikivoyage|Wikispecies|Meta|[a-z]{2,3})( talk)?:/.test(tt)) { a.href = "https://en.wikipedia.org/wiki/" + t + (frag ? "#" + frag : ""); a.target = "_blank"; a.rel = "noopener"; }
        else a.setAttribute("href", "#/w/" + encodeURIComponent(tt)); }
      else if (href.startsWith("#")) { a.setAttribute("href", ""); a.dataset.a = "w-" + decodeURIComponent(href.slice(1)); }
      else if (/^(https?:)?\/\//.test(href)) { if (href.startsWith("//")) a.href = "https:" + href; a.target = "_blank"; a.rel = "noopener nofollow"; }
      else a.removeAttribute("href");
    });
    const H = [...body.querySelectorAll("h2")].filter(x => x.id && !/^(See also|Notes|References|Further reading|External links|Sources|Citations|Bibliography|Footnotes)$/i.test(x.textContent.trim()));
    const toc = H.length > 2 ? `<nav class="wtoc"><b>Contents</b>${H.map(x => `<a href="" data-a="${esc(x.id)}">${esc(x.textContent)}</a>`).join("")}</nav>` : "";
    return { s, name, url, layout: `<div class="wlay${toc ? "" : " notoc"}">${toc}<article class="wcontent">${body.innerHTML}${wcredit(name, url)}</article></div>` };
  }
  // jumps inside an article (contents, footnotes) without changing the address
  document.addEventListener("click", e => { const a = e.target.closest("a[data-a]"); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.a); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });

  function about() {
    document.title = "About · The World Atlas";
    main.innerHTML = `<article class="prose"><h1>About The World Atlas</h1>
      <p>The World Atlas is all 24 World Atlases fused into one site: ${num(TOTAL)} entries in ${LISTS} lists. One search looks through every atlas at once, every list can be browsed, grouped and sorted, the globe shows which countries the entries come from, and every entry opens here with its facts, its picture, its Wikipedia article and links to related entries on the other atlases.</p>
      <p>The entries stay in their own atlases and load from there, so this site always shows the same, latest lists. Each atlas also has its own extras (maps, timelines, quizzes, the car catalogue, the coins and banknotes of every country and more): use the link at the top of each atlas page.</p>
      <h2>Where it comes from</h2><p>Facts come from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0). Entries are things with Wikipedia articles in several languages, best known first. Each entry keeps a copy of its English Wikipedia article (the opening section, and the whole article for the best-known entries), by Wikipedia's many authors under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, credited and linked on every entry. Pictures are from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> under free licences. Country outlines on the globe are from <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a> (public domain). Related entries are found where one entry's Wikipedia text names another.</p>
      <p>Facts can be wrong or out of date: check the sources for anything important.</p>
      <h2>The atlases</h2><ul class="alist">${ORDER.map(id => `<li><a href="#/a/${id}">${AT[id].icon} ${esc(AT[id].name)}</a>: ${esc(AT[id].desc)} (${num(AT[id].count)} entries) · <a href="${AT[id].url}" target="_blank" rel="noopener">its own site ↗</a></li>`).join("")}</ul></article>`;
  }

  // ---------- one entry: a page laid out like Wikipedia's, with the atlas facts on top ----------
  const paras = t => t.split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  function articleHtml(t) {
    const lines = t.split("\n"), s = lines.findIndex(l => /^==+[^=].*==+\s*$/.test(l)); if (s < 0) return paras(t);
    let html = "", buf = []; const flush = () => { if (buf.length) { html += paras(buf.join("\n")); buf = []; } };
    lines.slice(s).forEach(l => { const m = l.match(/^(=+)\s*(.*?)\s*=+\s*$/); if (m) { flush(); html += m[1].length <= 2 ? `<h2>${esc(m[2])}</h2>` : `<h3>${esc(m[2])}</h3>`; } else buf.push(l); });
    flush(); return html.replace(/<p>\[…\]<\/p>$/, `<p class="wcut">The article continues on Wikipedia.</p>`);
  }
  async function entry(id, k, q) {
    const a = AT[id]; if (!a || !a.K[k]) return home();
    const my = shown;
    main.innerHTML = `<p class="crumbs"><a href="#/">The World Atlas</a> › <a href="#/a/${id}">${a.icon} ${esc(a.short)}</a> ›</p><p class="muted pad">Loading…</p>`;
    const x = (await rows(id, k)).find(i => String(i[1]) === String(q));
    if (shown !== my) return;
    if (!x) { main.querySelector(".pad").innerHTML = noWd(id, k) ? `This entry could not load.` : `This entry could not load. <a href="https://www.wikidata.org/wiki/Q${esc(q)}" target="_blank" rel="noopener">See it on Wikidata →</a>`; return; }
    const t = a.T[k] || {}, K = a.K[k], name = cap(nm(x));
    document.title = name + " · " + a.short + " · The World Atlas";
    const chips = (label, v, by) => clean(v) ? `<div class="drow"><span>${esc(label)}</span><div>${clean(v).split("|").map(g => `<a class="chip" href="#/l/${id}/${k}/${encodeURIComponent(by)}/${encodeURIComponent(g)}">${esc(g)}</a>`).join("")}</div></div>` : "";
    const F = fields(a, k);
    const rowsHtml = F.filter(f => f[1] >= 0 && f[0]).map(([f, i]) => chips(i === 8 ? (t.person ? "Country" : "Place") : f, x[i], f)).join("") +
      (x[2] ? `<div class="drow"><span>${t.person ? "Born" : "Year"}</span><div><a class="chip" href="#/l/${id}/${k}/${encodeURIComponent(F[F.length - 1][0])}/${Math.floor(x[2] / 100) * 100}s">${yearTxt(x[2])}</a></div></div>` : "") +
      (a.NUM[k] && x[7] ? `<div class="drow"><span>${esc(a.NUM[k][0])}</span><div><b>${fmt(x[7])}${esc(a.NUM[k][1])}</b></div></div>` : "") +
      (id === "mtg" ? (x[6] ? `<div class="drow"><span>${k === "set" ? "Set code" : "Set and number"}</span><div><code>${esc(x[6])}</code></div></div>` : "") + (x[5] > 0 && k !== "artist" ? `<div class="drow"><span>${k === "set" ? "Cards" : "Popularity"}</span><div>${k === "set" ? `<b>${x[5]}</b> cards` : `<b>#${60000 - x[5]}</b> most played in Commander (EDHREC)`}</div></div>` : "") : id !== "pokemon" || k === "species" ? `<div class="drow"><span>Fame</span><div>Wikipedia articles in <b>${x[5]}</b> languages</div></div>` : (x[6] ? `<div class="drow"><span>${k === "set" ? "Set code" : "Card code"}</span><div><code>${esc(x[6])}</code></div></div>` : "") + (x[5] && k !== "set" && k !== "artist" ? `<div class="drow"><span>Fame</span><div>${["trainer", "energy"].includes(k) ? `Printed <b>${x[5]}</b> times` : `This Pokémon has had <b>${x[5]}</b> English cards`}</div></div>` : ""));
    const wiki = x[4] ? "https://en.wikipedia.org/wiki/" + wt(x[4]) : "";
    const site = /^https?:\/\//.test(x[6] || "") ? x[6] : "";
    const pic = x[3] && k !== "element";
    remember([id, k, x[1], name, pic ? x[3] : ""]);
    main.innerHTML = `<p class="crumbs"><a href="#/">The World Atlas</a> › <a href="#/a/${id}">${a.icon} ${esc(a.short)}</a> › <a href="#/l/${id}/${k}">${K[1]} ${esc(kindName(a, k))}</a></p>
      <header class="whead ehead" style="--c:${a.col}"><div class="ehgrid"><div>
        <p class="ekind"><a href="#/l/${id}/${k}">${K[1]} ${esc(kindName(a, k))}</a> · <a href="#/a/${id}">${a.icon} ${esc(a.short)}</a></p>
        <h1>${esc(name)}</h1><p class="lead" id="edesc"></p>
        <details class="efacts" open><summary>🗂️ Atlas facts</summary>${rowsHtml}</details>
        <div class="links">${wiki ? `<a href="${wiki}" target="_blank" rel="noopener">Open on Wikipedia ↗</a>` : ""}${noWd(id, k) ? "" : `<a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">🗂️ Wikidata</a>`}${site ? `<a href="${esc(site)}" target="_blank" rel="noopener">🌐 Official website</a>` : ""}<a href="${onAtlas(a, k, x[1])}" target="_blank" rel="noopener">${a.icon} On the ${esc(a.name)} ↗</a><a href="" id="ecopy">🔗 Copy link</a></div>
        <div id="erel"></div></div>
        ${pic ? `<a class="epic${/^https?:/.test(x[3]) ? " ecard" : ""}" href="${/^https?:/.test(x[3]) ? esc(x[3]) : "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(x[3].replace(/^~/, ""))}" target="_blank" rel="noopener" title="${/^https?:/.test(x[3]) ? "Card image © Nintendo / Creatures / GAME FREAK / The Pokémon Company, shown for identification" : "Picture: " + esc(x[3].replace(/^~/, "")) + " (Wikimedia Commons, free licence)"}"><img src="${commons(x[3], 640)}" alt="${esc(name)}" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></a>` : ""}</div></header>
      <div id="ewiki"><p class="muted pad">${wiki ? "Loading the Wikipedia article…" : ""}</p></div>
      <p class="muted small">${id === "mtg" ? `Card facts and pictures from <a href="https://scryfall.com/" target="_blank" rel="noopener">Scryfall</a>; popularity from EDHREC. Card images &copy; Wizards of the Coast, shown for identification. Unofficial Fan Content permitted under the Fan Content Policy; not approved or endorsed by Wizards.` : noWd(id, k) ? `Card facts from the open <a href="https://github.com/PokemonTCG/pokemon-tcg-data" target="_blank" rel="noopener">Pokémon TCG Data</a> project${wiki ? "; the article above is about the Pokémon on the card" : ""}. Card images © Nintendo / Creatures / GAME FREAK / The Pokémon Company, shown for identification. Unofficial fan guide, not affiliated with Nintendo, The Pokémon Company, Creatures or Game Freak.` : `Facts from <a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">Wikidata Q${x[1]}</a>; check the sources for anything important.`}</p>`;
    $("#ecopy").onclick = e => { e.preventDefault(); const b = e.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => { b.textContent = "✅ Link copied"; }, () => { b.textContent = location.href; }); };
    // more from the same list, best known around this one
    rows(id, k).then(L => { if (shown !== my) return; const i = L.indexOf(x), M = L.slice(Math.max(0, i - 4), i).concat(L.slice(i + 1, i + 13)).slice(0, 14); if (M.length < 3) return;
      $("#ewiki").insertAdjacentHTML("afterend", `<section class="emore"><div class="shead"><h2>${K[1]} More ${esc(kindName(a, k).toLowerCase())}</h2><a href="#/l/${id}/${k}">See all ${num(L.length)} →</a></div>${strip(M.map(v => card(id, k, v, L.indexOf(v) + 1)).join(""))}</section>`); });
    // related entries on the other atlases
    json(a.url + "rel/" + k + ".json").then(d => { const L = d && d[String(x[1])]; if (!L || !L.length || shown !== my) return;
      const by = {}; L.filter(r => AT[r[0]]).forEach(r => (by[r[0]] = by[r[0]] || []).push(r));
      const how = ["the same entry", "named in this article", "its article names this"];
      $("#erel").innerHTML = `<div class="wrel"><p class="wrel-h">🔗 Related, from the other atlases</p>` + Object.keys(by).map(b => `<div class="wrel-row" style="--c:${AT[b].col}"><span>${AT[b].icon} ${esc(AT[b].short)}</span><div>` +
        by[b].map(r => `<a class="wrel-a${r[4] === 0 ? " same" : ""}" href="#/e/${r[0]}/${r[1]}/${r[2]}" title="${esc(how[r[4]] || "")}">${esc(r[3])}</a>`).join("") + `</div></div>`).join("") + `</div>`; });
    // the whole Wikipedia article, live; if it can't load, the copy kept on the atlas with the Wikidata facts box
    const A = wiki ? await wikiArticle(x[4]) : null;
    if (shown !== my) return;
    if (A) { if (A.s.description) $("#edesc").textContent = A.s.description; $("#ewiki").innerHTML = A.layout; return; }
    $("#ewiki").innerHTML = `<div class="wlay notoc"><article class="wcontent"><div id="eabout"></div></article></div>`;
    const still = () => shown === my;
    if (window.INFOBOX && !noWd(id, k)) INFOBOX.render($("#eabout"), x[1], still);
    const d = wiki ? await json(a.url + "wiki/" + k + ".json") : null; if (!still()) return;
    const s = d && d[String(x[1])], full = s && (d._f || []).indexOf(String(x[1])) >= 0;
    const ft = full ? await text(a.url + "wiki/full/" + x[1] + ".txt") : ""; if (!still()) return;
    $("#eabout").innerHTML = s ? `<div class="wtext">${paras(s)}</div>${ft ? articleHtml(ft) : ""}<p class="wsrc">From the Wikipedia article <a href="${wiki}" target="_blank" rel="noopener">${esc(x[4])}</a>, by its many authors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. <a href="${wiki}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`
      : id === "mtg" ? `<p class="muted">See ${k === "set" ? "this set" : k === "artist" ? "this artist's cards" : "this card"} on <a href="https://scryfall.com/search?q=${encodeURIComponent(k === "artist" ? `a:"${x[0]}"` : k === "set" ? `e:${x[6] || ""}` : `!"${x[0]}"`)}" target="_blank" rel="noopener">Scryfall</a> or the <a href="https://mtg.wiki/index.php?search=${encodeURIComponent(x[0])}" target="_blank" rel="noopener">MTG Wiki</a>.</p>` : noWd(id, k) ? `<p class="muted">See this card in the <a href="https://www.pokemon.com/us/pokemon-tcg/pokemon-cards?cardName=${encodeURIComponent(x[0])}" target="_blank" rel="noopener">official card database</a> or on <a href="https://bulbapedia.bulbagarden.net/wiki/Special:Search?search=${encodeURIComponent(x[0])}" target="_blank" rel="noopener">Bulbapedia</a>.</p>` : `<p class="muted">There is no English Wikipedia article for this entry yet.</p>`;
  }

  // ---------- addresses ----------
  let shown = "", pendingScroll = 0; const scrollMem = {};
  function route() {
    const h = location.hash || "#/", p = h.slice(2).split("/").map(decodeURIComponent);
    if (h === shown) return;
    if (shown) scrollMem[shown] = window.scrollY;
    shown = h; pendingScroll = scrollMem[h] || 0; window.scrollTo(0, 0);
    const id = (p[0] === "a" || p[0] === "l" || p[0] === "e") && AT[p[1]] ? p[1] : "";
    setTab(id || (p[0] === "globe" ? "globe" : p[0] === "w" || p[0] === "ws" ? "wiki" : p[0] === "" ? "home" : ""), id ? AT[id].col : "");
    if (p[0] === "e" && p.length >= 4) entry(p[1], p[2], p[3]);
    else if (p[0] === "a") { atlas(p[1]); if (pendingScroll) { window.scrollTo(0, pendingScroll); pendingScroll = 0; } }
    else if (p[0] === "l") list(p[1], p[2], p[3], p[4]); else if (p[0] === "s") results(p.slice(1).join("/")); else if (p[0] === "about") about(); else if (p[0] === "w") { if (p[1]) wikiPage(p.slice(1).join("/")); else wikiHome(); } else if (p[0] === "ws") wikiSearch(p.slice(1).join("/")); else home(p[0] === "globe" ? "globe" : "");
  }
  // the atlases' own "#open=<list>:<id>" links work here too, with ?a=<atlas>
  const old = location.hash.match(/^#open=([\w-]+):(\d+)$/), qa = new URLSearchParams(location.search).get("a");
  if (old && qa && AT[qa]) history.replaceState(null, "", location.pathname + `#/e/${qa}/${old[1]}/${old[2]}`);
  window.addEventListener("hashchange", route); route();
})();
