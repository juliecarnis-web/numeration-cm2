// Fabrique d'exercices : à partir d'un nombre (ou d'un support), construit l'énoncé, la solution pas à pas avec la
// représentation, la réponse, l'indice et les pièges. Les leçons s'en servent ; les générateurs de l'étape 2 s'en serviront aussi.
// Calculs exacts en BigInt. Titres et phrases des étapes : diapositives SLIDE_NUM et leçons 00 à 02.
import { NOMS, ABR, avec, grp, P, chiffre, longueur } from '../rep/rangs.js';
import { enLettres, classes } from '../rep/lettres.js';
import { colsDe, RODS } from '../rep/boulier.js';
import { groupesDe } from '../rep/materiel.js';

const dia = (s, k) => (s === undefined || s === null ? null : `${s}-${k}`);
/** « 5 + 2 = 7 » : lecture d'une tige. */
const tigeTxt = (c) => { const h = Math.min(2, Math.floor(c / 5)), b = c - 5 * h; return c === 0 ? 'aucune boule active : 0' : `${h ? `${h * 5}` : ''}${h && b ? ' + ' : ''}${b || ''}${h && b ? ` = ${c}` : ''}`; };
/** Remarques d'orthographe utiles pour ce nombre (diapositives 00, 10 et 30). */
export function remarques(v) {
  const t = enLettres(v), L = [];
  if (/mille/.test(t)) L.push('« Mille » est invariable.');
  if (/cents(-million|$)/.test(t)) L.push('« Cent » prend un s s’il est multiplié et termine le nombre.');
  else if (/(deux|trois|quatre|cinq|six|sept|huit|neuf)-cent(-|$)/.test(t)) L.push('Ici, « cent » ne prend pas de s car il est suivi.');
  if (/millions/.test(t)) L.push('« Million » prend un s au pluriel.');
  return L;
}
const lecture = (v) => (longueur(v) > 6 ? 'Je lis la classe des millions, puis celle des milliers, puis celle des unités.' : longueur(v) > 3 ? 'Je lis la classe des milliers, puis celle des unités.' : 'Je lis la classe des unités.');
const parClasse = (v) => classes(v).map((c) => `${grp(c.n)} → ${c.txt}`);
const rangsT = (v) => (longueur(v) > 6 ? 9 : 6);

