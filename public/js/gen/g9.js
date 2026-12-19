// Chapitre 9 — Les chiffres de la partie décimale. N1 : dixièmes et centièmes simples. N2 : centièmes avec un zéro. N3 : millièmes, zéros inutiles (12,040).
import { ri, pick, decimal } from './outils.js';
import { decomposerDec, formeDecimale, chiffreDe } from '../num/fabrique2.js';
export function gen9(r, niv) {
  const t = pick(r, ['d', 'd', 'f', 'c']), e = niv === 1 ? ri(r, 1, 29) : ri(r, 1, 79);
  if (t === 'c') { const E = ri(r, 10, niv === 1 ? 99 : 999), x = decimal(r, E, niv === 3 ? 3 : 2); return chiffreDe(x, pick(r, niv === 1 ? [1, 2, 0] : niv === 2 ? [1, 2, -1] : E > 99 ? [1, 2, 3, -1, -2] : [1, 2, 3, -1])); }
  if (niv === 1) { const k = pick(r, [1, 2]); return t === 'd' ? decomposerDec(decimal(r, e, k)) : formeDecimale(e, k === 1 ? ri(r, 1, 9) : ri(r, 11, 99), k); }
  if (niv === 2) return t === 'd' ? decomposerDec(decimal(r, e, 2, { z: true })) : formeDecimale(e, ri(r, 1, 9), 2);
  return t === 'd' ? decomposerDec(r() < 0.35 ? `${e},${pick(r, [`0${ri(r, 1, 9)}0`, `${ri(r, 1, 9)}00`, `${ri(r, 1, 9)}${ri(r, 1, 9)}0`])}` : decimal(r, e, 3, { z: r() < 0.5 })) : formeDecimale(e, r() < 0.6 ? ri(r, 1, 99) : ri(r, 101, 999), 3);
}
