# Phase 1, sols : pilote 2 (08/12/2026), NON validé, non généralisé

6 secteurs pilotes seulement ; les 308 autres, les bâtiments, véhicules, conduite, sons et Palm Bay sont inchangés.

## Méthode
`tools/boulogne/sols2.py` dessine chaque surface d'après son usage (OpenStreetMap ; IGN : zones d'activité, terrains de sport,
cimetières, parkings, quais), à bords lissés, 0,24 m par point. La photo aérienne ne sert qu'à repérer la végétation.
Même image de près et de loin. Rues pavées : matériau gris orienté dans le sens de la rue.
Revoir l'ancien sol : `&sols=ancien`. Le pilote 1 (`.sol.png`, `sols.json`, `sols.py`) est conservé mais n'est plus utilisé.
Sauvegarde : F:\VICE-WORLD-sauvegarde-avant-sols2-20261208.

## Confirmé ou estimé (part de la surface de chaque secteur, eau et dessous des bâtiments compris)
| Secteur | Matière relevée | Usage relevé, matière supposée | Estimé |
|---|---|---|---|
| 1203_14141 | 3.6 % | 17.3 % | 79.1 % |
| 1204_14141 | 3.9 % | 28.8 % | 67.3 % |
| 1202_14141 | 2.5 % | 22.1 % | 75.4 % |
| 1200_14141 | 0.1 % | 76.6 % | 23.3 % |
| 1201_14140 | 1.3 % | 68.8 % | 29.9 % |
| 1201_14142 | 13.9 % | 39.0 % | 47.2 % |

- **Matière relevée** (étiquette `surface` d'OpenStreetMap) : pavés, dalles, bitume, etc. là où elle est notée.
- **Usage relevé** : chaussées, parkings, zones industrielles, quais, pontons, stades, pistes, cimetières, plage, végétation.
- **Estimé** : trottoirs et bordures (largeur fixe le long des rues bâties), 2 m au pied des façades, tout le « minéral
  indéterminé » (cours, arrière-cours), couleur et format des pavés (**aucune photo libre trouvée à l'intérieur des remparts**).

## Images (`docs/sols-pilote/v2`)
`comparaison-1.jpg`, `comparaison-2.jpg` (ancien, pilote 1, pilote 2), `gros-plans.jpg`, `orthophotos.jpg` (photo IGN, sol dessiné,
vue aérienne du jeu).

## Défauts restants
- En ville, environ la moitié du sol reste « minéral indéterminé » : il paraît encore gris clair uni. Les données ne disent pas plus.
- De près, le sol peint est flou à côté des chaussées et trottoirs en volume.
- Zones de stockage portuaires non distinguées du béton industriel.
- Passages piétons, intersections et bordures en volume non retravaillés (seulement le dessin du sol autour).
- Liseré vert visible aux limites avec les secteurs non traités.
- Un gros plan (« quai ») est mal cadré, contre un hangar.
- **Les 6 décalages route/terrain (dont 4 ponts) ne sont pas corrigés** : phase du relief laser.

## Performances (Edge caché, 1920×1080, Ultra, même séance, images/s moyenne / 1 % bas)
| Lieu | Ancien sol | Pilote 2 |
|---|---|---|
| haute-ville-rue | 85 / 57 | 85 / 57 |
| haute-ville-place | 90 / 57 | 90 / 54 |
| centre-thiers | 106 / 65 | 103 / 65 |
| centre-faidherbe | 116 / 72 | 115 / 53 |
| port-gambetta | 146 / 77 | 143 / 80 |
| port-capecure | 193 / 113 | 205 / 114 |
| port-quai | 220 / 97 | 237 / 106 |
| mer-beuve | 204 / 84 | 203 / 93 |
| mer-nausicaa | 187 / 113 | 187 / 88 |

Écarts dans le bruit de mesure. Mémoire graphique non mesurée. Compilation réussie.
