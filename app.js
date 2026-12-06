/* The World Atlas: all 22 World Atlases in one site.
   atlas.js says what each atlas holds; the entries, the Wikipedia text and the related links load from the atlases themselves.
   Addresses: #/ home · #/a/<atlas> · #/l/<atlas>/<list> · #/e/<atlas>/<list>/<Wikidata id> (an entry) · #/s/<words> (search) · #/about */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const commons = (f, w) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(String(f).replace(/^~/, "")) + "?width=" + (w || 360);
  const yearTxt = y => y < 0 ? -y + " BC" : String(y);
  const clean = s => (s || "").split("|").filter(v => v && !/^list of /i.test(v)).join("|");
  const first = s => clean(s).split("|")[0];
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, "") + " billion" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million" : Math.round(n).toLocaleString("en");
  const nm = x => (x[4] && (/^[A-Z][a-z]+ [a-z]+$/.test(x[0]) || /^[A-Z][a-z]+(idae|inae|aceae|oideae|ales|oidea|formes|phyta|mycetes|opsida)$/.test(x[0])) && x[4] !== x[0]) ? x[4].replace(/ \([^)]*\)$/, "") : x[0];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const $ = s => document.querySelector(s);

  // ---------- what every atlas holds ----------
  const META = window.ATLAS_META, AT = {}, ORDER = [];
  (window.ATLASES || []).forEach(a => {
    const m = META[a.id]; a.url = m[0]; a.icon = m[1]; a.name = m[2]; a.desc = m[3]; a.short = m[2].replace(/^World | Atlas$/g, "");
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

  // ---------- loading from the atlases ----------
  const cache = {};
  const text = url => cache[url] || (cache[url] = fetch(url).then(r => r.ok ? r.text() : "").catch(() => ""));
  const json = url => cache[url] || (cache[url] = fetch(url).then(r => r.ok ? r.json() : null).catch(() => null));
  // the atlases' data files set window.<NAME>[list] = [...]: run them against a stand-in window and take the list out
  function run(t) { const w = {}; try { new Function("window", t)(w); } catch (e) { } return w; }
  const lists = {};
  function rows(id, k) {
    const key = id + "/" + k;
    return lists[key] || (lists[key] = text(AT[id].url + "data-" + k + ".js").then(t => {
      const w = run(t); for (const g of Object.values(w)) { if (g && typeof g === "object") { const v = g[k] || g[k.replace(/^x-/, "")]; if (Array.isArray(v)) return v; } } return [];
    }));
  }

  // ---------- search across everything ----------
  let IDX = null; const IDXL = [];
  function index(progress) {
    if (IDX) return IDX;
    let done = 0;
    IDX = Promise.all(ORDER.map(id => {
      const a = AT[id];
      const p = a.x ? Promise.all(a.kinds.map(k => rows(id, k).then(L => L.forEach(x => IDXL.push([x[0], id, k, x[1], x[2], x[5], x[4]])))))
        : text(a.url + "data-search.js").then(t => { const S = run(t)[a.search] || {}; Object.keys(S).forEach(k => { if (a.T[k]) S[k].forEach(x => IDXL.push([x[0], id, k, x[1], x[2], x[3]])); }); });
      return p.then(() => { done++; if (progress) progress(done, ORDER.length); });
    })).then(() => { IDXL.forEach(r => r.l = r[0].toLowerCase()); return IDXL; });
    return IDX;
  }
  function find(q, max) {
    q = q.trim().toLowerCase(); if (!q) return [];
    const out = [];
    for (const r of IDXL) {
      const l = r.l || (r.l = r[0].toLowerCase()); const i = l.indexOf(q); if (i < 0) continue;
      const s = (l === q ? 4 : i === 0 ? 3 : /[\s(-]/.test(l[i - 1]) ? 2 : 1) * 1000 + Math.min(r[5] || 0, 999);
      out.push([s, r]);
    }
    out.sort((a, b) => b[0] - a[0]);
    const seen = new Set(), res = [];
    for (const [, r] of out) { const key = r[1] + r[2] + r[3]; if (seen.has(key)) continue; seen.add(key); res.push(r); if (res.length >= (max || 60)) break; }
    return res;
  }
  const hitHtml = r => { const a = AT[r[1]]; return `<a class="hit" href="#/e/${r[1]}/${r[2]}/${r[3]}"><span class="hic">${a.K[r[2]][1]}</span><span><b>${esc(cap(r[0]))}</b><small>${esc(kindName(a, r[2]))}${r[4] ? " · " + yearTxt(r[4]) : ""} · ${a.icon} ${esc(a.short)}</small></span></a>`; };

  // ---------- header, footer, search box ----------
  document.body.insertAdjacentHTML("afterbegin", `<header class="site"><a class="logo" href="#/"><span class="lg">🌐</span> THE WORLD <b>ATLAS</b></a>
    <div class="hsearch top"><input type="search" id="q" placeholder="Search all 22 atlases…" aria-label="Search all 22 atlases" autocomplete="off"><div class="hres" id="qres" hidden></div></div>
    <nav class="hnav"><a href="#/">Atlases</a><a href="#/about">About</a><button type="button" id="rnd" title="Open a random entry">🎲</button></nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="site"><p><b>The World Atlas</b> puts all 22 World Atlases in one place: ${TOTAL.toLocaleString("en")} entries in ${LISTS} lists.</p>
    <p class="fam">${ORDER.map(id => `<a href="${AT[id].url}" target="_blank" rel="noopener">${AT[id].icon} ${esc(AT[id].short)}</a>`).join("")}</p>
    <p class="muted">Facts from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0). Text from <a href="https://en.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a> by its many authors (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>). Pictures from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> under free licences. Check the sources for anything important.
    · <a href="https://world-atlases.vercel.app/" target="_blank" rel="noopener">All the atlases</a> · <a href="privacy.html">Privacy</a></p></footer>`);
  function searchBox(inp, box, onEnter) {
    let tm;
    const show = () => { const q = inp.value.trim(); if (!q) { box.hidden = true; return; }
      box.hidden = false; if (!IDXL.length) box.innerHTML = `<p class="muted pad">Loading the search…</p>`;
      index((d, n) => { if (inp.value.trim() === q && d < n) box.innerHTML = `<p class="muted pad">Loading the search… ${d} of ${n} atlases</p>`; }).then(() => { if (inp.value.trim() !== q) return;
        const R = find(q, 12); box.innerHTML = R.length ? R.map(hitHtml).join("") + `<a class="hit all" href="#/s/${encodeURIComponent(q)}">See every result for “${esc(q)}” →</a>` : `<p class="muted pad">Nothing found.</p>`; }); };
    inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(show, 160); });
    inp.addEventListener("focus", () => index());
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && inp.value.trim()) { box.hidden = true; location.hash = "#/s/" + encodeURIComponent(inp.value.trim()); if (onEnter) onEnter(); } if (e.key === "Escape") box.hidden = true; });
    document.addEventListener("click", e => { if (!e.target.closest(".hsearch")) box.hidden = true; else if (e.target.closest(".hit")) box.hidden = true; });
  }
  searchBox($("#q"), $("#qres"));
  $("#rnd").addEventListener("click", surprise);
  async function surprise() {
    const ids = ORDER.filter(id => AT[id].kinds.length), id = ids[Math.floor(Math.random() * ids.length)], a = AT[id], k = a.kinds[Math.floor(Math.random() * a.kinds.length)];
    const L = await rows(id, k); if (!L.length) return surprise();
    const x = L[Math.floor(Math.random() * Math.min(L.length, 80))]; location.hash = `#/e/${id}/${k}/${x[1]}`;
  }

  // ---------- pages ----------
  const main = $("#main");
  function home() {
    document.title = "The World Atlas · All 22 World Atlases in one";
    main.innerHTML = `<section class="hero"><p class="kicker">Free · ${TOTAL.toLocaleString("en")} entries · ${LISTS} lists · 22 atlases</p>
      <h1>The whole world <span class="grad">in one atlas</span></h1>
      <p class="lead">Every World Atlas fused into one: knowledge, history, politics, films, books and music, games and sports, food, plants and animals, myths, rocks and weather, buildings, technology, cars, money, brands, fashion, health and cards. Search everything at once, open any entry, read its Wikipedia article and jump to related entries from every other atlas.</p>
      <div class="hsearch big"><input type="search" id="hq" placeholder="Search everything: Leonardo da Vinci, Taylor Swift, Hurricane Katrina, pizza…" aria-label="Search everything" autocomplete="off"><div class="hres" id="hres" hidden></div></div>
      <p class="tries">Try: ${["Leonardo da Vinci", "Taylor Swift", "Tyrannosaurus", "Pizza", "Eiffel Tower", "Albert Einstein", "Hurricane Katrina", "Chess", "Bitcoin", "Zeus"].map(t => `<a href="#/s/${encodeURIComponent(t)}">${t}</a>`).join("")}</p></section>
      <section class="atlases">${ORDER.map(id => { const a = AT[id]; return `<a class="atile" href="#/a/${id}" style="--h:${hue(a.name)}"><span class="ai">${a.icon}</span><b>${esc(a.short)}</b><small>${esc(a.desc)}</small><i>${a.count.toLocaleString("en")} entries · ${a.kinds.length} lists</i></a>`; }).join("")}</section>`;
    searchBox($("#hq"), $("#hres"));
  }
  function atlas(id) {
    const a = AT[id]; if (!a) return home();
    document.title = a.short + " · The World Atlas";
    const groups = []; a.kinds.forEach(k => { const g = groupOf(a, k); if (!groups.includes(g)) groups.push(g); });
    const order = (a.G || []).filter(g => groups.includes(g)).concat(groups.filter(g => !(a.G || []).includes(g)));
    main.innerHTML = `<p class="crumbs"><a href="#/">All atlases</a> ›</p><section class="ahead" style="--h:${hue(a.name)}"><span class="ai">${a.icon}</span><div><h1>${esc(a.short)}</h1><p class="lead">${esc(a.desc)} · ${a.count.toLocaleString("en")} entries in ${a.kinds.length} lists.</p>
      <p class="muted">Everything from the <a href="${a.url}" target="_blank" rel="noopener">${esc(a.name)} ↗</a>, which also has its own maps, timelines, quizzes and extras.</p></div></section>` +
      order.map(g => `<section class="grp"><h2>${a.GI[g] ? a.GI[g] + " " : ""}${esc(g)}</h2>${a.GN[g] ? `<p class="muted">${esc(a.GN[g])}</p>` : ""}<div class="kinds">` +
        a.kinds.filter(k => groupOf(a, k) === g).map(k => `<a class="ktile" href="#/l/${id}/${k}" style="--c:${a.K[k][2] || "#888"}"><span>${a.K[k][1]}</span><b>${esc(kindName(a, k))}</b><small>${a.T[k].count.toLocaleString("en")}</small></a>`).join("") + `</div></section>`).join("");
  }
  // one list, with search, grouping and sorting
  let LS = null;
  function fields(a, k) { const t = a.T[k] || {}; const F = (t.f || []).map((f, i) => [f, 10 + i]); if (!(t.f || []).includes("Field")) F.push([t.person ? "Known for" : "Type", 9]); F.push([t.person ? "Country" : "Place", 8], [t.person ? "Birth century" : "Century", -1]); return F; }
  const val = (x, i) => i === -1 ? (x[2] ? String(Math.floor(x[2] / 100) * 100) + "s" : "") : clean(x[i]);
  async function list(id, k, by, v) {
    const a = AT[id]; if (!a || !a.K[k]) return atlas(id);
    document.title = kindName(a, k) + " · " + a.short + " · The World Atlas";
    if (!LS || LS.id !== id || LS.k !== k) LS = { id, k, q: "", by: "", v: "", sort: "s", limit: 60 };
    if (by !== undefined) { LS.by = by; LS.v = v || ""; LS.limit = 60; }
    const F = fields(a, k); if (!F.some(f => f[0] === LS.by)) LS.by = F[0][0];
    main.innerHTML = `<p class="crumbs"><a href="#/">All atlases</a> › <a href="#/a/${id}">${a.icon} ${esc(a.short)}</a> ›</p>
      <h1 class="lh">${a.K[k][1]} ${esc(kindName(a, k))}</h1>
      <div class="bar"><input type="search" id="lq" placeholder="Search this list…" aria-label="Search this list" value="${esc(LS.q)}"><select id="lby" aria-label="Group by">${F.map(f => `<option${f[0] === LS.by ? " selected" : ""}>${esc(f[0])}</option>`).join("")}</select><select id="lv" aria-label="Pick a group"></select>
      <select id="ls" aria-label="Sort"><option value="s">Best known first</option><option value="n">A to Z</option><option value="-y">Newest first</option><option value="y">Oldest first</option>${a.NUM[k] ? `<option value="f">Biggest ${esc(a.NUM[k][0].toLowerCase())} first</option>` : ""}</select></div>
      <p class="muted" id="lc">Loading…</p><div class="grid" id="lg"></div><p class="center"><button type="button" class="more" id="lm" hidden>Show more</button></p>`;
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
      $("#lc").textContent = `${L.length.toLocaleString("en")} of ${all.length.toLocaleString("en")} · best known first, by how many Wikipedias have an article`;
      $("#lg").innerHTML = L.slice(0, LS.limit).map(([x, r]) => card(id, k, x, LS.sort === "s" && !LS.v && !q ? r : 0)).join("") || "<p>Nothing matches.</p>";
      $("#lm").hidden = L.length <= LS.limit;
    };
    draw();
    $("#lq").addEventListener("input", e => { LS.q = e.target.value.trim(); LS.limit = 60; draw(); });
    $("#lby").addEventListener("change", e => { LS.by = e.target.value; LS.v = ""; draw(); });
    $("#lv").addEventListener("change", e => { LS.v = e.target.value; LS.limit = 60; draw(); });
    $("#ls").addEventListener("change", e => { LS.sort = e.target.value; LS.limit = 60; draw(); });
    $("#lm").addEventListener("click", () => { LS.limit += 60; draw(); });
  }
  function card(id, k, x, r) {
    const a = AT[id], K = a.K[k], meta = [x[2] ? yearTxt(x[2]) : "", first(x[8]), a.NUM[k] && x[7] ? fmt(x[7]) + a.NUM[k][1] : first(x[9])].filter((v, i, s) => v && s.indexOf(v) === i).slice(0, 2);
    return `<a class="card" href="#/e/${id}/${k}/${x[1]}"><div class="pic" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(nm(x))}</b>${x[3] && k !== "element" ? `<img src="${commons(x[3])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}${r ? `<i class="rank">#${r}</i>` : ""}</div>
      <div class="cb"><h3>${esc(cap(nm(x)))}</h3><p>${meta.map(esc).join(" · ") || "&nbsp;"}</p></div></a>`;
  }
  async function results(q) {
    document.title = "“" + q + "” · The World Atlas";
    main.innerHTML = `<p class="crumbs"><a href="#/">All atlases</a> ›</p><h1 class="lh">Results for “${esc(q)}”</h1><p class="muted" id="sc">Searching all 22 atlases…</p><div class="hits" id="sh"></div>`;
    $("#q").value = q; await index((d, n) => { const c = $("#sc"); if (c) c.textContent = `Searching… ${d} of ${n} atlases`; });
    const R = find(q, 300), by = {}; R.forEach(r => (by[r[1]] = by[r[1]] || []).push(r));
    if (!$("#sh")) return;
    $("#sc").textContent = R.length ? `${R.length}${R.length === 300 ? "+" : ""} entries in ${Object.keys(by).length} atlases` : "Nothing found. Try fewer or other words.";
    $("#sh").innerHTML = Object.keys(by)
      .map(id => `<section class="sgrp"><h2>${AT[id].icon} ${esc(AT[id].short)} <small>${by[id].length}</small></h2><div class="hitgrid">${by[id].map(hitHtml).join("")}</div></section>`).join("");
  }
  function about() {
    document.title = "About · The World Atlas";
    main.innerHTML = `<article class="prose"><h1>About The World Atlas</h1>
      <p>The World Atlas is all 22 World Atlases fused into one site: ${TOTAL.toLocaleString("en")} entries in ${LISTS} lists. One search looks through every atlas at once, every list can be browsed, grouped and sorted, and every entry opens here with its facts, its picture, its Wikipedia article and links to related entries on the other atlases.</p>
      <p>The entries stay in their own atlases and load from there, so this site always shows the same, latest lists. Each atlas also has its own extras (maps, timelines, quizzes, the car catalogue, the coins and banknotes of every country and more): use the link at the top of each atlas page.</p>
      <h2>Where it comes from</h2><p>Facts come from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (CC0). Entries are things with Wikipedia articles in several languages, best known first. Each entry keeps a copy of its English Wikipedia article (the opening section, and the whole article for the best-known entries), by Wikipedia's many authors under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, credited and linked on every entry. Pictures are from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> under free licences. Related entries are found where one entry's Wikipedia text names another.</p>
      <p>Facts can be wrong or out of date: check the sources for anything important.</p>
      <h2>The atlases</h2><ul class="alist">${ORDER.map(id => `<li><a href="#/a/${id}">${AT[id].icon} ${esc(AT[id].name)}</a>: ${esc(AT[id].desc)} (${AT[id].count.toLocaleString("en")} entries) · <a href="${AT[id].url}" target="_blank" rel="noopener">its own site ↗</a></li>`).join("")}</ul></article>`;
  }

  // ---------- the entry window ----------
  function modal() {
    let m = $("#emodal");
    if (!m) { document.body.insertAdjacentHTML("beforeend", `<div id="emodal" class="emodal" hidden role="dialog" aria-modal="true"><div class="epanel"><button type="button" class="eclose" aria-label="Close">×</button><div id="ebody"></div></div></div>`); m = $("#emodal");
      m.addEventListener("click", e => { if (e.target === m || e.target.closest(".eclose")) closeEntry(); }); document.addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden) closeEntry(); }); }
    return m;
  }
  let back = "#/";
  function closeEntry() { $("#emodal").hidden = true; document.body.classList.remove("modal-open"); if (/^#\/e\//.test(location.hash)) { history.replaceState(null, "", back); } }
  const paras = t => t.split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  function articleHtml(t) {
    const lines = t.split("\n"), s = lines.findIndex(l => /^==+[^=].*==+\s*$/.test(l)); if (s < 0) return paras(t);
    let html = "", buf = []; const flush = () => { if (buf.length) { html += paras(buf.join("\n")); buf = []; } };
    lines.slice(s).forEach(l => { const m = l.match(/^(=+)\s*(.*?)\s*=+\s*$/); if (m) { flush(); html += m[1].length <= 2 ? `<h3>${esc(m[2])}</h3>` : `<h4>${esc(m[2])}</h4>`; } else buf.push(l); });
    flush(); return html.replace(/<p>\[…\]<\/p>$/, `<p class="wcut">The article continues on Wikipedia.</p>`);
  }
  async function entry(id, k, q) {
    const a = AT[id]; if (!a || !a.K[k]) return;
    const m = modal(), body = $("#ebody"); m.hidden = false; document.body.classList.add("modal-open");
    body.innerHTML = `<p class="muted pad">Loading…</p>`;
    const x = (await rows(id, k)).find(i => String(i[1]) === String(q));
    if (!x) { body.innerHTML = `<p class="pad">This entry could not load. <a href="https://www.wikidata.org/wiki/Q${esc(q)}" target="_blank" rel="noopener">See it on Wikidata →</a></p>`; return; }
    const t = a.T[k] || {}, K = a.K[k], name = cap(nm(x));
    document.title = name + " · The World Atlas";
    const chips = (label, v, by) => clean(v) ? `<div class="drow"><span>${esc(label)}</span><div>${clean(v).split("|").map(g => `<a class="chip" href="#/l/${id}/${k}/${encodeURIComponent(by)}/${encodeURIComponent(g)}">${esc(g)}</a>`).join("")}</div></div>` : "";
    const F = fields(a, k);
    const rowsHtml = F.filter(f => f[1] >= 0).map(([f, i]) => chips(i === 8 ? (t.person ? "Country" : "Place") : f, x[i], f)).join("") +
      (x[2] ? `<div class="drow"><span>${t.person ? "Born" : "Year"}</span><div><a class="chip" href="#/l/${id}/${k}/${encodeURIComponent(F[F.length - 1][0])}/${Math.floor(x[2] / 100) * 100}s">${yearTxt(x[2])}</a></div></div>` : "") +
      (a.NUM[k] && x[7] ? `<div class="drow"><span>${esc(a.NUM[k][0])}</span><div><b>${fmt(x[7])}${esc(a.NUM[k][1])}</b></div></div>` : "") +
      `<div class="drow"><span>Fame</span><div>Wikipedia articles in <b>${x[5]}</b> languages</div></div>`;
    const wiki = x[4] ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(x[4].replace(/ /g, "_")) : "";
    const site = /^https?:\/\//.test(x[6] || "") ? x[6] : "";
    body.innerHTML = `<div class="dgrid"><div class="dpic pic big" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(name)}</b>${x[3] && k !== "element" ? `<img src="${commons(x[3], 640)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</div>
      <div><p class="kicker"><a href="#/a/${id}">${a.icon} ${esc(a.short)}</a> › <a href="#/l/${id}/${k}">${K[1]} ${esc(kindName(a, k))}</a></p><h2>${esc(name)}</h2>
      <div id="eabout">${wiki ? `<p class="muted">Loading the Wikipedia text…</p>` : ""}</div><div id="erel"></div>${rowsHtml}
      <div class="links">${wiki ? `<a href="${wiki}" target="_blank" rel="noopener">📖 Wikipedia</a>` : ""}<a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">🗂️ Wikidata</a>${site ? `<a href="${esc(site)}" target="_blank" rel="noopener">🌐 Official website</a>` : ""}<a href="${onAtlas(a, k, x[1])}" target="_blank" rel="noopener">${a.icon} On the ${esc(a.name)} ↗</a></div>
      ${x[3] ? `<p class="muted small">Picture: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[3].replace(/^~/, ""))}" target="_blank" rel="noopener">${esc(x[3].replace(/^~/, ""))}</a> (Wikimedia Commons, free licence)</p>` : ""}
      <p class="muted small">Facts from <a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">Wikidata Q${x[1]}</a>; check the sources for anything important.</p></div></div>`;
    const still = () => !m.hidden && $("#ebody h2") && $("#ebody h2").textContent === name;
    if (window.INFOBOX) INFOBOX.render($("#eabout"), x[1], still);
    // Wikipedia text kept on the atlas (or the live summary when none is kept)
    if (wiki) json(a.url + "wiki/" + k + ".json").then(d => d && d[String(x[1])] ? { s: d[String(x[1])], full: (d._f || []).indexOf(String(x[1])) >= 0 } : null)
      .then(o => o || fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(x[4].replace(/ /g, "_"))).then(r => r.ok ? r.json() : null).then(s => s && s.extract ? { s: s.extract, live: 1 } : null).catch(() => null))
      .then(o => { if (!still()) return; const el = $("#eabout"); if (!o) { el.innerHTML = ""; return; }
        el.innerHTML = `<div class="wtext">${paras(o.s)}</div>` + (o.full ? `<details class="wfull"><summary>📖 Read the whole article here</summary><div class="wbody"><p class="muted">Loading the article…</p></div></details>` : "") +
          `<p class="wsrc">From the Wikipedia article <a href="${wiki}" target="_blank" rel="noopener">${esc(x[4])}</a>, by its many authors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. <a href="${wiki}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`;
        const dt = el.querySelector("details"); if (dt) dt.addEventListener("toggle", () => { if (!dt.open || dt.dataset.l) return; dt.dataset.l = 1;
          text(a.url + "wiki/full/" + x[1] + ".txt").then(t => { dt.querySelector(".wbody").innerHTML = t ? articleHtml(t) : `<p>The article could not load. <a href="${wiki}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`; }); }); });
    // related entries on the other atlases, opened here
    json(a.url + "rel/" + k + ".json").then(d => { const L = d && d[String(x[1])]; if (!L || !L.length || !still()) return;
      const by = {}; L.filter(r => AT[r[0]]).forEach(r => (by[r[0]] = by[r[0]] || []).push(r));
      const how = ["the same entry", "named in this article", "its article names this"];
      $("#erel").innerHTML = `<div class="wrel"><p class="wrel-h">🔗 Related, from the other atlases</p>` + Object.keys(by).map(b => `<div class="wrel-row"><span>${AT[b].icon} ${esc(AT[b].short)}</span><div>` +
        by[b].map(r => `<a class="wrel-a${r[4] === 0 ? " same" : ""}" href="#/e/${r[0]}/${r[1]}/${r[2]}" title="${esc(how[r[4]] || "")}">${esc(r[3])}</a>`).join("") + `</div></div>`).join("") + `</div>`; });
  }

  // ---------- addresses ----------
  let shown = "";
  function route() {
    const h = location.hash || "#/", p = h.slice(2).split("/").map(decodeURIComponent);
    if (p[0] === "e" && p.length >= 4) { if (!shown) { shown = "#/l/" + p[1] + "/" + p[2]; list(p[1], p[2]); back = shown; } entry(p[1], p[2], p[3]); return; }
    const m = $("#emodal"); if (m && !m.hidden) { m.hidden = true; document.body.classList.remove("modal-open"); }
    back = h; if (h === shown) return; shown = h; window.scrollTo(0, 0);
    if (p[0] === "a") atlas(p[1]); else if (p[0] === "l") list(p[1], p[2], p[3], p[4]); else if (p[0] === "s") results(p.slice(1).join("/")); else if (p[0] === "about") about(); else home();
  }
  // the atlases' own "#open=<list>:<id>" links work here too, with ?a=<atlas>
  const old = location.hash.match(/^#open=([\w-]+):(\d+)$/), qa = new URLSearchParams(location.search).get("a");
  if (old && qa && AT[qa]) history.replaceState(null, "", location.pathname + `#/e/${qa}/${old[1]}/${old[2]}`);
  window.addEventListener("hashchange", route); route();
})();
