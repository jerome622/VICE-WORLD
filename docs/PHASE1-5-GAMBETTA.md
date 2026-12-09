# Phase 1.5 : rond-point Gambetta reconstruit à la main (08/12/2026), en attente de validation

Rond-point Quai Gambetta / boulevard Gambetta (x -174, z 110), secteur 1202_14141. Il y a un **second** rond-point sur le
boulevard Gambetta (côté Sainte-Beuve, x -424, z -390), non traité. Aucun autre carrefour modifié.
Revoir l'ancien : ajouter `&gambetta=non` à l'adresse. Sauvegarde : F:/VICE-WORLD-sauvegarde-avant-gambetta-20261208.

## Sources
- IGN BD ORTHO (Licence Ouverte 2.0) : 2021 (tracé principal), 2018 et 2024 (côté est, à l'ombre en 2021). Résolution d'origine 20 cm.
  Pas de vue plus fine trouvée sur ce lieu (PCRS et THR vides). Images : `docs/gambetta/refs`.
- OpenStreetMap : position du rond-point (écart de 0,2 m avec le tracé au centre).

## Reproduit (`src/boulogne/gambetta.ts`)
Chaussée de l'anneau et des branches (nord, nord-est, sud, allée de parking ouest) ; couronne pavée, pelouse et jardinière
centrales ; 2 îlots séparateurs ; massifs et accotements plantés ; trottoirs rouges ; bande rouge sud-ouest ; terre-plein sud ;
6 groupes de passages piétons ; lignes de cédez-le-passage en pointillés ; triangle peint nord-est, zone peinte ouest ;
lignes et flèches de la branche sud.

## Confirmé / estimé
- **Vu sur les photos** : présence et position de chaque élément ci-dessus, contours à environ 0,5 m près.
- **Estimé** : toutes les hauteurs (bordures 12 cm, jardinière), matières et teintes en volume, largeur des traits, forme des
  flèches, plantes de la jardinière, nature « surélevée » de la bande rouge et du terre-plein, contours cachés par l'ombre
  (côté est) ou par les arbres (branche sud), emprise des trottoirs vers l'extérieur.

## Essais (pilote automatique dans le vrai jeu, touches simulées ; ce n'est pas un essai à la main)
- Voiture : nord vers sud, sud vers nord, nord-est avec tour complet : tous les points atteints, aucun blocage
  (`docs/gambetta/essais-2.json`). En sud vers nord, 15 relevés sur le terre-plein sud : le trajet imposé au pilote le mordait.
- Un premier trajet trop près du bord est monté sur le trottoir nord-est et a heurté un lampadaire (`blocage.jpg`).
- L'anneau est à sens unique : parcouru dans le sens réel seulement.
- À pied : traversée de l'îlot central, le personnage suit les hauteurs (+0,31, +0,54, +0,28 m).
- `test-gambetta.mjs` : contours non recoupés, anneau libre. Les autres tests Boulogne passent. `tsc` sans erreur.
- Les bordures ne bloquent pas les véhicules (comme partout dans le jeu).

## Captures
`docs/gambetta/comparaison-ciel.jpg` (photo IGN, V4, après) ; `comparaison-entrees.jpg` (vue oblique et 4 entrées, avant/après).
Aucune photo de rue prise exactement sur l'anneau n'a été comparée.

## Défauts restants
- Fin nette et raccord visible avec les rues automatiques au bord de la zone (36 m), surtout au sud.
- Allée de parking ouest : grande surface d'enrobé sans places ni voitures garées, kiosque et abri absents.
- Bordures non abaissées aux passages ; pas de panneaux, potelets ni lampadaires replacés d'après photo.
- Arbres automatiques, pas à leur place exacte. Enrobé du jeu plus sombre que sur la photo.
- Bâtiments non retouchés.

## Performances (Ultra 1080p, images/s moyenne / 1 % bas, 3 passages alternés)
| Vue | Avant | Après |
|---|---|---|
| depuis le nord | 129/76, 125/79, 129/80 | 127/79, 131/76, 134/80 |
| depuis le sud | 125/79, 126/79, 135/80 | 134/79, 132/79, 133/79 |

Aucun coût mesurable. La carte graphique avait 28 à 43 % d'occupation par d'autres programmes pendant la séance : conditions
**non totalement propres**, mais alternance avant/après stable.

## Temps nécessaire
Environ 20 minutes de mon travail (photos, tracé, code, essais), avec le code de dessin désormais réutilisable.
Estimation pour un autre carrefour de même taille : 15 à 25 minutes, plus ta vérification. Une rue ordinaire à quatre branches
serait plus rapide ; un lieu à l'ombre ou sous les arbres, moins précis. Reproduire ainsi tous les carrefours de la ville
représenterait des centaines d'heures : à réserver aux lieux importants.

## Correction d'une erreur de la V4
Les stops et cédez-le-passage annoncés en V4 **n'étaient pas affichés** : une ancienne lecture des passages piétons les
effaçait (`urbain.ts`). Corrigé. Cette ancienne lecture plaçait aussi déjà les passages d'après OpenStreetMap.
