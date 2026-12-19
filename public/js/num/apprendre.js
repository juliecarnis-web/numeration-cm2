// Apprendre : choix des leçons → 1. Je retiens → 2. Ma méthode → 3. Exemple guidé (pas à pas, avec la représentation)
// → 4. À toi de jouer (indice, 2 essais, correction détaillée). « Terminer » ramène à l'accueil. (Même parcours que le modèle.)
import { NOTIONS, byId } from '../content/notions.js';
import { LECONS } from '../content/lecons.js';
import { resGroupsHtml } from '../content/ressources.js';
import { md, esc, typo, curs, imgSrc } from './texte.js';
import { bloc, framesOf, correctionHtml, enonceHtml } from './exo.js';
import { ouvrirLoupe } from './loupe.js';
import { monterExercice } from './exercice.js';
import * as store from '../store.js';
import { HUB } from '../hub.js';

const PH = ['Je retiens', 'Ma méthode', 'Exemple guidé', 'À toi de jouer'].slice(0, HUB ? 3 : 4);
const $ = (s) => document.querySelector(s);

/** Bonus : sur l'accueil seulement, sous les chapitres. */
const BONUS = '<a class="ncard bonus-card" href="#bonus1" style="text-decoration:none"><span class="nnum" aria-hidden="true">+</span><span class="ntitle">Bonus : un nombre, plusieurs représentations</span><span class="nstate">À manipuler</span></a>';
/** Cartes des chapitres (accueil et Apprendre) : même présentation que dans les autres applications. */
export function cartes(bonus = false) {
  return `<div class="picker">${NOTIONS.map((n) => (n.pret
    ? `<a class="ncard" style="text-decoration:none" href="#apprendre?n=${n.id}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate ${store.status(n.id).cls}">${store.status(n.id).label}</span></a>`
    : `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate">Bientôt</span></span>`)).join('')}</div>${bonus ? BONUS : ''}`;
}
export function learnList(ctx) {
  ctx.mount(null);
  ctx.setView(`<h1>Apprendre</h1><p class="lead">Choisis une leçon : je retiens, je découvre la méthode, je regarde un exemple guidé pas à pas, puis je m’exerce.</p>${cartes()}`, { title: 'Apprendre' });
}

