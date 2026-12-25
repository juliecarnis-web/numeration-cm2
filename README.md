# Numération CM2

Application web d'entraînement à la numération (CM2), construite sur le modèle de « Résolution de problèmes et gestion de données CM2 » : même architecture, mêmes écrans, même charte, même hub. Boulier repris de « Calcul mental CM2 ».
Couleur de la matière : **#C62828**, celle de Calcul posé. Site 100 % statique, sans compte et sans envoi de données ; polices dans `public/fonts/`.

## Avancement
| Étape | Contenu | État |
|---|---|---|
| 1 | Squelette, accueil, hub, Apprendre des chapitres 0 à 2, module « Un nombre, plusieurs représentations », moteur de fractions | ✅ livrée |
| 2 | Générateurs et S'entraîner, chapitres 0 à 13 | ✅ livrée |
| 3 | En classe (TNI) | ✅ livrée |
| 4 | Réviser et QCM (40 par chapitre, 560 en tout) | ✅ livrée |
| 5 | Espace enseignant : module et exercices 00 à 29 (chapitres 0 à 2) | ✅ livrée |
| 5 bis | Espace enseignant : exercices 30 à 139 (chapitres 3 à 13) | ✅ livrée |
| 6 | BEX recto verso (140 exercices) | ✅ livrée |
| 7 | Apprendre des chapitres 3 à 13, mise en page pour toutes les tailles d'écran | ✅ livrée |
| 8 | Relecture finale, déploiement | à venir |

Manuel : **14 chapitres, 140 exercices** (00 à 139), 400 réponses. Progression : 15 chapitres ; le 14 est prévu, affiché « Bientôt ».

## Ce qui marche à l'étape 1
- **Accueil** : 4 modes, 15 chapitres (titres noirs, cartouches bordés de noir), carte « Bonus » dessous, ressources du manuel. Quatre onglets, comme dans les autres applications.
- **Apprendre 0 à 2** : Je retiens, Ma méthode, Exemple guidé pas à pas (14 exemples), À toi de jouer (14 exercices : indice, 2 essais, message ciblé, correction avec la représentation). On peut représenter un nombre en déplaçant les boules du boulier.
- **Bonus « Un nombre, plusieurs représentations »** (`#bonus1`, sous les chapitres, comme les tables dans Calcul mental) : boulier à manipuler (avec échange 10 → 1), tableau, compteur, cartons, étiquettes, cubes, lettres, décompositions, tous liés jusqu'à 999 999 999. « Cacher » une représentation, ou « Tout cacher » puis « Nouveau nombre » : l'élève cherche, écrit, vérifie.
- **En classe (TNI), activité « Bonus : un nombre, plusieurs représentations »** : 1 à 3 nombres à l'écran, nombres à la demande (N) dans un champ numérique cible (bornes de Calcul posé : < 10 à < 1 000 000 000) ou liste de l'enseignante ; représentations montrées 👁 et demandées ✏️, modifiables pendant la séance ; réponse au tableau vérifiée (boulier, compteur, tableau, chiffres) ; différenciation (champs croissants ; même nombre, représentations différentes) ; mode surprise ; fractions. Cartons et cubes : jusqu'à 999 999.
- **Moteur de fractions** (`rep/fraction.js`, onglet « Fractions ») : fraction choisie ou au hasard (3 niveaux), écrite en fraction, en lettres, entier + fraction, fractions égales, fraction décimale et nombre décimal ; bandes unité et demi-droite graduée. Réutilisé aux chapitres 5 à 10.
- **Hub** (`hub.js`, identique au modèle) : `?hub=1#apprendre?n=1&auto=1`, `#catalogue` (chapitres ouverts seulement), message `fini`.

