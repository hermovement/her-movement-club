/* Her Movement Club – Erweiterungen v12 (Dez 2026): Trainingspläne nach Monaten
   1) Vorbereiteter Trainingsplan (planNext): wird ab Datum „from“ automatisch der aktuelle Plan,
      der bisherige wandert mit seinem Monatsnamen zu den früheren Plänen.
   2) Statt „Frühere Pläne“ ganz unten: Monats-Reiter oben im Training (z. B. Januar · Dezember · November).
      Ein Tipp zeigt den alten Plan komplett, und man kann direkt daraus trainieren. */

// ---------- 1) Plan zum Stichtag tauschen ----------
function v12Swap(m) {
  const nx = m && m.planNext; if (!nx || !nx.from || today() < nx.from) return false;
  const cur = m.plan || {}; m.planArchive = Array.isArray(m.planArchive) ? m.planArchive : [];
  const title = nx.archiveTitle || cur.title || "Früherer Plan";
  if ((cur.exercises || []).length && !m.planArchive.some(a => a.title === title)) m.planArchive.push(Object.assign(JSON.parse(JSON.stringify(cur)), { title, archivedAt: nx.from }));
  const { from, archiveTitle, ...rest } = nx; m.plan = rest; delete m.planNext; return true;
}
const _doRenderV12 = doRender;
doRender = function () {
  try { v12Swap(S.inbox); } catch (e) { }
  try { if (S.c?.masters) Object.values(S.c.masters).forEach(v12Swap); } catch (e) { }
  return _doRenderV12();
};
// Coach: Hinweis im Trainingsplan-Editor
const _coachTrainPlanV12 = coachTrainPlan;
coachTrainPlan = function (key) {
  const h = _coachTrainPlanV12(key); const nx = S.c.masters?.[key]?.planNext; if (!nx) return h;
  return `<section class="card" style="border-color:var(--gold)"><div class="eyebrow">Liegt bereit</div><h3>${esc(nx.title || "Neuer Trainingsplan")}</h3><p class="small">${(nx.exercises || []).length} Übungen. Die Kundin sieht ${nx.showFrom && today() < nx.showFrom ? "ab " + fmt(nx.showFrom) : "schon jetzt"} den Reiter „${esc(v12Label(nx))}“ mit dem Startdatum, die Übungen erscheinen am ${fmt(nx.from)}. Der jetzige Plan bleibt dann als Reiter „${esc(nx.archiveTitle || "Früherer Plan")}“ im Training erreichbar.</p></section>` + h;
};

