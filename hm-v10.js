/* Her Movement Club – Erweiterungen v10 (Dez 2026): Training
   1) Angefangenes Training bleibt erhalten, wenn man die App verlässt (auch nach Neustart, 12 Std.).
   2) Gewichte: Vorschlag richtet sich nach dem Bestwert der letzten 6 Wochen, nicht nur nach dem letzten Mal
      (eine leichte Woche wegen Krankheit/Periode zieht die Werte nicht mehr nach unten).
      Gleiche Übung = gleicher Verlauf, egal ob aus Plan A, Plan B oder einem eigenen Plan.
   3) Cardio: Laufband, Rudergerät, Stairmaster, Fahrrad, Crosstrainer mit eigenen Feldern
      (Minuten, km/h, Steigung, Stufe …), vorne oder hinten im Training. */

// ---------- Gleiche Übung erkennen ----------
const exKey = n => String(n || "").toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-zäöüß0-9]+/g, " ").trim();
exHistory = function (daysMap) {
  const H = {};
  Object.values(daysMap || {}).sort((a, b) => a.date < b.date ? -1 : 1).forEach(D => (D.workouts || []).forEach(w => (w.exercises || []).forEach(x => {
    const sets = (x.sets || []).filter(s => s.done && (num(s.reps) || num(s.kg) || num(s.min))); if (!sets.length) return;
    const key = exKey(x.name); if (!key) return;
    const top = Math.max(0, ...sets.map(s => num(s.kg))); const reps = sets.reduce((a, s) => a + num(s.reps), 0); const vol = sets.reduce((a, s) => a + num(s.kg) * num(s.reps), 0);
    (H[key] ||= { name: String(x.name || "").trim(), list: [] }).list.push({ date: D.date, sets, top, reps, vol, topReps: Math.max(...sets.filter(s => num(s.kg) === top).map(s => num(s.reps))) });
  })));
  return H;
};
lastSession = function (name, daysMap = S.days) { const h = exHistory(daysMap)[exKey(name)]; return h ? h.list[h.list.length - 1] : null; };
bestKg = function (name, daysMap = S.days) { const h = exHistory(daysMap)[exKey(name)]; return h ? Math.max(...h.list.map(x => x.top)) : 0; };

// Bestwert der letzten 6 Wochen (bei Gleichstand der jüngste Tag)
const V10_WEEKS = 6;
function v10Best(name, daysMap = S.days) {
  const h = exHistory(daysMap)[exKey(name)]; if (!h) return null; const from = addD(today(), -V10_WEEKS * 7);
  let best = null; h.list.filter(x => x.date >= from && x.top > 0).forEach(x => { if (!best || x.top >= best.top) best = x; }); return best;
}
baseFor = function (e, daysMap) {
  const l = lastSession(e.name, daysMap), b = v10Best(e.name, daysMap);
  const top = Math.max(l?.top || 0, b?.top || 0); return top || parseKg(e.weight);
};
// „Erst festigen, dann steigern“ am Tag des Bestwerts prüfen, nicht an einer leichten Woche
readyToIncrease = function (name, kg) {
  const h = exHistory(S.days)[exKey(name)]; if (!h) return { ready: true };
  const at = h.list.filter(x => x.top === kg); const l = at.length ? at[at.length - 1] : h.list[h.list.length - 1];
  const top = l.top, atTop = l.sets.filter(s => num(s.kg) === top);
  const good = atTop.filter(s => num(s.reps) >= 8).length, minR = atTop.length ? Math.min(...atTop.map(s => num(s.reps))) : 0;
  return { ready: good >= 2, good, minR, top, date: l.date };
};
const v10BestText = name => {
  const l = lastSession(name), b = v10Best(name); if (!b || !l || b.top <= l.top) return "";
  return `Bestwert der letzten ${V10_WEEKS} Wochen: ${fmtKg(b.top)} kg am ${fmt(b.date, { day: "2-digit", month: "2-digit" })} (${setsText(b.sets.filter(s => num(s.kg) === b.top))})`;
};
// Eigene Übungsnamen in der Vorschlagsliste, damit dieselbe Übung denselben Namen bekommt
let v10ListAt = 0;
function v10ExList() {
  if (Date.now() - v10ListAt < 30000) return; v10ListAt = Date.now();
  const dl = document.getElementById("exlib"); if (!dl) return;
  const have = new Set([...dl.options].map(o => exKey(o.value)));
  Object.values(exHistory(S.days)).forEach(h => { const k = exKey(h.name); if (k && !have.has(k)) { have.add(k); const o = document.createElement("option"); o.value = h.name; dl.prepend(o); } });
}

