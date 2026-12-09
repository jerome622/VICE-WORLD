# Inventaire des anomalies de sol (une ligne par type et par rue)

Gravité : 1 forte, 2 moyenne, 3 faible. « points » = nombre de relevés en défaut (grille de 0,5 m, 1 m pour le terrain).

## surfaces superposées au même niveau (gravité 1)

Origine : surface ajoutée. Cause probable : deux voies ou un disque de carrefour dessinés à la même hauteur : scintillement et taches. Correction : un seul fond de carrefour découpé, plus de recouvrement.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14140, 1204_14141 | rempart | 214 | 0.23 m | 914 ; 46 | [surfaces_confondues-1](captures/surfaces_confondues-1.jpg) |
| Rue d'Aumont | 1203_14141 | ville | 213 | 0.06 m | 673 ; 123 | [surfaces_confondues-2](captures/surfaces_confondues-2.jpg) |
| Enclos Évéché | 1203_14141 | ville | 178 | 0.06 m | 715 ; -95 | [surfaces_confondues-3](captures/surfaces_confondues-3.jpg) |
| Rue de Lille | 1203_14141, 1204_14141 | ville | 164 | 0.07 m | 692 ; 100 | — |
| Rue de la Providence | 1203_14141 | ville | 131 | 0.06 m | 650 ; -40 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 109 | 0.07 m | 689 ; 100 | — |
| Rue de l'Oratoire | 1203_14141, 1204_14141 | ville | 102 | 0.07 m | 815 ; 75 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 102 | 0.07 m | 798 ; 92 | — |
| Rue des Echevins | 1203_14141 | ville | 57 | 0.06 m | 738 ; 212 | — |
| Rue Saint-Martin | 1204_14141 | ville | 53 | 0.06 m | 823 ; 132 | — |
| Rue du Cloître | 1203_14141 | ville | 47 | 0.06 m | 729 ; -54 | — |
| Rue de la Balance | 1204_14141 | ville | 38 | 0.08 m | 815 ; 74 | — |
| Rue Saint-Jean | 1203_14141 | ville | 24 | 0.05 m | 649 ; -42 | — |
| Rue du Château | 1204_14141 | ville | 23 | 0.07 m | 864 ; 35 | — |
| Rue de Campaigno | 1203_14141 | ville | 18 | 0.05 m | 698 ; 160 | — |
| Rue de Bernet | 1204_14141 | rempart | 18 | 0.06 m | 886 ; 20 | — |
| Promenade des Douves | 1204_14141 | rempart | 10 | 0.09 m | 898 ; 18 | — |
| Parvis Notre-Dame | 1203_14141 | ville | 4 | 0.06 m | 729 ; -54 | — |

## terrain qui traverse le sol (gravité 1)

Origine : maillage. Cause probable : bandes de rue en grands rectangles droits sur un terrain en triangles de 5 m. Correction : découper les bandes selon les triangles du terrain.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14140, 1203_14141, 1204_14141, 1204_14140 | rempart | 3607 | -0.57 m | 495 ; 114 | [terrain_traverse-1](captures/terrain_traverse-1.jpg) |
| hors rue nommée | 1203_14140, 1204_14141, 1203_14141, 1204_14140 | ville | 602 | -0.59 m | 781 ; -89 | [terrain_traverse-2](captures/terrain_traverse-2.jpg) |
| Promenade des Douves | 1204_14141 | rempart | 314 | -0.28 m | 934 ; 56 | [terrain_traverse-3](captures/terrain_traverse-3.jpg) |
| Enclos Évéché | 1204_14141 | ville | 37 | -0.04 m | 754 ; -124 | — |
| Rue du Château | 1204_14141 | ville | 13 | -0.09 m | 886 ; 59 | — |
| Rue de Pressy | 1203_14141 | ville | 9 | -0.02 m | 704 ; -110 | — |
| Rue de Bernet | 1204_14141 | rempart | 5 | -0.02 m | 885 ; 8 | — |
| Rue des Pipots | 1203_14141 | ville | 4 | 0.01 m | 470 ; 95 | — |

## sol flottant (plus de 27 cm) (gravité 1)

