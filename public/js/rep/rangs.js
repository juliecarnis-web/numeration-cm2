// Les rangs de la numération : noms, abréviations, couleurs (une seule palette dans toute l'appli).
// Rang 0 = unités … rang 8 = centaines de millions, rang 9 = unités de milliards (10e tige du boulier).
export const P = (r) => 10n ** BigInt(r);
export const NOMS = [['unité', 'unités'], ['dizaine', 'dizaines'], ['centaine', 'centaines'], ['millier', 'milliers'], ['dizaine de milliers', 'dizaines de milliers'], ['centaine de milliers', 'centaines de milliers'], ['million', 'millions'], ['dizaine de millions', 'dizaines de millions'], ['centaine de millions', 'centaines de millions'], ['milliard', 'milliards']];
export const ABR = ['U', 'D', 'C', 'UM', 'DM', 'CM', 'UM', 'DM', 'CM', 'Mrd'];
/** « 1 centaine », « 7 dizaines », « 0 unité ». */
export const avec = (n, r) => `${grp(n)} ${NOMS[r][BigInt(n) > 1n ? 1 : 0]}`;
/** Couleurs des cartons : celles du manuel (1 000 bleu, 100 vert, 10 orange, 1 jaune) et de la leçon 02 (CM rose, DM violet). */
export const COUL = ['#fff0a8', '#ffbe7a', '#a8d99c', '#9cc4f5', '#cdb4ef', '#f5b0cb', '#9adbd2', '#e2c79a', '#cfd4dc', '#e5e5e5'];
export const CLASSES = [{ nom: 'Classe des unités simples', c: 'uni' }, { nom: 'Classe des mille', c: 'mil' }, { nom: 'Classe des millions', c: 'mio' }];
/** Espace fine insécable entre les classes. */
export const grp = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Chiffre du rang r. */
export const chiffre = (v, r) => Number((BigInt(v) / P(r)) % 10n);
export const longueur = (v) => String(BigInt(v)).length;