// ---------- Cardio ----------
const CT = {
  laufband: { n: "Laufband", f: [["min", "Min."], ["speed", "km/h"], ["level", "Steigung %"], ["dist", "km"]] },
  rudern: { n: "Rudergerät", f: [["min", "Min."], ["dist", "Meter"], ["speed", "Schläge"], ["level", "Stufe"]] },
  stair: { n: "Stairmaster", f: [["min", "Min."], ["level", "Stufe"], ["dist", "Etagen"]] },
  rad: { n: "Fahrrad", f: [["min", "Min."], ["dist", "km"], ["speed", "U/Min"], ["level", "Stufe"]] },
  cross: { n: "Crosstrainer", f: [["min", "Min."], ["dist", "km"], ["level", "Stufe"]] },
  andere: { n: "Andere", f: [["min", "Min."], ["dist", "Strecke"], ["speed", "Tempo"], ["level", "Stufe"]] }
};
const V10_CARDIO = /laufband|treadmill|walking|incline|jogg|stairmaster|stepmill|treppe|crosstrainer|ellipt|fahrrad|bike|spinning|ruderger|rudermasch|ergometer|cardio/i;
const v10IsCardio = (name, reps) => isCardio({ name, reps }) || V10_CARDIO.test(name || "");
function ctypeOf(name) {
  const n = String(name || "").toLowerCase();
  if (/laufband|treadmill|walking|incline|jogg|\blauf/.test(n)) return "laufband";
  if (/rud/.test(n) && /ergometer|ger(ä|a)t|masch|concept/.test(n)) return "rudern";
  if (/stair|stepmill|treppe|stepper/.test(n)) return "stair";
  if (/fahrrad|bike|spinning|\brad\b|radfahr|ergometer/.test(n)) return "rad";
  if (/cross|ellipt/.test(n)) return "cross";
  return "andere";
}
const cSum = (s, t) => (CT[t] || CT.andere).f.filter(([k]) => String(s[k] ?? "").trim()).map(([k, l]) => {
  const v = String(s[k]).trim(); if (k === "min") return v + " Min."; if (l === "Stufe") return "Stufe " + v; if (l === "Steigung %") return v + " % Steigung"; return v + " " + l;
}).join(" · ");
function v10CardioLast(name) {
  const l = lastSession(name); if (!l) return "";
  const t = ctypeOf(name), parts = l.sets.map(s => s.min != null ? cSum(s, t) : String(s.reps || "")).filter(Boolean);
  return parts.length ? `Letztes Mal ${fmt(l.date, { day: "2-digit", month: "2-digit" })}: ${parts.join(" / ")}` : "";
}
const parseMin = r => { const m = String(r || "").match(/(\d+(?:[.,]\d+)?)\s*min/i); return m ? m[1] : ""; };
const parseKm = r => { const m = String(r || "").match(/(\d+(?:[.,]\d+)?)\s*km/i); return m ? m[1] : ""; };
function v10MakeCardio(ex, planReps) {
  ex.cardio = true; ex.ctype = ex.ctype || ctypeOf(ex.name);
  const l = lastSession(ex.name), prev = (l?.sets || []).filter(s => s.min != null);
  const n = Math.max(1, prev.length || 1);
  ex.sets = Array.from({ length: n }, (_, i) => {
    const p = prev[i] || {}; const s = { reps: "", kg: "", rpe: null, done: false, min: p.min ?? parseMin(planReps), dist: p.dist ?? (ex.ctype === "laufband" || ex.ctype === "rad" || ex.ctype === "cross" ? parseKm(planReps) : ""), speed: p.speed ?? "", level: p.level ?? "" };
    s.reps = cSum(s, ex.ctype); return s;
  });
  ex.last = v10CardioLast(ex.name);
}
const newCardio = t => { const ex = { name: CT[t].n, how: "", cnote: "", rest: "", ctype: t, sets: [] }; v10MakeCardio(ex, ""); return ex; };

