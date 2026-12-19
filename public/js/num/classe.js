// En classe (TNI) — exercices par chapitre. Sur le modèle de « Résolution de problèmes CM2 » : 1, 2 ou 3 exercices projetés ENSEMBLE,
// chacun avec son chapitre et son niveau (par défaut : même chapitre, niveaux 1 · 2 · 3). Deux façons de projeter :
//   « Au tableau » : on répond dans la carte et on vérifie ; « Énoncé, puis correction » : les élèves cherchent sur l'ardoise ou le cahier.
// Aucun défilement : la carte s'agrandit ou se resserre (texte jamais sous 16 px). Le nom du chapitre n'est JAMAIS affiché pendant la séance.
// Exercice / réponse : la correction s'affiche à la demande, ou à la fin du chrono si on le choisit (chrono.js, comme dans Calcul mental) ; elle n'écrit que la
// réponse sous l'énoncé, jamais la méthode. Représentation à la demande (M). À la fin de la séance : retour aux réglages, comme dans Calcul posé.
// Touches : Espace = correction de tous, puis écran suivant · C = correction · M = représentation · P = pause du chrono · + − = 5 s · I = indice · Entrée = vérifier ·
// 1 2 3 = carte active · Z = agrandir · ← → = écran précédent / suivant · R = vidéos · F = plein écran · Échap = quitter.
import * as store from '../store.js';
import { NOTIONS, byId } from '../content/notions.js';
import { RESSOURCES, resLink, resGroupsHtml } from '../content/ressources.js';
import { GEN, series } from '../gen/index.js';
import { enonceHtml, champsHtml, monterChamps, verifierChamp, reponseHtml, consigneHtml, avecDessin } from './exo.js';
import { mountProjection } from './projection.js';
import { tenir } from './tenir.js';
import { chronoReglages, brancherChrono, creerChrono } from './chrono.js';
import { qcmReglages } from './qcmtni.js';
import { md, esc, typo } from './texte.js';

const ABC = 'ABC', DISPO = NOTIONS.filter((n) => GEN[n.n]);
const nomCh = (ch) => `${byId[ch].n} · ${typo(esc(byId[ch].short))}`;
const DEF = { n: 3, tab: 0, count: 5, mode: 'tableau', time: 0, auto: false, son: true, cols: [1, 2, 3].map((niveau) => ({ ch: '0', niveau })) };

/** Choix de l'activité, commun à tout le mode En classe. */
export const ACTIVITES = [['ex', 'Exercices'], ['qcm', 'QCM de révision'], ['bonus', 'Bonus : un nombre, plusieurs représentations']];
export const activitesHtml = (a) => `<div class="field"><span class="lab">Activité</span><div class="chips">${ACTIVITES.map(([k, t]) => `<button type="button" class="chip" data-act="${k}" aria-pressed="${k === a}">${t}</button>`).join('')}</div></div>`;
/** Ressources, au même endroit et sous le même titre que dans les autres applications. */
export const ressources = () => `<div class="panel res-panel"><h2>Ressources complémentaires</h2><p class="vnote">Les vidéos et les sites du manuel, par chapitre (nouvel onglet).</p>${resGroupsHtml(NOTIONS)}</div>`;
export function mountClasse(ctx) {
  const a = store.getPref('classeAct', 'ex');
  const choix = () => document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.act === a) return; store.setPref('classeAct', b.dataset.act); mountClasse(ctx); }));
  if (a === 'bonus') mountProjection(ctx, { activites: activitesHtml(a), ressources: ressources(), retour: () => mountClasse(ctx) }); else if (a === 'qcm') qcmReglages(ctx, { activites: activitesHtml(a), ressources: ressources(), retour: () => mountClasse(ctx) }); else reglages(ctx, activitesHtml('ex'));
  choix();
}

