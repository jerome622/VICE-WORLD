# Boulogne-sur-Mer Extended : étude et prototype (06/12/2026)

## 1. Périmètre
| Commune | Code INSEE | Surface (ha) | Habitants |
|---|---|---|---|
| Boulogne-sur-Mer | 62160 | 779 | 40 539 |
| Saint-Martin-Boulogne | 62758 | 1 292 | 10 888 |
| Outreau | 62643 | 704 | 13 138 |
| Le Portel | 62667 | 388 | 8 768 |
| Wimille | 62894 | 2 202 | 3 866 |
| Wimereux | 62893 | 810 | 6 256 |
| **Total** | | **6 175 (61,8 km²)** | **83 455** |

Rectangle englobant : latitude 50,6797 à 50,8061 ; longitude 1,5597 à 1,6857 (geo.api.gouv.fr).
La mer, la plage et les digues au-delà des limites communales demanderont une marge à définir.

## 2. Sources et licences
| Source | Licence | Usage prévu | Attribution |
|---|---|---|---|
| IGN BD TOPO | Licence Ouverte 2.0 | bâtiments, routes, eau | « IGN, BD TOPO », avec la date |
| IGN RGE ALTI | Licence Ouverte 2.0 | relief | « IGN, RGE ALTI », avec la date |
| IGN BD ORTHO | Licence Ouverte 2.0 | pas utilisée pour l'instant | « IGN, BD ORTHO » |
| ADMIN EXPRESS / geo.api.gouv.fr | Licence Ouverte 2.0 | limites des communes | « IGN, ADMIN EXPRESS » |
| OpenStreetMap | ODbL | option : détails absents de l'IGN | « © les contributeurs d'OpenStreetMap », ODbL |

- OSM : ne pas fusionner ses objets avec les fichiers IGN. S'il sert, il ira dans un dossier séparé, une couche = une seule source, avec sa licence ODbL.
- Détail des licences, millésimes et limites : section 11.

### Pourquoi l'IGN comme source principale
| Mesure sur les 6 communes | OpenStreetMap | IGN BD TOPO |
|---|---|---|
| Bâtiments | 39 999 | 46 078 (rectangle englobant, donc plus large) |
| Hauteurs | 25 avec `height`, 347 avec étages | 5 897 sur 5 907 dans l'échantillon |
| Voies | 8 320 | 9 656 tronçons (rectangle englobant) |

## 3. Découpage
Grille Lambert-93 (EPSG:2154) de **500 × 500 m** : **314 secteurs** couvrent les 6 communes (`public/data/boulogne/plan.json`).
Repère du jeu : x vers l'est, z vers le sud, y = altitude, 1 unité = 1 mètre (échelle réelle).
Un bâtiment ou un tronçon appartient au secteur qui contient son centre : pas de doublon.

## 4. Schéma d'un secteur (`<i>_<j>.json`, unités en décimètres)
- `heights` : grille 101 × 101 au pas de 5 m, ligne 0 au nord.
- `buildings` : `{ h (m), base (m), ring [x,z,…] }`.
- `roads` : `{ w (m), kind, oneway -1/0/1, level (pont/tunnel), pts [x,y,z,…] }`.
- `water` : contours des surfaces en eau.
`manifest.json` : source, licence, date, origine, liste des secteurs.

## 5. Pipeline d'import
1. Contours des communes, puis liste des secteurs (`--plan`).
2. Par secteur : WFS BD TOPO (bâtiments, routes, eau) et grille d'altitude (service WMS-Raster).
3. Conversion en repère local, hauteur = `hauteur`, sinon étages × 3 m, sinon 6 m à l'affichage.
4. Écriture JSON, manifeste, crédits.
5. Contrôles (`tools/boulogne/test.mjs`) : relief complet, raccord des bords, réseau relié, trajet.

Pour la région entière, il faudra ajouter : reprise après coupure, pause entre les requêtes, ou téléchargement des paquets départementaux IGN du Pas-de-Calais.

## 6. Streaming et niveaux de détail
| Distance | Contenu |
|---|---|
| moins de 650 m | relief fin, bâtiments, routes, eau |
| 650 à 1 100 m | relief simplifié (pas de 20 m) |
| au-delà de 1 300 m | secteur libéré de la mémoire |

À prévoir : fabrication de la géométrie dans un « worker » (sinon saccades), silhouettes de bâtiments au loin, index des routes pour toute la région (le GPS ne doit pas dépendre des secteurs affichés).

## 7. Mesures et estimations
**Mesuré** (échantillon 3 × 3 autour du port, 2,25 km²) : 5 907 bâtiments, altitudes de −3,5 à 74,8 m, écart aux bords 0,01 m, 96,0 % des nœuds routiers reliés, 1,2 Mo sur le disque, 294 000 triangles, 18 à 19 appels de dessin, 240 images/s en 1080p sur ce PC (rendu simple : ni textures, ni ombres, ni piétons, ni voitures).

**Estimé, non mesuré** :
- Données finales des 314 secteurs : 20 à 35 Mo.
- Import par le service web : environ 1 300 requêtes ; durée et volume téléchargé inconnus.
- Textures BD ORTHO, si on les ajoute : plusieurs centaines de Mo selon la résolution.
- Avec façades, ombres, végétation, circulation et piétons : objectif 60 images/s sur RTX 3050, à confirmer par mesure.

## 8. Prototype
`http://localhost:5173/boulogne.html?boulogne=1` (désactivé sans `?boulogne=1`).
ZQSD voler, Maj plus vite, R/F monter et descendre, glisser la souris, V à pied, G trajet GPS.
Page séparée : le jeu actuel n'est pas modifié. Elle fonctionne avec le serveur de développement ; la compilation (`vite build`) ne l'inclut pas.

