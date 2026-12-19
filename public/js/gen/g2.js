// Chapitre 2 — Le nombre 1 000 000. N1 : 6 chiffres, ni 0 ni 9. N2 : 6 chiffres avec des 0 et des 9. N3 : 4 à 6 chiffres donnés par le boulier, des étiquettes ou le compteur.
import { nombre, ri, pick } from './outils.js';
import { grouper } from './nombres.js';
import { completerMillion } from '../num/fabrique.js';
export function gen2(r, niv) {
  if (niv === 1) { const v = Array.from({ length: 6 }, () => ri(r, 1, 8)).join(''); return { ...completerMillion({ nombre: v }), type: 'nombre' }; }
  if (niv === 2) { const T = Array.from({ length: 6 }, () => ri(r, 1, 9)), i = ri(r, 1, 5); let j = ri(r, 0, 5); if (j === i) j = (j + 1) % 6; T[i] = 0; T[j] = 9; if (!T[0]) T[0] = 4; return { ...completerMillion({ nombre: T.join('') }), type: 'nombre' }; }
  const t = pick(r, ['boulier', 'etiquettes', 'compteur']), v = nombre(r, ri(r, 4, 6), ri(r, 1, 2));
  return { ...completerMillion(t === 'etiquettes' ? { etiquettes: grouper(r, v, 'echange') } : { [t]: v }), type: t };
}
