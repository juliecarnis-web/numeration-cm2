// Outils communs aux générateurs : aléatoire à graine (même graine = même exercice).
export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, A) => A[Math.floor(r() * A.length)];
/** Nombre de n chiffres ; z : nombre de zéros voulus après le premier chiffre (null : au hasard). */
export function nombre(r, n, z = null) {
  const T = Array.from({ length: n }, () => ri(r, z === null ? 0 : 1, 9)); if (!T[0]) T[0] = ri(r, 1, 9);
  if (z) { const I = Array.from({ length: n - 1 }, (_, i) => i + 1); for (let k = 0; k < Math.min(z, n - 1); k++) T[I.splice(Math.floor(r() * I.length), 1)[0]] = 0; }
  return BigInt(T.join(''));
}
/** Décimal : partie entière e, k décimales, la dernière non nulle (sauf fin0) ; z : un zéro juste après la virgule. */
export function decimal(r, e, k, { z = false, fin0 = false } = {}) {
  const T = Array.from({ length: k }, () => ri(r, 0, 9));
  if (z && k > 1) T[0] = 0;
  if (!fin0 && !T[k - 1]) T[k - 1] = ri(r, 1, 9);
  return `${String(e).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${T.join('')}`;
}
