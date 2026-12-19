// Moteur d'écritures fractionnaires : générer une fraction, l'écrire de toutes les façons, la dessiner.
// Entiers exacts uniquement. Servira aux chapitres 5 à 10 (leçons, générateurs, TNI, BEX).
import { enLettres } from './lettres.js';
import { grp } from './rangs.js';

export const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
/** Fraction affichée avec sa barre. */
export const fracHtml = (n, d) => `<span class="frac" role="img" aria-label="${n} sur ${d}"><span class="num">${typeof n === 'number' ? grp(n) : n}</span><span class="den">${typeof d === 'number' ? grp(d) : d}</span></span>`;
export function simplifier(n, d) { const g = pgcd(n, d) || 1; return [n / g, d / g]; }
/** Partie entière et reste : 11/4 → { e: 2, r: 3 } (2 + 3/4). */
export const decomposer = (n, d) => ({ e: Math.floor(n / d), r: n % d });
/** Fractions égales : par multiplication (×2, ×3…), et la fraction simplifiée si elle existe. */
export function egales(n, d, nb = 3) {
  const [a, b] = simplifier(n, d), out = b !== d ? [[a, b]] : [];
  for (let k = 2; out.length < nb; k++) out.push([n * k, d * k]);
  return out;
}
/** Écriture décimale exacte (chaîne française) ou null si elle n'existe pas (1/3) ou dépasse 3 décimales. */
export function decimale(n, d) {
  for (let s = 0; s <= 3; s++) {
    const m = n * 10 ** s;
    if (m % d === 0) { const t = String(m / d).padStart(s + 1, '0'); return s ? `${grp(t.slice(0, -s))},${t.slice(-s)}` : grp(t); }
  }
  return null;
}
/** Fraction décimale égale (dénominateur 10, 100, 1 000) ou null. */
export function fractionDecimale(n, d) { for (const D of [10, 100, 1000]) if ((n * D) % d === 0) return [(n * D) / d, D]; return null; }
/** Nom des parts : demi, tiers, quart, cinquième… */
export function nomPart(d, pl) {
  const x = { 2: 'demi', 3: 'tiers', 4: 'quart' }[d]
    || `${enLettres(d).replace(/(cent|vingt)s$/, '$1').replace(/cinq$/, 'cinqu').replace(/neuf$/, 'neuv').replace(/e$/, '')}ième`;
  return pl && d !== 3 ? `${x}s` : x;
}
export const fracLettres = (n, d) => `${enLettres(n)} ${nomPart(d, n > 1)}`;

/** Toutes les écritures d'une fraction : [{ cle, label, html }]. */
export function ecritures(n, d) {
  const { e, r } = decomposer(n, d), L = [];
  L.push({ cle: 'fraction', label: 'Écriture fractionnaire', html: fracHtml(n, d) });
  L.push({ cle: 'lettres', label: 'En lettres', html: fracLettres(n, d) });
  L.push({ cle: 'entier', label: 'Entier + fraction', html: r === 0 ? `${fracHtml(n, d)} = ${e}` : e ? `${fracHtml(n, d)} = ${fracHtml(e * d, d)} + ${fracHtml(r, d)} = ${e} + ${fracHtml(r, d)}` : `0 + ${fracHtml(r, d)} (plus petite que 1)` });
  L.push({ cle: 'egales', label: 'Fractions égales', html: [[n, d], ...egales(n, d)].map(([a, b]) => fracHtml(a, b)).join(' = ') });
  const D = fractionDecimale(n, d);
  L.push({ cle: 'decimale', label: 'Fraction décimale et nombre décimal', html: D ? `${D[1] === d ? '' : `${fracHtml(n, d)} = `}${fracHtml(D[0], D[1])} = ${decimale(n, d)}` : 'Pas d’écriture décimale exacte.' });
  return L;
}

