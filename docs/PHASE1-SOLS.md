# Grand chantier, phase 1 : sols — pilote (08/12/2026), NON validé

## Secteurs traités (6)
Haute-Ville 1203_14141, 1204_14141 ; centre 1202_14141 ; port 1200_14141, 1201_14140 ; front de mer 1201_14142.
Les 308 autres sont inchangés.

## Méthode
`python tools/boulogne/sols.py <secteurs>` : matière de chaque point (0,5 m) déduite de la couleur de la photo aérienne, puis
remplacée par la matière OpenStreetMap quand elle est renseignée. Fichiers `<id>.sol.png` (environ 0,65 Mo) et `sols.json`
(rues pavées). Le jeu peint ce fichier à la place du fond vert et des teintes au hasard ; la photo n'est pas affichée.
Code : `main.ts`, `rues.ts`, `data.ts`. Revoir l'ancien sol : `&sols=ancien`. Sauvegarde : F:\VICE-WORLD-sauvegarde-avant-sols-20261208.

## Sources
IGN BD ORTHO (service ORTHOIMAGERY.ORTHOPHOTOS, Licence Ouverte 2.0) ; OpenStreetMap (ODbL), surfaces téléchargées le 08/12/2026.

## Contrôle visuel (par Claude, pas par le joueur)
`docs/sols-pilote/orthophotos.jpg` (photo, matières, jeu avant, jeu après), `comparaison-1.jpg`, `comparaison-2.jpg`.
La fausse pelouse a disparu ; stade, parcs et plage sont à leur place ; rues pavées de la Haute-Ville visibles.

## Défauts restants
- La photo ne distingue pas bien bitume, béton et dalles : les ombres et toits sombres tirent vers le bitume. Classement **estimé**.
- Dalles, pavés et gravier presque seulement là où OpenStreetMap les note.
- Voitures, bateaux et toiles présents sur la photo peuvent laisser des taches ; limites un peu crénelées.
- Trottoirs : forme et largeur toujours déduites par règles. Raccords routes/trottoirs non retravaillés.
- **Décalages route/terrain non corrigés** : 6 lieux dans le pilote (4 ponts marqués au sol, jusqu'à 10,6 m, et 2 inexpliqués,
  jusqu'à 10,8 m). Le jeu pose la route sur le relief ; les corriger demande le relief LiDAR HD (phase 2).
- Au loin (secteur non détaillé), l'ancien sol vert reste.
- Pas de relief des matières (surface plate peinte).

## Performances (Edge caché, 1920×1080, Ultra, images/s moyenne / 1 % bas)
| Lieu | Avant | Après | Mémoire JS (Mo) |
|---|---|---|---|
| haute-ville-rue | 78 / 51 | 75 / 46 | 347 → 337 |
| haute-ville-place | 81 / 43 | 84 / 50 | 415 → 324 |
| centre-thiers | 71 / 38 | 96 / 57 | 383 → 356 |
| centre-faidherbe | 83 / 52 | 84 / 31 | 371 → 358 |
| port-gambetta | 138 / 76 | 151 / 80 | 284 → 291 |
| port-capecure | 174 / 83 | 194 / 82 | 306 → 289 |
| port-quai | 213 / 78 | 238 / 136 | 243 → 252 |
| mer-beuve | 204 / 82 | 205 / 114 | 239 → 237 |
| mer-nausicaa | 187 / 108 | 187 / 108 | 266 → 264 |

Mesures de 5 s par lieu, variables d'un essai à l'autre (±15 %) : aucune perte nette observée. Mémoire graphique non mesurée.
Compilation et tests test, test-rues, test-hd, test-gameplay, test-conduite : réussis.
