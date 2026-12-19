// Fabrique d'exercices des chapitres 3 à 13 : énoncé, réponses, pièges, solution pas à pas avec la représentation.
// Les titres des étapes et les phrases suivent les mémos LECONS_NUM. Utilisée par les générateurs (S'entraîner, TNI) et par les corrections du manuel.
import { grp, P as PU, chiffre, longueur } from '../rep/rangs.js';
import { enLettres, classes } from '../rep/lettres.js';
import { additive, multiplicative } from '../rep/materiel.js';
import { simplifier, pgcd } from '../rep/fraction.js';
import { remarques } from './fabrique.js';
import { M, D, E6, nbDec, NOMD, nomD } from './dec.js';

const F = (n, d) => `{{${n}/${d}}}`;
const s = (n) => (n > 1 ? 's' : '');
const maj = (t) => t[0].toUpperCase() + t.slice(1);
const ppcm = (a, b) => (a * b) / pgcd(a, b);

// ───────────── 3 : écrire en lettres, encadrer entre deux dizaines de mille ─────────────
export function encadrerMille(v0, o = {}) {
  const v = BigInt(v0), exact = v % 10000n === 0n, inf = v - (v % 10000n), sup = inf + 10000n, // nombre exact : il est sa propre borne inférieure
    dm = chiffre(v, 4), G = grp;
  return {
    v: String(v), type: 'encadrer', consigne: 'Écris le nombre en lettres, puis encadre-le entre la dizaine de mille inférieure et la dizaine de mille supérieure.', nombre: String(v),
    champs: [{ id: 'le', type: 'lettres', label: 'En lettres', rep: String(v) }, { id: 'en', type: 'encadre', label: 'Encadrement', milieu: G(v), rep: [G(inf), G(sup)], exact, a: 'entre deux dizaines de mille qui se suivent' }],
    indice: 'Je repère le chiffre des dizaines de mille (dans la classe des mille). Les quatre chiffres à sa droite deviennent des zéros.', pieges: [],
    etapes: [
      { titre: 'J’écris le nombre en lettres', vues: [['Je lis la classe des millions, puis celle des mille, puis celle des unités simples.', { t: 'tableau', rangs: 9, lignes: [{ v }] }, classes(v).map((c) => `${G(c.n)} → ${c.txt}`).join(' ; '), { rep: enLettres(v) }, ...remarques(v)]] },
      { titre: 'Je repère la dizaine de mille', vues: [[`Le chiffre des dizaines de mille est **${dm}** (dans la classe des mille).`, { t: 'tableau', rangs: 9, tige: 4, lignes: [{ v }] }]] },
      { titre: 'Je trouve la dizaine de mille inférieure', vues: [[v % 10000n ? 'Je garde les chiffres jusqu’aux dizaines de mille. Les quatre chiffres suivants deviennent des zéros.' : `${G(v)} est déjà une dizaine de mille : c’est la borne inférieure.`, `La dizaine de mille inférieure est **${G(inf)}**.`]] },
      { titre: 'J’ajoute 10 000 pour obtenir la dizaine de mille supérieure', vues: [[`${G(inf)} + 10 000 = **${G(sup)}**`]] },
      { titre: 'J’écris l’encadrement', vues: [[{ t: 'ligne', nb: 10, par: 10, coupe: true, labs: [G(inf), G(sup)], pts: [{ k: Number(v - inf) / 1000, txt: exact ? '' : G(v) }] }, { rep: `${G(inf)} ${exact ? '=' : '<'} **${G(v)}** < ${G(sup)}` }]] },
    ], ...o,
  };
}

// ───────────── 4 : décomposer, recomposer ─────────────
const tabD = (v) => ({ t: 'tableau', rangs: longueur(v) > 6 ? 9 : 6, lignes: [{ v }] });
export function decomposer(v0, o = {}) {
  const v = BigInt(v0);
  return {
    v: String(v), type: 'decomposer', consigne: 'Fais la décomposition additive et multiplicative de :', nombre: String(v),
    champs: [{ id: 'ad', type: 'decomp', forme: 'a', label: 'Décomposition additive', rep: String(v) }, { id: 'mu', type: 'decomp', forme: 'm', label: 'Décomposition multiplicative', rep: String(v) }],
    indice: 'Je repère la valeur de chaque chiffre dans le tableau. Les chiffres 0 ne changent rien à la décomposition.', pieges: [],
    etapes: [
      { titre: 'Je repère la valeur de chaque chiffre', vues: [[tabD(v)]] },
      { titre: 'Décomposition additive', vues: [['J’écris la somme des valeurs de chaque chiffre.', { t: 'superpose', v }, { rep: `${grp(v)} = ${additive(v)}` }]] },
      { titre: 'Décomposition multiplicative', vues: [['Je multiplie chaque chiffre par sa valeur de position.', { rep: `${grp(v)} = ${multiplicative(v)}` }, ...(/0/.test(String(v)) ? ['Les chiffres 0 ne changent rien à la décomposition : je peux les omettre.'] : [])]] },
    ], ...o,
  };
}
/** termes : [[chiffre, rang], …] dans l'ordre affiché. */
export function recomposer(termes, o = {}) {
  const v = termes.reduce((a, [n, r]) => a + BigInt(n) * PU(r), 0n);
  return {
    v: String(v), type: 'recomposer', consigne: 'Écris le nombre qui correspond à cette décomposition.', expr: termes.map(([n, r]) => `(${n} × ${grp(PU(r))})`).join(' + '),
    champs: [{ id: 'nb', type: 'nombre', label: 'Nombre', rep: String(v) }],
    indice: 'Je place chaque chiffre dans son rang dans le tableau. Un rang vide s’écrit 0.',
    pieges: [{ id: 'nb', val: termes.map((t) => t[0]).join(''), msg: 'Place chaque chiffre dans son rang : les rangs vides s’écrivent avec un 0.' }].filter((p) => p.val !== String(v)),
    etapes: [
      { titre: 'Je calcule la valeur de chaque terme', vues: [[termes.map(([n, r]) => `${n} × ${grp(PU(r))} = ${grp(BigInt(n) * PU(r))}`).join(' ; ')]] },
      { titre: 'Je place chaque chiffre dans son rang', vues: [[tabD(v), 'J’écris un 0 dans chaque rang vide.']] },
      { titre: 'J’écris le nombre', vues: [[{ rep: `**${grp(v)}**` }]] },
    ], ...o,
  };
}

