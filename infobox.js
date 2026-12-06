/* Fact box for every entry, like the one at the top right of a Wikipedia article.
   Built live from the entry's Wikidata item (CC0): born / died with age, occupations, notable works, awards, founders, location, height, population...
   INFOBOX.render(el, qid, stillOpen) puts the box beside the entry's picture (or at the top of el when there is no picture column). */
(function () {
  "use strict";
  if (window.INFOBOX) return;
  const API = "https://www.wikidata.org/w/api.php?format=json&origin=*&action=wbgetentities&languages=en&languagefallback=1&";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const get = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
  // [property, label, how many values to show at most]; "date", "place" etc. are special rows
  const PERSON = [["born", "Born"], ["died", "Died"], ["P27", "Citizenship", 3], ["P106", "Occupations", 6], ["active", "Years active"], ["P39", "Positions held", 5], ["P102", "Party", 3],
    ["P69", "Education", 4], ["P135", "Movement", 4], ["P136", "Genre", 5], ["P1303", "Instruments", 5], ["P264", "Labels", 4], ["P54", "Teams", 6], ["P413", "Position", 3], ["P286", "Coach", 3],
    ["P800", "Notable work", 6], ["P26", "Spouse", 4], ["P1971", "Children"], ["P22", "Father"], ["P25", "Mother"], ["P166", "Awards", 6], ["P856", "Website"], ["P109", "Signature"]];
  const THING = [["P1448", "Official name"], ["P31", "Type", 3], ["P279", "Kind of", 3], ["P225", "Scientific name"], ["P171", "Parent taxon"], ["P141", "Conservation status"],
    ["P50", "Author", 4], ["P170", "Creator", 4], ["P57", "Director", 3], ["P58", "Screenwriter", 3], ["P162", "Producer", 3], ["P161", "Starring", 6], ["P175", "Performer", 4], ["P86", "Composer", 3], ["P676", "Lyricist", 3],
    ["P178", "Developer", 3], ["P123", "Publisher", 3], ["P449", "Network", 2], ["P136", "Genre", 4], ["P179", "Series"], ["P495", "Country of origin", 2], ["P407", "Language", 3], ["P364", "Language", 2],
    ["P577", "Released", 1, "date"], ["P571", "Founded", 1, "date"], ["P576", "Dissolved", 1, "date"], ["dates", "Date"], ["P585", "Date", 1, "date"], ["P575", "Discovered", 1, "date"], ["P61", "Discovered by", 3],
    ["P112", "Founders", 5], ["P169", "Chief executive"], ["P488", "Chair"], ["P35", "Head of state"], ["P6", "Head of government"], ["P36", "Capital"], ["P38", "Currency", 2], ["P37", "Official languages", 4],
    ["P159", "Headquarters", 2], ["P452", "Industry", 3], ["P1056", "Products", 5], ["P749", "Parent company"], ["P355", "Subsidiaries", 5], ["P1128", "Employees", 1, "num"], ["P2139", "Revenue", 1, "num"],
    ["P84", "Architect", 3], ["P149", "Style", 3], ["P2048", "Height", 1, "num"], ["P2049", "Width", 1, "num"], ["P2043", "Length", 1, "num"], ["P2046", "Area", 1, "num"], ["P2044", "Elevation", 1, "num"], ["P1082", "Population", 1, "num"],
    ["P2067", "Mass", 1, "num"], ["P274", "Formula"], ["P2047", "Duration", 1, "num"], ["P710", "Participants", 6], ["P1120", "Deaths", 1, "num"], ["P1590", "Casualties", 1, "num"], ["P793", "Key events", 4],
    ["P17", "Country", 3], ["P131", "Location", 2], ["P276", "Place", 3], ["P30", "Continent", 2], ["P206", "Next to", 2], ["P127", "Owner", 3], ["P138", "Named after", 3], ["P856", "Website"], ["P154", "Logo"]];
  const UNIT = { Q11573: "m", Q828224: "km", Q174728: "cm", Q11570: "kg", Q191118: "t", Q712226: "km²", Q25343: "m²", Q35852: "ha", Q7727: "min", Q11574: "s", Q25235: "h", Q3710: "ft", Q4917: "US$", Q4916: "€", Q25224: "£", Q8146: "¥", Q11229: "%" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function when(v) { // a Wikidata time value
    if (!v || !v.time) return null;
    const m = v.time.match(/^([+-])(\d+)-(\d\d)-(\d\d)/); if (!m) return null;
    const y = +m[2] * (m[1] === "-" ? -1 : 1), mo = +m[3], d = +m[4], p = v.precision;
    const yt = y < 0 ? -y + " BC" : String(y);
    const t = p >= 11 && mo && d ? `${MONTHS[mo - 1]} ${d}, ${yt}` : p === 10 && mo ? `${MONTHS[mo - 1]} ${yt}` : p === 8 ? Math.floor(y / 10) * 10 + "s" : p === 7 ? (Math.floor(Math.abs(y) / 100) + 1) + "th century" + (y < 0 ? " BC" : "") : yt;
    return { y, mo, d, p, t };
  }
  const age = (a, b) => { if (!a || a.p < 9 || !b) return null; let n = b.y - a.y; if (a.p >= 11 && b.p >= 11 && (b.mo < a.mo || (b.mo === a.mo && b.d < a.d))) n--; return n >= 0 && n < 130 ? n : null; };
  const now = () => { const t = new Date(); return { y: t.getFullYear(), mo: t.getMonth() + 1, d: t.getDate(), p: 11 }; };
  const best = L => { L = (L || []).filter(s => s.rank !== "deprecated" && s.mainsnak && s.mainsnak.snaktype === "value"); const p = L.filter(s => s.rank === "preferred"); const ended = s => s.qualifiers && s.qualifiers.P582; return p.length && !(p.every(ended) && L.some(s => !ended(s))) ? p : L; };
  const qual = (s, p) => s.qualifiers && s.qualifiers[p] && s.qualifiers[p][0] && s.qualifiers[p][0].datavalue ? s.qualifiers[p][0].datavalue.value : null;
  function num(v) { if (!v || v.amount == null) return null; const n = +v.amount; const u = (v.unit || "").split("/").pop();
    const t = Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(2).replace(/\.?0+$/, "") + " billion" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(2).replace(/\.?0+$/, "") + " million" : n.toLocaleString("en", { maximumFractionDigits: 2 });
    return { t, u: u && u !== "1" ? u : "" }; }
  const boxes = {};
  function load(q) {
    if (boxes[q]) return boxes[q];
    return boxes[q] = get(API + "props=claims|labels&ids=Q" + q).then(async d => {
      const e = d && d.entities && d.entities["Q" + q]; if (!e) return null;
      const C = e.claims || {}, ids = new Set();
      Object.keys(C).forEach(p => best(C[p]).slice(0, 8).forEach(s => { const v = s.mainsnak.datavalue.value;
        if (v && v["numeric-id"]) ids.add("Q" + v["numeric-id"]); if (v && v.unit && v.unit.indexOf("Q") > 0) ids.add(v.unit.split("/").pop()); }));
      const L = {}, W = {}, all = [...ids];
      for (let i = 0; i < all.length && i < 300; i += 50) {
        const r = await get(API + "props=labels|sitelinks/urls&sitefilter=enwiki&ids=" + all.slice(i, i + 50).join("|"));
        if (r && r.entities) Object.values(r.entities).forEach(x => { if (x.labels && x.labels.en) L[x.id] = x.labels.en.value; if (x.sitelinks && x.sitelinks.enwiki) W[x.id] = x.sitelinks.enwiki.url; });
      }
      return { e, C, L, W };
    });
  }
  function build(o) {
    const { e, C, L, W } = o;
    const item = v => { const id = "Q" + v["numeric-id"], n = L[id]; if (!n) return null; return `<a href="${W[id] || "https://www.wikidata.org/wiki/" + id}" target="_blank" rel="noopener">${esc(n)}</a>`; };
    const unit = u => u ? " " + esc(UNIT[u] || L[u] || "") : "";
    function vals(p, max, kind) {
      const out = [];
      let S = best(C[p]);
      // one value only: the current or latest one (no end date first, then the newest start or date)
      if ((max || 1) === 1 && S.length > 1) { const yr = s => { const w = when(qual(s, "P585") || qual(s, "P580")); return w ? w.y : -1e9; };
        S = S.slice().sort((a, b) => (!!qual(a, "P582") - !!qual(b, "P582")) || (yr(b) - yr(a))); }
      for (const s of S) {
        const v = s.mainsnak.datavalue.value; let h = null;
        if (kind === "date" || (v && v.time)) { const w = when(v); h = w && w.t; }
        else if (v && v["numeric-id"]) h = item(v);
        else if (v && v.amount != null) { const n = num(v); h = n && n.t + unit(n.u); }
        else if (v && v.text) h = esc(v.text);
        else if (typeof v === "string") h = p === "P856" ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>` : p === "P109" || p === "P154" ? `<img src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(v)}?width=220" alt="" referrerpolicy="no-referrer" loading="lazy">` : esc(v);
        if (!h) continue;
        const a = when(qual(s, "P580")), b = when(qual(s, "P582")), t = when(qual(s, "P585"));
        if (p === "P26" && a) h += ` <small>(m. ${a.y < 0 ? -a.y + " BC" : a.y})</small>`;
        else if (t && p !== "P585") h += ` <small>(${t.y})</small>`;
        else if (a && ["P39", "P54", "P102", "P169", "P488", "P35", "P6", "P286", "P1082"].includes(p)) h += ` <small>(${a.y}${b ? "–" + b.y : "–"})</small>`;
        if (!out.includes(h)) out.push(h);
        if (out.length >= (max || 1)) break;
      }
      const more = best(C[p]).length - out.length;
      return out.length ? out.join(out.length > 1 || (max || 1) > 1 ? "<br>" : "") + (more > 0 && (max || 1) > 1 ? `<br><small>and ${more} more</small>` : "") : "";
    }
    const isP = best(C.P31).some(s => s.mainsnak.datavalue.value.id === "Q5") || !!C.P569;
    const rows = [];
    const place = p => { const v = vals(p, 1); return v ? "<br>" + v : ""; };
    for (const [p, label, max, kind] of isP ? PERSON : THING) {
      let h = "";
      if (p === "born") { const b = best(C.P569)[0], w = b && when(b.mainsnak.datavalue.value); if (w) { const n = !C.P570 ? age(w, now()) : null; h = w.t + (n != null ? ` <small>(age ${n})</small>` : "") + place("P19"); } }
      else if (p === "died") { const b = best(C.P569)[0], d = best(C.P570)[0], wd = d && when(d.mainsnak.datavalue.value), wb = b && when(b.mainsnak.datavalue.value); if (wd) { const n = age(wb, wd); h = wd.t + (n != null ? ` <small>(aged ${n})</small>` : "") + place("P20"); } }
      else if (p === "active") { const a = best(C.P2031)[0], b = best(C.P2032)[0], wa = a && when(a.mainsnak.datavalue.value), wb = b && when(b.mainsnak.datavalue.value); if (wa) h = wa.y + "–" + (wb ? wb.y : "present"); }
      else if (p === "dates") { const a = best(C.P580)[0], b = best(C.P582)[0], wa = a && when(a.mainsnak.datavalue.value), wb = b && when(b.mainsnak.datavalue.value); if (wa) h = wa.t + (wb && wb.t !== wa.t ? " – " + wb.t : ""); }
      else if (C[p]) h = vals(p, max, kind);
      const lab = p === "P571" && !(C.P112 || C.P159 || C.P452 || C.P488 || C.P169 || C.P102) ? "Created" : label;
      if (h && !rows.some(r => r[0] === lab)) rows.push([lab, h]);
    }
    if (rows.length < 2) return "";
    const title = (e.labels && e.labels.en && e.labels.en.value) || "";
    const native = vals("P1559", 1) || "";
    return `<aside class="ibox"><div class="ibox-h"><b>${esc(title)}</b>${native && native !== esc(title) ? `<span>${native}</span>` : ""}</div><table>` +
      rows.map(([l, h]) => `<tr><th>${esc(l)}</th><td>${h}</td></tr>`).join("") +
      `</table><p class="ibox-src">Facts from <a href="https://www.wikidata.org/wiki/Q${esc(e.id.slice(1))}" target="_blank" rel="noopener">Wikidata</a> (CC0)</p></aside>`;
  }
  // the infobox goes beside the picture: wrap the picture column so the box sits under it
  function place(el, html) {
    const g = el.closest(".dgrid, .xp-dgrid"), first = g && g.firstElementChild;
    if (first && !first.contains(el)) {
      let col = g.querySelector(":scope > .ibcol");
      if (!col) { col = document.createElement("div"); col.className = "ibcol"; g.insertBefore(col, first); col.appendChild(first); }
      const old = col.querySelector(".ibox"); if (old) old.remove();
      col.insertAdjacentHTML("beforeend", html);
    } else { const old = el.parentNode.querySelector(".ibox"); if (old) old.remove(); el.insertAdjacentHTML("beforebegin", html); }
  }
  function render(el, q, stillOpen) {
    if (!el || !q) return;
    load(String(q).replace(/^Q/, "")).then(o => { if (!o || (stillOpen && !stillOpen())) return; const h = build(o); if (h) place(el, h); });
  }
  const css = document.createElement("style");
  css.textContent = ".ibcol{display:flex;flex-direction:column;gap:12px;min-width:0;align-self:start}.ibcol>*:first-child{flex:none;align-self:stretch;position:relative;top:auto}" +
    ".ibox{border:1px solid rgba(127,127,127,.35);border-radius:12px;background:rgba(127,127,127,.07);font-size:12.5px;line-height:1.45;overflow:hidden;text-align:left}" +
    ".ibox-h{padding:9px 12px;background:rgba(127,127,127,.14);text-align:center}.ibox-h b{display:block;font-size:15px}.ibox-h span{display:block;font-size:13px;opacity:.85}" +
    ".ibox table{width:100%;border-collapse:collapse}.ibox th,.ibox td{padding:5px 10px;vertical-align:top;border-top:1px solid rgba(127,127,127,.18)}" +
    ".ibox th{width:38%;text-align:left;font-weight:700;opacity:.85;text-transform:none;letter-spacing:normal;font-size:12.5px}.ibox td{overflow-wrap:anywhere}.ibox td small{opacity:.75}.ibox td img{max-width:100%;max-height:90px;background:#fff;border-radius:6px;padding:3px}" +
    ".ibox-src{margin:0;padding:6px 10px;font-size:11px;opacity:.7;border-top:1px solid rgba(127,127,127,.18)}";
  document.head.appendChild(css);
  window.INFOBOX = { render, load };
})();