// ---------- Training starten: Bestwerte + Cardio ----------
const _startWorkoutV10 = startWorkout;
startWorkout = function (spec) {
  _startWorkoutV10(spec); const w = S.ws; if (!w || !Array.isArray(w.exercises)) return;
  w.exercises.forEach((ex, i) => {
    const src = (spec.list || [])[i] || {};
    if (v10IsCardio(ex.name, src.reps)) v10MakeCardio(ex, src.reps);
    else ex.best = v10BestText(ex.name);
  });
  try { v10ExList(); } catch (e) { }
  drawSheet(); v10Save(true);
};

// ---------- Ansicht im Training ----------
function v10CardioBlock(e, ei) {
  const t = e.ctype || ctypeOf(e.name), T = CT[t] || CT.andere, cols = T.f.length, g = `grid-template-columns:24px repeat(${cols},minmax(0,1fr)) 40px`;
  return `<div class="ex" style="border-color:var(--lilac)"><div class="head"><input class="inp" style="font-weight:600;color:var(--gold)" id="wsn${ei}" data-ws="name" data-ei="${ei}" value="${esc(e.name)}" list="exlib"><span class="pill" style="font-size:.6rem;color:var(--lilac);border-color:var(--lilac);flex:none">Cardio</span></div>
   <div class="chips" style="gap:6px">${Object.entries(CT).map(([k, c]) => `<button class="chip ${t === k ? "on" : ""}" data-act="v10CType" data-ei="${ei}" data-v="${k}" style="padding:4px 10px;font-size:.72rem">${c.n}</button>`).join("")}</div>
   ${e.last ? `<span class="tiny gold">${esc(e.last)}</span>` : ""}
   ${e.how ? `<details><summary class="tiny muted" style="cursor:pointer">Ausführung</summary><p class="tiny" style="margin-top:4px">${esc(e.how)}</p>${e.cnote ? `<p class="tiny gold">${esc(e.cnote)}</p>` : ""}</details>` : ""}
   <div class="setrow tiny muted" style="${g}"><span class="n">Teil</span>${T.f.map(([, l]) => `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l}</span>`).join("")}<span></span></div>
   ${e.sets.map((s, si) => `<div class="setrow" style="${g}"><span class="n num">${si + 1}</span>${T.f.map(([k, l]) => `<input class="inp num" style="padding-left:6px;padding-right:6px" id="wc${ei}_${si}_${k}" data-ws="${k}" data-ei="${ei}" data-si="${si}" inputmode="decimal" value="${esc(s[k] ?? "")}" aria-label="${l}">`).join("")}<button class="ok ${s.done ? "on" : ""}" data-act="setDone" data-ei="${ei}" data-si="${si}" aria-label="Erledigt">${I.check}</button></div>`).join("")}
   <div class="row"><button class="linkbtn" data-act="v10AddSeg" data-ei="${ei}">+ Abschnitt (z. B. Intervall)</button><button class="linkbtn" data-act="delEx" data-ei="${ei}" style="color:var(--muted)">Übung entfernen</button></div></div>`;
}
const _wsSheetV10 = wsSheet;
wsSheet = function () {
  let h = _wsSheetV10(); const w = S.ws || {}; const ex = w.exercises || [];
  const START = `<div class="ex"><div class="head">`, starts = [];
  let i = h.indexOf(START); while (i >= 0) { starts.push(i); i = h.indexOf(START, i + 1); }
  if (starts.length === ex.length && ex.length) {
    const ends = [`<div class="card lilac" style="padding:12px"><div class="label">Finisher`, `<button class="btn quiet" data-act="addEx">`].map(m => h.indexOf(m, starts[starts.length - 1])).filter(x => x > 0);
    const tail = ends.length ? Math.min(...ends) : -1;
    if (tail > 0) {
      const segs = starts.map((s, k) => h.slice(s, k + 1 < starts.length ? starts[k + 1] : tail));
      const out = segs.map((seg, k) => {
        const e = ex[k]; if (e.cardio && e.sets.some(s => "min" in s)) return v10CardioBlock(e, k);
        if (!e.best) return seg; const he = seg.indexOf(`</div>`); return he < 0 ? seg : seg.slice(0, he + 6) + `<span class="tiny" style="color:var(--gold);opacity:.85">★ ${esc(e.best)}</span>` + seg.slice(he + 6);
      });
      h = h.slice(0, starts[0]) + out.join("") + h.slice(tail);
    }
  }
  const firstEx = h.indexOf(START), addAt = h.indexOf(`<button class="btn quiet" data-act="addEx">`);
  const warm = `<button class="btn small quiet" data-act="v10AddCardio" data-pos="start" style="align-self:flex-start">+ Cardio zum Aufwärmen</button>`;
  if (firstEx >= 0) h = h.slice(0, firstEx) + warm + h.slice(firstEx); else if (addAt >= 0) h = h.slice(0, addAt) + warm + h.slice(addAt);
  return h.replace(`<button class="btn quiet" data-act="addEx">+ Übung hinzufügen</button>`, `<div class="grid2"><button class="btn quiet" data-act="addEx">+ Übung</button><button class="btn quiet" data-act="v10AddCardio" data-pos="end">+ Cardio</button></div>`);
};

