// Générateurs d'exercices : un fichier par chapitre (g0.js … g13.js), 3 niveaux, graine (série reproductible).
import { rng } from './outils.js';
import { gen0 } from './g0.js';
import { gen1 } from './g1.js';
import { gen2 } from './g2.js';
import { gen3 } from './g3.js';
import { gen4 } from './g4.js';
import { gen5 } from './g5.js';
import { gen6 } from './g6.js';
import { gen7 } from './g7.js';
import { gen8 } from './g8.js';
import { gen9 } from './g9.js';
import { gen10 } from './g10.js';
import { gen11 } from './g11.js';
import { gen12 } from './g12.js';
import { gen13 } from './g13.js';
export const GEN = { 0: gen0, 1: gen1, 2: gen2, 3: gen3, 4: gen4, 5: gen5, 6: gen6, 7: gen7, 8: gen8, 9: gen9, 10: gen10, 11: gen11, 12: gen12, 13: gen13 };

/** Un exercice du chapitre ch, au niveau 1, 2 ou 3, pour la graine seed. */
export function generate(ch, niveau, seed) {
  return { ...GEN[ch](rng(Math.imul(seed, 7919) + Number(ch) * 104729 + niveau * 1299709), niveau), ch: Number(ch), niveau, seed };
}
const J = (x) => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? String(v) : v));
/** Ce qui distingue deux exercices : la question posée. */
export const cle = (P) => `${P.ch}|${P.consigne}|${P.expr || P.nombre || ''}|${J(P.support || '')}|${P.type === 'placer' || P.type === 'placer-fin' || P.type === 'placer-dec' ? J(P.champs[0].ligne) : ''}`;
/** Série de count exercices tous différents ; les types d'exercices d'un chapitre alternent. plan : [{ ch, niveau }], répété dans l'ordre. */
export function series(plan, count, seed0 = Date.now() % 1e9) {
  const out = [], vus = new Set(), dernier = {};
  for (let s = seed0, k = 0; out.length < count && k < count * 200; s++, k++) {
    const { ch, niveau } = plan[out.length % plan.length], P = generate(ch, niveau, s), c = cle(P);
    if (vus.has(c) || (dernier[ch]?.type === P.type && dernier[ch].n < 12 && dernier[ch].n++ >= 0)) continue;
    vus.add(c); dernier[ch] = { type: P.type, n: 0 }; out.push(P);
  }
  return out;
}
