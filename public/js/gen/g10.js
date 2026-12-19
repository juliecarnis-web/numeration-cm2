// Chapitre 10 — Placer sur une demi-droite graduée. N1 : une ou deux unités à partir de 0 à 3. N2 : trois unités, entiers plus grands. N3 : un dixième partagé en centièmes (zoom).
import { ri, pick } from './outils.js';
import { D, dix } from '../num/dec.js';
import { lireAbscisse, placerDecimal } from '../num/fabrique2.js';
export function gen10(r, niv) {
  const f = r() < 0.6 ? lireAbscisse : placerDecimal, j = (nb) => { let k; do k = ri(r, 1, nb * 10 - 1); while (k % 10 === 0); return k; };
  if (niv === 1) { const nb = ri(r, 1, 2); return f(String(ri(r, 0, 4)), nb, j(nb), 1); }
  if (niv === 2) return f(String(ri(r, 3, 48)), 3, j(3), 1);
  const nb = ri(r, 1, 2); return f(D(dix(ri(r, 1, 98), 1)), nb, j(nb), 2);
}