Origine : maillage. Cause probable : même cause : le rectangle passe au-dessus d un creux. Correction : idem.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| hors rue nommée | 1203_14140, 1204_14140, 1204_14141 | ville | 1284 | 0.60 m | 754 ; 247 | [surface_flottante-1](captures/surface_flottante-1.jpg) |
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14140, 1204_14141 | rempart | 634 | 0.60 m | 607 ; 221 | [surface_flottante-2](captures/surface_flottante-2.jpg) |
| Parvis Notre-Dame | 1204_14141, 1203_14141 | ville | 395 | 0.60 m | 752 ; -14 | [surface_flottante-3](captures/surface_flottante-3.jpg) |
| Rue de Lille | 1204_14141, 1203_14141 | ville | 395 | 0.57 m | 750 ; 26 | [surface_flottante-4](captures/surface_flottante-4.jpg) |
| Rue de l'Oratoire | 1204_14141, 1203_14141 | ville | 262 | 0.59 m | 718 ; 140 | — |
| Promenade des Douves | 1204_14141 | rempart | 85 | 0.57 m | 932 ; -32 | — |
| Enclos Évéché | 1204_14141, 1203_14141 | ville | 70 | 0.60 m | 750 ; -123 | — |
| Rue d'Aumont | 1204_14140 | ville | 17 | 0.35 m | 792 ; 252 | — |

## pieds ou roues au mauvais niveau (gravité 2)

Origine : surface ajoutée. Cause probable : la hauteur de marche est calculée à part du dessin. Correction : calculer la marche sur les mêmes surfaces que le dessin.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14140, 1204_14141 | rempart | 4397 | 8.01 m | 785 ; 232 | — |
| hors rue nommée | 1203_14140, 1204_14140, 1204_14141, 1203_14141 | ville | 2281 | -0.60 m | 754 ; 247 | — |
| Rue de Lille | 1204_14141, 1203_14141 | ville | 1085 | -0.57 m | 750 ; 26 | — |
| Promenade des Douves | 1204_14141 | rempart | 861 | 4.36 m | 900 ; 18 | — |
| Parvis Notre-Dame | 1204_14141, 1203_14141 | ville | 499 | -0.60 m | 752 ; -14 | — |
| Rue de l'Oratoire | 1203_14141, 1204_14141 | ville | 321 | -0.59 m | 718 ; 140 | — |
| Rue d'Aumont | 1203_14141, 1204_14141, 1204_14140 | ville | 272 | 0.56 m | 774 ; 242 | — |
| Enclos Évéché | 1203_14141, 1204_14141 | ville | 86 | -0.60 m | 750 ; -123 | — |
| Rue Guyale | 1203_14141 | ville | 49 | -0.18 m | 610 ; 120 | — |
| Rue Saint-Jean | 1203_14141 | ville | 39 | -0.21 m | 694 ; -94 | — |
| Rue du Château | 1204_14141 | ville | 36 | -0.18 m | 871 ; 40 | — |
| Rue Saint-Martin | 1204_14141 | ville | 32 | -0.23 m | 890 ; 64 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 23 | -0.18 m | 688 ; 85 | — |
| Rue de la Providence | 1203_14141 | ville | 23 | -0.19 m | 695 ; 49 | — |
| Rue de Bernet | 1204_14141 | ville | 18 | -0.19 m | 873 ; 26 | — |
| Impasse de la Rue de Lille | 1204_14141 | ville | 16 | -0.22 m | 853 ; -30 | — |
| Rue de Pressy | 1203_14141 | ville | 13 | -0.19 m | 734 ; -59 | — |
| Rue du Cloître | 1203_14141 | ville | 11 | -0.18 m | 706 ; -46 | — |
| Rue de la Balance | 1204_14141 | ville | 9 | -0.41 m | 766 ; 12 | — |
| Placette | 1203_14141 | ville | 9 | -0.17 m | 602 ; 150 | — |
| Rue du Puits d'Amour | 1203_14141 | ville | 8 | 4.05 m | 598 ; 204 | — |
| Porte Neuve | 1204_14141 | rempart | 8 | -0.21 m | 860 ; -74 | — |
| Place de la Résistance | 1203_14141 | ville | 7 | -0.17 m | 622 ; 90 | — |
| Rue des Ursulines | 1203_14141 | ville | 5 | 0.12 m | 624 ; 174 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 4 | 0.12 m | 796 ; 94 | — |

