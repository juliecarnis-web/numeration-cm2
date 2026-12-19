// Chapitre 7 — Dénominateurs différents. N1 : l'un est le double de l'autre. N2 : double, triple, quadruple ou quintuple, l'une ou l'autre fraction à transformer.
// N3 : aucun n'est multiple de l'autre (6/8 + 9/12), comme dans la fin du chapitre du manuel.
import { ri, pick } from './outils.js';
import { calculerDiff } from '../num/fabrique2.js';
const PAIRES = [[4, 6], [6, 9], [4, 10], [6, 10], [8, 12], [6, 8], [10, 15], [9, 12], [12, 18], [12, 10], [6, 15], [8, 20]];
export function gen7(r, niv) {
  for (;;) {
    const op = r() < 0.5 ? '+' : '-'; let d1, d2;
    if (niv === 3) [d1, d2] = pick(r, PAIRES); else { d1 = pick(r, niv === 1 ? [2, 3, 4, 5, 6, 7, 8, 10] : [2, 3, 4, 5, 6, 7]); d2 = d1 * (niv === 1 ? 2 : ri(r, 3, 5)); if (d2 > 30) continue; }
    if (r() < 0.5) [d1, d2] = [d2, d1];
    const a = ri(r, 1, niv === 1 ? d1 - 1 || 1 : d1 + 2), b = ri(r, 1, d2 - 1 || 1), x = op === '+' ? a * d2 + b * d1 : a * d2 - b * d1, u = d1 * d2;
    if (x <= 0 || (niv === 1 ? x > u : x > 2 * u)) continue;
    return calculerDiff(a, d1, b, d2, op);
  }
}