// Eingaben: Cardio-Zusammenfassung pflegen, Name geändert → Verlauf & Gewicht holen
document.addEventListener("input", e => {
  const d = e.target.dataset || {}; if (!S.ws || !d.ws || d.ei == null) return; const ex = S.ws.exercises[+d.ei]; if (!ex) return;
  if (ex.cardio && d.si != null && ["min", "dist", "speed", "level"].includes(d.ws)) { const s = ex.sets[+d.si]; s.reps = cSum(s, ex.ctype || ctypeOf(ex.name)); }
});
document.addEventListener("change", e => {
  const d = e.target.dataset || {}; if (!S.ws || d.ws !== "name" || d.ei == null) return; const ex = S.ws.exercises[+d.ei]; if (!ex) return;
  if (!ex.cardio && v10IsCardio(ex.name, "")) { v10MakeCardio(ex, ""); drawSheet(); return; }
  if (ex.cardio) { ex.ctype = ctypeOf(ex.name); ex.last = v10CardioLast(ex.name); drawSheet(); return; }
  ex.last = lastText(ex.name); ex.best = v10BestText(ex.name);
  const b = baseFor({ name: ex.name, weight: "" });
  if (b && ex.sets.every(s => !String(s.kg || "").trim())) ex.sets.forEach(s => s.kg = fmtKg(b));
  drawSheet();
});
document.addEventListener("click", e => {
  const el = e.target.closest?.("[data-act]"); if (!el || !S.ws) return; const a = el.dataset.act, ei = +el.dataset.ei;
  if (a === "v10AddCardio") { const ex = newCardio("laufband"); if (el.dataset.pos === "start") S.ws.exercises.unshift(ex); else S.ws.exercises.push(ex); drawSheet(); }
  else if (a === "v10CType") { const ex = S.ws.exercises[ei]; if (!ex) return; const old = ex.ctype; ex.ctype = el.dataset.v; if (!ex.name.trim() || Object.values(CT).some(c => c.n === ex.name) || ctypeOf(ex.name) === old) ex.name = CT[ex.ctype].n; ex.sets.forEach(s => s.reps = cSum(s, ex.ctype)); ex.last = v10CardioLast(ex.name); drawSheet(); }
  else if (a === "v10AddSeg") { const ex = S.ws.exercises[ei]; if (!ex) return; const l = ex.sets[ex.sets.length - 1] || {}; ex.sets.push({ reps: l.reps || "", kg: "", rpe: null, done: false, min: l.min ?? "", dist: l.dist ?? "", speed: l.speed ?? "", level: l.level ?? "" }); drawSheet(); }
});

// Speichern: Cardio mit Werten zählt als erledigt
const v10Saved = new WeakSet();
const _saveWorkoutV10 = saveWorkout;
saveWorkout = function () {
  const w = S.ws;
  try { (w?.exercises || []).forEach(ex => { if (ex.cardio) ex.sets.forEach(s => { if ("min" in s) { s.reps = cSum(s, ex.ctype || ctypeOf(ex.name)); if (!s.done && (num(s.min) || num(s.dist))) s.done = true; } }); }); } catch (e) { }
  _saveWorkoutV10();
  if (w) v10Saved.add(w); v10Clear();
};

