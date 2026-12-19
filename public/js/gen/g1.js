// Chapitre 1 — Les nombres jusqu'à 999 999. N1 : boulier, cartons, étiquettes rangés, 4 ou 5 chiffres.
// N2 : 5 ou 6 chiffres, des groupes de 10 et plus à échanger. N3 : échanges, zéros et étiquettes dans le désordre.
import { nombre, ri, pick } from './outils.js';
import { grouper, melange } from './nombres.js';
import { P } from '../rep/rangs.js';
import { ecrireNombre } from '../num/fabrique.js';
export function gen1(r, niv) {
  const t = pick(r, ['boulier', 'cartons', 'etiquettes']);
  const v = niv === 1 ? nombre(r, ri(r, 4, 5)) : niv === 2 ? nombre(r, ri(r, 5, 6)) : nombre(r, 6, ri(r, 1, 3));
  let s;
  if (t === 'boulier') s = { boulier: v };
  else if (t === 'cartons') {
    // cartons du manuel : 1 000, 100, 10 et 1 ; N2 et N3 : jusqu'à 60 cartons de 1 000
    const w = niv === 1 ? nombre(r, 4) : BigInt(ri(r, 11, 60)) * 1000n + (niv === 2 ? nombre(r, 3) : nombre(r, 3, ri(r, 1, 2)));
    s = { cartons: [[1000, Number(w / 1000n)], ...[2, 1, 0].map((k) => [Number(P(k)), Number((w / P(k)) % 10n)])].filter((x) => x[1]) };
  } else { const G = grouper(r, v, niv === 1 ? 'range' : 'echange'); s = { etiquettes: niv === 3 ? melange(r, G) : G }; }
  return { ...ecrireNombre(s), type: t };
}
