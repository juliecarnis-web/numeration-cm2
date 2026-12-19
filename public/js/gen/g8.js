// Chapitre 8 — Écriture décimale ↔ fractionnaire. N1 : dixièmes, et centièmes sans zéro. N2 : centièmes avec un zéro piège (407/100, 5 + 3/100). N3 : millièmes et grands nombres.
import { ri, pick, decimal } from './outils.js';
import { fracVersDec, decVersFrac, sommeVersDec } from '../num/fabrique2.js';
export function gen8(r, niv) {
  const t = pick(r, ['a', 'b', 'c']);
  if (niv === 1) {
    const k = pick(r, [1, 2]), e = ri(r, 1, 39);
    return t === 'a' ? fracVersDec(k === 1 ? ri(r, 11, 399) : ri(r, 1, 19) * 100 + ri(r, 1, 9) * 10 + ri(r, 1, 9), k) : t === 'b' ? decVersFrac(k === 1 ? decimal(r, e, 1) : `${e},${ri(r, 1, 9)}${ri(r, 1, 9)}`) : sommeVersDec(e, k === 1 ? ri(r, 1, 9) : ri(r, 1, 9) * 10 + ri(r, 1, 9), k);
  }
  if (niv === 2) { const e = ri(r, 1, 49), d = ri(r, 1, 9); return t === 'a' ? fracVersDec(r() < 0.8 ? e * 100 + d : d, 2) : t === 'b' ? decVersFrac(`${e},0${d}`) : sommeVersDec(e, d, 2); }
  const e = ri(r, 1, 199), n = r() < 0.5 ? ri(r, 1, 99) : ri(r, 101, 999), k = r() < 0.7 ? 3 : 2;
  return t === 'a' ? fracVersDec(k === 3 ? e * 1000 + n : ri(r, 101, 999) * 100 + ri(r, 1, 99), k) : t === 'b' ? decVersFrac(`${e},${String(n).padStart(3, '0')}`) : sommeVersDec(e, n, 3);
}
