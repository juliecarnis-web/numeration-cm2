// Tests Node de l'étape 1 : node tests/run.mjs
// Réponses recalculées indépendamment (autre algorithme que l'appli), textes des leçons, représentations lues dans le HTML produit.
import { encadrerMille } from '../public/js/num/fabrique2.js';
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { enLettres, verifierLettres } from '../public/js/rep/lettres.js';
import { LECONS } from '../public/js/content/lecons.js';
import { NOTIONS } from '../public/js/content/notions.js';
import { RESSOURCES } from '../public/js/content/ressources.js';
import { rep } from '../public/js/rep/index.js';
import { boulierSvg, colsDe, valeurDe } from '../public/js/rep/boulier.js';
import { tasDe, groupesDe, additive, multiplicative } from '../public/js/rep/materiel.js';
import { lireBoulier, representerBoulier, ecrireNombre, completerMillion } from '../public/js/num/fabrique.js';
import { verifierChamp, correctionHtml, framesOf, enonceHtml, champsHtml } from '../public/js/num/exo.js';
import * as G from '../public/js/gen/nombres.js';
import * as F from '../public/js/rep/fraction.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; if (ko < 40) console.log('✗', m); } };

// ── 1. Lecture indépendante des mots → nombre (analyseur écrit seulement pour les tests) ──
const V = { zéro: 0, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
function lire(mots) {
  let total = 0, bloc = 0, petit = 0;
  for (const w of mots.split('-')) {
    if (w === 'et') continue;
    if (w === 'cent' || w === 'cents') { bloc += (petit || 1) * 100; petit = 0; } else if (w === 'mille') { total += ((bloc + petit) || 1) * 1000; bloc = petit = 0; } else if (/^millions?$/.test(w)) { total += (bloc + petit) * 1e6; bloc = petit = 0; } else if (/^vingts?$/.test(w) && petit === 4) petit = 80; else if (w in V) petit += V[w]; else throw new Error(`mot inconnu ${w}`);
  }
  return total + bloc + petit;
}
let g = 12345; const R = (m) => { g = (g * 1103515245 + 12345) % 2147483648; return g % m; };
for (let i = 0; i <= 20000; i++) ok(lire(enLettres(i)) === i, `lettres ${i} → ${enLettres(i)}`);
for (let i = 0; i < 60000; i++) { const x = R(2) ? R(1000000) : R(1000000000); ok(lire(enLettres(x)) === x, `lettres ${x}`); }
for (const [x, t] of [[80, 'quatre-vingts'], [81, 'quatre-vingt-un'], [71, 'soixante-et-onze'], [21, 'vingt-et-un'], [91, 'quatre-vingt-onze'], [200, 'deux-cents'], [201, 'deux-cent-un'], [1000, 'mille'], [80000, 'quatre-vingt-mille'], [200000, 'deux-cent-mille'], [1000000, 'un-million'], [200000000, 'deux-cents-millions'], [80000000, 'quatre-vingts-millions'],
  // écritures imprimées dans les leçons et les diapositives
  [5170, 'cinq-mille-cent-soixante-dix'], [333443, 'trois-cent-trente-trois-mille-quatre-cent-quarante-trois'], [427391, 'quatre-cent-vingt-sept-mille-trois-cent-quatre-vingt-onze'], [903, 'neuf-cent-trois'], [7604, 'sept-mille-six-cent-quatre'], [760734, 'sept-cent-soixante-mille-sept-cent-trente-quatre'], [263913, 'deux-cent-soixante-trois-mille-neuf-cent-treize'], [70800, 'soixante-dix-mille-huit-cents'], [3450, 'trois-mille-quatre-cent-cinquante'], [247168539, 'deux-cent-quarante-sept-millions-cent-soixante-huit-mille-cinq-cent-trente-neuf'], [753056960, 'sept-cent-cinquante-trois-millions-cinquante-six-mille-neuf-cent-soixante']]) ok(enLettres(x) === t, `${x} : ${enLettres(x)} ≠ ${t}`);
for (const x of ['Sept mille six cent quatre', 'sept-mille-six cent-quatre']) { const r = verifierLettres(x, 7604); ok(!r.ok && r.code === 'tirets', 'traits d’union oubliés : compté faux'); }
for (const [v, B, sg] of [[2500000, ['2 500 000', '2 510 000'], '='], [10000, ['10 000', '20 000'], '='], [2503000, ['2 500 000', '2 510 000'], '<']]) { const P = encadrerMille(v), c = P.champs[1]; ok(verifierChamp(P, c, B).ok && c.exact === (sg === '=') && correctionHtml(P).replace(/<[^>]+>/g, '').includes(sg === '=' ? `= ${c.milieu}` : `&lt; ${c.milieu}`), `encadrement ${v}`); ok(!verifierChamp(P, c, [String(Number(B[0].replace(/ /g, '')) - 10000), B[1]]).ok, `borne trop petite ${v}`); }
ok(verifierLettres('soixante-dix-milles-huit-cents', 70800).code === 'accord', 'mille invariable');
ok(verifierLettres('soixante-dix-mille-huit-cent', 70800).code === 'accord', 'accord de cent');
ok(!verifierLettres('sept-mille-six-cent-trois', 7604).ok, 'faux');

// ── 2. Boulier : relu dans le dessin (position des boules), comme un élève ──
function relire(svg) {
  const B = [...svg.matchAll(/class="bd" x="([\d.]+)" y="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]), X = [...new Set(B.map((b) => b[0]))].sort((a, b) => a - b);
  return X.reduce((s, x) => { const Y = B.filter((b) => b[0] === x).map((b) => b[1]).sort((a, b) => a - b); // barre de 76 à 88
    let h = 0, b = 0; for (let y = 59; Y.includes(y); y -= 16) h++; for (let y = 90; Y.includes(y); y += 16) b++;
    if (h === 2 && !Y.includes(43)) h = 1; ok(Y.length === 7, '7 boules par tige'); if (b > 5) b = 5;
    const bas = Y.filter((y) => y > 88); b = 0; while (bas[b] === 90 + 16 * b) b++; return s * 10 + h * 5 + b; }, 0);
}
for (let i = 0; i < 3000; i++) { const x = R(2) ? R(1000000) : R(1000000000); ok(relire(boulierSvg({ cols: colsDe(x) })) === x, `boulier ${x}`); ok(valeurDe(colsDe(x)) === BigInt(x), `cols ${x}`); }

// ── 3. Cartons, étiquettes, décompositions ──
for (let i = 0; i < 3000; i++) {
  const x = R(1000000000), num = (s) => Number(s.replace(/\D/g, ''));
  ok(tasDe(x).reduce((s, [v, k]) => s + Number(v) * k, 0) === x, `tas ${x}`);
  ok([...rep({ t: 'cartons', tas: tasDe(x) }).matchAll(/class="carton"[^>]*>([^<]+)</g)].reduce((s, m) => s + num(m[1]), 0) === x, `cartons dessinés ${x}`);
  ok(groupesDe(x).reduce((s, [k, r]) => s + k * 10 ** r, 0) === x, `groupes ${x}`);
  ok(additive(x).split('+').reduce((s, t) => s + num(t), 0) === x, `additive ${x}`);
  ok(multiplicative(x).split('+').reduce((s, t) => { const [a, b] = t.split('×').map(num); return s + a * b; }, 0) === x, `multiplicative ${x}`);
}

// ── 4. Exercices : fabrique au hasard + leçons ──
const champ = (P, id) => P.champs.find((c) => c.id === id);
function controle(P, v, nom) {
  ok(P.v === String(v), `${nom} valeur ${P.v} ≠ ${v}`);
  const h = correctionHtml(P) + enonceHtml(P) + champsHtml(P) + framesOf(P).map((f) => f.html).join('');
const mauvais = h.match(/undefined|NaN|\[object|null/); ok(!mauvais, `${nom} : texte invalide ${mauvais ? h.slice(mauvais.index - 30, mauvais.index + 30) : ''}`);
  ok(/class="(tnum|abacus)/.test(correctionHtml(P)), `${nom} : la correction contient une représentation`);
  ok(P.etapes.every((e) => e.vues.length && e.titre), `${nom} étapes`);
  for (const c of P.champs) {
    const bon = c.type === 'nombre' ? Number(c.rep).toLocaleString('fr-FR') : c.type === 'lettres' ? enLettres(c.rep) : c.type === 'cases' ? [...c.rep].join('|') : colsDe(c.rep);
    ok(verifierChamp(P, c, bon).ok, `${nom} : bonne réponse acceptée (${c.id})`);
  }
  for (const p of P.pieges) ok(p.val !== champ(P, p.id).rep && verifierChamp(P, champ(P, p.id), p.val).code === 'piege', `${nom} piège ${p.msg}`);
}
const million = (P, v, nom) => { controle(P, v, nom); const c9 = champ(P, 'c9').rep, cm = Number(champ(P, 'cm').rep); ok(v + cm === 1000000, `${nom} : ${v} + ${cm}`); ok([...String(v).padStart(6, '0')].every((d, i) => Number(d) + Number(c9[i]) === 9), `${nom} : compléments à 9`); ok(Number(c9) + 1 === cm, `${nom} +1`); };
for (let i = 0; i < 2000; i++) {
  const x = 1 + R(999999); controle(lireBoulier(x), x, `lire ${x}`); controle(representerBoulier(x), x, `représenter ${x}`); controle(ecrireNombre({ boulier: x }), x, `écrire ${x}`); million(completerMillion({ nombre: x }), x, `million ${x}`);
  const a = 10 + R(900), b = 1 + R(99); controle(ecrireNombre({ etiquettes: [[a, 2], [b, 0]] }), a * 100 + b, `étiquettes ${a} ${b}`);
  const m = 10 + R(60), c = 1 + R(9); controle(ecrireNombre({ cartons: [[1000, m], [10, c]] }), m * 1000 + c * 10, `cartons ${m} ${c}`);
}
const ATT = { 0: { ex: [5170, 760734, 7604], jo: [4459, 8019, 833454, 3065, 7402, 2830] }, 1: { ex: [333443, 427391, 263913, 70800, 3450, 45612], jo: [30661, 27615, 408092] }, 2: { ex: [733456, 789546, 263913, 7800, 3450], jo: [345678, 128963, 509284, 999999, 0] } };
for (const [k, A] of Object.entries(ATT)) {
  const C = LECONS[k], f = k === '2' ? million : controle;
  ok(C.exemples.length === A.ex.length && C.jouer.length === A.jo.length, `leçon ${k} : nombre d'exemples et d'exercices`);
  C.exemples.forEach((P, i) => f(P, A.ex[i], `leçon ${k} exemple ${i}`)); C.jouer.forEach((P, i) => f(P, A.jo[i], `leçon ${k} à toi ${i}`));
  ok(existsSync(new URL(`../public/assets/img/${C.mascotte}.jpg`, import.meta.url)), `mascotte ${k}`);
  for (const P of C.exemples) for (const e of P.etapes) if (e.diapo) ok(existsSync(new URL(`../public/assets/img/diapo-${e.diapo}.jpg`, import.meta.url)), `diapo ${e.diapo}`);
}
// résultats imprimés dans les sources (leçon 02 et diapositives)
for (const [v, c] of [[733456, 266544], [789546, 210454], [263913, 736087], [7800, 992200], [3450, 996550]]) ok(champ(completerMillion({ nombre: v }), 'cm').rep === String(c), `source : ${v} → ${c}`);

// ── 5. Fractions ──
for (let i = 0; i < 6000; i++) {
  const [a, d] = F.genFraction(() => R(1000000) / 1000000, 1 + (i % 3));
  ok(a > 0 && a % d !== 0 && (i % 3 === 0 ? a < d : i % 3 === 1 ? a > d : true), `fraction générée ${a}/${d}`);
  const { e, r } = F.decomposer(a, d); ok(e * d + r === a && r < d, `décomposer ${a}/${d}`);
  for (const [x, y] of F.egales(a, d)) ok(x * d === y * a, `${a}/${d} = ${x}/${y}`);
  const D = F.decimale(a, d); if (D) ok(Math.abs(Number(D.replace(',', '.')) - a / d) < 1e-12, `décimale ${a}/${d} = ${D}`); else ok((a * 1000) % d !== 0, `pas de décimale ${a}/${d}`);
  ok((F.bandesSvg(a, d).match(/fill="#e57373"/g) || []).length === a, `bandes ${a}/${d}`);
  ok(F.ecritures(a, d).length === 5 && !/undefined|NaN/.test(JSON.stringify(F.ecritures(a, d))), `écritures ${a}/${d}`);
}
for (const [a, d, t] of [[1, 2, 'un demi'], [2, 3, 'deux tiers'], [5, 4, 'cinq quarts'], [3, 5, 'trois cinquièmes'], [5, 9, 'cinq neuvièmes'], [7, 100, 'sept centièmes'], [3, 1000, 'trois millièmes'], [4, 11, 'quatre onzièmes']]) ok(F.fracLettres(a, d) === t, F.fracLettres(a, d));

// ── 5 bis. Saisies réelles d'élèves (une réponse juste ne doit jamais être comptée fausse) ──
for (const C of Object.values(LECONS)) for (const P of C.jouer) for (const c of P.champs.filter((x) => x.type === 'lettres' || x.type === 'nombre')) {
  const t = enLettres(c.rep), n0 = (+c.rep);
  const S = c.type === 'lettres' ? [t, t.toUpperCase(), t[0].toUpperCase() + t.slice(1), t.replace(/-/g, '−'), t.replace(/-/g, '—'), t.replace(/-/g, '‑'), t.replace(/-/g, ' - '), t.replace(/-/g, '_'), t.replace('-', '--'), t + '.', t + ' .', ' ' + t + '  ', t.normalize('NFD'), t + '\u200b', t + '-', t.replace('zéro', 'zero')]
    : c.type === 'nombre' ? [String(n0), n0.toLocaleString('fr-FR'), n0.toLocaleString('de-DE'), n0.toLocaleString('en-US'), ` ${n0} `, `${n0}.`, `= ${n0}`, String(n0).padStart(6, '0'), n0.toLocaleString('fr-FR').replace(/\s/g, '\u2009')] : [];
  for (const x of S) ok(verifierChamp(P, c, x).ok, `saisie juste refusée : ${JSON.stringify(x)}`);
}
// ── 5 ter. Générateur : champ numérique cible, zéros, étiquettes et cartons ──
const rr = () => R(1000000) / 1000000;
for (const b of G.BORNES) for (const z of Object.keys(G.ZEROS)) {
  const vus = new Set(); let plein = 0;
  for (let i = 0; i < 1500; i++) {
    const v = G.genNombre(rr, b, z), t = String(v); vus.add(t); if (t.length === String(b).length - 1) plein++;
    ok(v > 0n && v < BigInt(b), `${v} < ${b}`); if (b === 1000000000) ok(v >= 1000000n, `champ des millions ${v}`);
    if (z === 'avec' && t.length > 1) ok(t.includes('0'), `${v} avec zéro`); if (z === 'sans') ok(!t.includes('0'), `${v} sans zéro`);
    for (const f of ['range', 'melange', 'echange']) for (const m of [999, 40]) { const g = G.grouper(rr, v, f, m); ok(G.somme(g) === v && g.every((x) => x[0] > 0 && x[0] <= m), `grouper ${v} ${f}`); }
  }
  ok(vus.size >= Math.min(40, b === 10 || (b === 100 && z === 'avec') ? 9 : 40), `variété ${b} ${z}`); if (b > 10 && b < 1e9) ok(plein > 900, `proche de la cible ${b}`);
}
{ let e = 0; for (let i = 0; i < 400; i++) if (G.grouper(rr, G.genNombre(rr, 100000), 'echange').some((x) => x[0] >= 10)) e++; ok(e >= 396, `échanges ${e}`); }
// ── 6. Structure, sécurité ──
ok(NOTIONS.length === 15 && NOTIONS.every((x, i) => x.n === i), '15 chapitres, 0 à 14');
ok(RESSOURCES.every((r) => /^https:/.test(r.url) && !/utm_|[?&]si=/.test(r.url)), 'liens https sans suivi');
const gi = readFileSync(new URL('../.gitignore', import.meta.url), 'utf8'); ok(['prive/', 'dist/', '__pycache__/'].every((x) => gi.split('\n').includes(x)), '.gitignore');
const tout = execSync('cat public/index.html public/css/style.css $(find public/js -name "*.js")', { cwd: new URL('..', import.meta.url), maxBuffer: 1e8 }).toString();
ok(!/googleapis|gstatic/.test(tout), 'polices locales'); ok(!/exercices\.mjs|manuel\.pdf/.test(tout), 'rien du dossier prive/');
console.log(ko ? `✗ ${ko} échec(s) sur ${n}` : `✓ étape 1 : ${n} vérifications réussies, 0 échec`); process.exit(ko ? 1 : 0);
