// Chapitre 4 — Décomposer. N1 : 4 chiffres. N2 : 5 ou 6 chiffres avec des zéros. N3 : 7 à 9 chiffres avec des zéros. Une fois sur trois : recomposer (N3 : dans le désordre).
import { nombre, ri } from './outils.js';
import { melange } from './nombres.js';
import { longueur, chiffre } from '../rep/rangs.js';
import { decomposer, recomposer } from '../num/fabrique2.js';
export function gen4(r, niv) {
  const v = niv === 1 ? nombre(r, 4) : niv === 2 ? nombre(r, ri(r, 5, 6), ri(r, 1, 2)) : nombre(r, ri(r, 7, 9), ri(r, 2, 4));
  if (r() < 0.66) return decomposer(v);
  const T = Array.from({ length: longueur(v) }, (_, k) => [chiffre(v, k), k]).filter((x) => x[0]).reverse();
  return recomposer(niv === 3 ? melange(r, T) : T);
}