## Ce qui marche à l'étape 2
- **S'entraîner** : 14 chapitres au choix, niveau automatique (≥ 80 % → monte, < 50 % → descend) ou choisi, 5 / 10 / 15 exercices, chrono facultatif. Pour chaque exercice : indice, 2 essais, message ciblé, correction pas à pas avec la représentation. Bilan, « Rejouer mes erreurs ».
- **Réponses acceptées sous toutes leurs formes justes** : zéros inutiles (4,30), point ou virgule, fractions égales (avec « on peut simplifier »), autre dénominateur commun, termes dans le désordre, n'importe quel nombre intercalé.
- **Hub** : `#entrainer?n=5&auto=1` lance une série de 5 ; le catalogue annonce les 14 chapitres.

| Ch. | Exercices | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|
| 0 | lire ou représenter sur le boulier | 3-4 chiffres | 5-6 chiffres, un zéro | 6-7 chiffres, 2 ou 3 zéros |
| 1 | boulier, cartons, étiquettes → chiffres et lettres | 4-5 chiffres, rangés | 10 et plus par rang, à échanger | échanges, zéros, désordre |
| 2 | compléter à 1 000 000 | ni 0 ni 9 | des 0 et des 9 | donné par le boulier, des étiquettes, le compteur |
| 3 | lettres et encadrement à la dizaine de mille | 7 chiffres | 8 chiffres, zéros | 9 chiffres, dizaine de mille 0 ou 9 |
| 4 | décomposer (2 façons), recomposer | 4 chiffres | 5-6 chiffres, zéros | 7-9 chiffres ; recomposer dans le désordre |
| 5 | placer, lire une fraction | 2 à 6 parts | 6 à 12 parts | 12 à 16 parts ; droite partagée plus finement (1/2 sur des quarts) |
| 6 | + et −, même dénominateur | résultat < 1 | résultat > 1, entier + fraction | dénominateurs jusqu'à 21 |
| 7 | + et −, dénominateurs différents | l'un est le double | triple à quintuple | aucun multiple de l'autre (6/8 + 9/12) |
| 8 | décimal ↔ fraction, entier + fraction | dixièmes, centièmes | zéro piège (407/100) | millièmes |
| 9 | décomposer, forme décimale, chiffre d'un rang | dixièmes, centièmes | zéro aux dixièmes | millièmes, 12,040 |
| 10 | lire, placer une abscisse | 1 ou 2 unités | 3 unités, jusqu'à 50 | un dixième partagé en centièmes |
| 11 | ranger 5 nombres | 1 décimale | 1-2 décimales, même entier | 1-3 décimales proches |
| 12 | encadrer, intercaler | à l'unité ; entre dixièmes | au dixième ; entre centièmes | au centième (14,999) ; 9,395 et 9,4 |
| 13 | partie entière et arrondi | 1 décimale | 2 décimales, x,5 | pièges : 8,49 ; 29,99 ; 23,499 |

De 80 à 1 500 situations différentes par niveau (mesuré sur 1 500 tirages).

## Ce qui marche à l'étape 3
- **En classe (TNI), activité « Exercices »** : 1, 2 ou 3 exercices côte à côte, chacun avec son chapitre (0 à 13) et son niveau. Réglage de départ : même chapitre, niveaux 1 · 2 · 3. 3, 5, 8 ou 10 écrans.
- **Différencier en un clic** : même chapitre et niveaux 1 · 2 · 3 ; même chapitre et même niveau ; même niveau et chapitres qui se suivent.
- **Deux projections** : « Au tableau » (on répond et on vérifie) ; « Énoncé, puis correction » (ardoise, cahier).
- **Exercice / réponse** : l'énoncé reste à l'écran, la réponse s'écrit dessous, rien d'autre. La méthode étape par étape reste dans Apprendre et S'entraîner.
- **La correction s'affiche à la demande** (Espace ou C), **ou à la fin du chrono** si vous le choisissez : temps de réponse de 15 s à 3 min ou sans limite, correction automatique et signal sonore en option, pause et ± 5 s pendant la séance. Même réglage pour les trois activités et pour l'espace enseignant.
- Bouton « Représentation » (M), visible une fois la correction affichée, comme « Voir la méthode » dans Calcul mental.
- **Touches** : Espace correction puis suite, C correction, M représentation, P pause, + − 5 secondes, I indice, Entrée vérifier, 1 2 3 exercice actif, Z agrandir, ← → écran, R vidéos, F plein écran, Échap quitter. À la fin de la séance : retour aux réglages.
- Nom du chapitre jamais affiché pendant la séance. Bonus : activité à côté des exercices. QCM : étape 4.

