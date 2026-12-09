# Lot 1, rue de Lille (08/12/2026). En attente de validation

Bâtiments 1204/184, 194, 196. Aucun autre bâtiment, sol, véhicule ni système modifié. Palm Bay non touché.
Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-lot1-20261208`. Comparer dans le jeu : `&lot1=non`.
Fichiers : `src/boulogne/lille-lot1.ts` (nouveau), `batiments.ts` et `hd.ts` (branchement, matière « moellon »,
panneaux automatiques retirés de ces trois façades), `tools/boulogne/test-lille-lot1.mjs` (nouveau).

## Captures (`captures/`)
`compare-photo22.jpg` (même point de vue que la photo), `compare-angle.jpg` (vue proche de la photo 9, cadrage non exact),
`compare-grande-face.jpg`, `compare-maisons.jpg`, `compare-maisons-face.jpg`.

## Relevé sur les photos
- 184 : moellons, chaînages et bandeaux clairs, corniche, combles mansardés en ardoise, 5 travées sur la grande face
  (porte verte à fronton au milieu), 1 sur le pan coupé, 3 sur la face droite, lucarnes, volets blancs, cheminées.
- 196 : enduit blanc, 2 fenêtres par étage encadrées de pierre, 1er étage cintré, lucarne, bandeau vert, store jaune.
- 194 : moellons, fenêtres cintrées, jardinières au 1er, garde-corps au 2e, store jaune, devanture bois, menus, terrasse.

## Estimé
Toutes les dimensions et teintes ; hauteur de la corniche de 184 (calculée d'après la photo 22) ; faces non photographiées
de 184 (fenêtres reprises du même rythme) ; toits de 194 et 196 ; intérieur et marchandises des vitrines ;
attribution de 194 et 196 (ordre dans la rue). Enseigne : bandeau vert sans nom ; les panneaux « Bazilic » et « Tazka »
automatiques ne sont plus affichés sur ces façades.

## Encore faux ou manquant
- Façades à l'ombre nettement plus sombres et bleutées que sur les photos (éclairage du jeu, non modifié).
- Vitrines : étagères trop régulières, elles évoquent une librairie ; pas de reflets de verre.
- Arcs des fenêtres en marches ; ferronnerie simplifiée ; lambrequin des stores en créneaux.
- Terrasse réduite à une table par maison, **sans collision** (on la traverse).
- Face côté rue transversale de 196 : mur nu. Fanions, lanterne en fer, sens interdit de la photo : non faits.
- De loin, ces trois bâtiments sont des volumes sans fenêtres.
- Le grand mur voisin (bâtiment 906) reste nu : c'est le plus gros défaut visible à côté du lot.

## Essais
- 11 tests Boulogne réussis (avant l'éclaircissement des rideaux, simple changement de couleur ensuite).
- À pied (pilote automatique), devant les trois bâtiments : trajet complet.
- En voiture : le pilote automatique **se bloque à x 771, z 3** (carrefour devant 184), **avec et sans le lot 1** :
  défaut antérieur ou limite du pilote, cause non recherchée. Pas d'essai à la main.
- Aucune erreur d'affichage.

## Performances (`captures/perf.json`)
240 images/s avant et après (plafond de la mesure). Environ 11 000 triangles et 0 à 2 appels de dessin en plus.