// ───────────── Chapitre 0 : lire / représenter un nombre sur le boulier ─────────────
export function lireBoulier(v0, { diapo, rods = RODS, ...o } = {}) {
  const v = BigInt(v0), cols = colsDe(v, rods), n = longueur(v), B = (x = {}) => ({ t: 'boulier', cols, rangs: true, actives: true, ...x });
  const ix = Array.from({ length: n }, (_, i) => rods - n + i), lus = ix.map((i) => `${ABR[rods - 1 - i]} : ${tigeTxt(cols[i])}`);
  const tiges = ix.map((i) => [`Tige des ${NOMS[rods - 1 - i][1]} : **${tigeTxt(cols[i])}**`, B({ tige: i })]);
  const un = cols.reduce((s, c, i) => s + BigInt(c >= 5 ? c - 4 : c) * P(rods - 1 - i), 0n); // boule du haut comptée 1 au lieu de 5
  return {
    v: String(v), consigne: 'Écris en chiffres et en lettres le nombre représenté.',
    support: { t: 'boulier', cols },
    champs: [{ id: 'ch', type: 'nombre', label: 'En chiffres', rep: String(v) }, { id: 'le', type: 'lettres', label: 'En lettres', rep: String(v) }],
    indice: 'Une boule compte uniquement lorsqu’elle touche la barre centrale. Boule du haut = 5, boule du bas = 1.',
    pieges: un !== v ? [{ id: 'ch', val: String(un), msg: 'Une boule du haut vaut 5, pas 1.' }] : [],
    etapes: [
      { titre: 'Je repère les boules actives', diapo: dia(diapo, 1), vues: [[B({ rangs: false, actives: false }), 'Je regarde les tiges de gauche à droite.'], ['Seules les boules rapprochées de la barre centrale comptent.', B({ rangs: false }), 'En haut : 5 unités du rang. En bas : 1 unité du rang.']] },
      { titre: 'Je lis chaque rang', diapo: dia(diapo, 2), vues: [...tiges, [lus.join(' ; '), B(), `${grp(v)} = ${Array.from({ length: n }, (_, i) => n - 1 - i).map((r) => avec(chiffre(v, r), r)).join(' + ')}`]] },
      { titre: 'J’écris le nombre en chiffres', diapo: dia(diapo, 3), vues: [['Je conserve les zéros entre les chiffres et je sépare les classes par un espace.', { t: 'tableau', rangs: rangsT(v), lignes: [{ v }] }, { rep: `**${grp(v)}**` }]] },
      { titre: 'J’écris le nombre en lettres', diapo: dia(diapo, 4), vues: [[lecture(v), ...(classes(v).length > 1 ? [parClasse(v).join(' ; ')] : []), { rep: `**${grp(v)}** : ${enLettres(v)}` }, ...remarques(v), 'Je vérifie : boulier, chiffres et lettres représentent le même nombre.']] },
    ], ...o,
  };
}
export function representerBoulier(v0, o = {}) {
  const v = BigInt(v0), cols = colsDe(v), n = longueur(v);
  const poses = Array.from({ length: n }, (_, i) => RODS - n + i).map((i) => {
    const r = RODS - 1 - i, c = cols[i];
    return [`${avec(c, r)} : ${c === 0 ? 'je ne déplace aucune boule.' : `${c >= 5 ? '1 boule du haut (5)' : ''}${c >= 5 && c % 5 ? ' et ' : ''}${c % 5 ? `${c % 5} boule${c % 5 > 1 ? 's' : ''} du bas` : ''}.`}`, { t: 'boulier', cols, rangs: true, actives: true, tige: i, jusqua: i }];
  });
  return {
    v: String(v), consigne: 'Représente le nombre demandé sur le suanpan.', nombre: String(v),
    champs: [{ id: 'bo', type: 'boulier', label: 'Clique sur les boules pour les rapprocher de la barre centrale.', rep: String(v) }],
    indice: 'Les unités sont sur la tige la plus à droite. 1 boule du haut = 5, 1 boule du bas = 1.', pieges: [],
    etapes: [
      { titre: 'Je repère chaque chiffre du nombre', vues: [['Je lis les chiffres de gauche à droite.', { t: 'tableau', rangs: rangsT(v), lignes: [{ v }] }]] },
      { titre: 'Je place les boules', vues: [...poses], fin: ['Sur chaque tige, je place les boules correspondant à ce chiffre.', { t: 'boulier', cols, rangs: true, actives: true }] },
      { titre: 'Je vérifie', vues: [['Je vérifie que seules les boules qui touchent la barre comptent.', { t: 'boulier', cols, rangs: true, actives: true }, { rep: `Le boulier montre **${grp(v)}** : ${enLettres(v)}.` }]] },
    ], ...o,
  };
}

// ───────────── Supports variés (chapitres 1 et 2) : un support → sa valeur et ses groupes [nombre, rang] ─────────────
// s : { boulier: n } | { cartons: [[valeur, nb], …] } | { etiquettes: [[nb, rang], …] } | { compteur: n } | { nombre: n }
const tri = (T) => [...T].sort((a, b) => b[0] - a[0]); // les cartons peuvent être dessinés en désordre : la correction les range
export function supportDe(s) {
  if (s.boulier !== undefined) { const v = BigInt(s.boulier); return { v, g: groupesDe(v), fiche: { t: 'boulier', cols: colsDe(v, s.rods) } }; }
  if (s.cartons) return { v: s.cartons.reduce((a, [x, n]) => a + BigInt(x) * BigInt(n), 0n), g: tri(s.cartons).map(([x, n]) => [n, String(x).length - 1]), fiche: { t: 'cartons', tas: s.cartons } };
  if (s.etiquettes) return { v: s.etiquettes.reduce((a, [n, r]) => a + BigInt(n) * P(r), 0n), g: s.etiquettes, fiche: { t: 'etiquettes', groupes: s.etiquettes } };
  const v = BigInt(s.compteur ?? s.nombre);
  return { v, g: groupesDe(v), fiche: s.compteur !== undefined ? { t: 'compteur', v } : null };
}
/** « 345 dizaines = 34 centaines + 5 dizaines = 3 milliers + 4 centaines + 5 dizaines » */
function echange(n, r) {
  const L = [avec(n, r)]; let q = BigInt(n), reste = [];
  for (let k = r; q >= 10n; k++) { const u = q % 10n; q /= 10n; if (u) reste.unshift(avec(u, k)); L.push([avec(q, k + 1), ...reste].join(' + ')); }
  return L.join(' = ');
}