## Ce qui marche à l'étape 4
- **560 questions, 40 par chapitre** (numérotées 0.01 à 13.40) : 14 de vocabulaire et 6 de méthode, rédigées d'après vos mémos ; 20 sur les nombres et les représentations, fabriquées par l'application. Dans celles-ci, les nombres changent à chaque QCM.
- **« À retenir »** après chaque réponse, avec la représentation pour toutes les questions sur les nombres.
- **Représentations** dans les questions et dans les réponses : boulier, cartons, étiquettes, compteur, tableau, bandes, droites graduées, carrés, cubes. Certaines propositions sont des dessins (« Quel boulier représente 396 ? »).
- **Loupe 🔍** sur chaque représentation ; ← → pour comparer les quatre propositions dessinées.
- **Réviser** : chapitres au choix, toutes les questions / vocabulaire et méthode / nombres et représentations, 6, 10, 15 ou 20 questions, bilan avec les questions à revoir.
- **En classe, activité « QCM de révision »** : une question par écran, réponses A B C D pour l'ardoise. Espace : réponse et « À retenir », puis question suivante ; L : loupe ; A B C D : agrandir une proposition dessinée ; ← → ; F ; Échap. Chapitre jamais affiché.
- **Hub** : `#reviser?n=3&auto=1&q=8` lance 8 questions du chapitre 3.

