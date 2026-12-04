/* Her Movement Club – Erweiterungen v9 (Dez 2026)
   Schutz gegen versehentliches Überschreiben von Kundinnen-Daten im Coach-Bereich.
   1) Solange die Kundinnen-Daten noch laden, wird kein Bearbeitungs-Entwurf angelegt
      (vorher konnte ein leerer Entwurf entstehen und beim Speichern alles überschreiben).
   2) Beim Speichern werden nur die Bereiche übernommen, die wirklich geändert wurden.
      Alles andere (z. B. ein inzwischen eingestellter Plan) bleibt wie in der Datenbank.
   3) Unveränderte Entwürfe werden verworfen, sobald neuere Daten ankommen. */

S.c.draftBase = S.c.draftBase || {};
S.c.draftRev = S.c.draftRev || {};
const v9Full = key => normMaster(Object.assign(blankMaster(key), clone(S.c.masters[key] || {})));

const _draftV9 = draft;
draft = function (key) {
  if (!S.c.msLoaded) return v9Full(key); // Daten noch nicht da: nur anzeigen, nichts merken
  const had = !!S.c.draft[key]; const d = _draftV9(key);
  if (!had) { S.c.draftBase[key] = JSON.stringify(v9Full(key)); S.c.draftRev[key] = S.c.masters[key]?.rev ?? null; }
  return d;
};

function v9Merge(key) {
  const d = S.c.draft[key], base = S.c.draftBase[key];
  if (!d || !base || !S.c.masters[key]) return;
  const b = JSON.parse(base), merged = v9Full(key);
  new Set([...Object.keys(d), ...Object.keys(b)]).forEach(k => {
    if (k === "rev" || k === "key") return;
    if (JSON.stringify(d[k]) !== JSON.stringify(b[k])) merged[k] = clone(d[k]);
  });
  S.c.draft[key] = merged;
}
function v9Rebase(key) { const m = S.c.draft[key]; if (m && S.c.masters[key]?.rev === m.rev) { S.c.draftBase[key] = JSON.stringify(m); S.c.draftRev[key] = m.rev; } }
const _saveMasterV9 = saveMaster;
saveMaster = async function (key) {
  if (!S.c.msLoaded) { toast("Einen Moment bitte, die Daten laden noch."); return; }
  v9Merge(key); await _saveMasterV9(key); v9Rebase(key);
};
// Eigener Plan (automatisches Speichern) genauso schützen
const _quietSaveSelfV9 = quietSaveSelf;
quietSaveSelf = async function () {
  if (!S.c.msLoaded || !S.c.draft.__lisa) return;
  v9Merge("__lisa"); await _quietSaveSelfV9(); v9Rebase("__lisa");
};

const _doRenderV9 = doRender;
doRender = function () {
  try {
    if (S.c && !S.c.dirty) Object.keys(S.c.draft || {}).forEach(k => {
      if ((S.c.masters[k]?.rev ?? null) !== (S.c.draftRev[k] ?? null)) { delete S.c.draft[k]; delete S.c.draftBase[k]; delete S.c.draftRev[k]; }
    });
  } catch (e) { }
  return _doRenderV9();
};
