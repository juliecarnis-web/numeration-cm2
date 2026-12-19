// Exercices du manuel (espace enseignant) : du support relevé dans le manuel à l'exercice complet (énoncé, représentation, correction pas à pas).
import { lireBoulier, ecrireNombre, completerMillion } from './fabrique.js';
import { encadrerMille, decomposer, placerFraction, calculer, calculerDiff, fracVersDec, decVersFrac, sommeVersDec, decomposerDec, formeDecimale, lireAbscisse, ranger, encadrer, intercaler, approcher } from './fabrique2.js';
import { md } from './texte.js';
import { rep } from '../rep/index.js';
import { grp } from '../rep/rangs.js';

export const MAX_N = 139, MAX_CH = 13; // le manuel numérote ses exercices de 00 à 139
/** Chapitre d'un numéro : « 07 » → 0, « 25 » → 2, « 104 » → 10. */
export const chapOf = (n) => (String(n).length > 2 ? String(n).slice(0, -1) : String(n)[0]);
const deux = (k) => String(k).padStart(2, '0');

/** « 00, 13, 25 », « 20-25 », « ch1 », « 104 ». later : numéros du manuel pas encore dans l'espace ; unknown : numéros qui n'existent pas. */
export function parseSelection(text, all) {
  const nums = all.map((e) => e.n), list = [], unknown = [], later = [], mets = (L, x) => { if (!L.includes(x)) L.push(x); };
  const add = (k) => { const n = deux(k); mets(nums.includes(n) ? list : k <= MAX_N ? later : unknown, n); };
  for (const raw of String(text).replace(/(\d)\s*(?:[-–—]|\sà\s)\s*(\d)/gi, '$1-$2').split(/[\s,;]+/).filter(Boolean)) {
    const r = raw.match(/^(\d{1,3})-(\d{1,3})$/), ch = raw.match(/^ch(\d{1,2})$/i);
    if (r) { const [a, b] = [Number(r[1]), Number(r[2])].sort((x, y) => x - y); for (let k = a; k <= Math.min(b, MAX_N); k++) add(k); if (b > MAX_N) mets(unknown, r[2]); }
    else if (ch) { const L = nums.filter((n) => Number(chapOf(n)) === Number(ch[1])); if (L.length) L.forEach((n) => mets(list, n)); else mets(Number(ch[1]) <= MAX_CH ? later : unknown, `chapitre ${Number(ch[1])}`); }
    else if (/^\d{1,3}$/.test(raw)) add(Number(raw)); else mets(unknown, raw);
  }
  return { list, unknown, later };
}

const dz = (d) => ({ 10: 1, 100: 2, 1000: 3 }[d]), DE = { dec: 'Donne l’écriture décimale de :', frac: 'Donne l’écriture fractionnaire de :', decomp: 'Décompose partie entière et partie décimale', forme: 'Écris sous la forme décimale' }, A_LA = ['Encadre à l’unité.', 'Encadre au dixième.', 'Encadre au centième.'];
/** Par type de chapitre : (question, exercice) → [exercice complet, sous-consigne]. */
const FAB = {
  boulier: (it) => [lireBoulier(it.boulier)], // même boulier que le Bonus (10 tiges)
  ecrire: (it) => [ecrireNombre(it)],
  million: (it) => [completerMillion(it)],
  encadrer: (it) => [encadrerMille(it.v)],
  decomposer: (it) => [decomposer(it.v)],
  placer: (it, { droite: d }) => [placerFraction(...it.f, { deb: d.deb, U: d.U, T: d.T })],
  calcul: ({ a, op, b }) => [a[1] === b[1] ? calculer(a[0], b[0], a[1], op) : calculerDiff(...a, ...b, op)],
  formes: (it) => (it.frac ? [fracVersDec(it.frac[0], dz(it.frac[1])), DE.dec] : it.dec ? [decVersFrac(it.dec), DE.frac] : it.somme ? [sommeVersDec(it.somme[0], it.somme[1], dz(it.somme[2])), DE.dec] : it.decomp ? [decomposerDec(it.decomp), DE.decomp] : [formeDecimale(it.forme[0], it.forme[1], dz(it.forme[2])), DE.forme]),
  abscisse: (it) => { const [e, d] = it.x.split(',').map(Number); return [lireAbscisse(String(e), 1, d)]; },
  ranger: (it) => [ranger(it.nombres, it.sens), `Ordre ${it.sens} :`],
  encadrerdec: (it) => (it.entre ? [intercaler(...it.entre), 'Complète avec un nombre qui convient.'] : [encadrer(it.x, it.p), A_LA[it.p]]),
  approcher: (it) => [approcher(it.x)],
};
/** Droite commune à a), b), c) (chapitres 5 et 10), large : pour toute la largeur de l'écran ou de la feuille. */
export function droiteCommune(ex, corrige = false) {
  const D = ex.droite; if (!D) return null;
  const pts = ex.items.map((it, k) => (it.x ? { k: Math.round(Number(it.x.replace(',', '.')) * D.T) - D.deb * D.T, croix: true, txt: corrige ? `${'abc'[k]} : ${it.x}` : 'abc'[k] } : corrige ? { k: (it.f[0] * D.T) / it.f[1] - D.deb * D.T, frac: it.f } : null)).filter(Boolean);
  return { t: 'ligne', large: 1000, nb: D.U * D.T, par: D.T, coupe: D.deb > 0, labs: Array.from({ length: D.U + 1 }, (_, i) => String(D.deb + i)), pts };
}
/** Les questions d'un exercice : [{ lettre ('' s'il n'y en a qu'une), P, cons, aide, enonce }]. */
export function construire(ex, chapitre) {
  return ex.items.map((it, k) => {
    const [P0, cons = ''] = FAB[chapitre.type](it, ex), lettre = ex.items.length > 1 ? 'abcdefgh'[k] : '', P = { ...P0, ch: Number(chapOf(ex.n)), consigne: chapitre.consigne };
    const fig = it.txt ? `<p class="ptxt">${md(it.txt.replace(/(\d) (?=[a-zé])/g, '$1 '))}</p>` : chapitre.type === 'abscisse' ? `<p class="exo-nb">point ${lettre}</p>` : P.expr ? `<p class="exo-nb">${md(P.expr)}</p>` : P.support ? rep(P.support) : `<p class="exo-nb">${grp(P.nombre)}</p>`;
    return { lettre, P, cons, enonce: `${cons ? `<p class="psous">${md(cons)}</p>` : ''}${fig}${it.aide ? `<p class="exo-nb paide">${md(it.aide)}</p>` : ''}` };
  });
}
/** Ce que contient un exercice, pour les listes (sans donner de réponse). */
export const apercu = (ex) => { const L = ex.items.map((it) => (it.txt ? 'texte' : it.boulier !== undefined ? 'boulier' : it.cartons ? 'cartons' : it.compteur !== undefined ? 'compteur' : '')).filter((x, i, a) => x && a.indexOf(x) === i); return L.length ? L.join(', ') : ex.items.length > 1 ? `${ex.items.length} questions` : '1 question'; };
