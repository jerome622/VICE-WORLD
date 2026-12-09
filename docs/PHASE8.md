# Phase 8 — monuments et port de Boulogne-sur-Mer

## Monuments modélisés individuellement (`src/boulogne/monuments.ts`)
| Monument | Ce qui vient des données | Ce qui est estimé d'après photos |
|---|---|---|
| Beffroi | emplacement, orientation | toute la hauteur et les étages |
| Basilique Notre-Dame | emplacement, axe et longueur (emprise OSM) | volumes ; dôme à 101 m (valeur connue, non revérifiée) |
| Remparts et 4 portes (Neuve, Dunes, Gayole, Degrés) | tracé OSM des deux faces et de leurs tours, relief IGN | hauteur du mur, forme des portes (une seule forme, adaptée à la largeur) |
| Château comtal | emprise IGN, altitude | tours (8, placées d'après le contour OSM), toits |
| Hôtel de ville | emprise IGN | façade brique et pierre, drapeaux |
| Palais de justice | emprise IGN | façade en pierre, fronton |
| Colonne de la Grande Armée | emplacement ; 54 m (Wikipédia) | profil |
| Phare d'Alprech | emplacement | escalier en hélice, hauteur |
| Nausicaá | emprises IGN et hauteurs | habillage blanc et bleu, enseigne : **ressemblance faible**, pas de photo extérieure exploitable |

## Port
81 pontons et jetées (OSM), 2 digues (Carnot, l'Épi), 1 portique à bateaux, 2 feux, 925 bornes, 2 531 pneus de défense,
273 lampadaires de quai, 649 bateaux dont 70 chalutiers.
**Reconstitué** (pas relevé) : bateaux, bornes, défenses, lampadaires (le long des quais IGN).
**Absent** : grues (aucune répertoriée à part le portique), conteneurs, ferry, matériel de quai ; les entrepôts et hangars
restent ceux de la phase 7 (volumes IGN génériques).

## Sources
- IGN BD TOPO / RGE ALTI (Licence Ouverte 2.0) : non modifiés.
- OpenStreetMap (ODbL) : `tools/boulogne/osm-phase8.json`.
- Photos Wikimedia Commons : liste dans `REFERENCES-PHASE8.md` (aucune intégrée au jeu). Pas de Google Maps ni Street View.

## Contrôle des 314 secteurs
- 314 visités, une vue aérienne et une au sol chacun ; les 16 planches ont été regardées **en vignettes** (pas en plein écran,
  et un seul point de vue au sol par secteur). Une partie des vignettes vues dataient d'avant la correction du ciel.
- **Défaut trouvé et corrigé** : ciel noir à plus de 5 km du centre.
- Calcul (`CONTROLE-DONNEES.json`) : 573 raccords de relief, 41 413 bâtiments, 0 anomalie. Le contrôle des objets flottants
  est peu probant (ils sont posés sur le relief par construction) et ne couvre pas les monuments ni le port.
- Automatique (`CONTROLE-VISUEL.md`) : 32 secteurs signalés, jugés fausses alertes à l'œil (vraie mer au large ou champs vides).
- **Limites visibles** : au bord de la carte, la mer apparaît en pleine campagne ; haies en boules anguleuses ;
  bords de quai en dents de scie ; campagne très vide.
- Changements de monde Palm Bay ↔ Boulogne : testés.

## Performances (RTX 3050, 1920×1080, limite 240 i/s ; moyenne / 1 % bas)
| Qualité | À pied | En voiture | Phase 7 à pied / voiture |
|---|---|---|---|
| Faible | 235 / 80 | 239 / 171 | 238 / 240 |
| Moyen | 209 / 75 | 234 / 101 | 229 / 237 |
| Élevé | 141 / 60 | 163 / 75 | 181 / 207 |
| Ultra | 84 / 40 | 103 / 60 | 101 / 124 |

Comparaison dans les mêmes conditions (Moyen) : sans monuments 218 à pied, avec 200 (environ −9 %).
En Élevé, la mesure sans monuments était aussi basse : l'écart avec la phase 7 ne vient pas d'eux ; cause non identifiée.
Mémoire graphique : 1,3 Go (Moyen), 3,7 Go (Ultra), jusqu'à 4,8 Go après plusieurs déplacements.

## Reprise
- Régénérer les données : `node tools/boulogne/monuments.mjs`
- Tests : `node tools/boulogne/test-monuments.mjs` (et les tests `test*.mjs`)
- Captures : `node tools/boulogne/vues-monuments.mjs <dossier>` (`AVANT=1` pour sans monuments)
- Contrôle : `node tools/boulogne/controle-visuel.mjs --tout`, puis `python tools/boulogne/analyser-captures.py`,
  et `node tools/boulogne/controle-donnees.mjs`
- Comparer en jeu : ajouter `&monuments=0` à l'adresse.

## Fichiers
Nouveaux : `src/boulogne/monuments.ts`, `public/data/boulogne/monuments.json`, outils `monuments.mjs`, `navigateur.mjs`,
`vues-monuments.mjs`, `controle-visuel.mjs`, `controle-donnees.mjs`, `analyser-captures.py`, `test-monuments.mjs`.
Modifiés : `src/boulogne/main.ts`, `hd.ts`, `graphismes.ts`. Palm Bay non modifié.

## Téléportation
`&jeu=1&x=…&z=…` dépose le personnage à cet endroit après le chargement. Devant Nausicaá :
`http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=-566.1&z=-581.3&cap=2.03`
