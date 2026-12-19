// Une représentation = une fiche { t, … }. Le même rendu sert partout : leçons, exemples guidés, exercices, corrections, TNI, BEX.
import { boulierSvg, colsDe, RODS } from './boulier.js';
import { tableauHtml } from './tableau.js';
import { cartonsHtml, etiquettesHtml, compteurHtml, cubesHtml } from './materiel.js';
import { bandesSvg, droiteSvg } from './fraction.js';
import { ligneSvg } from './ligne.js';
import { tabDecHtml, carresHtml, cubesDecHtml, superposeHtml, bandesOp } from './decimal.js';

export function rep(S) {
  switch (S.t) {
    case 'boulier': return `<div class="r-boulier">${boulierSvg({ ...S, cols: S.cols || colsDe(S.v, S.rods || RODS) })}</div>`;
    case 'tableau': return tableauHtml(S);
    case 'cartons': return cartonsHtml(S);
    case 'etiquettes': return etiquettesHtml(S);
    case 'compteur': return `<div class="r-compteur">${compteurHtml(S)}</div>`;
    case 'compteurs': return `<div class="r-compteur">${S.liste.map(compteurHtml).join('<b aria-hidden="true">→</b>')}</div>`;
    case 'cubes': return cubesHtml(S);
    case 'bandes': return bandesSvg(S.n, S.d, S);
    case 'droite': return droiteSvg(S.n, S.d, S);
    case 'ligne': return ligneSvg(S);
    case 'tabdec': return tabDecHtml(S);
    case 'carres': return carresHtml(S);
    case 'cubesdec': return cubesDecHtml(S);
    case 'superpose': return superposeHtml(S);
    case 'bop': return bandesOp(S);
    default: throw new Error(`représentation inconnue : ${S.t}`);
  }
}
