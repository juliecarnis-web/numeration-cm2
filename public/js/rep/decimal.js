// Représentations des nombres décimaux et des calculs de fractions : tableau avec partie décimale, carrés de 100 cases, cubes décimaux,
// cartons superposés (chapitre 4), bandes pour additionner ou soustraire (chapitres 6 et 7).
import { solide, tasDe } from './materiel.js';
import { COUL, grp } from './rangs.js';

const ENTETE = ['unités', 'dizaines', 'centaines', 'milliers'], AB = ['U', 'D', 'C', 'UM'], DEC = ['dixièmes', 'centièmes', 'millièmes', 'dix-mill.'], FR = ['1/10', '1/100', '1/1 000', '1/10 000'];
/** lignes : [{ v: '12,09', zeros: nombre de décimales visé (zéros ajoutés en rouge), label, cls }] ; entoure : rang décimal entouré (0 = dixièmes) ; hl : colonne surlignée. */
export function tabDecHtml({ lignes, entoure = null, hl = null, mini = 2 }) {
  const P = lignes.map((l) => { const [a, b = ''] = l.v.replace(/\s/g, '').split(','); return { ...l, a, b, B: b.padEnd(l.zeros || 0, '0') }; });
  const ne = Math.max(1, ...P.map((p) => p.a.length)), nd = Math.max(mini, ...P.map((p) => p.B.length)), lab = P.some((p) => p.label);
  let h = `<div class="tn-wrap"><table class="tnum tdec"><thead><tr>${lab ? '<td class="vide"></td>' : ''}<th class="pe deb" colspan="${ne}">Partie entière</th><th class="vir"></th><th class="pd" colspan="${nd}">Partie décimale</th></tr><tr>${lab ? '<td class="vide"></td>' : ''}${Array.from({ length: ne }, (_, i) => `<th class="pe abr${i ? '' : ' deb'}"><abbr title="${ENTETE[ne - 1 - i] || ''}">${AB[ne - 1 - i] || ''}</abbr></th>`).join('')}<th class="vir">,</th>${Array.from({ length: nd }, (_, i) => `<th class="pd nomd${hl === i ? ' on' : ''}">${DEC[i]}</th>`).join('')}</tr></thead><tbody>`;
  for (const p of P) {
    h += `<tr class="${p.cls || ''}">${lab ? `<th class="rl" scope="row">${p.label || ''}</th>` : ''}${[...p.a.padStart(ne, ' ')].map((c, i) => `<td class="${i ? '' : 'deb'}${hl === 'e' ? ' on' : ''}">${c.trim()}</td>`).join('')}<td class="vir">${p.B ? ',' : ''}</td>${Array.from({ length: nd }, (_, i) => `<td class="${hl === i ? 'on' : ''}${i >= p.b.length && p.B[i] ? ' neuf' : ''}">${entoure === i && p.B[i] ? `<span class="rond">${p.B[i]}</span>` : p.B[i] || ''}</td>`).join('')}</tr>`;
  }
  return `${h}</tbody></table></div>`;
}
/** Unités entières (carrés pleins) et centièmes : 1 carré = 1 unité = 100 centièmes ; 1 bande = 1 dixième. */
export function carresHtml({ ent, cent }) {
  const carre = (n) => { let s = '<svg viewBox="0 0 104 104" aria-hidden="true">'; for (let k = 0; k < 100; k++) s += `<rect x="${2 + Math.floor(k / 10) * 10}" y="${2 + (k % 10) * 10}" width="10" height="10" fill="${k < n ? (k < Math.floor(n / 10) * 10 ? '#6fa8dc' : '#f4a261') : '#fff'}" stroke="#555" stroke-width=".7"/>`; return `${s}<rect x="2" y="2" width="100" height="100" fill="none" stroke="#141414" stroke-width="2"/></svg>`; };
  const plein = '<svg viewBox="0 0 104 104" aria-hidden="true"><rect x="2" y="2" width="100" height="100" fill="#ffd166" stroke="#141414" stroke-width="2"/><text x="52" y="66" text-anchor="middle" font-size="40" font-weight="700">1</text></svg>';
  const nb = ent > 5 ? `<span class="cfois">${grp(ent)} ×</span>${plein}` : plein.repeat(ent), d = Math.floor(cent / 10), c = cent % 10;
  return `<div class="carres" role="img" aria-label="${ent} unités et ${cent} centièmes">${ent ? `<figure><div>${nb}</div><figcaption>${grp(ent)} unité${ent > 1 ? 's' : ''}</figcaption></figure>` : ''}${cent ? `<figure><div>${carre(cent)}</div><figcaption>${d ? `${d} dixième${d > 1 ? 's' : ''}` : ''}${d && c ? ' et ' : ''}${c ? `${c} centième${c > 1 ? 's' : ''}` : ''}</figcaption></figure>` : ''}</div>`;
}
/** Cubes décimaux : 1 plaque = 1 unité, 1 barre = 1 dixième, 1 petit cube = 1 centième. Les millièmes restent dans le tableau. */
export function cubesDecHtml({ ent, dix, cen }) {
  const f = (svg, n, nom, val) => (n ? `<figure class="cub"><div>${n > 9 ? `<span class="cfois">${grp(n)} ×</span>${svg}` : svg.repeat(n)}</div><figcaption>${grp(n)} ${nom}${n > 1 ? 's' : ''}<small>${val}</small></figcaption></figure>` : '');
  return `<div class="cubes">${f(solide(10, 10, 1, '#ffd166', 0.9), ent, 'unité', '1 plaque = 1')}${f(solide(1, 10, 1, '#6fa8dc', 0.9), dix, 'dixième', '1 barre = 0,1')}${f(solide(2, 2, 2, '#f4a261', 1).replace(/<path d="[^"]*" fill="none"[^>]*>/, ''), cen, 'centième', '1 petit cube = 0,01')}</div>`;
}
/** Cartons-nombres à superposer : un carton par chiffre non nul, alignés à droite ; superposés, ils forment le nombre. */
export function superposeHtml({ v }) {
  const T = tasDe(v);
  return `<div class="superp" role="img" aria-label="Cartons : ${T.map(([p, n]) => grp(p * BigInt(n))).join(', ')}">${T.map(([p, n]) => `<span style="background:${COUL[String(p).length - 1]}">${grp(p * BigInt(n))}</span>`).join('')}</div>`;
}
/** a/d + b/d ou a/d − b/d sur des bandes unité : a en rouge, b en bleu (ajouté) ou barré (enlevé). */
export function bandesOp({ a, b, d, op }) {
  const T = op === '+' ? a + b : a, U = Math.max(1, Math.ceil(T / d)), W = 600, H = 42, G = 12, w = (W - 4) / d;
  let s = `<svg class="fsvg bop" viewBox="0 0 ${W} ${U * (H + G) - G + 4}" role="img" aria-label="${a} parts ${op === '+' ? 'et encore' : 'dont on enlève'} ${b} parts, chaque unité partagée en ${d}">`;
  for (let u = 0; u < U; u++) {
    const y = 2 + u * (H + G);
    if (d > 40) { // trop de parts pour toutes les tracer : on garde les quantités coloriées, sans les traits
      const z = (i, j, f) => { const x0 = Math.max(0, i - u * d), x1 = Math.min(d, j - u * d); return x1 > x0 ? `<rect x="${(2 + x0 * w).toFixed(2)}" y="${y}" width="${((x1 - x0) * w).toFixed(2)}" height="${H}" fill="${f}" stroke="#141414" stroke-width="1.2"/>${f === '#eee' ? `<path d="M${(5 + x0 * w).toFixed(1)} ${y + 5}L${(x1 * w - 1).toFixed(1)} ${y + H - 5}M${(x1 * w - 1).toFixed(1)} ${y + 5}L${(5 + x0 * w).toFixed(1)} ${y + H - 5}" stroke="#b45309" stroke-width="2"/>` : ''}` : ''; };
      s += `<rect x="2" y="${y}" width="${W - 4}" height="${H}" fill="#fff"/>` + (op === '+' ? z(0, a, '#e57373') + z(a, a + b, '#7db3e8') : z(0, a - b, '#e57373') + z(a - b, a, '#eee'));
    } else for (let k = 0; k < d; k++) {
      const i = u * d + k, x = 2 + k * w, ote = op === '-' && i >= a - b && i < a;
      s += `<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${H}" fill="${op === '+' ? (i < a ? '#e57373' : i < a + b ? '#7db3e8' : '#fff') : i < a - b ? '#e57373' : ote ? '#eee' : '#fff'}" stroke="#141414" stroke-width="1.2"/>`;
      if (ote) s += `<path d="M${(x + 3).toFixed(1)} ${y + 5}L${(x + w - 3).toFixed(1)} ${y + H - 5}M${(x + w - 3).toFixed(1)} ${y + 5}L${(x + 3).toFixed(1)} ${y + H - 5}" stroke="#b45309" stroke-width="2"/>`;
    }
    s += `<rect x="2" y="${y}" width="${W - 4}" height="${H}" fill="none" stroke="#141414" stroke-width="3"/>`;
  }
  return `${s}</svg>`;
}
