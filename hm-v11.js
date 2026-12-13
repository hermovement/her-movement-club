/* Her Movement Club – Erweiterungen v11 (Dez 2026)
   Coach kann eine geschaffte Challenge aberkennen, wenn sie nicht ordentlich erledigt wurde.
   Haken und Punkte gehen weg, die Kundin sieht deinen Hinweis und darf die Challenge nochmal machen. */

// ---------- Coach: Liste „Geschafft“ mit Aberkennen ----------
const v11Day = d => d ? fmt(String(d).slice(0, 10), { day: "2-digit", month: "2-digit" }) : "";
const _coachChallengesV11 = coachChallenges;
coachChallenges = function () {
  let h = _coachChallengesV11(); let i = -1; const M = Object.entries(S.c.members || {});
  return h.replace(/<p class="tiny muted">Geschafft: [^<]*<\/p>/g, m => {
    i++; const c = (S.c.ch || [])[i]; if (!c || !c.id) return m;
    const done = M.filter(([, p]) => p.challenges?.[c.id]);
    const reset = M.filter(([, p]) => p.chReset?.[c.id] && !p.challenges?.[c.id]);
    const rows = done.map(([uid, p]) => p.key === "__lisa"
      ? `<div class="row between" style="align-items:center"><span class="small">${esc(p.name || "Du")} <span class="tiny muted">${v11Day(p.challenges[c.id])}</span></span><span class="tiny muted">du selbst</span></div>`
      : `<div class="row between" style="align-items:center"><span class="small">${esc(p.name || "Kundin")} <span class="tiny muted">${v11Day(p.challenges[c.id])}</span></span><button class="btn small quiet" data-act="v11Reset" data-uid="${esc(uid)}" data-id="${esc(c.id)}">Aberkennen</button></div>`).join("");
    const rs = reset.map(([, p]) => `<div class="tiny" style="color:var(--warn)">↺ ${esc(p.name || "Kundin")}: zurückgesetzt am ${v11Day(p.chReset[c.id].day)}${p.chReset[c.id].note ? " · „" + esc(p.chReset[c.id].note) + "“" : ""} · darf nochmal</div>`).join("");
    return `<div class="tiny muted">Geschafft:${done.length ? "" : " noch niemand"}</div>${rows}${rs}`;
  });
};
function v11Sheet() {
  const x = S.v11 || {}, p = S.c.members[x.uid] || {}, c = (S.challenges?.list || []).find(c => c.id === x.id) || (S.c.ch || []).find(c => c.id === x.id) || {};
  return `<div class="row between"><div><div class="eyebrow">Challenge aberkennen</div><h2>${esc(c.title || "Challenge")}</h2></div><button class="iconbtn" data-act="closeLayer" aria-label="Schließen">✕</button></div>
  <p class="small">${esc(p.name || "Die Kundin")} verliert die ${num(c.points)} Punkte aus dieser Challenge und kann sie danach nochmal ordentlich machen.</p>
  <div class="field"><label for="v11note">Was hat gefehlt? (sieht ${esc(p.name || "sie")} bei der Challenge)</label><textarea class="inp" id="v11note" rows="3" placeholder="z. B. Video fehlt, bitte nochmal mit Video schicken">${esc(x.note || "")}</textarea></div>
  <button class="btn block danger" data-act="v11Do">Aberkennen</button><button class="btn block quiet" data-act="closeLayer">Abbrechen</button>`;
}
async function v11Do() {
  const x = S.v11; if (!x) return; const cur = S.c.members[x.uid]; if (!cur?.challenges?.[x.id]) { toast("Die Challenge ist bei ihr schon offen"); closeLayer(); return; }
  const c = (S.challenges?.list || []).find(c => c.id === x.id) || {}; const note = (document.getElementById("v11note")?.value || "").trim();
  const p = clone(cur), was = p.challenges[x.id]; delete p.challenges[x.id]; if (p.chTimer) delete p.chTimer[x.id];
  (p.chReset ||= {})[x.id] = { at: new Date().toISOString(), day: today(), note, was };
  if (!(await writeNow("members/" + x.uid, p))) { toast("Nicht gespeichert, bitte nochmal versuchen"); return; }
  S.c.members[x.uid] = p;
  // Punkte in der Rangliste sofort korrigieren (ihre App rechnet beim nächsten Öffnen ohnehin neu)
  try {
    const sc = S.scores?.[x.uid] ? clone(S.scores[x.uid]) : null, pts = num(c.points), m = String(was).slice(0, 7);
    if (sc && pts) {
      const fix = o => { if (!o) return; o.points = Math.max(0, num(o.points) - pts); if (o.breakdown) { o.breakdown.challenges = Math.max(0, num(o.breakdown.challenges) - pts); o.breakdown.total = Math.max(0, num(o.breakdown.total) - pts); } };
      if (sc.months?.[m]) fix(sc.months[m]); if (sc.month === m) fix(sc); sc.updated = Date.now();
      S.scores[x.uid] = sc; await writeNow("scores/" + x.uid, sc);
    }
  } catch (e) { }
  S.v11 = null; closeLayer(); toast(`Aberkannt. ${p.name || "Sie"} kann die Challenge nochmal machen.`); render();
}
document.addEventListener("click", e => {
  const el = e.target.closest?.("[data-act]"); if (!el) return; const a = el.dataset.act;
  if (a === "v11Reset") { if (S.sess?.role !== "coach") return; S.v11 = { uid: el.dataset.uid, id: el.dataset.id }; sheet(v11Sheet); }
  else if (a === "v11Do") v11Do();
});

// ---------- Kundin: Hinweis sehen, nochmal machen ----------
const _challengesV11 = VIEWS.challenges;
VIEWS.challenges = () => {
  let h = _challengesV11(); const R = S.profile?.chReset || {}, done = S.profile?.challenges || {};
  (S.challenges?.list || []).forEach(c => {
    const r = R[c.id]; if (!r || done[c.id]) return; const t = `<div class="t">${esc(c.title)}</div>`;
    h = h.replace(t, t + `<div class="tiny" style="color:var(--warn);margin-top:2px">↺ Von Lisa-Marie zurückgesetzt${r.note ? ": „" + esc(r.note) + "“" : ""}. Du kannst die Challenge nochmal machen.</div>`);
  });
  return h;
};
// Nochmal geschafft → Hinweis verschwindet
const _saveProfileV11 = saveProfile;
saveProfile = function () {
  try { const P = S.profile, R = P?.chReset; if (R) Object.keys(R).forEach(id => { if (P.challenges?.[id]) delete R[id]; }); } catch (e) { }
  return _saveProfileV11();
};
// Automatische Challenges zählen nach dem Zurücksetzen neu ab dem Folgetag
const _v3ProgV11 = v3Prog;
v3Prog = function (c) {
  const r = S.profile?.chReset?.[c?.id];
  if (r && !S.profile.challenges?.[c.id]) { const from = addD(r.day, 1); if (!c.start || c.start < from) return _v3ProgV11(Object.assign({}, c, { start: from })); }
  return _v3ProgV11(c);
};
