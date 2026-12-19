// Chapitre 12 — Encadrer, intercaler. N1 : encadrer à l'unité, intercaler entre deux dixièmes. N2 : encadrer au dixième, intercaler entre deux centièmes.
// N3 : encadrer au centième (avec passage à la dizaine : 14,999), intercaler entre des bornes écrites différemment (9,395 et 9,4).
import { ri, pick, decimal } from './outils.js';
import { D, dix } from '../num/dec.js';
import { encadrer, intercaler } from '../num/fabrique2.js';
export function gen12(r, niv) {
  const e = ri(r, 1, niv === 1 ? 299 : 99);
  if (r() < 0.6) {
    if (niv === 1) return encadrer(decimal(r, e, ri(r, 1, 3)), 0);
    if (niv === 2) return encadrer(r() < 0.25 ? `${e},9${ri(r, 1, 9)}` : decimal(r, e, ri(r, 2, 3)), 1);
    return encadrer(r() < 0.35 ? `${e},${pick(r, [ri(r, 0, 9), 9])}9${ri(r, 1, 9)}` : decimal(r, e, ri(r, 3, 4)), 2);
  }
  if (niv < 3) { const n = ri(r, niv === 1 ? 10 : 101, niv === 1 ? 989 : 9898); return intercaler(D(dix(n, niv), niv), D(dix(n + 1, niv), niv)); }
  const c = ri(r, 11, 998), q = r() < 0.5; // bornes : centièmes ou millièmes et dixièmes
  return q ? intercaler(D(dix(c * 10 + ri(r, 5, 8), 2)), D(dix(c + 1, 1))) : intercaler(D(dix(c * 100 + 90 + ri(r, 2, 8), 3)), D(dix(c + 1, 1)));
}
