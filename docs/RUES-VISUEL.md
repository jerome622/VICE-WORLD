# Reconstruction visuelle des rues, rue par rue (depuis le 16/12/2026)

Une rue n'est « terminée » que comparée vue par vue (Street View dans les deux sens, même point et même cap dans le jeu, jour et nuit) sans écart notable restant.
Outils (hors dépôt, F:\VICE-WORLD-tests\rues) : rue.py (tronçons, points tous les 40 m, satellite), vues.py (Street View), jeu.mjs (mêmes vues en jeu), comparer.py.
Fiches : src/boulogne/rues-fiches/<commune>.ts (largeur, caniveau, stationnement, objets, clôtures, pictogrammes vélo ; positions estimées à quelques mètres).

## Le Portel (et sa suite à Outreau)

| Rue | État | Points comparés | Reste à corriger |
|---|---|---|---|
| Rue Saint-Michel (1,3 km, 15 tronçons) | corrigée ; **défauts restants documentés** | 31 points, deux sens, avril 2023 ; nuit aux points 4, 15, 23, 26 | portes de garage non dessinées sur les façades (bordures abaissées seulement, positions à quelques mètres) ; dessous du pont plus sombre qu'en vrai ; îlot (point 25) absent ; grands peupliers après le pont absents ; hauteurs des haies et murets estimées ; resserrement d'1 m entre deux potelets au carrefour (x -1838, z 2854) |
| Chemin de Gravois (1,5 km, 13 tronçons) | comparé et corrigé, **non terminé** (écarts restants) | 32 points, deux sens, Street View 2024 | clôture à piquets et fil au nord absente ; passages piétons encore peints sur des voies voisines (point 1) ; îlot en zébras du nord approximatif ; panneaux directionnels absents ; herbe et talus moins hauts et plus gris ; lampadaires à quelques mètres près ; nuit non vérifiée |