function reglages(ctx, activites) {
  ctx.mount(null);
  const s = store.getPref('classeEx', null), st = s && Array.isArray(s.cols) && s.cols.length === 3 && s.cols.every((c) => GEN[c.ch]) ? { ...structuredClone(DEF), ...s, tab: 0 } : structuredClone(DEF);
  const save = () => store.setPref('classeEx', st);
  const chip = (a, v, t, on) => `<button type="button" class="chip" ${a}="${v}" aria-pressed="${on}">${t}</button>`;
  ctx.setView(`<h1>En classe</h1>
    <p class="lead">Projette 1, 2 ou 3 exercices en même temps, chacun avec son chapitre et son niveau : tu différencies selon les élèves.</p>
    ${activites}<div class="panel" id="cfg"></div>
    ${ressources()}
    <div class="panel"><h2>Au tableau</h2><p class="vnote"><b>Espace</b> correction de tous les exercices, puis écran suivant · <b>C</b> montrer ou cacher la correction · <b>M</b> montrer ou cacher la représentation · <b>P</b> pause du chrono, <b>+ −</b> 5 secondes · <b>I</b> indice · <b>Entrée</b> vérifier · <b>1 2 3</b> ou clic : exercice actif · <b>Z</b> agrandir · <b>← →</b> écran précédent, suivant · <b>R</b> vidéos · <b>F</b> plein écran · <b>Échap</b> quitter. Quand une case est en cours de saisie, les touches écrivent dans la case. Le nom du chapitre n’est jamais affiché pendant la séance.</p></div>
    <div class="actions"><button class="btn big" id="go">▶ Projeter</button></div>`, { title: 'En classe' });
  const box = document.getElementById('cfg');
  const dessine = () => {
    const c = st.cols[st.tab], qui = st.n > 1 ? ` de l’exercice ${ABC[st.tab]}` : '';
    box.innerHTML = `<h2>Réglages</h2>
      <div class="field"><span class="lab">Exercices à l’écran en même temps</span><div class="chips">${[1, 2, 3].map((v) => chip('data-n', v, v === 1 ? '1 exercice' : `${v} exercices`, st.n === v)).join('')}</div></div>
      ${st.n > 1 ? `<div class="field"><span class="lab">Différencier en un clic <small>(à partir de l’exercice A)</small></span><div class="chips">${[['niveaux', 'Même chapitre, niveaux 1 · 2 · 3'], ['meme', 'Même chapitre, même niveau'], ['chapitres', 'Même niveau, chapitres qui se suivent']].map(([k, t]) => `<button type="button" class="chip" data-pre="${k}">${t}</button>`).join('')}</div></div>
      <div class="ctabs" role="tablist">${st.cols.slice(0, st.n).map((x, k) => `<button type="button" role="tab" class="ctab${k === st.tab ? ' on' : ''}" data-tab="${k}" aria-selected="${k === st.tab}"><b>${ABC[k]}</b><span>${nomCh(x.ch)} · niveau ${x.niveau}</span></button>`).join('')}</div>` : ''}
      <div class="${st.n > 1 ? 'colsets' : ''}">
        <div class="field"><span class="lab">Chapitre${qui}</span><div class="chips">${DISPO.map((x) => chip('data-ch', x.id, nomCh(x.id), c.ch === x.id)).join('')}</div></div>
        <div class="field"><span class="lab">Niveau${qui}</span><div class="chips">${[1, 2, 3].map((v) => chip('data-niv', v, `Niveau ${v}`, c.niveau === v)).join('')}</div></div></div>
      <div class="field"><span class="lab">Projection</span><div class="chips">${chip('data-mode', 'tableau', 'Au tableau : on répond et on vérifie', st.mode === 'tableau')}${chip('data-mode', 'ardoise', 'Énoncé, puis correction', st.mode === 'ardoise')}</div></div>
      <div class="field"><span class="lab">Nombre d’écrans</span><div class="chips">${[3, 5, 8, 10].map((v) => chip('data-cnt', v, v, st.count === v)).join('')}</div></div>${chronoReglages(st)}`;
    brancherChrono(box, st, save);
    const on = (a, f) => box.querySelectorAll(`[${a}]`).forEach((b) => b.addEventListener('click', () => { const y = window.scrollY; f(b.getAttribute(a)); save(); dessine(); window.scrollTo(0, y); }));
    on('data-n', (v) => { st.n = Number(v); st.tab = Math.min(st.tab, st.n - 1); }); on('data-tab', (v) => { st.tab = Number(v); });
    on('data-ch', (v) => { const meme = new Set(st.cols.map((x) => x.ch)).size === 1 && st.tab === 0; if (meme) st.cols.forEach((x) => { x.ch = v; }); else st.cols[st.tab].ch = v; }); // même chapitre partout : il change partout
    on('data-niv', (v) => { st.cols[st.tab].niveau = Number(v); }); on('data-mode', (v) => { st.mode = v; }); on('data-cnt', (v) => { st.count = Number(v); });
    on('data-pre', (v) => { const A = st.cols[0]; st.cols = [0, 1, 2].map((k) => (v === 'niveaux' ? { ch: A.ch, niveau: k + 1 } : v === 'meme' ? { ...A } : { ch: String((Number(A.ch) + k) % DISPO.length), niveau: A.niveau })); st.n = 3; st.tab = 0; });
  };
  dessine();
  document.getElementById('go').addEventListener('click', () => jouer(ctx, structuredClone(st)));
}

/** Les exercices de la séance : une liste par carte, sans doublon à l'écran. */
export const seance = (cols, count, seed0 = Date.now() % 1e9) => cols.map((c, k) => series([{ ch: c.ch, niveau: c.niveau }], count, seed0 + k * 100003));

