// Tableau de numération : classes, rangs, une ou plusieurs lignes.
// lignes : [{ label, v | cases (tableau de cellules, de gauche à droite), cls, zeros: true = zéros à gauche écrits }]
import { ABR, CLASSES, grp, P, chiffre, longueur } from './rangs.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const NOMS3 = { milliers: ['centaines de milliers', 'dizaines de milliers', 'milliers'], mille: ['centaines de mille', 'dizaines de mille', 'unités de mille'] };
const entete = (r, noms) => (r > 5 ? ['centaines de millions', 'dizaines de millions', 'unités de millions'][8 - r] : r > 2 ? NOMS3[noms][5 - r] : ['centaines', 'dizaines', 'unités'][2 - r]);

export function tableauHtml({ lignes = [], rangs = 6, noms = 'mille', longs = false, tige = null, valeurs = false, alt = '' }) {
  const n = rangs > 6 ? 9 : 6, R = Array.from({ length: n }, (_, i) => n - 1 - i), lab = lignes.some((l) => l.label);
  const c = (r) => CLASSES[Math.floor(r / 3)].c, on = (r) => (tige === r ? ' on' : ''), deb = (r) => (r % 3 === 2 ? ' deb' : '');
  let h = `<div class="tn-wrap"><table class="tnum n${n}"${alt ? ` aria-label="${esc(alt)}"` : ''}><thead><tr>${lab ? '<td class="vide"></td>' : ''}${(n === 9 ? [2, 1, 0] : [1, 0]).map((k) => `<th colspan="3" class="${CLASSES[k].c} deb" scope="colgroup">${CLASSES[k].nom}</th>`).join('')}</tr>`;
  if (longs) h += `<tr class="longs">${lab ? '<td class="vide"></td>' : ''}${R.map((r) => `<th class="${c(r)}${deb(r)}">${entete(r, noms)}</th>`).join('')}</tr>`;
  h += `<tr>${lab ? '<td class="vide"></td>' : ''}${R.map((r) => `<th scope="col" class="abr ${c(r)}${deb(r)}${on(r)}"><abbr title="${entete(r, noms)}">${ABR[r]}</abbr></th>`).join('')}</tr></thead><tbody>`;
  if (valeurs) h += `<tr>${R.map((r) => `<td class="val${deb(r)}"><span>${grp(P(r))}</span></td>`).join('')}</tr>`;
  for (const l of lignes) {
    const cells = l.cases || R.map((r) => (l.v === undefined || l.v === null || (!l.zeros && r >= longueur(l.v)) ? '' : String(chiffre(l.v, r))));
    h += `<tr class="${l.cls || ''}">${lab ? `<th class="rl" scope="row">${esc(l.label || '')}</th>` : ''}${cells.map((x, i) => `<td class="${deb(R[i]).trim()}${on(R[i])}${l.surligne?.includes(R[i]) ? ' neuf' : ''}">${x}</td>`).join('')}</tr>`;
  }
  return `${h}</tbody></table></div>`;
}
