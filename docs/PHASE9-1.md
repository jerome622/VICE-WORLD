# Phase 9.1 — conduite à Boulogne (07/12/2026)

**Non validée** : personne n'a encore conduit à la main. Tout ce qui suit est automatique.

## Causes des blocages
1. **Rayon de braquage d'environ 13 m** (la direction ne valait que 40 % de l'angle des roues).
2. **Mur invisible au bord de la chaussée** : une roue au-delà de 1 m du bord arrêtait la voiture.
3. **Pont à cheval sur deux secteurs** : une moitié voyait de l'eau.
4. **Pilote automatique** de la phase 9 : il coupait les virages et tournait en rond après un point manqué.

## Corrections (Boulogne seulement)
- Braquage : environ 4,7 m de rayon à basse vitesse, comme avant au-delà de 43 km/h.
- Conduite libre, demandée par l'utilisateur (« comme GTA 5 ») : trottoirs et herbe roulables. Murs, eau, poteaux, arbres et voitures arrêtent toujours.
- Frein à main : **Espace** (bouton B à la manette), avec dérapage. Essai dans le jeu : 57 → 14 km/h en 1 s.
- Pont à cheval sur deux secteurs reconnu des deux côtés.
- Ce n'est pas la physique de GTA 5 : pas de suspension, ni de dégâts, ni d'adhérence différente sur l'herbe.

