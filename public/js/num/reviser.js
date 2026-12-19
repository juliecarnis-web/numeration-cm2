// Réviser : QCM de vocabulaire, de méthode et sur les nombres, un ou plusieurs chapitres ; « À retenir » après chaque réponse (avec la représentation),
// bilan avec les questions à revoir. Même écran que dans Résolution de problèmes CM2. Les nombres changent à chaque QCM.
import { NOTIONS, byId } from '../content/notions.js';
import { QCM, buildQ, KIND_LABEL } from '../content/qcm.js';
import { ouvrirLoupe, boutonLoupe } from './loupe.js';
import { esc, md, typo } from './texte.js';
import { rep } from '../rep/index.js';
import * as store from '../store.js';

const DISPO = NOTIONS.filter((n) => QCM[n.n]);
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const SORTES = { tout: ['vocab', 'methode', 'nombres'], vocab: ['vocab', 'methode'], nombres: ['nombres'] };
export const SORTE_LABEL = { tout: 'Toutes les questions', vocab: 'Vocabulaire et méthode', nombres: 'Nombres et représentations' };

/** Tirage : autant de questions de chaque chapitre, dans l'ordre vocabulaire → méthode → nombres. */
export function tirage(ids, count, sorte = 'tout', graine = 1 + Math.floor(Math.random() * 1e6)) {
  const pools = shuffle(ids.map((id) => QCM[id].filter((it) => SORTES[sorte].includes(it.kind)).map((it, k, a) => ({ id, it, r: k / a.length }))));
  const M = pools.map(shuffle), picked = [];
  for (let k = 0; picked.length < count && M.some((p) => p.length > k); k++) for (const p of M) if (p[k] && picked.length < count) picked.push(p[k]);
  return picked.sort((a, b) => a.r - b.r).map((x, k) => { const Q = buildQ(x.it, graine + k); return { ...x, Q, order: shuffle(Q.choix.map((_, j) => j)) }; });
}

