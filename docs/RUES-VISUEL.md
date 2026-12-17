# Reconstruction visuelle des rues, rue par rue (depuis le 16/12/2026)

Une rue n'est « terminée » que comparée vue par vue (Street View dans les deux sens, même point et même cap dans le jeu, jour et nuit) sans écart notable restant.
Outils (hors dépôt, F:\VICE-WORLD-tests\rues) : rue.py (tronçons, points tous les 40 m, satellite), vues.py (Street View), jeu.mjs (mêmes vues en jeu), comparer.py.
Fiches : src/boulogne/rues-fiches/<commune>.ts (largeur, caniveau, stationnement, objets, clôtures, pictogrammes vélo ; positions estimées à quelques mètres).

## Le Portel (et sa suite à Outreau)

| Rue | État | Points comparés | Reste à corriger |
|---|---|---|---|
| Rue Saint-Michel (1,3 km, 15 tronçons) | corrigée ; **défauts restants documentés** | 31 points, deux sens, avril 2023 ; nuit aux points 4, 15, 23, 26 | portes de garage non dessinées sur les façades (bordures abaissées seulement, positions à quelques mètres) ; dessous du pont plus sombre qu'en vrai ; hauteurs des haies et murets estimées ; resserrement d'1 m entre deux potelets au carrefour (x -1838, z 2854) ; ajoutés le 17/12 : rangée de peupliers après le pont et îlot peint du point 25 |
| Chemin de Gravois (1,5 km, 13 tronçons) | corrigé ; **défauts restants documentés** | 32 points, deux sens, Street View 2020 à 2024 ; nuit aux points 0 et 12 | panneaux de l'îlot nord illisibles sur les vues, non reproduits ; deux pointes d'îlot hachurées ajoutées le 17/12, le reste de l'îlot en aplat gris ; bandes grises aux carrefours du nord ; talus de terre brune ajouté le 17/12 (teinte plus claire que sur les vues) ; clôture et lampadaires à quelques mètres près ; hauteur d'herbe estimée |

## Outreau

| Rue | État | Points comparés | Reste à corriger |
|---|---|---|---|
| Boulevard Raymond Splingard (2 km, 28 tronçons) | corrigé en partie ; **défauts restants documentés** | 39 points, deux sens, Street View 2019 à 2025, photo aérienne ; nuit sur les 39 points puis au point 21 après les marquages | ajoutés le 17/12 : 4 zigzags d'arrêt de bus, 10 bandes vertes de traversée cyclable, 11 flèches et vélos, grands arbres en rangées, platanes taillés (marques.ts). Restent : zigzag du point 35 et case de bus du point 38 (illisibles sur la photo aérienne) ; zébras des rues latérales non dessinés à côté de certaines bandes vertes ; arbres et platanes placés à quelques mètres ; lampadaires à deux têtes rendus à une ; fossés et muret du talus (point 24) ; piste rouge des tours sur la chaussée ; haies et clôtures en partie ; ronds-points non repris ici |
| Chemin d'Écault (2,5 km, 9 tronçons) | corrigé ; **défauts restants documentés** | 62 points, deux sens, Street View 2013 à 2023 ; nuit aux points 16 et 56 à 61 ; à pied : aucun blocage | ajoutés le 17/12 : chemin de terre avec ornières, flaques et nids-de-poule, enrobé rapiécé, labours, champs jusqu'à l'horizon (le relief voisin est prêté aux champs larges). Restent : boue plus claire que sur les photos et flaques trop nettes ; bande d'herbe au milieu du chemin (point 9) ; emplacement des flaques tiré au sort dans les zones observées ; lampadaire solaire (point 45) et grillage vert du réservoir (point 56) absents ; clôtures estimées à quelques dizaines de mètres |
| Rue Jules Massenet (D236, 0,9 km) | corrigée ; **défauts restants documentés** | 20 points, deux sens, Street View 2013 à 2023, photo aérienne ; nuit aux points 14 à 16 ; à pied : aucun blocage | ajoutés le 17/12 : 3 zigzags d'arrêt de bus, 9 flèches de rabattement, herbe continue entre chaussée et chemin beige. Restent : zigzag du point 13 non dessiné (dans l'ombre sur la photo aérienne) ; forme des flèches simplifiée ; haies un peu plus touffues que sur les vues ; portails et murets en partie seulement. L'homonyme de Wimereux n'est pas traité |
| Rue du Cap (Le Portel, 1,2 km, 9 tronçons) | refaite ; **défauts restants documentés** | 26 points, deux sens, Street View juin 2019 et avril 2023 ; nuit aux points 24 et 25 ; à pied : aucun blocage | ajoutés : barrières à deux lisses de bois, piquets et fils, muret avec haie, rochers, champ de blé, herbe haute, trottoirs au village. Restent : blé rendu brun clair et non doré ; talus en partie gris foncé (points 9 à 11) ; muret trop clair pour de la pierre ; rochers en forme de blocs ; blockhaus, parkings en gravier et phare vus de près non traités ; stationnement du village non dessiné (voie de 4 m) ; positions à quelques mètres près. L'homonyme d'Équihen n'est pas traité |

## Relief aux limites de secteurs (17/12/2026)

Corrigé dans le moteur (hd.ts, sol.ts) : 486 voies au sol sur 8 792 passaient à plus de 30 cm sous le relief voisin. Vérifié à cinq limites (1202_14148, 1208_14153, 1211_14147, 1204_14157, 1201_14141) et sur les deux rues ci-dessus ; coût non mesurable (+0,3 % de triangles). &bords=non pour revoir avant. Non vérifié : les autres voies concernées une à une.
