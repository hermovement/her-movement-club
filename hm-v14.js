/* hm-v14 – Übungs-Bibliothek (nach Muskel oder Ausrüstung), Muskelkarten, Favoriten, Verlauf, eigene Übungen der Coach */
/* Muskelkarte – eigene Zeichnung (Her Movement) */
const MM = (() => {
  const BASE = {
    head: '<circle cx="60" cy="6.5" r="5"/><ellipse cx="60" cy="19" rx="11" ry="13.5"/>',
    neck: 'M54,29 L66,29 L67.5,41 L52.5,41Z',
    torso: 'M52,40 C46,42 40,44 36,47 C32,50 31,56 32,62 L40,66 C40,76 41,86 43,98 C41,106 38,112 37,120 L60,124 L83,120 C82,112 79,106 77,98 C79,86 80,76 80,66 L88,62 C89,56 88,50 84,47 C80,44 74,42 68,40Z',
    armL: 'M32,60 C29,68 28,80 29,92 C27,102 25,114 24,128 C23,134 22,140 24,144 C27,146 29,143 29,138 L30,128 C32,116 35,104 36,94 C38,84 39,74 39,66Z',
    legL: 'M37,118 C35,134 36,156 40,178 C39,192 39,208 42,228 C42,234 39,240 41,243 C45,245 51,245 53,242 C54,238 52,234 52,228 C54,210 55,194 54,180 C56,164 58,146 59.5,128 L60,124Z'
  };
  const mir = d => `<path d="${d}" transform="matrix(-1 0 0 1 120 0)"/>`;
  // [key, path, symmetrisch?]
  const FRONT = [
    ['neck', 'M54.5,30 L58,41 L55.5,41.5 L52.8,32Z', 1],
    ['traps', 'M53,39.5 C50,41.5 46,43.5 42,45.5 C46,46.5 50,46 54,44.5Z', 1],
    ['shoulders', 'M43,46 C37,46.5 32.5,51 32,58 C32,61 34,63 36.5,62.5 C37.5,56 40,51 45.5,48.5Z', 1],
    ['chest', 'M47,48.5 C42,50.5 39,56 39.5,63 C42.5,69 51,70.5 59,68 L59,51 C55.5,48.8 51,48 47,48.5Z', 1],
    ['biceps', 'M33,64.5 C30.5,71 30,80 31.5,88.5 C34,89.5 36,87.5 37,83.5 C38,77 38.3,71 37.8,65.5 C36.3,64.3 34.5,64 33,64.5Z', 1],
    ['forearms', 'M30.5,93 C28,102 26.5,112 26,123 L29.5,124 C31.5,114 34,104 35.5,95 C34,92.5 32,92 30.5,93Z', 1],
    ['abs', 'M53,72 C56,70.8 64,70.8 67,72 C68.5,86 68.5,102 66.5,116 C63,119 57,119 53.5,116 C51.5,102 51.5,86 53,72Z', 0],
    ['obliques', 'M41.5,71 C43,84 44.5,98 47,110 C48.5,113 50.5,114.5 52,115 C50.5,101 50.3,86 51.5,72.5 C48,70.8 44.5,70.3 41.5,71Z', 1],
    ['abductors', 'M38.5,113 C37,119 36.8,126 37.6,132 C39.5,127 41.5,121 44.5,116.5 C42.5,115 40.5,114 38.5,113Z', 1],
    ['quads', 'M39.8,124 C37.5,140 38.5,158 43,175 C46.5,177.5 50.5,177 53,174 C55,159 56,142 54.5,128 C50,124.5 45,123.5 39.8,124Z', 1],
    ['adductors', 'M55.5,128 C57.5,140 57.5,155 55.5,168 C57.5,163 59.2,150 59.3,134 C58.3,131 57,129 55.5,128Z', 1],
    ['calves', 'M41.5,185 C39.8,197 40.5,211 43.5,225 L46.5,225.5 C47.5,211 47.5,197 45.7,185.5 C44.3,184.6 42.8,184.6 41.5,185Z', 1]
  ];
  const BACK = [
    ['neck', 'M55,30 L65,30 L65.5,37 L54.5,37Z', 0],
    ['traps', 'M60,35 C55,38.5 48,42.5 42.5,46 C47.5,49 53.5,55 60,72 C66.5,55 72.5,49 77.5,46 C72,42.5 65,38.5 60,35Z', 0],
    ['shoulders', 'M42,47 C36.5,47.5 32.5,52 32,58.5 C32,61.5 34,63.2 36.5,62.6 C37.8,57 40.5,52 46,49.5Z', 1],
    ['midback', 'M51,53 C49.5,60 51,68 56.5,76 L59.2,73 C56,64 54,57.5 51,53Z', 1],
    ['lats', 'M41.5,61 C41.5,75 44.5,90 51.5,103 C54.5,97 56.5,89 57.5,81 C52,73 46.5,66 41.5,61Z', 1],
    ['lowerback', 'M53.5,99 C55,107 55.5,113 56.2,118.5 L63.8,118.5 C64.5,113 65,107 66.5,99 C63,103.5 57,103.5 53.5,99Z', 0],
    ['triceps', 'M33,64.5 C30.5,71 30,80 31.5,88.5 C34,89.5 36,87.5 37,83.5 C38,77 38.3,71 37.8,65.5 C36.3,64.3 34.5,64 33,64.5Z', 1],
    ['forearms', 'M30.5,93 C28,102 26.5,112 26,123 L29.5,124 C31.5,114 34,104 35.5,95 C34,92.5 32,92 30.5,93Z', 1],
    ['abductors', 'M39.5,107.5 C37.3,112.5 37.3,119 38.8,123 C42,119 46.5,116 52,114.5 C48.5,110 44.5,107.8 39.5,107.5Z', 1],
    ['glutes', 'M39.5,121.5 C37.2,129 38,137 43.5,141.5 C49.5,144.5 55.5,143 59.3,138.5 L59.3,119.5 C52.5,117.5 45.5,118 39.5,121.5Z', 1],
    ['hamstrings', 'M40,146.5 C38.5,160 40,171 44,179 L52.5,179 C55,169 56.2,157 56,146.5 C50.5,144.8 45,144.8 40,146.5Z', 1],
    ['adductors', 'M56.8,147 C57.8,155 57.6,163 56.3,170 C58,165 59.3,157 59.3,148.5Z', 1],
    ['calves', 'M40.5,186 C37.5,196 38.3,206 42,214 C45,216.5 49.5,216.5 52,212 C54,204 54,194 52,186 C48,184 44,184 40.5,186Z', 1]
  ];
  function fig(list, on, x) {
    const prim = on.p || [], sec = on.s || [];
    const cls = k => prim.includes(k) ? 'mm-p' : sec.includes(k) ? 'mm-s' : 'mm-o';
    let s = `<g transform="translate(${x},0)"><g class="mm-b">${BASE.head}<path d="${BASE.neck}"/><path d="${BASE.torso}"/><path d="${BASE.armL}"/>${mir(BASE.armL)}<path d="${BASE.legL}"/>${mir(BASE.legL)}</g>`;
    list.forEach(([k, d, sym]) => { const c = cls(k); s += `<g class="${c}"><path d="${d}"/>${sym ? mir(d) : ''}</g>`; });
    if (list === FRONT) s += '<path class="mm-l" d="M60,72 L60,117 M53,83.5 H67 M52.6,95 H67.4 M53,106.5 H67"/>';
    return s + '</g>';
  }
  const CSS = `.mm .mm-b{fill:#26212c}.mm .mm-o{fill:#3a3343}.mm .mm-p{fill:#E6D38A}.mm .mm-s{fill:#A88AD8}.mm .mm-l{stroke:#26212c;stroke-width:1.3;fill:none}`;
  // views: 'both' | 'front' | 'back'
  function svg(on, view = 'both', h = 180, box) {
    const vbW = view === 'both' ? 240 : 120;
    const body = view === 'back' ? fig(BACK, on, 0) : view === 'front' ? fig(FRONT, on, 0) : fig(FRONT, on, 0) + fig(BACK, on, 120);
    const vb = box ? box.join(' ') : `0 0 ${vbW} 250`;
    return `<svg class="mm" viewBox="${vb}" style="height:${h}px;width:auto" role="img" aria-label="Muskelkarte"><style>${CSS}</style>${body}</svg>`;
  }
  const FRONT_KEYS = ['chest', 'biceps', 'abs', 'obliques', 'quads', 'adductors', 'neck'];
  const BACK_KEYS = ['triceps', 'lats', 'midback', 'lowerback', 'glutes', 'hamstrings', 'calves', 'traps'];
  function bestView(on) { const p = on.p || []; const f = p.filter(k => FRONT_KEYS.includes(k)).length, b = p.filter(k => BACK_KEYS.includes(k)).length; return b > f ? 'back' : 'front'; }
  return { svg, bestView };
})();