## différence de hauteur brutale (plus de 8 cm sur 50 cm) (gravité 2)

Origine : maillage. Cause probable : bords de trottoir voulus (12 cm) et vraies cassures au-delà. Correction : garder les bordures réelles, corriger le reste après le maillage.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14140, 1204_14141 | rempart | 2951 | 0.62 m | 750 ; 269 | [marche-1](captures/marche-1.jpg) |
| Rue Saint-Jean | 1203_14141 | ville | 808 | 0.14 m | 660 ; -56 | [marche-2](captures/marche-2.jpg) |
| Promenade des Douves | 1204_14141 | rempart | 693 | 0.45 m | 934 ; -34 | — |
| Rue Saint-Martin | 1204_14141 | ville | 672 | 0.17 m | 757 ; 226 | — |
| Rue de l'Oratoire | 1203_14141, 1204_14141 | ville | 670 | 0.17 m | 750 ; 124 | — |
| Rue d'Aumont | 1203_14141, 1204_14141, 1204_14140 | ville | 586 | 0.73 m | 774 ; 241 | — |
| Rue de Lille | 1204_14141, 1203_14141 | ville | 526 | 0.51 m | 754 ; 20 | — |
| Rue du Château | 1204_14141 | ville | 483 | 0.26 m | 887 ; 58 | — |
| Rue de la Providence | 1203_14141 | ville | 473 | 0.14 m | 684 ; 26 | — |
| Place de la Résistance | 1203_14141 | ville | 455 | 0.14 m | 608 ; 77 | — |
| Rue du Cloître | 1203_14141 | ville | 388 | 0.14 m | 713 ; -48 | — |
| Rue du Puits d'Amour | 1203_14141 | ville | 325 | 0.14 m | 622 ; 166 | — |
| Rue de la Balance | 1204_14141 | ville | 297 | 0.41 m | 766 ; 12 | — |
| Rue Guyale | 1203_14141 | ville | 277 | 0.14 m | 604 ; 156 | — |
| Parvis Notre-Dame | 1203_14141, 1204_14141 | ville | 260 | 0.40 m | 760 ; -9 | — |
| Rue de Campaigno | 1203_14141 | ville | 174 | 0.13 m | 670 ; 188 | — |
| Rue de Bernet | 1204_14141 | ville | 168 | 0.15 m | 880 ; 10 | — |
| Rue des Ursulines | 1203_14141 | ville | 160 | 0.14 m | 638 ; 180 | — |
| hors rue nommée | 1203_14140, 1204_14140, 1203_14141, 1204_14141 | rempart | 152 | 0.66 m | 783 ; -90 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 143 | 0.13 m | 652 ; 130 | — |
| Rue de Pressy | 1203_14141 | ville | 123 | 0.13 m | 706 ; -92 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 111 | 0.15 m | 822 ; 130 | — |
| Rue Henry | 1203_14141 | ville | 108 | 0.13 m | 710 ; 134 | — |
| Enclos Évéché | 1203_14141, 1204_14141 | ville | 98 | 0.54 m | 751 ; -124 | — |
| Rue des Echevins | 1203_14141 | ville | 95 | 0.13 m | 725 ; 220 | — |
| Impasse de la Rue de Lille | 1204_14141 | ville | 88 | 0.14 m | 850 ; -31 | — |
| Porte Neuve | 1204_14141 | rempart | 12 | 0.13 m | 858 ; -76 | — |
| Placette | 1203_14141 | ville | 8 | 0.13 m | 618 ; 122 | — |

## trottoir remonté contre les façades (gravité 2)