// ───── Morceaux communs à Réviser et au TNI ─────
export const estRep = (c) => typeof c === 'object';
const larg = (S) => (S.cols?.length || S.rods || 10) * 38 + 28; // boulier : même taille de boules quel que soit le nombre de tiges
const dessin = (S) => (S.figs ? `<div class="figs">${S.figs.map(rep).join('')}</div>` : S.t === 'boulier' ? `<div class="qboul" style="--lb:${larg(S)}px">${rep(S)}</div>` : rep(S));
const enGrand = (S) => (S.t === 'boulier' ? { ...S, rangs: true } : S);
/** Représentation avec sa loupe. */
export const figure = (S, i) => `<div class="qfig">${dessin(S)}${boutonLoupe(i)}</div>`;
export const proposition = (c) => (estRep(c) ? `<span class="qrep">${dessin(c)}</span>` : `<span>${md(c)}</span>`);
export function brancherLoupes(root, Q, order) {
  const fixes = { fig: Q.fig && [{ titre: 'La représentation', html: dessin(Q.fig) }], sol: Q.sol && [{ titre: 'À retenir', html: dessin(Q.sol) }] };
  const props = () => order.map((k, j) => ({ titre: `Proposition ${'ABCD'[j]}`, html: dessin(enGrand(Q.choix[k])) }));
  root.querySelectorAll('[data-loupe]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const v = b.dataset.loupe; if (fixes[v]) ouvrirLoupe(fixes[v]); else ouvrirLoupe(props(), Number(v)); }; });
}
export const texteBonne = (Q, order) => (estRep(Q.choix[0]) ? `proposition ${'ABCD'[order.indexOf(0)]}` : md(Q.choix[0]));
export const selecteur = (sel, count, sorte, counts) => `<div class="picker" id="pk">${NOTIONS.map((n) => (QCM[n.n] ? `<button type="button" class="ncard" data-id="${n.id}" aria-pressed="${sel.has(n.id)}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate">${QCM[n.n].length} questions</span></button>` : `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate">Bientôt</span></span>`)).join('')}</div>
  <div class="picker-tools"><button type="button" class="btn small ghost" id="all">Tout choisir</button><button type="button" class="btn small ghost" id="none">Tout enlever</button></div></div>
  <div class="panel"><div class="field"><span class="lab">Questions</span><div class="chips">${Object.keys(SORTES).map((k) => `<button type="button" class="chip" data-s="${k}" aria-pressed="${k === sorte}">${SORTE_LABEL[k]}</button>`).join('')}</div></div>
  <div class="field"><span class="lab">Nombre de questions</span><div class="chips">${counts.map((v) => `<button type="button" class="chip" data-c="${v}" aria-pressed="${v === count}">${v}</button>`).join('')}</div><p class="vnote" id="av" aria-live="polite"></p></div>`;
/** Branche le sélecteur ; st : { ids, count, sorte } modifié sur place. */
export function brancherSelecteur(st, garde) {
  const $$ = (s) => document.querySelectorAll(s), sel = new Set(st.ids);
  const upd = () => {
    st.ids = DISPO.map((n) => n.id).filter((id) => sel.has(id)); garde();
    $$('#pk [data-id]').forEach((b) => b.setAttribute('aria-pressed', String(sel.has(b.dataset.id)))); $$('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.c) === st.count))); $$('[data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === st.sorte)));
    const n = st.ids.reduce((t, id) => t + QCM[id].filter((it) => SORTES[st.sorte].includes(it.kind)).length, 0);
    document.getElementById('av').textContent = sel.size ? `${n} questions disponibles.` : 'Choisis au moins un chapitre.'; document.getElementById('go').disabled = !sel.size;
  };
  $$('#pk [data-id]').forEach((b) => b.addEventListener('click', () => { sel.has(b.dataset.id) ? sel.delete(b.dataset.id) : sel.add(b.dataset.id); upd(); }));
  $$('[data-c]').forEach((b) => b.addEventListener('click', () => { st.count = Number(b.dataset.c); upd(); })); $$('[data-s]').forEach((b) => b.addEventListener('click', () => { st.sorte = b.dataset.s; upd(); }));
  document.getElementById('all').addEventListener('click', () => { DISPO.forEach((n) => sel.add(n.id)); upd(); }); document.getElementById('none').addEventListener('click', () => { sel.clear(); upd(); });
  upd();
}
export const lirePref = (cle, def) => { const s = store.getPref(cle, null) || {}, ids = (Array.isArray(s.ids) ? s.ids : def.ids).filter((id) => QCM[id]); return { ids, count: s.count || def.count, sorte: SORTES[s.sorte] ? s.sorte : def.sorte }; };

// ───── Réviser ─────
export function reviseSetup(ctx, { preset = null } = {}) {
  ctx.mount(null);
  const st = lirePref('reviser', { ids: ['0'], count: 10, sorte: 'tout' }); if (preset && QCM[preset]) st.ids = [String(preset)];
  ctx.setView(`<h1>Réviser</h1>
    <p class="lead">Des QCM pour vérifier que tu connais le vocabulaire, la méthode et les nombres. Après chaque réponse : « À retenir », avec la représentation.</p>
    <div class="panel"><h2>Mes chapitres</h2>${selecteur(new Set(st.ids), st.count, st.sorte, [6, 10, 15, 20])}</div>
    <div class="actions"><span class="spacer"></span><button class="btn big" id="go">C’est parti →</button></div>`, { title: 'Réviser' });
  brancherSelecteur(st, () => store.setPref('reviser', st));
  document.getElementById('go').addEventListener('click', () => runQcm(ctx, st.ids, st.count, st.sorte));
}

export function runQcm(ctx, ids, count, sorte = 'tout', { onExit = null } = {}) {
  const items = tirage(ids, count, sorte), R = { i: 0, ok: 0, wrong: [] };
  ctx.mount(null); globalThis.__qcm = { items };
  function show() {
    if (R.i >= items.length) { end(); return; }
    const x = items[R.i], { Q, order } = x, images = Q.choix.some(estRep);
    ctx.setView(`<div class="prog"><span class="tag">${R.i + 1} / ${items.length}</span><div class="bar" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${R.i}"><i style="width:${(R.i / items.length) * 100}%"></i></div><span class="tag">${KIND_LABEL[Q.kind]}</span></div>
      <div class="ex qcmx"><p class="ex-q qcm-q">${md(Q.q)}</p>${Q.fig ? figure(Q.fig, 'fig') : ''}
      <div class="choices qcm${images ? ' avec-rep' : ''}">${order.map((k, j) => `<div class="chwrap"><button type="button" class="choice" data-k="${k}"${images ? ` aria-label="Proposition ${'ABCD'[j]}"` : ''}><b>${'ABCD'[j]}</b> ${proposition(Q.choix[k])}</button>${images ? boutonLoupe(j, `la proposition ${'ABCD'[j]}`) : ''}</div>`).join('')}</div>
      <div id="fb" aria-live="polite"></div><div class="actions" id="nx"><span class="spacer"></span></div></div>`, { title: 'Réviser' });
    const root = document.querySelector('.qcmx');
    const answer = (k) => {
      const good = k === 0; x.fait = true; if (good) R.ok++; else R.wrong.push(x);
      store.recordConcept(x.id, good);
      root.querySelectorAll('.choice').forEach((b) => { b.disabled = true; const kk = Number(b.dataset.k); if (kk === 0) b.classList.add('good'); else if (kk === k) b.classList.add('bad'); });
      document.getElementById('fb').innerHTML = `<div class="fbk ${good ? 'ok' : 'ko'}"><b>${good ? 'Bonne réponse !' : `Réponse : ${texteBonne(Q, order)}`}</b> <span class="qwhy"><b>À retenir :</b> ${md(Q.why)}</span>${Q.sol ? figure(Q.sol, 'sol') : ''}</div>`;
      document.getElementById('nx').insertAdjacentHTML('beforeend', `<button class="btn big" id="nxt">${R.i === items.length - 1 ? 'Voir mon bilan' : 'Question suivante'} →</button>`);
      const n = document.getElementById('nxt'); n.addEventListener('click', () => { R.i++; show(); }); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
      brancherLoupes(root, Q, order);
    };
    root.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    brancherLoupes(root, Q, order);
  }
  function end() {
    const n = items.filter((x) => x.fait).length;
    ctx.setView(`<h1>Bilan de mes révisions</h1>${n ? `<p class="score">${R.ok} / ${n}</p>` : '<p class="lead">Aucune question terminée.</p>'}
      ${R.wrong.length ? `<h2>À revoir</h2><div class="errlist">${R.wrong.map(({ Q }) => `<details><summary>${md(Q.q)}${estRep(Q.choix[0]) ? '' : ` → ${md(Q.choix[0])}`}</summary>${Q.fig ? `<div class="qfig">${dessin(Q.fig)}</div>` : ''}${estRep(Q.choix[0]) ? `<div class="qfig">${dessin(enGrand(Q.choix[0]))}</div>` : ''}<p>${md(Q.why)}</p>${Q.sol && !estRep(Q.choix[0]) ? `<div class="qfig">${dessin(Q.sol)}</div>` : ''}</details>`).join('')}</div>` : n ? '<p class="lead">Sans faute, bravo !</p>' : ''}
      <div class="actions"><button class="btn ghost" id="again">Un nouveau QCM</button><span class="spacer"></span><button class="btn big" id="fin">Terminer</button></div>`, { title: 'Bilan' });
    document.getElementById('again').addEventListener('click', () => runQcm(ctx, ids, count, sorte, { onExit }));
    document.getElementById('fin').addEventListener('click', () => (onExit ? onExit() : (location.hash = '#accueil')));
  }
  show();
}
