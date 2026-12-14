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

## 8. Lot 3 (agent 19, 10/12/2026) : Street View ouvert, Haute-Ville rue par rue, défauts, communes

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot3` (src, ce suivi, REPRISE-FACADES). Source : Google Maps / Street View ouverts pour de vrai dans un navigateur sans fenêtre (outil F:\VICE-WORLD-tests\zr\sv19.mjs, svc.mjs), 10/12/2026, images de juin 2025 sauf mention. Usage : comparaison visuelle seulement, rien n'est copié ni tracé d'après Street View ; les choix de matière ci-dessous sont des relevés d'observation. Captures (non versionnées) dans F:\VICE-WORLD-tests\zr : sv19-rNN.jpg (photo), zr19c-N.jpg (jeu avant, à sec `&pluie=0`), zr19e-N.jpg (jeu après), planches p19e-0.jpg et p19e-1.jpg (photo | avant | après), p19b-*.jpg et p19c-*.jpg (les 28 rues, photo | jeu).

Méthode : pour chaque rue, point de vue Street View réel (position lue dans l'adresse, convertie en repère du jeu), puis le jeu posé au même endroit, même cap (cap du jeu = -cap compas), caméra à 2,5 m. Piège corrigé : le cap de points.mjs (agent 17) n'est pas le cap du jeu ; ne pas le réutiliser.

Code (désactivable par `&routes=non`) :
- `src/boulogne/releves-routes.ts` (nouveau) : table secteur -> index de tronçon -> {sol, trottoir}, avec la rue et la source en commentaire. Lue par `rues.ts` (surface de la chaussée et matière du trottoir).
- `rues.ts` : la règle `road.id % 3 === 2` (trottoir « paves » sans donnée) ne s'applique QU'AUX SECTEURS NON PILOTES (les 308 hors `sols4`) ; elle ne touche pas la Haute-Ville. Elle est laissée telle quelle : c'est INVENTÉ (un tronçon sur trois), à remplacer par des relevés commune par commune.
- `sol.ts` : dans les remparts, `paves` n'est plus remplacé par `trottoir` (la matière existe depuis le lot 2) ; `pave_gres` reste remplacé par `pave_lille` (look validé des photos).
- `hd.ts` : `trottoir_brique` plus brun-rouge (était rose-mauve) d'après la rue Saint-Jean et la rue de Pressy.

Constat important : en Haute-Ville, le trottoir dessiné par la géométrie n'existe que là où la rue est assez large ; ailleurs le « trottoir » vu en jeu est la texture de sol `sol4.jpg`/`mat4.png` (classes estimées), que ce lot ne modifie pas. Les entrées de la table n'agissent donc que sur les parties dessinées en géométrie.

| Rue (tronçon) | Observation Street View | Rendu du jeu | Statut |
|---|---|---|---|
| Cloître (1203/15) | pavés de mur à mur, pas de trottoir dallé ; IGN disait enrobé | chaussée et trottoirs maintenant en pavés (lien ci-dessous) | VÉRIFIÉ (zr19e-1, zr19lien2) |
| Guyale (1203/101) | pavés de grès, trottoir surélevé en pavés (avril 2023) | chaussée pavés ok, trottoir de gauche en pavés ; à droite la « placette » reste un grand aplat gris du sol | VÉRIFIÉ pour la chaussée ; placette À CORRIGER (donnée de sol) |
| Saint-Jean (1203/14) | pavés + trottoirs rouge-brun | pavés + brique plus brune | VÉRIFIÉ (couleur de la brique RECONSTITUÉE) |
| Saint-Martin (1204/77) | enrobé gris, trottoir étroit en enrobé | chaussée maintenant en enrobé (était pavés) | VÉRIFIÉ ; un peu sombre à l'ombre |
| Bernet (1204/49), Parvis Notre-Dame (1203/46) | pavés, trottoirs en pavés | trottoirs géométriques en pavés | VÉRIFIÉ |
| Pressy (1203/7) | pavés, trottoir brique rouge-brun à gauche | brique seulement sur les bouts dessinés en géométrie ; le reste est du sol | DOCUMENTÉ (partiel) |
| Henry (1203/73) | pavés des deux côtés | chaussée pavés ok ; trottoir de gauche = dalles du sol (non modifiable ici) | À CORRIGER (donnée de sol) |
| Place de la Résistance (1203/10, 0, 51, 120) | pavés, trottoir dalles gris | pavés et dalles ok ; parking du jeu en gris lisse (réel : pavés) | VÉRIFIÉ pour la chaussée ; parking À CORRIGER |
| Porte des Dunes (1203/41) | pavés sous la porte | pavés ok | VÉRIFIÉ |
| Providence (1203/75), Aumont (1203/84), Hector Berlioz (1204/81), Enclos de l'Évêché (1203/44), Promenade des Douves | enrobé | enrobé | VÉRIFIÉ |
| Ursulines (1203/88), Puits d'Amour (1203/91), Échevins (1203/98), Château (1204/42) | pavés | pavés ok (parking des Échevins gris au lieu de pavés ; trottoir du Château en larges dalles bleutées alors que la photo montre peu ou pas de trottoir) | VÉRIFIÉ chaussée ; trottoirs À CORRIGER |
| Hautefeuille (1204/76) | enrobé près de l'angle Saint-Martin puis pavés vers le nord-ouest, pas de trottoir (mur de pierre) ; photos sv19-hA, sv19-hB | pavés sur tout le tronçon ; l'enrobé des 10 premiers mètres n'est pas séparable (un seul tronçon IGN) | DOCUMENTÉ ; À CORRIGER (10 m d'enrobé) |
| Campaigno (1203/89), Balance (1204/41), Oratoire (1203/103 et 1204/66,79,78) | sol de la photo flou ou masqué par la voiture : pavés probables mais non lisibles | pavés (Oratoire 1203 : enrobé selon IGN) | DOCUMENTÉ seulement, non confirmé |
| Rue de Lille 1203/78 (piétonne) | pavés avec bande de dalles claires et bande de brique rose | grande bande de dalles BLEU FONCÉ (dalle_sombre, lille.ts) | À CORRIGER (couleur trop bleue, zone pilote rue de Lille : non touchée) |
| Rue de Lille 1204 (impasse, 72) | trottoir brique rose-brun devant le 72 | trottoir gris | À CORRIGER |
| Remparts, Godefroy, Placette, Promenade des Remparts | non comparés en détail | | DOCUMENTÉ |

Résultat : 12 rues VÉRIFIÉES (chaussée), 3 DOCUMENTÉES partiellement, 5 DOCUMENTÉES non confirmées, les autres À CORRIGER ou non comparées. Une rue n'est dite VÉRIFIÉE que pour ce que la comparaison montre ; les parties de sol (placette, parkings) restent à faire.

Défauts :
- Plaque rose sur un trottoir : la seule matière rose du jeu est `trottoir_brique` (rues Saint-Jean, Pressy, début de la rue de Lille), trop rose-mauve avant le lot (rendu saturé à l'ombre). Teinte rapprochée de la photo (brun-rouge). Autre plaque rose non trouvée : aucun pixel magenta en dehors de cette matière.
- Eau au pied du mur rue Guyale : introuvable à sec (vues zr19h de dessus, toutes directions, aucune zone bleue ni eau). Sous pluie, le sol mouillé (meteo.ts, matières WET) reflète le ciel et ressemble à une flaque : comportement voulu, pas une erreur de géométrie. Non corrigé.
- Point de capture sur un toit : ce n'est pas un défaut de rendu mais une pose d'un outil de capture ; non localisé, rien à corriger dans le jeu.

Orthophoto et largeurs (lot 3, point 3) : non disponible sans invention. Dans les six secteurs pilotes l'orthophoto n'est pas chargée (le sol est `sol4.jpg`, déjà dérivé) ; les rues de 3 m de la Haute-Ville sont masquées par les toits et les ombres, donc la largeur visible de la chaussée n'est pas mesurable. Largeurs IGN (classes 3 et 4 m) inchangées. Marquages : seuls ceux déjà déduits par `rues.ts` ; l'orthophoto n'apporte rien de fiable dans les rues étroites. Places et parvis : place de la Résistance et Parvis Notre-Dame sont comparées ci-dessus ; rien de nouveau tracé.

Communes (Street View ouvert, vues à sec, jeu avant `&routes=non` / après ; captures zr19i-av-N.jpg / zr19i-ap-N.jpg, planches pc3-0.jpg, pc3-1.jpg ; positions 10/12/2026) :
| Commune | Rue (Street View) | Constat | Statut |
|---|---|---|---|
| Le Portel | rue Mgr Haffreingue | asphalte gris, caniveau en pavés ; le jeu est masqué par une haie à cet endroit | DOCUMENTÉ, non comparable |
| Wimereux | rue Sainte-Marguerite | asphalte gris, trottoir enrobé ; jeu : asphalte brun foncé au soleil | RECONSTITUÉ (matière juste, couleur plus brune que la photo grise : lumière du jeu) |
| Outreau | rue Raymond Petit | asphalte, trottoir enrobé ; jeu : plus de bleu-lilas profond après le lot 2, reste des taches gris-bleu à l'ombre | RECONSTITUÉ |
| Saint-Martin-Boulogne | rue de la Croix Abot | trottoir enrobé gris ; jeu : taches gris-bleu atténuées | RECONSTITUÉ |
| Wimille / Wimereux (D940) | D940 | asphalte sombre, marquages blancs en tirets, accotements herbeux ; jeu identique en couleur et marquages | VÉRIFIÉ |
Pas de correction de couleur supplémentaire dans les communes : l'écart restant vient de la lumière de jeu (soleil à 11 h contre ciel couvert de la photo), non de la matière. Un seul échantillon par commune : ne pas généraliser.

Lien de contrôle ouvert pour de vrai (joueur 2,5 m des façades, mur à 60 m, caméra à 2,5 m, hors bâtiment) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=690.6&z=-34.5&cap=-1.047 (rue du Cloître en pavés). Ajouter `&routes=non` pour l'ancien rendu.

Tests : tsc propre ; les 13 tools/boulogne/test*.mjs sortent avec le code 0. Façades : facades-donnees.ts, facades-rendu.ts, batiments.ts, monuments.ts identiques octet par octet à la sauvegarde. Non testé : conduite, FPS, nuit, iPad, pluie sur les nouveaux pavés.
Reste : sol des placettes et parkings (donnée sols4), trottoirs du sol (Henry, Château, Pressy), brique de la rue de Lille, 10 m d'enrobé de Hautefeuille, vérification des rues non confirmées, remplacement de la règle `id % 3` par des relevés.

## 9. Lot 4 (agent 20, 10/12/2026) : Lille, sols pavés, rues non confirmées, communes

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot4` (src, ce suivi, REPRISE-FACADES). Sources : Google Maps / Street View ouverts pour de vrai (navigateur sans fenêtre, outils zr\sv19.mjs et place2\zqh2.mjs, dates multiples), 10/12/2026 ; comparaison visuelle seulement, rien copié. Captures (non versionnées) dans F:\VICE-WORLD-tests\zr : zr20a (Lille après) / zr20av (routes=non) / zr19c-18 (avant), p20b (impasse), zr20c-3 (placette avant) / zr20j-0 (après), p20j, p20k (Henry, Château, Échevins), zr20m, p20o (Hautefeuille avant/après), p20p, p20t (Campaigno, Balance), p20c (communes). Tout se désactive par `&routes=non`.