Origine : surface ajoutée. Cause probable : trottoir de 17 cm ajouté automatiquement jusqu au mur, portes posées au niveau du terrain. Correction : sol de façade à façade en Vieille Ville, ou seuils au niveau du trottoir (à vérifier sur photos).

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Rue Saint-Jean | 1203_14141 | ville | 481 | 0.20 m | 606 ; 28 | [trottoir_dans_porte-1](captures/trottoir_dans_porte-1.jpg) |
| Rue Saint-Martin | 1204_14141 | ville | 446 | 0.25 m | 890 ; 65 | [trottoir_dans_porte-2](captures/trottoir_dans_porte-2.jpg) |
| Rue de l'Oratoire | 1203_14141, 1204_14141 | ville | 426 | 0.59 m | 743 ; 130 | [trottoir_dans_porte-3](captures/trottoir_dans_porte-3.jpg) |
| Rue de la Providence | 1203_14141 | ville | 343 | 0.19 m | 675 ; 15 | — |
| Rue du Cloître | 1203_14141 | ville | 302 | 0.19 m | 665 ; -23 | — |
| Rue d'Aumont | 1203_14141, 1204_14141 | ville | 272 | 0.21 m | 770 ; 230 | — |
| Rue du Château | 1204_14141 | ville | 269 | 0.26 m | 885 ; 54 | — |
| Rue de Lille | 1204_14141, 1203_14141 | ville | 237 | 0.48 m | 758 ; 16 | — |
| Rue de la Balance | 1204_14141 | ville | 195 | 0.44 m | 763 ; 10 | — |
| Rue du Puits d'Amour | 1203_14141 | ville | 166 | 0.20 m | 643 ; 155 | — |
| Rue Guyale | 1203_14141 | ville | 151 | 0.21 m | 605 ; 153 | — |
| Rue de Bernet | 1204_14141 | ville | 115 | 0.21 m | 878 ; 10 | — |
| Rue des Ursulines | 1203_14141 | ville | 101 | 0.20 m | 639 ; 180 | — |
| Rue de Campaigno | 1203_14141 | ville | 101 | 0.19 m | 666 ; 190 | — |
| Place de la Résistance | 1203_14141 | ville | 94 | 0.18 m | 615 ; 84 | — |
| Rue Henry | 1203_14141 | ville | 85 | 0.19 m | 708 ; 126 | — |
| Rue de Pressy | 1203_14141 | ville | 78 | 0.19 m | 735 ; -60 | — |
| Parvis Notre-Dame | 1203_14141 | ville | 75 | 0.26 m | 750 ; -14 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 73 | 0.19 m | 800 ; 92 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 66 | 0.20 m | 686 ; 80 | — |
| Impasse de la Rue de Lille | 1204_14141 | ville | 55 | 0.20 m | 850 ; -34 | — |
| Rue des Echevins | 1203_14141 | ville | 31 | 0.18 m | 732 ; 212 | — |
| Enclos Évéché | 1203_14141 | ville | 21 | 0.18 m | 718 ; -91 | — |
| Placette | 1203_14141 | ville | 15 | 0.18 m | 630 ; 126 | — |
| Promenade des Remparts | 1204_14141 | rempart | 14 | 0.42 m | 902 ; 38 | — |
| Porte Neuve | 1204_14141 | rempart | 8 | 0.19 m | 860 ; -72 | — |

## terrain trop bas (plus de 30 cm) (gravité 2)

Origine : terrain. Cause probable : grille de 5 m : le mur du rempart devient une pente. Correction : relief plus fin près des remparts, coupé au droit des murs.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14141, 1204_14140 | rempart | 3438 | -8.76 m | 869 ; -82 | [terrain_creux-1](captures/terrain_creux-1.jpg) |
| Promenade des Douves | 1204_14141 | rempart | 149 | -4.56 m | 928 ; -32 | [terrain_creux-2](captures/terrain_creux-2.jpg) |
| Rue d'Aumont | 1203_14141, 1204_14141 | rempart | 46 | -7.14 m | 783 ; 241 | — |
| Porte Neuve | 1204_14141 | rempart | 44 | -8.74 m | 862 ; -75 | — |
| Porte des Dunes | 1203_14141 | rempart | 28 | -6.65 m | 544 ; 29 | — |
| Rue Henry | 1203_14141 | ville | 23 | -0.50 m | 705 ; 130 | — |
| hors rue nommée | 1203_14141, 1203_14140, 1204_14141 | rempart | 15 | -0.96 m | 734 ; 268 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 8 | -0.75 m | 662 ; 129 | — |
| Place de la Résistance | 1203_14141 | ville | 7 | -0.70 m | 594 ; 39 | — |
| Rue de Campaigno | 1203_14141 | ville | 5 | -0.37 m | 665 ; 191 | — |
| Rue des Ursulines | 1203_14141 | ville | 5 | -0.72 m | 670 ; 220 | — |