// ───────────── 5 : les fractions sur la droite graduée (T : graduations par unité, multiple de d) ─────────────
/** Droite de deb à deb + U, T parts par unité ; les points sont repérés depuis 0. */
const axe = (U, T, pts = [], deb = 0) => ({ t: 'ligne', nb: U * T, par: T, coupe: deb > 0, labs: Array.from({ length: U + 1 }, (_, i) => String(deb + i)), pts: pts.map((p) => ({ ...p, k: p.k - deb * T })) });
const position = (n, d) => (n % d === 0 ? `${F(n, d)} = ${n / d} : la fraction est égale à un entier.` : n < d ? `${F(n, d)} est plus petite que 1.` : `${F(n, d)} est plus grande que 1 : elle est entre ${Math.floor(n / d)} et ${Math.floor(n / d) + 1}.`);
export function placerFraction(n, d, { U = Math.floor(n / d) + 1, T = d, deb = 0, ...o } = {}) {
  const k = (n * T) / d, q = T / d;
  return {
    type: 'placer', consigne: 'Place la fraction là où il convient sur la demi-droite graduée.', expr: F(n, d),
    champs: [{ id: 'gr', type: 'graduation', label: 'Je place la fraction.', ligne: axe(U, T, [], deb), rep: k - deb * T, txt: `${k}${k === 1 ? 're' : 'e'} graduation depuis 0` }],
    indice: 'Le dénominateur indique en combien de parts égales l’unité est partagée. Le numérateur indique combien de parts je compte depuis 0.',
    pieges: [...(q > 1 && n <= U * T ? [{ id: 'gr', val: n, msg: `Ici, l’unité est partagée en ${T} parts égales, pas en ${d}.` }] : []), ...(n > d && n % d && (n % d) * q !== k ? [{ id: 'gr', val: (n % d) * q, msg: 'Je compte les graduations depuis 0, pas depuis un autre entier.' }] : [])].filter((p) => p.val !== k),
    etapes: [
      { titre: 'Je regarde le dénominateur', vues: [[`Le dénominateur est ${d} : il faut partager l’unité en ${d} parts égales.`, ...(q > 1 ? [`Ici, l’unité est partagée en ${T} parts : ${F(1, d)} = ${F(q, T)}, donc une part vaut ${q} graduations.`] : [`Chaque graduation vaut ${F(1, d)}.`]), axe(U, T, [], deb)]] },
      { titre: deb ? `Je compte les graduations après ${deb}` : 'Je compte les graduations depuis 0', vues: [[deb ? `La droite commence à ${deb}, c’est-à-dire à ${F(deb * d, d)}. Il reste ${n} − ${deb * d} = ${n - deb * d} graduation${s(n - deb * d)} à compter après ${deb}.` : q > 1 ? `${F(n, d)} = ${F(k, T)} : je compte ${k} graduations depuis 0.` : `Le numérateur est ${n} : je compte ${n} graduation${s(n)} depuis 0.`]] },
      { titre: 'Je place la fraction', vues: [[axe(U, T, [{ k, frac: [n, d] }], deb), position(n, d), { t: 'bandes', n, d }]] },
    ], ...o,
  };
}
export function lireFraction(n, d, { U = Math.floor(n / d) + 1, ...o } = {}) {
  return {
    type: 'lire', consigne: 'Écris la fraction qui correspond au point.', support: axe(U, d, [{ k: n, croix: true }]),
    champs: [{ id: 'fr', type: 'fraction', label: 'Fraction', rep: [n, d] }],
    indice: 'Je compte les parts dans une seule unité : c’est le dénominateur. Puis je compte les graduations depuis 0 : c’est le numérateur.',
    pieges: [{ id: 'fr', val: `${n}/${U * d}`, msg: 'Le dénominateur indique les parts d’une seule unité, pas celles de toute la droite.' }, { id: 'fr', val: `${n}/${d + 1}`, msg: 'Pour le dénominateur, je compte les parts (les intervalles), pas les traits.' }, ...(n > d && n % d ? [{ id: 'fr', val: `${n % d}/${d}`, msg: 'Je compte les graduations depuis 0, pas depuis l’entier précédent.' }] : [])].filter((p) => p.val !== `${n}/${d}`),
    etapes: [
      { titre: 'Je regarde en combien de parts l’unité est partagée', vues: [[`Entre 0 et 1, il y a ${d} parts égales : le dénominateur est **${d}**.`]] },
      { titre: 'Je compte les graduations depuis 0', vues: [[`Je compte ${n} graduation${s(n)} : le numérateur est **${n}**.`]] },
      { titre: 'J’écris la fraction', vues: [[axe(U, d, [{ k: n, frac: [n, d] }]), { rep: F(n, d) }, position(n, d), { t: 'bandes', n, d }]] },
    ], ...o,
  };
}

