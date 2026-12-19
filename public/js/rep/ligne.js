// Demi-droite (ou droite) graduée générale : nb graduations, un grand trait toutes les « par » graduations, étiquettes labs.
// pts : [{ k (rang de graduation, peut être entre deux), txt ou frac [n, d], c (couleur), croix }]. Sert aux chapitres 3, 5, 10, 12 et 13.
const COL = ['#1f4fbf', '#c62828', '#2e6b32'];
export const geo = (nb, W = 420) => ({ W, x0: 24, w: W - 54, X: (k) => 24 + (k / nb) * (W - 54) });
const cale = (x, t, fs, W) => { const h = String(t).length * fs * 0.29 + 3; return Math.max(h, Math.min(W - h, x)); };
export function ligneSvg({ nb, par, labs, pts = [], alt = '', coupe = false, bande = null, jeu = false, large = 420 }) {
  const { W, X } = geo(nb, large), y = 46, bas = pts.some((p) => p.frac) ? 62 : pts.some((p) => p.txt) ? 34 : pts.length ? 14 : 8, H = y + 8 + bas;
  let s = `<svg class="fsvg ligne${jeu ? ' jeu' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt || `Droite graduée de ${labs[0]} à ${labs[labs.length - 1]}, ${par} graduations entre deux grands traits`}">`;
  if (bande) s += `<rect x="${X(bande[0])}" y="${y - 8}" width="${X(bande[1]) - X(bande[0])}" height="16" fill="#ffe27a"/>`;
  s += `<path d="M${coupe ? 8 : X(0)} ${y}H${W - 10}m-9 -6l9 6l-9 6" fill="none" stroke="#141414" stroke-width="2.4"/>`;
  for (let k = 0; k <= nb; k++) {
    const g = k % par === 0;
    s += `<line x1="${X(k).toFixed(2)}" x2="${X(k).toFixed(2)}" y1="${y - (g ? 13 : par % 2 === 0 && k % par === par / 2 ? 10 : 7)}" y2="${y + (g ? 9 : 0)}" stroke="${g ? '#c62828' : '#141414'}" stroke-width="${g ? 3 : nb > 60 && W < 600 ? 1 : 1.5}"/>`;
    if (g && labs[k / par] !== undefined && labs[k / par] !== '') s += `<text x="${cale(X(k), labs[k / par], 19, W).toFixed(2)}" y="${y - 19}" text-anchor="middle" font-size="19" font-weight="700">${labs[k / par]}</text>`;
  }
  pts.forEach((p, i) => {
    const x = X(p.k), c = p.c || COL[i % 3];
    s += p.croix ? `<path d="M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}" stroke="#1f4fbf" stroke-width="3.2"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`;
    const tx = cale(x, p.txt || '', 19, W);
    if (p.frac) s += `<g font-size="19" font-weight="700" fill="${c}" text-anchor="middle"><text x="${x}" y="${y + 30}">${p.frac[0]}</text><line x1="${x - 14}" x2="${x + 14}" y1="${y + 36}" y2="${y + 36}" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 55}">${p.frac[1]}</text></g>`;
    else if (p.txt) s += `<text x="${tx}" y="${y + 31}" text-anchor="middle" font-size="19" font-weight="700" fill="${c}">${p.txt}</text>`;
  });
  return `${s}</svg>`;
}
