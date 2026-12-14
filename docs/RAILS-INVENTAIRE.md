# Réseau ferroviaire des six communes : inventaire (mission 38, 14/12/2026)

Étape 1 du grand chantier ferroviaire : inventaire et carte, rien n'est encore reconstruit dans le jeu. Carte générale : `docs/rails-carte.png` (noir = en service, orange = désaffectée, rouge = abandonnée, bleu fin = « non exploité » IGN, vert = quais, rose = passages à niveau, rond vert = gares).

Sources utilisées à ce stade : OpenStreetMap (téléchargé le 14/12/2026, requête sur la zone), IGN BD TOPO (déjà dans `tools/boulogne/rails-brut.json`, 94 tronçons), limites communales OpenStreetMap. NON encore consultées : Street View, cartes IGN anciennes (Cassini, état-major, 1950), archives locales, SNCF. Tout ce qui n'est confirmé que par une seule source est marqué « documenté », pas « vérifié ».

Légende des statuts : à rechercher, documenté (une source), confirmé (deux sources concordantes), reconstruit (dans le jeu), vérifié (comparé à une photo), incertain.

## Résumé par commune (longueurs OpenStreetMap, quais exclus)

| Commune | En service | Désaffectée | Abandonnée | IGN « non exploité » |
|---|---|---|---|---|
| Boulogne-sur-Mer | 16,95 km | 1,25 km | 1,48 km | 1,63 km |
| Saint-Martin-Boulogne | 0,00 km | 0,00 km | 0,00 km | 0,00 km |
| Outreau | 15,21 km | 3,68 km | 0,00 km | 2,75 km |
| Le Portel | 0,00 km | 17,90 km | 0,00 km | 6,72 km |
| Wimille | 11,98 km | 0,00 km | 0,00 km | 0,00 km |
| Wimereux | 1,87 km | 0,00 km | 5,77 km | 0,00 km |

Saint-Martin-Boulogne : aucune voie dans OpenStreetMap ni dans l'IGN (à confirmer par les cartes anciennes). Wimereux : une seule voie en service (la ligne Boulogne–Calais) et des voies abandonnées au nord, sans nom dans OpenStreetMap.

## Ce que le jeu contient aujourd'hui

`public/data/boulogne/rails.json` : 60 voies IGN « en service » (29,5 km, ballast + 2 rails, double voie dessinée deux fois, tunnels non dessinés), 8 emprises de gares. Les 34 tronçons IGN « non exploité » (10,6 km, surtout Le Portel et Outreau) sont écartés par `tools/boulogne/rails-convertir.mjs`. Aucun aiguillage, quai, signal, passage à niveau ni pont ferroviaire n'est dessiné.

## Lignes nommées (OpenStreetMap)

| Ligne | Longueur dans la zone | Communes | Statut |
|---|---|---|---|
| Ligne de Boulogne-Ville à Calais-Maritime | 30,23 km | Boulogne-sur-Mer, Wimille, Wimereux, hors des six communes | confirmé (OSM + IGN) |
| Ligne de Longueau à Boulogne-Ville | 35,13 km | Boulogne-sur-Mer, hors des six communes, Outreau | confirmé (OSM + IGN) |
| Ligne de Saint-Omer à Hesdigneul | 3,41 km | hors des six communes | confirmé (OSM + IGN) |
| Raccordement d'Outreau-poste 1 à l'hoverport | 1,23 km | Outreau | confirmé (OSM + IGN) |
| Ligne de Boulogne à Calais | 0,02 km | Boulogne-sur-Mer | confirmé (OSM + IGN) |

