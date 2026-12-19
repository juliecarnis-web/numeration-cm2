// Chapitre 6 — Même dénominateur. N1 : résultat plus petit que 1. N2 : résultat plus grand que 1 (entier + fraction). N3 : dénominateurs jusqu'à 21, numérateurs plus grands.
import { ri, pick } from './outils.js';
import { calculer } from '../num/fabrique2.js';
export function gen6(r, niv) {
  for (;;) {
    const op = r() < 0.5 ? '+' : '-';
    const d = niv === 1 ? pick(r, [4, 5, 6, 7, 8, 9, 10]) : niv === 2 ? pick(r, [3, 4, 5, 6, 7, 8, 10]) : pick(r, [8, 10, 12, 15, 19, 21]);
    const a = niv === 1 ? ri(r, 1, d - 1) : ri(r, 2, niv === 2 ? 2 * d + 1 : 2 * d + 3), b = ri(r, 1, niv === 1 ? d - 1 : d + 2), x = op === '+' ? a + b : a - b;
    if (x < 1 || (niv === 1 ? x >= d : x <= d || x % d === 0 || x > 3 * d)) continue;
    return calculer(a, b, d, op, { ef: niv > 1 });
  }
}