## Ce qui marche à l'étape 5
- **Lien discret « 🔒 Espace enseignant »** en bas de chaque page (`#prof`) : mot de passe, « Rester connectée sur cet ordinateur », bouton « Verrouiller ».
- **Manuel complet en PDF** : ouvrir dans un nouvel onglet ou télécharger.
- **140 exercices (00 à 139), 400 questions**, avec leur correction. Sélection : « 00, 13, 25 », « 20-25 », « ch1 », ou clic dans la liste ; ordre de la sélection ou des numéros. Un numéro inconnu est signalé. La liste des exercices modifiés par rapport au manuel papier est dans `prive/ecarts.md`.
- **Projection au TNI**, comme En classe : a), b), c) côte à côte, consigne au-dessus, chapitre jamais affiché. Espace : correction, puis exercice suivant ; ou correction à la fin du chrono (réglage dans « Ma sélection »). Réponse seule, jamais la méthode. C, M, P, + −, Z, ← →, F, Échap. Chapitres 5 et 10 : la droite est projetée une seule fois, en pleine largeur, et se complète à la correction.
- **Fiche A4 à imprimer, sans correction** : exercices à la suite (aucun n'est coupé entre deux pages) ou un par page ; lignes pour répondre en option. Logo, prénom, date.

## Ce qui marche à l'étape 6
- **Banque d'exercices (BEX)** : dans l'espace enseignant, « Préparer le PDF », puis « Banque d'exercices (BEX) ». A4 paysage, un exercice par feuille, correction au verso. Imprimer en recto verso, **retournement sur le bord court**.
- **Recto** : l'exercice le plus grand possible, jamais sous 14 pt. Cadres « Ma représentation » et « Mes réponses » en option (135 exercices sur 140 ont la place ; les autres ont trop de cartons).
- **Verso** : ce que l'élève écrit dans son cahier, en cursive bleue sur Seyès : titre rouge souligné « Numération : {titre de la leçon} ({n°}) », représentation, réponses. Agrandissement de ×1,25 à ×2 : les 140 versos tiennent.
- Représentation au verso : tableau de numération (chapitres 0, 1, 3, 4), tableaux additionnés jusqu'à 999 999 (2), demi-droite (5, 10, 12, 13), bandes (6, 7), tableau décimal (8, 9, 11 ; les zéros ajoutés sont en rouge).
- Dans l'aperçu de claude.ai, l'impression est bloquée : un message l'explique.

## Ce qui marche à l'étape 7
- **Apprendre 3 à 13**, d'après les fiches mémo 03 à 13 : Je retiens, Ma méthode, Exemple guidé (28 exemples), À toi de jouer (35 exercices). Représentations redessinées : tableaux, droites, bandes, carrés, cubes, cartons superposés.
- **Illustrations** : personnages des fiches dans chaque leçon ; diapositives des chapitres 0 à 3 affichées en entier dans « Ma méthode » (clic : en grand).
- **Bonus** : sur l'accueil et dans En classe seulement, plus dans Apprendre.
- **Mise en page** : contenu centré, agrandi selon l'écran (du téléphone de 320 px à la 4K) ; en S'entraîner et en Réviser, un exercice tient en entier sur un grand écran.

## Mot de passe et chiffrement
- Les originaux sont dans `prive/` (`manuel.pdf`, `manuel.txt`, `exercices.mjs`, `mesures-bouliers.json`, `sources/`), jamais publié : `prive/`, `dist/` et `__pycache__/` sont dans `.gitignore`. `git ls-files prive` ne doit rien afficher.
- `npm run chiffrer` fabrique `public/prof/` (`cle.json`, `exos.bin`, `manuel.bin`) : AES-256-GCM, PBKDF2-SHA256, 310 000 itérations. Le mot de passe (10 caractères au moins) s'affiche pendant la saisie, vous le confirmez, puis un contrôle rouvre le coffre. Il n'est écrit nulle part : notez-le.
- `npm run verifier` vérifie un mot de passe et dit si le coffre de GitHub est le même que celui du dossier.
- Le zip ne contient pas `public/prof/` : vous le créez sur votre ordinateur. L'aperçu utilise un mot de passe de test.

## Structure
```
public/js/prof.js, coffre.js   espace enseignant, déchiffrement          tools/chiffrer.mjs, verifier.mjs
public/js/num/manuel.js, projmanuel.js   exercices du manuel, projection au TNI
public/js/app.js            routeur, accueil          public/js/hub.js, store.js   hub, progression (localStorage)
public/js/content/          notions, leçons, ressources
public/js/rep/              représentations : rangs, boulier, tableau, materiel (cartons, étiquettes, compteur, cubes), fraction, lettres ; index.js = rendu unique
public/js/num/              texte, exo (affichage, correction, vérification), fabrique (énoncé + solution pas à pas), apprendre, atelier (bonus), projection (TNI)
public/js/num/              champs (types de réponses), exercice (composant commun), fabrique2 (chapitres 3 à 13), dec (décimaux exacts), train (S'entraîner)
public/js/num/classe.js, chrono.js   En classe : réglages, séance ; chrono commun (repris de Calcul mental)
public/js/num/reviser.js, qcmtni.js, loupe.js, tenir.js   Réviser, QCM au TNI, loupe, ajustement à l'écran
public/js/num/verso.js, seyes.js   verso des BEX : ce que l'élève écrit, dessin sur papier Seyès
public/js/content/qcm-textes.js, qcm.js   questions rédigées ; fabriques des questions sur les nombres
public/js/gen/              g0.js … g13.js (un générateur par chapitre), index.js (séries), nombres.js (champ numérique cible), outils.js
prive/                      originaux, jamais publiés (.gitignore)
tests/ (Node et navigateur)   tools/bundle.mjs (aperçu en un fichier)
```

## Tests
`npm test` : 510 052 vérifications (écriture en lettres relue par un analyseur indépendant, boulier relu dans le dessin, compléments, pièges, fractions).
`node tests/gen.mjs` : 444 981 vérifications des générateurs et des leçons 3 à 13 (réponses recalculées à partir de l'énoncé affiché, pièges, formes acceptées, exemples des leçons).
`node tools/bundle.mjs && python3 tests/apercu.py` : l'aperçu en un fichier démarre et ouvre les 14 chapitres.
`python3 tests/e2e_train.py` : 1 613 vérifications de S'entraîner (14 chapitres × 3 niveaux, justes et faux, ordinateur et mobile).
`python3 -m http.server -d public 8765` puis `python3 tests/e2e.py` : 1 961 vérifications (leçons en entier, module, hub, mobile 375 px sans débordement, 0 erreur JS, aucun appel extérieur).
`python3 tests/e2e_ecrans.py` : 1 899 vérifications de mise en page (11 tailles, de 320 × 640 à 3840 × 2160 : rien ne dépasse, contenu centré, taille du texte).
`python3 tests/e2e_tni.py` : 4 834 vérifications du TNI (toutes les paires montrée → demandée, 1 à 3 nombres, 1280 à 1920 px : aucun défilement, texte ≥ 16 px).

`python3 tests/e2e_classe.py` : 11 528 vérifications des exercices au TNI (14 chapitres, 1 à 3 exercices, 2 projections, énoncé, indice, réponse seule, représentation, 1280 à 1920 px : aucun défilement, texte ≥ 16 px, chapitre jamais affiché).

`node tests/qcm.mjs` : 284 997 vérifications (120 tirages par question ; chaque proposition est recalculée sans le code de l'application : une seule est juste).
`python3 tests/e2e_qcm.py` : 11 522 vérifications (les 560 questions au TNI à 1280, 1366 et 1920 px, question et réponse : aucun défilement, rien de coupé, texte ≥ 16 px ; les 560 sur téléphone ; loupe, bilan, hub).

`MDP=… node tests/prof.mjs` : 2 449 vérifications (textes et nombres comparés au manuel, bouliers comparés à une mesure faite sur les pages, 400 réponses recalculées sans le code de l'application, versos complets, sélections, coffre illisible).
`MDP=… python3 tests/e2e_prof.py` : 5 651 vérifications (connexion, sélection, manuel, 140 exercices : énoncé, correction, représentation, à 1280, 1366 et 1920 px, avec et sans chrono, fiche PDF contrôlée page par page, verrouillage).
`MDP=… python3 tests/e2e_bex.py` : 2 811 vérifications (280 pages avec et sans cadres : rien ne déborde, texte du recto ≥ 14 pt, cursive posée sur les lignes, aucun texte sur un autre, PDF A4 paysage).

## Alignement avec les autres applications
Comparaison faite fichier par fichier avec Résolution de problèmes, Calcul posé et Calcul mental.

| Écran | Modèle suivi | Reste différent |
|---|---|---|
| Accueil, 4 onglets, hub, pied de page | Résolution de problèmes | Carte « Bonus » sous les chapitres (votre demande) |
| Apprendre | Résolution de problèmes | Diapositives affichées dans « Ma méthode » (votre demande) |
| Réviser | Résolution de problèmes | « Tout choisir / Tout enlever » (présent dans Calcul mental) |
| S'entraîner | Résolution de problèmes | Chrono de 1, 2 ou 3 minutes au lieu de 3 ou 5 |
| En classe | Résolution de problèmes ; chrono de Calcul mental ; fin de séance de Calcul posé | Bouton « Représentation » ; activité « Bonus » (votre demande) |
| Espace enseignant | Résolution de problèmes, Calcul posé | Projection en exercice / réponse, avec chrono (votre demande) |
| Fiche et BEX | Résolution de problèmes | Pas de différence de fonctionnement |

Retiré, car ajouté sans demande ou refusé : récapitulatif imprimable de fin de séance, correction pas à pas au TNI, panneau « Différences avec le manuel papier », bouton « Arrêter » de Réviser.

## Décisions validées
- Bonus sur l'accueil et dans En classe, pas dans Apprendre. Illustrations des fiches affichées : l'enseignante en est l'auteure. Contenus centrés et adaptés à toutes les tailles d'écran.
- Au TNI (En classe et exercices du manuel) : pas de récapitulatif ni d'impression en fin de séance ; correction à la demande ou à la fin du chrono.
- En classe : exercice / réponse, fluide et sobre ; jamais la méthode (outil d'entraînement et de rebrassage, pas d'apprentissage).
- Espace enseignant : doublons remplacés par des variantes (20) ; bouliers du Bonus, à 10 tiges, avec les nombres du manuel (21) ; cartons rangés du plus grand au plus petit (22) ; coquilles corrigées (23).
- Cas litigieux 12 à 37 : tous tranchés (tableau ci-dessous). Reste la relecture des contenus « À valider ».
- Chapitre 7 : « Calculer avec les fractions (2) ». Chapitre 14 : prévu, pas encore construit.
- Accueil : pas de couleur par groupe de chapitres. Représenter : carte « Bonus » et activité du mode En classe, pas d'onglet en plus.
- Couleur de Calcul posé. Moteur d'écritures fractionnaires ajouté. Cas litigieux 1 à 11 : choix proposés retenus.

## Cas litigieux (tous tranchés par l'enseignante)
| N° | Constat | Choix appliqué | Autre option |
|---|---|---|---|
| 1 | Ex. 101 à 106 et 108 : unités partagées en 12, 15, 15, 8, 5, 8, 11 | **Validé** : droites redessinées en dixièmes (étape 5) | |
| 2 | Leçon 01 : « On n'écrit jamais "et" dans un nombre » | **Validé** : « On n'écrit pas "et" entre les classes » | |
| 3 | Leçon 11 : « 08 < 12 < 30 < 35 < 00 » | **Validé** : « 00 » retiré (étape 7) | |
| 4 | Leçon 01 : traits d'union manquants | **Validé** : corrigé | |
| 5 | Leçon 13 : « dixième : 1/10 du chiffre… » | **Validé** : « premier chiffre après la virgule » (étape 7) | |
| 6 | Leçon 03 : « La dizaine de mille inférieure est : 6 » | **Validé** : « soit 247 160 000 » ajouté (étape 7) | |
| 7 | Leçon 11, 61b et 61c : nombres égaux | **Validé** : gardé, « = » accepté (étape 7) | |
| 8 | Diapositive 30 : limite à 9 999 999 | **Validé** : leçon suivie (étape 7) | |
| 9 | Ex. 97 = 98 ; 135 b = c ; 139 a = b | D'abord validé « gardé », puis remplacé par des variantes, comme demandé au cas 20 | Garder les doublons |
| 10 | Ex. 54 : droite qui commence à 1 | **Validé** : gardé, expliqué | |
| 11 | Ex. 08 et 09 (a, b, c) au-delà du million | **Validé** : gardé | |
| 12 | Leçon 00 : rangs du boulier notés « Mr, DMᵉ, DMº, Mᶜ, CM, DM, M » | **Validé** : abréviations des leçons 03 et 04 (CM DM UM / CM DM UM / C D U), classe écrite dessous, Mrd à gauche | |
| 13 | Leçon 00 : 4 boules en bas sur les dessins ; 5 sur la diapositive et le manuel | **Validé** : 5 boules (boulier de Calcul mental) | |
| 14 | Leçon 01 : millions en bleu, mille en vert ; leçon 03 : l'inverse ; leçon 04 : millions en rouge | **Validé** : leçon 03 partout | |
| 15 | Réponse en lettres juste mais sans traits d'union | **Compté faux** (votre décision) : 1er essai signalé, la comparaison montre les traits d'union | |
| 16 | Leçon 01 : « Classes des unités simples », « d » et « u » en minuscules | **Validé** : « Classe des unités simples », D et U | |
| 17 | Réponse en lettres : nombre juste, mais un accord faux (« quatre-cents-cinquante ») | **Compté faux** si un accord reste faux au 2e essai (votre décision) | |
| 18 | Ex. 31 b) : le nombre est déjà une dizaine de mille exacte | **Votre règle** : le nombre exact est sa propre borne inférieure (10 000 = 10 000 < 20 000) | |
| 19 | Ch. 6 et 7 : résultat juste mais non simplifié (6/8) | **Validé** : accepté, « On peut simplifier » expliqué (je divise 6 et 8 par 2, donc 6/8 = 3/4) | |
| 20 | Même nombre, même représentation dans deux exercices (14 a, 15 a, 16 a, 20 a, 20 c, 24 b) | **Validé** : une variante dans le second exercice | |
| 21 | Manuel : bouliers multicolores, petits et flous | **Validé** : mêmes nombres, sur le boulier du Bonus | |
| 22 | Ch. 1, b) : cartons empilés en désordre | **Validé** : rangés dans l'ordre, une pile par sorte | |
| 23 | Manuel : « judsqu'à » (ch. 1), « Ecris » sans accent, « Complète pour faire 1 000 000 » sans point | **Validé** : corrigés | |
| 24 | Ex. 77 b) : la soustraction est impossible (la deuxième fraction est plus grande) | **Votre décision** : une des deux fractions est changée | |
| 25 | Ex. 74 b), 75 b), 76 b), 78 b) : le résultat est 0 | **Validé** : gardés : les deux fractions sont égales, la correction finit par « = 0 » | |
| 26 | Ex. 128 b) : le nombre est déjà au centième | **Votre règle**, comme au cas 18 | |
| 27 | Ex. 79 c) = 72 c) | **Validé** : une variante au 79 c), comme au cas 20 | |
| 28 | Même nombre dans deux exercices, mais avec une autre représentation (04 c et 14 c, 05 c et 15 c, 07 c et 19 c) | **Validé** : gardés : l'élève compare deux représentations | |
| 29 | Ex. 101 à 106 et 108 : en passant aux dixièmes, les points ne tombent plus sur une graduation | **Votre décision** : autres nombres, tous sur une graduation | |
| 30 | Ch. 12, c) : plusieurs réponses justes | **Validé** : la correction donne un exemple et le dit au TNI ; au verso, l'exemple seul | |
| 31 | Ch. 7, verso : dénominateur commun supérieur à 24, bandes impossibles à tracer au cahier | **Validé** : bandes partagées avec les fractions simplifiées (même longueur coloriée) ; le calcul écrit garde le dénominateur commun | |
| 32 | Titres des chapitres 5, 6, 10 et 13 : légèrement différents dans le manuel et dans l'application (« une droite », « la droite »…) | **Validé** : titres de l'application | |
| 33 | Leçon 12, 71 a) et b) : la fiche ne dit pas à quel rang encadrer | **Validé** : encadrés à l'unité, comme le premier exemple | |
| 34 | Leçon 10, Entraîne-toi : mêmes réponses que l'exemple guidé (1,3 ; 0,2 ; 2,5) | **Validé** : gardé, avec deux exercices de plus (3,7 ; placer 2,4) | |
| 35 | Leçon 03, Entraîne-toi b) : même nombre que l'exemple guidé (753 056 960) | **Validé** : gardé | |
| 36 | Chapitre 3 : les diapositives s'arrêtent aux nombres à 7 chiffres | **Validé** : montrées, avec la phrase « La méthode est la même jusqu'à 999 999 999 » | |
| 37 | Leçons 09 et 10 : petit QCM au bas de la fiche | **Validé** : non recopié : Réviser a déjà 40 questions par chapitre | |