Code :
- `hd.ts` : `dalle_sombre` (bande de la rue de Lille) recevait la lumière bleutée du ciel (seuls pave_lille et bande_brique avaient la « lumière d'ombre » neutre) et était trop sombre : ajoutée à `shade()`, dalles éclaircies (#7d7870...). Résultat : dalles gris chaud comme la photo (juin 2016 / Street View). `trottoir_brique` neutralisé à 35 % (violet à l'ombre).
- `releves-routes.ts` : nouveau champ `enrobeM` (premiers mètres d'enrobé d'un tronçon, lu par `rues.ts`), relevés 1203/89 (Campaigno), 1204/41 (Balance), 1204/42 (Château), 1204/40 (impasse de Lille, brique) ; et `ZONES_PAVES` : segments [x, z, x2, z2, rayon, trottoirs] où le SOL (texture sol4/mat4) classé « minéral indéterminé » ou parking est rendu en pavés (et trottoirs/dalles si trottoirs = 1). Lu par `main.ts` puis `graphismes.ts` (`soilDetail`, 8 segments par secteur, joints plus marqués). Les données sols4/mat4 ne sont PAS modifiées.
- `rues.ts` : relevé trottoir « paves » = matière `pave_gres` (les mêmes petits pavés que la chaussée, comme sur Street View) au lieu de `paves` (grandes dalles bleutées) ; premiers mètres d'enrobé de la rue d'Hautefeuille.

| Élément | Constat Street View | Rendu | Statut |
|---|---|---|---|
| Rue de Lille 1203/78 (dalles) | dalles gris clair + bandes de brique mauve | dalles gris chaud (plus de bleu marine) ; bandes de brique rouge un peu saturées | VÉRIFIÉ (zr20a vs sv19-r18) |
| Impasse de Lille 1204/40 (72) | trottoir en dalles rouge-brun | brique rouge-brun sur le trottoir dessiné (géométrie) ; le pied de façade reste du sol gris | DOCUMENTÉ partiel (zr20b2) |
| Placette Guyale | pavés de grès (avr. 2023) | aplat gris remplacé par des pavés (cercle 606,136 r14) | VÉRIFIÉ (zr20j-0 vs sv19-g20a) ; limite du cercle approximative |
| Rue Henry 1203/73 | pavés des deux côtés | trottoir de gauche en pavés (avant : dalles bleues) | VÉRIFIÉ (p20j) |
| Rue du Château 1204/42 | pavés, trottoir étroit ou absent | trottoirs en pavés (le bout de brique à droite n'est pas reproduit) | VÉRIFIÉ chaussée, trottoir DOCUMENTÉ |
| Parking / abords rue des Échevins | pavés | cercle (718,232 r22) rendu en pavés | VÉRIFIÉ pour la matière (p20k, zr20m) |
| Rue de Pressy | trottoir brique d'un seul côté | non modifié (le côté n'a pas pu être fixé) | DOCUMENTÉ partiel |
| Rue d'Hautefeuille 1204/76 | enrobé près de la rue Saint-Martin, puis pavés | 10 premiers mètres en enrobé (longueur estimée), le reste pavés ; la voie traverse une grande place dans le jeu, la rue étroite de la photo n'y correspond pas toujours | DOCUMENTÉ ; longueur RECONSTITUÉE |
| Rue de Campaigno 1203/89 | pavés (juin 2025, juil. 2015) | pavés, trottoirs en pavés, pas de dalles | VÉRIFIÉ (p20t) |
| Rue de la Balance 1204/41 | pavés (avr. 2023, mai 2018, août 2013) | pavés, trottoirs en pavés | VÉRIFIÉ |
| Rue de l'Oratoire 1203/103 | enrobé gris, marquages, pavés par endroits au pied des murs | enrobé (IGN) | VÉRIFIÉ pour l'enrobé (p20p) |

Communes (Street View juin 2025, deuxième rue par commune ; jeu à sec avant/après = identique car les routes de ces secteurs n'ont pas de relevé ; planche p20c, captures zr20c0 / zr20c1, photos sv19-c20*) :
| Commune | Rue | Constat | Statut |
|---|---|---|---|
| Outreau | rue Paul Bert | asphalte gris, fil d'eau jaune ; jeu : chaussée plus sombre, cour d'école pâle (la photo aérienne IGN y est blanche) | RECONSTITUÉ |
| Le Portel | rue Charles Lamarre (sans haie) | asphalte gris, ligne jaune, bordures ; jeu : chaussée brun foncé, trottoir en dalles | RECONSTITUÉ |
| Saint-Martin-Boulogne | rue du Mont Joie | chaussée étroite entre herbe et grillage, en grande partie masquée ; jeu : chaussée plus large avec flaques claires (marquages) | DOCUMENTÉ, non comparable |
| Wimereux | rue du Docteur Vautrin | asphalte gris, marquages jaunes ; jeu : asphalte brun, trottoir en dalles à droite | RECONSTITUÉ |
| Wimille | rue du Bon Secours (le centre se charge maintenant) | asphalte gris, accotement herbeux ; jeu : chaussée plus brune | RECONSTITUÉ |
Aucune correction de couleur dans les communes : l'écart (chaussée plus sombre/brune, sols pâles) vient de la lumière du jeu (soleil à 11 h contre ciel couvert) et de la photo aérienne IGN (cour d'école blanche), pas d'une matière fausse. Une seule rue par commune de plus : ne pas généraliser.

