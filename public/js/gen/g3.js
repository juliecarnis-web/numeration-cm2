// Chapitre 3 — De 1 000 000 à 999 999 999. N1 : 7 chiffres. N2 : 8 chiffres, des zéros. N3 : 9 chiffres, dizaine de mille 0 ou 9 une fois sur deux.
import { nombre, ri, pick } from './outils.js';
import { encadrerMille } from '../num/fabrique2.js';
export function gen3(r, niv) {
  let v = niv === 1 ? nombre(r, 7) : niv === 2 ? nombre(r, 8, ri(r, 1, 3)) : nombre(r, 9, ri(r, 1, 3));
  if (niv === 3 && r() < 0.5) { const d = pick(r, [0n, 9n]); v += (d - ((v / 10000n) % 10n)) * 10000n; }
  if (v % 10000n === 0n) v += BigInt(ri(r, 1, 9)) * 100n; // jamais une dizaine de mille exacte
  if (v > 999989999n) v -= 10000000n;
  return encadrerMille(v);
}
