// Ce que « Dans ma classe ! » doit savoir de CETTE appli (Numération). Le reste est dans pont-prof.js, commun à toutes les applis.
// Ici, la fiche et la projection d'un exercice sont celles de l'appli elle-même : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI ».
import { NOTIONS } from './content/notions.js';
import { GEN } from './gen/index.js';
import { chapOf, apercu } from './num/manuel.js';
import * as store from './store.js';
import { unlock } from './coffre.js';

/** Chapitre d'un exercice, avec le même numéro que dans la liste des notions. */
const chapitreDe = (n) => String(chapOf(n));
export const APPLI = {
  id: 'numeration',
  store,
  deverrouiller: (mdp) => unlock(mdp),
  /** [[numéro, titre], …] : public, tiré de content/notions.js. */
  chapitres: () => NOTIONS.filter((n) => GEN[n.n]).map((n) => [String(n.id), String(n.title)]),
  /** Liste des exercices du coffre ouvert. */
  exercices: (coffre) => coffre.EXERCICES.map((e) => ({ n: e.n, chapitre: chapitreDe(e.n), titre: apercu(e) })),
  /** Écrans ouverts directement sur une notion : l'adresse de l'appli, puis son bouton de lancement. */
  ouvrir: {
    apprendre: { adresse: (id) => `#apprendre?n=${id}` },
    classe: {
      adresse: () => '#classe', bouton: '#go:not([disabled])', prefs: ['classeAct', 'classeEx', 'classeQcm', 'projNum'],
      avant(ch) {
        const s = store.getPref('classeEx', null), cols = s?.cols?.length === 3 ? s.cols : [1, 2, 3].map((niveau) => ({ niveau }));
        store.setPref('classeAct', 'ex'); store.setPref('classeEx', { n: 3, count: 5, mode: 'tableau', time: 0, auto: false, son: true, ...s, tab: 0, cols: cols.map((c) => ({ ...c, ch })) });
        store.setPref('classeQcm', { ids: [String(ch)], count: 8, sorte: 'tout' });
      },
    },
  },
};
