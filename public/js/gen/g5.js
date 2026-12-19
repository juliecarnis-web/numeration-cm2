// Chapitre 5 — Les fractions sur la droite graduée. N1 : parts simples, jusqu'à 2. N2 : 6 à 12 parts, jusqu'à 3.
// N3 : jusqu'à 16 parts, ou une droite partagée plus finement que la fraction (1/2 sur des quarts).
import { ri, pick } from './outils.js';
import { placerFraction, lireFraction } from '../num/fabrique2.js';
export function gen5(r, niv) {
  const place = r() < 0.5;
  if (niv === 3 && r() < 0.5) { const [d, T] = pick(r, [[2, 4], [2, 6], [2, 8], [2, 10], [3, 6], [3, 9], [3, 12], [4, 8], [4, 12], [5, 10], [6, 12]]), U = T > 8 ? 2 : 3; return { ...placerFraction(ri(r, 1, U * d - 1), d, { U, T }), type: 'placer-fin' }; }
  const d = niv === 1 ? pick(r, [2, 3, 4, 5, 6]) : niv === 2 ? pick(r, [6, 7, 8, 9, 10, 12]) : pick(r, [12, 14, 15, 16]), U = niv === 1 ? 2 : niv === 2 ? (d > 9 ? 2 : 3) : 2;
  const n = niv === 1 ? ri(r, 1, U * d) : ri(r, 2, U * d - 1);
  return place ? placerFraction(n, d, { U }) : lireFraction(n, d, { U });
}
