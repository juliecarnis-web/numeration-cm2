// Chapitre 0 — Le boulier chinois. N1 : 3 ou 4 chiffres. N2 : 5 ou 6 chiffres, dont un zéro. N3 : 6 ou 7 chiffres, au moins deux zéros.
import { nombre, ri } from './outils.js';
import { lireBoulier, representerBoulier } from '../num/fabrique.js';
export function gen0(r, niv) {
  const v = niv === 1 ? nombre(r, ri(r, 3, 4)) : niv === 2 ? nombre(r, ri(r, 5, 6), 1) : nombre(r, ri(r, 6, 7), ri(r, 2, 3));
  return r() < 0.5 ? { ...lireBoulier(v), type: 'lire' } : { ...representerBoulier(v), type: 'representer' };
}