## terrain trop haut (plus de 30 cm) (gravité 2)

Origine : terrain. Cause probable : même cause. Correction : idem.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Douves | 1204_14141 | rempart | 238 | 5.30 m | 925 ; 55 | [terrain_bosse-1](captures/terrain_bosse-1.jpg) |
| hors rue nommée | 1203_14141, 1203_14140, 1204_14141 | ville | 90 | 1.04 m | 589 ; 235 | [terrain_bosse-2](captures/terrain_bosse-2.jpg) |
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14140, 1204_14141 | rempart | 54 | 2.24 m | 593 ; 207 | — |
| Parvis Notre-Dame | 1203_14141, 1204_14141 | ville | 44 | 0.68 m | 746 ; -30 | — |
| Place de la Résistance | 1203_14141 | ville | 43 | 0.36 m | 577 ; 57 | — |
| Rue Saint-Martin | 1204_14141 | ville | 43 | 0.67 m | 891 ; 62 | — |
| Rue Guyale | 1203_14141 | ville | 42 | 0.48 m | 606 ; 120 | — |
| Rue du Château | 1204_14141 | ville | 25 | 1.08 m | 887 ; 58 | — |
| Rue de Bernet | 1204_14141 | ville | 11 | 0.66 m | 880 ; 8 | — |

## relief inexact (10 à 30 cm) (gravité 2)

Origine : terrain. Cause probable : altitudes du jeu tous les 5 m, trop espacées. Correction : altitudes IGN laser à 1 ou 2,5 m dans les remparts.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14141, 1203_14140, 1204_14140, 1204_14141 | rempart | 762 | -0.30 m | 919 ; 69 | [relief_imprecis-1](captures/relief_imprecis-1.jpg) |
| Rue Saint-Jean | 1203_14141 | ville | 762 | -0.28 m | 598 ; 34 | [relief_imprecis-2](captures/relief_imprecis-2.jpg) |
| Place de la Résistance | 1203_14141 | ville | 709 | 0.30 m | 626 ; 88 | — |
| Rue de Lille | 1203_14141, 1204_14141 | ville | 608 | -0.29 m | 783 ; 6 | — |
| hors rue nommée | 1203_14141, 1203_14140, 1204_14141, 1204_14140 | ville | 606 | 0.30 m | 566 ; 215 | — |
| Rue Saint-Martin | 1204_14141 | ville | 582 | 0.30 m | 812 ; 152 | — |
| Rue de l'Oratoire | 1203_14141, 1204_14141 | ville | 448 | 0.26 m | 715 ; 142 | — |
| Rue d'Aumont | 1203_14141, 1204_14141, 1204_14140 | ville | 429 | -0.29 m | 717 ; 186 | — |
| Rue du Château | 1204_14141 | ville | 375 | 0.29 m | 882 ; 54 | — |
| Rue Guyale | 1203_14141 | ville | 356 | 0.30 m | 639 ; 124 | — |
| Parvis Notre-Dame | 1203_14141, 1204_14141 | ville | 247 | 0.30 m | 741 ; -35 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 231 | -0.29 m | 675 ; 83 | — |
| Rue de Bernet | 1204_14141 | ville | 208 | 0.29 m | 875 ; 14 | — |
| Rue des Ursulines | 1203_14141 | ville | 205 | 0.27 m | 688 ; 233 | — |
| Rue de la Providence | 1203_14141 | ville | 188 | 0.29 m | 674 ; 2 | — |
| Rue de la Balance | 1204_14141 | ville | 183 | -0.30 m | 784 ; 16 | — |
| Rue de Pressy | 1203_14141 | ville | 159 | 0.30 m | 708 ; -92 | — |
| Rue du Puits d'Amour | 1203_14141 | ville | 148 | 0.28 m | 645 ; 147 | — |
| Rue Henry | 1203_14141 | ville | 145 | -0.28 m | 706 ; 128 | — |
| Enclos Évéché | 1203_14141, 1204_14141 | ville | 121 | 0.20 m | 735 ; -112 | — |
| Rue de Campaigno | 1203_14141 | ville | 119 | 0.30 m | 690 ; 172 | — |
| Rue du Cloître | 1203_14141 | ville | 81 | 0.20 m | 715 ; -44 | — |
| Impasse de la Rue de Lille | 1204_14141 | ville | 66 | 0.23 m | 852 ; -33 | — |
| Rue des Echevins | 1203_14141 | ville | 63 | 0.20 m | 721 ; 221 | — |
| Placette | 1203_14141 | ville | 58 | 0.30 m | 615 ; 123 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 38 | 0.27 m | 804 ; 97 | — |
| Porte des Dunes | 1203_14141 | rempart | 31 | 0.24 m | 535 ; 21 | — |
| Promenade des Douves | 1204_14141 | rempart | 28 | 0.29 m | 918 ; -25 | — |
| Porte Neuve | 1204_14141 | rempart | 13 | 0.28 m | 872 ; -94 | — |

