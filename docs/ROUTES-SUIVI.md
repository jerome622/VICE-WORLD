# Routes et chaussées : suivi (agent 17, 10/12/2026)

Autorisation de l'utilisateur : reconstruire routes et chaussées des six communes, rue par rue, par lots. Ce fichier est la trace (sources, statuts, ce qui est fait, ce qui reste). Rien n'est poussé sur GitHub. Sauvegarde d'avant : `F:\VICE-WORLD-sauvegarde-avant-routes` (src/boulogne, sols4.json, secteurs 1203 et 1204, suivi des façades).

Statuts : VÉRIFIÉ (comparé à une photo ou à Street View pour cette rue, cette session) / DOCUMENTÉ (tracé et nature relevés dans une donnée ouverte, pas comparés à l'œil) / RECONSTITUÉ (rendu corrigé ou inventé de façon plausible) / À CORRIGER. Aucune rue n'est VÉRIFIÉE dans ce lot : Street View et Google Maps n'ont pas été rouverts cette session.

## 1. Comment les routes sont rendues aujourd'hui

| Élément | Où | Origine |
|---|---|---|
| Tracé, largeur (3 ou 4 m seulement en Haute-Ville), type, sens, niveau, relief | `public/data/boulogne/<secteur>.json` (champ `roads`, points x10 en dm) | IGN BD TOPO ; 8 625 tronçons sur 314 secteurs (5 934 « Route à 1 chaussée », 1 198 sentiers, 496 ronds-points, 395 empierrées, 219 à 2 chaussées, 96 escaliers…) |
| Chaussée, trottoir, bordure, caniveau, marquages, passages, mobilier | `src/boulogne/rues.ts` (`lay`, `walkWidth`, `kerbAt`) | déduit par règles : trottoir jusqu'à la façade (2,2 m ou jusqu'au mur), bordure 12 cm abaissée aux passages, lampadaire/banc/poubelle tous les 14 m |
| Noms de rues, passages, feux, lampadaires | `<secteur>.osm.json` | OpenStreetMap |
| Matières du sol des 6 secteurs pilotes (1203, 1204, 1202, 1200, 1201_14140, 1201_14142) | `sols4.json`, `<secteur>.sol4.jpg`, `<secteur>.mat4.png` ; `src/boulogne/graphismes.ts` (`soilDetail`) | OSM (surface=sett/asphalt…) + orthophoto IGN ; 67 à 78 % « estimé » |
| Autres secteurs (308) | photo aérienne IGN `ortho/<secteur>.jpg` + `ground()` | IGN BD ORTHO |
| Matières (asphalte, trottoir, bordure, caniveau, pavés) | `src/boulogne/hd.ts` (`createMaterials`) | photo `Asphalt033` + textures dessinées |
| Pilote rue de Lille, remparts, place de la Résistance, Gambetta | `lille.ts`, `sol.ts`, `place.ts`, `gambetta.ts` | tracés à la main d'après photos |