// ───────────── Chapitre 1 : écrire en chiffres et en lettres le nombre représenté ─────────────
export function ecrireNombre(s, { diapo, ...o } = {}) {
  const { v, g, fiche } = supportDe(s), gros = g.filter(([n]) => n >= 10), cols = fiche.t === 'boulier' ? fiche.cols : null;
  const reperage = cols
    ? ['Je compte seulement les boules rapprochées de la barre centrale : une boule du haut vaut 5, une boule du bas vaut 1.', { ...fiche, rangs: true, actives: true }]
    : fiche.t === 'cartons' ? [`Je compte les cartons de chaque sorte : ${tri(s.cartons).filter((c) => c[1]).map(([x, n]) => `${n} carton${n > 1 ? 's' : ''} de ${grp(x)}`).join(' ; ')}.`, fiche]
      : ['Je repère la valeur de chaque étiquette : le nombre et son unité de numération.', fiche];
  const ech = cols ? [g.map(([, r]) => `${ABR[r]} : ${tigeTxt(chiffre(v, r))}`).join(' ; '), 'Chaque tige a moins de 10 unités : il n’y a pas d’échange à faire.']
    : gros.length ? ['10 unités d’un rang = 1 unité du rang à gauche.', ...gros.map(([n, r]) => echange(n, r))]
      : ['Chaque rang a moins de 10 unités : il n’y a pas d’échange à faire.', g.map(([n, r]) => `${avec(n, r)} = ${grp(BigInt(n) * P(r))}`).join(' ; ')];
  const lignes = gros.length && g.length > 1
    ? [...g.map(([n, r]) => ({ label: `${grp(n)} ${ABR[r]}`, v: BigInt(n) * P(r) })), { label: 'Somme', v, cls: 'somme' }] : [{ v }];
  const colle = BigInt(g.map(([n]) => n).join('') || '0');
  return {
    v: String(v), consigne: 'Écris en chiffres et en lettres le nombre représenté.', support: fiche,
    champs: [{ id: 'ch', type: 'nombre', label: 'Chiffres', rep: String(v) }, { id: 'le', type: 'lettres', label: 'Lettres', rep: String(v) }],
    indice: gros.length ? `10 unités d’un rang = 1 unité du rang à gauche. Combien valent ${avec(...gros[0])} ?` : 'Place chaque chiffre dans son rang dans le tableau ; un rang vide s’écrit 0.',
    pieges: colle !== v && !cols ? [{ id: 'ch', val: String(colle), msg: 'Tu as écrit les nombres les uns à côté des autres : place chaque nombre dans son rang, puis complète avec des zéros.' }] : [],
    etapes: [
      { titre: 'Je repère les rangs', diapo: dia(diapo, 1), vues: [reperage] },
      { titre: 'Je regroupe et j’échange', diapo: dia(diapo, 2), vues: [ech] },
      { titre: 'J’utilise le tableau', diapo: dia(diapo, 3), vues: [[gros.length ? 'Je place le chiffre de droite dans le rang indiqué, puis je complète avec des zéros.' : 'Je place chaque chiffre dans son rang dans le tableau.', { t: 'tableau', rangs: rangsT(v), lignes }]] },
      { titre: 'J’écris et je vérifie', diapo: dia(diapo, 4), vues: [['Je sépare les classes par un espace et je relie les mots-nombres par des traits d’union.', { rep: `Chiffres : **${grp(v)}**` }], ['Je sépare les classes par un espace et je relie les mots-nombres par des traits d’union.', { rep: `Chiffres : **${grp(v)}**` }, ...(classes(v).length > 1 ? [parClasse(v).join(' ; ')] : []), { rep: `Lettres : ${enLettres(v)}` }, ...remarques(v), 'Je vérifie chaque rang, les zéros et l’écriture en lettres.']] },
    ], ...o,
  };
}

