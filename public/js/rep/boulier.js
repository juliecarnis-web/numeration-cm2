// Boulier chinois (suanpan) : repris de Calcul mental CM2 (public/js/abacus.js) — 10 tiges, 2 boules hautes (5) et 5 boules basses (1),
// mêmes dimensions, mêmes couleurs, points blancs une tige sur trois.
// Ajouts pour la numération : boules actives mises en valeur, tige entourée, rangs écrits sous les tiges, boulier à manipuler.
import { ABR, avec, P, chiffre } from './rangs.js';

export const RODS = 10;
/** Valeur de chaque tige, de gauche à droite. */
export const colsDe = (v, rods = RODS) => Array.from({ length: rods }, (_, i) => chiffre(v, rods - 1 - i));
/** Nombre porté par les tiges (une tige peut porter plus de 9 : 10 unités = 1 dizaine). */
export const valeurDe = (cols) => cols.reduce((s, c, i) => s + BigInt(c) * P(cols.length - 1 - i), 0n);

/** Dessin. cols : valeur (0 à 15) de chaque tige ; actives : boules inactives grisées ; tige : indice d'une tige entourée ; rangs : lettres sous les tiges. */
export function boulierSvg({ cols, actives = false, tige = null, rangs = false, jeu = false, jusqua = null }) {
  const rods = cols.length, RW = 38, M = 14, W = rods * RW + 2 * M, H0 = 206, H = H0 + (rangs ? 48 : 0), beam = 76, bh = 12, bw = 32, bhg = 15;
  const cx = (i) => M + RW * i + RW / 2;
  const lab = jeu ? 'Boulier à manipuler' : `Boulier de ${rods} tiges. De gauche à droite, boules hautes et boules basses contre la barre : ${cols.map((v) => `${Math.min(2, Math.floor(v / 5))} et ${v - 5 * Math.min(2, Math.floor(v / 5))}`).join(' ; ')}.`;
  let s = `<svg class="abacus${jeu ? ' jeu' : ''}" viewBox="0 0 ${W} ${H}" role="${jeu ? 'group' : 'img'}" aria-label="${lab}"><rect x="2" y="2" width="${W - 4}" height="${H0 - 4}" rx="16" fill="#f6ecd9" stroke="#3a2a1b" stroke-width="4"/>`;
  if (tige !== null) s += `<rect x="${cx(tige) - RW / 2 + .5}" y="5" width="${RW - 1}" height="${H0 - 10}" rx="8" fill="#ffe27a" opacity=".75"/>`;
  for (let i = 0; i < rods; i++) s += `<line x1="${cx(i)}" y1="10" x2="${cx(i)}" y2="${H0 - 10}" stroke="#8c7a63" stroke-width="3"/>`;
  s += `<rect x="${M - 4}" y="${beam}" width="${W - 2 * M + 8}" height="${bh}" rx="3" fill="#2a1d12"/>`;
  for (let i = 0; i < rods; i++) if ((rods - 1 - i) % 3 === 0) s += `<circle cx="${cx(i)}" cy="${beam + bh / 2}" r="2.6" fill="#fff"/>`;
  for (let i = 0; i < rods; i++) {
    const v = jusqua !== null && i > jusqua ? 0 : cols[i], up = Math.min(2, Math.floor(v / 5)), low = v - 5 * up, r = rods - 1 - i;
    const bead = (y, on, c, st, d) => `<rect ${jeu ? `data-b="${i}:${d}" ` : ''}class="bd" x="${cx(i) - bw / 2}" y="${y}" width="${bw}" height="${bhg}" rx="7.5" fill="${actives && !on ? '#cfc8bb' : c}" stroke="${actives && !on ? '#8f887b' : st}" stroke-width="1.5"/>`;
    let g = '';
    for (let k = 0; k < 2; k++) g += bead(up > k ? beam - bhg - 2 - k * 16 : 8 + (1 - k) * 16, up > k, '#c8372d', '#5a1710', `h${k}`);
    for (let k = 0; k < 5; k++) g += bead(low > k ? beam + bh + 2 + k * 16 : H0 - 8 - (5 - k) * 16, low > k, '#2a5db8', '#102a5e', `b${k}`);
    s += jeu ? `<g class="rod" data-rod="${i}" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="15" aria-valuenow="${v}" aria-valuetext="${avec(v, r)}" aria-label="Tige ${ABR[r]}"><rect x="${cx(i) - RW / 2}" y="4" width="${RW}" height="${H0 - 8}" fill="transparent"/>${g}</g>` : g;
    if (rangs) s += `<text x="${cx(i)}" y="${H0 + 17}" text-anchor="middle" font-size="${r === 9 ? 18.4 : 18.6}" font-weight="700" fill="#141414">${ABR[r]}</text>`;
  }
  if (rangs) for (const [a, nom, c] of [[0, 'unités', '#b4510b'], [3, 'mille', '#1c4e9c'], [6, 'millions', '#2e6b32']]) {
    if (rods <= a) continue;
    const x2 = cx(rods - 1 - a) + 15, x1 = cx(Math.max(0, rods - 1 - a - 2)) - 15;
    s += `<line x1="${x1}" x2="${x2}" y1="${H0 + 24}" y2="${H0 + 24}" stroke="${c}" stroke-width="2.5"/><text x="${Math.max(nom.length * 4.9, (x1 + x2) / 2)}" y="${H0 + 42}" text-anchor="middle" font-size="18.6" font-weight="700" fill="${c}">${nom}</text>`;
  }
  return s + '</svg>';
}

/** Boulier à manipuler : clic sur une boule, ou flèches ↑ ↓ sur une tige. onChange(cols) à chaque geste. Renvoie { set, get }. */
export function monterBoulier(el, { cols, rangs = true, actives = true, onChange = () => {} }) {
  let C = cols.slice(), focus = null;
  const dessine = () => {
    const sc = el.querySelector('.ab-scroll'), x = sc ? sc.scrollLeft : null;
    el.innerHTML = `<div class="ab-scroll">${boulierSvg({ cols: C, rangs, actives, jeu: true })}</div>`;
    const n = el.querySelector('.ab-scroll');
    n.scrollLeft = x === null ? n.scrollWidth : x;
    if (focus !== null) el.querySelector(`[data-rod="${focus}"]`)?.focus({ preventScroll: true });
  };
  const change = (i, v) => { C[i] = Math.max(0, Math.min(15, v)); dessine(); onChange(C.slice()); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]');
    if (!b) return;
    const [i, d] = b.dataset.b.split(':'), k = Number(d[1]), v = C[i], up = Math.min(2, Math.floor(v / 5)), low = v - 5 * up;
    focus = null;
    if (d[0] === 'h') change(Number(i), 5 * (up > k ? k : k + 1) + low);
    else change(Number(i), 5 * up + (low > k ? k : k + 1));
  });
  el.addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-rod]');
    if (!g || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); focus = Number(g.dataset.rod);
    change(focus, C[focus] + (e.key === 'ArrowUp' ? 1 : -1));
  });
  dessine();
  return { get: () => C.slice(), set: (c) => { C = c.slice(); dessine(); } };
}
