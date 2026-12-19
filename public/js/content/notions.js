// Les 15 chapitres de la progression « Numération CM2 » (0 à 14).
// title : titre de la progression (coquille corrigée au chapitre 9 ; chapitre 7 : titre de la leçon et du manuel, décision validée) ;
// lecon : titre du mémo de leçon (titre des BEX) ; pret : disponible dans « Apprendre » ; prevu : leçon à venir.
const C = (n, title, lecon, o = {}) => ({ id: String(n), n, title, short: o.short || title, lecon, pret: !!o.pret, prevu: !!o.prevu });
export const NOTIONS = [
  C(0, 'Le boulier chinois', 'Le boulier chinois (suanpan)', { pret: true }),
  C(1, 'Les nombres jusqu’à 999 999', 'Les nombres jusqu’à 999 999', { pret: true }),
  C(2, 'Le nombre 1 000 000', 'Le nombre 1 000 000', { pret: true }),
  C(3, 'Les nombres de 1 000 000 à 999 999 999', 'Les nombres de 1 000 000 à 999 999 999', { pret: true }),
  C(4, 'Décomposer les nombres', 'Décomposer les nombres', { pret: true }),
  C(5, 'Les fractions sur la droite graduée', 'Les fractions sur la droite graduée', { pret: true }),
  C(6, 'Calculer avec des fractions', 'Calculer avec les fractions', { pret: true }),
  C(7, 'Calculer avec les fractions (2)', 'Calculer avec les fractions (2)', { pret: true }),
  C(8, 'De l’écriture décimale à l’écriture fractionnaire', 'De l’écriture décimale à l’écriture fractionnaire', { pret: true }),
  C(9, 'Connaître les chiffres de la partie décimale', 'Connaître les chiffres de la partie décimale', { pret: true }),
  C(10, 'Placer des nombres sur une demi-droite graduée', 'Placer des nombres sur une demi-droite graduée', { pret: true }),
  C(11, 'Ranger des nombres décimaux', 'Ranger des nombres décimaux', { pret: true }),
  C(12, 'Encadrer, intercaler des nombres décimaux', 'Encadrer et intercaler des nombres décimaux', { pret: true }),
  C(13, 'Donner une valeur approchée d’un nombre décimal', 'Donner une valeur approchée d’un nombre décimal', { pret: true }),
  C(14, 'Égalités et suites algébriques', '', { prevu: true }),
];
export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
