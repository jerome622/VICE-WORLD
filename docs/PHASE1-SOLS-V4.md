# Phase 1.4 : sols, marquages, carrefours (08/12/2026). NON validé, NON généralisé

6 secteurs pilotes seulement. Sauvegarde avant : F:/VICE-WORLD-sauvegarde-avant-sols4-20261208.
Conduite, sons, Palm Bay, bâtiments : non modifiés. Aucun fichier supprimé.

## Marquages (relevés OpenStreetMap, plus de placement automatique dans le pilote)
| Secteur | Passages piétons | Stop / cédez | Places de parking | Voies avec axe | Bandes cyclables | Rues pavées d'après photo |
|---|---|---|---|---|---|---|
| 1203_14141 | 51 | 2 | 0 | 15 | 0 | 11 |
| 1204_14141 | 40 | 9 | 0 | 27 | 0 | 6 |
| 1202_14141 | 100 | 12 | 0 | 26 | 7 | 0 |
| 1200_14141 | 6 | 8 | 0 | 0 | 0 | 0 |
| 1201_14140 | 39 | 26 | 124 | 24 | 2 | 0 |
| 1201_14142 | 20 | 7 | 0 | 11 | 0 | 0 |

- Confirmé (relevé OSM) : position des passages, des stops et cédez-le-passage, des places, des bandes cyclables, voies à 2 files.
- Estimé : dimensions des passages et lignes, orientation, tracé des pointillés, sens de la ligne d'arrêt, largeur des bandes.
- Un passage sans voie IGN à moins de 1,5 m du bord n'est pas dessiné (nombre non compté).
- **Non faits : flèches directionnelles** (3 relevés seulement), **bandes rouges** (1 seule étiquette ; le rond-point Gambetta
  réel en a, pas le jeu), marquages portuaires, îlots peints.

## Haute-Ville
Photos libres (CC BY-SA 4.0) dans `docs/sols-v4/commons` (auteurs et pages dans `sources.json`) :
rue de Lille en petits pavés gris foncé (reproduit) ; place Godefroy-de-Bouillon en pavés clairs avec jardin central,
bacs fleuris et allées en briques (**non reproduit**) ; place de la Résistance en pavés rosés (**teinte non reproduite**).
Rues pavées d'après photo : rue de Lille, rue de Bernet, places Godefroy et Résistance quand OSM les nomme. Format des pavés estimé.
Les autres rues et places de la Haute-Ville restent de matière inconnue ou tirée d'OSM.

## Carrefours
Un fond de chaussée comble les encoches entre les branches (forme **estimée** : aucune donnée ne donne la forme réelle).
**L'effet est faible : les raccords en triangles restent visibles.** Les formes viennent des chaussées à largeur fixe et du sol
peint autour. Il faudra tracer de vraies surfaces de carrefour (depuis la photo aérienne, à la main) : non fait.

## Port
Ajout des accès de desserte et allées de parking relevés. **Stockage et manutention : aucune donnée trouvée**
(OSM : 1 seule zone industrielle, 1 grue), donc non distingués. Il faudrait les dessiner à la main sur la photo IGN.

## Relief : étude seulement, rien de corrigé (`docs/sols-v4/relief`, profils PNG)
Comparaison route IGN / sol du jeu / relief laser IGN LiDAR HD. Un échantillonnage plus fin trouve 58 points à plus de 4 m
(surtout sentiers et escaliers, dont des altitudes manifestement fausses jusqu'à 61 m), plus que les 6 lieux annoncés avant.
Routes pour voitures :
| Lieu | Secteur | x / z | Niveau | Écart jeu (m) | Écart max au sol laser | à la surface laser | Lecture (indicative) |
|---|---|---|---|---|---|---|---|
| 1 | 1203_14141 | 410 / -141 | 1 | +5.9 | 0.8 | 0.8 | le laser confirme la route : le relief du jeu (grille de 5 m) est faux |
| 11 | 1204_14141 | 914 / 16 | 1 | +6.4 | 6.2 | 1.0 | pont : la route correspond au dessus de l’ouvrage |
| 19 | 1200_14141 | -863 / 100 | 0 | +10.9 | 10.8 | 8.5 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 20 | 1200_14141 | -918 / 123 | 0 | +10.9 | 10.8 | 8.5 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 21 | 1200_14141 | -1013 / 80 | 2 | +7.3 | 7.3 | 0.9 | pont : la route correspond au dessus de l’ouvrage |
| 22 | 1200_14141 | -1020 / 83 | 2 | +7.4 | 7.3 | 0.7 | pont : la route correspond au dessus de l’ouvrage |
| 23 | 1200_14141 | -902 / 77 | 0 | +7.0 | 8.6 | 8.3 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 24 | 1200_14141 | -973 / 147 | 2 | +10.6 | 9.8 | 5.5 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 31 | 1201_14142 | -730 / -475 | 0 | -7.5 | 7.6 | 7.6 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 36 | 1201_14142 | -249 / -151 | 0 | -13.0 | 1.0 | 16.8 | le laser confirme la route : le relief du jeu (grille de 5 m) est faux |
| 37 | 1201_14142 | -279 / -202 | 0 | -6.0 | 1.0 | 16.8 | le laser confirme la route : le relief du jeu (grille de 5 m) est faux |
| 38 | 1201_14142 | -509 / -481 | 0 | -10.4 | 11.0 | 31.9 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 42 | 1201_14142 | -522 / -503 | 0 | -10.6 | 11.0 | 31.9 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 52 | 1201_14142 | -656 / -430 | 0 | -5.7 | 7.2 | 7.2 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 56 | 1201_14142 | -322 / -145 | 0 | -6.3 | 6.6 | 10.3 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 57 | 1201_14142 | -359 / -206 | 0 | -7.8 | 6.6 | 10.3 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |
| 58 | 1201_14142 | -378 / -241 | 0 | -6.4 | 6.6 | 10.3 | inexpliqué (altitude IGN de la route, tranchée, ouvrage sous couvert ?) |

Les écarts « max » portent sur tout le tronçon. Correction proposée (à valider) : reprendre le sol en LiDAR HD à 1 m sur ces
secteurs, et donner aux ponts leur profil propre.

## Comparaisons
- `docs/sols-v4/planche-v4.jpg` : photo, avant, version 4, vue rapprochée, vue du ciel (5 lieux avec photo Panoramax).
  Ses deux dernières lignes (Haute-Ville) sont **ratées** (caméra dans un bâtiment) : ignorer.
- `docs/sols-v4/planche-haute-ville.jpg` : première ligne valable (rue pavée) ; seconde ligne = même point, **la place n'a pas de capture**.
- Photo aérienne IGN : `docs/sols-validation/v2/planche-photos.jpg`.

## Performances
**Non mesurées** : carte graphique occupée à 28 % par d'autres programmes. À faire après fermeture de ceux-ci.
Code vérifié (`tsc`), 5 tests Boulogne réussis, aucune erreur d'affichage.