// ───────────── 6 et 7 : calculer avec les fractions ─────────────
function resultat(r, d) {
  const [a, b] = simplifier(r, d), L = [];
  if (r % d === 0) return [{ rep: `${F(r, d)} = **${r / d}**` }];
  if (r > d) { const e = Math.floor(r / d); L.push(`Je transforme : ${F(r, d)} = ${F(e * d, d)} + ${F(r % d, d)} = ${e} + ${F(r % d, d)}`); }
  if (b !== d) L.push(`Je simplifie : je divise ${r} et ${d} par ${r / a}, donc ${F(r, d)} = ${F(a, b)}`);
  if (!L.length) L.push(`${F(r, d)} est plus petite que 1 et ne se simplifie pas.`);
  return [...L, { rep: `Résultat : ${F(r, d)}${b !== d ? ` = ${F(a, b)}` : ''}` }];
}
export function calculer(a, b, d, op, { ef = false, ...o } = {}) {
  const r = op === '+' ? a + b : a - b, S = op === '+' ? '+' : '−', E = Math.floor(r / d), avecEf = ef && r > d && r % d;
  return {
    type: op === '+' ? 'somme' : 'difference', consigne: 'Calcule en détaillant les étapes.', expr: `${F(a, d)} ${S} ${F(b, d)}`,
    champs: [{ id: 'fr', type: 'fraction', label: 'Résultat', rep: [r, d], simple: simplifier(r, d) }, ...(avecEf ? [{ id: 'ef', type: 'entfrac', label: 'J’écris le résultat sous la forme : entier + fraction', rep: [E, r % d, d] }] : [])],
    indice: `Les parts ont la même taille : je garde le dénominateur ${d} et ${op === '+' ? 'j’additionne' : 'je soustrais'} les numérateurs.`,
    pieges: [{ id: 'fr', val: op === '+' ? `${r}/${2 * d}` : `${a + b}/${d}`, msg: op === '+' ? 'Le dénominateur ne change pas, car les parts ont toutes la même taille.' : 'C’est une soustraction : je soustrais les numérateurs.' }, ...(op === '+' && a !== b ? [{ id: 'fr', val: `${Math.abs(a - b)}/${d}`, msg: 'C’est une addition : j’additionne les numérateurs.' }] : [])],
    etapes: [
      { titre: 'Je vérifie que les dénominateurs sont identiques', vues: [[`Les deux dénominateurs sont ${d}.`]] },
      { titre: 'Je garde le même dénominateur', vues: [[`Le ${d} ne change pas : {{${a} ${S} ${b}/${d}}}`]] },
      { titre: op === '+' ? 'J’additionne les numérateurs' : 'Je soustrais les numérateurs', vues: [[{ t: 'bop', a, b, d, op }, `${a} ${S} ${b} = ${r}, donc ${F(a, d)} ${S} ${F(b, d)} = ${F(r, d)}`]] },
      { titre: 'Je simplifie ou je transforme le résultat si nécessaire', vues: [resultat(r, d)] },
    ], ...o,
  };
}
export function calculerDiff(a, d1, b, d2, op, o = {}) {
  const K = ppcm(d1, d2), k1 = K / d1, k2 = K / d2, A = a * k1, B = b * k2, r = op === '+' ? A + B : A - B, S = op === '+' ? '+' : '−', brut = op === '+' ? a + b : a - b;
  const mult = (d) => Array.from({ length: K / d }, (_, i) => d * (i + 1)).join(', ');
  const tr = (n, d, k) => (k === 1 ? `L’autre fraction ne change pas : ${F(n, d)}` : `${F(n, d)} = {{${n} × ${k}/${d} × ${k}}} = ${F(n * k, K)}`);
  const L = k1 === 1 ? [tr(b, d2, k2), tr(a, d1, k1)] : [tr(a, d1, k1), tr(b, d2, k2)], [n0, d0, k0] = k1 === 1 ? [b, d2, k2] : [a, d1, k1];
  return {
    type: op === '+' ? 'somme' : 'difference', consigne: 'Calcule en détaillant les étapes.', expr: `${F(a, d1)} ${S} ${F(b, d2)}`,
    champs: [{ id: 'dc', type: 'nombre', label: 'Dénominateur commun', rep: String(K), commun: [d1, d2] }, { id: 'fr', type: 'fraction', label: 'Résultat', rep: [r, K], simple: simplifier(r, K) }],
    indice: `Avant de calculer, les fractions doivent avoir le même dénominateur. Je cherche un nombre qui est dans la table de ${d1} et dans la table de ${d2}.`,
    pieges: [...(op === '+' ? [{ id: 'fr', val: `${a + b}/${d1 + d2}`, msg: 'Je n’additionne pas les dénominateurs : je cherche un dénominateur commun.' }] : []), ...(brut > 0 ? [{ id: 'fr', val: `${brut}/${K}`, msg: 'Tu as changé le dénominateur sans multiplier le numérateur par le même nombre.' }] : [])].filter((p) => { const [x, y] = p.val.split('/').map(Number); return x * K !== r * y; }),
    etapes: [
      { titre: 'Je cherche un dénominateur commun', vues: [[k1 === 1 || k2 === 1 ? `${d0} × ${k0} = ${K}` : `Multiples de ${d1} : ${mult(d1)} ; Multiples de ${d2} : ${mult(d2)}`, `Le plus petit dénominateur commun est **${K}**.`]] },
      { titre: 'Je transforme les fractions', vues: [[...L, { figs: [{ t: 'bandes', n: n0, d: d0 }, { t: 'bandes', n: n0 * k0, d: K }] }, `Je partage chaque part en ${k0}, la quantité coloriée ne change pas.`]] },
      { titre: 'Je calcule', vues: [[{ t: 'bop', a: A, b: B, d: K, op }, `${F(A, K)} ${S} ${F(B, K)} = ${F(r, K)}`]] },
      { titre: 'Je simplifie si c’est possible', vues: [resultat(r, K)] },
    ], ...o,
  };
}