## Essais automatiques (`tools/boulogne/essais-conduite.mjs` : vraie voiture, vraies collisions, sans navigateur)
Lieux : centre, Haute-Ville, Saint-Martin, Outreau, Le Portel, Wimereux, Wimille (échantillon d'environ 14 virages par lieu, 4 modèles).
- Virages ratés par le pilote : **34**. Avec recherche de manœuvres (avant/arrière, braquage) : 33 passent, **1 infranchissable** (Haute-Ville, sport).
- Le chiffre « 315 ratés avant » vient d'un premier pilote défectueux et d'un autre échantillon : **non comparable**. Pas de mesure avant/après fiable.
- Ponts : 96 essayés en voiture (citadine, 8 m d'entrée et de sortie) ; **8 sans manœuvre trouvée**. La recherche est limitée : « non trouvée » ne prouve pas « impossible ».

## Non testé séparément
Départ arrêté, demi-tours, épingles, pentes, entrées de parking : pas de scénario dédié. Autres lieux de la carte : non essayés.
Les portes des remparts et les rues de la phase 9 n'ont pas été rejouées dans le navigateur après le changement.

## Fluidité (moyenne à pied / voiture), même jour que la phase 9
| Qualité | Phase 9 | Phase 9.1 | Mémoire graphique |
|---|---|---|---|
| Faible | 226 / 219 | 228 / 220 | 0,5 Go |
| Moyen | 153 / 183 | 155 / 185 | 1,3 Go |
| Élevé | 101 / 113 | 107 / 122 | 2,2 Go |
| Ultra | 57 / 66 | 56 / 66 | 3,7 Go |

Mémoire jusqu'à 4,6 Go après plusieurs déplacements. Palm Bay (57 km/h) et les deux changements de monde : sans erreur.

## Virages ratés par le pilote
| Lieu / secteur | x ; z | Voiture | Virage (°) | Cap (rad) | Obstacle | Marche arrière |
|---|---|---|---|---|---|---|
| centre | 356 ; -157 | berline | -70 | -1.4 | poteau, arbre, haie ou voiture garée | oui |
| centre | 731 ; -56 | citadine | -82 | -0.83 | poteau, arbre, haie ou voiture garée | oui |
| centre | 663 ; -21 | SUV | 84 | -0.43 | bâtiment | oui |
| centre | 509 ; -158 | berline | 91 | 1.58 | poteau, arbre, haie ou voiture garée | oui |
| centre | 740 ; 209 | SUV | 101 | -1.41 | poteau, arbre, haie ou voiture garée | oui |
| centre | 541 ; 235 | citadine | 89 | -0.21 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 356 ; -157 | berline | -70 | -1.4 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 731 ; -56 | citadine | -82 | -0.83 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 663 ; -21 | SUV | 84 | -0.43 | bâtiment | oui |
| haute-ville | 509 ; -158 | berline | 91 | 1.58 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 791 ; -92 | sport | 56 | 2.1 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 740 ; 209 | SUV | 101 | -1.41 | poteau, arbre, haie ou voiture garée | oui |
| haute-ville | 541 ; 235 | citadine | 89 | -0.21 | poteau, arbre, haie ou voiture garée | oui |
| saint-martin | 1847 ; 61 | SUV | 91 | -2.38 | poteau, arbre, haie ou voiture garée | oui |
| saint-martin | 1993 ; 33 | sport | 88 | -0.39 | poteau, arbre, haie ou voiture garée | oui |
| saint-martin | 1872 ; 60 | SUV | -88 | 2.91 | bâtiment | oui |
| outreau | -965 ; 2237 | berline | -88 | 3.17 | poteau, arbre, haie ou voiture garée | oui |
| outreau | -1125 ; 1999 | citadine | -91 | 1.66 | poteau, arbre, haie ou voiture garée | oui |
| outreau | -862 ; 1819 | sport | -97 | 0.37 | poteau, arbre, haie ou voiture garée | oui |
| outreau | -879 ; 1876 | berline | 106 | -1.69 | bâtiment | oui |
| le-portel | -2226 ; 1964 | sport | -94 | -2.04 | poteau, arbre, haie ou voiture garée | oui |
| le-portel | -2186 ; 2178 | citadine | 87 | 2.15 | poteau, arbre, haie ou voiture garée | oui |
| le-portel | -2083 ; 2155 | berline | 103 | -0.33 | poteau, arbre, haie ou voiture garée | oui |
| le-portel | -1871 ; 1891 | citadine | 81 | 0.2 | poteau, arbre, haie ou voiture garée | oui |
| le-portel | -2096 ; 2012 | berline | -86 | -0.26 | poteau, arbre, haie ou voiture garée | oui |
| wimereux | 635 ; -4993 | berline | 94 | 0.45 | poteau, arbre, haie ou voiture garée | oui |
| wimereux | 662 ; -5173 | citadine | 95 | -3.59 | poteau, arbre, haie ou voiture garée | oui |
| wimereux | 309 ; -5153 | SUV | 68 | 2.12 | poteau, arbre, haie ou voiture garée | oui |
| wimereux | 321 ; -4904 | citadine | -91 | 0.57 | bâtiment | oui |
| wimereux | 313 ; -4820 | berline | -88 | 0.45 | poteau, arbre, haie ou voiture garée | oui |
| wimille | 1094 ; -1552 | citadine | -90 | 1.94 | poteau, arbre, haie ou voiture garée | oui |
| wimille | 830 ; -1610 | SUV | 94 | -1.58 | poteau, arbre, haie ou voiture garée | oui |
| wimille | 740 ; -1643 | sport | -155 | 3.99 | aucun obstacle devant (pilote) | oui |
| wimille | 873 ; -1432 | berline | -88 | -0.89 | poteau, arbre, haie ou voiture garée | oui |

## Ponts ratés (« possible » = une manœuvre existe)
| Secteur | x ; z | Longueur (m) | Obstacle | Possible |
|---|---|---|---|---|
| 1204_14141 | 917 ; 16 | 22 | bâtiment | non trouvé |
| 1201_14139 | -516 ; 825 | 36 | poteau, arbre, haie ou voiture garée | oui |
| 1201_14139 | -508 ; 770 | 89 | poteau, arbre, haie ou voiture garée | oui |
| 1201_14139 | -563 ; 884 | 206 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14140 | -1050 ; 489 | 25 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14141 | -1011 ; 80 | 13 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14141 | -1007 ; 78 | 12 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14141 | -986 ; 150 | 28 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14141 | -962 ; 180 | 70 | poteau, arbre, haie ou voiture garée | oui |
| 1200_14141 | -994 ; 156 | 13 | bâtiment | non trouvé |
| 1202_14138 | 111 ; 1280 | 213 | aucun obstacle devant (pilote) | oui |
| 1202_14138 | -85 ; 1336 | 143 | aucun obstacle devant (pilote) | oui |
| 1205_14140 | 1715 ; 344 | 24 | bâtiment | non trouvé |
| 1207_14144 | 2294 ; -1749 | 10 | bâtiment | non trouvé |
| 1207_14145 | 2399 ; -1820 | 14 | poteau, arbre, haie ou voiture garée | non trouvé |
| 1210_14142 | 4075 ; -497 | 120 | aucun obstacle devant (pilote) | oui |
| 1210_14142 | 4185 ; -466 | 114 | aucun obstacle devant (pilote) | oui |
| 1211_14140 | 4717 ; 258 | 12 | poteau, arbre, haie ou voiture garée | oui |
| 1202_14136 | 0 ; 2424 | 195 | aucun obstacle devant (pilote) | oui |
| 1202_14136 | -12 ; 2382 | 188 | aucun obstacle devant (pilote) | oui |
| 1206_14146 | 2204 ; -2321 | 10 | poteau, arbre, haie ou voiture garée | oui |
| 1206_14150 | 1899 ; -4272 | 14 | poteau, arbre, haie ou voiture garée | non trouvé |
| 1210_14154 | 4091 ; -6566 | 36 | poteau, arbre, haie ou voiture garée | oui |
| 1211_14148 | 4726 ; -3380 | 11 | poteau, arbre, haie ou voiture garée | non trouvé |
| 1211_14148 | 4726 ; -3385 | 9 | poteau, arbre, haie ou voiture garée | non trouvé |

Pas de captures des points bloqués : pour s'y rendre, `boulogne.html?boulogne=1&jeu=1&x=…&z=…`.