(function () {
  const XL_START = "2027-01-01";
  const MUSN = { chest: "Brust", shoulders: "Schultern", biceps: "Bizeps", triceps: "Trizeps", forearms: "Unterarme", abs: "Gerader Bauch", obliques: "Seitlicher Bauch", quads: "Oberschenkel vorn", adductors: "Innenschenkel", abductors: "Hüfte außen", glutes: "Po", hamstrings: "Oberschenkel hinten", calves: "Waden", lats: "Latissimus", midback: "Mittlerer Rücken", lowerback: "Unterer Rücken", traps: "Trapez", neck: "Nacken" };
  const TILES = [["po", "Po", ["glutes"], "back", [22, 96, 76, 66]], ["quads", "Oberschenkel vorn", ["quads"], "front", [22, 112, 76, 74]], ["hams", "Oberschenkel hinten", ["hamstrings"], "back", [22, 118, 76, 74]], ["inner", "Innenschenkel", ["adductors"], "front", [22, 112, 76, 74]], ["outer", "Hüfte außen", ["abductors"], "back", [22, 92, 76, 66]], ["calves", "Waden", ["calves"], "back", [22, 168, 76, 74]], ["bauch", "Bauch", ["abs", "obliques"], "front", [18, 56, 84, 76]], ["back", "Rücken", ["lats", "midback"], "back", [16, 32, 88, 80]], ["lower", "Unterer Rücken", ["lowerback"], "back", [20, 74, 80, 60]], ["shoulders", "Schultern", ["shoulders"], "front", [14, 28, 92, 60]], ["chest", "Brust", ["chest"], "front", [16, 30, 88, 62]], ["biceps", "Bizeps", ["biceps"], "front", [12, 44, 96, 66]], ["triceps", "Trizeps", ["triceps"], "back", [12, 44, 96, 66]], ["forearms", "Unterarme", ["forearms"], "front", [10, 76, 100, 66]], ["neck", "Nacken & Trapez", ["traps", "neck"], "back", [20, 0, 80, 64]]];
  const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const EQ = [
    ["koerper", "Körpergewicht", ic('<circle cx="12" cy="4.5" r="2"/><path d="M5 9.5l7 1.5 7-1.5M12 11v5l-3 5M12 16l3 5"/>')],
    ["kurzhantel", "Kurzhantel", ic('<path d="M7 9v6M17 9v6M4.5 10.5v3M19.5 10.5v3M7 12h10"/>')],
    ["langhantel", "Langhantel", ic('<path d="M2 12h20M6 7.5v9M8.5 9v6M18 7.5v9M15.5 9v6"/>')],
    ["sz", "SZ-Stange", ic('<path d="M2 12h4l2-2 2 4 2-4 2 4 2-2h6M5 8.5v7M19 8.5v7"/>')],
    ["kettlebell", "Kettlebell", ic('<path d="M8.5 10V8a3.5 3.5 0 0 1 7 0v2"/><path d="M12 9.5a6 6 0 1 0 0.01 0z"/>')],
    ["kabel", "Kabelzug", ic('<path d="M5 3v18M5 4h13v3M18 7v7M15.5 14h5"/><circle cx="18" cy="5.5" r="1.3"/>')],
    ["maschine", "Maschine", ic('<path d="M4 21V5M4 5h7v4M8 13h9l2 6H8zM12 9v4"/>')],
    ["band", "Widerstands\u00ADband", ic('<path d="M4 7c4 5 12 5 16 0M4 17c4-5 12-5 16 0"/>')],
    ["gymball", "Gymnastik\u00ADball", ic('<circle cx="12" cy="12" r="8"/><path d="M5 9c5 1 9 4 11 10M8 4.8c3 3 4.5 8 4 15"/>')],
    ["medizinball", "Medizin\u00ADball", ic('<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c-3 2.5-3 13.5 0 16M12 4c3 2.5 3 13.5 0 16"/>')],
    ["schlinge", "Schlingen\u00ADtrainer", ic('<path d="M12 2v6M12 8l-5 9M12 8l5 9M5.5 17h3M15.5 17h3"/>')],
    ["rolle", "Faszien\u00ADrolle", ic('<rect x="3" y="8.5" width="18" height="7" rx="3.5"/><path d="M8 8.5v7M12 8.5v7M16 8.5v7"/>')],
    ["bank", "Bank & Box", ic('<path d="M3 10h18M6 10v8M18 10v8M9 14h6"/>')],
    ["cardio", "Cardio-Geräte", ic('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>')],
    ["sonstiges", "Sonstiges", ic('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>')]
  ];
  const EQN = Object.fromEntries(EQ.map(e => [e[0], e[1].replace(/\u00AD/g, "")])); EQN.box = "Bank & Box"; EQN.springseil = "Springseil";
  const CATN = { kraft: "Kraft", plyo: "Sprungkraft", cardio: "Cardio", dehnen: "Dehnen & Mobility" };
  const CORD = { kraft: 0, plyo: 1, cardio: 2, dehnen: 3 };
  const BUILT = (typeof XL_DATA !== "undefined" ? XL_DATA : []).map(r => ({ id: r[0], n: r[1], p: r[2], s: r[3], e: r[4].map(x => x === "box" ? "bank" : x), c: r[5], st: String(r[6] || "").split("|").filter(Boolean), tip: r[7] || "", lvl: r[8] || "" }));

  S.xl = S.xl || { tab: "muskel", sel: null, q: "", eq: "" };
  S.xlCfg = S.xlCfg || { list: [], videos: {} };
  function xlSub() {
    if (S.xlSubbed || !S.db) return; S.xlSubbed = true;
    try { S.db.doc("club/exercises").onSnapshot(s => { const d = s.exists ? s.data() : null; S.xlCfg = { list: (d && d.list) || [], videos: (d && d.videos) || {} }; if (S.route === "uebungen" || S.sess?.role === "coach") render(); }, () => {}); } catch (e) { }
  }
  function all() {
    const own = (S.xlCfg.list || []).filter(x => x && x.n).map(x => Object.assign({ p: [], s: [], e: [], c: "kraft", st: [], tip: "", lvl: "" }, x, { own: true }));
    return own.concat(BUILT);
  }
  const byId = id => all().find(x => x.id === id);
  const vidOf = x => (x.own ? x.video : "") || (S.xlCfg.videos || {})[x.id] || "";
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  const sortX = l => l.slice().sort((a, b) => (CORD[a.c] - CORD[b.c]) || (b.own ? 1 : 0) - (a.own ? 1 : 0) || a.n.localeCompare(b.n, "de"));
  function inTile(x, t) { if (t === "cardio") return x.c === "cardio" || x.c === "plyo"; if (t === "dehnen") return x.c === "dehnen"; const T = TILES.find(z => z[0] === t); return T ? x.p.some(m => T[2].includes(m)) || (t === "po" && x.c !== "dehnen" && x.s.includes("glutes")) : false; }
  function search(q) { const w = norm(q).split(/\s+/).filter(Boolean); return sortX(all().filter(x => { const h = norm([x.n, ...x.p.map(m => MUSN[m]), ...x.e.map(e => EQN[e]), CATN[x.c]].join(" ")); return w.every(t => h.includes(t)); })); }
  const favs = () => (S.profile && S.profile.exFavs) || [];
  const isFav = id => favs().includes(id);

  function row(x, act) {
    const v = MM.bestView({ p: x.p });
    const sub = [x.p.map(m => MUSN[m]).join(", "), x.e.map(e => EQN[e] || e).join(" / ")].filter(Boolean).join(" · ");
    return `<div class="li xl-li" role="button" tabindex="0" data-act="${act || "xlOpen"}" data-id="${esc(x.id)}" style="cursor:pointer">
      <div class="xl-th">${MM.svg({ p: x.p, s: x.s }, v, 64)}</div>
      <div class="grow" style="min-width:0"><div class="t">${esc(x.n)}${x.own ? ` <span class="pill" style="font-size:.6rem;color:var(--gold);border-color:var(--gold)">von ${esc(COACH.name.split(" ")[0])}</span>` : ""}${x.c === "dehnen" ? ` <span class="pill" style="font-size:.6rem">Dehnen</span>` : ""}</div><div class="s">${esc(sub)}</div></div>
      ${act ? "" : `<button class="iconbtn xl-star ${isFav(x.id) ? "on" : ""}" data-act="xlFav" data-id="${esc(x.id)}" aria-label="${isFav(x.id) ? "Aus Favoriten entfernen" : "Als Favorit merken"}">${isFav(x.id) ? "★" : "☆"}</button>`}</div>`;
  }
  const cnt = n => n === 1 ? "1 Übung" : n + " Übungen";
  const list = (arr, act) => arr.length ? `<div class="list">${arr.map(x => row(x, act)).join("")}</div>` : `<p class="small muted">Keine Übung gefunden.</p>`;

  function tilesMuskel() {
    const A = all();
    const t = TILES.map(([k, l, keys, view, box]) => { const n = A.filter(x => inTile(x, k)).length; return n ? `<button class="tile xl-tile" lang="de" data-act="xlSel" data-v="${k}"><div class="xl-crop">${MM.svg({ p: keys }, view, 84, box)}</div><b>${esc(l)}</b><span>${cnt(n)}</span></button>` : ""; }).join("");
    const nc = A.filter(x => inTile(x, "cardio")).length, nd = A.filter(x => inTile(x, "dehnen")).length;
    return `<div class="grid3 xl-grid">${t}
      <button class="tile xl-tile" lang="de" data-act="xlSel" data-v="cardio"><div class="xl-ic">${ic('<path d="M3 12h4l2-5 4 10 2-5h6"/>')}</div><b>Cardio & HIIT</b><span>${cnt(nc)}</span></button>
      <button class="tile xl-tile" lang="de" data-act="xlSel" data-v="dehnen"><div class="xl-ic">${ic('<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6l-5 7M12 13l5 7M4 9l8 1 8-5"/>')}</div><b>Dehnen & Faszien</b><span>${cnt(nd)}</span></button></div>`;
  }
  function tilesEq() {
    const A = all();
    return `<div class="grid3 xl-grid">${EQ.map(([k, l, svg]) => { const n = A.filter(x => x.e.includes(k)).length; return n ? `<button class="tile xl-tile" lang="de" data-act="xlSel" data-v="eq:${k}"><div class="xl-ic">${svg}</div><b>${esc(l)}</b><span>${cnt(n)}</span></button>` : ""; }).join("")}</div>`;
  }
  function selTitle(sel) { if (sel.startsWith("eq:")) return EQN[sel.slice(3)] || "Ausrüstung"; if (sel === "cardio") return "Cardio & HIIT"; if (sel === "dehnen") return "Dehnen & Faszien"; return (TILES.find(t => t[0] === sel) || [0, "Übungen"])[1]; }
  function selList(sel) {
    const A = all(); let arr = sel.startsWith("eq:") ? A.filter(x => x.e.includes(sel.slice(3))) : A.filter(x => inTile(x, sel));
    const eqs = sel.startsWith("eq:") ? [] : [...new Set(arr.flatMap(x => x.e))];
    if (S.xl.eq && !sel.startsWith("eq:")) arr = arr.filter(x => x.e.includes(S.xl.eq));
    const T = TILES.find(t => t[0] === sel);
    return `<button class="btn small quiet" data-act="xlBack" style="align-self:flex-start">${I.back} ${S.xl.tab === "geraet" ? "Alle Ausrüstungen" : "Alle Muskeln"}</button>
      <section class="card"><div class="row" style="align-items:center;gap:14px;flex-wrap:nowrap">${T ? `<div class="xl-th">${MM.svg({ p: T[2] }, T[3], 92, T[4])}</div>` : ""}<div><div class="eyebrow">Übungen</div><h2 style="margin:0">${esc(selTitle(sel))}</h2><div class="small muted">${cnt(arr.length)}</div></div></div>
      ${eqs.length > 1 ? `<div class="chips" style="margin-top:10px"><button class="chip ${!S.xl.eq ? "on" : ""}" data-act="xlEq" data-v="">Alle</button>${EQ.filter(e => eqs.includes(e[0])).map(e => `<button class="chip ${S.xl.eq === e[0] ? "on" : ""}" data-act="xlEq" data-v="${e[0]}">${esc(e[1])}</button>`).join("")}</div>` : ""}
      ${list(sortX(arr))}</section>`;
  }
  function results() {
    const q = S.xl.q.trim();
    if (q) { const r = search(q); return `<section class="card"><h3>${r.length} Treffer</h3>${list(r.slice(0, 80))}</section>`; }
    if (S.xl.sel) return selList(S.xl.sel);
    if (S.xl.tab === "fav") { const f = favs().map(byId).filter(Boolean); return `<section class="card"><h3>Deine Favoriten</h3>${f.length ? list(f) : `<p class="small muted">Noch keine Favoriten. Tipp bei einer Übung auf ☆, dann findest du sie hier.</p>`}</section>`; }
    return S.xl.tab === "geraet" ? tilesEq() : tilesMuskel();
  }
  function browser() {
    xlSub();
    const n = all().length, fc = favs().length;
    return `<div class="pageh"><div class="eyebrow">Übungs-Bibliothek</div><h1>Finde deine Übung</h1><p class="small muted">${n} Übungen, sortiert nach Muskel oder Ausrüstung. Tipp auf eine Übung für Muskelkarte, Ausführung und deinen Verlauf.</p></div>
      <input class="inp" type="search" data-xl="q" value="${esc(S.xl.q)}" placeholder="Übung suchen, z. B. Hip Thrust, Po, Kabel …" aria-label="Übung suchen">
      <div class="chips">${[["muskel", "Nach Muskel"], ["geraet", "Nach Ausrüstung"], ["fav", "Favoriten" + (fc ? " (" + fc + ")" : "")]].map(([k, l]) => `<button class="chip ${S.xl.tab === k && !S.xl.q ? "on" : ""}" data-act="xlTab" data-v="${k}">${l}</button>`).join("")}</div>
      <div id="xlRes" class="stack">${results()}</div>`;
  }

  function histHtml(x) {
    if (typeof exHistory !== "function") return "";
    const days = S.sess?.role === "coach" ? (S.days || {}) : S.days;
    const H = exHistory(days)[exKey(x.n)];
    if (!H || !H.list.length) return `<div class="label">Dein Verlauf</div><p class="small muted">Noch keine Einträge. Sobald du die Übung im Training einträgst, siehst du hier deine Werte.</p>`;
    const best = Math.max(...H.list.map(l => l.top));
    return `<div class="label">Dein Verlauf</div>${best ? `<p class="small">★ Bestwert: <b>${best} kg</b></p>` : ""}<div class="list">${H.list.slice(-6).reverse().map(l => `<div class="li" style="padding:8px 0"><div class="grow"><div class="t" style="font-size:.85rem">${fmt(l.date)}</div><div class="s">${l.sets.map(s => num(s.kg) ? `${num(s.reps)}×${num(s.kg)} kg` : num(s.min) ? `${num(s.min)} Min.` : `${num(s.reps)} Wdh.`).join(" · ")}</div></div>${l.top && l.top === best ? `<span class="pill" style="color:var(--gold);border-color:var(--gold)">★</span>` : ""}</div>`).join("")}</div>`;
  }
  function detail(id) {
    const x = byId(id); if (!x) return `<p>Übung nicht gefunden.</p>`;
    const vid = vidOf(x), coach = S.sess?.role === "coach";
    const yt = "https://www.youtube.com/results?search_query=" + encodeURIComponent(x.n + " Übung richtig ausführen");
    return `<div class="row between" style="flex-wrap:nowrap"><h2 style="margin:0">${esc(x.n)}</h2><button class="iconbtn" data-act="closeLayer" aria-label="Schließen">✕</button></div>
      <div style="display:flex;justify-content:center;padding:6px 0">${MM.svg({ p: x.p, s: x.s }, "both", 230)}</div>
      <div class="row small" style="justify-content:center;gap:14px"><span><span class="xl-dot" style="background:#E6D38A"></span>Zielmuskeln</span>${x.s.length ? `<span><span class="xl-dot" style="background:#A88AD8"></span>Hilfsmuskeln</span>` : ""}</div>
      <div class="chips">${x.p.map(m => `<span class="pill" style="color:var(--gold);border-color:var(--gold)">${esc(MUSN[m])}</span>`).join("")}${x.s.map(m => `<span class="pill" style="color:var(--lilac);border-color:var(--lilac-deep)">${esc(MUSN[m])}</span>`).join("")}</div>
      <div class="kv"><span>Ausrüstung</span><b>${esc(x.e.map(e => EQN[e] || e).join(" / ") || "–")}</b><span>Art</span><b>${esc(CATN[x.c] || "")}</b>${x.lvl ? `<span>Level</span><b>${esc(x.lvl)}</b>` : ""}</div>
      ${x.st.length ? `<div class="label">So geht's</div><ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px">${x.st.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
      ${x.tip ? `<div class="banner">${I.info}<div class="grow small"><b>Tipp:</b> ${esc(x.tip)}</div></div>` : ""}
      <div class="row" style="flex-wrap:wrap;gap:8px">${vid ? `<a class="btn small" href="${esc(vid)}" target="_blank" rel="noopener">▶ Video von ${esc(COACH.name.split(" ")[0])}</a>` : ""}<a class="btn small ${vid ? "quiet" : "ghost"}" href="${yt}" target="_blank" rel="noopener">▶ Auf YouTube suchen</a>${coach ? "" : `<button class="btn small quiet" data-act="xlFav" data-id="${esc(x.id)}">${isFav(x.id) ? "★ Favorit" : "☆ Merken"}</button>`}</div>
      ${coach ? "" : histHtml(x)}
      ${coach ? `<div class="label">Nur für dich</div>${x.own ? `<div class="row"><button class="btn small quiet" data-act="xlEdit" data-id="${esc(x.id)}">Bearbeiten</button><button class="linkbtn" data-act="xlDel" data-id="${esc(x.id)}" style="color:var(--bad)">Löschen</button></div>` : `<div class="field"><label for="xlv">Eigener Video-Link (sehen alle Mädels)</label><div class="row" style="flex-wrap:nowrap;gap:6px"><input class="inp" id="xlv" type="url" value="${esc((S.xlCfg.videos || {})[x.id] || "")}" placeholder="https://www.youtube.com/watch?v=…"><button class="btn small" data-act="xlVid" data-id="${esc(x.id)}">Speichern</button></div></div>`}` : ""}
      <p class="tiny muted" style="margin:0">Muskelkarten: eigene Grafik von Her Movement. Videos öffnen sich bei YouTube.</p>`;
  }

  /* ---------- Coach: eigene Übungen ---------- */
  function edForm() {
    const f = S.xlEd; const MK = Object.keys(MUSN);
    const chipsM = (k) => `<div class="chips">${MK.map(m => `<button class="chip ${f[k].includes(m) ? "on" : ""}" data-act="xlEdT" data-k="${k}" data-v="${m}">${esc(MUSN[m])}</button>`).join("")}</div>`;
    return `<div class="row between" style="flex-wrap:nowrap"><h2 style="margin:0">${f.id ? "Übung bearbeiten" : "Eigene Übung"}</h2><button class="iconbtn" data-act="closeLayer" aria-label="Schließen">✕</button></div>
      <div class="field"><label for="xen">Name</label><input class="inp" id="xen" data-xe="n" value="${esc(f.n)}" placeholder="z. B. Hip Thrust am Sofa"></div>
      <div class="label">Zielmuskeln</div>${chipsM("p")}
      <div class="label">Hilfsmuskeln (optional)</div>${chipsM("s")}
      <div class="label">Ausrüstung</div><div class="chips">${EQ.map(e => `<button class="chip ${f.e.includes(e[0]) ? "on" : ""}" data-act="xlEdT" data-k="e" data-v="${e[0]}">${esc(e[1])}</button>`).join("")}</div>
      <div class="field"><label for="xec">Art</label><select class="inp" id="xec" data-xe="c">${Object.entries(CATN).map(([k, l]) => `<option value="${k}" ${f.c === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label for="xes">So geht's (ein Schritt pro Zeile)</label><textarea class="inp" id="xes" data-xe="st" style="min-height:90px">${esc(f.st)}</textarea></div>
      <div class="field"><label for="xet">Tipp (optional)</label><input class="inp" id="xet" data-xe="tip" value="${esc(f.tip)}"></div>
      <div class="field"><label for="xev">Video-Link (optional)</label><input class="inp" id="xev" type="url" data-xe="video" value="${esc(f.video)}" placeholder="https://www.youtube.com/watch?v=…"></div>
      <div style="display:flex;justify-content:center">${MM.svg({ p: f.p, s: f.s }, "both", 150)}</div>
      <button class="btn block" data-act="xlEdSave">Speichern, alle Mädels sehen sie</button>`;
  }
  async function saveCfg(cfg) { const ok = await writeNow("club/exercises", cfg); if (ok) { S.xlCfg = cfg; } return ok; }
  function coachLib() {
    const own = (S.xlCfg.list || []);
    return `<section class="card" style="border-color:var(--gold)"><div class="row between"><div><div class="eyebrow">Coach</div><h3 style="margin:0">Eigene Übungen</h3></div><button class="btn small" data-act="xlNew">+ Eigene Übung</button></div>
      <p class="small muted">Eigene Übungen und Video-Links sehen alle Mädels in ihrer Bibliothek. Im Trainingsplan-Editor holst du Übungen über 📚 direkt in den Plan.</p>
      ${own.length ? list(sortX(own.map(x => Object.assign({ p: [], s: [], e: [], c: "kraft", st: [] }, x, { own: true })))) : `<p class="small muted">Noch keine eigenen Übungen.</p>`}</section>` + browser();
  }

  /* ---------- Picker im Plan-Editor ---------- */
  function picker() {
    const P = S.xlPick, q = P.q.trim();
    let arr = q ? search(q) : P.t ? sortX(all().filter(x => P.t.startsWith("eq:") ? x.e.includes(P.t.slice(3)) : inTile(x, P.t))) : [];
    return `<div class="row between" style="flex-wrap:nowrap"><h2 style="margin:0">Übung aus der Bibliothek</h2><button class="iconbtn" data-act="closeLayer" aria-label="Schließen">✕</button></div>
      <input class="inp" type="search" data-xlp="q" value="${esc(P.q)}" placeholder="Suchen …" aria-label="Übung suchen">
      <div class="chips">${TILES.map(t => `<button class="chip ${P.t === t[0] ? "on" : ""}" data-act="xlPT" data-v="${t[0]}">${esc(t[1])}</button>`).join("")}<button class="chip ${P.t === "cardio" ? "on" : ""}" data-act="xlPT" data-v="cardio">Cardio</button><button class="chip ${P.t === "dehnen" ? "on" : ""}" data-act="xlPT" data-v="dehnen">Dehnen</button></div>
      <div id="xlPRes">${arr.length ? list(arr.slice(0, 120), "xlPicked") : `<p class="small muted">${q || P.t ? "Keine Übung gefunden." : "Such nach einem Namen oder wähl einen Muskel."}</p>`}</div>`;
  }
  function applyPick(id) {
    const x = byId(id), P = S.xlPick; if (!x || !P) return;
    const m = draft(S.c.sel), ex = m.plan.exercises[P.i]; if (!ex) return;
    ex.name = x.n;
    if (!ex.how) ex.how = x.st.join("\n") + (x.tip ? "\nTipp: " + x.tip : "");
    if (!ex.video && vidOf(x)) ex.video = vidOf(x);
    if (!ex.equipment) ex.equipment = x.e.filter(e => e !== "koerper").map(e => EQN[e] || e).join(" / ");
    S.c.dirty = true; closeLayer(); toast("Übernommen: " + x.n); render();
  }

  /* ---------- Einbau in bestehende Ansichten ---------- */
  const live = () => S.sess?.role === "coach" || today() >= XL_START;
  VIEWS.uebungen = () => browser();
  if (typeof ME_ROUTES !== "undefined" && !ME_ROUTES.includes("uebungen")) ME_ROUTES.push("uebungen");
  const _moreXL = VIEWS.more;
  VIEWS.more = () => {
    const h = _moreXL(); if (!live()) return h;
    const tile = `<button class="tile" data-act="go" data-r="uebungen" style="border-color:var(--lilac-deep)">${I.dumb}<b>Übungs-Bibliothek</b><span>Nach Muskel & Ausrüstung</span></button>`;
    try {
      const tp = document.createElement("template"); tp.innerHTML = h; const C = tp.content;
      const grp = [...C.querySelectorAll("details.m3grp")].find(d => (d.querySelector("summary b")?.textContent || "").trim() === "Training & Ernährung");
      const g = grp ? grp.querySelector(".grid2") : C.querySelector(".grid2"); if (!g) return h;
      g.insertAdjacentHTML("afterbegin", tile); const n = grp && grp.querySelector("summary .n"); if (n) n.textContent = String(grp.querySelectorAll(".tile").length);
      const w = document.createElement("div"); w.appendChild(C.cloneNode(true)); return w.innerHTML;
    } catch (e) { return h; }
  };
  const _trainXL = VIEWS.training;
  VIEWS.training = () => { const h = _trainXL(); if (!live()) return h; const card = `<button class="card xl-cta" data-act="go" data-r="uebungen" style="flex-direction:row;align-items:center;gap:12px;cursor:pointer;text-align:left;border-color:var(--lilac-deep)">${MM.svg({ p: ["glutes", "hamstrings"] }, "back", 56)}<div class="grow"><b style="color:var(--gold)">Übungs-Bibliothek</b>${today() <= XL_NEW_END ? ` <span class="pill" style="font-size:.6rem;color:var(--ink);background:var(--gold);border-color:var(--gold)">Neu</span>` : ""}<div class="small muted">${all().length} Übungen nach Muskel & Ausrüstung, mit Verlauf</div></div><span style="color:var(--lilac)">›</span></button>`; const mk = `<div class="grid2"><button class="tile" data-act="go" data-r="progress">`; let at = h.indexOf(mk); if (at < 0) { const ph = h.indexOf(`<div class="pageh">`); at = ph >= 0 ? h.indexOf(`</div>`, h.indexOf(`</p>`, ph)) + 6 : -1; } return at > 0 ? h.slice(0, at) + card + h.slice(at) : card + h; };

  if (typeof viewCoach === "function") {
    const _vcXL = viewCoach;
    viewCoach = function () {
      xlSub();
      let h = _vcXL();
      h = h.replace(`data-v="wissen">Wissen</button>`, `data-v="wissen">Wissen</button><button class="${S.c.view === "exlib" ? "on" : ""}" data-act="cview" data-v="exlib">Übungen</button>`);
      if (S.c.view === "exlib") h = h.replace(`<div class="stack fade"></div>`, `<div class="stack fade">${coachLib()}</div>`);
      return h;
    };
  }
  if (typeof coachTrainPlan === "function") {
    const _ctpXL = coachTrainPlan;
    coachTrainPlan = function (key) { xlSub(); return _ctpXL(key).replace(/<button class="linkbtn" data-act="exMove" data-i="(\d+)"/g, `<button class="linkbtn" data-act="xlPick" data-i="$1" aria-label="Übung aus der Bibliothek wählen" title="Aus der Bibliothek">📚</button><button class="linkbtn" data-act="exMove" data-i="$1"`); };
  }
  // Vorschlagsliste beim Tippen um die Bibliothek erweitern
  const _drXL = doRender;
  doRender = function () { _drXL(); if (S.route === "uebungen" && S.sess?.role === "client") markSeen(); if (S.sess?.role === "client" && !S.xlPopped) setTimeout(maybePopup, 2500); const dl = document.getElementById("exlib"); if (dl && !dl.dataset.xl) { dl.dataset.xl = "1"; const have = new Set([...dl.options].map(o => o.value)); dl.insertAdjacentHTML("beforeend", all().filter(x => !have.has(x.n)).map(x => `<option value="${esc(x.n)}"></option>`).join("")); } };

  /* ---------- Ankündigung ---------- */
  const XL_NEW_END = "2027-01-14";
  const seen = () => !!(S.profile && S.profile.xlSeen);
  function markSeen() { if (S.sess?.role === "coach" || !S.profile || S.profile.xlSeen) return; S.profile.xlSeen = today(); saveProfile(); }
  function annBanner() {
    if (S.sess?.role === "coach") return "";
    const t = today();
    if (t < XL_START) return `<div class="banner" style="border-color:var(--lilac-deep)">${MM.svg({ p: ["glutes"], s: ["hamstrings"] }, "back", 48, [22, 90, 76, 76])}<div class="grow"><b class="gold">Ab 01.01. neu: deine Übungs-Bibliothek</b><div class="small">${all().length} Übungen nach Muskel & Ausrüstung, mit Muskelkarte, Anleitung und deinem Verlauf.</div></div></div>`;
    if (t <= XL_NEW_END && !seen()) return `<div class="banner" style="border-color:var(--gold)">${MM.svg({ p: ["glutes"], s: ["hamstrings"] }, "back", 48, [22, 90, 76, 76])}<div class="grow"><b class="gold">Neu: deine Übungs-Bibliothek</b><div class="small">${all().length} Übungen nach Muskel & Ausrüstung. Merk dir deine Favoriten und sieh deinen Verlauf.</div></div><button class="btn small" data-act="go" data-r="uebungen">Entdecken</button></div>`;
    return "";
  }
  if (typeof reminders === "function") { const _remXL = reminders; reminders = function () { return annBanner() + _remXL(); }; }
  function annPopup() {
    return `<div class="stack" style="gap:12px;text-align:center"><div class="eyebrow">Neu im Club</div><h2 style="margin:0">Deine Übungs-Bibliothek 💜</h2>
      <div style="display:flex;justify-content:center">${MM.svg({ p: ["glutes", "chest"], s: ["hamstrings", "triceps", "shoulders"] }, "both", 150)}</div>
      <ul class="small" style="text-align:left;margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px"><li>${all().length} Übungen, sortiert nach Muskel oder Ausrüstung</li><li>Muskelkarte: Welche Muskeln arbeiten?</li><li>Anleitung „So geht's“ und Video-Button</li><li>Favoriten merken und deinen Verlauf sehen</li></ul>
      <p class="small muted" style="margin:0">Du findest sie unter Training und unter Mehr → Training & Ernährung.</p>
      <button class="btn block" data-act="xlAnnGo">Jetzt entdecken</button><button class="btn block quiet" data-act="xlAnnLater">Später</button></div>`;
  }
  function maybePopup() {
    if (S.sess?.role !== "client" || !S.profile || !S.profile.consent || seen() || S.profile.xlPop || today() < XL_START || today() > XL_NEW_END) return;
    if (S.route !== "home" || S.xlPopped || document.getElementById("advOv") || document.querySelector('[role="dialog"],[aria-modal="true"]')) return;
    const layerEl = document.getElementById("layer") || (typeof layer !== "undefined" ? layer : null); if (layerEl && layerEl.innerHTML.trim()) return;
    S.xlPopped = true; modal(annPopup());
  }
  const css = document.createElement("style");
  css.textContent = `.xl-grid{grid-template-columns:repeat(3,1fr)}.xl-tile{align-items:center;text-align:center;padding:10px 6px}.xl-tile .mm{width:auto!important;height:84px!important;color:inherit}.xl-tile b{font-size:.74rem;line-height:1.2;hyphens:auto;-webkit-hyphens:auto}.xl-crop{height:84px;display:flex;align-items:center;justify-content:center}.xl-ic{height:84px;display:flex;align-items:center;justify-content:center}.xl-ic svg{width:42px!important;height:42px!important;color:var(--lilac)}.xl-th{flex:none;display:flex;align-items:center;justify-content:center;background:var(--stage);border-radius:12px;padding:2px 4px}.xl-th .mm{display:block}.xl-star{font-size:1.25rem;color:var(--muted)}.xl-star.on{color:var(--gold)}.xl-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}.xl-cta .mm{flex:none}@media(max-width:360px){.xl-grid{grid-template-columns:repeat(2,1fr)}}`;
  document.head.appendChild(css);

  document.addEventListener("input", e => {
    const t = e.target, d = t.dataset;
    if (d.xl === "q") { S.xl.q = t.value; const box = document.getElementById("xlRes"); if (box) box.innerHTML = results(); }
    else if (d.xlp === "q" && S.xlPick) { S.xlPick.q = t.value; const box = document.getElementById("xlPRes"); if (box) { const tmp = document.createElement("div"); tmp.innerHTML = picker(); box.innerHTML = tmp.querySelector("#xlPRes").innerHTML; } }
    else if (d.xe && S.xlEd) S.xlEd[d.xe] = t.value;
  });
  document.addEventListener("change", e => { const d = e.target.dataset; if (d.xe && S.xlEd) S.xlEd[d.xe] = e.target.value; });
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act, d = b.dataset;
    switch (a) {
      case "xlTab": S.xl.tab = d.v; S.xl.sel = null; S.xl.q = ""; S.xl.eq = ""; render(); break;
      case "xlSel": S.xl.sel = d.v; S.xl.eq = ""; render(); window.scrollTo(0, 0); break;
      case "xlBack": S.xl.sel = null; S.xl.eq = ""; render(); break;
      case "xlEq": S.xl.eq = d.v; render(); break;
      case "xlOpen": if (e.target.closest(".xl-star")) break; sheet(() => detail(d.id)); break;
      case "xlFav": { e.stopPropagation(); if (S.sess?.role === "coach") break; const f = favs().slice(); const i = f.indexOf(d.id); if (i >= 0) f.splice(i, 1); else f.push(d.id); S.profile.exFavs = f; saveProfile(); if (sheetFn) drawSheet(); render(); toast(i >= 0 ? "Aus Favoriten entfernt" : "Als Favorit gemerkt"); break; }
      case "xlVid": { const v = (document.getElementById("xlv")?.value || "").trim(); if (v && !/^https?:\/\//.test(v)) { toast("Bitte einen Link mit https:// eintragen"); break; } const cfg = { list: S.xlCfg.list || [], videos: Object.assign({}, S.xlCfg.videos) }; if (v) cfg.videos[d.id] = v; else delete cfg.videos[d.id]; if (await saveCfg(cfg)) { toast(v ? "Video gespeichert" : "Video entfernt"); drawSheet(); } break; }
      case "xlNew": S.xlEd = { id: "", n: "", p: [], s: [], e: [], c: "kraft", st: "", tip: "", video: "" }; sheet(edForm); break;
      case "xlEdit": { const x = (S.xlCfg.list || []).find(z => z.id === d.id); if (!x) break; S.xlEd = Object.assign({ p: [], s: [], e: [], c: "kraft", tip: "", video: "" }, JSON.parse(JSON.stringify(x)), { st: (x.st || []).join("\n") }); sheet(edForm); break; }
      case "xlEdT": { const arr = S.xlEd[d.k]; const i = arr.indexOf(d.v); if (i >= 0) arr.splice(i, 1); else arr.push(d.v); if (d.k === "p") { const j = S.xlEd.s.indexOf(d.v); if (j >= 0) S.xlEd.s.splice(j, 1); } if (d.k === "s") { const j = S.xlEd.p.indexOf(d.v); if (j >= 0) S.xlEd.p.splice(j, 1); } drawSheet(); break; }
      case "xlEdSave": { const f = S.xlEd; if (!f.n.trim()) { toast("Bitte einen Namen eintragen"); break; } if (!f.p.length) { toast("Bitte mindestens einen Zielmuskel wählen"); break; } if (f.video && !/^https?:\/\//.test(f.video.trim())) { toast("Video-Link bitte mit https://"); break; } const item = { id: f.id || "c" + Date.now().toString(36), n: f.n.trim(), p: f.p, s: f.s, e: f.e.length ? f.e : ["koerper"], c: f.c, st: f.st.split("\n").map(s => s.trim()).filter(Boolean), tip: f.tip.trim(), video: f.video.trim() }; const L = (S.xlCfg.list || []).filter(z => z.id !== item.id); L.unshift(item); if (await saveCfg({ list: L, videos: S.xlCfg.videos || {} })) { toast("Gespeichert, alle Mädels sehen sie jetzt"); S.xlEd = null; closeLayer(); render(); } break; }
      case "xlDel": { const x = (S.xlCfg.list || []).find(z => z.id === d.id); if (!x || !confirmDel(x.n)) break; const L = (S.xlCfg.list || []).filter(z => z.id !== d.id); if (await saveCfg({ list: L, videos: S.xlCfg.videos || {} })) { toast("Gelöscht"); closeLayer(); render(); } break; }
      case "xlAnnGo": S.xlPopped = true; if (S.profile) S.profile.xlPop = 1; closeLayer(); markSeen(); go("uebungen"); break;
      case "xlAnnLater": S.xlPopped = true; if (S.profile) { S.profile.xlPop = 1; saveProfile(); } closeLayer(); break;
      case "xlPick": S.xlPick = { i: +d.i, q: "", t: "" }; sheet(picker); break;
      case "xlPT": S.xlPick.t = S.xlPick.t === d.v ? "" : d.v; drawSheet(); break;
      case "xlPicked": applyPick(d.id); break;
    }
  });
  function confirmDel(n) { return window.confirm ? window.confirm(`„${n}“ wirklich löschen? Die Mädels sehen sie dann nicht mehr.`) : true; }
})();