// ───────────── 8 et 9 : écriture décimale, écriture fractionnaire ─────────────
const DEN = [1, 10, 100, 1000, 10000];
const quoi = (k) => `${k} chiffre${s(k)} après la virgule`;
function figDec(x) { // tableau, et carrés de 100 cases jusqu'aux centièmes
  const m = M(x), k = nbDec(x), L = [{ t: 'tabdec', mini: Math.max(2, k), lignes: [{ v: x }] }];
  if (k <= 2) L.push({ t: 'carres', ent: Number(m / E6), cent: Number((m % E6) / 10000n) });
  return L;
}
const virgule = (id, n, k, txt) => [k - 1, k + 1].filter((j) => j >= 0 && j <= 6).map((j) => ({ id, val: D(BigInt(n) * 10n ** BigInt(6 - j)), msg: txt }));
export function fracVersDec(n, k, o = {}) {
  const m = BigInt(n) * 10n ** BigInt(6 - k), x = D(m, k), e = m / E6, r = Number(BigInt(n) % BigInt(DEN[k]));
  return {
    type: 'frac-dec', consigne: 'Donne l’écriture décimale de :', expr: F(n, DEN[k]),
    champs: [{ id: 'de', type: 'decimal', label: 'Écriture décimale', rep: x }], indice: `Je regarde le dénominateur : ${grp(DEN[k])} → ${quoi(k)}.`,
    pieges: virgule('de', n, k, `Je regarde le dénominateur : ${grp(DEN[k])} → ${quoi(k)}.`).filter((p) => M(p.val) !== m),
    etapes: [
      { titre: 'Je regarde le dénominateur', vues: [[`${grp(DEN[k])} → ${quoi(k)}. La fraction se lit « ${nomD(n, k)} ».`]] },
      { titre: 'J’écris le nombre décimal', vues: [[`${nomD(n, k)} = ${e ? `${nomD(Number(e), 0)} et ` : '0 unité et '}${nomD(r, k)}`, ...figDec(x), { rep: `${F(n, DEN[k])} = **${x}**` }, 'Le nombre ne change pas, seule son écriture change.']] },
    ], ...o,
  };
}
export function decVersFrac(x, o = {}) {
  const k = nbDec(x), n = Number(x.replace(/[\s ,]/g, ''));
  return {
    type: 'dec-frac', consigne: 'Donne l’écriture fractionnaire de :', expr: x,
    champs: [{ id: 'fr', type: 'fraction', label: 'Fraction décimale', rep: [n, DEN[k]] }], indice: `Je compte les chiffres après la virgule : ${k} chiffre${s(k)} → dénominateur ${grp(DEN[k])}.`,
    pieges: [k - 1, k + 1].filter((j) => j >= 1 && j <= 4).map((j) => ({ id: 'fr', val: `${n}/${DEN[j]}`, msg: `Je compte les chiffres après la virgule : il y en a ${k}, donc le dénominateur est ${grp(DEN[k])}.` })),
    etapes: [
      { titre: 'Je compte les chiffres après la virgule', vues: [[`Dans ${x}, il y a ${quoi(k)} → dénominateur ${grp(DEN[k])}.`, ...figDec(x)]] },
      { titre: 'J’écris la fraction décimale', vues: [[`J’écris tous les chiffres au numérateur, sans la virgule : ${x} = ${nomD(n, k)}.`, { rep: `${x} = ${F(n, DEN[k])}` }, 'Le nombre ne change pas, seule son écriture change.']] },
    ], ...o,
  };
}
export function sommeVersDec(e, n, k, o = {}) {
  const m = BigInt(e) * E6 + BigInt(n) * 10n ** BigInt(6 - k), x = D(m, k), dec = String(n).padStart(k, '0');
  const colle = `${e},${n}`;
  return {
    type: 'somme-dec', consigne: 'Donne l’écriture décimale de :', expr: `${grp(e)} + ${F(n, DEN[k])}`,
    champs: [{ id: 'de', type: 'decimal', label: 'Écriture décimale', rep: x }], indice: `J’écris l’entier, puis la partie décimale : ${grp(DEN[k])} → ${quoi(k)}.`,
    pieges: M(colle) !== m ? [{ id: 'de', val: colle, msg: `${maj(nomD(n, k))} s’écri${n > 1 ? 'vent' : 't'} avec ${quoi(k)} : ${dec}.` }] : [],
    etapes: [
      { titre: 'J’écris l’entier', vues: [[`La partie entière est **${grp(e)}** : je l’écris avant la virgule.`]] },
      { titre: 'J’écris la partie décimale', vues: [[`${maj(nomD(n, k))} : ${grp(DEN[k])} → ${quoi(k)}, j’écris **${dec}**.`, ...figDec(x), { rep: `${grp(e)} + ${F(n, DEN[k])} = **${x}**` }]] },
    ], ...o,
  };
}
function cubesDe(x) { const m = M(x); return nbDec(x) <= 2 ? [{ t: 'cubesdec', ent: Number(m / E6), dix: Number((m / 100000n) % 10n), cen: Number((m / 10000n) % 10n) }] : []; }
export function decomposerDec(x, o = {}) {
  const k = nbDec(x), [a, b] = x.replace(/[\s ]/g, '').split(','), e = Number(a), n = Number(b);
  return {
    type: 'decomposer-dec', consigne: 'Décompose partie entière et partie décimale :', expr: x,
    champs: [{ id: 'ef', type: 'entfrac', label: `${x} =`, rep: [e, n, DEN[k]] }], indice: `Je repère la partie entière (avant la virgule), puis la partie décimale : ${k} chiffre${s(k)} → ${NOMD[k]}.`,
    pieges: [k - 1, k + 1].filter((j) => j >= 1 && j <= 4).map((j) => ({ id: 'ef', val: `${e}+${n}/${DEN[j]}`, msg: `Il y a ${quoi(k)} : ce sont des ${NOMD[k]}, le dénominateur est ${grp(DEN[k])}.` })),
    etapes: [
      { titre: 'Je repère la partie entière', vues: [[`C’est le nombre placé avant la virgule : **${grp(e)}**.`]] },
      { titre: 'Je repère la partie décimale', vues: [[`Je regarde les chiffres placés après la virgule : ${k} chiffre${s(k)} → ${NOMD[k]}.`, { t: 'tabdec', mini: 3, lignes: [{ v: x }] }, `Partie décimale : **${nomD(n, k)}**.`, ...cubesDe(x)]] },
      { titre: 'Je décompose le nombre', vues: [['J’écris : partie entière + fraction décimale.', { rep: `${x} = **${grp(e)}** + ${F(n, DEN[k])}` }]] },
    ], ...o,
  };
}
export function formeDecimale(e, n, k, o = {}) {
  const P = sommeVersDec(e, n, k), x = P.champs[0].rep;
  return { ...P, type: 'forme-dec', consigne: 'Écris sous la forme décimale :', etapes: [P.etapes[0], { titre: 'J’écris la partie décimale', vues: [[`${maj(nomD(n, k))} : ${quoi(k)}, j’écris **${String(n).padStart(k, '0')}**.`, { t: 'tabdec', mini: 3, lignes: [{ v: x }] }, ...cubesDe(x)]] }, { titre: 'J’écris le nombre', vues: [[{ rep: `${grp(e)} + ${F(n, DEN[k])} = **${x}**` }]] }], ...o };
}
/** rang : 1 dixièmes, 2 centièmes, 3 millièmes, 0 unités, -1 dizaines, -2 centaines. */
export function chiffreDe(x, rang, o = {}) {
  const [a, b] = x.replace(/[\s ]/g, '').split(','), en = (r) => (r > 0 ? b[r - 1] : a[a.length - 1 + r]), nom = rang > 0 ? NOMD[rang] : ['unités', 'dizaines', 'centaines'][-rang], rep = en(rang);
  const mir = rang > 0 ? (en(-rang) !== undefined ? -rang : null) : rang < 0 ? (b[-rang - 1] !== undefined ? -rang : null) : null, mn = mir === null ? null : mir > 0 ? NOMD[mir] : ['unités', 'dizaines', 'centaines'][-mir];
  return {
    type: 'chiffre', consigne: `Quel est le chiffre des ${nom} dans ce nombre ?`, expr: x,
    champs: [{ id: 'ch', type: 'nombre', label: `Chiffre des ${nom}`, rep }], indice: 'La virgule sépare la partie entière de la partie décimale. Juste après la virgule : dixièmes, centièmes, millièmes.',
    pieges: mir !== null && en(mir) !== rep ? [{ id: 'ch', val: en(mir), msg: `${en(mir)} est le chiffre des ${mn}. Regarde de quel côté de la virgule se trouvent les ${nom}.` }] : [],
    etapes: [
      { titre: 'Je repère la virgule', vues: [['À gauche de la virgule : la partie entière. À droite : la partie décimale.']] },
      { titre: 'Je place le nombre dans le tableau', vues: [[{ t: 'tabdec', mini: 3, lignes: [{ v: x }], hl: rang > 0 ? rang - 1 : null }]] },
      { titre: 'Je lis le chiffre', vues: [[{ rep: `Le chiffre des ${nom} est **${rep}**.` }]] },
    ], ...o,
  };
}

