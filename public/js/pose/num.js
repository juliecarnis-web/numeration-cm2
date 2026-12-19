// Nombres décimaux EXACTS : un décimal = { m: BigInt (mantisse ≥ 0), s: nombre de décimales }.
// 3,25 → { m: 325n, s: 2 }. Aucun flottant n'est jamais utilisé pour un calcul.
export const NBSP = ' ';   // espace insécable (avant ? ! : ;)
export const NNBSP = ' ';  // espace fine insécable (milliers)

export const dec = (m, s = 0) => ({ m: BigInt(m), s });
export const P10 = (k) => 10n ** BigInt(k);

/** Lit « 1 234,5 », « 1234.5 », « 0,07 ». Lève une erreur si invalide. */
export function parseDec(str) {
  const t = String(str).replace(/[\s  ]/g, '').replace('.', ',');
  if (!/^\d+(,\d+)?$/.test(t)) throw new Error(`nombre illisible : ${str}`);
  const [i, f = ''] = t.split(',');
  return { m: BigInt(i + f), s: f.length };
}
/** Même valeur à l'échelle s (s ≥ x.s). */
export const scaleTo = (x, s) => ({ m: x.m * P10(s - x.s), s });
/** Retire les zéros inutiles de la partie décimale. */
export function norm(x) {
  let { m, s } = x;
  while (s > 0 && m % 10n === 0n) { m /= 10n; s--; }
  return { m, s };
}
export const eq = (a, b) => { const s = Math.max(a.s, b.s); return scaleTo(a, s).m === scaleTo(b, s).m; };
export const cmp = (a, b) => { const s = Math.max(a.s, b.s); const x = scaleTo(a, s).m, y = scaleTo(b, s).m; return x < y ? -1 : x > y ? 1 : 0; };
export const add = (a, b) => { const s = Math.max(a.s, b.s); return { m: scaleTo(a, s).m + scaleTo(b, s).m, s }; };
export const sub = (a, b) => { const s = Math.max(a.s, b.s); return { m: scaleTo(a, s).m - scaleTo(b, s).m, s }; };
export const mul = (a, b) => ({ m: a.m * b.m, s: a.s + b.s });
/** Partie entière et nombre de décimales. */
export const intPart = (x) => x.m / P10(x.s);
export const isInt = (x) => norm(x).s === 0;

/** Chiffres de la mantisse (chaîne), complétée à gauche pour avoir au moins un chiffre avant la virgule. */
export function digitsOf(x) {
  let d = x.m.toString();
  if (d.length <= x.s) d = d.padStart(x.s + 1, '0');
  return d;
}
const group3 = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
/** Écriture française : virgule, espace fine insécable des milliers. keep = garder l'échelle (zéros utiles). */
export function fmt(x, { keep = false } = {}) {
  const y = keep ? x : norm(x);
  const d = digitsOf(y);
  const ip = d.slice(0, d.length - y.s), fp = d.slice(d.length - y.s);
  return group3(ip) + (y.s ? ',' + fp : '');
}
/** Nombre de chiffres de la partie entière (0 compte pour 1). */
export const intDigits = (x) => intPart(x).toString().length;
/** Nombre total de chiffres écrits (sans zéro inutile). */
export const nDigits = (x) => { const y = norm(x); return digitsOf(y).length; };

// ───────────── Aléatoire reproductible (graine) ─────────────
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
