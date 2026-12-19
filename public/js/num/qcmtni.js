// En classe · QCM de révision : une question par écran, réponses A B C D en grand ; les élèves répondent sur l'ardoise par une lettre.
// Touches : Espace = réponse et « À retenir », puis question suivante · ← → · L = agrandir la représentation · A B C D = agrandir une proposition dessinée ·
// F = plein écran · Échap = quitter. Aucun défilement (tenir.js), texte jamais sous 16 px. Le chapitre n'est jamais affiché pendant la séance.
import { KIND_LABEL } from '../content/qcm.js';
import { tirage, figure, proposition, brancherLoupes, estRep, selecteur, brancherSelecteur, lirePref } from './reviser.js';
import { boutonLoupe, loupeOuverte } from './loupe.js';
import { tenir } from './tenir.js';
import { chronoReglages, brancherChrono, creerChrono } from './chrono.js';
import { md } from './texte.js';
import * as store from '../store.js';

export function qcmReglages(ctx, { activites, ressources, retour }) {
  ctx.mount(null);
  const st = { time: 0, auto: false, son: true, ...store.getPref('classeQcm', {}), ...lirePref('classeQcm', { ids: ['0'], count: 8, sorte: 'tout' }) }, garde = () => store.setPref('classeQcm', st);
  ctx.setView(`<h1>En classe</h1>
    <p class="lead">Projette un QCM : une question par écran, les élèves répondent sur l’ardoise par une lettre (A, B, C ou D).</p>
    ${activites}<div class="panel"><h2>Chapitres</h2>${selecteur(new Set(st.ids), st.count, st.sorte, [5, 8, 10, 15])}<div id="tps">${chronoReglages(st, 'par question')}</div></div>
    ${ressources}
    <div class="panel"><h2>Au tableau</h2><p class="vnote"><b>Espace</b> montrer la réponse et « À retenir », puis question suivante · <b>P</b> pause du chrono, <b>+ −</b> 5 secondes · <b>← →</b> question précédente, suivante · <b>L</b> ou 🔍 agrandir la représentation · <b>A B C D</b> agrandir une proposition dessinée · <b>F</b> plein écran · <b>Échap</b> quitter. Les nombres changent à chaque QCM. Le nom du chapitre n’est jamais affiché pendant la séance.</p></div>
    <div class="actions"><button class="btn big" id="go">▶ Projeter</button></div>`, { title: 'En classe' });
  brancherSelecteur(st, garde); brancherChrono(document.getElementById('tps'), st, garde);
  document.getElementById('go').addEventListener('click', () => playQcm(ctx, st, retour));
}

export function playQcm(ctx, st, onQuit, { items: imposes = null } = {}) {
  const items = imposes || tirage(st.ids, st.count, st.sorte), S = { i: 0, shown: false, raf: 0 }, app = document.getElementById('app'), chrono = creerChrono(st, { montrer: () => { S.shown = true; draw(); }, maj: () => refit() });
  function draw() {
    const { Q, order } = items[S.i], last = S.i === items.length - 1, images = Q.choix.some(estRep), sol = Q.sol && !(images && Q.sol.t === Q.choix[0].t && Q.sol.t === 'boulier') ? Q.sol : null;
    app.innerHTML = `<div class="flash ptni qtni q2">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">${KIND_LABEL[Q.kind]}</span>${chrono.horloge()}<span class="fcount">${S.i + 1} / ${items.length}</span></div>${chrono.bande()}
      <div class="qbox" id="qb"><div class="tin2"><p class="qq">${md(Q.q)}</p>${Q.fig ? figure(Q.fig, 'fig') : ''}
        <div class="qch${images ? ' avec-rep' : ''}">${order.map((k, j) => `<div class="qc${S.shown ? (k === 0 ? ' good' : ' dim') : ''}"><b>${'ABCD'[j]}</b>${proposition(Q.choix[k])}${images ? boutonLoupe(j, `la proposition ${'ABCD'[j]}`) : ''}</div>`).join('')}</div>
        ${S.shown ? `<div class="qret${sol ? ' avec-sol' : ''}">${sol ? figure(sol, 'sol') : ''}<p class="qwhy2"><b>À retenir :</b> ${md(Q.why)}</p></div>` : ''}</div></div>
      <footer class="fctrl">
        <button class="btn ghost" data-a="prev" ${S.i === 0 ? 'disabled' : ''} title="Question précédente (←)">◀</button>${chrono.boutons()}
        <button class="btn go" data-a="primary">${S.shown ? (last ? 'Terminer' : 'Question suivante') : 'Montrer la réponse'} <kbd>Espace</kbd></button>
        <button class="btn ghost" data-a="next" ${last ? 'disabled' : ''} title="Question suivante (→)">▶</button>
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕ Quitter</button>
      </footer></div>`;
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
    brancherLoupes(app.querySelector('.qbox'), Q, order); globalThis.__qtni = { items, S, act, fit, chrono }; if (S.shown) chrono.arreter(); else chrono.lancer(); refit();
  }
  function fit() {
    const b = document.getElementById('qb'); if (!b) return; const Q = items[S.i].Q;
    const V = Q.fig ? ['cote', '', 'cote serre', 'serre'] : S.shown && Q.sol ? ['', 'cote2', 'serre', 'cote2 serre'] : ['', 'serre'];
    tenir(b, V.map((c) => ({ cle: `q${c}`, cls: c })), Q.choix.some(estRep) ? 1.6 : 4);
  }
  const refit = () => { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(fit); };
  function act(a) {
    if (chrono.agir(a)) return;
    if (a === 'primary') { if (!S.shown) S.shown = true; else if (S.i < items.length - 1) { S.i++; S.shown = false; } else { quit(); return; } }
    else if (a === 'next') { if (S.i < items.length - 1) { S.i++; S.shown = false; } } else if (a === 'prev') { if (S.i > 0) { S.i--; S.shown = false; } }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); return; } else if (a === 'quit') { quit(); return; }
    draw();
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || loupeOuverte()) return;
    const k = e.key, l = k.length === 1 ? k.toLowerCase() : '', prop = l && app.querySelector(`.qch [data-loupe="${'abcd'.indexOf(l)}"]`);
    if (prop) { prop.click(); return; }
    if (l === 'l') { app.querySelector('[data-loupe="sol"], [data-loupe="fig"]')?.click(); return; }
    const t = chrono.touches[l || k]; if (t) { e.preventDefault(); act(t); return; }
    if (k === ' ' || k === 'Enter') { if (k === 'Enter' && e.target.closest?.('button')) return; e.preventDefault(); act('primary'); } else if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); act('next'); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); act('prev'); } else if (l === 'f') act('fs'); else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  function cleanup() { chrono.arreter(); cancelAnimationFrame(S.raf); document.removeEventListener('keydown', key); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quit() { cleanup(); onQuit(); }
  document.addEventListener('keydown', key); window.addEventListener('resize', refit); ctx.mount({ destroy: cleanup });
  document.body.classList.add('tni-play'); document.title = 'QCM · Numération CM2';
  draw(); document.fonts?.ready.then(refit);
}