// ───────────── 10 : lire et placer une abscisse. p = 1 : unités partagées en dixièmes ; p = 2 : dixièmes partagés en centièmes ─────────────
const axeD = (deb, nbG, p, pts = []) => { const u = 10n ** BigInt(6 - p); return { t: 'ligne', nb: nbG * 10, par: 10, coupe: deb > 0n, labs: Array.from({ length: nbG + 1 }, (_, i) => D(deb + BigInt(i) * u * 10n)), pts }; };
export function lireAbscisse(deb, nbG, k, p = 1, o = {}) {
  const b = M(deb), u = 10n ** BigInt(6 - p), m = b + BigInt(k) * u, x = D(m, p), N = Number(m / u), g0 = b + BigInt(Math.floor(k / 10)) * u * 10n, dans = k % 10, nom = p === 1 ? 'un dixième' : 'un centième';
  return {
    type: 'abscisse', consigne: 'Donne l’abscisse correspondant au point demandé.', support: axeD(b, nbG, p, [{ k, croix: true }]),
    champs: [{ id: 'de', type: 'decimal', label: 'Nombre décimal', rep: x }, { id: 'fr', type: 'fraction', label: 'Fraction', rep: [N, DEN[p]] }],
    indice: `Je compte les graduations à partir ${p === 1 ? 'de l’entier précédent' : 'du nombre précédent'} : chaque graduation vaut ${nom} (${D(u)}).`,
    pieges: [{ id: 'de', val: D(m + u), msg: 'Tu as compté une graduation de trop : la première graduation après le grand trait compte pour 1.' }, { id: 'de', val: D(m - u), msg: 'Il manque une graduation : la première graduation après le grand trait compte pour 1.' }, ...(g0 ? [{ id: 'de', val: D(BigInt(dans) * u), msg: `N’oublie pas le nombre écrit avant le point : ${D(g0)}.` }, { id: 'fr', val: `${dans}/${DEN[p]}`, msg: `Cette fraction compte seulement depuis ${D(g0)}. Je compte depuis 0.` }] : [])].filter((q) => (q.id === 'de' ? M(q.val) !== m && M(q.val) > 0n : q.val !== `${N}/${DEN[p]}`)),
    etapes: [
      { titre: p === 1 ? 'Je regarde entre quels entiers se trouve le point' : 'Je regarde entre quels nombres se trouve le point', vues: [[`Le point est entre **${D(g0)}** et **${D(g0 + u * 10n)}**.`]] },
      { titre: 'Je compte les graduations', vues: [[`${p === 1 ? 'Chaque unité' : 'Chaque dixième'} est partagé${p === 1 ? 'e' : ''} en 10 parts égales. Chaque graduation vaut ${F(1, DEN[p])} = ${D(u)}.`, { t: 'ligne', nb: 10, par: 10, coupe: g0 > 0n, labs: [D(g0), D(g0 + u * 10n)], bande: [0, dans], pts: [{ k: dans, txt: x }] }]] },
      { titre: 'Je lis le nombre', vues: [[`Le point est placé sur la ${dans}${dans === 1 ? 're' : 'e'} graduation après ${D(g0)}. Son abscisse est **${x}**.`]] },
      { titre: 'J’écris les deux formes', vues: [[axeD(b, nbG, p, [{ k, txt: x }]), { rep: `**${x}** ou ${F(N, DEN[p])}` }]] },
    ], ...o,
  };
}
export function placerDecimal(deb, nbG, k, p = 1, o = {}) {
  const b = M(deb), u = 10n ** BigInt(6 - p), x = D(b + BigInt(k) * u, p), L = lireAbscisse(deb, nbG, k, p), g = Math.floor(k / 10), dans = k % 10, g0 = D(b + BigInt(g) * u * 10n);
  return {
    type: 'placer-dec', consigne: 'Place le nombre sur la demi-droite graduée.', expr: x,
    champs: [{ id: 'gr', type: 'graduation', label: 'Je place le point.', ligne: axeD(b, nbG, p), rep: k, txt: `${dans}${dans === 1 ? 're' : 'e'} graduation après ${g0}` }],
    indice: `${x} est entre ${g0} et ${D(b + BigInt(g + 1) * u * 10n)}. Chaque graduation vaut ${D(u)}.`, pieges: [],
    etapes: [{ titre: L.etapes[0].titre.replace('se trouve le point', 'placer le nombre'), vues: [[`${x} est entre **${g0}** et **${D(b + BigInt(g + 1) * u * 10n)}**.`]] }, L.etapes[1], { titre: 'Je place le nombre', vues: [[`Je place le point sur la ${dans}${dans === 1 ? 're' : 'e'} graduation après ${g0}.`, axeD(b, nbG, p, [{ k, txt: x }])]] }], ...o,
  };
}