function jouer(ctx, st) {
  const cols = st.cols.slice(0, st.n), L = seance(cols, st.count, st.seed), nE = Math.min(...L.map((l) => l.length)), app = document.getElementById('app');
  const S = { i: 0, actif: 0, zoom: false, corr: [], dessin: false, lire: [], raf: 0 };
  const chrono = creerChrono(st, { montrer: () => { cols.forEach((_, j) => corrige(j, true)); refit(); }, maj: () => refit() });
  const P = (k) => L[k][S.i], $ = (s) => app.querySelector(s), bx = (k) => document.getElementById(`tb${k}`);
  const versions = (k) => {
    const p = P(k);
    if (S.corr[k] && S.dessin) return avecDessin(p, enonceHtml(p), consigneHtml(p), reponseHtml(p, true));
    if (S.corr[k]) return ['', ' serre'].map((z) => ({ cle: `c${z}`, html: `<div class="ten">${enonceHtml(p)}${reponseHtml(p)}</div>`, cls: `tcorr rcl${z}` }));
    return ['', 'cote', 'serre', 'serre cote'].map((c) => ({ cle: `e${c}`, cls: c })); // l'énoncé reste en place (saisie en cours)
  };
  const ajuste = () => cols.forEach((_, k) => { const b = bx(k); if (b?.offsetParent) tenir(b, versions(k)); });
  const refit = () => { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(ajuste); };

  function carte(k) {
    const p = P(k), b = bx(k); S.lire[k] = null;
    b.innerHTML = '<div class="tin2"></div>';
    if (!S.corr[k]) {
      const d = b.firstElementChild;
      d.innerHTML = `<div class="ten">${enonceHtml(p)}</div>${st.mode === 'tableau' ? `<form class="tform" autocomplete="off">${champsHtml(p)}<button class="btn tver" type="submit">Vérifier</button></form>` : ''}`;
      const f = d.querySelector('form');
      if (f) { S.lire[k] = monterChamps(f, p); f.addEventListener('submit', (e) => { e.preventDefault(); verifie(k); }); f.addEventListener('input', (e) => { const m = e.target.closest('.champ')?.querySelector('.cmsg'); if (m?.textContent) { m.textContent = ''; m.className = 'cmsg'; } }); }
    }
    b.closest('.pcol').classList.toggle('corrige', !!S.corr[k]);
  }
  function verifie(k) {
    const p = P(k), f = bx(k).querySelector('form'); if (!f) return;
    const val = S.lire[k](), R = p.champs.map((c) => verifierChamp(p, c, val[c.id]));
    p.champs.forEach((c, i) => { const m = f.querySelector(`#m-${c.id}`); m.className = `cmsg ${R[i].ok ? 'ok' : 'ko'}`; m.innerHTML = R[i].ok ? `✓ ${R[i].msg ? md(R[i].msg) : 'Juste !'}` : `✗ ${md(R[i].msg)}`; if (R[i].cases) f.querySelectorAll(`[data-case="${c.id}"]`).forEach((el, j) => { el.className = R[i].cases[j] ? 'juste' : 'ko'; }); });
    refit();
  }
  function ecran() {
    S.dessin = false;
    S.corr = cols.map(() => false);
    const der = S.i === nE - 1;
    app.innerHTML = `<div class="flash ptni pmulti rtni ctni n${cols.length}${S.zoom ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">Numération</span>${chrono.horloge()}<span class="fcount">${S.i + 1} / ${nE}</span></div>${chrono.bande()}
      <div class="pcols">${cols.map((c, k) => `<section class="pcol${k === S.actif ? ' on' : ''}" data-col="${k}" aria-label="Exercice ${ABC[k]}"><p class="pclab">${cols.length > 1 ? `<b>${ABC[k]}</b>` : ''}<span class="lvl l${c.niveau}">niveau ${c.niveau}</span></p><div class="tbox" id="tb${k}"></div></section>`).join('')}</div>
      <footer class="fctrl">${cols.length > 1 ? cols.map((_, k) => `<button class="btn ghost colbtn${k === S.actif ? ' on' : ''}" data-col="${k}" title="Exercice ${ABC[k]}">${ABC[k]}</button>`).join('') : ''}
        <button class="btn ghost" data-a="prev" ${S.i ? '' : 'disabled'} title="Écran précédent (←)">◀</button>${chrono.boutons()}
        <button class="btn ghost" data-a="hint" title="Indice (I)">Indice</button>
        <button class="btn ghost" data-a="corr" title="Montrer ou cacher la correction (C)">Correction</button>
        <button class="btn ghost" data-a="dessin" aria-pressed="false" hidden title="Montrer ou cacher la représentation (M)">Représentation</button>
        <button class="btn go" data-a="primary" title="Espace">${der ? 'Correction · fin' : 'Correction · suivant'}</button>
        <button class="btn ghost" data-a="next" ${der ? 'disabled' : ''} title="Écran suivant (→)">▶</button>
        ${cols.length > 1 ? `<button class="btn ghost" data-a="zoom" title="Agrandir l’exercice actif (Z)">${S.zoom ? '⤡ Tous' : '⤢ Agrandir'}</button>` : ''}
        <button class="btn ghost" data-a="res" title="Vidéos du manuel (R)">Vidéos</button><button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button></footer></div>
      <dialog class="resdlg" id="resdlg"><h2>Vidéos</h2><ul class="res-list">${[...new Set(cols.map((c) => c.ch))].flatMap((ch) => RESSOURCES.filter((r) => r.notion === ch)).map(resLink).join('')}</ul><form method="dialog"><button class="btn">Fermer</button></form></dialog>`;
    cols.forEach((_, k) => { carte(k); $(`.pcol[data-col="${k}"]`).addEventListener('pointerdown', () => active(k)); });
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => agir(b.dataset.a)));
    app.querySelectorAll('.fctrl [data-col]').forEach((b) => b.addEventListener('click', () => active(Number(b.dataset.col))));
    globalThis.__classe = { L, S, cols, ajuste, chrono }; chrono.lancer(); refit();
  }
  function active(k) { if (S.actif === k) return; S.actif = k; app.querySelectorAll('.pcol, .colbtn').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k)); if (S.zoom) refit(); }
  const corrige = (k, on) => { if (S.corr[k] === on) return; S.corr[k] = on; carte(k); const t = S.corr.some(Boolean); if (t) chrono.arreter(); else { S.dessin = false; $('[data-a="dessin"]').setAttribute('aria-pressed', 'false'); } $('[data-a="dessin"]').hidden = !t; };
  function agir(a) {
    const k = S.actif; if (chrono.agir(a)) return;
    if (a === 'hint') {
      const d = bx(k).firstElementChild; if (S.corr[k]) return;
      const h = d.querySelector('.thint'); if (h) h.remove(); else d.querySelector('.ten').insertAdjacentHTML('beforeend', `<p class="thint">💡 ${md(P(k).indice)}</p>`);
      refit();
    }
    else if (a === 'dessin') { if (!S.corr.some(Boolean)) return; S.dessin = !S.dessin; $('[data-a="dessin"]').setAttribute('aria-pressed', S.dessin); cols.forEach((_, j) => { if (S.corr[j]) carte(j); }); refit(); }
    else if (a === 'corr') { const tout = S.corr.every(Boolean); cols.forEach((_, j) => corrige(j, !tout)); refit(); }
    else if (a === 'primary') { if (!S.corr.every(Boolean)) { cols.forEach((_, j) => corrige(j, true)); refit(); } else if (S.i < nE - 1) { S.i++; ecran(); } else agir('quit'); }
    else if (a === 'next') { if (S.i < nE - 1) { S.i++; ecran(); } } else if (a === 'prev') { if (S.i) { S.i--; ecran(); } }
    else if (a === 'zoom') { if (cols.length > 1) { S.zoom = !S.zoom; $('.ctni').classList.toggle('zoom', S.zoom); $('[data-a="zoom"]').textContent = S.zoom ? '⤡ Tous' : '⤢ Agrandir'; refit(); } }
    else if (a === 'res') { const d = document.getElementById('resdlg'); if (!d.open) d.showModal(); }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); } else if (a === 'quit') { nettoie(); mountClasse(ctx); }
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.getElementById('resdlg')?.open) return;
    const t = e.target, k = e.key;
    if (t && ['INPUT', 'SELECT'].includes(t.tagName)) { if (k === 'Escape') t.blur(); return; } // Entrée : le formulaire de la carte vérifie
    if (t?.tagName === 'BUTTON' && k === 'Enter') return;
    const A = { ...chrono.touches, ' ': 'primary', c: 'corr', m: 'dessin', i: 'hint', z: 'zoom', r: 'res', f: 'fs', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev' }[k.length === 1 ? k.toLowerCase() : k];
    if (A) { e.preventDefault(); if (t?.tagName === 'BUTTON') t.blur(); agir(A); } else if (k === 'Enter') verifie(S.actif); else if (['1', '2', '3'].includes(k) && Number(k) <= cols.length) active(Number(k) - 1); else if (k === 'Escape' && !document.fullscreenElement) agir('quit');
  }
  function nettoie() { chrono.arreter(); cancelAnimationFrame(S.raf); document.removeEventListener('keydown', touche); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  document.addEventListener('keydown', touche); window.addEventListener('resize', refit);
  ctx.mount({ destroy: () => nettoie() }); document.body.classList.add('tni-play'); document.title = 'En classe · Numération CM2';
  ecran(); document.fonts?.ready.then(refit);
}
