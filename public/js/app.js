// Numération CM2 — routeur et écrans (même architecture que Résolution de problèmes CM2).
// Étapes 1 à 7 : espace enseignant et BEX (#prof), accueil, hub, Apprendre (chapitres 0 à 13), bonus (#bonus1), Réviser, S'entraîner et En classe (chapitres 0 à 13).
import { NOTIONS, byId } from './content/notions.js';
import { resGroupsHtml } from './content/ressources.js';
import { learnList, learnNotion, cartes } from './num/apprendre.js';
import { mountAtelier } from './num/atelier.js';
import { trainSetup, runTraining } from './num/train.js';
import { GEN } from './gen/index.js';
import { mountClasse } from './num/classe.js';
import { reviseSetup, runQcm } from './num/reviser.js';
import { QCM } from './content/qcm.js';
import { mountProf } from './prof.js';
import { HUB, hubSend, hubDoneHtml, hubCatalogue } from './hub.js';
import { PONT } from './pont-prof.js'; // pont avec « Dans ma classe ! » : inactif hors de ce site

const app = document.getElementById('app');
let current = null;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function setView(html, { title = '', tni = false } = {}) {
  app.innerHTML = html;
  document.title = title ? `${title} · Numération CM2` : 'Numération CM2';
  document.body.classList.toggle('tni-play', tni);
  if (!tni) window.scrollTo(0, 0);
  cadrer(); if (!tni) document.fonts?.ready.then(cadrer);
  app.focus({ preventScroll: true });
}
/** Écran d'exercice : s'il dépasse un peu, il est un peu moins agrandi, pour rester entier à l'écran. La taille ne change plus pendant l'exercice. */
let cadre = '';
function cadrer() {
  const R = document.documentElement; R.style.removeProperty('--echm');
  if (!app.querySelector('.ex.pb, .ex.qcmx') || document.body.classList.contains('tni-play')) return;
  let z = parseFloat(getComputedStyle(R).getPropertyValue('--ech')) || 1;
  const min = Math.max(1, z * 0.72), bas = () => (app.querySelector('.ex-actions, .choices') || app).getBoundingClientRect().bottom + scrollY; // les ressources de la leçon peuvent rester sous l'écran
  while (z > min && bas() > innerHeight - 12) { z = Math.max(min, z - 0.05); R.style.setProperty('--echm', z.toFixed(2)); }
}
window.addEventListener('resize', () => { const c = `${innerWidth}x${innerHeight}`; if (c !== cadre) { cadre = c; cadrer(); } });
export const mount = (screen) => { current?.destroy?.(); current = screen; };
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');

const ICONS = {
  learn: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5V5.5"/><path d="M9 8h6M9 12h4"/></svg>',
  quiz: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.4-1.1.9-1.1 1.8M12 17h.01"/></svg>',
  train: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M12 9v6M3 6h18M3 18h11"/></svg>',
  class: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
};

function home() {
  mount(null);
  setView(`
    <section class="hero">
      <img src="assets/logo.png" alt="Logo Numération et calcul">
      <div><h1>Numération</h1>
        <p class="lead">CM2 · Je lis, j’écris, je représente, je décompose, je compare et je range les nombres&nbsp;: entiers, fractions, nombres décimaux.</p></div>
    </section>
    <div class="modes">
      <a class="mode" href="#apprendre"><span class="ico">${ICONS.learn}</span><h2>Apprendre</h2><p>Les leçons, la méthode et des exemples guidés pas à pas, avec la représentation.</p><span class="go">Je commence →</span></a>
      <a class="mode" href="#reviser"><span class="ico">${ICONS.quiz}</span><h2>Réviser</h2><p>Des QCM sur le vocabulaire, la méthode et les nombres.</p><span class="go">Je révise →</span></a>
      <a class="mode" href="#entrainer"><span class="ico">${ICONS.train}</span><h2>S’entraîner</h2><p>Des exercices de plus en plus difficiles, avec un indice et la correction.</p><span class="go">Je m’entraîne →</span></a>
      <a class="mode" href="#classe"><span class="ico">${ICONS.class}</span><h2>En classe</h2><p>Des exercices projetés au TNI, avec la représentation et la correction.</p><span class="go">Mode enseignant →</span></a>
    </div>
    <section aria-labelledby="mn"><h2 id="mn">Mes chapitres</h2>
      <p class="lead">Clique sur un chapitre pour revoir la leçon et t’entraîner.</p>${cartes(true)}</section>
    <details class="panel res-panel homeres"><summary><h2>Nos ressources</h2></summary><p class="vnote">Les vidéos et les sites du manuel, chapitre par chapitre. Ils s’ouvrent dans un nouvel onglet.</p>${resGroupsHtml(NOTIONS)}</details>`, { title: 'Accueil' });
}

// Démarrage direct depuis l'accueil « Je révise, je mémorise » (voir hub.js).
function hubRoute(path) {
  const ctx = { setView, mount };
  // Bonus proposés dans « Je révise, je mémorise » (même carte que sur la page d'accueil de l'appli).
  if (path === 'catalogue') { hubCatalogue(NOTIONS.filter((n) => GEN[n.n]), [{ id: 'bonus1', titre: 'Un nombre, plusieurs représentations', texte: 'À manipuler' }]); return true; }
  if (path === '' || path === 'accueil') { mount(null); setView(hubDoneHtml(), { title: 'Terminé' }); hubSend('fini'); return true; }
  const p = params(), id = p.get('n');
  if (!p.has('auto') || !byId[id]) return false;
  if (path === 'apprendre' && byId[id].pret) learnNotion(ctx, id);
  else if (path === 'entrainer' && GEN[id]) runTraining(ctx, { chs: [id], niv: 'auto', count: 5, chrono: 0 }, { onExit: () => { location.hash = '#accueil'; } });
  else if (path === 'reviser' && QCM[id]) runQcm(ctx, [id], Math.max(1, Math.min(40, Number(p.get('q')) || 8)), 'tout', { onExit: () => { location.hash = '#accueil'; } });
  else return false;
  return true;
}

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (HUB && hubRoute(path)) return;
  $$('#nav a').forEach((a) => (a.dataset.r === path ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.body.classList.remove('tni-play');
  if (path === 'apprendre') { const id = params().get('n'); if (id && byId[id]?.pret) learnNotion({ setView, mount }, id); else learnList({ setView, mount }); }
  else if (path === 'reviser') reviseSetup({ setView, mount }, { preset: params().get('n') });
  else if (path === 'entrainer') trainSetup({ setView, mount }, { preset: params().get('n') });
  else if (path === 'classe') mountClasse({ setView, mount });
  else if (path === 'bonus1') mountAtelier({ setView, mount }, params().get('o'));
  else if (path === 'prof') mountProf({ setView, mount });
  else home();
}
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.getAttribute('href') === '#app') { e.preventDefault(); app.focus(); return; }
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});
route();
