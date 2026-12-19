// Tests des générateurs (étape 2) : réponses recalculées à partir de ce qui est AFFICHÉ (énoncé, support), sans les fonctions de l'appli.
import { GEN, generate, cle, series } from '../public/js/gen/index.js';
import { verifierChamp, correctionHtml, enonceHtml, champsHtml, framesOf, reponseTexte, compareHtml } from '../public/js/num/exo.js';
import { CHAMPS, lireDecomp } from '../public/js/num/champs.js';
import { LECONS } from '../public/js/content/lecons.js';
import { enLettres } from '../public/js/rep/lettres.js';
import { colsDe } from '../public/js/rep/boulier.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; if (ko < 40) console.log('✗', m); } };
const N = Number(process.env.N || 1200);
const num = (s) => Number(String(s).replace(/[\s  ]/g, '').replace(',', '.')), mil = (s) => Math.round(num(s) * 1e4);
const FR = (e) => [...e.matchAll(/\{\{(\d+)\/(\d+)\}\}/g)].map((m) => [Number(m[1]), Number(m[2])]);
const pg = (a, b) => (b ? pg(b, a % b) : a);
/** Valeur juste à saisir pour un champ. */
export const bonne = (c) => ({ nombre: () => c.rep, lettres: () => enLettres(c.rep), boulier: () => colsDe(c.rep), cases: () => [...c.rep].join('|'), decimal: () => [c.rep], fraction: () => c.rep.map(String), entfrac: () => c.rep.map(String), encadre: () => c.rep, intercale: () => [c.rep], decomp: () => [CHAMPS.decomp.texte(c)], ordre: () => c.rep, graduation: () => c.rep }[c.type]());
const sup = (S) => (S.t === 'boulier' ? Number(S.cols.join('')) : S.t === 'cartons' ? S.tas.reduce((a, [v, k]) => a + Number(v) * k, 0) : S.t === 'etiquettes' ? S.groupes.reduce((a, [k, r]) => a + Number(k) * 10 ** r, 0) : Number(S.v));
const C = (P, id) => P.champs.find((c) => c.id === id);

