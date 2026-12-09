# Rue de Lille, étape 2 des sols (09/12/2026). En attente de validation, non généralisé

`&sol2=non` montre l'étape 1. Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-sols-lille-2-20261209-src`.
Fichiers : `sol.ts`, `amenagements.ts` (hauteur de marche), `rues.ts` (bordure), `lille.ts`. Textures, bâtiments et seuils inchangés.

## 1. Pieds et roues
Dans la zone pilote, ils se posent sur les surfaces réellement dessinées.
| | Avant | Après |
|---|---|---|
| Points décalés de plus de 3 cm | 2175 | 0 |
| Décalage maximal | 17 cm | 6 mm |
| Marches de plus de 8 cm | 416 | 28 |

## 2. Trottoirs contre les façades
Photos 10, 11, 24, 28 : bas et milieu de plain-pied (déjà le cas). Photo 20 : trottoir bas en haut de rue.
La bordure du haut passe de 12 à 3 cm (hauteur estimée, pas mesurée). Contre les façades de la rue, les points à plus de
10 cm passent de 54 à 0. Il en reste 10 dans les rues qui croisent (non modifiées). Le sol reste à 8 cm au-dessus du bas
des portes, dont 5 cm comme partout dans le jeu.

## 3. Cassures de pente (étude seule, `pentes.py`, `pentes.png`)
| Relief | Écart au laser (95 %) | Maximum |
|---|---|---|
| Jeu, 5 m | 9,5 cm | 14 cm |
| 2,5 m | 2,9 cm | 7 cm |
| 1 m | 1,1 cm | 2,5 cm |
Le relief à 5 m casse peu la pente le long de la rue (pire : 3,9 points). Un relief plus fin n'est pas nécessaire pour
les cassures ; il ne servirait qu'à gagner environ 7 cm de fidélité.

## 4. Blocages en voiture : pas le sol
- x 771 z 3 : coin d'un bâtiment (n° 518), rue trop serrée pour le trajet automatique.
- x 844 z -62 (descente), 834 -53, 716 78 (descente du bas), 741 46 : poteaux du mobilier ajouté automatiquement.
Mêmes arrêts avec et sans la modification (3 essais de chaque en bas). Le pilote automatique suit l'axe sans éviter :
je n'ai pas vérifié si un conducteur passe en contournant. Rien déplacé.

## Essais
Types et 11 tests réussis. Dans une vraie fenêtre Edge, pilote automatique (pas un essai à la main) :
marche, puis course avec 12 sauts, dans les deux sens : rue entière, retour exact au sol. Marche de nuit : rue entière.
Voiture : sol suivi à 2 cm près ; bas montée réussie (de jour au 1er passage dans la fenêtre : arrêt à un poteau ;
de nuit et en invisible : passe), descentes arrêtées par les poteaux.
Photos : `etape2-14h.jpg`, `etape2-23h.jpg`. Vitesse non remesurée à cette étape.

## Défauts restants
- La chaussée du haut de la rue est blanche et lumineuse en pleine nuit (déjà le cas avant, matière du sol, non touchée).
- Photos « portes » peu parlantes : points de vue mal cadrés.
- Poteaux gênants en voiture, passage serré au n° 518.
- 41 points de surfaces superposées, raccords de motif, relief à 5 m.