Données ouvertes déjà dans le projet : BD TOPO, RGE ALTI, ortho 20 cm (secteurs), OSM extrait, Panoramax (traces dans FACADES-SOURCES.md, rien d'exploitable pour les chaussées de la Haute-Ville). LiDAR HD : confirmé disponible, non utilisé.

## 2. Défauts constatés (captures zr*, F:\VICE-WORLD-tests\zr et zq8)

| Défaut | Cause trouvée | État |
|---|---|---|
| Rubans bleutés aux courbes de la Providence, pavés bleus | dans les remparts, la matière absente `pave_gres` est remplacée par `pave_lille` avec une teinte forcée (1,05 ; 1,18 ; 1,38) dans `sol.ts` | CORRIGÉ en teinte (1,0 ; 1,07 ; 1,15) ; `&routes=non` rend l'ancienne |
| Trottoirs bleutés | seul l'asphalte avait la compensation du ciel bleu (`#ffefdc`) ; trottoirs, bordures, caniveaux non | CORRIGÉ (teinte + gris chaud final) |
| Chaussées marine à l'ombre, brunes au soleil (Providence, Cloître, Aumont) | lumière du jeu = soleil chaud + ciel bleu, l'asphalte n'avait aucune neutralisation | CORRIGÉ en partie : couleur finale rapprochée à 55 % d'un gris chaud (pixel d'ombre 28/37/54 avant, 36/39/46 après) ; reste sombre à l'ombre |
| Sols bleu-blanc dans les cours et ruelles de la Haute-Ville (Hautefeuille) | le chemin `soilDetail` écrase le patch `ground()` (qui compensait le bleu) : plus de compensation dans les 6 secteurs pilotes | CORRIGÉ pour 1203/1204 (teinte chaude + gris), allégé pour les 4 autres pilotes |
| Trottoirs « blancs » au soleil (secteurs pilotes) | matières minérale/dalles/béton trop claires (223/255) | CORRIGÉ en partie (x0,8 ; trottoir x0,68) |
| Chaussée brun foncé rue Hautefeuille | pavés `pave_lille` sombres (routes 76 et 77 classées « pavés » par sols4) | À CORRIGER : la nature (pavés ou enrobé) n'est pas confirmée à l'œil ; teinte seulement adoucie |
| Matières absentes `paves`, `pave_gres`, `trottoir_enrobe` | utilisées par `rues.ts` mais absentes de `hd.ts` : hors remparts un tronçon ou un trottoir sort avec la matière par défaut (blanc) | À CORRIGER (lot 2). `paves` = 1 route sur 3 des secteurs non pilotes ; `trottoir_enrobe` = secteurs pilotes hors 1203/1204 |
| Plaque rose sur un trottoir | non localisée (la rue Saint-Jean a des trottoirs en brique rose-brun voulus : `trottoir_brique`, d'après Street View) | À CORRIGER si localisée |
| Eau au pied d'un mur rue Guyale, point de capture sur un toit | non traités dans ce lot (relief/eau, pas la chaussée) | À CORRIGER |
| Secteurs non pilotes (Outreau 1198_14136 testé) | sol de la photo IGN bleu-lilas à l'ombre, asphalte brun, pas de trottoir visible ni marquage fiable | À CORRIGER (lot 2) |

## 3. Lot 1 : ce qui a été modifié (code)

Tous les changements sont désactivables par `&routes=non` (pour comparer avant/après).
- `hd.ts` : teinte chaude de `trottoir`, `trottoir_chaud`, `bordure`, `caniveau` ; `neutralRoad` (graphismes.ts) sur asphalte (55 %) et trottoirs/bordures/caniveaux (30 %).
- `graphismes.ts` : `soilDetail(…, warm)` : teinte (1,12 ; 1,0 ; 0,84) pour 1203/1204, gris chaud 55 % pour tous les pilotes, minéral/dalles/béton x0,8, trottoir x0,68 ; clés de programme distinctes (`vice-soil`, `vice-soil-road`, `vice-soil-warm`).
- `main.ts` : un paramètre (`/^120[34]_/.test(tile.id)`).
- `sol.ts` : teinte du remplacement `pave_gres` adoucie.
Aucune géométrie, collision ni fiche de façade modifiée.

## 4. Inventaire des rues de la Haute-Ville (1203_14141 et 1204_14141)

Colonnes : secteur | rue OSM | type | tronçons IGN (indice : largeur IGN, P = pavés d'après sols4, A = enrobé, s = sens unique) | position approximative (m).
Statut de toutes ces lignes : tracé DOCUMENTÉ (IGN, ±1 m), nature du revêtement DOCUMENTÉE (OSM + ortho, non revue à l'œil), rendu RECONSTITUÉ (lot 1 : teintes). La largeur IGN (3 ou 4 m) est un chiffre de classe, pas une mesure : ne pas la présenter comme réelle.

```
1203_14141 | Place de la Résistance | residential | 0:w3Ps 51:w4P 10:w4P 120:w4Ps | ~ 600 68
1203_14141 | Promenade des Remparts | footway | 112:w4A 114:w4A 97:w4P | ~ 570 48
1203_14141 | Porte des Dunes | residential | 41:w3Ps | ~ 549 34
1203_14141 | Rue des Echevins | residential | 98:w4P 88:w4P | ~ 720 226
1203_14141 | Rue de l'Oratoire | residential | 103:w3As | ~ 725 135
1203_14141 | Rue Guyale | residential | 101:w3Ps | ~ 615 133
1203_14141 | Rue du Puits d'Amour | residential | 91:w4P 94:w4P | ~ 629 165
1203_14141 | Rue de la Providence | residential | 75:w3As 11:w3As 68:w4P | ~ 673 12
1203_14141 | Rue Saint-Jean | residential | 6:w3Ps 34:w3Ps 14:w3Ps 51:w4P | ~ 644 -32
1203_14141 | Rue du Cloître | residential | 15:w3As | ~ 699 -39
1203_14141 | Rue de Pressy | residential | 7:w3Ps 6:w3Ps | ~ 718 -79
1203_14141 | Place Godefroy de Bouillon | residential | 69:w4P 70:w4P 81:w4P 68:w4P 72:w4P 91:w4P 120:w4Ps 101:w3Ps 74:w4P | ~ 662 114
1203_14141 | Rue Henry | residential | 73:w4Ps | ~ 701 121
1203_14141 | Rue de Campaigno | residential | 89:w4P | ~ 678 183
1203_14141 | Enclos Évéché | service | 29:w4P 44:w4A 7:w3Ps | ~ 723 -100
1203_14141 | Rue de Lille | pedestrian | 78:w4P | ~ 717 73
1203_14141 | Placette | footway | 101:w3Ps | ~ 608 136
1203_14141 | Parvis Notre-Dame | residential | 46:w3Ps | ~ 749 -23
1203_14141 | Rue des Ursulines | residential | 88:w4P 85:w4P | ~ 673 218
1203_14141 | Rue d'Aumont | residential | 104:w4A 92:w4A 84:w4A 83:w4A | ~ 704 163
1204_14141 | Rue de Lille | residential | 59:w3Ps 58:w3Ps 64:w3Ps 62:w4P | ~ 797 -20
1204_14141 | Promenade des Remparts | footway | 59:w3Ps 91:w4A 123:w4A 87:w3P 121:w3A 92:w4A | ~ 868 -17
1204_14141 | Rue de la Balance | residential | 41:w3Ps | ~ 799 53
1204_14141 | Impasse de la Rue de Lille | residential | 40:w4P | ~ 831 -50
1204_14141 | Rue de Bernet | residential | 49:w4P 70:w3P 43:w4P | ~ 874 20
1204_14141 | Rue Saint-Martin | residential | 84:w3As 77:w3Ps | ~ 827 133
1204_14141 | Rue de l'Oratoire | residential | 66:w3As 79:w3As 78:w3As | ~ 806 82
1204_14141 | Rue d'Aumont | residential | 86:w4A 84:w3As 85:w4A | ~ 765 231
1204_14141 | Rue du Château | residential | 61:w3Ps 42:w3Ps 44:w3Ps | ~ 861 35
1204_14141 | Rue Auguste d'Hautefeuille | residential | 76:w3Ps 77:w3Ps | ~ 810 109
1204_14141 | Rue Hector Berlioz | residential | 81:w4A | ~ 953 206
1204_14141 | Promenade des Douves | footway | 69:w4P 124:w3A | ~ 927 30
1204_14141 | Parvis Notre-Dame | residential |  | ~ 759 -10
```

## 5. Contrôles du lot 1

- Captures avant (`&routes=non`) / après, mêmes poses (F:\VICE-WORLD-tests\zr : zr5 = Haute-Ville, zr6 = secteurs pilotes, zr7 = Outreau/Le Portel 1198_14136, avap\zr17lien-avant.jpg et zr17lien-apres.jpg) ; non versionnées.
- Lien de contrôle (ouvert pour de vrai, joueur et caméra hors bâtiment, 2,3 m et 2,1 m des façades, mur d'enclos à 48 m) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=661.5&z=-20.9&cap=-2.87 (rue du Cloître, panneau visible). Ajouter `&routes=non` pour revoir l'ancien rendu.
- tsc propre ; les 11 tests tools/boulogne/test*.mjs affichent OK. Façades : les fichiers de fiches et le moteur sont identiques octet par octet à la sauvegarde ; FACADES-SUIVI.csv inchangé.
- Non testé : conduite, FPS, nuit, pluie sur les nouvelles teintes, iPad.

## 6. Reste à faire (ordre proposé)

1. Matières absentes (`paves`, `pave_gres`, `trottoir_enrobe`) : définir ou remplacer dans `rues.ts`/`hd.ts` (blanc hors remparts).
2. Secteurs non pilotes (Outreau, Le Portel, Wimille, Wimereux, Saint-Martin) : sol IGN bleu-lilas à l'ombre, asphalte brun : même correction que `soilDetail` pour `ground()` sans abîmer l'herbe.
3. Haute-Ville : confirmer pavés ou enrobé rue par rue (Hautefeuille, Campaigno, Aumont, Saint-Martin) avec Street View ouvert ; largeurs réelles (IGN = 3 ou 4 m) ; passages piétons OSM déjà tracés ; mobilier automatique.
4. Plaque rose (non localisée), eau au pied du mur rue Guyale, point de capture sur un toit.
5. Zones piétonnes, parkings, entrées privées, différences de niveau : non commencé.

## 7. Lot 2 (agent 18, 10/12/2026) : matières absentes et sols des secteurs non pilotes

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot2`.
- `hd.ts` : matières `pave_gres` (pavés de grès gris-ocre), `paves` (pavés de trottoir gris clair), `trottoir_enrobe` (enrobé gris foncé) définies, avec la même neutralisation que le lot 1 (30 à 40 %). Avant : blanc hors remparts (capture F:\VICE-WORLD-tests\zr\zr18m-p0.jpg, courbe blanche à gauche devenue grise, secteur 1202_14141). Statut : RECONSTITUÉ (teintes plausibles, rien de mesuré sur place). Remarque : `paves` en trottoir vient d'une règle `road.id % 3 === 2` de rues.ts, sans donnée derrière : à considérer comme inventé.
- `graphismes.ts` `ground()` : correction finale vers un gris chaud (70 %) pour tout ce qui n'est ni pelouse ni eau réelle (eau = rugosité basse, pas « pixel bleu », car l'ombre de l'enrobé est bleue sur la photo). Outreau 1198_14136 : zr18a-1.jpg (avant) / zr18c-1.jpg (après) ; eau conservée bleue (1202_14140 et 1199_14141 : zr18w-p0.jpg, zr18w-p1.jpg). `&routes=non` rend l'ancien.
- Données réellement présentes : routes IGN = tracé, largeur de classe (3, 4, 5,5 m), nature, sens, niveau, rien d'autre ; lignes OSM = nom et segments seulement (pas de surface, trottoir, voies). Il n'y a donc aucune donnée pour tracer d'autres trottoirs, marquages ou passages que ceux que `rues.ts` déduit déjà (passages piétons OSM déjà utilisés). Rien n'a été inventé en plus.
- Tests : tsc propre ; les 11 tools/boulogne/test*.mjs sortent avec le code 0 (test-lille-lot1 sans ligne OK).
- Non fait (reste) : lots 3 et 4 (pavés ou enrobé confirmés par Street View ouvert, plaque rose, eau rue Guyale, point sur un toit, largeurs réelles, parkings, niveaux, raccords), échantillons par commune (Saint-Martin-Boulogne, Le Portel, Wimille, Wimereux). Aucune rue passée à VÉRIFIÉ.
