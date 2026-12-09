# Pilote rue de Lille : corrections (08/12/2026). En attente de validation visuelle

## Retour en arrière
- Voir l'ancienne version : ajouter `&lille=non` à l'adresse.
- Sauvegarde complète : `F:\VICE-WORLD-sauvegarde-avant-lille-20261208` (src, tools, boulogne.html, index.html), comparée
  identique à l'original avant modification. Restaurer = recopier ces dossiers. `public/` n'a pas été modifié.

## Fichiers
Nouveaux : `src/boulogne/lille.ts`, `tools/boulogne/test-lille.mjs`.
Modifiés : `batiments.ts`, `rues.ts`, `hd.ts` (2 matières de sol), `monuments.ts` (coupoles de la basilique).

## Comparaisons
`apres/compare-10.jpg`, `compare-22.jpg`, `compare-03.jpg` (photo réelle, avant, après), `apres/dessus.jpg`.

## Corrigé
- Partie piétonne (sud-ouest, environ 115 m) : sol d'un seul niveau, sans bordures ; bande de briques longitudinale.
- Bas de rue : bande de bordure et dalles sombres devant les devantures côté sud-est.
- Coupoles de la basilique en gris clair (position et forme inchangées).
- Matière identifiée sur photo (5 bâtiments) : 1203/878, 1204/161, 184, 194, 196.
- Plus de brique rouge, **teinte estimée** (10 bâtiments) : 1203/282, 283, 288, 289, 866, 867, 888, 889 ; 1204/26, 27.
  Les photos montrent de la pierre ou de l'enduit à cet endroit, mais l'attribution bâtiment par bâtiment est
  à quelques mètres près.

## Encore approximatif ou manquant
- Position, largeur et teinte des bandes ; format des pavés (plus grands et plus réguliers que les vrais).
- Dalles sombres : limite haute estimée ; la bande transversale vue photo 10 n'est pas faite.
- Pierre en grands blocs réguliers au lieu de moellons ; murs plus gris et sombres que sur les photos, surtout à l'ombre.
- Fenêtres, portes, enseignes, stores, étals, fanions, terrasses : inchangés. Couleurs de portes toujours tirées au hasard
  (elles ont pu changer sur les bâtiments retouchés).
- Toits rouges inchangés (non étudiés). Lampadaire noir moderne au lieu des lanternes anciennes.
- Enseignes « La Poivrière », « Tazka » : issues d'OpenStreetMap, inchangées.
- Autres bâtiments de la rue : inchangés (non identifiés sur photo).
- Partie nord-est ouverte aux voitures : inchangée (pas de photo suffisante du sol).

## Problèmes et essais
- Types vérifiés ; les 10 tests Boulogne réussis avant le redressement de la bande, puis types et tests rue, rues, caméra
  relancés. Aucune erreur d'affichage dans les captures.
- Essai automatique à pied sur toute la partie piétonne : arrivé au bout. Pas d'essai à la main, ni en voiture.
- Non vérifié : raccords avec les rues transversales vus de près.

## Performances (`apres/perf.json`, qualité Moyen, 3 vues, 2 passes)
240 images/s avant et après : c'est le **plafond** de la mesure, un petit écart ne serait pas visible.
Appels de dessin : 366 à 475 avant, 369 à 475 après. Triangles : environ 8 000 de moins après.
Mesuré en navigateur caché, carte graphique occupée en partie par d'autres programmes (27 % relevés après).