## rue qui ondule (plus de 12 cm sur 4 m) (gravité 2)

Origine : terrain. Cause probable : cassures entre triangles de 5 m. Correction : relief plus fin puis profil en long lissé.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14140, 1203_14141, 1204_14140, 1204_14141 | rempart | 290 | 2.73 m | 595 ; 207 | [ondulation-1](captures/ondulation-1.jpg) |
| Promenade des Douves | 1204_14141 | rempart | 115 | 3.33 m | 925 ; 55 | — |
| hors rue nommée | 1203_14140, 1203_14141, 1204_14140 | rempart | 18 | -0.45 m | 697 ; 328 | [ondulation-2](captures/ondulation-2.jpg) |
| Rue d'Aumont | 1204_14141 | rempart | 13 | 2.50 m | 775 ; 238 | — |
| Porte des Dunes | 1203_14141 | rempart | 9 | -2.71 m | 548 ; 32 | — |
| Porte Neuve | 1204_14141 | rempart | 9 | 2.04 m | 872 ; -92 | — |
| Rue des Pipots | 1203_14141 | ville | 8 | -1.40 m | 472 ; 93 | — |

## rue penchée en travers (plus de 6 %) (gravité 3)

Origine : terrain. Cause probable : même cause. Correction : profil en travers plat par rue.

| Rue | Secteur | Zone | Points | Pire écart | Lieu x ; z | Capture |
|---|---|---|---|---|---|---|
| Promenade des Remparts | 1203_14140, 1203_14141, 1204_14140, 1204_14141 | rempart | 968 | -201 % | 860 ; -80 | — |
| Promenade des Douves | 1204_14141 | rempart | 150 | 133 % | 926 ; -30 | — |
| hors rue nommée | 1203_14140, 1203_14141, 1204_14140 | rempart | 52 | 50 % | 583 ; 218 | — |
| Rue Saint-Martin | 1204_14141 | ville | 32 | -10 % | 814 ; 147 | — |
| Place Godefroy de Bouillon | 1203_14141 | ville | 24 | -20 % | 663 ; 131 | — |
| Rue de Campaigno | 1203_14141 | ville | 20 | 8 % | 665 ; 195 | — |
| Rue des Ursulines | 1203_14141 | ville | 18 | 23 % | 670 ; 217 | — |
| Parvis Notre-Dame | 1203_14141 | ville | 15 | 16 % | 746 ; -27 | — |
| Rue Henry | 1203_14141 | ville | 15 | 12 % | 703 ; 125 | — |
| Porte Neuve | 1204_14141 | rempart | 13 | -224 % | 871 ; -92 | — |
| Rue d'Aumont | 1204_14140, 1204_14141 | rempart | 12 | 117 % | 784 ; 244 | — |
| Rue du Château | 1204_14141 | ville | 11 | -30 % | 886 ; 59 | — |
| Rue de Pressy | 1203_14141 | ville | 9 | 9 % | 701 ; -100 | — |
| Rue de Bernet | 1204_14141 | rempart | 7 | 10 % | 883 ; 10 | — |
| Rue Auguste d'Hautefeuille | 1204_14141 | ville | 7 | 10 % | 801 ; 98 | — |
| Rue de Lille | 1204_14141 | ville | 6 | 8 % | 792 ; -18 | — |
| Rue des Pipots | 1203_14141 | ville | 5 | -47 % | 472 ; 92 | — |
| Rue de la Providence | 1203_14141 | ville | 4 | 9 % | 671 ; 2 | — |
