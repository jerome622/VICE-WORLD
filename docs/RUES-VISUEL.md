# Reconstruction visuelle des rues, rue par rue (depuis le 16/12/2026)

Une rue n'est « terminée » que comparée vue par vue (Street View dans les deux sens, même point et même cap dans le jeu, jour et nuit) sans écart notable restant.
Outils (hors dépôt, F:\VICE-WORLD-tests\rues) : rue.py (tronçons, points tous les 40 m, satellite), vues.py (Street View), jeu.mjs (mêmes vues en jeu), comparer.py.
Fiches : src/boulogne/rues-fiches/<commune>.ts (largeur, caniveau, stationnement, objets, clôtures, pictogrammes vélo ; positions estimées à quelques mètres).

## Le Portel (et sa suite à Outreau)

| Rue | État | Points comparés | Reste à corriger |
|---|---|---|---|
| Rue Saint-Michel (1,3 km, 15 tronçons) | corrigée ; **défauts restants documentés** | 31 points, deux sens, avril 2023 ; nuit aux points 4, 15, 23, 26 | portes de garage non dessinées sur les façades (bordures abaissées seulement, positions à quelques mètres) ; dessous du pont plus sombre qu'en vrai ; îlot (point 25) absent ; grands peupliers après le pont absents ; hauteurs des haies et murets estimées ; resserrement d'1 m entre deux potelets au carrefour (x -1838, z 2854) |
| Chemin de Gravois (1,5 km, 13 tronçons) | corrigé ; **défauts restants documentés** | 32 points, deux sens, Street View 2020 à 2024 ; nuit aux points 0 et 12 | panneaux de l'îlot nord illisibles sur les vues, non reproduits ; hachures de l'îlot en aplat gris ; bandes grises aux carrefours du nord ; talus de terre brune (avril 2023) rendu en herbe et gris ; clôture et lampadaires à quelques mètres près ; hauteur d'herbe estimée |
