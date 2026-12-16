# Reconstruction visuelle des rues, rue par rue (depuis le 16/12/2026)

Une rue n'est « terminée » que comparée vue par vue (Street View dans les deux sens, même point et même cap dans le jeu, jour et nuit) sans écart notable restant.
Outils (hors dépôt, F:\VICE-WORLD-tests\rues) : rue.py (tronçons, points tous les 40 m, satellite), vues.py (Street View), jeu.mjs (mêmes vues en jeu), comparer.py.
Fiches : src/boulogne/rues-fiches/<commune>.ts (largeur, caniveau, stationnement, objets, clôtures, pictogrammes vélo ; positions estimées à quelques mètres).

## Le Portel (et sa suite à Outreau)

| Rue | État | Points comparés | Reste à corriger |
|---|---|---|---|
| Rue Saint-Michel (1,3 km, 15 tronçons) | comparée et corrigée, **non terminée** (écarts restants) | 31 points, deux sens, avril 2023 | passage sous pont approximatif (béton sans texture, dessous sombre) ; hauteurs et longueurs des haies et murets estimées, portails absents hors carrefours ; entrées de garage non abaissées ; petit îlot (point 25) absent ; talus gris au lieu d'herbe ; 3 passages serrés sur le trottoir d'Outreau (x -1756, -1783, -1838 ; z 2850) ; nuit vérifiée aux points 1-2 seulement |
