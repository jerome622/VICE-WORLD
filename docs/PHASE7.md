# Phase 7 : détail urbain des 314 secteurs (07/12/2026)

## Reprendre le travail
1. `node tools/boulogne/lot-donnees.mjs` : télécharge ce qui manque (IGN, OpenStreetMap), reprenable.
2. `node tools/boulogne/lot-controle.mjs` (`--tout` après un changement) : construit chaque secteur et note le résultat dans `docs/SUIVI-PHASE7.json`.
3. Tests : `tools/boulogne/test*.mjs`, `tools/test-collision.mjs`.
Code : `urbain.ts` (données OSM), `monde.ts` (sol continu entre secteurs), `hd.ts`, `batiments.ts`, `rues.ts`.
Sauvegardes : `F:\VICE-WORLD-sauvegarde-phase7-*` (initiale, lot1, finale).

## Résultat
314 secteurs analysés, 314 construits sans erreur avec le rendu détaillé généré à partir de leurs données.
Aucun n'est modélisé à la main ; 9 lieux seulement ont été regardés à l'écran.
41 413 bâtiments (tous avec attributs IGN), 8 527 tronçons de rue, 2 079 passages piétons relevés.

Relevés OpenStreetMap : 2 162 lampadaires, 466 enseignes de commerces, 677 noms d'équipements, 2 097 plaques de rue (nom réel, emplacement choisi),
431 abribus, 338 stops, 226 bancs, 221 clôtures, 180 poubelles, 161 arbres isolés, 102 murets et murs, 87 conteneurs, 69 boîtes aux lettres, 67 haies, 55 feux, 36 bornes.
Reconstitués : 6 013 lampadaires, arbres des zones de végétation IGN, voitures garées, formes de tous les objets, détails de façade (règles par famille).

## Sources
IGN BD TOPO et RGE ALTI (Licence Ouverte 2.0) ; OpenStreetMap, © les contributeurs d'OpenStreetMap (ODbL).
Non utilisées : BD ORTHO, photographies, Google Maps et Street View.

## Reste à faire
- Façades fidèles à la réalité (aucune référence photo), monuments (beffroi, basilique, remparts, Nausicaá) modélisés individuellement.
- Port : grues, bateaux, pontons, digues en volume ; murs et pontons OSM (`man_made`) non dessinés.
- Réparations de chaussée et pavages propres à chaque rue.
- Nuit : lumière des lampadaires simulée par des halos au sol, sans vraie source lumineuse ; pas de phares.
- Contrôle visuel secteur par secteur.

Captures : `boulogne-phase7.png` (avant à gauche, après à droite), `boulogne-phase7-eau-nuit.png`.

## Mesures (RTX 3050, 1080p, affichage limité à 240)
```
moyen   | à pied moy 229 i/s, 1% 107, pire 13 ms | en voiture moy 237 i/s, 1% 110, pire 13 ms | carte graphique 866 Mo
eleve   | à pied moy 181 i/s, 1% 82, pire 17 ms | en voiture moy 207 i/s, 1% 104, pire 17 ms | carte graphique 1739 Mo
ultra   | à pied moy 101 i/s, 1% 48, pire 21 ms | en voiture moy 124 i/s, 1% 71, pire 17 ms | carte graphique 3244 Mo
GPS : GPS : trajet de 2490 m
Palm Bay, voiture : 057 km/h
ERREURS: aucune

Communes, qualité Moyen :
centre        1202_14141 | arrivée 1.7 s | moy 233 i/s, 1% 85, pire 25 ms | marche 2.2 m | appels 1256 | triangles 1115944 | JS 170 Mo | blocages []
haute-ville   1203_14141 | arrivée 1.7 s | moy 237 i/s, 1% 115, pire 17 ms | marche 10.2 m | appels 491 | triangles 3312723 | JS 169 Mo | blocages []
port          1200_14141 | arrivée 1.7 s | moy 236 i/s, 1% 84, pire 67 ms | marche 17.9 m | appels 334 | triangles 228012 | JS 147 Mo | blocages []
plage         1201_14143 | arrivée 1.7 s | moy 236 i/s, 1% 119, pire 8 ms | marche 7.8 m | appels 414 | triangles 842015 | JS 128 Mo | blocages []
liane         1201_14139 | arrivée 1.7 s | moy 238 i/s, 1% 145, pire 12 ms | marche 22.4 m | appels 466 | triangles 460727 | JS 153 Mo | blocages []
saint-martin  1206_14141 | arrivée 1.7 s | moy 237 i/s, 1% 102, pire 21 ms | marche 10.2 m | appels 700 | triangles 411128 | JS 137 Mo | blocages []
outreau       1200_14137 | arrivée 1.7 s | moy 238 i/s, 1% 125, pire 17 ms | marche 15.2 m | appels 580 | triangles 509164 | JS 147 Mo | blocages []
le-portel     1198_14137 | arrivée 1.7 s | moy 238 i/s, 1% 145, pire 17 ms | marche 22.4 m | appels 552 | triangles 726546 | JS 140 Mo | blocages []
wimereux      1203_14151 | arrivée 1.7 s | moy 234 i/s, 1% 82, pire 21 ms | marche 15.9 m | appels 546 | triangles 1567430 | JS 128 Mo | blocages []
bois : pas de rue
ERREURS: aucune
Limites de secteurs (avant correction des voitures en limite) :
limites haute-ville  | secteurs détaillés 2 | franchissements 7 | points contrôlés 119 | bloqués 10 [[750,-150,"obstacle"],[750,-150,"obstacle"],[750,-149,"obstacle"],[751,-149,"obstacle"],[751,-149,"obstacle"],[751,-148,"obstacle"]]
limites centre       | secteurs détaillés 2 | franchissements 10 | points contrôlés 170 | bloqués 0 []
limites wimereux     | secteurs détaillés 3 | franchissements 12 | points contrôlés 204 | bloqués 0 []
limites outreau      | secteurs détaillés 2 | franchissements 10 | points contrôlés 170 | bloqués 0 []
```