const ROSE = '#e57373';
/** Bandes unité partagées en d parts égales, n parts coloriées. */
export function bandesSvg(n, d, { vide = false } = {}) {
  const U = Math.max(1, Math.ceil(n / d)), W = 600, H = 46, G = 14, T = U * (H + G) - G + 4;
  let s = `<svg class="fsvg" viewBox="0 0 ${W} ${T}" role="img" aria-label="${U} bande${U > 1 ? 's' : ''} unité partagée${U > 1 ? 's' : ''} en ${d} parts égales, ${n} part${n > 1 ? 's' : ''} coloriée${n > 1 ? 's' : ''}">`;
  for (let u = 0; u < U; u++) {
    const y = 2 + u * (H + G), w = (W - 4) / d;
    for (let k = 0; k < d; k++) s += `<rect x="${(2 + k * w).toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${H}" fill="${u * d + k < n && !vide ? ROSE : '#fff'}" stroke="#141414" stroke-width="${d > 40 ? 0.4 : 1.2}"/>`;
    s += `<rect x="2" y="${y}" width="${W - 4}" height="${H}" fill="none" stroke="#141414" stroke-width="3"/>`;
  }
  return s + '</svg>';
}
/** Demi-droite graduée : unités en rouge (comme dans le manuel), d parts par unité, point sur n/d. */
export function droiteSvg(n, d, { point = true, W = 640 } = {}) {
  const U = Math.max(2, Math.floor(n / d) + 1), y = 44, x0 = 24, w = (W - 60) / U, X = (k) => x0 + (k / d) * w, pas = d > 60 ? d / 10 : 1;
  let s = `<svg class="fsvg" viewBox="0 0 ${W} 112" role="img" aria-label="Demi-droite graduée de 0 à ${U}, chaque unité partagée en ${d} parts égales${point ? `, point sur ${n} sur ${d}` : ''}"><path d="M${x0} ${y}H${W - 12}m-9 -6l9 6l-9 6" fill="none" stroke="#141414" stroke-width="2.5"/>`;
  for (let k = 0; k <= U * d; k += pas) { const M = k % d === 0; s += `<line x1="${X(k).toFixed(2)}" x2="${X(k).toFixed(2)}" y1="${y - (M ? 13 : 8)}" y2="${y + (M ? 13 : 0)}" stroke="${M ? '#c62828' : '#141414'}" stroke-width="${M ? 3 : U * d / pas > 60 ? 0.8 : 1.5}"/>`; if (M) s += `<text x="${X(k)}" y="${y - 20}" text-anchor="middle" font-size="18" font-weight="700">${k / d}</text>`; }
  if (point) s += `<circle cx="${X(n).toFixed(2)}" cy="${y}" r="7" fill="#1f4fbf" stroke="#fff" stroke-width="2"/><g font-size="18" font-weight="700" fill="#1f4fbf" text-anchor="middle"><text x="${X(n)}" y="${y + 32}">${n}</text><line x1="${X(n) - 14}" x2="${X(n) + 14}" y1="${y + 38}" y2="${y + 38}" stroke="#1f4fbf" stroke-width="2"/><text x="${X(n)}" y="${y + 56}">${d}</text></g>`;
  return s + '</svg>';
}
/** Fraction au hasard. niveau 1 : plus petite que 1, parts simples ; 2 : jusqu'à 3 unités ; 3 : fractions décimales et grands dénominateurs. */
export function genFraction(r, niveau = 1) {
  const pick = (a) => a[Math.floor(r() * a.length)], ent = (a, b) => a + Math.floor(r() * (b - a + 1));
  if (niveau === 1) { const d = pick([2, 3, 4, 5, 6, 8, 10]); return [ent(1, d - 1), d]; }
  if (niveau === 2) { const d = pick([2, 3, 4, 5, 6, 8, 10, 12]); let n; do n = ent(d + 1, 3 * d); while (n % d === 0); return [n, d]; }
  const d = pick([12, 15, 16, 20, 25, 100, 100]); let n; do n = ent(Math.ceil(d / 4), 2 * d + Math.floor(d / 2)); while (n % d === 0); return [n, d];
}
