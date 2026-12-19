// Générateur de nombres entiers : champ numérique cible (mêmes bornes que Calcul posé CM2), zéros choisis,
// façons de donner un nombre en étiquettes ou en cartons (rangés, mélangés, à échanger).
import { P } from '../rep/rangs.js';
export const BORNES = [10, 100, 1000, 10000, 100000, 1000000, 1000000000];
export const ZEROS = { hasard: 'au hasard', avec: 'au moins un zéro', sans: 'aucun zéro' };
const ent = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const melange = (r, A) => { const T = A.slice(); for (let i = T.length - 1; i > 0; i--) { const j = ent(r, 0, i); [T[i], T[j]] = [T[j], T[i]]; } return T; };

/** Un nombre plus petit que « borne », proche de la cible : il a le plus grand nombre de chiffres possible 4 fois sur 5.
 *  De 1 000 000 à 999 999 999 : 7, 8 ou 9 chiffres. Toujours ≥ 1. */
export function genNombre(r, borne, zeros = 'hasard') {
  const L = String(borne).length - 1, n = borne > 1000000 ? ent(r, 7, 9) : L === 1 || r() < 0.8 ? L : L - 1;
  for (;;) {
    let s = String(ent(r, 1, 9));
    while (s.length < n) s += zeros === 'sans' ? ent(r, 1, 9) : r() < 0.18 ? 0 : ent(r, 0, 9);
    if (zeros === 'avec' && n > 1 && !s.includes('0')) { const k = ent(r, 1, n - 1); s = s.slice(0, k) + '0' + s.slice(k + 1); }
    return BigInt(s);
  }
}
/** Découpe un nombre en groupes [nombre, rang] : 'range' 4 C, 5 D… ; 'melange' dans le désordre ; 'echange' au moins un groupe de 10 ou plus
 *  (45 612 = 456 centaines + 12 unités). max : plus grand nombre par groupe (40 pour des cartons à dessiner). */
export function grouper(r, v, facon = 'range', max = 999) {
  const s = String(v), n = s.length;
  const simple = [...s].map((d, i) => [Number(d), n - 1 - i]).filter((g) => g[0]);
  if (facon === 'range' || n === 1) return simple;
  if (facon === 'melange') { if (simple.length < 2) return simple; for (;;) { const m = melange(r, simple); if (m.some((g, i) => g !== simple[i])) return m; } }
  for (let essai = 0; essai < 60; essai++) {
    const G = []; let i = 0;
    while (i < n) { const k = Math.min(n - i, r() < 0.45 ? 1 : max < 100 ? 2 : ent(r, 2, 3)); G.push([Number(s.slice(i, i + k)), n - i - k]); i += k; }
    const g = G.filter((x) => x[0]);
    if (g.some((x) => x[0] >= 10) && g.every((x) => x[0] <= max)) return g;
  }
  return simple;
}
export const somme = (G) => G.reduce((t, [n, r]) => t + BigInt(n) * P(r), 0n);