// ---------- 2) Monats-Reiter ----------
const V12_MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
function v12Label(p) {
  const t = String(p?.title || ""); const m = V12_MON.find(x => t.toLowerCase().includes(x.toLowerCase()));
  if (m) return m; const d = p?.archivedAt || p?.updated; if (d) { const i = +String(d).slice(5, 7) - 1; if (i >= 0 && i < 12) return V12_MON[i]; }
  return t || "Plan";
}
const v12Arch = () => (inbox().planArchive || []).map((p, i) => ({ p, i })).filter(x => (x.p.exercises || []).length);
const v12Next = () => { const nx = inbox().planNext; return nx && nx.from && today() < nx.from && (!nx.showFrom || today() >= nx.showFrom) && (nx.exercises || []).length ? nx : null; };
const v12Sel = () => { const i = S.planSel; if (i == null || i === "next") return null; const p = (inbox().planArchive || [])[i]; return p && (p.exercises || []).length ? p : null; };
function v12Tabs() {
  const ar = v12Arch(), nx = v12Next(); if (!ar.length && !nx) return "";
  const cur = inbox().plan || {}, sel = S.planSel;
  const chip = (lbl, i, on, sub) => `<button class="chip ${on ? "on" : ""}" data-act="v12Plan" data-i="${i}" style="flex:none">${esc(lbl)}${sub ? ` <span class="tiny" style="opacity:.7">${sub}</span>` : ""}</button>`;
  return `<div class="chips" style="flex-wrap:nowrap;overflow-x:auto;gap:8px;padding-bottom:2px">${nx ? chip(v12Label(nx), "next", sel === "next", "ab " + fmt(nx.from, { day: "2-digit", month: "2-digit" })) : ""}${chip(v12Label(cur), "", sel == null, "aktuell")}${ar.slice().reverse().map(x => chip(v12Label(x.p), x.i, sel === x.i, "")).join("")}</div>`;
}
const _trainV12 = VIEWS.training;
VIEWS.training = () => {
  const ib = inbox(), arch = v12Sel(), nx = v12Next(); if (S.planSel === "next" && !nx) S.planSel = null; if (S.planSel != null && S.planSel !== "next" && !arch) S.planSel = null;
  if (S.planSel === "next") {
    const h0 = _trainV12(); const at = h0.indexOf(`<div class="pageh">`), pe = at >= 0 ? h0.indexOf(`</div>`, h0.indexOf(`</p>`, at)) : -1; const head = pe > 0 ? h0.slice(0, pe + 6) : "";
    const blocks = planBlocks(nx);
    return head + v12Tabs() + `<section class="card" style="border-color:var(--gold)"><div class="eyebrow">Bald geht's los</div><h3>Dein ${esc(v12Label(nx))}-Plan</h3><p class="small">Dein neuer Plan startet am <b>${fmt(nx.from, { day: "2-digit", month: "2-digit", year: "numeric" })}</b>. Ab dann findest du ihn hier mit allen Übungen. Bis dahin trainierst du ganz normal mit deinem aktuellen Plan.</p>${blocks.length ? `<div class="list">${blocks.map(b => `<div class="li"><div class="grow"><div class="t">${esc(b.name)}</div><div class="s">${b.list.length} Übungen</div></div></div>`).join("")}</div>` : ""}<button class="btn small quiet" data-act="v12Plan" data-i="" style="align-self:flex-start">Zum aktuellen Plan</button></section>`;
  }
  let h; const real = ib.plan;
  if (arch) { ib.plan = arch; try { h = _trainV12(); } finally { ib.plan = real; } } else h = _trainV12();
  // alte Liste „Frühere Pläne“ entfernen (ersetzt durch die Reiter)
  const fp = h.indexOf(`<section class="card"><h3>Frühere Pläne</h3>`);
  if (fp >= 0) { const end = h.indexOf(`<section class="card"><h3>Verlauf</h3>`, fp); if (end > fp) h = h.slice(0, fp) + h.slice(end); }
  h = h.replace(`<div class="label">So geht's</div><p class="small">`, `<div class="label">So geht's</div><p class="small" style="white-space:pre-line">`)
       .replace(`<div class="label">Progression</div><p class="small">`, `<div class="label">Progression</div><p class="small" style="white-space:pre-line">`);
  const tabs = v12Tabs(); const info = arch ? `<div class="banner">${I.info}<div class="grow small">Du schaust deinen früheren Plan <b>${esc(arch.title || v12Label(arch))}</b> an. Du kannst jede Einheit daraus starten, deine Werte zählen ganz normal mit.</div><button class="btn small quiet" data-act="v12Plan" data-i="">Zum aktuellen Plan</button></div>` : "";
  if (!tabs) return h;
  const at = h.indexOf(`<div class="pageh">`), pe = at >= 0 ? h.indexOf(`</div>`, h.indexOf(`</p>`, at)) : -1;
  return pe > 0 ? h.slice(0, pe + 6) + tabs + info + h.slice(pe + 6) : tabs + info + h;
};
// Aus einem früheren Plan trainieren: Start-Knöpfe nutzen den angezeigten Plan
document.addEventListener("click", e => {
  const el = e.target.closest?.("[data-act]"); if (!el) return; const a = el.dataset.act;
  if (a === "v12Plan") { e.stopImmediatePropagation(); const v = el.dataset.i; S.planSel = v === "" ? null : v === "next" ? "next" : +v; render(); window.scrollTo(0, 0); return; }
  if ((a === "startWs" || a === "weekStart") && S.planSel != null) {
    const arch = v12Sel(); if (!arch || !S.inbox) return; const real = S.inbox.plan; S.inbox.plan = arch;
    setTimeout(() => { if (S.inbox && S.inbox.plan === arch) S.inbox.plan = real; }, 0);
  }
}, true);