## À valider (rédigé par Claude, absent des sources)
- Étape 7, exemples ajoutés : 9/10 − 4/10 (6), 7/8 − 1/4 (7), ordre décroissant (11), 58,4 (13). Exercices ajoutés : 3,7 et 2,4 (10).
- Étape 7, dessins ajoutés dans « À retenir » : droites, cartons superposés, bandes, cubes. « Attention ! » du chapitre 3 et démarche du chapitre 8.
- Étape 6 : ce que l'élève écrit au verso des BEX, chapitre par chapitre. Ajouts : la ligne « + 1 » du chapitre 2, la phrase « est plus petite que 1 » ou « est entre 1 et 2 » du chapitre 5, l'écriture « 1 + 1/4 » après une fraction plus grande que 1.
- Étape 5 : les variantes (liste dans `prive/ecarts.md`) et les sous-consignes du chapitre 12.
- Étape 5 : les corrections des 140 exercices (fabriquées par l'application avec les étapes de vos leçons et de vos diapositives).
- Étape 4 : les 280 questions de vocabulaire et de méthode (`content/qcm-textes.js`) : formulations, mauvaises réponses, « À retenir ». Les formulations des 20 questions sur les nombres de chaque chapitre (`content/qcm.js`).
- Étape 4 : notions un peu au-delà des mémos, à garder ou retirer : signes ≥ et ≠ (13), « centième » d'une droite (10), « cent » et « million » au pluriel (1 et 3), nombre de milliers dans un million (2 et 3).
- Étape 3 : les réglages de départ (3 exercices, niveaux 1 · 2 · 3, 5 écrans), les trois différenciations en un clic.
- Chapitre 12, étape 2 de la méthode : phrase ajoutée « 85,54 est plus grand que 85,5 et plus petit que 85,6. »
- Étape 2 : les niveaux (tableau ci-dessus), les indices et les messages d'erreur.
- Types d'exercices ajoutés : recomposer un nombre (ch. 4), lire une fraction (ch. 5), « Quel est le chiffre des centièmes ? » (ch. 9), placer un nombre et droite en centièmes (ch. 10).
- Représentations ajoutées : cartons superposés (4), bandes (5 à 7), carrés de 100 cases (8), cubes décimaux (9), droites des chapitres 3, 12 et 13.
- Erreurs en orange (le rouge est la couleur de la matière).
- Consignes et activités toutes prêtes de la projection TNI.
- Cubes : même forme dans chaque classe (cube, barre, plaque), la valeur est écrite dessous. Couleur des cartons 10 000 (violet) et 100 000 (rose), d'après le tableau de la leçon 02.
- Chapitre 1, À toi de jouer 2 et 3 : 276 centaines + 15 unités ; 408 092 sur le boulier (la leçon n'a qu'un exercice).
- Chapitre 0, exemple 3 (représenter 7 604). « Attention ! » des trois leçons : phrases des diapositives.
- Indices, messages d'erreur, phrases de liaison des exemples guidés.
- Titres des ressources : d'après les vignettes du manuel ou l'adresse (YouTube et Canopé non consultables d'ici). Surtout les vidéos des chapitres 3 et 4.

## Corrections
- Tableau des compléments : en écrivant de gauche à droite, les chiffres se bloquaient ou partaient dans la mauvaise case. On peut maintenant écrire dans les deux sens, avec Tab ou en collant.
- Lecture tolérante des réponses justes (tous les tirets, majuscules, accents, ponctuation, « 30.661 »).
- Une réponse comptée fausse s'affiche avec la réponse attendue, les différences soulignées. Renvoyer la même réponse ne consomme plus d'essai.

## Points à contrôler par vous
1. Manipuler le boulier au TNI et sur tablette.
2. Les textes de « Je retiens » et « Ma méthode » des leçons 00 à 13.
3. Les liens des ressources.
4. Projeter trois corrections sur votre TNI et lire du fond de la classe.
5. Réviser, chapitre par chapitre, « Vocabulaire et méthode » : une seule bonne réponse à chaque fois ?
6. Espace enseignant (aperçu, mot de passe de test) : projeter 54, 78 et 125 ; préparer une fiche ; regarder la BEX d'un exercice par chapitre (« 00, 10, 20… »).
7. Sur votre site ou en local : imprimer une BEX en recto verso, retournement sur le bord court.
8. Le hub : envoyer son fichier ou son adresse pour y ajouter l'application (étape 8 au plus tard).

## Pont avec « Dans ma classe ! »
Trois changements seulement : `public/js/pont-prof.js` (commun à toutes les applis), `public/js/pont-appli.js` (propre à cette appli) et une ligne d'import dans `public/js/app.js`.
Le pont est inactif quand l'appli est ouverte normalement. Il n'obéit qu'à l'adresse écrite dans `ORIGINES` (`pont-prof.js`), et ne donne les exercices qu'avec le mot de passe de l'espace enseignant, qui n'est enregistré nulle part.
La fiche (PDF, modelage) et la projection d'un exercice sont celles de l'appli : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI » (`#pprint`, `#pplay`) et la classe `.xex`. Garder ces noms si `prof.js` change.
Tests : `node tests/pont.mjs`.