const verif = {
  0: (P) => Number(P.champs[0].rep) === (P.support ? sup(P.support) : Number(P.nombre)),
  1: (P) => Number(C(P, 'ch').rep) === sup(P.support) && C(P, 'le').rep === C(P, 'ch').rep && sup(P.support) <= 999999,
  2: (P) => { const v = P.support ? sup(P.support) : Number(P.nombre); return v === Number(P.nombre) && v + Number(C(P, 'cm').rep) === 1e6 && v + Number(C(P, 'c9').rep) === 999999; },
  3: (P) => { const v = Number(P.nombre), [a, b] = C(P, 'en').rep.map(num); return v >= 1e6 && v <= 999999999 && a === Math.floor(v / 1e4) * 1e4 && b === a + 1e4 && a < v && v < b; },
  4: (P) => { if (P.type === 'recomposer') return Number(C(P, 'nb').rep) === P.expr.split('+').reduce((s, t) => { const [x, y] = t.replace(/[()]/g, '').split('×').map(num); return s + x * y; }, 0); const v = Number(P.nombre); return P.champs.every((c) => lireDecomp(CHAMPS.decomp.texte(c), c.forme).reduce((s, t) => s + Number(t.v), 0) === v && c.rep === P.nombre); },
  5: (P) => { if (P.support) { const { par, pts, nb } = P.support, [a, b] = C(P, 'fr').rep; return a * par === pts[0].k * b && b === par && pts[0].k <= nb; } const [[a, b]] = FR(P.expr), c = C(P, 'gr'); return c.rep * b === a * c.ligne.par && c.rep <= c.ligne.nb && Number.isInteger(c.rep); },
  6: (P) => calc(P) && FR(P.expr)[0][1] === FR(P.expr)[1][1] && (!C(P, 'ef') || (() => { const [e, x, d] = C(P, 'ef').rep, [r, D] = C(P, 'fr').rep; return (e * d + x) * D === r * d && x < d && e > 0; })()) && (P.niveau === 1 || C(P, 'ef')),
  7: (P) => { const [[, d1], [, d2]] = FR(P.expr), K = Number(C(P, 'dc').rep); return calc(P) && d1 !== d2 && K === (d1 * d2) / pg(d1, d2) && (P.niveau < 3) === (K === Math.max(d1, d2)) && K <= 60; },
  8: dec, 9: dec,
  10: (P) => { const L = P.support || C(P, 'gr').ligne, a = mil(L.labs[0]), pas = (mil(L.labs[1]) - a) / L.par; return P.support ? mil(C(P, 'de').rep) === a + L.pts[0].k * pas && C(P, 'fr').rep[0] * 1e4 === mil(C(P, 'de').rep) * C(P, 'fr').rep[1] && L.pts[0].k % 10 !== 0 : mil(P.expr) === a + C(P, 'gr').rep * pas; },
  11: (P) => { const X = P.expr.split(';').map((x) => mil(x)), R = C(P, 'or').rep.map((i) => X[i]), s = /décroissant/.test(P.consigne) ? -1 : 1; return X.length === 5 && new Set(X).size === 5 && String(R) === String([...X].sort((a, b) => (a - b) * s)); },
  12: (P) => { if (P.type === 'intercaler') { const [a, b] = P.expr.split('<').map((x) => x.trim()).filter((x) => x !== '…').map(mil); return a < b && a < mil(C(P, 'in').rep) && mil(C(P, 'in').rep) < b; } const x = num(P.expr.split('<')[1]), p = { unité: 0, dixième: 1, centième: 2 }[P.consigne.match(/unité|dixième|centième/)[0]], u = 10 ** (4 - p), [a, b] = C(P, 'en').rep.map(mil), X = Math.round(x * 1e4); return b - a === u && a % u === 0 && a < X && X < b && C(P, 'en').rep.every((t) => (t.split(',')[1] || '').length === p); },
  13: (P) => { const X = mil(P.expr), e = Math.floor(X / 1e4); return Number(C(P, 'pe').rep) === e && Number(C(P, 'ar').rep) === (X % 1e4 >= 5000 ? e + 1 : e); },
};
function calc(P) { const [[a, b], [c, d]] = FR(P.expr), m = /−/.test(P.expr) ? -1 : 1, [r, K] = C(P, 'fr').rep, [s, t] = C(P, 'fr').simple; return r * b * d === (a * d + m * c * b) * K && r > 0 && s * K === r * t && pg(s, t) === 1; }
function dec(P) {
  const c = P.champs[0];
  if (P.type === 'chiffre') { const [a, b] = P.expr.split(','), i = ['dixièmes', 'centièmes', 'millièmes'].indexOf(P.consigne.match(/des (\S+)/)[1]), j = ['unités', 'dizaines', 'centaines'].indexOf(P.consigne.match(/des (\S+)/)[1]); return c.rep === (i >= 0 ? b[i] : a[a.length - 1 - j]); }
  if (c.type === 'fraction') return c.rep[0] * 1e4 === mil(P.expr) * c.rep[1] && c.rep[1] === 10 ** P.expr.split(',')[1].length;
  if (c.type === 'entfrac') return c.rep[0] === Math.floor(num(P.expr)) && c.rep[0] * 1e4 + (c.rep[1] * 1e4) / c.rep[2] === mil(P.expr);
  const [[a, b]] = FR(P.expr), e = /\+/.test(P.expr) ? num(P.expr.split('+')[0]) : 0; return mil(c.rep) === e * 1e4 + (a * 1e4) / b;
}

