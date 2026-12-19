// Pont avec l'accueil « Je révise, je mémorise le CM2 ».
// Ce fichier ne fait rien quand l'appli est ouverte normalement.
// Il s'active seulement quand l'accueil ouvre l'appli dans son cadre, avec ?hub=1 dans l'adresse :
//  - l'en-tête et le pied de page de l'appli sont masqués (l'accueil affiche sa propre barre) ;
//  - l'activité demandée démarre directement (#apprendre?n=03&auto=1, #reviser?n=03&auto=1&q=8…) ;
//  - quand l'élève clique sur « Terminer » (retour à #accueil), l'accueil est prévenu et passe à la suite ;
//  - #catalogue : l'appli envoie à l'accueil la liste de ses chapitres (tirée de content/notions.js),
//    pour que l'accueil soit toujours à jour quand on ajoute ou renomme un chapitre.
export const HUB = new URLSearchParams(location.search).get('hub') === '1' && window.parent !== window;

/** Prévient l'accueil. Aucune donnée personnelle : le type de message, et pour #catalogue la liste des chapitres. */
export function hubSend(type, data = {}) {
  try { window.parent.postMessage({ source: 'jrjm', type, ...data }, '*'); } catch { /* rien */ }
}

/** Envoie la liste des chapitres à l'accueil : [[numéro, titre], …]. */
export function hubCatalogue(notions) {
  hubSend('catalogue', { version: 1, chapitres: notions.map((n) => [String(n.id), String(n.title)]) });
}

if (HUB) {
  document.documentElement.classList.add('in-hub');
  const st = document.createElement('style');
  st.textContent = '.in-hub .site-header, .in-hub .site-foot, .in-hub .skip { display: none !important; }'
    + '.in-hub .hub-done { text-align: center; padding: 15vh 16px; font-size: 1.4rem; }';
  document.head.append(st);
}

/** Écran affiché à la place de l'accueil de l'appli : l'activité est terminée. */
export function hubDoneHtml() {
  return '<div class="hub-done"><p>✓ Activité terminée, bravo !</p><p class="vnote">La suite arrive…</p></div>';
}