// ───────────── 11 : ranger ─────────────
export function ranger(nombres, sens, o = {}) {
  const sg = sens === 'croissant' ? 1 : -1, rep = nombres.map((_, i) => i).sort((i, j) => (M(nombres[i]) < M(nombres[j]) ? -sg : sg)), z = Math.max(...nombres.map(nbDec)), tri = rep.map((i) => nombres[i]), op = sg > 0 ? '<' : '>';
  const E = [...new Set(tri.map((x) => D((M(x) / E6) * E6)))], col = E.filter((e) => tri.filter((x) => D((M(x) / E6) * E6) === e).length > 1);
  return {
    type: sens, consigne: `Range les nombres dans l’ordre ${sens}.`, expr: nombres.join(' ; '),
    champs: [{ id: 'or', type: 'ordre', label: `Ordre ${sens} (${sg > 0 ? 'du plus petit au plus grand' : 'du plus grand au plus petit'})`, nombres, sens, rep }],
    indice: 'Je compare d’abord les parties entières. Si elles sont identiques, j’écris les nombres avec autant de décimales, puis je compare les dixièmes, les centièmes…', pieges: [],
    etapes: [
      { titre: 'Je compare les parties entières', vues: [[E.length > 1 ? `Dans l’ordre ${sens} : ${E.join(` ${op} `)}.` : `Les parties entières sont identiques : ${E[0]}.`, ...(col.length && E.length > 1 ? [`Plusieurs nombres ont la même partie entière (${col.join(' ; ')}) : je compare leurs parties décimales.`] : [])]] },
      { titre: 'J’écris avec autant de décimales', vues: [['Ajouter un zéro à droite de la partie décimale ne change pas le nombre.', { t: 'tabdec', mini: z, lignes: nombres.map((v) => ({ v, zeros: z })) }]] },
      { titre: 'Je compare les parties décimales', vues: [['Je compare les dixièmes, puis les centièmes, puis les millièmes.', { t: 'tabdec', mini: z, lignes: tri.map((v) => ({ v, zeros: z })) }]] },
      { titre: 'Je range les nombres', vues: [[{ rep: tri.join(` ${op} `) }]] },
    ], ...o,
  };
}