Non traité : eau rue Guyale (sol mouillé = reflet du ciel par conception, pas de correction), point sur un toit (pose d'outil), Pressy (côté de la brique), brique du pied de façade rue de Lille 72 (sol), règle `id % 3`, largeurs réelles.

Tests : tsc propre ; les 13 tools/boulogne/test*.mjs sortent avec le code 0 (voir tests20.log). Façades : facades-donnees.ts, facades-rendu.ts, batiments.ts, monuments.ts identiques octet par octet à la sauvegarde. Non testé : conduite, FPS, nuit, pluie sur les nouveaux pavés, iPad.
Lien de contrôle (ouvert pour de vrai, joueur à 3,9 m d'un bâtiment, caméra hors bâtiment, rue de Lille dalles + brique) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=722&z=69&cap=-3.997

## 10. Lot 5 (agent 21, 10/12/2026) : communes hors Haute-Ville, inventaire complet et premier échantillon de 48 rues

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot5` (src, ce suivi, REPRISE-FACADES). Sources : Google Maps / Street View ouverts pour de vrai (navigateur sans fenêtre, outil zr\sv19.mjs ; images juin 2025 sauf mention ; comparaison visuelle seulement, rien n'est copié), 10/12/2026 ; lignes OSM et routes IGN BD TOPO du jeu pour l'inventaire. Captures (non versionnées) dans F:\VICE-WORLD-tests\zr : photos sv19-ou*, sv19-lp*, sv19-sm*, sv19-wi*, sv19-wx*, sv19-bo* ; jeu avant zr21<ou|lp|sm|wi|wx|bo>-N.jpg ; jeu après zr21A<..>-N.jpg ; planches photo|jeu pa21-*.jpg et photo|avant|après t21-*.jpg ; Haute-Ville de contrôle hv21.jpg ; lien zr21lien-0.jpg. Jeu à sec (`&pluie=0`), caméra à 1,6 m, même position (position réelle du panorama) et même cap (cap du jeu = -cap compas) que la photo. `&routes=non` rend l'ancien aspect.

### Inventaire (tout est listé)
`docs/ROUTES-INVENTAIRE.md` (outil zr\inv21.mjs, gen21.mjs) liste TOUTES les rues nommées OSM des 312 secteurs hors Haute-Ville, par commune (affectation à la commune la plus proche, approximative) : Boulogne hors Haute-Ville 483, Outreau 303, Wimereux 207, Le Portel 126, Saint-Martin-Boulogne 85, Wimille 77 = 1 281 rues, avec un statut chacune. Les rues sans nom OSM ne sont pas listées. Seules 48 rues (8 par commune, espacées dans la liste triée par longueur) ont été comparées à Street View dans ce lot ; les 1 233 autres sont À RECHERCHER. AUCUNE COMMUNE N'EST TERMINÉE.

### Constats communs (les 48 comparaisons)
- Chaussée : dans les 48 rues, l'enrobé réel est gris moyen (environ 95 à 135 sur 255), jamais brun. Le jeu rendait l'asphalte des secteurs non pilotes à environ 70 sur 255 et brun (R > G > B), même au soleil : ce n'est pas la lumière (le soleil éclaircit, il ne fonce pas), c'est la matière.
- Trottoirs : l'enrobé gris est la matière réelle presque partout dans l'échantillon (trottoir pavés vu une seule fois ; trottoir rouge-brun une fois au Portel) ; le jeu posait des dalles claires, plus un trottoir « pavés » sur un tronçon sur trois (règle `id % 3`, inventée). Pavés réels vus : seulement devant l'église de Wimille.
- Pas de pavés de chaussée vus dans les 48 rues hors Haute-Ville : aucune chaussée n'est passée en pavés ; seuls des caniveaux en pavés (Outreau bd Industriel, Le Portel rue Bizet, Wimereux Lattre de Tassigny) existent, non rendus.
- Marquages non rendus : ligne jaune continue de bordure (Wimereux rues Calmette et Georges Romain, Boulogne rue Molière), ligne blanche de rive (Le Portel Gravois et rue de la Mer, Saint-Martin D341 et Pelinghen, Wimille Rupembert), bandes cyclables vertes (Le Portel). Pas ajoutés : le jeu n'a pas de relevé de marquage par rue et rien n'est tracé sans source ; consigné À CORRIGER.
- Routes rurales (Le Portel Gravois, Saint-Martin Route de Desvres, Outreau Vanheeckhoet) : le jeu trace une bande claire à la place de l'accotement herbeux ou du gravier ; cause non trouvée dans le code (texture de sol ou trottoir géométrique), consignée À CORRIGER.

### Code (lot 5, désactivable par `&routes=non`)
- `hd.ts` : asphalte multiplié par (1,85 ; 1,98 ; 2,08) après la compensation existante et neutralisation passée de 0,55 à 0,70 : mesure sur 4 rues d'Outreau (zone de chaussée au premier plan) 71/64/59 -> 106/99/90 (photos 121/121/110), sans brun. Neutralisation du `trottoir_enrobe` de 0,40 à 0,70 (gris-bleu à l'ombre). La Haute-Ville (pavés) n'est pas touchée : contrôle hv21.jpg (rue de Lille, Cloître). Les rues de la Haute-Ville en enrobé (Saint-Martin, Providence, etc.) sont éclaircies aussi (elles étaient trop sombres à l'ombre, voir lot 3).
- `rues.ts` : trottoir par défaut des secteurs hors Haute-Ville = `trottoir_enrobe` (ESTIMÉ à partir des 48 rues) au lieu des dalles claires ; la règle inventée `id % 3 === 2 -> paves` n'agit plus qu'avec `&routes=non`. Une première version excluait par erreur tous les secteurs 1203_* et 1204_* (Wimereux en fait partie) : corrigée, seuls 1203_14141 et 1204_14141 gardent le rendu de la Haute-Ville.
- `releves-routes.ts` : `Object.assign(RELEVES, { '1206_14150': { 4: { trottoir: 'paves' } } })` : Wimille, rue de Ledinghen devant l'église, trottoir en pavés de grès (côté ESTIMÉ).
- Sols des secteurs à sols4 (par exemple rue du Docteur Degand à Boulogne) : les dalles claires viennent de la texture de sol, non modifiée.

### Résultat par statut (48 rues comparées)
Vérifiée visuellement 1 (Wimille rue de Ledinghen) ; Reconstituée 31 ; Documentée 5 ; À corriger 6 (Outreau Vanheeckhoet, Le Portel Gravois, Saint-Martin Route de Desvres, Wimereux Calmette et Georges Romain, Boulogne Docteur Degand) ; Non comparable 5 (Outreau pont Rousseau, Wimille Auvringhen, rue des Carrières et cité des Cheminots, Wimereux Menandelle : feuillage ou talus masquant la chaussée dans le jeu ou sur la photo). Les marquages manquants ci-dessus s'ajoutent comme écarts ouverts sur des rues déjà Reconstituées. Détail rue par rue : ROUTES-INVENTAIRE.md.
Écart de lumière (soleil du jeu contre ciel couvert) distingué de la matière : les ombres du jeu restent plus contrastées que la photo, non corrigé (pas un défaut de route).

### Non fait (reste)
1 233 rues à comparer ; largeurs mesurables, niveaux, passages piétons réels, parkings, marquages (jaunes de bordure, rive), caniveaux en pavés, bande claire des routes rurales, trottoirs en enrobé rouge-brun (Le Portel), rues d'Outreau, du Portel et de Saint-Martin à pavés éventuels (aucune vue dans l'échantillon), Boulogne centre-ville hors Haute-Ville (trottoirs de granit ou de dalles possibles, non cherchés), port, zone industrielle.
Prochaine rue à traiter : ordre de ROUTES-INVENTAIRE.md, par commune, en prenant les rues non comparées ; commencer par les rues centrales (centre de Boulogne, Outreau bourg, Le Portel front de mer).
Lien de contrôle (ouvert pour de vrai, joueur à 6,4 m de la façade la plus proche, caméra à 6,6 m, hors bâtiment, Wimille devant l'église : trottoir pavés + enrobé gris) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=1996.7&z=-4299.9&cap=-2.985

## 11. Lot 6 (agent 22, 10/12/2026) : défauts du lot 5 corrigés, centre de Boulogne et premières artères

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot6` (src, ce suivi, inventaire, REPRISE ; copie de HEAD 924ad9e, façades copiées à l'identique). Sources : Street View ouvert pour de vrai (outils zr\sv22.mjs, sel22.mjs, vj22.mjs, vues.mjs ; position réelle du panorama, cap du jeu = -cap compas, jeu à sec `&pluie=0`), 10/12/2026. Captures (non versionnées, F:\VICE-WORLD-tests\zr) : photos sv22-b1_*.jpg et sv22-b2_*.jpg ; jeu avant zr22h-b1-N, zr22j-b2-N ; après zr22e-* (marquages), zr22g-bo-0 (Degand), zr22i-b1-* (Nationale, quai Gambetta), zr22k-b2-0 (quai de la Vierge), zr22b-lp/ou/sm (sol) ; planches p22e, p22h-1..3, p22i, p22j-1..3, p22k. Tout se désactive par `&routes=non`.

### A. Défauts « À corriger » du lot 5
1. Bande claire des routes rurales (chemin de Gravois, route de Desvres, Vanheeckhoet). Cause trouvée : ce n'est ni un trottoir géométrique (testé : aucun quad de trottoir sur ces voies, `walkWidth` = 0 hors ville) ni la bordure, ni sols4 (secteurs sans sols4 : 1198_14133, 1199_14140, 1212_14138), mais la photo aérienne IGN peinte sur le sol : terre-plein, gravier et accotement y sont gris très clair (170-200 sur 255, ~0,45 linéaire) et sortaient à 220-225 au soleil. Correction : `graphismes.ts` `ground()` plafonne la luminance des pixels peu saturés non herbeux à 0,2 (linéaire), le sable (saturé) est épargné ; Gravois : 180 -> 153 sur 255 (Street View ~140-170). Limite : sur Gravois le terre-plein central est réellement clair et rosé sur Street View (hachures), la bande y reste donc visible, plus grise ; la forme de la bande est celle de la photo aérienne, non modifiée. Effet à surveiller : béton et cours des villes un peu plus sombres aussi (voulu, Street View ~140-170).
2. Marquages : le moteur ne rendait que des tirets centraux (largeur ≥ 5,5 m), passages, lignes d'arrêt, cédez-le-passage, places relevées, bandes cyclables relevées. Ajouté, uniquement pour les rues vues sur Street View ouvert : `rive` dans `releves-routes.ts` (tronçons trouvés par zr\gen22.mjs). Ligne de rive blanche continue côté campagne (sans trottoir ; coupée à 6 m des carrefours et passages) : chemin de Gravois (oct. 2024), route de Desvres/D341 (mai 2025), chemin de Pelinghen (mai 2025), route de Rupembert (juin 2025, côté gauche ESTIMÉ). Ligne jaune continue au pied du trottoir : rue Calmette (juin 2019), rue Georges Romain (août 2017). Nouvelle matière `peinture_jaune` (hd.ts). Capture : p22e (Wimille Rupembert avant/après). NON ajoutés : rue de la Mer du Portel (la ligne vue est une ligne d'arrêt, pas une rive), rue Giraux Sannier (une seule ligne de voie, pas de rive nette), rue Molière (aucune ligne jaune sur la photo : le panorama est en fait à Saint-Martin-Boulogne), bandes cyclables vertes du Portel (rue des Peupliers : voie vue mais le côté et le tracé exacts ne sont pas fixés ; le moteur n'a que le rouge `velo_rouge`).
3. Trottoirs « dalles claires » de la rue du Docteur Degand : ce ne sont pas des dalles sols4 (la zone `trottoirs = 2` essayée n'a rien changé, retirée) mais le trottoir d'enrobé géométrique, rendu ~185 sur 255 contre ~120 sur Street View. Correction : `trottoir_enrobe` × 0,72 (hd.ts) ; capture zr22g-bo-0. Les données sols4/mat4 ne sont pas touchées.

### B. Rues comparées (20 nouvelles, 68 au total sur 1 281)
Détail et statuts dans ROUTES-INVENTAIRE.md. Corrigées dans le jeu : rue Nationale (tirets centraux retirés : stationnement des deux côtés, SV juin 2025), quai Gambetta (pavés de brique rouge en chevrons, SV août 2016 ; matière `pave_rouge`, option `sol: 'brique'` ; teinte un peu plus rose que la photo), quai de la Vierge du Portel (trottoir rouge-brun, SV avril 2023). Comparées sans correction : boulevard Daunou, avenue Charles de Gaulle (panorama rue des Moulins), boulevard de Clocheville, boulevard de la Liberté (Le Portel et Boulogne), boulevard Pasteur, rue du Mont Joie (autre point, juin 2025), rue Carnot et avenue du Maréchal Foch (Wimereux), rue de l'Aiglon. À CORRIGER (écart vu, non corrigé) : boulevard Gambetta D940 (piste en enrobé rouge-brun à gauche, côté non fixé), rue Victor Hugo de Boulogne (trottoir gauche en pavés rouges), boulevard Diderot (ligne centrale continue au lieu de tirets), boulevard Sainte-Beuve D940 (hachures rouge-brun du séparateur), stationnement en épi (Maréchal Foch, quai de la Vierge). Non comparables : rue Faidherbe, boulevard Jean Jaurès, rue Édouard Vaillant (feuillage).
Commune par commune (rues nouvellement étudiées dans ce lot, hors les 8 défauts du lot 5 repris en A) : Boulogne hors Haute-Ville 8 (Daunou, Nationale, Charles de Gaulle, Gambetta, Faidherbe, Victor Hugo, quai Gambetta, Clocheville) ; Outreau 4 (Liberté, Jean Jaurès, Diderot, Vaillant) ; Le Portel 3 (Liberté, quai de la Vierge, Pasteur) ; Saint-Martin 1 (Mont Joie) ; Wimereux 2 (Carnot, Maréchal Foch) ; Wimille 2 (Aiglon, Sainte-Beuve) ; total 20.

### Restant
1 213 rues sur 1 281 À RECHERCHER (Boulogne 467, Outreau 291, Le Portel 115, Wimereux 197, Wimille 67, Saint-Martin 76). AUCUNE COMMUNE N'EST TERMINÉE. Non fait : bourg d'Outreau (rues Carnot, Gournay, Salengro...), reste du front de mer du Portel, artères de Wimereux et Wimille au-delà de l'échantillon, port, zones industrielles, quartiers résidentiels, couleur rose de la brique du quai, épis de stationnement, ligne centrale continue, hachures.
Dernière rue traitée : boulevard Sainte-Beuve (Wimille/Boulogne, D940) ; suivante : bourg d'Outreau (rue Carnot 1199_14138), puis Wimereux rue Nationale 1210_14153, Wimille route de Souverain Moulin.
Non testé : conduite, FPS, nuit, iPad, pluie sur les nouveaux marquages. Lien de contrôle (ouvert pour de vrai, capture zr22lien-0.jpg) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=-2586.8&z=2185.8&cap=-3.857

## 12. Lot 7 (mission 23, 13/12/2026) : centre de Boulogne, Outreau, Le Portel, Mont Joie

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot7` (src, ce suivi, inventaire). Sources : Street View ouvert pour de vrai (outils zr\sel22.mjs, sv22.mjs, vj22.mjs, vues.mjs ; position réelle du panorama, cap du jeu = -cap compas, jeu à sec `&pluie=0`), 13/12/2026, images juin 2025 sauf mention (Le Portel et Outreau : avril 2023 pour trois points, juin 2019 rue du Cap). Captures (non versionnées, F:\VICE-WORLD-tests\zr) : photos sv22-c1_N.jpg, jeu avant zr23av-c1-N.jpg, après zr23ap-c1-N.jpg (3 points modifiés), planches pl-c1-*.jpg. Aucune façade ni monument touché.

### Résultat : 20 rues visées, 18 comparées
- 2 panoramas inutilisables : Outreau rue Carnot (page de cookies) et rue Roger Salengro (écran noir) : restent À RECHERCHER.
- Corrigées dans le jeu : Le Portel rue d'Outreau (trottoir rouge-brun côté gauche, vérifié en capture), boulevard du Maréchal Lyautey (trottoir rouge-brun, posé mais NON visible au point de contrôle, donc non vérifié), rue Carnot (pavés gris sombre, le jeu en rendait déjà : relevé posé pour le fixer). Un seul point par rue ayant été vu, les autres tronçons de ces trois rues sont ESTIMÉS. Code : fin de `releves-routes.ts`.
- Comparées sans correction (jeu cohérent avec la photo pour la chaussée) : boulevard du 8 Mai, rue Auguste Comte, boulevard Voltaire, boulevard Chanzy, rue de l'Hôpital, rue de la Colonne, rue Jules Ferry, rue de Marlborough, rue Saint-Michel, boulevard du Général de Gaulle, rue du Mont Joie (autre point que le lot 6).
- À corriger, non corrigées : boulevard de l'Europe (ligne de rive blanche contre bande vert pâle dans le jeu), boulevard du Bassin Napoléon (piste rouge-brun et chaussée rapiécée, grande surface claire dans le jeu), boulevard Raymond Splingard (piste cyclable rouge-brun à gauche), rue du Cap (chemin de ~3 m, le jeu trace une chaussée plus large et sombre). Cause : le relevé n'a pas d'option « piste cyclable » ni de largeur par rue.
- Écarts vus sur toutes les rues et non traités : marquages jaunes de bordure et places handicapées, passages piétons à 5 bandes (le jeu en trace 3), trottoirs en texture de sol (sols4) plus grenus que la photo, ombres plus contrastées que le ciel couvert.

### Comptes après le lot (inventaire 1 281 rues)
86 rues comparées (Vérifiée visuellement 5, Reconstituée 57, Documentée 10, À corriger 6, Non comparable 8), 1 195 À RECHERCHER. Par commune : Le Portel 18/126, Outreau 15/303, Boulogne hors Haute-Ville 24/483, Wimille 10/77, Wimereux 10/207, Saint-Martin 9/85. AUCUNE COMMUNE N'EST TERMINÉE.

### Restant et suite
Les 1 195 rues À RECHERCHER, dont Outreau (bourg : rue Carnot et Salengro à refaire avec un autre point de vue, Gournay, Danton, Cassin), le reste du front de mer du Portel (Splingard au sud, Peupliers, Tihen), le centre de Boulogne (Ambleteuse, Tour d'Odre, Wicardenne, Camp de Droite, Bomarsund, Curie) puis les quartiers résidentiels. Les « À corriger » ci-dessus supposent d'abord d'ajouter au moteur une option de piste cyclable et une largeur de chaussée par rue.
Non testé : conduite, FPS, nuit, iPad, pluie. Rien n'est poussé sur GitHub (consigne de la mission). Lien de contrôle (rue d'Outreau au Portel, trottoir rouge-brun ; vu en capture de visite libre à 1,6 m, PAS ouvert en mode jeu=1 avec avatar) : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=-1892.7&z=2085.3&cap=-4.66

## 13. Lot 8 (mission 23, 13/12/2026) : Outreau, centre de Boulogne, Le Portel (20 rues visées, 19 comparées)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot8`. Même méthode que le lot 7 (sel22, sv22, vj22, vues). Captures : photos sv22-c2_N.jpg, jeu avant zr23av-c2-N.jpg, planches pl-c2-av-*.jpg ; essai avenue Percier et Fontaine : zr23ap-c2-0.jpg, pl-c2-ap.jpg. Aucune façade ni monument touché.

### Résultat
- Rues Carnot (Le Portel, 1199_14138) et Roger Salengro (Outreau), ratées au lot 7, sont maintenant comparées. Rue René Cassin : panorama vide, reste À RECHERCHER.
- AUCUNE correction conservée dans le code ce lot. Un essai a été fait et ANNULÉ : avenue Percier et Fontaine (trottoir droit en pavés sur la photo) ; le relevé `trottoir` agit des deux côtés et posait les pavés à gauche, contre la photo. Le moteur n'a pas d'option « côté » : à ajouter avant de corriger.
- Reconstituées, jeu cohérent avec la photo pour la chaussée (13) : Salengro, Hauts Fourneaux (hachures non rendues), Alexandre Adam, Sarraz Bournet, Ambleteuse, Wicardenne, Camp de Droite, Pierre et Marie Curie, Bomarsund, François Boulanger, Massenet, Tihen, Maurice Ravel, plus Carnot du Portel et Vauxhall avec écart noté.
- À corriger, non corrigées (4) : rue Danton et rue du Petit Port (voies étroites de 3 à 3,5 m que le jeu trace sur une large surface grise, cause = photo aérienne et largeur de chaussée), rue de la Tour d'Odre (pavés du secteur pilote 1201_14142, texture sol4 : la photo montre un trottoir enrobé), avenue Percier et Fontaine.
- Écarts communs non traités : hachures centrales, passages piétons à 5 ou 7 bandes (le jeu en trace 3), chemins stabilisés beiges, marquages jaunes.

### Comptes après le lot (inventaire 1 281 rues)
105 rues comparées (Vérifiée visuellement 5, Reconstituée 72, Documentée 10, À corriger 10, Non comparable 8), 1 176 À RECHERCHER. Par commune : Le Portel 21/126, Outreau 23/303, Boulogne hors Haute-Ville 32/483, Wimille 10/77, Wimereux 10/207, Saint-Martin 9/85. AUCUNE COMMUNE N'EST TERMINÉE.

### Constat de méthode
Sur 37 rues comparées aux lots 7 et 8, 3 corrections seulement sont justifiées par la photo, et la chaussée du jeu est le plus souvent cohérente. Les écarts qui restent (largeurs, côtés, pistes, marquages, texture des sols pilotes) ne se règlent pas par un relevé rue par rue avec les options actuelles : ils demandent des fonctions moteur (option de côté, largeur de chaussée, piste cyclable, hachures). À décider avec l'utilisateur avant de continuer à pure comparaison.
Non testé : conduite, FPS, nuit, iPad, pluie. Rien n'est poussé sur GitHub.

## 14. Mission 24 (13/12/2026) : moteur routier par côté, pistes cyclables

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-moteur-routes-20261213` (src, tools). Code : `releves-routes.ts` (types et fonctions pures), `rues.ts` (`walkWidth`, `lay`), `hd.ts` et `meteo.ts` (matières). Test : `tools/boulogne/test-releves-cotes.mjs` (12e fichier de test). Outil : `tools/boulogne/sens-troncon.mjs <secteur> <index>` donne le cap du tronçon, donc ce que veulent dire « gauche » et « droite ».

### Options de relevé (par tronçon, dans RELEVES)
- `gauche` / `droite` : `{ aucun?, largeur?, materiau?, force? }`. « Droite » = à droite quand on avance dans le sens des points du tronçon. `aucun` : pas de trottoir de ce côté. `largeur` : largeur de trottoir en mètres, jamais plus que la place libre. `materiau` : `paves`, `brique`, `enrobe`, `dalles`. `force` (avec `largeur`) : pose le trottoir relevé même sans bâtiment voisin, sur la place libre (jamais dans un bâtiment ni sur une autre chaussée).
- `trottoir: 'aucun'` : rue sans trottoir des deux côtés (sauf côté explicitement relevé). `trottoir: 'paves'|'brique'|'enrobe'` (ancien relevé, deux côtés) reste valable ; `gauche`/`droite` le précisent côté par côté.
- `piste: { cote, type, largeur?, materiau?, couleur? }`. `type: 'bande'` : bande peinte sur la chaussée contre la bordure, avec filet blanc, hors carrefours et passages (largeur par défaut 1,5 m). `type: 'separee'` : surface propre au niveau du trottoir entre la bordure et le trottoir, filet de séparation, prise sur la largeur de trottoir libre (largeur par défaut 1,8 m ; rien si ce côté n'a pas de trottoir). `couleur` : `rouge`, `vert`, `bleu` (peintes) ou `naturel` avec `materiau` `enrobe` ou `beton`.
- Collisions : la hauteur de trottoir suit la largeur réellement dessinée, donc seules les rues relevées avec ces options changent de collision.
- `&rtest=[["secteur",index,{relevé}],...]` (JSON dans l'adresse) injecte un relevé pour un essai de capture sans toucher au fichier. `&routes=non` coupe tout.

### Vérification
- 7 cas de test sur les tronçons 3, 38, 49 de 1203_14144, même vue : trottoir à gauche seul, à droite seul, deux matériaux différents (brique et pavés), piste séparée rouge d'un côté, bande rouge peinte, rue sans trottoir, deux côtés plus piste verte. Captures `F:\VICE-WORLD-tests\zr\zr24-t0..t8-0.jpg`, planche `pl-t24.jpg`. Tous conformes à l'attendu (le côté « droite » du tronçon 3 est à gauche de la vue, parce que le tronçon va dans le sens opposé à la vue : sens vérifié avec l'outil).
- Compatibilité : 3 rues déjà relevées (rue d'Outreau du Portel, rue Carnot du Portel, boulevard du 8 Mai) recapturées après la modification : routes identiques, seuls les nuages diffèrent (Carnot : 0 pixel différent). Anciens relevés inchangés.
- tsc propre, 12 fichiers de test sur 12 sans échec.
- Limite : un trottoir séparé ou forcé n'apparaît que là où il reste de la place libre (≥ 0,7 m) ; un trottoir « force » n'est jamais posé dans un bâtiment.

### Premier relevé avec les nouvelles options
Avenue Percier et Fontaine (tronçons 3 et 49, SV juin 2025 au 54) : pavés gris de 1,4 m côté parking, enrobé de l'autre côté ; l'essai faux du lot 8 est remplacé. Statut passé à Vérifiée visuellement pour ces deux tronçons ; le reste de la rue n'est pas relevé. Comptes : 105 rues comparées (inchangé : l avenue était déjà comptée), dont Vérifiée visuellement 6.

### Relevés refaits avec les options par côté (mission 24)
- Boulevard Raymond Splingard (Le Portel, SV avril 2023) : bande cyclable rouge peinte à gauche, ~1,8 m estimés, tronçons 18, 12 et 9 (jusqu'à 90 m, option `jusqua`). Vérifiée visuellement (côté et couleur), petits vides aux nœuds.
- Rue Victor Hugo (Boulogne, SV juin 2025) : trottoir de gauche en dalles rouge-brun (~2,2 m estimés, tronçon 56). Vérifiée visuellement. Le boulevard Gambetta D940 reste À corriger : la piste rouge-brun est dans la zone du rond-point tracée à la main (gambetta.ts), hors du moteur de rues.
- Nouvel outil `tools/boulogne/troncons-proches.mjs <secteur|*> <x> <z> [rayon] [cap de la vue]` : liste les tronçons proches et dit si gauche/droite du relevé sont ceux de la photo ou inversés. Option de piste `jusqua` (mètres depuis le début du tronçon).
Comptes : voir ROUTES-INVENTAIRE.md (105 rues comparées, dont Vérifiée visuellement 8 ; 1 176 À RECHERCHER).

## 15. Lot 9 (mission 25, 13/12/2026) : 23 rues rurales et périphériques, trois corrections

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot9`. Méthode du lot 7 (sel22, sv22, vj22, vues), outils `troncons-proches.mjs` et `sens-troncon.mjs` pour les côtés. Captures (non versionnées, F:\VICE-WORLD-tests\zr) : photos sv22-c3_N.jpg, jeu avant zr25av-c3-N.jpg, après zr25ap-c3-*.jpg, planches pl-c3-*.jpg, pl-c3-ap.jpg, pl-c3-cal.jpg.

### Bilan du lot
- Nouvelles rues comparées : 23 (Le Portel 4, Outreau 3, Boulogne 4, Wimille 4, Wimereux 4, Saint-Martin 4). Rue René Cassin écartée (panorama vide au lot 8).
- Rues corrigées réellement : 3, avec capture avant/après conforme et du bon côté : Chemin d'Ecault du Portel (chemin d'enrobé rendu en pierraille ; le relevé `sol` l'emporte maintenant sur « route empierrée »), Route de Calais (piste cyclable séparée rouge-brun à droite, option `force` + `depuis`), rue du Chemin Vert (trottoir droit en dalles rose-brun).
- Vérifiées visuellement : 3 (ces trois rues). Reconstituées : 13 (jeu déjà cohérent, aucune correction comptée). À corriger, non corrigées : 7 (chemins de 3 m que le jeu trace trop larges : Denacre, Poterie, Léon Sergent, Cuverville, Pissevert, Cluse ; chemin de terre du Nocquet sans option « terre »). Documentées : 0. Non comparables : 0.
- Après le lot : 128 rues comparées (Vérifiée visuellement 11, Reconstituée 85, Documentée 10, À corriger 14, Non comparable 8), 1 153 À RECHERCHER. Par commune : Le Portel 25/126, Outreau 26/303, Boulogne hors Haute-Ville 36/483, Wimille 14/77, Wimereux 14/207, Saint-Martin 13/85. AUCUNE COMMUNE N'EST TERMINÉE.

### Moteur
- `sol` d'un relevé prime sur « Route empierrée » (rues.ts). Piste : options `depuis` et `jusqua` (portée en mètres) et `force` (piste séparée posée sans trottoir naturel, sur la place libre, dans sa portée). Fonction `dansPortee` dans releves-routes.ts. tsc propre, 12 tests sur 12.
- Constat : sur les rues rurales, l'écart principal est la largeur de chaussée (3 m réels contre 4 à 7 m dans le jeu) ; il n'existe pas d'option de largeur de chaussée par rue.

### Liens de contrôle (visite libre à 1,6 m, même position et cap que la photo ; PAS ouverts en mode jeu=1 avec avatar)
- Chemin d'Ecault : http://localhost:5173/boulogne.html?boulogne=1&x=-1052.4&z=4533.7&cap=-3.683
- Route de Calais : http://localhost:5173/boulogne.html?boulogne=1&x=1461.6&z=-1434.8&cap=-3.875
- Rue du Chemin Vert : http://localhost:5173/boulogne.html?boulogne=1&x=-6.4&z=-901&cap=-4.136
- Boulevard Splingard : ...&x=-1933.7&z=3638.6&cap=-0.297 ; avenue Percier et Fontaine : ...&x=465.5&z=-1549.2&cap=-1.222 ; rue Victor Hugo : ...&x=-141.1&z=35.6&cap=-5.637 (même base d'adresse).
Non testé : conduite, FPS, nuit, pluie, iPad. Rien n'est poussé sur GitHub.

### Boulevard Gambetta D940 (mission 25)
Correction d'une erreur de la section 14 : la piste rouge-brun de la D940 vue au 48 D940 n'est PAS dans la zone du rond-point tracée à la main (gambetta.ts, centre à environ x-174 z110, rayon 36 m plus l'anneau sud) : le point vu (x-220 z-8) est à ~126 m, dans le moteur de rues. Piste posée sur le tronçon 1202_14141#97 (sens opposé à la vue, donc côté droit ; piste séparée + force, de 15 à 150 m ; 2,4 m estimés), comparée avant/après : conforme. Planche `F:\VICE-WORLD-tests\zr\pl-g24f.jpg`, lien : http://localhost:5173/boulogne.html?boulogne=1&x=-220.5&z=-7.6&cap=-5.8 (visite libre, pas jeu=1). Le rond-point lui-même (gambetta.ts : ring « bande rouge sud-ouest », trottoirs de pavés rouges) n'a pas été comparé à Street View dans cette mission ; la tige « D940 » plus au sud et le côté ouest du boulevard restent à relever. Comptes : 128 rues comparées, dont Vérifiée visuellement 12, À corriger 13, 1 153 À RECHERCHER.

## 16. Bilan exact du lot 9 et lot 10 (mission 25, 13/12/2026)

### Bilan exact du lot 9 (contrôles refaits au début du lot 10)
tsc propre, 12 tests sur 12, serveur actif. Captures finales refaites depuis le code commité pour les 4 corrections (Ecault, Route de Calais, Chemin Vert, D940) : le rendu a changé aux 4 points (5 à 14 % de pixels très différents, nuages compris ; changements locaux vus en planche au moment de la pose). 23 nouvelles rues comparées : 3 vérifiées, 13 reconstituées, 7 à corriger ; plus la D940, déjà comptée au lot 6, relevée. Corrections réellement visibles : 4. Anomalies : la section 14 plaçait à tort la piste de la D940 dans gambetta.ts (corrigé section 15) ; certains statuts « Vérifiée visuellement » portaient sur un seul tronçon : ils sont renommés « Vérifiée en partie » (7 lignes) ; un seul « Vérifiée visuellement » ne s'applique désormais qu'aux rues relevées sur plusieurs points.

### Lot 10 : 26 rues urbaines et périphériques
Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot10`. Méthode des lots précédents. Captures : photos sv22-c4_N.jpg, jeu avant zr26av-c4-N.jpg, planches pl-c4-*.jpg ; après zr26ap-c4-0.jpg, pl-c4-pil.jpg. Rue René Cassin d'Outreau (panorama vide) et « Bois du Mont Lambert » (pas une rue) écartées.
- Nouvelles rues comparées : 26 (Le Portel 5, Outreau 4, Boulogne 5, Wimille 3, Wimereux 5, Saint-Martin 4).
- Rues corrigées réellement : 1 (rue Jean-François Pilâtre de Rozier, Wimille : trottoir gauche en pavés autobloquants, tronçons 62 et 13, changement visible à gauche dans l'avant/après). Les 25 autres : 17 reconstituées (jeu cohérent pour la chaussée, aucune correction comptée), 8 à corriger non corrigées (chemins ou rues de 3 m que le jeu trace trop larges : Cluse, Bon Secours, Houlouve, Nationale de Wacquinghen, Capelle ; chemin de terre rue de la Chapelle ; texture pavée du trottoir de la rue du Vieil Atre dont la cause n'est pas trouvée).
- Statuts : Vérifiée en partie 1, Reconstituée 17 (dont aucune vérifiée), À corriger 8 ; documentées et non comparables 0.
- Après le lot : 154 rues comparées sur 1 281 (Vérifiée visuellement 5, Vérifiée en partie 8, Reconstituée 103, Documentée 10, À corriger 20, Non comparable 8), 1 127 À RECHERCHER. Par commune : Le Portel 30/126, Outreau 30/303, Boulogne hors Haute-Ville 41/483, Wimille 17/77, Wimereux 19/207, Saint-Martin 17/85. AUCUNE COMMUNE N'EST TERMINÉE.
- Constat : sur ces rues urbaines résidentielles le jeu est le plus souvent cohérent avec Street View pour la chaussée et le trottoir ; les écarts restants sont la largeur de chaussée, les marquages de passage piéton (5 à 7 bandes réelles contre 3 dans le jeu) et les chemins de terre. Une option de largeur de chaussée par rue n'a pas été ajoutée : elle toucherait aux collisions (Road.w) et donc au gameplay, interdit par la mission.
- Lien de contrôle (visite libre à 1,6 m, pas jeu=1) : rue Pilâtre de Rozier http://localhost:5173/boulogne.html?boulogne=1&x=1411.8&z=-4085.7&cap=-2.391
Non testé : conduite, FPS, nuit, pluie, iPad. Rien n'est poussé sur GitHub.

## 17. Mission 26 : largeur visuelle de chaussée (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-largeur-visuelle-20261213`.

### Nouvelle option du moteur (releves-routes.ts, rues.ts)
`chaussee: { largeur, matiere: 'terre'|'gravier'|'enrobe'|'paves', bord, raccord, bandes }` par tronçon. Seule la PEINTURE change : l'enrobé, les lignes de rive, l'axe, les passages piétons. `Road.w`, les obstacles, les trottoirs et le réseau (collisions, conduite) ne sont jamais modifiés ; la largeur visuelle ne dépasse jamais la largeur physique.
- Un côté qui porte un trottoir ou une bande cyclable garde sa limite physique (la bordure est à la limite physique).
- Raccord : sur 6 m (réglable) à chaque bout, la largeur rejoint la moyenne avec le tronçon voisin relevé, ou la largeur physique à un carrefour non relevé.
- `matiere: 'terre'` : nouvelle matière « terre_battue » (chemins de terre). `bandes` : nombre réel de bandes d'un passage piéton (bandes plus fines si la chaussée est étroite).
- Test : `tools/boulogne/test-largeur-visuelle.mjs` (13e test) : rue étroite, grand axe, deux tronçons voisins, carrefour, piste cyclable sur chaussée étroite, passage de 5/6/7 bandes, terre, et collisions identiques (obstacles, Road.w, tracé). 13 tests sur 13, tsc propre.
- Limite : une chaussée visuelle ne peut pas être plus large que la route physique du jeu (la route de 4 m ne devient pas 6 m).

### Reprise des rues « À corriger » (captures avant/après aux mêmes points)
Corrigées avec changement visible (passées en « Vérifiée en partie ») : Chemin du Nocquet (terre, tronçons 2 et 3), rue de la Chapelle (terre, tronçon 3), avenue J.-B. Gournay (passage de 6 bandes, tronçon 10), rue du Denacre (3 m, tronçon 3), route de Pissevert (3 m, tronçon 3), rue d'Houlouve (3 m, tronçon 4), rue du Bon Secours (3,2 m, tronçon 34). Les 4 derniers rétrécissent de 4 m à 3 m seulement : changement réel mais discret (4 à 5 % de pixels).
Relevés posés mais changement NON visible, donc rues non comptées comme corrigées : Danton, rue de la Cluse (tronçon 23), rue de la Capelle. Vieil Atre : la cause est trouvée (texture à gros grain de « trottoir_enrobe », pas un pavé) ; non corrigée car la changer toucherait tous les trottoirs en enrobé. Chemin de Cuverville : aucun tronçon trouvé au point de la photo, non relevé. Rue du Cap, Poterie, Léon Sergent, Chemin de la Cluse : les tronçons font déjà 3 m, rien à rétrécir ; leur écart vient du sol et de la couleur, pas de la largeur. Boulevard de l'Europe, Petit Port, Tour d'Odre, bassin Napoléon, rue Nationale : non traitées.
Aucun relevé ne s'étend au-delà du tronçon vu ; les autres tronçons de ces rues restent estimés.

### Bilan
Rues « À corriger » : 20 avant, 14 après (7 corrigées, passées en « Vérifiée en partie », dont 3 changements nets). Totaux : 154 rues comparées sur 1 281 : Vérifiée visuellement 5, Vérifiée en partie 15, Reconstituée 102, Documentée 10, À corriger 14, Non comparable 8 ; 1 127 À RECHERCHER. Aucune commune terminée. La reprise des 1 127 rues restantes n'a PAS été commencée dans cette mission.
Liens de contrôle (visite libre, pas `jeu=1`) : rue de la Chapelle http://localhost:5173/boulogne.html?boulogne=1&x=5835.7&z=-477.7&cap=-3.246 ; avenue Gournay http://localhost:5173/boulogne.html?boulogne=1&x=-1856.4&z=1482.3&cap=-4.014 ; rue du Denacre : coordonnées dans zr/vj-c3.json (non reprises ici).
Non testé : conduite, FPS, nuit, pluie, iPad, mode `jeu=1`, collisions en jeu (seulement par test du code).

## 18. Mission 27, lot 11 (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot11`. Rues choisies : les mieux classées (primaires, secondaires, tertiaires, locales) parmi les « à rechercher » ; places, ponts, ronds-points et bois écartés. Photos sv22-c5_N.jpg, jeu avant zr27av-c5-N.jpg, planches pl-c5-*.jpg, avant/après Honvault pl-c5-hon.jpg.
- Rues étudiées : 19 (Le Portel 2, Outreau 3, Boulogne 6, Wimille 1, Wimereux 4, Saint-Martin 3). 18 comparées ; chemin rural de la Warenne reste « à rechercher » (le panorama obtenu était un autre chemin, Équihen).
- Corrigée réellement : 1 (chemin d'Honvault, 3 m sur le tronçon 5, rétrécissement visible, « vérifiée en partie »).
- Reconstituées sans correction : 11. À corriger non corrigées : 5 (Montesquieu : chemin rose-brun à droite ; boulevard de l'Europe : bande rouge-brun ; Grisendal : écart de sol ; Bon Air ; Route Nationale de La Capelle : chaussée du jeu plus étroite que la réalité, pas d'option d'élargissement). Documentée : 1 (boulevard de la Liane, traversée cyclable rouge non reproduite).
- Après le lot : 172 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 16, reconstituée 113, documentée 11, à corriger 19, non comparable 8 ; 1 109 À RECHERCHER. Par commune : Le Portel 31/126, Outreau 34/303, Boulogne hors Haute-Ville 45/483, Wimille 19/77, Wimereux 23/207, Saint-Martin 20/85. Aucune commune terminée.
- Lien de contrôle (visite libre, pas jeu=1) : chemin d'Honvault http://localhost:5173/boulogne.html?boulogne=1&x=309&z=-2510.5&cap=-0.14
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 19. Mission 28 : options manquantes et corrections du lot 11 (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-mission28`.

### Causes étudiées dans le moteur
- Chaussées trop étroites : la largeur visuelle était plafonnée à Road.w (physique) ; le jeu trace 4 m là où la réalité en a 6.
- Chaussée noyée dans le sol : le sol clair du secteur est dessiné au même niveau que l'enrobé, sans surélévation possible.
- Rouge-brun et chemins cyclables : la matière « velo_rouge » et les pistes séparées/peintes existaient ; il manquait un revêtement de chaussée rouge-brun et l'usage de la piste sur un tronçon sans trottoir.
- Sol gris de Grisendal : grande étendue de terrain au même niveau ; une surélévation de la chaussée de 4 cm n'a rien changé de visible, cause non résolue.

### Options ajoutées (releves-routes.ts, rues.ts), toutes purement visuelles
`chaussee.largeur` peut dépasser Road.w (jusqu'à +6 m), un côté avec trottoir ou bande garde sa limite physique, raccord vers la largeur physique aux extrémités et carrefours non relevés ; `chaussee.matiere: 'rouge'` ; `chaussee.sureleve` (0 à 6 cm). Test étendu (`test-largeur-visuelle.mjs`) : élargissement, raccord, rouge-brun, surélévation et plafond, obstacles/Road.w/tracé identiques. 13 tests sur 13, tsc propre.

### Corrections du lot 11 (captures avant/après aux mêmes points, planche pl-m28.jpg)
- Route Nationale de La Capelle : chaussée élargie à 6 m, axe ajouté, tronçon 4. Visible.
- Rue du Bon Air : chaussée de 6,5 m relevée de 3 cm, tronçon 37, lisible au-dessus du sol clair. Visible.
- Boulevard Montesquieu : piste séparée rouge de 1,8 m à droite, tronçon 35. Visible ; couleur plus saturée que le rose-gris réel, stationnement générique du jeu posé dessus.
- Chemin de Grisendal : non corrigé (surélévation sans effet, relevé retiré).
- Boulevard de l'Europe : rien posé (plusieurs chaussées séparées, tracé non confirmable).
- Boulevard de la Liane : rien posé (le panorama ne porte pas le nom de la rue).
- Après : 172 rues comparées : vérifiée visuellement 5, vérifiée en partie 19, reconstituée 113, documentée 11, à corriger 16, non comparable 8 ; 1 109 À RECHERCHER.
Liens (visite libre, pas jeu=1) : Route Nationale http://localhost:5173/boulogne.html?boulogne=1&x=6098&z=-813.5&cap=-1.78 ; Bon Air http://localhost:5173/boulogne.html?boulogne=1&x=1015.3&z=-5792&cap=-1.501 ; Montesquieu http://localhost:5173/boulogne.html?boulogne=1&x=-361&z=1122.9&cap=-2.164
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 20. Mission 29, lot 12 (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot12`. 28 rues résidentielles, locales et rurales les plus longues parmi les « à rechercher » (Le Portel 4, Outreau 5, Boulogne 6, Wimille 4, Wimereux 5, Saint-Martin 4). Photos sv22-c6_N.jpg, jeu avant zr29av-c6-N.jpg, planches pl-c6-*.jpg, avant/après pl-m29.jpg.
- Corrigées réellement : 2, toutes deux en terre battue sur le tronçon vu : chemin des Oies (Wimereux, tronçon 1) et route de Peulinghen (Saint-Martin, tronçon 1). Passées en « vérifiée en partie ».
- Reconstituées sans correction : 21 (comparaison visuelle d'un seul point par rue ; les marquages jaunes de bordure, zigzags et passages obliques ne sont pas reproduits). Documentée : 1 (rue de Brequerecque, îlot rouge peint). À corriger : 2 (route d'Olincthun : sol large ; route du Chemin Vert de Wimille : relevé 3,3 m essayé sans changement visible, retiré). Autres : 2 « Vérifiée en partie » comptées ci-dessus.
- Après le lot : 200 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 21, reconstituée 136, documentée 12, à corriger 18, non comparable 8 ; 1 081 À RECHERCHER. Par commune : Le Portel 35/126, Outreau 39/303, Boulogne hors Haute-Ville 51/483, Wimille 23/77, Wimereux 28/207, Saint-Martin 24/85. Aucune commune terminée.
- Anomalie conservée : Chemin de Grisendal (sol gris, voir section 19), non traité.
Liens (visite libre, pas jeu=1) : chemin des Oies http://localhost:5173/boulogne.html?boulogne=1&x=1387.4&z=-6861.7&cap=-5.027 ; route de Peulinghen http://localhost:5173/boulogne.html?boulogne=1&x=4018.3&z=163.4&cap=-0.628
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 21. Mission 30, lot 13 : centres, places, fronts de mer (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot13`. 31 rues et places centrales ou commerçantes (Le Portel 6, Outreau 5, Boulogne 10, Wimereux 6, Wimille 2, Saint-Martin 2) + le boulevard Alfred Thiriez (panorama obtenu à la place de la digue). Photos sv22-c7_N.jpg, jeu avant zr30av-c7-N.jpg, planches pl-c7-*.jpg, avant/après pl-m30.jpg et pl-m30b.jpg.
- Rues comparées : 32 lignes mises à jour ; 5 « non comparable » car le panorama obtenu portait une autre rue (place de la République du Portel, place Rouget de Lisle, rue de la République de Boulogne, digue promenade, quai Alfred Giard).
- Corrigées réellement (« vérifiée en partie », un seul tronçon relevé) : 4 : quai Duguay-Trouin (chaussée en pavés), avenue John Kennedy (bande rouge à gauche), avenue de la Mer de Wimereux (trottoirs de brique rouge des deux côtés), boulevard Alfred Thiriez (trottoir droit en brique rouge), chacune confirmée par un avant/après. Essayées sans changement visible et retirées : boulevard du Prince Albert (bande rouge-brun).
- Reconstituées : 20 (jeu cohérent pour la chaussée ; les pavés de trottoir, hachures et îlots centraux ne sont pas reproduits). Documentée : 1 (terrasse rouge-brun du front de mer du Portel). À corriger : 2 (place Dalton à Boulogne, pavés non reproduits sur une place hors tronçon routier ; boulevard du Prince Albert).
- Après le lot : 232 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 25, reconstituée 156, documentée 13, à corriger 20, non comparable 13 ; 1 049 À RECHERCHER. Par commune : Le Portel 41/126, Outreau 44/303, Boulogne hors Haute-Ville 61/483, Wimille 25/77, Wimereux 35/207, Saint-Martin 26/85. Aucune commune terminée.
- Anomalies à traiter : chemin de Grisendal (sol gris), place Dalton, traversées cyclables rouges à confirmer (boulevard de la Liane), bandes cyclables rouges larges de l'avenue Kennedy.
Liens (visite libre, pas jeu=1) : quai Duguay-Trouin http://localhost:5173/boulogne.html?boulogne=1&x=-2437.9&z=1961.2&cap=-6.266 ; avenue Kennedy http://localhost:5173/boulogne.html?boulogne=1&x=692.9&z=1385.6&cap=-0.07 ; boulevard Thiriez http://localhost:5173/boulogne.html?boulogne=1&x=235.4&z=-4369.4&cap=-0.192 ; avenue de la Mer http://localhost:5173/boulogne.html?boulogne=1&x=410.3&z=-4415.8&cap=-1.676
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 22. Mission 14, lot 14 : rues commerçantes restantes (13/12/2026)

Serveur relancé avant le lot (mémoire libre 15 Go sur 32 Go, port 5173 libre, page boulogne.html servie, captures fonctionnelles). Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot14`. Rue d'Outreau du Portel (vérifiée visuellement au lot 7) et rue Carnot de Wimereux (documentée sur une image de 2008, seule référence) n'ont pas été refaites.
- 24 rues étudiées (Boulogne 14, Outreau/Le Portel/Wimereux/Saint-Martin pour le reste) ; 4 « non comparables » car le panorama portait une autre rue (rue Pasteur et rue Saint-Louis de Wimereux, avenue de Lattre de Tassigny, boulevard Chanzy).
- Corrigées réellement (« vérifiée en partie ») : 3 : rue d'Outreau de Boulogne (enrobé rouge-brun délavé, tronçons 4 et 18, matière « enrobe_rouge » ajoutée car la teinte vive de la piste était trop forte), rue Notre-Dame de Wimereux (trottoir de brique rose), route de Desvres (trottoir rouge-brun). Chacune confirmée par un avant/après (pl-m31.jpg, pl-m31b.jpg). Soit 3 rues corrigées (4 tronçons).
- Reconstituées : 17 (marquages jaunes de bordure, pavés rose d'un rond-point et d'un trottoir du boulevard Eurvin non reproduits).
- Après le lot : 256 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 28, reconstituée 173, documentée 13, à corriger 20, non comparable 17 ; 1 025 À RECHERCHER. Par commune : Le Portel 42/126, Outreau 50/303, Boulogne hors Haute-Ville 75/483, Wimille 25/77, Wimereux 38/207, Saint-Martin 26/85. Aucune commune terminée.
Liens (visite libre, pas jeu=1) : rue d'Outreau http://localhost:5173/boulogne.html?boulogne=1&x=-432.6&z=1440&cap=-4.049 ; rue Notre-Dame http://localhost:5173/boulogne.html?boulogne=1&x=298.1&z=-4656.2&cap=-3.264 ; route de Desvres http://localhost:5173/boulogne.html?boulogne=1&x=2059.1&z=74.9&cap=-2.81
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 23. Mission 31, lot 15 : quartiers résidentiels denses (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot15`. 32 rues : 16 de la liste Boulogne (9 longues, 4 de longueur moyenne, 3 courtes), 16 de la liste Outreau (même répartition) ; le rattachement de commune suit l'inventaire (certaines rues listées à Boulogne sont dans Wimille ou Saint-Martin, certaines d'Outreau au Portel ou à Saint-Martin). Photos sv22-c9_N.jpg, jeu avant zr32av-c9-N.jpg, planches pl-c9-*.jpg, avant/après pl-m32.jpg. Une seule prise de vue par rue : les chaussées, trottoirs et marquages de chaque rue n'ont été comparés qu'à ce point, pas sur toute la longueur.
- Boulogne (section de l'inventaire) : 16 comparées ; 1 corrigée (rue Félix Adam, chaussée en pavés, tronçon 126) ; 14 reconstituées ; 1 non comparable (rue de Sandettie : panorama de l'allée Kodiak).
- Outreau (section de l'inventaire) : 16 comparées ; 1 corrigée (rue Hippolyte Adam, chaussée rouge-brun et trottoirs de pavés, tronçon 39) ; 13 reconstituées ; 1 documentée (rue Apolline : traversée surélevée rouge non reproduite) ; 1 non comparable (rue Pierre Closterman : panorama d'une autre rue).
- Après le lot : 288 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 30, reconstituée 200, documentée 14, à corriger 20, non comparable 19 ; 993 À RECHERCHER. Boulogne hors Haute-Ville 91/483 (392 restantes), Outreau 66/303 (237 restantes), Le Portel 42/126, Wimille 25/77, Wimereux 38/207, Saint-Martin 26/85. Aucune commune terminée ; aucune rue n'est vérifiée en entier au-delà des 5 déjà comptées.
Liens (visite libre, pas jeu=1) : rue Félix Adam http://localhost:5173/boulogne.html?boulogne=1&x=165.5&z=153.2&cap=-0.942 ; rue Hippolyte Adam http://localhost:5173/boulogne.html?boulogne=1&x=-923.4&z=1407.5&cap=-5.812
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 24. Mission 32, lot 16 : Le Portel, Wimereux, Wimille, Saint-Martin (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot16`. 32 rues, 8 par commune de la liste (4 longues, 2 moyennes, 2 courtes) ; le décompte suit la section de l'inventaire. Une seule prise de vue par rue. Planches pl-c10-*.jpg (local).
- Résultat : 0 correction. Aucun relevé ajouté. J'ai essayé une chaussée de 3 m sur le chemin de Terlincthun, la route du Petit Rupembert et le chemin de l'Espagnerie (tronçons 1204_14146#6, 1209_14145#4, 1206_14145#1) : ils étaient déjà à 3 m, le rendu n'a pas changé (pl-m33.jpg), donc rien n'est compté.
- Le Portel : 8 comparées, 7 reconstituées, 1 non comparable (rue Battez, panorama de la rue Carnot). Wimereux : 8 comparées, 4 reconstituées, 2 documentées (avenue Léo Lagrange, rue de la Grangette), 2 non comparables (route de Calais, square Jacques Brel). Wimille : 8 comparées, 6 reconstituées, 2 documentées (route de Grisendal, route du Petit Rupembert). Saint-Martin : 8 comparées, 7 reconstituées, 1 non comparable (chemin de Villebois : image noire).
- Total général : 320 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 30, reconstituée 224, documentée 18, à corriger 20, non comparable 23 ; 961 à rechercher. Par commune : Le Portel 50/126, Outreau 66/303, Boulogne 91/483, Wimille 33/77, Wimereux 46/207, Saint-Martin 34/85. Aucune rue vérifiée en entier en plus des 5.
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 25. Mission 33 : les 20 rues « à corriger » reprises (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-mission33`. Nouveaux panoramas des 20 rues (planches pl-c11-*.jpg, local). Résultat : 0 correction, 20 anomalies gardées. Essais sans changement visible, donc non posés : trottoir en enrobé (rue de la Tour d'Odre), piste rouge (boulevard du Bassin Napoléon), chaussée claire (chemin de Cuverville). Piste rouge-brun du boulevard Prince Albert : le trait apparaît du côté des maisons et non du côté du parc, géométrie non fiable, retiré. Pour les chemins ruraux, l'écart vient du sol large autour, que le relevé ne commande pas. Aucun code modifié.

## 26. Lot 17 : six communes (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-routes-lot17`. 32 rues (Boulogne 7, Outreau 7, Le Portel 6, Wimereux 6, Wimille 3, Saint-Martin 3 d'après la liste de départ ; le décompte ci-dessous suit les sections de l'inventaire). Une seule prise de vue par rue, planches pl-c12-*.jpg (local). Résultat : 0 correction, aucun relevé ajouté, aucun code modifié.
- Par commune (inventaire) : Le Portel 6 comparées (5 reconstituées, 1 non comparable) ; Outreau 7 (7 reconstituées) ; Boulogne 7 (5 reconstituées, 2 documentées) ; Wimille 3 (1 reconstituée, 1 documentée, 1 non comparable) ; Wimereux 6 (4 reconstituées, 2 documentées) ; Saint-Martin 3 (2 reconstituées, 1 non comparable).
- Total général : 352 rues comparées sur 1 281 : vérifiée visuellement 5, vérifiée en partie 30, reconstituée 248, documentée 23, à corriger 20, non comparable 26 ; 929 à rechercher. Par commune : Le Portel 56/126, Outreau 73/303, Boulogne 98/483, Wimille 36/77, Wimereux 52/207, Saint-Martin 37/85. Aucune commune terminée.
Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 27. Mission 34 : cause trouvée des routes rurales « aplat bleu-noir » (13/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-mission34`. Cause : le détail d'un secteur (routes texturées, relevés) ne se construisait que si la caméra était à moins de 170 m (qualité moyenne) du RECTANGLE du secteur. Une route qui déborde dans le secteur voisin (chemin de Cuverville : 330 m hors de son secteur) restait donc en aplat bleu-noir, sans texture, et ignorait tous les relevés : mes essais « sans changement visible » sur ces chemins étaient faussés par ce défaut, pas par le relevé. Correctif dans `src/boulogne/main.ts` (stream) : le détail se construit et se garde aussi quand la caméra est près d'une route du secteur. Avant/après en qualité moyenne : pl-m48.jpg, zr34av / zr47 ; le défaut disparaît aussi sur plusieurs chemins (Grisendal, Chemin Vert, Rue Nationale, Chemin de la Cluse, Poterie, Léon Sergent, Olincthun, Capelle : 2 à 16 % de pixels changés).
- Corrigée : chemin de Cuverville (aplat bleu-noir devenu enrobé texturé, puis chaussée claire « gravier » : « vérifiée en partie »).
- Place Dalton : essai de pavés par zone sans effet : ce secteur (1202_14140) utilise la photo aérienne comme sol, pas la carte de matériaux ; non corrigée, essai retiré.
- À refaire : les relevés « sans changement visible » des chemins ruraux (Grisendal, Danton, Cluse, Capelle, Chemin Vert, etc.) sont à retester avec le correctif ; les 19 autres anomalies restent notées « à corriger ».
Non testé : conduite, FPS (la boucle supplémentaire parcourt les routes des secteurs chargés à chaque image, non mesurée), nuit, pluie, iPad, jeu=1.

## 28. Mission 34 (suite) : accotements d'herbe sur les routes de campagne (13/12/2026)

Preuve : sur 7 routes de campagne (Street View 2019 à 2025), le bas-côté est de l'herbe, alors que le jeu rendait un aplat gris (sol aérien). Ajout de `bord: 'herbe'` dans `Chaussee` : accotement d'herbe de 1,8 m de chaque côté (jamais côté trottoir ou bande cyclable), matière « herbe » déjà existante ; seule la peinture change, ni `Road.w`, ni collisions. Posé sur un tronçon par rue : route de la Poterie, route du Chemin Vert, route d'Olincthun, rue Nationale (Wacquinghen), rue du Cap, rue du Petit Port, chemin de la Cluse : « vérifiée en partie » (avant/après pl-m49.jpg, pl-m50.jpg). Essayé sans changement visible, non posé : rue Danton, rue de la Capelle, chemin de Grisendal.
- Après : 8 anomalies corrigées avec Cuverville (section 27) ; 12 « à corriger » restantes. Totaux : vérifiée en partie 38, à corriger 12, le reste inchangé (352 comparées).
Limites : l'herbe s'arrête net à la limite du tronçon relevé ; teinte d'herbe un peu plus vive et plus uniforme que la photo. Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1 ; pas de test automatique pour `bord: 'herbe'`.

## 29. Mission 35 : continuité des accotements en herbe

- Avant : l'herbe (`bord: 'herbe'`) n'existait que sur 8 tronçons isolés, donc coupée net d'un tronçon à l'autre.
- Contrôle : 37 panoramas Street View comparés aux captures du jeu (2 lots de relevé : 18 puis 19 points, mêmes positions avant/après).
- Posé sur 24 tronçons voisins où les photos montrent un accotement enherbé : Poterie (2), Chemin Vert (3), Rue du Cap (2), Petit Port (6), Cluse (4), Cuverville (6), Olincthun (0).
- Laissés sans herbe, faute de preuve : tronçons à mur de pierre ou haies denses (Poterie sud, Olincthun, Cuverville 1211_14148#1), urbains ou industriels (Rue du Cap bâtie, Petit Port 1198_14139#0).
- Moteur : l'herbe est sautée d'un côté si un point de sa bande (0,3 ; 1,0 ; 1,8 m) tombe dans l'emprise d'un bâtiment. Jamais d'herbe côté trottoir ou piste.
- Test automatique ajouté (`test-largeur-visuelle.mjs`, cas 13) : pas d'herbe sans relevé, herbe à 1,8 m de la chaussée, asphalte inchangé, aucune herbe sur un tronçon à trottoirs des deux côtés.
- Limites : la teinte de l'herbe reste un peu plus vive que la photo ; l'herbe s'arrête net aux extrémités de la chaîne posée ; l'option est symétrique (les deux côtés), même quand une photo montre une haie d'un côté. Non testé : conduite, FPS (y compris le coût de la distance caméra→routes à chaque image), nuit, pluie, iPad, jeu=1.

## 30. Lot 18 : 20 axes importants encore à rechercher (5 communes)

- Méthode : 20 panoramas Street View comparés aux captures du jeu (planches pl-c18-0 à pl-c18-4).
- Corrigées avec changement visible (avant/après ab18.jpg) : Route de la Vallée (tronçon 1206_14144#0, herbe des deux côtés) et Rue du Denacre (1207_14144#6, chemin étroit entre herbes) : « vérifiée en partie ».
- Comparées sans correction nécessaire (rendu proche) : 12 rues « reconstituées ».
- À corriger (écart constaté, pas encore corrigé) : Route de Calais (bande gravillonnée), Chemin Vert de Saint-Martin (sol bleu-noir ; herbe essayée sans changement visible, retirée), Boulevard d'Arras et Boulevard Raymond Splingard (piste rouge absente ; tronçon exact à confirmer), Rue des Dunes (asphalte sombre en photo, gris clair en jeu).
- Non comparable : Rue des Aciéries (le panorama tombe sur la rue du Petit Port).
- Totaux : 372 rues comparées sur 1 281 ; 17 « à corriger » ; 909 à rechercher.
- Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 31. Lot 19 : 20 rues (axes et grandes résidentielles, 5 communes)

- Méthode : 20 panoramas comparés aux captures du jeu (planches pl-c19-0 à pl-c19-4).
- Aucune correction visible dans ce lot : 13 rues « reconstituées » (rendu proche), 5 « non comparables » (panorama sur une autre rue ou absent : Ferme du Lucquet, Allée des Étoiles, Place de Capécure, Place Poincaré, Grimpette), 2 « à corriger » (Chemin de la Watine et Rue de Patin : chemin étroit enherbé en photo, grande surface grise en jeu).
- Essayé puis retiré, sans changement visible (ab19.jpg) : herbe de bord sur 1211_14143#5 et 1205_14137#1. Cause probable : le gris vient de l'orthophoto autour de la route, pas de la chaussée ; à traiter par une autre piste (sol du secteur).
- À noter : piste cyclable rouge vue rue d'Alsace (près de la Place de Capécure) et au Boulevard Splingard, absente en jeu ; tronçons exacts à confirmer.
- Totaux : 392 rues comparées sur 1 281 ; 19 « à corriger » ; 889 à rechercher.
- Non testé : conduite, FPS, nuit, pluie, iPad, jeu=1.

## 32. Mission 37 : correction des défauts visibles connus (14/12/2026)

Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-mission37` (src, tools, docs). Départ : 392 rues comparées, 19 « à corriger », 889 à rechercher. Aucune nouvelle rue comparée ; aucun lot 20 commencé. Street View ouvert dans un navigateur sans fenêtre (outil `sv37.mjs`, copie de `sv22.mjs` qui refuse aussi les cookies en anglais). Captures non versionnées dans `F:\VICE-WORLD-tests\zr` (m37*.jpg) ; planche avant / après / Street View : `docs/mission37-avant-apres.jpg`. Pour chaque rue : tronçon et côté contrôlés avec `troncons-proches.mjs` (sens du tronçon), même point et même cap avant et après.

Corrigées avec changement visible (6 sur 7) :
- Boulevard d'Arras (D236, 1199_14138) : ce que le lot 18 appelait « piste rouge » est en réalité un trottoir surélevé en dalles rouge-brun (~2 m estimés). Posé sur le tronçon 10, côté « droite » (sens inverse de la vue). Le trottoir de la chaussée de droite n'est vu que de loin : non posé. Le vrai défaut (« piste ») n'existait pas ; la photo prouve un trottoir.
- Boulevard Raymond Splingard (D119, Outreau, 1200_14136) : la piste rouge est le tronçon 72, voie de 3 m parallèle à la chaussée, côté gauche de la vue ; elle était rendue en enrobé gris. Revêtement rouge posé (`chaussee.matiere: 'rouge'`), confirmé par une vue arrière (cap 73°) sur ~70 m. Autre portion du boulevard déjà relevée en mission 24 (secteur 1198_14134).
- Rue des Dunes (1199_14140) : cause = photo aérienne éclairée par le soleil du jeu (gris clair uniforme), pas la chaussée. Nouveau mécanisme `ASSOMBRIR_SOL` (releves-routes.ts) appliqué dans `orthoImage` (main.ts) : les pixels gris peu saturés d'un disque (70 m, facteur 0,6, bord adouci) sont assombris. Aucun autre secteur touché.
- Route de Calais (D233E3, 1207_14150) : nouvelle option `bord: 'gravillon'` (un côté `bordCote`, `bordLargeur` 3 m par défaut, portée `bordJusqua`), matière `gravillon` ajoutée (hd.ts), test automatique (cas 14 de `test-largeur-visuelle.mjs`). Posée sur le tronçon 7 seulement (double chaussée : sens inverse de la vue, donc côté « gauche »). Première tentative sur le mauvais tronçon (11, côté opposé) abandonnée après capture. Limite : le tas de la photo peut être temporaire (travaux) ; la suite de la route (tronçon 29) n'a pas pu être contrôlée à l'écran (la caméra sort de la route dans le jeu), donc non relevée.
- Chemin Vert (Saint-Léonard, 1205_14136) : cause du bleu-noir trouvée : la végétation à l'ombre de la photo aérienne (pixels très sombres), pas le détail de secteur ni l'herbe de bord. Mode 1 de `ASSOMBRIR_SOL` : pixels sombres rendus en herbe verte dans un disque de 45 m. Talus verts comme sur la photo ; l'eau stagnante de la photo n'est pas reproduite.
- Chemin de la Watine (1211_14143) : même cause et même mode (disque de 40 m) : le sol gris devient vert. Les haies et l'étroitesse du chemin ne sont pas reproduites ; image Street View de 2013.

Non corrigée : Rue de Patin (1205_14137) : retouche verte essayée, aucun changement visible (le sol y était déjà vert) ; la différence réelle (mur de haie vert en boîtes, chemin étroit) demande un autre travail. Reste « à corriger ».

Code : `releves-routes.ts` (relevés, `ASSOMBRIR_SOL`, options de `Chaussee`), `rues.ts` (accotement de gravillons), `hd.ts` (matière), `main.ts` (retouche de la photo aérienne). tsc propre, 13 fichiers de test sur 13.
Totaux après la mission : 392 rues comparées sur 1 281 ; 13 « à corriger » (19 − 6) ; 889 à rechercher ; « vérifiée en partie » 46 (40 + 6). Chaque rue corrigée l'est sur la portion documentée seulement, jamais sur toute sa longueur.
Non testé : conduite, FPS (la retouche de la photo aérienne parcourt les pixels des disques au chargement de 3 secteurs : coût non mesuré), nuit, pluie, iPad, jeu=1, autres secteurs.
