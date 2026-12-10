# Éditeur de VICE-WORLD (10-11/12/2026)

Mode réservé au développement : ouvrir `http://localhost:5173/boulogne.html?boulogne=1&editeur=1&x=754.5&y=66&z=24.5&pente=-1.2&cap=0`
(serveur lancé avec `npm run dev`, qui enregistre via `vite.config.mjs`). Rien n'est modifié dans le jeu d'origine : tout est noté dans
`public/data/boulogne/mes-objets.json` (non versionné, c'est le travail personnel), sous la forme `{ objets, corrections, constructions }`.
`&mesobjets=non` affiche le jeu sans aucune modification.

## Ce que l'on peut cliquer et modifier
- Objets à soi : arbres, haies, jardinières, bancs, poubelles, voitures, lampadaires.
- Les mêmes éléments dessinés par le jeu, les pièces (fenêtres, volets, cheminées, clôtures, bornes), les enseignes de rue.
- Bâtiments et voies : masquer, déplacer, tourner (Alt + clic = le bâtiment entier).
- Monuments entiers (masquer, déplacer, tourner, agrandir).
- Les 1087 morceaux de mur du rempart, un par un (onglet Remparts).

## Outils : flèches et anneaux (nouveau)
Dès qu'un élément est choisi, des **flèches colorées** (déplacer sur un axe) et **trois anneaux** (tourner dans les trois sens) apparaissent,
comme dans un logiciel 3D. Le panneau a des options : afficher ou cacher les flèches, les anneaux, et agrandir ou réduire les outils
(réglages mémorisés dans le navigateur). Rotation complète : objets, éléments du jeu, pièces en boîte ou vitre, blocs, tours, sols,
bâtiments, voies, monuments. Anneau vertical seul : enseignes, murs du rempart, pièces rondes. Autres gestes : glisser, molette, flèches
du clavier (10 cm, Maj = 50 cm), Page haut/bas, Suppr, Ctrl+Z / Ctrl+Y, bouton Dupliquer.

## Onglets
- **Objets** : poser et modifier les objets.
- **Remparts** : murs du rempart un par un, pièces à poser aux mesures du jeu (mur haut/bas, talus, chemin de ronde, parapet, couronnement,
  marche, bloc, tour, petite tour).
- **Sol** : surface plate (ou bande) à déformer avec des poignées (jaune = sommet, vert = milieu, Alt + clic = retirer), ou tracé à main
  levée aplati ; 12 matières.

## Chemin de ronde retiré
Le chemin de ronde sur les murs (parapets, escaliers, sentiers, terrasse de la tour des Degrés) n'est plus dessiné par défaut ;
`&ronde=oui` le remet (voir `rondeOff()` dans `src/boulogne/ronde.ts`).

## Limites connues
- Collisions : celles d'origine restent (bâtiment ou voie déplacé ou masqué, mur du rempart modifié) ; les constructions posées n'en ont pas.
- Pas cliquables : le sol (photo aérienne), la mer, les passants, les voitures qui roulent, certaines enseignes de commerce.
- Enseignes, murs du rempart et pièces rondes ne tournent que sur la verticale.
- Une voie déplacée laisse un trou aux carrefours ; un sol plat suit mal une forte pente.
- Non testé : vraie souris sur tous les cas (essais faits avec des clics envoyés par le navigateur), rotation d'un bâtiment à l'anneau, jeu
  normal avec un bâtiment ou une voie déplacés.

## Fichiers
`src/boulogne/editeur.ts` (interface), `mes-objets.ts` (données et corrections), `constructions.ts` (blocs, tours, sols, éléments
inclinés), `monuments.ts` et `hd.ts` (prise en compte des corrections), `main.ts` (branchement), `vite.config.mjs` (enregistrement).
