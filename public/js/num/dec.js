// Nombres décimaux exacts : un décimal = un BigInt en millionièmes. Écriture française (virgule, espaces des milliers).
import { grp } from '../rep/rangs.js';
export const E6 = 1000000n;
/** « 12,09 », « 3 482,38 » ou « 7 » → millionièmes (BigInt) ; null si illisible. Point accepté comme virgule. */
export function M(s) {
  const t = String(s ?? '').replace(/[\s​-‍⁠﻿]/g, '').replace(/^=|[;]$/g, '').replace('.', ',');
  const m = t.match(/^(\d{1,12})(?:,(\d{1,6})?)?$/) || t.match(/^()(?:,(\d{1,6}))$/);
  return m ? BigInt(m[1] || '0') * E6 + BigInt((m[2] || '').padEnd(6, '0')) : null;
}
/** Millionièmes → écriture française, avec au moins nb décimales (zéros ajoutés). */
export function D(m, nb = 0) {
  let f = String(m % E6).padStart(6, '0').replace(/0+$/, '');
  f = f.padEnd(nb, '0');
  return grp(m / E6) + (f ? `,${f}` : '');
}
/** Nombre de décimales écrites. */
export const nbDec = (s) => (String(s).split(',')[1] || '').length;
export const ent = (m) => m / E6;
/** n / 10^k en millionièmes. */
export const dix = (n, k) => BigInt(n) * 10n ** BigInt(6 - k);
export const NOMD = ['unités', 'dixièmes', 'centièmes', 'millièmes', 'dix-millièmes'];
export const nomD = (n, k) => `${grp(n)} ${NOMD[k].slice(0, n > 1 ? undefined : -1)}`;