// ── Leçons 3 à 13 : exemples et « À toi de jouer » recalculés à partir de l'énoncé affiché ; résultats imprimés dans les mémos ──
{
  const REP = { 3: ['247 160 000', '753 050 000', '3 050 000'], 8: ['4,07', '532/100', '5,03'], 9: ['4+3/10', '7+67/100', '12,5'], 10: ['0,2', '1,3', '2,5'], 13: ['42'] };
  const brut = (c) => (c.type === 'entfrac' ? `${c.rep[0]}+${c.rep[1]}/${c.rep[2]}` : c.type === 'fraction' ? c.rep.join('/') : c.type === 'encadre' ? c.rep[0] : String(c.rep)).replace(/[\u00a0\u202f]/g, ' ');
  for (let ch = 3; ch < 14; ch++) {
    const L = LECONS[ch]; ok(L && L.vocab.length >= 3 && L.retenir.length >= 2 && (L.pas || L.methodes) && L.exemples.length >= 2 && L.jouer.length >= 3, `leçon ${ch} complète`);
    (REP[ch] || []).forEach((r, i) => ok(L.exemples[i].champs.some((c) => brut(c) === r), `leçon ${ch}, exemple ${i + 1} : ${r} (${L.exemples[i].champs.map(brut)})`));
    for (const P0 of [...L.exemples, ...L.jouer]) {
      const P = { ...P0, ch }, nom = `leçon ${ch} (${P.expr || P.nombre || P.source})`; if (ch === 6) P.niveau = C(P, 'ef') ? 2 : 1; if (ch === 7) P.niveau = Number(C(P, 'dc').rep) === Math.max(...FR(P.expr).map((x) => x[1])) ? 1 : 3;
      if (ch === 11) { const X = P.expr.split(';').map(mil), R = C(P, 'or').rep.map((i) => X[i]), g = /décroissant/.test(P.consigne) ? -1 : 1; ok(R.length === 5 && R.every((x, i) => !i || (x - R[i - 1]) * g >= 0), `${nom} : ordre`); const e = C(P, 'or').rep.slice(), q = e.findIndex((x, i) => i && X[x] === X[e[i - 1]]); if (q > 0) { [e[q], e[q - 1]] = [e[q - 1], e[q]]; ok(verifierChamp(P, C(P, 'or'), e).ok, `${nom} : nombres égaux acceptés dans les deux sens`); } } else ok(verif[ch](P), `${nom} : réponse`);
      for (const c of P.champs) ok(verifierChamp(P, c, bonne(c)).ok, `${nom} : bonne réponse refusée (${c.id})`);
      const h = correctionHtml(P) + enonceHtml(P) + champsHtml(P) + framesOf(P).map((f) => f.html).join(''), m = h.match(/undefined|NaN|\[object|>null|\{\{|\*\*|==/); ok(!m, `${nom} : texte`); ok(P.source && P.indice, `${nom} : source, indice`);
    }
  }
  ok(LECONS[11].jouer.length === 3 && LECONS[4].jouer.every((P, i) => P.nombre === ['168900782', '753056960', '322769708'][i]), 'Entraîne-toi de la leçon 04');
}
for (const ch of Object.keys(GEN)) for (const niv of [1, 2, 3]) {
  const vus = new Set();
  for (let s = 1; s <= N; s++) {
    const P = generate(ch, niv, s), nom = `ch${ch} n${niv} graine ${s} (${P.expr || P.nombre || P.v})`; vus.add(cle(P));
    ok(verif[ch](P), `${nom} : réponse fausse ${JSON.stringify(P.champs.map((c) => c.rep))}`);
    for (const c of P.champs) {
      const v = verifierChamp(P, c, bonne(c)); ok(v.ok && (!v.msg || (c.simple && /On peut simplifier/.test(v.msg))), `${nom} : bonne réponse refusée ou commentée (${c.id}) ${v.msg}`);
      if (c.type === 'decimal') for (const t of [c.rep.replace(',', '.'), `${c.rep}0`, ` ${c.rep} `, c.rep.replace(/ /g, ' ')]) ok(verifierChamp(P, c, [t]).ok, `${nom} : « ${t} » refusé`);
      if (c.type === 'fraction') { ok(verifierChamp(P, c, c.rep.map((x) => String(3 * x))).ok, `${nom} : fraction égale refusée`); if (c.rep[0] !== c.rep[1]) ok(!verifierChamp(P, c, [c.rep[1], c.rep[0]].map(String)).ok, `${nom} : fraction inversée acceptée`); if (c.simple) ok(verifierChamp(P, c, c.simple.map(String)).ok, `${nom} : fraction simplifiée refusée`); }
      if (c.type === 'decomp') { const t = CHAMPS.decomp.texte(c); for (const x of [t.replace(/[ \s]/g, ''), t.replace(/×/g, 'x'), t.split(' + ').reverse().join('+'), t.replace(/[()]/g, '')]) ok(verifierChamp(P, c, [x]).ok, `${nom} : « ${x} » refusé`); ok(!verifierChamp(P, c, [t.split(' + ').slice(1).join(' + ') || '5']).ok, `${nom} : terme oublié accepté`); ok(!verifierChamp(P, c, [c.rep]).ok || String(c.rep).replace(/0/g, '').length === 1, `${nom} : nombre non décomposé accepté`); }
      if (c.type === 'encadre') { ok(!verifierChamp(P, c, [c.rep[1], c.rep[0]]).ok, `${nom} : bornes inversées`); ok(verifierChamp(P, c, c.rep.map((x) => x.replace(/,?0+$/, (z) => (x.includes(',') ? '' : z)))).ok, `${nom} : bornes sans zéro inutile`); }
      if (c.type === 'intercale') for (const b of [c.a, c.b]) ok(!verifierChamp(P, c, [b]).ok, `${nom} : borne acceptée`);
      if (c.type === 'ordre') ok(!verifierChamp(P, c, c.rep.slice().reverse()).ok, `${nom} : ordre inverse accepté`);
      ok(!/undefined|NaN|null/.test(reponseTexte(c) + compareHtml(c, bonne(c))), `${nom} : texte de la réponse`);
    }
    for (const p of P.pieges) { const c = C(P, p.id), x = c.type === 'fraction' ? String(p.val).split('/') : c.type === 'entfrac' ? String(p.val).split(/[+/]/) : c.type === 'decimal' ? [p.val] : p.val, v = verifierChamp(P, c, x); ok(!v.ok, `${nom} : piège accepté comme juste ${p.val}`); ok(v.msg.length > 15, `${nom} : piège sans message`); }
    if (s <= 250) { const h = correctionHtml(P) + enonceHtml(P) + champsHtml(P) + framesOf(P).map((f) => f.html).join(''), m = h.match(/undefined|NaN|\[object|>null|\{\{|\*\*|==/); ok(!m, `${nom} : texte ${m ? h.slice(m.index - 50, m.index + 30) : ''}`); ok(/class="(tn-wrap|fsvg|r-boulier|superp|carres|cubes)/.test(correctionHtml(P)), `${nom} : correction sans représentation`); ok(P.indice.length > 20, `${nom} indice`); }
  }
  ok(vus.size >= 40, `ch${ch} n${niv} : ${vus.size} situations`);
  const S = series([{ ch, niveau: niv }], 15, 77); ok(S.length === 15 && new Set(S.map(cle)).size === 15, `série de 15 ch${ch} n${niv}`);
  ok(cle(generate(ch, niv, 5)) === cle(generate(ch, niv, 5)), 'même graine, même exercice');
}
// exemples imprimés dans les leçons et le manuel (réponses connues)
import * as F2 from '../public/js/num/fabrique2.js';
for (const [P, att] of [[F2.encadrerMille(247168539), ['247 160 000', '247 170 000']], [F2.encadrerMille(753056960), ['753 050 000', '753 060 000']], [F2.encadrer('22,347', 0), ['22', '23']], [F2.encadrer('14,999', 2), ['14,99', '15,00']]]) ok(String(P.champs.at(-1).rep.map((x) => x.replace(/ /g, ' '))) === String(att), `leçon : ${P.champs.at(-1).rep}`);
for (const [P, t] of [[F2.fracVersDec(407, 2), '4,07'], [F2.sommeVersDec(5, 3, 2), '5,03'], [F2.formeDecimale(12, 5, 1), '12,5']]) ok(P.champs[0].rep === t, `leçon ${t}`);
ok(String(F2.decVersFrac('5,32').champs[0].rep) === '532,100' && String(F2.decomposerDec('7,67').champs[0].rep) === '7,67,100' && String(F2.calculerDiff(2, 6, 5, 12, '+').champs[1].simple) === '3,4' && String(F2.calculer(3, 2, 4, '+', { ef: true }).champs[1].rep) === '1,1,4', 'leçons 6 à 9');
ok(F2.ranger(['4,3', '4,08', '5', '4,35', '4,12'], 'croissant').etapes.at(-1).vues[0][0].rep === '4,08 < 4,12 < 4,3 < 4,35 < 5', 'leçon 11'); ok(F2.approcher('42,67').champs.map((c) => c.rep).join() === '42,43', 'leçon 13');
console.log(ko ? `✗ ${ko} échec(s) sur ${n}` : `✓ générateurs : ${n} vérifications réussies, 0 échec`); process.exit(ko ? 1 : 0);
