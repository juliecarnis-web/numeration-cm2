// Projection des exercices du manuel au TNI, exactement comme « En classe » : a), b), c) côte à côte, la consigne au-dessus ; la correction s'affiche
// à la demande, ou à la fin du chrono si on le choisit. Exercice / réponse, jamais la méthode.
// Espace = correction, puis exercice suivant · C = correction · M = représentation · P = pause du chrono · + − = 5 s · 1 2 3 = exercice actif ·
// Z = agrandir · ← → = exercice précédent, suivant · F = plein écran · Échap = quitter. Aucun défilement, texte ≥ 16 px.
import { reponseHtml, avecDessin } from './exo.js';
import { construire, droiteCommune } from './manuel.js';
import { creerChrono } from './chrono.js';
import { tenir } from './tenir.js';
import { md, curs } from './texte.js';
import { rep } from '../rep/index.js';

export function projeter(ctx, list, chapDe, cfg, onQuit) {
  const app = document.getElementById('app'), S = { i: 0, actif: 0, corr: false, dessin: false, zoom: false, raf: 0 }; let I = [];
  const $ = (s) => app.querySelector(s), bx = (k) => document.getElementById(`tb${k}`), seul = () => I.length === 1;
  const chrono = creerChrono(cfg, { montrer: () => { S.corr = true; etat(); }, maj: () => refit() });
  const versions = (k) => {
    const { P, enonce } = I[k], e = `<div class="pfig">${enonce}</div>`;
    if (!S.corr) return [{ cle: 'e', html: e, cls: '' }, { cle: 'es', html: e, cls: 'serre' }];
    if (S.dessin) return avecDessin(P, e, '', reponseHtml(P, true, !!list[S.i].droite));
    const h = `<div class="ten">${e}${reponseHtml(P, false, !!list[S.i].droite)}</div>`; return ['', ' serre'].map((z) => ({ cle: `c${z}`, html: h, cls: `tcorr rcl${z}` }));
  };
  const ajuste = () => I.forEach((_, k) => { const b = bx(k); if (b?.offsetParent) tenir(b, versions(k)); });
  const refit = () => { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(ajuste); };
  function ecran() {
    const ex = list[S.i], der = S.i === list.length - 1; I = construire(ex, chapDe(ex)); S.actif = 0; S.corr = S.dessin = false;
    app.innerHTML = `<div class="flash ptni pmulti rtni ctni pman n${I.length}${S.zoom && !seul() ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion"><b>${ex.n}</b>Numération</span><span class="pcons">${curs(md(I[0].P.consigne))}</span>${chrono.horloge()}<span class="fcount">${S.i + 1} / ${list.length}</span></div>${chrono.bande()}
      ${ex.droite ? '<div class="pdroite" id="pdroite"></div>' : ''}<div class="pcols">${I.map((x, k) => `<section class="pcol" data-col="${k}" aria-label="Exercice ${ex.n} ${x.lettre}">${x.lettre ? `<p class="pclab"><b>${x.lettre}</b></p>` : ''}<div class="tbox" id="tb${k}"><div class="tin2"></div></div></section>`).join('')}</div>
      <footer class="fctrl">${seul() ? '' : I.map((x, k) => `<button class="btn ghost colbtn" data-col="${k}" title="Exercice ${x.lettre} (${k + 1})">${x.lettre}</button>`).join('')}
        <button class="btn ghost" data-a="prev" ${S.i ? '' : 'disabled'} title="Exercice précédent (←)">◀</button>${chrono.boutons()}
        <button class="btn go" data-a="primary"></button>
        <button class="btn ghost" data-a="corr" title="Montrer ou cacher la correction (C)"></button>
        <button class="btn ghost" data-a="dessin" title="Montrer ou cacher la représentation (M)">Représentation</button>
        <button class="btn ghost" data-a="next" ${der ? 'disabled' : ''} title="Exercice suivant (→)">▶</button>
        ${seul() ? '' : '<button class="btn ghost" data-a="zoom" title="Agrandir l’exercice actif (Z)"></button>'}
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button></footer></div>`;
    app.querySelectorAll('.pcol').forEach((c) => c.addEventListener('pointerdown', () => active(Number(c.dataset.col))));
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => agir(b.dataset.a))); app.querySelectorAll('.fctrl [data-col]').forEach((b) => b.addEventListener('click', () => active(Number(b.dataset.col))));
    globalThis.__pman = { S, list, I, agir, ajuste, chrono, va: (i) => { S.i = i; ecran(); } }; etat(); chrono.lancer();
  }
  function etat() {
    const k = S.actif, der = S.i === list.length - 1; if (S.corr) chrono.arreter(); else S.dessin = false;
    app.querySelectorAll('.pcol, .colbtn').forEach((c) => c.classList.toggle('on', !seul() && Number(c.dataset.col) === k)); app.querySelectorAll('.pcol').forEach((c) => c.classList.toggle('corrige', S.corr));
    const dr = document.getElementById('pdroite'); if (dr) dr.innerHTML = rep(droiteCommune(list[S.i], S.corr));
    $('[data-a="primary"]').innerHTML = `${S.corr ? (der ? 'Terminer' : 'Exercice suivant →') : 'Correction'} <kbd>Espace</kbd>`;
    $('[data-a="corr"]').textContent = 'Masquer la correction'; $('[data-a="corr"]').hidden = !S.corr; const d = $('[data-a="dessin"]'); d.hidden = !S.corr; d.setAttribute('aria-pressed', S.dessin);
    const z = $('[data-a="zoom"]'); if (z) z.textContent = S.zoom ? '⤡ Tous' : '⤢ Agrandir'; refit();
  }
  function active(k) { if (k >= I.length || S.actif === k) return; S.actif = k; etat(); }
  function agir(a) {
    if (chrono.agir(a)) return;
    if (a === 'primary') { if (!S.corr) { S.corr = true; etat(); } else if (S.i < list.length - 1) { S.i++; ecran(); } else quitter(); }
    else if (a === 'corr') { S.corr = !S.corr; etat(); } else if (a === 'dessin') { if (S.corr) { S.dessin = !S.dessin; etat(); } }
    else if (a === 'next') { if (S.i < list.length - 1) { S.i++; ecran(); } } else if (a === 'prev') { if (S.i) { S.i--; ecran(); } }
    else if (a === 'zoom') { if (!seul()) { S.zoom = !S.zoom; $('.ctni').classList.toggle('zoom', S.zoom); etat(); } }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); } else if (a === 'quit') quitter();
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (e.target?.tagName === 'BUTTON' && k === 'Enter') return;
    const A = { ...chrono.touches, ' ': 'primary', Enter: 'primary', c: 'corr', m: 'dessin', z: 'zoom', f: 'fs', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev' }[k.length === 1 ? k.toLowerCase() : k];
    if (A) { e.preventDefault(); if (e.target?.tagName === 'BUTTON') e.target.blur(); agir(A); } else if (/^[1-8]$/.test(k)) active(Number(k) - 1); else if (k === 'Escape' && !document.fullscreenElement) quitter();
  }
  function nettoie() { chrono.arreter(); cancelAnimationFrame(S.raf); document.removeEventListener('keydown', touche); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quitter() { nettoie(); onQuit(); }
  document.addEventListener('keydown', touche); window.addEventListener('resize', refit); ctx.mount({ destroy: nettoie });
  document.body.classList.add('tni-play'); document.title = 'Exercices du manuel · Numération CM2'; ecran(); document.fonts?.ready.then(refit);
}