// ───────────── 12 : encadrer (p = 0 unité, 1 dixième, 2 centième), intercaler ─────────────
const A_LA = ['à l’unité', 'au dixième', 'au centième'];
export function encadrer(x, p, o = {}) {
  const m = M(x), u = 10n ** BigInt(6 - p), juste = m % u === 0n, a = m - (m % u), b = a + u, A = D(a, p), B = D(b, p);
  return {
    type: `encadrer-${p}`, consigne: `Encadre le nombre ${A_LA[p]}.`, expr: `… ${juste ? '=' : '<'} ${x} < …`,
    champs: [{ id: 'en', type: 'encadre', label: `Encadrement ${A_LA[p]}`, milieu: x, rep: [A, B], exact: juste, a: A_LA[p] }],
    indice: p ? `Je garde les chiffres jusqu’aux ${NOMD[p]} : j’obtiens la borne la plus petite. J’ajoute ${nomD(1, p)} pour l’autre borne.` : 'Je cherche l’entier juste avant et l’entier juste après.', pieges: [],
    etapes: [
      { titre: 'Je regarde les deux bornes', vues: [[p ? `${maj(A_LA[p])} : les deux bornes ont ${p} chiffre${s(p)} après la virgule et se suivent.` : 'À l’unité : les deux bornes sont deux entiers qui se suivent.', juste ? `${x} = **${A}** : c’est déjà la borne la plus petite. J’ajoute ${p ? nomD(1, p) : '1'} : **${B}**.` : p ? `Je garde les chiffres jusqu’aux ${NOMD[p]} : **${A}**. J’ajoute ${nomD(1, p)} : **${B}**.` : `L’entier juste avant est **${A}**, l’entier juste après est **${B}**.`]] },
      { titre: 'Je compare le nombre avec les bornes', vues: [[{ t: 'tabdec', mini: nbDec(x), lignes: [{ label: 'borne', v: A, zeros: nbDec(x) }, { label: 'nombre', v: x }, { label: 'borne', v: B, zeros: nbDec(x) }] }, `**${x}** est ${juste ? 'égal à' : 'plus grand que'} ${A} et plus petit que ${B}.`]] },
      { titre: 'Je vérifie que le nombre est entre les deux bornes', vues: [[{ t: 'ligne', nb: 10, par: 10, coupe: true, labs: [A, B], pts: [{ k: Number(m - a) / Number(u) * 10, txt: x }] }]] },
      { titre: 'J’écris l’encadrement', vues: [[{ rep: `${A} ${juste ? '=' : '<'} **${x}** < ${B}` }]] },
    ], ...o,
  };
}
export function intercaler(a, b, o = {}) {
  const A = M(a), B = M(b); let q = Math.max(nbDec(a), nbDec(b)), u = 10n ** BigInt(6 - q);
  if (B - A === u) { q++; u /= 10n; }
  const nb = Number((B - A) / u), r = D(A + u * BigInt(Math.ceil(nb / 2)), q), ex = [1, 2, 3].filter((i) => i < nb).map((i) => D(A + u * BigInt(i), q));
  return {
    type: 'intercaler', consigne: 'Complète avec un nombre qui convient.', expr: `${a} < … < ${b}`,
    champs: [{ id: 'in', type: 'intercale', label: 'Nombre intercalé', a, b, rep: r }],
    indice: 'J’ajoute un zéro à droite des bornes pour comparer plus facilement : cela ne change pas leur valeur.', pieges: [],
    etapes: [
      { titre: 'Je regarde les deux bornes', vues: [[`Les bornes sont **${a}** et **${b}**.`]] },
      { titre: 'J’écris les bornes avec plus de décimales', vues: [[`${a} = ${D(A, q)} et ${b} = ${D(B, q)}`, { t: 'tabdec', mini: q, lignes: [{ label: 'borne', v: a, zeros: q }, { label: 'borne', v: b, zeros: q }] }]] },
      { titre: 'Je vérifie que mon nombre est entre les deux bornes', vues: [[{ t: 'ligne', nb, par: nb, coupe: true, labs: [a, b], pts: [{ k: Math.ceil(nb / 2), txt: r }] }, nb === 2 ? `${ex[0]} convient.` : `${ex.join(' ; ')}${nb > 4 ? '…' : ''} conviennent : plusieurs nombres peuvent être intercalés.`]] },
      { titre: 'J’écris l’intercalaire', vues: [[{ rep: `Par exemple : ${a} < **${r}** < ${b}` }]] },
    ], ...o,
  };
}