// ---------- Angefangenes Training merken ----------
const WS_KEY = "hmWsLive", WS_AGE = 12 * 3600 * 1000;
const wsOpen = () => !!document.querySelector('#layer [data-act="saveWs"]') || !!document.querySelector('[data-act="saveWs"]');
function v10Save(open) {
  try { const w = S.ws; if (!w || !Array.isArray(w.exercises) || v10Saved.has(w)) return;
    localStorage.setItem(WS_KEY, JSON.stringify({ t: Date.now(), uid: S.uid || null, open: open ?? wsOpen(), ws: w })); } catch (e) { }
}
function v10Read() { try { const o = JSON.parse(localStorage.getItem(WS_KEY) || "null"); if (!o || !o.ws || Date.now() - o.t > WS_AGE || (o.uid && S.uid && o.uid !== S.uid)) return null; return o; } catch (e) { return null; } }
function v10Clear() { try { localStorage.removeItem(WS_KEY); } catch (e) { } }
let v10T = null;
document.addEventListener("input", () => { if (!S.ws || !wsOpen()) return; clearTimeout(v10T); v10T = setTimeout(() => v10Save(true), 400); });
document.addEventListener("change", () => { if (S.ws && wsOpen()) setTimeout(() => v10Save(true), 0); });
document.addEventListener("click", () => { if (S.ws && wsOpen()) setTimeout(() => { if (wsOpen()) v10Save(true); }, 60); });
document.addEventListener("visibilitychange", () => { if (document.hidden && S.ws && wsOpen()) v10Save(true); });
window.addEventListener("pagehide", () => { if (S.ws && wsOpen()) v10Save(true); });
const _closeLayerV10 = closeLayer;
closeLayer = function () { const was = S.ws && wsOpen(); _closeLayerV10(); if (was) { v10Save(false); try { render(); } catch (e) { } } };

let v10Restored = false;
const _doRenderV10 = doRender;
doRender = function () {
  const r = _doRenderV10();
  try {
    if (S.sess && S.uid) {
      if (!v10Restored) { v10Restored = true; const o = v10Read(); if (o && !S.ws) { S.ws = o.ws; S.rest = null; if (o.open) setTimeout(() => { if (S.ws && !document.querySelector("#layer .sheet")) sheet(wsSheet); }, 120); } }
      v10ExList();
    }
  } catch (e) { }
  return r;
};
// Hinweis im Trainingsbereich: Training fortsetzen oder verwerfen
const _trainV10 = VIEWS.training;
VIEWS.training = () => {
  const h = _trainV10(); const o = v10Read(); if (!o || o.open || wsOpen()) return h;
  const w = o.ws, done = (w.exercises || []).reduce((a, x) => a + (x.sets || []).filter(s => s.done).length, 0);
  const card = `<section class="card" style="border-color:var(--gold)"><div class="eyebrow">Angefangenes Training</div><h3>${esc(w.title || "Training")}</h3><p class="small muted">${done} ${done === 1 ? "Satz" : "Sätze"} abgehakt · zuletzt ${new Date(o.t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr. Deine Eingaben sind noch da.</p><div class="row"><button class="btn small" data-act="v10Resume">Fortsetzen</button><button class="btn small quiet" data-act="v10Drop">Verwerfen</button></div></section>`;
  const at = h.indexOf(`<div class="pageh">`), end = at >= 0 ? h.indexOf(`</div>`, h.indexOf(`</h1>`, at)) : -1;
  return end > 0 ? h.slice(0, end + 6) + card + h.slice(end + 6) : card + h;
};
document.addEventListener("click", e => {
  const el = e.target.closest?.("[data-act]"); if (!el) return; const a = el.dataset.act;
  if (a === "v10Resume") { const o = v10Read(); if (o) { S.ws = o.ws; S.rest = null; sheet(wsSheet); v10Save(true); } }
  else if (a === "v10Drop") { v10Clear(); if (S.ws && !wsOpen()) S.ws = null; toast("Angefangenes Training verworfen"); render(); }
});
