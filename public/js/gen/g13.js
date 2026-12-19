// Chapitre 13 — Valeur approchée. N1 : une décimale. N2 : deux décimales, avec des x,5 et x,50. N3 : pièges (8,49 ; 23,499 ; 29,99 ; 3 482,38).
import { ri, pick, decimal } from './outils.js';
import { approcher } from '../num/fabrique2.js';
import { grp } from '../rep/rangs.js';
export function gen13(r, niv) {
  if (niv === 1) return approcher(decimal(r, ri(r, 1, 59), 1));
  if (niv === 2) return approcher(r() < 0.25 ? `${ri(r, 1, 99)},5${pick(r, ['', '0'])}` : decimal(r, ri(r, 1, 199), 2, { z: r() < 0.15 }));
  const e = ri(r, 1, 149);
  return approcher(pick(r, [`${e},4${ri(r, 5, 9)}`, `${e},499`, `${e},5${ri(r, 0, 9)}${ri(r, 1, 9)}`, `${ri(r, 1, 49)}9,${ri(r, 5, 9)}${ri(r, 0, 9)}`, `${grp(ri(r, 1000, 9999))},${ri(r, 0, 9)}${ri(r, 1, 9)}`, `${e},0${ri(r, 1, 9)}${ri(r, 1, 9)}`]));
}