Fichiers : `boulogne.html`, `src/boulogne/`, `tools/boulogne/`, `public/data/boulogne/`.

## 9. Limites du prototype
- Pas de collisions, de voiture, de piétons ni de minimap.
- Toits plats, couleurs unies, pas de façades réalistes.
- Quais, digues et plage : seulement le relief ; mer à niveau fixe approximatif (pas de marée).
- Tunnels non affichés ; parcs et espaces verts non importés.
- Tracé GPS fin, peu visible de haut. À certains endroits il n'a pas de trajet, les rues à sens unique sortant de l'échantillon.

## 10. Suite proposée, après validation
1. Import des 314 secteurs (reprise et contrôles).
2. Index routier régional et GPS entre communes.
3. Voiture et piéton posés sur le relief, collisions.
4. Façades, toits, végétation, port et plage.
5. Circulation et piétons.

## 11. Licences, millésimes et limites d'usage (vérifié le 06-07/12/2026)

| Donnée | Référence | Millésime (département 62) | Licence |
|---|---|---|---|
| Bâtiments, routes, eau | WFS `BDTOPO_V3:batiment`, `:troncon_de_route`, `:surface_hydrographique` ; fiche data.gouv.fr/datasets/bd-topo-r | version 3.5 ; dernière édition téléchargeable 15/09/2026 (le WFS sert la version courante) | Licence Ouverte 2.0 |
| Relief | WMS-Raster `ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES`, titré « MNT issu du RGEALTI » ; data.gouv.fr/datasets/rge-alti-r | RGE ALTI 2.0, édition 20/09/2021 | Licence Ouverte 2.0 |
| Photos aériennes (non utilisées) | BD ORTHO 2.0, RVB 0,20 m ; data.gouv.fr/datasets/bd-ortho-r | prises de vue 2024 (dates d'octobre 2024 dans le graphe de mosaïquage) | Licence Ouverte 2.0 |
| Limites des communes | geo.api.gouv.fr | consultées le 06/12/2026 | Licence Ouverte 2.0 |

**Obligation d'attribution** (texte de la licence, github.com/etalab/licence-ouverte/blob/master/LO.md) : mentionner la source (au minimum le nom du concédant) **et la date de dernière mise à jour** ; ne pas suggérer de caution officielle ; ne pas tromper sur le contenu, la source ou la date. Mention affichée : « © IGN — BD TOPO® (2026), RGE ALTI® (2021) — Licence Ouverte 2.0 ». La date de récupération est dans `manifest.json`.

**Conditions des services** (cartes.gouv.fr/cgu, version du 15/10/2024) : gratuit sauf licence spécifique ; ne pas gêner le fonctionnement des API ; blocage possible en cas d'abus.

**Limites par seconde et par adresse IP** (cartes.gouv.fr/aide, page « limites d'usage » du 07/08/2026) : WFS 30, WMS-Raster 40, WMS-Vecteur 50, téléchargement 10. Dépassement : erreur 429, blocage de 5 s, en-tête `retry-after`. Notre import : 1,5 requête/s (plafonné à 2), une seule à la fois : compatible. Les CGU, plus anciennes, indiquent d'autres chiffres pour le service de téléchargement, que nous n'utilisons pas pour l'import.

Non trouvé : quota de volume pour un simple utilisateur anonyme des services de diffusion.

## 12. Téléchargement sécurisé
`node tools/boulogne/import.mjs` (option `--debit=`) : 429 et `Retry-After` respectés, 6 essais avec délais 2, 4, 8, 16, 32 s, écriture atomique, empreinte SHA-256 par secteur (`etat.json`), journal `journal.jsonl`, secteurs validés jamais retéléchargés, relancer la commande reprend les manquants.
Contrôles : `test-telechargement.mjs` (faux serveur), `test.mjs` (données), `verifier.mjs` (comparaison avec l'IGN).
L'import des 314 secteurs n'est **pas** programmé : il sera ajouté après validation.

## 13. Lot de contrôle (23 secteurs : 9 du prototype + 14)
- Import des 10 derniers après une coupure volontaire : 40 requêtes, 7,7 Mo reçus, 26 s, 0 échec. Relance : 0 requête.
- 11 407 bâtiments et 1 929 tronçons, identiques à la source IGN ; 0 doublon ; 11 386 bâtiments avec hauteur.
- Relief : écart de 0,01 m entre voisins (28 bords). Altitudes de −3,5 à 88,1 m.
- Écart route/relief : médiane 0,30 m, 95 % sous 1,2 m, maximum 17,8 m. Pied de bâtiment/relief : médiane 0,55 m, 95 % sous 2,5 m, maximum 13,6 m. Les maximums n'ont pas été examinés (ponts, falaises ou quais possibles).
- Réseau relié par îlot : 93,5 % (15 secteurs), 97,0 %, 93,3 %, 71,2 % (Wimille, 2 secteurs ; cause non vérifiée, les liaisons passent peut-être hors du lot).
- Fentes entre niveaux de détail jusqu'à 6 m, masquées par une bande verticale de 8 m.
- Vitesse (Edge, 1920×1080, ce PC) : 240 i/s à l'arrêt dans 6 zones ; vol de 22 s à 240 m/s : médiane 4,2 ms, pire image 16,7 ms, 17 secteurs fabriqués (21 ms au plus chacun).
- Mémoire : JavaScript 236 à 352 Mo ; géométrie jusqu'à 60 Mo.

### Estimation pour 314 secteurs
- Disque : **20 à 33 Mo** (46 Ko fixes + 120 octets par bâtiment ; haut de la fourchette = moyenne du lot, plus urbain que la région).
- Téléchargement : environ 1 260 requêtes, **15 minutes** à 1,5 requête/s, 150 à 250 Mo reçus.
- La mémoire dépend des secteurs chargés autour du joueur, pas du total.

## 14. Mission 2 : eau, écarts route/relief, Wimille (07/12/2026)

### Eau, plages, quais (corrigé)
- Cause : le prototype peignait en sable tout terrain sous 5 m. Contours et relief IGN concordaient avec la photo aérienne.
- Le sol est maintenant peint d'après `surface_hydrographique`, `zone_d_estran` (sable, rocher) et les quais de `construction_lineaire` (environ 1 m par pixel). Le relief n'est pas modifié.
- Fichiers `<id>.eau.json` (23, 47 Ko), contours découpés par secteur ; les secteurs déjà validés n'ont pas été retéléchargés. L'ancien champ `water` des secteurs n'est plus utilisé.
- Raccords : 42 000 points de bord testés, aucun désaccord réel (2 points exactement sur un contour).
- Reste : bords de quai dentelés (relief au pas de 5 m) ; mer à niveau fixe (0,2 m), pas de marée ; aucun secteur du lot n'a de rocher découvert.

### Écarts route/relief de plus de 4 m (routes déclarées au sol)
36 points sur 18 lieux (33 au-dessus du sol, 3 en dessous).

| Cause probable (ouvrage IGN à moins de 20 m, ou pente) | Lieux | Écart max |
|---|---|---|
| Pont marqué « au niveau du sol » | 4 | 17,8 m |
| Mur ou soutènement | 6 | 7,2 m |
| Talus ou falaise | 4 | 7,2 m |
| **Non expliqué** | 4 | 8,8 m |

Non résolus (Lambert-93) : E599078 N7068658 (+8,8 m, Le Portel) ; E602000 N7076123 (+8,2 m, Wimereux) ; E601577 N7070641 (+6,6 m, sentier, port) ; E601908 N7069939 (+4,8 m, Capécure). La photo montre des rues ou cours ordinaires : écart entre l'altitude BD TOPO (2026) et le relief RGE ALTI (2021), sans savoir lequel est faux.
Rien n'est aplati. Les routes au sol suivent le relief ; les ponts mal signalés restent donc plaqués au sol.
Le classement repose sur la proximité et la pente : il n'a pas été vérifié lieu par lieu.

### Wimille et GPS
- Les 71 % venaient de la coupure du lot : les 60 nœuds isolés sont tous reliés avec 1,5 km de routes autour.
- Réseau des six communes (lu en mémoire, non enregistré) : 8 336 tronçons, 96,0 % reliés, **30 trajets sur 30 réussis** entre les six communes, calcul le plus long 79 ms.
- Non géré : interdictions de tourner (`non_communication`), restrictions d'accès ; les 4 % non reliés n'ont pas été examinés.

### Tests et performances après correction
- Import coupé volontairement puis relancé : reprise des 16 fichiers manquants, 0 échec ; relance : 0 requête.
- 240 i/s à l'arrêt dans 6 zones ; vol de 22 s : pire image 16,7 ms. Mémoire JavaScript 247 à 358 Mo, géométrie 56 Mo au plus (textures du sol non comptées : environ 1,4 Mo par secteur chargé, estimé).
- Import complet : ajouter 3 requêtes par secteur, soit environ 2 200 requêtes et 25 minutes au total (estimation).

Outils : `analyser.mjs` (écarts, Wimille, GPS), `test.mjs`, `verifier.mjs`.

## 15. Carte complète : 314 secteurs (07/12/2026)

Plan d'ensemble : `docs/boulogne-carte.png`.

### Import
- Les 23 secteurs validés ont été conservés. 291 importés, 2 requêtes/s au plus, aucun nouvel essai réseau.
- 22 secteurs côtiers refusés au 1er passage (« altitude impossible ») : en bord de mer le service interpole entre la valeur absente (-99999) et la côte (-70 m, -47500 m…). Toute valeur sous -9,9 m est maintenant traitée comme absente (0). Tous repris au 2e passage. Restent 16 points sur 3,2 millions entre -9,9 et -4,5 m, sans doute le même effet, laissés tels quels (sous la mer).
- Aucun autre changement des données : relief et objets sont ceux de l'IGN.

### Vérifications
- 314 secteurs prévus (liste confirmée par calcul exact des contours), 314 présents, 0 manquant, 0 doublon, 0 fichier altéré (SHA-256).
- 41 413 bâtiments (41 316 avec hauteur) et 8 625 tronçons : nombres identiques à la source IGN.
- Relief : 573 bords entre voisins, écart 0,01 m ; altitudes -9,9 à 190,6 m.
- Eau : 300 polygones, 97 de sable, 40 de rocher, 185 quais ; 859 500 points de bord, aucun désaccord réel (3 points exactement sur un contour).
- Routes : 95,8 % de 35 577 nœuds reliés. 30 trajets sur 30 entre communes (réseau régional).
- Fentes entre niveaux de détail jusqu'à 8,6 m, masquées (bande portée à 10 m, affichage seulement).

### Taille et performances
- Données : 18,8 Mo (dont eau 0,6 Mo), 20 Mo occupés sur le disque.
- À l'arrêt dans les 6 communes : 232 à 240 i/s, 21 à 28 secteurs chargés, géométrie 56 à 100 Mo.
- Vol rapide de 40 s : médiane 4,2 ms, pire image 25 à 29 ms, 1 à 6 images au-delà de 17 ms, 125 secteurs fabriqués (55 ms au plus).
- Mémoire JavaScript : pointe à 778 Mo en vol, 523 Mo après nettoyage, stable sur 3 allers-retours (pas de fuite). Textures du sol non comptées.

### Anomalies conservées
- Les 4 lieux non expliqués de la section 14 restent ouverts, et les ponts mal signalés aussi.
- Sur la carte complète : 360 points et 107 lieux avec plus de 4 m d'écart route/relief : 55 non expliqués (maximum 28,4 m, un sentier à Wimille, E602952 N7074761), 19 ponts (17,8 m), 19 talus ou falaises (10 m), 7 quais (17,6 m), 7 murs (14,8 m). Liste : `node tools/boulogne/analyser.mjs`.
- 4,2 % des nœuds routiers non reliés, non examinés. Interdictions de tourner non gérées.
- Au-delà des 6 communes, l'écran montre la mer, y compris côté terre.

## 16. Phase graphique 1 : bâtiments détaillés, secteur pilote (07/12/2026)

Pilote : secteur `1203_14141` (centre-ville de Boulogne, 955 bâtiments). Les 313 autres gardent le rendu simple.
Voir : `boulogne.html?boulogne=1&x=425&y=32&z=-35&cap=0.8` ; touche H ou `&hd=0` pour comparer. Captures : `docs/boulogne-hd-avant-apres.png` (gauche avant, droite après).

### Données et fidélité
- Attributs BD TOPO (usage, nature, matériaux, étages, logements, année, faîtage) dans `1203_14141.bati.json` : 955/955. Les fichiers de secteur ne sont pas modifiés.
- Emprise et hauteur à l'égout : IGN, inchangées (test : 0 sommet hors emprise, écart de hauteur 0, 0 bâtiment flottant).
- Toits à deux pans sur l'emprise exacte, hauteur du faîtage IGN (plafonnée à 6 m). La forme réelle (croupe, mansarde) est inconnue.
- Couleurs, fenêtres, volets, vitrines, balcons, cheminées, lucarnes : **interprétation**, pas un relevé des façades réelles.
- Codes matériaux interprétés selon la nomenclature des fichiers fonciers (à confirmer dans la documentation BD TOPO).

### Familles (nombre dans le pilote)
ancien 310, annexe 236, maison de ville en brique 161, boulonnaise 105, commerce 101, industriel 21, contemporain 18, public 3, portuaire 0.
Murs : brique 546, enduit 277, pierre 93, métal 21, béton 18. Toits : tuile 473, zinc 246, ardoise 185, plat 51.

### Niveaux de détail
Détail complet sous 130 m (îlots de 80 m, un fabriqué par image) ; volumes texturés avec vrais toits jusqu'à 420 m ; anciennes boîtes au-delà. Fenêtres et détails instanciés, matériaux partagés, textures dessinées (couleur + relief), aucune image externe. Ombres à moins de 110 m.

### Mesures (Edge, 1920×1080, RTX 3050, image limitée à 240/s)
| Vue | Avant : moy / 1 % low | Après : moy / 1 % low | Appels | Triangles |
|---|---|---|---|---|
| Rue 1 | 239 / 183 | 234 à 240 / 80 à 217 | 16 → 211 | 189 k → 1 423 k |
| Rue 2 | 240 / 230 | 240 / 216 à 231 | 17 → 251 | 221 k → 1 230 k |
| Toits | 239 / 160 | 240 / 227 à 230 | 16 → 224 | 177 k → 1 281 k |
| Aérienne | 239 / 204 | 240 / 217 à 232 | 24 → 294 | 342 k → 347 k |
| Vol rapide | 233 à 235 / 71 à 83 | 218 à 224 / 40 à 47 | | |

- Pire image : 8 à 42 ms à l'arrêt ou en arrivant, 37 à 42 ms en vol. Fabrication d'un îlot : 47 ms au plus.
- Mémoire JavaScript après nettoyage : 104 → 219 Mo au départ, 228 Mo au retour, stable sur 2 allers-retours (le secteur est bien libéré et rechargé).
- Mémoire GPU : non mesurable isolément (4,4 Go utilisés sur 8 par tout le PC pendant l'essai).

### Problèmes restants
- Sol en herbe jusqu'au pied des murs : ni trottoirs ni pavés, et les routes semblent étroites.
- Sur les pentes, certains rez-de-chaussée restent sans porte ni vitrine.
- Grands immeubles très répétitifs ; vitrines sombres et sans enseigne.
- Vus du ciel, les volumes à moyenne distance font un motif de points.
- Famille portuaire absente du pilote (centre-ville), non vue en image ; différences entre communes non traitées.
- Cours intérieures bouchées (les trous des emprises n'ont pas été importés).
- Saccades en vol rapide (1 % low à 40 i/s).

### Extension aux 314 secteurs (après validation)
1. `node tools/boulogne/attributs.mjs <secteurs>` (1 requête par secteur, environ 3 minutes ; ajouter la reprise et le journal).
2. Remplacer la liste `PILOT` par tous les secteurs.
3. Fabriquer la géométrie dans un « worker » pour supprimer les saccades ; mesurer les zones les plus denses.
4. Palettes par commune d'après des photos de référence ; contrôler le port avec la famille portuaire.

Fichiers : `src/boulogne/batiments.ts`, `src/boulogne/hd.ts`, `src/boulogne/main.ts`, `tools/boulogne/attributs.mjs`, `tools/boulogne/test-hd.mjs`.

## 17. Phase graphique 2 : rues et espaces publics, secteur pilote (07/12/2026)

Captures : `docs/boulogne-rues-avant-apres.png` (gauche : phase 1, droite : maintenant) et `docs/boulogne-rues-passage.png`.

### Réalisé
- Chaussées en enrobé (reprises, fissures), disques aux coudes ; sentiers et chemins en revêtement clair.
- Trottoirs en dalles ou pavés, bordures de 12 cm, caniveaux, avaloirs, plaques d'égout.
- Passages piétons (151), lignes d'arrêt (22), axe central et stationnement seulement si la largeur IGN suffit.
- Lampadaires, potelets, panneaux de passage et de sens interdit (sens unique IGN), poubelles, bancs là où le trottoir dépasse 2,6 m.
- Sol minéral jusqu'à 5 m des murs à la place de l'herbe.
- Portes et vitrines partent du niveau du trottoir, avec un seuil, même en pente.
- Fabrication étalée (environ 4 ms par image) et pas de détail fin au-delà de 60 m/s.

### Déduit, pas relevé
L'IGN ne contient ni trottoirs, ni marquages, ni mobilier. Trottoir seulement si un bâtiment est à moins de 9 m, jusqu'à la façade (4 m au plus), jamais sur une chaussée ni dans un bâtiment. Passages et lignes d'arrêt placés aux carrefours ; leur présence réelle n'est pas vérifiée.

### Contrôles (`tools/boulogne/test-rues.mjs`)
121 voies ; trottoir sur 41 % des bords, dont 10 % de moins de 1,2 m ; 0 dans un bâtiment, 0 sur une autre chaussée ; 606 obstacles de mobilier, 1 sur une chaussée, 0 dans un mur ; hauteurs correctes hors ponts. Données IGN inchangées.

Pour les futures collisions : bordure 12 cm (franchissable), obstacles `[x, z, rayon]` fournis par îlot chargé (`district.obstacles()`). Les collisions elles-mêmes ne sont pas faites, la praticabilité à pied et en voiture n'est pas essayée.

### Mesures (Edge, 1920×1080, RTX 3050, limité à 240 i/s)
| | Phase 1 : moy / 1 % low | Maintenant | Appels |
|---|---|---|---|
| Rue 1 | 234-240 / 80-217 | 231 / 119 | 211 → 287 |
| Rue 2 | 240 / 216-231 | 213 / 111 | 251 → 368 |
| Toits | 240 / 227 | 231 / 119 | 224 → 327 |
| Aérienne | 240 / 217-232 | 215 / 114 | 294 → 455 |
| Vol rapide | 218-224 / 40-47 | 223-228 / 54-63 | |

Pire image en vol : 33 à 42 ms. Mémoire JavaScript après nettoyage : 230 à 247 Mo. Textures : 36 → 51 à l'écran (dont le sol du pilote en 2048 px).

### Problèmes restants
- Le coût à l'arrêt a augmenté (plus d'appels de dessin) : à regrouper avant de généraliser.
- Les saccades en vol sont réduites, pas supprimées (chargement des secteurs entiers).
- Chaussées de 3 à 4 m (largeur IGN) : presque pas de stationnement ni d'axe central.
- Trottoirs interrompus aux carrefours ; pas d'abaissé de bordure aux passages.
- Aucune voiture garée, aucun arbre ; grandes cours uniformément grises.
- Un obstacle sur 606 empiète sur une chaussée.

## 18. Phase 3 : finitions, végétation, stationnement, préparation du jeu (07/12/2026)

Capture : `docs/boulogne-phase3-avant-apres.png` (gauche : phase 2).

### Réalisé (secteur pilote seulement)
- Bordures abaissées à 2 cm aux 151 passages ; trottoirs prolongés jusqu'au carrefour et jusqu'au nu des murs.
- 468 arbres (3 silhouettes), haies, 319 voitures garées, jardinières, bancs, poubelles. Bois, haies et parkings : emprises IGN (`<id>.decor.json`) ; leur contenu est composé.
- Cours de teintes variées. Marche à pied (V) avec collisions et hauteur de trottoir.
- Ombres recalculées seulement au besoin, petits objets sans ombre, chargement étalé, composition du décor 285 → 41 ms.

### Essais de déplacement
- Au clavier : 3 marches contre un mur arrêtées (0 entrée dans un bâtiment) ; 2 marches sur trottoir (15 et 25 m).
- Simulés (`tools/boulogne/test-gameplay.mjs`) : 143 essais contre les murs, 0 traversée ; trottoirs sans passage 1/5354 ; axe de circulation bloqué par un bâtiment 10/5922 ; 0 voiture sur passage ou trottoir.
- Non fait : conduite d'une voiture, piétons, circulation. Seules les données de sol et d'obstacles existent.

### Mesures (même machine, même heure, Edge caché 1920×1080, sans limite d'images)
| Vue | Phase 2 : moy / 1 % low / pire | Phase 3 | Appels | Triangles (k) |
|---|---|---|---|---|
| Rue 1 | 559 / 28 / 38 ms | 867 / 27 / 38 ms | 287 → 208 | 1483 → 743 |
| Rue 2 | 590 / 58 / 37 ms | 824 / 54 / 20 ms | 368 → 369 | 1272 → 672 |
| Toits | 568 / 42 / 37 ms | 732 / 52 / 21 ms | 327 → 317 | 1323 → 684 |
| Air | 908 / 59 / 19 ms | 782 / 64 / 19 ms | 455 → 632 | 403 → 572 |
| Vol rapide (4 passes) | 1 % low 22-29, pire 159-509 ms | 1 % low 24-33, pire 159-581 ms | | |

Mémoire JavaScript : 135 à 759 Mo selon le moment (comparable à la phase 2). Mémoire de la carte graphique par page : non mesurée.

### Objectif non atteint
**Les fortes saccades en vol rapide restent** (16 à 27 images de plus de 50 ms par passe de 6 s, identique à la phase 2). Elles existent avant et après cette phase ; la cause précise (chargement des secteurs, préparation des matériaux) n'est pas isolée.

## 19. Phase 4 : saccades et chargement (07/12/2026)

**Diagnostic.** Les pauses de 150 à 580 ms en vol annoncées en phases 3 venaient surtout de la méthode de mesure (Edge caché avec limite d images désactivée, qui engorge la carte graphique). Avec la synchronisation normale, sur le même code, aucune image de plus de 50 ms en vol. Blocages réels : ouverture de la page (jusqu à 388 ms), première préparation des programmes graphiques (137 ms), composition du décor du pilote (50 ms).

**Correction.** Contrôle des erreurs de shader désactivé, textures envoyées une par image. Effet sur l ouverture : faible (388 -> 375 ms). Pas de fuite : mémoire stable sur 5 allers-retours. Les appels de dessin varient (15 à 690) selon que le secteur détaillé est visible ou non ; ils ne causent pas de pause.

**Reste.** Ouverture non corrigée ; une image de 96 ms au retour sur le pilote (42 ms avant, cause non isolée).

### Avant (affichage normal, limité à 240)
```
démarrage | moy 229 | 1% 41 | 0,1% 6 | max 388 ms | >50:3 >100:2 >250:1 | appels 1-563 | k tri 0-1127 | JS 24-198 Mo | secteurs 2-26, fabriqués 26, position 300,90,0
lent      | moy 240 | 1% 232 | 0,1% 230 | max 4 ms | >50:0 >100:0 >250:0 | appels 18-560 | k tri 189-1126 | JS 130-187 Mo | secteurs 25-28, fabriqués 31, position 941,90,-1
rapide    | moy 240 | 1% 232 | 0,1% 227 | max 4 ms | >50:0 >100:0 >250:0 | appels 14-20 | k tri 134-235 | JS 126-187 Mo | secteurs 25-28, fabriqués 41, position 1902,90,-1
traversée | moy 240 | 1% 226 | 0,1% 176 | max 8 ms | >50:0 >100:0 >250:0 | appels 14-20 | k tri 103-207 | JS 99-195 Mo | secteurs 25-30, fabriqués 71, position 457,90,-1443
demi-tour | moy 239 | 1% 209 | 0,1% 120 | max 8 ms | >50:0 >100:0 >250:0 | appels 15-20 | k tri 132-207 | JS 97-162 Mo | secteurs 26-28, fabriqués 79, position 937,90,-1443
retour    | moy 235 | 1% 83 | 0,1% 24 | max 42 ms | >50:0 >100:0 >250:0 | appels 15-692 | k tri 132-1210 | JS 102-204 Mo | secteurs 25-32, fabriqués 99, position 216,90,-3
mémoire carte graphique (processus Edge) : 397 Mo
à pied    | moy 240 | 1% 221 | 0,1% 142 | max 13 ms | >50:0 >100:0 >250:0 | appels 186-223 | k tri 702-882 | JS 259-267 Mo | secteurs 24-24, fabriqués 24, position 431,33,-26
5 allers-retours (JS Mo/géométries/textures/secteurs) : 391/494/58/28  391/491/58/28  391/490/58/28  391/488/58/28  391/490/58/28
mémoire carte graphique après : 998 Mo
ERREURS: aucune
```
### Après
```
démarrage | moy 230 | 1% 43 | 0,1% 6 | max 375 ms | >50:3 >100:2 >250:1 | appels 1-563 | k tri 0-1127 | JS 29-182 Mo | secteurs 0-26, fabriqués 26, position 300,90,0
lent      | moy 240 | 1% 232 | 0,1% 227 | max 4 ms | >50:0 >100:0 >250:0 | appels 18-560 | k tri 189-1126 | JS 131-186 Mo | secteurs 25-28, fabriqués 31, position 941,90,-1
rapide    | moy 240 | 1% 232 | 0,1% 227 | max 4 ms | >50:0 >100:0 >250:0 | appels 14-20 | k tri 134-235 | JS 161-219 Mo | secteurs 25-28, fabriqués 41, position 1901,90,-1
traversée | moy 240 | 1% 220 | 0,1% 143 | max 8 ms | >50:0 >100:0 >250:0 | appels 14-20 | k tri 103-207 | JS 99-194 Mo | secteurs 25-30, fabriqués 71, position 459,90,-1443
demi-tour | moy 240 | 1% 233 | 0,1% 233 | max 4 ms | >50:0 >100:0 >250:0 | appels 15-20 | k tri 132-207 | JS 97-171 Mo | secteurs 26-28, fabriqués 79, position 940,90,-1443
retour    | moy 234 | 1% 72 | 0,1% 15 | max 96 ms | >50:1 >100:0 >250:0 | appels 15-639 | k tri 132-1035 | JS 102-205 Mo | secteurs 25-32, fabriqués 99, position 219,90,-12
mémoire carte graphique (processus Edge) : 405 Mo
à pied    | moy 240 | 1% 221 | 0,1% 142 | max 12 ms | >50:0 >100:0 >250:0 | appels 186-223 | k tri 702-882 | JS 259-267 Mo | secteurs 24-24, fabriqués 24, position 431,33,-26
5 allers-retours (JS Mo/géométries/textures/secteurs) : 392/514/59/28  387/494/59/26  387/475/59/26  387/463/59/26  386/476/59/25
mémoire carte graphique après : 986 Mo
ERREURS: aucune
```
### Avant, ancienne méthode sans limite
```
démarrage | moy 611 | 1% 42 | 0,1% 15 | max 420 ms | >50:2 >100:2 >250:1 | appels 1-563 | k tri 0-1127 | JS 18-172 Mo | secteurs 0-26, fabriqués 26, position 300,90,0
lent      | moy 1488 | 1% 36 | 0,1% 7 | max 197 ms | >50:18 >100:12 >250:0 | appels 15-561 | k tri 171-1126 | JS 134-200 Mo | secteurs 25-28, fabriqués 31, position 881,90,0
rapide    | moy 1924 | 1% 31 | 0,1% 5 | max 508 ms | >50:21 >100:14 >250:3 | appels 14-20 | k tri 143-235 | JS 134-203 Mo | secteurs 25-28, fabriqués 38, position 1480,90,-1
traversée | moy 2290 | 1% 38 | 0,1% 6 | max 394 ms | >50:58 >100:30 >250:5 | appels 14-20 | k tri 129-229 | JS 118-199 Mo | secteurs 25-30, fabriqués 56, position 514,90,-1073
demi-tour | moy 1978 | 1% 30 | 0,1% 7 | max 353 ms | >50:37 >100:34 >250:1 | appels 14-20 | k tri 136-229 | JS 121-169 Mo | secteurs 26-27, fabriqués 57, position 778,90,-1073
retour    | moy 1426 | 1% 27 | 0,1% 6 | max 564 ms | >50:34 >100:24 >250:2 | appels 14-618 | k tri 136-1161 | JS 116-199 Mo | secteurs 25-31, fabriqués 70, position 341,90,55
mémoire carte graphique (processus Edge) : 414 Mo
à pied    | moy 915 | 1% 28 | 0,1% 27 | max 38 ms | >50:0 >100:0 >250:0 | appels 186-223 | k tri 702-882 | JS 267-303 Mo | secteurs 24-24, fabriqués 24, position 431,33,-26
5 allers-retours (JS Mo/géométries/textures/secteurs) : 368/500/56/26  368/511/58/26  364/510/58/25  371/510/58/28  371/510/58/28
mémoire carte graphique après : 1039 Mo
ERREURS: aucune
```

## 20. Phase 4B : ouverture et retour (07/12/2026)

| | Avant (3 essais) | Après (3 essais) |
|---|---|---|
| Ouverture, pire image | 359 à 371 ms | 104 à 113 ms |
| Retour sur le quartier, pire image | 96 à 100 ms | 13 ms |

Origines : textures fabriquées en un bloc (createMaterials, ~350 ms) ; compilation à la première apparition (~120 ms) ; quartier entièrement refabriqué au retour. Corrections : une texture par image, compileAsync avant la boucle, plan et sol du pilote conservés. Reste à l ouverture : une image de ~105 ms (démarrage du script, page encore vide) et une de ~90 ms au premier envoi des secteurs. Mémoire stable (391 Mo JS sur 5 allers-retours, ~990 Mo carte graphique).

## 21. Phase 5 : jouer à Boulogne à la troisième personne (07/12/2026)

Adresse : `http://localhost:5173/boulogne.html?boulogne=1&jeu=1`, ou bouton « JOUER À BOULOGNE-SUR-MER » dans le quartier d'origine. Capture : `docs/boulogne-jeu.png`.

- Réutilisés : `Player`, `Character` (animations), `MovementInput` (clavier, souris, manette) ; sol et obstacles de Boulogne (phase 3).
- Ajoutés : `src/boulogne/jeu.ts` (apparition, caméra suiveuse anti-murs), blocage de l'eau, bouton de retour.
- Modifiés dans le jeu d'origine : `player.ts` (limites et sol réglables, valeurs par défaut inchangées), `main.ts` (un bouton), `style.css`.
- Changement de monde : `location.replace` (pas d'historique) ; avec un lien simple la mémoire montait de 77 à 737 Mo.
- Essais (Edge caché, vraies touches, souris simulée) : apparition sur trottoir ; marche et course ; 8 rotations ; 3 façades (arrêt à 0,4 m, caméra hors du mur) ; 3 traversées trottoir-chaussée-trottoir ; 3 allers-retours (82 Mo / 140 Mo stables). Eau : 118 essais simulés sur 12 secteurs, 0 entrée ; le pilote n'a pas d'eau.
- Performances en jeu : 239 i/s, 1 % low 155, pire 54 ms ; 258 appels, 634 k triangles ; carte graphique 450 Mo.
- Limites : secteur pilote de 500 m seulement ; pas de voiture, circulation, piétons ni mini-carte ; pas de clôtures dans les données ; dos à un mur, le personnage est masqué ; le saut ne franchit aucun obstacle ; le bouton ne marche qu'avec le serveur de développement (boulogne.html n'est pas dans la version construite).

## 22. Phase 5.1 : caméra et point d'apparition (07/12/2026)

Capture : `docs/boulogne-camera.png`.

- `src/boulogne/camera.ts` : bras de 4,6 m, rapproché aussitôt devant un obstacle (murs, sol, troncs, feuillages, voitures), retour progressif ; sous 2,2 m (dos à un mur) la caméra pivote sur le côté au lieu de masquer le personnage.
- Apparition : x 401,4 z 27,4, trottoir de 3,6 m, façades des deux côtés, 20 m dégagés devant.
- `tools/boulogne/test-camera.mjs` : 12 000 vues, 0 à travers un mur, recul court dans 0,2 % ; 6 sauts brusques sur 18 485 pas (0,03 %).
- Navigateur (souris simulée) : 382 contrôles, personnage jamais perdu, recul mini 1,1 m ; 239 i/s, 1 % low 180, pire 13 ms (RTX 3050) ; retour Palm Bay / Boulogne OK (78 / 134 Mo).
- Limites : dos à un mur la vue passe de côté ; lampadaires, haies et petit mobilier n'arrêtent pas la caméra ; feuillage approché par une sphère ; confort à la vraie souris non vérifié.

## 23. Phase 6 : voitures conduisibles et nouveau rendu (07/12/2026)

Capture : `docs/boulogne-phase6.png`. Nouveaux : `graphismes.ts`, `voitures.ts`. Palm Bay : `vehicle.ts` et `player.ts` rendus réglables, voiture revérifiée (57 km/h).

Rendu : ciel avec nuages, soleil et reflets cohérents, tone mapping ACES, MSAA, occlusion ambiante (Élevé, Ultra), salissures de matériaux, eau animée, feuillages plus fins et teintés, carrosseries détaillées, 4 qualités (défaut Moyen).

Non fait : détails de façade supplémentaires, éclairage de nuit (seule la position du soleil est réglable), végétation en plusieurs niveaux de détail. Eau non vérifiée à l image (pas d eau dans le pilote). Un blocage de la page au premier essai (plus de 70 s) non expliqué, non reproduit ensuite.

```
départ : OK | voitures 8
à côté de la voiture : invite true
E monter : conduite 0
accélérer 1,2 s : 46 km/h, 7.7 m
freiner 0,6 s : -5 km/h
marche arrière : -32 km/h, 9.3 m
braquer à droite : cap tourné de -18 °
collisions bâtiments : 150 contrôles, 0 dans un mur, 6 arrêts sur obstacle
E descendre : OK {"x":389.5,"z":25.6,"auDessusDuRelief":0.17,"dansUnMur":false,"cameraDansUnMur":false,"bras":4.6}
marche après descente : 2.8 m
autres voitures conduites : 7 | chevauchements entre voitures 0 | dans un mur 0
Palm Bay true
faible  | à pied moy 239 i/s, 1% 155, pire 13 ms | en voiture moy 239 i/s, 1% 193, pire 8 ms | appels 442 | triangles 1217657 | JS 103 Mo | carte graphique 584 Mo
moyen   | à pied moy 238 i/s, 1% 131, pire 17 ms | en voiture moy 239 i/s, 1% 193, pire 8 ms | appels 449 | triangles 1292680 | JS 142 Mo | carte graphique 1266 Mo
eleve   | à pied moy 130 i/s, 1% 29, pire 46 ms | en voiture moy 137 i/s, 1% 77, pire 17 ms | appels 1451 | triangles 3815815 | JS 176 Mo | carte graphique 2086 Mo
ultra   | à pied moy 62 i/s, 1% 15, pire 71 ms | en voiture moy 66 i/s, 1% 60, pire 17 ms | appels 1473 | triangles 4136711 | JS 222 Mo | carte graphique 3651 Mo
ERREURS: aucune
```

## 24. Phase 6.1 : conduite sur route, couleurs, façades, chargement (07/12/2026)

Captures : `docs/boulogne-phase61.png` (gauche/droite : avant/après ; bas : 19 h 30 et 22 h). Conduite limitée aux chaussées et parkings IGN, glissement le long des bordures. Heure : touche N, `&heure=`, `&cycle=1` (désactivé par défaut). Qualité changeable sans rechargement. Journal de chargement : `window.__chargement`, console, message si le chargement précédent ne s est pas terminé.

Blocage du premier chargement : non reproduit (profil neuf, prêt en 5 à 12 s). Cause toujours inconnue.

Restes : passages piétons dessinés sur l herbe à certains carrefours ; pas de lampadaires allumés ni de fenêtres éclairées la nuit ; eau non vérifiée à l image.

Essais conduite et changements à chaud :
```
déplacement maximal de chaque voiture (m) : 16.2 5.9 15.9 15.9 6.7 1.1 0.6 0.7 | contrôles avec une roue de plus hors route 0 | dans un mur 0
pilotage automatique : 158 m parcourus | arrêts 0 / 300 | contrôles avec une roue hors route 0
faible  | moy 237 i/s, 1% 119, pire 17 ms | appels 218 | triangles 961743 | textures 73 | JS 132 Mo | carte graphique 1787 Mo
moyen   | moy 168 i/s, 1% 59, pire 46 ms | appels 218 | triangles 965901 | textures 84 | JS 142 Mo | carte graphique 2101 Mo
eleve   | moy 96 i/s, 1% 33, pire 54 ms | appels 375 | triangles 1895299 | textures 103 | JS 173 Mo | carte graphique 2165 Mo
ultra   | moy 69 i/s, 1% 17, pire 88 ms | appels 702 | triangles 2563839 | textures 124 | JS 222 Mo | carte graphique 2584 Mo
moyen   | moy 168 i/s, 1% 99, pire 29 ms | appels 194 | triangles 958894 | textures 98 | JS 173 Mo | carte graphique 2166 Mo
eleve   | moy 96 i/s, 1% 56, pire 46 ms | appels 353 | triangles 1911179 | textures 106 | JS 173 Mo | carte graphique 2192 Mo
faible  | moy 240 i/s, 1% 221, pire 8 ms | appels 200 | triangles 975556 | textures 79 | JS 130 Mo | carte graphique 1836 Mo
ultra   | moy 68 i/s, 1% 16, pire 71 ms | appels 381 | triangles 2183446 | textures 128 | JS 223 Mo | carte graphique 2579 Mo
moyen   | moy 166 i/s, 1% 118, pire 9 ms | appels 230 | triangles 1182007 | textures 100 | JS 174 Mo | carte graphique 2172 Mo
retour Palm Bay true
ERREURS: aucune
```
Mesures finales (navigateurs de test fermés) :
```
faible  | à pied moy 239 i/s, 1% 155, pire 9 ms | en voiture moy 239 i/s, 1% 158, pire 8 ms | carte graphique 2284 Mo
moyen   | à pied moy 238 i/s, 1% 144, pire 12 ms | en voiture moy 239 i/s, 1% 179, pire 8 ms | carte graphique 2965 Mo
eleve   | à pied moy 206 i/s, 1% 53, pire 33 ms | en voiture moy 223 i/s, 1% 108, pire 13 ms | carte graphique 3728 Mo
ultra   | à pied moy 138 i/s, 1% 28, pire 46 ms | en voiture moy 153 i/s, 1% 112, pire 13 ms | carte graphique 4912 Mo
ERREURS: aucune
```

La première ligne « déplacement » ci-dessus date d avant la correction des places. Après correction : 15,8 16,9 16,1 13,9 11,1 4,7 11,7 14,3 m, 0 roue de plus hors route, 0 dans un mur. Les mesures de performance à retenir sont les dernières.
