// Matériel de numération : cartons (1 000, 100, 10, 1 empilés comme dans le manuel), étiquettes par unité de numération,
// compteur, cubes (unité, barre, plaque, cube), décompositions.
import { avec, COUL, grp, P, chiffre, longueur, NOMS, ABR } from './rangs.js';
const rangDe = (val) => String(val).length - 1;

/** tas : [[valeur, nombre], …]. Colonnes de 10 cartons au plus, posées sur la même ligne de base. */
export function cartonsHtml({ tas }) {
  let h = '';
  for (const [val, nb] of tas) for (let k = nb; k > 0; k -= 10) {
    const n = Math.min(10, k), r = rangDe(val);
    h += `<span class="cpile">${`<span class="carton" style="background:${COUL[r]}">${grp(val)}</span>`.repeat(n)}</span>`;
  }
  const alt = tas.filter((t) => t[1]).map(([v, n]) => `${n} carton${n > 1 ? 's' : ''} ${grp(v)}`).join(', ');
  return `<div class="cartons" role="img" aria-label="${alt || 'Aucun carton'}">${h || '<span class="vnote">Aucun carton : 0</span>'}</div>`;
}
/** Les tas d'un nombre : un tas par rang. */
export const tasDe = (v) => Array.from({ length: longueur(v) }, (_, i) => longueur(v) - 1 - i).map((r) => [P(r), chiffre(v, r)]).filter((t) => t[1]);

/** groupes : [[nombre, rang], …] → étiquettes « 4 centaines de milliers ». */
export function etiquettesHtml({ groupes }) {
  return `<div class="etiqs">${groupes.map(([n, r]) => `<span class="etiq" style="background:${COUL[r]}">${avec(n, r)}</span>`).join('') || '<span class="etiq">0 unité</span>'}</div>`;
}
export const groupesDe = (v) => tasDe(v).map(([val, n]) => [n, rangDe(val)]);

/** Compteur à rouleaux. rouges : nombre de chiffres de droite en rouge (comme sur la leçon 02). */
export function compteurHtml({ v, rouleaux = 6, rouges = 0 }) {
  const s = String(v).padStart(rouleaux, '0');
  return `<span class="compteur" role="img" aria-label="Compteur : ${grp(s)}">${[...s].map((d, i) => `<i class="${(s.length - i) % 3 === 0 && i ? 'esp' : ''}${i >= s.length - rouges ? ' r' : ''}">${d}</i>`).join('')}</span>`;
}

// ── Cubes : un petit cube = 1, une barre = 10, une plaque = 100, un gros cube = 1 000. Même forme dans chaque classe. ──
export function solide(w, h, d, c, sw) {
  const u = 4.4, k = 2.2, X = (x, z) => 1 + x * u + z * k, Y = (y, z) => 1 + (h - y) * u + (d - z) * k;
  const p = (pts, f) => `<path d="M${pts.map(([x, y, z]) => `${X(x, z).toFixed(1)} ${Y(y, z).toFixed(1)}`).join('L')}Z" fill="${f}" stroke="#222" stroke-width="${sw}"/>`;
  let s = p([[0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0]], c) + p([[0, h, 0], [w, h, 0], [w, h, d], [0, h, d]], '#fff') + p([[w, 0, 0], [w, 0, d], [w, h, d], [w, h, 0]], '#0002');
  let g = '';
  const l = (a, b) => { g += `M${X(a[0], a[2]).toFixed(1)} ${Y(a[1], a[2]).toFixed(1)}L${X(b[0], b[2]).toFixed(1)} ${Y(b[1], b[2]).toFixed(1)}`; };
  for (let i = 1; i < w; i++) { l([i, 0, 0], [i, h, 0]); l([i, h, 0], [i, h, d]); }
  for (let j = 1; j < h; j++) { l([0, j, 0], [w, j, 0]); l([w, j, 0], [w, j, d]); }
  for (let z = 1; z < d; z++) { l([0, h, z], [w, h, z]); l([w, 0, z], [w, h, z]); }
  s += `<path d="${g}" fill="none" stroke="#222" stroke-width=".45"/>`;
  const W = 2 + w * u + d * k, H = 2 + h * u + d * k;
  return `<svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" aria-hidden="true">${s}</svg>`;
}
const CL = ['#ffbe7a', '#9cc4f5', '#a8d99c'];
export function cubesHtml({ v }) {
  const T = tasDe(v);
  if (!T.length) return '<div class="cubes"><span class="vnote">Aucun cube : 0</span></div>';
  return `<div class="cubes">${T.map(([val, n]) => {
    const r = rangDe(val), cl = Math.floor(r / 3), f = r % 3;
    // classe des unités : petits cubes ; classes suivantes : chaque cube de base vaut 1 000 (ou 1 000 000), dessiné plus gros
    const svg = f === 0 ? (cl ? solide(10, 10, 10, CL[cl], 0.9) : solide(2, 2, 2, CL[0], 1).replace(/<path d="[^"]*" fill="none"[^>]*>/, '')) : f === 1 ? solide(1, 10, 1, CL[cl], 0.9) : solide(10, 10, 1, CL[cl], 0.9);
    return `<figure class="cub" role="img" aria-label="${avec(n, r)}"><div>${svg.repeat(n)}</div><figcaption>${avec(n, r)}<small>1 ${f === 0 ? 'cube' : f === 1 ? 'barre' : 'plaque'} = ${grp(val)}</small></figcaption></figure>`;
  }).join('')}</div>`;
}

/** Décompositions additive et multiplicative (les zéros sont omis). */
export const additive = (v) => tasDe(v).map(([val, n]) => grp(val * BigInt(n))).join(' + ') || '0';
export const multiplicative = (v) => tasDe(v).map(([val, n]) => `(${n} × ${grp(val)})`).join(' + ') || '0';
export { NOMS, ABR };
