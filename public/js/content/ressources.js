// Ressources : les liens des vignettes d'ouverture de chaque chapitre du manuel « Dans mon cahier – Numération ».
// Paramètres de suivi retirés (?si=…, utm_source=…). Titres : d'après les vignettes du manuel ou l'adresse de la page (à vérifier, README).
export const TYPES = { video: { ico: '🎬', label: 'Vidéo' }, site: { ico: '🧩', label: 'À manipuler en ligne' } };
const L = (notion, type, titre, url) => ({ notion: String(notion), type, titre, url, source: /youtu/.test(url) ? 'YouTube' : new URL(url).hostname.replace(/^www\./, '') });
const CAN = 'https://lesfondamentaux.reseau-canope.fr/video/mathematiques/nombres/';
export const RESSOURCES = [
  L(0, 'site', 'Le boulier chinois : présentation (Mickaël Dubost)', 'https://view.genially.com/6383c5cb16821200188606f2'),
  L(0, 'site', 'Le boulier en ligne (Éditions Abacus)', 'https://www.editions-abacus.com/boulier-2019/boulier.php'),
  L(0, 'site', 'Visualiser un nombre sur le boulier japonais', 'https://www.capstolowercase.com/numbers/soroban-japanese-abacus-visualizer'),
  L(1, 'video', 'Les nombres de 10 000 à 999 999 (Les Fondamentaux, Canopé)', `${CAN}les-nombres-superieurs-a-100/les-nombres-de-10-000-a-999-999`),
  L(1, 'site', 'Numop : manipuler les cartons (MiCetF)', 'https://micetf.fr/numop/'),
  L(1, 'site', 'Les blocs de numération (Toy Theater)', 'https://toytheater.com/place-value-mat/'),
  L(2, 'video', 'Les grands nombres : les millions (Les Fondamentaux, Canopé)', `${CAN}les-nombres-superieurs-a-100/les-grands-nombres-les-millions`),
  L(2, 'site', 'Le compteur (MiCetF)', 'https://micetf.fr/compteur/#milliers'),
  L(2, 'site', 'Les compléments (MiCetF)', 'https://micetf.fr/complements/'),
  L(3, 'video', 'Les grands nombres : la classe des millions', 'https://www.youtube.com/watch?v=jXjn3oWCV0Y'),
  L(3, 'site', 'Numération (MiCetF)', 'https://micetf.fr/Numeration/'),
  L(3, 'site', 'Le compteur à volets (ICT Games)', 'https://ictgames.com/mobilePage/flipCounter/index.html'),
  L(4, 'video', 'Décomposer un grand nombre', 'https://youtu.be/sknhxshkxtk'),
  L(4, 'site', 'Les cartons-nombres à superposer (ICT Games)', 'https://ictgames.com/mobilePage/arrowCards/index.html'),
  L(5, 'video', 'Les fractions sur la droite graduée (Les Fondamentaux, Canopé)', `${CAN}les-fractions/les-fractions-sur-la-droite-graduee`),
  L(5, 'site', 'Les graduations (MiCetF)', 'https://micetf.fr/graduations/'),
  L(6, 'video', 'Fractions : + et − (maths et tiques)', 'https://www.youtube.com/watch?v=lGShZVQlXMQ'),
  L(7, 'video', 'Fractions : + et − (maths et tiques)', 'https://www.youtube.com/watch?v=lGShZVQlXMQ'),
  L(8, 'video', 'Les fractions décimales et nombres décimaux (Maître Lucas)', 'https://youtu.be/Ryy9nmQxeY0'),
  L(9, 'video', 'Connaître les chiffres de la partie décimale (Les Fondamentaux, Canopé)', `${CAN}nombres-decimaux/connaitre-les-chiffres-de-la-partie-decimale`),
  L(10, 'video', 'Lire un nombre décimal sur une droite graduée', 'https://youtu.be/VcoQabOV01I'),
  L(10, 'site', 'Les graduations (MiCetF)', 'https://micetf.fr/graduations/'),
  L(10, 'site', 'Estimation sur une droite (Educajou)', 'https://educajou.forge.apps.education.fr/estimation/?mode=qcm&min=1000&max=1025'),
  L(11, 'video', 'Comparer et ranger des nombres décimaux (Maître Lucas)', 'https://youtu.be/odj60Ff-CTc'),
  L(12, 'video', 'Comparer et ranger des nombres décimaux (Maître Lucas)', 'https://youtu.be/odj60Ff-CTc'),
  L(13, 'video', 'Arrondir un résultat', 'https://youtu.be/Nq7ax7GxlAE'),
];
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function resLink(r) {
  const t = TYPES[r.type];
  return `<li><a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span class="res-ico" aria-hidden="true">${t.ico}</span>
    <span class="res-t">${esc(r.titre)}<small>${t.label} · ${r.source}</small></span><span class="res-go" aria-hidden="true">↗</span><span class="sr-only"> (nouvel onglet)</span></a></li>`;
}
export function resGroupsHtml(NOTIONS, ids = null) {
  return NOTIONS.filter((n) => !ids || ids.includes(n.id)).map((n) => [n, RESSOURCES.filter((r) => r.notion === n.id)]).filter(([, l]) => l.length)
    .map(([n, l]) => `<details class="res-group"${ids ? ' open' : ''}><summary><b>${n.n}</b> ${esc(n.title)} <small>(${l.length})</small></summary><ul class="res-list">${l.map(resLink).join('')}</ul></details>`).join('');
}