Les noms de ligne OpenStreetMap sont repris tels quels ; leur historique (dates d'ouverture, fermeture) reste à rechercher.

## Gares et arrêts

| Élément | Commune | Position jeu (x, z) | Source | Statut |
|---|---|---|---|---|
| Boulogne-Ville | Boulogne-sur-Mer | 417.6, 1127.8 | OSM + IGN | confirmé (emprise dans le jeu, bâtiment non dessiné) |
| Boulogne-Tintelleries | Boulogne-sur-Mer | 381.2, -187.7 | OSM + IGN | confirmé (emprise dans le jeu, bâtiment non dessiné) |
| Wimille – Wimereux (halte) | Wimille | 761.2, -4310 | OSM + IGN | confirmé (emprise dans le jeu, bâtiment non dessiné) |
| Pont de Briques | hors des six communes | 1538.9, 4802 | OSM + IGN | confirmé (emprise dans le jeu, bâtiment non dessiné) |
| Aire de triage (IGN, sans nom) | au sud de Boulogne, à localiser | voir rails.json | IGN | documenté |
| Gare fret sans nom (IGN) | à localiser | rails.json | IGN | à rechercher |
| Terminal Hub Port (gare maritime) | Boulogne-sur-Mer | rails.json | IGN | à rechercher |
| Anciennes gares (Le Portel, Wimereux-Ville, Boulogne-Saint-Martin…) | — | — | aucune source encore | à rechercher |

Quais OpenStreetMap : 14 (voir carte, en vert). Entrées de gare : 3 à Boulogne-Ville.

## Ouvrages et équipements (OpenStreetMap)

| Type | Boulogne | Outreau | Le Portel | Wimille | Wimereux | Hors des six |
|---|---|---|---|---|---|---|
| Aiguillages | 46 | 12 | 0 | 0 | 0 | 48 |
| Passages à niveau | 1 | 7 | 0 | 3 | 2 | 15 |
| Signaux | 1 | 8 | 0 | 2 | 0 | 14 |
| Heurtoirs | 17 | 2 | 7 | 0 | 0 | 2 |
| Traversées piétonnes | 0 | 6 | 0 | 0 | 0 | 8 |
| Croisements de voies | 0 | 3 | 0 | 0 | 0 | 0 |

Ponts : 50 tronçons, tunnels : 6 tronçons dans OpenStreetMap. Principaux tunnels : deux de 514 et 968 m et un de 966 m sur Boulogne-Ville – Calais (Boulogne), un tunnel désaffecté de 1,85 km au Portel (identifiant OSM 95918616). Viaducs, murs de soutènement, talus, tranchées, caténaires et poteaux : pas de donnée dans les sources actuelles, à rechercher sur photos (Street View) et IGN.

## Voies désaffectées et abandonnées dans les six communes (OpenStreetMap)

Statut de toutes les lignes ci-dessous : documenté (OpenStreetMap seul, plus l'IGN « non exploité » là où il coïncide). Aucune n'est dans le jeu. Rien n'est identifié historiquement tant que les cartes anciennes ne sont pas consultées.

| Commune | Identifiant OSM | Statut | Type | Longueur | Départ (x, z) | Note |
|---|---|---|---|---|---|---|
| Boulogne-sur-Mer | 942590657 | abandonnée | voie | 1477 m | -1826.9, 612.5 |  |
| Boulogne-sur-Mer | 95941545 | désaffectée | voie | 967 m | -67.9, 1468.6 |  |
| Boulogne-sur-Mer | 1191944525 | désaffectée | voie | 278 m | -401.8, 559 |  |
| Le Portel | 95918616 | désaffectée | tunnel | 1851 m | -400.2, 2071.2 |  |
| Le Portel | 95918634 | désaffectée | spur | 1102 m | -1315.3, -194.9 |  |
| Le Portel | 630760874 | désaffectée | voie | 1091 m | -2268.2, 788.2 |  |
| Le Portel | 630760869 | désaffectée | voie | 1066 m | -2288.3, 766.3 |  |
| Le Portel | 630760870 | désaffectée | voie | 1040 m | -2098.1, -245.1 |  |
| Le Portel | 95918617 | désaffectée | voie | 1024 m | -2325.9, 724.5 |  |
| Le Portel | 95918641 | désaffectée | spur | 878 m | -1857.1, 691.9 |  |
| Le Portel | 403309590 | désaffectée | voie | 834 m | -2262.9, 794 |  |
| Le Portel | 95918636 | désaffectée | spur | 791 m | -1856.2, 762.6 |  |
| Le Portel | 95918619 | désaffectée | voie | 787 m | -2355, 98.4 |  |
| Le Portel | 95918638 | désaffectée | spur | 784 m | -1842.6, 641 |  |
| Le Portel | 95918621 | désaffectée | spur | 766 m | -1633.3, -24.2 |  |
| Le Portel | 95918637 | désaffectée | spur | 752 m | -1859.6, 726 |  |
| Le Portel | 95918627 | désaffectée | spur | 691 m | -1862.8, 661.7 |  |
| Le Portel | 95918633 | désaffectée | spur | 649 m | -1628.8, -7.4 |  |
| Le Portel | 711096858 | désaffectée | spur | 622 m | -1826.9, 612.5 |  |
| Le Portel | 95918626 | désaffectée | spur | 619 m | -1661.6, 74.3 |  |
| Le Portel | 630637891 | désaffectée | voie | 612 m | -2397, 645.7 |  |
| Le Portel | 815400258 | désaffectée | spur | 473 m | -1828.8, 885.5 | Raccordement d'Outreau-poste 1 à l'hoverport |
| Le Portel | 95918623 | désaffectée | spur | 401 m | -1807.5, 391.6 |  |
| Le Portel | 779285999 | désaffectée | voie | 283 m | -2027.3, 1213.4 | Ancien quai ferroviaire |
| Le Portel | 95918625 | désaffectée | voie | 219 m | -2350, 697.7 |  |
| Le Portel | 630637888 | désaffectée | voie | 211 m | -2365.8, 680.4 |  |
| Le Portel | 1461846117 | désaffectée | voie | 168 m | -1851.7, 782.2 |  |
| Le Portel | 95918612 | désaffectée | voie | 89 m | -1656.9, 63.3 |  |
| Le Portel | 95918645 | désaffectée | voie | 60 m | -1517.9, -108.1 |  |
| Le Portel | 95918640 | désaffectée | voie | 38 m | -1532.9, -101.1 |  |
| Outreau | 630767404 | désaffectée | voie | 674 m | -107.9, 1688.3 |  |
| Outreau | 95941671 | désaffectée | voie | 607 m | -67.9, 1468.6 |  |
| Outreau | 96811605 | désaffectée | voie | 602 m | -46.8, 2072.4 |  |
| Outreau | 290642898 | désaffectée | voie | 501 m | 21.3, 2066.7 |  |
| Outreau | 632135315 | désaffectée | yard | 426 m | -66.7, 2198.9 |  |
| Outreau | 1555057750 | désaffectée | voie | 158 m | 18.6, 2384 |  |
| Outreau | 632135318 | désaffectée | voie | 155 m | -164.6, 1986.2 |  |
| Outreau | 632135309 | désaffectée | voie | 121 m | -71.9, 2142.9 |  |
| Outreau | 632135304 | désaffectée | voie | 118 m | -134.1, 1626.3 |  |
| Outreau | 632135325 | désaffectée | yard | 74 m | 17.8, 2105.6 |  |
| Outreau | 632135311 | désaffectée | tunnel | 53 m | -68.4, 2263.9 |  |
| Outreau | 630767405 | désaffectée | voie | 37 m | -47.4, 2031.9 |  |
| Outreau | 632135314 | désaffectée | voie | 37 m | -76, 2316.8 |  |
| Outreau | 1079819720 | désaffectée | voie | 30 m | -63.7, 1541.2 |  |
| Outreau | 1555057749 | désaffectée | voie | 28 m | 18.6, 2384 |  |
| Outreau | 632135322 | désaffectée | voie | 26 m | -71.6, 2174.6 |  |
| Outreau | 632135320 | désaffectée | voie | 23 m | -78, 2172.4 |  |
| Outreau | 632135323 | désaffectée | voie | 14 m | -70.8, 2157.3 |  |
| Wimereux | 268318056 | abandonnée | voie | 3270 m | 2469.4, -8995.7 |  |
| Wimereux | 268465465 | abandonnée | voie | 2215 m | 414.1, -6884.5 |  |
| Wimereux | 268465455 | abandonnée | voie | 286 m | 1846.2, -6354.6 |  |

## Zones à rechercher en priorité

- Le Portel : réseau désaffecté de 18 km environ (faisceau d'embranchements, tunnel de 1,85 km) : identifier la ligne d'origine, la date de fermeture et ce qui est encore visible.
- Outreau : faisceau désaffecté et voies de service ; un tronçon OSM porte le nom « Raccordement d'Outreau-poste 1 à l'hoverport » (nom repris d'OpenStreetMap, non vérifié ailleurs).
- Wimereux : trois voies abandonnées de 3,3 km, 2,2 km et 0,3 km au nord (hors de la ligne Boulogne–Calais), sans nom : ancienne ligne à identifier.
- Boulogne-sur-Mer : voie abandonnée de 1,5 km à l'ouest de la gare, installations de la gare (faisceau de 46 aiguillages).
- Saint-Martin-Boulogne : confirmer l'absence de voie (cartes anciennes).
- Port de Boulogne : voies portuaires et usines (presque rien dans les sources actuelles, à chercher dans les cartes anciennes).

## Plan de reconstruction proposé (rien commencé)

1. Ligne principale en service : poser les aiguillages, quais, passages à niveau, ponts et gares de la ligne Boulogne–Calais et Boulogne–Longueau (données déjà disponibles).
2. Faisceau de Boulogne-Ville et aire de triage (voies de service et de garage).
3. Voies désaffectées du Portel et d'Outreau, dessinées comme « traces » (ballast envahi, pas de rails actifs), après comparaison aux photos.
4. Anciennes lignes de Wimereux, après identification.

À valider avec toi avant de modifier le jeu.