// ───────────── Chapitre 2 : compléter pour faire 1 000 000 ─────────────
export function completerMillion(s, { diapo, ...o } = {}) {
  const { v, fiche } = supportDe(s), c9 = 999999n - v, c = c9 + 1n, N6 = String(v).padStart(6, '0'), C6 = String(c9).padStart(6, '0');
  const T = (k) => ({ t: 'tableau', rangs: 6, tige: k === null ? null : k, lignes: [{ label: 'Nombre', v, zeros: true }, { label: 'Complément', cls: 'compl', cases: [...C6].map((d, i) => (k === null || 5 - i <= k ? d : '')) }, { label: 'Somme', cls: 'somme', cases: [...C6].map((d, i) => (k === null || 5 - i <= k ? '9' : '')) }] });
  const zeros = /0/.test(N6), neufs = /9/.test(N6);
  const c10 = BigInt([...N6].map((d) => (10 - Number(d)) % 10).join(''));
  const lire = fiche ? [fiche.t === 'boulier' ? { ...fiche, rangs: true, actives: true } : fiche, `J’écris le nombre en chiffres : **${grp(v)}**.`] : [`Le nombre de départ est **${grp(v)}**.`];
  return {
    v: String(v), consigne: 'Complète pour faire 1 000 000.', support: fiche, nombre: String(v),
    champs: [{ id: 'c9', type: 'cases', label: 'Je complète chaque chiffre jusqu’à 9.', nombre: String(v), rep: C6 }, { id: 'cm', type: 'nombre', label: 'J’ajoute 1 : le complément jusqu’à 1 000 000 est…', rep: String(c) }],
    indice: 'Je complète chaque chiffre jusqu’à 9 (colonne par colonne, de droite à gauche), puis j’ajoute 1 au complément obtenu.',
    pieges: [{ id: 'cm', val: String(c9), msg: 'C’est le complément jusqu’à 999 999. Il reste à ajouter 1.' }, ...(c10 !== c && c10 !== c9 ? [{ id: 'cm', val: String(c10), msg: 'Tu as complété chaque chiffre jusqu’à 10 : je complète jusqu’à 9, puis j’ajoute 1 une seule fois.' }] : []), ...(v + 1n !== c ? [{ id: 'cm', val: String(v + 1n), msg: 'J’ajoute 1 au complément obtenu, pas au nombre de départ.' }] : [])],
    etapes: [
      { titre: 'Je lis et j’écris le nombre', diapo: dia(diapo, 1), vues: [[...lire, 'Pour cette méthode, je complète jusqu’à six chiffres avec des zéros à gauche.', { t: 'tableau', rangs: 6, lignes: [{ v, zeros: true }] }]] },
      { titre: 'Je complète jusqu’à 999 999', diapo: dia(diapo, 2), vues: [...[0, 1, 2, 3, 4, 5].map((k) => [`Pour chaque rang, je cherche combien il manque pour arriver à 9 : ${N6[5 - k]} + **${C6[5 - k]}** = 9.`, T(k)]), ['1 000 000 = 999 999 + 1', T(null), `${grp(v)} + ${grp(c9)} = 999 999`]], fin: ['Pour chaque rang, je cherche combien il manque pour arriver à 9.', T(null), `${grp(v)} + ${grp(c9)} = 999 999`] },
      { titre: 'Je traite les zéros, puis j’ajoute 1', diapo: dia(diapo, 3), vues: [[...(zeros ? ['Si un chiffre vaut 0, son complément à 9 est 9.'] : []), ...(neufs ? ['Si un chiffre vaut 9, son complément à 9 est 0.'] : []), `${grp(c9)} ==+ 1== = **${grp(c)}**`, 'J’ajoute 1 au complément obtenu, pas au nombre de départ.']] },
      { titre: 'Je réponds et je vérifie', diapo: dia(diapo, 4), vues: [[{ rep: `Réponse : **${grp(c)}**` }, 'J’additionne le nombre de départ et son complément : je dois obtenir 1 000 000.', `${grp(v)} + ${grp(c)} = 1 000 000`, { t: 'compteurs', liste: [{ v }, { v: 999999n }, { v: 1000000n, rouleaux: 7, rouges: 2 }] }]] },
    ], ...o,
  };
}