// ───────────── 13 : partie entière et arrondi à l'unité ─────────────
export function approcher(x, o = {}) {
  const m = M(x), e = m / E6, d = Number((m / 100000n) % 10n), sup = d >= 5, ar = sup ? e + 1n : e, au = sup ? e : e + 1n;
  return {
    type: sup ? 'arrondi-sup' : 'arrondi-inf', consigne: 'Donne la partie entière et l’arrondi à l’entier.', expr: x,
    champs: [{ id: 'pe', type: 'nombre', label: 'Partie entière', rep: String(e) }, { id: 'ar', type: 'nombre', label: 'Arrondi à l’unité', rep: String(ar) }],
    indice: 'Partie entière : je garde uniquement les chiffres avant la virgule. Arrondi : je regarde uniquement le chiffre des dixièmes.',
    pieges: [...(sup ? [{ id: 'pe', val: String(ar), msg: 'C’est l’arrondi. Pour la partie entière, je garde uniquement les chiffres avant la virgule.' }] : []), { id: 'ar', val: String(au), msg: sup ? `Le chiffre des dixièmes est ${d} : j’ajoute 1 à l’entier. La partie entière n’est pas un arrondi !` : `Le chiffre des dixièmes est ${d} : je garde l’entier.` }],
    etapes: [
      { titre: 'Je lis', vues: [[`Je lis le nombre décimal : **${x}**.`]] },
      { titre: 'Je repère', vues: [['Je repère le chiffre des dixièmes (le premier après la virgule).', { t: 'tabdec', mini: 2, lignes: [{ v: x }], entoure: 0 }]] },
      { titre: 'Je décide', vues: [[sup ? `Le chiffre des dixièmes est **${d}** (5, 6, 7, 8 ou 9) : j’ajoute 1 à l’entier.` : `Le chiffre des dixièmes est **${d}** (0, 1, 2, 3 ou 4) : je garde l’entier.`, { t: 'ligne', nb: 10, par: 10, coupe: e > 0n, labs: [grp(e), grp(e + 1n)], bande: sup ? [5, 10] : [0, 5], pts: [{ k: Number(m - e * E6) / 100000, txt: x }] }, m % E6 === 500000n ? `${x} est à égale distance de ${grp(e)} et de ${grp(e + 1n)} : on choisit l’entier supérieur.` : `${x} est plus proche de **${grp(ar)}**.`]] },
      { titre: 'J’écris', vues: [[{ rep: `Partie entière : **${grp(e)}** ; Arrondi à l’unité : **${grp(ar)}**` }]] },
    ], ...o,
  };
}
export { nomD };
