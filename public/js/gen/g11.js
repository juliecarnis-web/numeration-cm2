// Chapitre 11 — Ranger. 5 nombres tous différents. N1 : une décimale, deux parties entières. N2 : 1 ou 2 décimales, même partie entière (4,3 et 4,08).
// N3 : 1 à 3 décimales, chiffres qui se ressemblent (12,09 ; 12,9 ; 12,082).
import { ri, pick } from './outils.js';
import { melange } from './nombres.js';
import { M } from '../num/dec.js';
import { ranger } from '../num/fabrique2.js';
export function gen11(r, niv) {
  for (;;) {
    const e = ri(r, 1, niv === 1 ? 60 : 99); let L;
    if (niv === 1) L = Array.from({ length: 5 }, (_, i) => `${e + (i % 2)},${ri(r, 1, 9)}`);
    else if (niv === 2) { const a = ri(r, 1, 8), b = ri(r, 1, 9); L = [`${e},${a}`, `${e},0${b}`, `${e},${a}${ri(r, 1, 9)}`, `${e},${a + 1}`, r() < 0.5 ? String(e + 1) : `${e},${ri(r, 1, 9)}${ri(r, 1, 9)}`]; } else { const a = ri(r, 1, 8), b = ri(r, 1, 9), c = ri(r, 1, 9); L = [`${e},${a}`, `${e},0${a}`, `${e},${a}${b}`, `${e},0${a}${c}`, pick(r, [`${e},${a}0${c}`, `${e},${b}${a}${c}`, `${e + 1}`])]; }
    if (new Set(L.map((x) => String(M(x)))).size < 5) continue;
    return ranger(melange(r, L), r() < 0.5 ? 'croissant' : 'décroissant');
  }
}
