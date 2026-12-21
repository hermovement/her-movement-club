/* Her Movement Club – Erweiterungen v13 (Dez 2026): Ernährungspläne nach Monaten
   Wie beim Training: Monats-Reiter über dem Ernährungsplan statt des Ordners „Frühere Ernährungspläne“.
   Ein vorbereiteter Plan (nutritionNext) erscheint ab „showFrom“ als Reiter mit Startdatum,
   die Gerichte gibt es ab „from“ (dann tauscht hm-v8 den Plan automatisch). */

const v13Has = n => (n?.meals || []).some(m => (m.options || []).some(o => o.name));
const v13Next = () => { const nx = inbox().nutritionNext; return nx && nx.from && today() < nx.from && (!nx.showFrom || today() >= nx.showFrom) && v13Has(nx) ? nx : null; };
const v13Label = (n, cur) => { const l = v12Label(n); return l === "Plan" || l === "Früherer Plan" ? (cur ? V12_MON[+today().slice(5, 7) - 1] : l) : l; };
function v13Tabs() {
  const ib = inbox(), nx = v13Next(), ar = (ib.nutriArchive || []).map((a, i) => ({ a, i })).filter(x => v13Has(x.a));
  if (!nx && !ar.length) return "";
  const sel = S.nutSel;
  const chip = (lbl, i, on, sub) => `<button class="chip ${on ? "on" : ""}" data-act="v13Nut" data-i="${i}" style="flex:none">${esc(lbl)}${sub ? ` <span class="tiny" style="opacity:.7">${sub}</span>` : ""}</button>`;
  return `<div class="chips" style="flex-wrap:nowrap;overflow-x:auto;gap:8px;padding-bottom:2px">${nx ? chip(v13Label(nx), "next", sel === "next", "ab " + fmt(nx.from, { day: "2-digit", month: "2-digit" })) : ""}${chip(v13Label(ib.nutrition || {}, true), "", sel == null, "aktuell")}${ar.slice().reverse().map(x => chip(v13Label(x.a), x.i, sel === x.i, "")).join("")}</div>`;
}
function v13Arch(a, ai) {
  return `<div class="banner">${I.info}<div class="grow small">Du schaust deinen früheren Plan <b>${esc(a.title || v13Label(a))}</b> an. Antippen, ansehen und als gegessen eintragen.</div><button class="btn small quiet" data-act="v13Nut" data-i="">Zum aktuellen Plan</button></div>
  ${a.meals.map((ml, mi) => { const os = (ml.options || []).map((o, oi) => ({ o, oi })).filter(x => x.o.name); return os.length ? `<section class="card"><div class="row between"><h3>${esc(ml.slot || "Mahlzeit")}</h3><span class="small muted num">${num(ml.kcal) ? "~" + ml.kcal + " kcal" : ""}</span></div><div class="list">${os.map(({ o, oi }) => { const mm = optionMacros(o); return `<button class="li" data-act="naOpen" data-ai="${ai}" data-mi="${mi}" data-oi="${oi}" style="width:100%;text-align:left;cursor:pointer;background:none;border:0;color:inherit"><span class="thumb" style="display:grid;place-items:center;font-family:var(--f-display);font-size:1.3rem;color:var(--lilac)">${esc(o.label || "•")}</span><div class="grow"><div class="t">${esc(o.name)}</div><div class="s num">${mm.kcal ? mm.kcal + " kcal · E " + Math.round(mm.p) + " g" : ""}</div></div><span class="lil">›</span></button>`; }).join("")}</div></section>` : ""; }).join("")}`;
}
function v13Teaser(nx) {
  const sl = (nx.meals || []).map(m => ({ s: m.slot, n: (m.options || []).filter(o => o.name).length })).filter(x => x.n);
  return `<section class="card" style="border-color:var(--gold)"><div class="eyebrow">Bald geht's los</div><h3>Dein ${esc(v13Label(nx))}-Ernährungsplan</h3><p class="small">Dein neuer Plan startet am <b>${fmt(nx.from, { day: "2-digit", month: "2-digit", year: "numeric" })}</b>. Ab dann findest du hier alle Gerichte. Bis dahin gilt dein aktueller Plan.</p>${sl.length ? `<div class="list">${sl.map(x => `<div class="li"><div class="grow"><div class="t">${esc(x.s)}</div><div class="s">${x.n} Gerichte</div></div></div>`).join("")}</div>` : ""}<button class="btn small quiet" data-act="v13Nut" data-i="" style="align-self:flex-start">Zum aktuellen Plan</button></section>`;
}
const _planMealsV13 = planMealsSection;
planMealsSection = function () {
  let h = _planMealsV13() || "";
  const o = h.indexOf(`<section class="card"><div class="eyebrow">Ordner</div>`); if (o >= 0) h = h.slice(0, o);
  const tabs = v13Tabs(); if (!tabs) return h;
  const ib = inbox(), nx = v13Next();
  if (S.nutSel === "next" && !nx) S.nutSel = null;
  if (S.nutSel != null && S.nutSel !== "next" && !v13Has((ib.nutriArchive || [])[S.nutSel])) S.nutSel = null;
  const head = `<div class="sec-h"><div><div class="eyebrow">Dein Ernährungsplan</div><h2>Pläne nach Monat</h2></div></div>`;
  if (S.nutSel === "next") return `<section class="stack">${head}${tabs}${v13Teaser(nx)}</section>`;
  if (S.nutSel != null) return `<section class="stack">${head}${tabs}${v13Arch(ib.nutriArchive[S.nutSel], S.nutSel)}</section>`;
  return `<section class="stack">${tabs}</section>` + h;
};
document.addEventListener("click", e => {
  const el = e.target.closest?.('[data-act="v13Nut"]'); if (!el) return; e.stopImmediatePropagation();
  const v = el.dataset.i; S.nutSel = v === "" ? null : v === "next" ? "next" : +v; render();
}, true);