const carte = (c, k = null) => `<div class="lcarte">${k === null ? '' : `<span class="cnum">${k + 1}</span>`}<h3>${curs(md(c.titre))}</h3>${c.L.map(blocL).join('')}</div>`;
const blocL = (x) => (x.cartes ? `<div class="lcartes">${x.cartes.map((c) => carte(c)).join('')}</div>` : x.table ? `<div class="tn-wrap"><table class="lmemo"><thead><tr>${x.table.tete.map((t) => `<th scope="col">${md(t)}</th>`).join('')}</tr></thead><tbody>${x.table.lignes.map((l) => `<tr>${l.map((c, k) => `<td data-t="${esc(x.table.tete[k])}">${[].concat(c).map((t) => `<p>${md(t)}</p>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : x.centre ? `<p class="cen">${md(x.centre)}</p>` : x.h ? `<h3>${esc(x.h)}</h3>` : x.bulle ? `<div class="bulle">${x.bulle.map((t) => `<p>${md(t)}</p>`).join('')}</div>` : x.alerte ? `<div class="bulle att">${x.alerte.map((t) => `<p>${md(t)}</p>`).join('')}</div>`
  : x.liste ? `<ul>${x.liste.map((t) => `<li>${md(t)}</li>`).join('')}</ul>` : x.legende ? `<ul class="legende">${x.legende.map(([c, t]) => `<li><i style="background:${c}"></i>${md(t)}</li>`).join('')}</ul>` : bloc(x));

export function learnNotion(ctx, id) {
  const n = byId[id], C = LECONS[n.n];
  if (!C) { learnList(ctx); return; }
  const S = { phase: 0, ex: 0, f: 0, tout: false, j: 0, essais: 0, score: 0 };
  ctx.mount(null);
  const head = () => `<div class="lhead"><h1>${n.n} · ${curs(typo(esc(n.title)))}</h1><p class="lead">${md(C.intro)}</p>
      <div class="lsteps" role="list">${PH.map((p, k) => `<button class="lstep${k < S.phase ? ' done' : ''}" data-ph="${k}" ${k === S.phase ? 'aria-current="step"' : ''}>${k + 1}. ${p}</button>`).join('')}</div></div>`;
  const nav = (next) => `<div class="actions">${S.phase ? '<button class="btn ghost" id="prev">← Retour</button>' : ''}<span class="spacer"></span>${next ? `<button class="btn big" id="next">${next} →</button>` : ''}</div>`;
  const res = () => `<details class="panel res-panel lres"><summary><h2>Ressources de la leçon</h2></summary>${resGroupsHtml(NOTIONS, [id])}</details>`;

  function retiens() {
    return `${head()}<section class="lesson">
      <div class="box mascot-box"><img class="mascot" src="${imgSrc(`${C.mascotte}.jpg`)}" alt=""><div><h2>Vocabulaire</h2><dl class="vocab">${C.vocab.map(([w, d]) => `<dt>${esc(w)}</dt><dd>${typo(esc(d))}</dd>`).join('')}</dl>${C.vocabBulle ? blocL({ bulle: C.vocabBulle }) : ''}</div></div>
      <div class="box"><h2>⭐ À retenir</h2>${C.retenir.map(blocL).join('')}</div></section>${nav('Ma méthode')}${res()}`;
  }
  function methode() {
    return `${head()}<section class="lesson">
      ${C.pas ? '' : `<div class="box"><h2>Ma démarche</h2><ol class="demarche">${C.demarche.map((t, k) => `<li><span class="cnum">${k + 1}</span>${curs(md(t))}</li>`).join('')}</ol></div>`}
      ${C.diapos === undefined ? '' : `<div class="box"><h2>Les étapes en images</h2>${C.diaposNote ? `<p>${md(C.diaposNote)}</p>` : ''}<div class="ldiapos">${C.demarche.map((t, k) => `<button type="button" data-dia="${k}" aria-label="Agrandir l’image de l’étape ${k + 1} : ${esc(t)}"><img src="${imgSrc(`diapo-${C.diapos}-${k + 1}.jpg`)}" alt="Étape ${k + 1} : ${esc(t)}" width="746" height="527"></button>`).join('')}</div></div>`}
      ${C.pas ? `<div class="box"><h2>Ma méthode</h2><div class="lcartes pas n${C.pas.length}">${C.pas.map(carte).join('')}</div></div>` : ''}
      ${C.methodes ? `<div class="duo">${C.methodes.map((m) => `<div class="box"><h2>${esc(m.titre)}</h2><ol class="sol">${m.etapes.map((t) => `<li>${md(t)}</li>`).join('')}</ol>${m.bulle ? blocL({ bulle: m.bulle }) : ''}</div>`).join('')}</div>` : ''}
      ${C.retiensEncore ? `<div class="box idea"><h3>⭐ À retenir</h3>${C.retiensEncore.map((t) => `<p>${md(t)}</p>`).join('')}</div>` : ''}
      ${C.penseA ? `<div class="box idea"><h3>Pense à :</h3><ul class="check">${C.penseA.map((t) => `<li>✓ ${md(t)}</li>`).join('')}</ul></div>` : ''}
      ${C.attention ? `<div class="box trap"><h3>Attention !</h3><ul>${C.attention.map((t) => `<li>${md(t)}</li>`).join('')}</ul></div>` : ''}
      ${C.conseil ? `<div class="box idea"><p style="margin:0">💡 ${md(C.conseil)}</p></div>` : ''}</section>${nav('Exemple guidé')}${res()}`;
  }
  function exemple() {
    const P = C.exemples[S.ex], F = framesOf(P), nb = P.etapes.length;
    S.f = Math.min(S.f, F.length - 1);
    return `${head()}<div class="chips" role="group" aria-label="Exemples">${C.exemples.map((x, k) => `<button type="button" class="chip" data-ex="${k}" aria-pressed="${k === S.ex}">${md(x.chip)}</button>`).join('')}</div>
      <div style="height:14px"></div>${enonceHtml(P)}
      <div class="guide-pb"><div class="gdots" aria-hidden="true">${Array.from({ length: nb }, (_, k) => `<span class="${S.tout ? 'done' : F[S.f].k === k ? 'on' : F[S.f].k > k ? 'done' : ''}">${k + 1}</span>`).join('')}</div>
        <div id="frame" class="frame" aria-live="polite">${S.tout ? correctionHtml(P) : F[S.f].html}</div>
        <div class="actions gctl"><button class="btn ghost" id="fp" ${S.f && !S.tout ? '' : 'disabled'}>← Étape</button><span class="stepno">${S.tout ? 'Tout' : `${S.f + 1} / ${F.length}`}</span><button class="btn" id="fn" ${S.f < F.length - 1 && !S.tout ? '' : 'disabled'}>Étape suivante →</button><button class="btn ghost" id="fa">Tout montrer</button><button class="btn ghost" id="f0">↺ Recommencer</button></div></div>
      ${nav(HUB ? 'J’ai fini ma leçon ✓' : 'À toi de jouer')}${res()}`;
  }
  function jouer() {
    const L = C.jouer;
    if (S.j >= L.length) return `${head()}<div class="panel center"><p class="score">${S.score} / ${L.length}</p><p class="lead" style="margin:auto">${S.score === L.length ? 'Bravo, tout est réussi !' : 'Relis les corrections et entraîne-toi encore.'}</p></div><div class="actions"><button class="btn ghost" id="redo">↺ Recommencer</button><span class="spacer"></span><a class="btn big" href="#accueil" id="end">Terminer ✓</a></div>${res()}`;
    return `${head()}<p class="lcount">Exercice ${S.j + 1} sur ${L.length}</p><div class="ex pb" id="exhote"></div>${res()}`;
  }
  function go(p) {
    if (p >= PH.length) { location.hash = '#accueil'; return; }
    Object.assign(S, { phase: p, f: 0, tout: false, j: 0, essais: 0, score: 0 });
    draw();
  }
  function draw(haut = true) {
    const y = window.scrollY;
    ctx.setView([retiens, methode, exemple, jouer][S.phase](), { title: n.short });
    if (!haut) window.scrollTo(0, y);
    document.querySelectorAll('.lstep').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.ph))));
    $('#prev')?.addEventListener('click', () => go(S.phase - 1));
    $('#next')?.addEventListener('click', () => go(S.phase + 1));
    if (S.phase === 1 && C.diapos !== undefined) { const V = C.demarche.map((t, k) => ({ titre: `Étape ${k + 1} : ${t}`, html: `<img class="dia-grand" src="${imgSrc(`diapo-${C.diapos}-${k + 1}.jpg`)}" alt="Étape ${k + 1} : ${esc(t)}">` })); document.querySelectorAll('[data-dia]').forEach((b) => b.addEventListener('click', () => ouvrirLoupe(V, Number(b.dataset.dia)))); }
    if (S.phase === 2) wireExemple();
    if (S.phase === 3) wireJouer();
  }
  function wireExemple() {
    const set = (f, id2) => { S.f = f; S.tout = false; draw(false); const b = $(id2); (b && !b.disabled ? b : $('#f0')).focus({ preventScroll: true }); };
    $('#fn').addEventListener('click', () => set(S.f + 1, '#fn'));
    $('#fp').addEventListener('click', () => set(S.f - 1, '#fp'));
    $('#f0').addEventListener('click', () => set(0, '#fn'));
    $('#fa').addEventListener('click', () => { S.tout = true; draw(false); });
    document.querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', () => { S.ex = Number(b.dataset.ex); S.f = 0; S.tout = false; draw(false); }));
  }
  function wireJouer() {
    const L = C.jouer;
    if (S.j >= L.length) { $('#redo').addEventListener('click', () => go(3)); return; }
    globalThis.__ex = L[S.j]; // pour les tests automatiques
    monterExercice($('#exhote'), L[S.j], { suite: S.j + 1 < L.length ? 'Exercice suivant' : 'Voir mon bilan', onFini: (r) => { if (r.ok) S.score++; store.recordResult(id, r.ok); }, onSuite: () => { S.j++; draw(); } });
  }
  store.setLearned(id);
  draw();
}
