# Plan de reconstruction (à valider avant tout travail)

## Principe
D'abord les **règles et les données** (elles améliorent les 314 secteurs d'un coup), ensuite le **fait main** lieu par lieu.
Chaque phase : sauvegarde, secteur témoin, mesure de fluidité, ton essai, puis généralisation.
Réaliste : une ville entière « comme en vrai » à la main est hors de portée ; viser la fidélité forte sur 15 secteurs (P1),
bonne sur 48 (P2), crédible ailleurs.

## Phases, dans l'ordre
| N° | Phase | Contenu | Portée | Validé quand |
|---|---|---|---|---|
| 1 | Le sol | pavés, trottoirs, places, béton portuaire, parkings, pelouse seulement où il y en a (BD ORTHO + OSM) | 314 | plus de pelouse à tort sur 20 points contrôlés |
| 2 | Relief et toits LiDAR HD | essai sur la Haute-Ville : toits réels, talus, ponts, quais ; mesure du poids | témoin puis P1-P2 | toits reconnaissables, écarts route/relief réduits, budget tenu |
| 3 | Façades du Nord | fenêtres avec vitres et reflets, familles brique, reconstruction d'après-guerre, villas de Wimereux, pavillons, hangars ; vitrines avec contenu et enseignes | 314 | comparaison avec photos Panoramax sur 10 rues |
| 4 | Ce qui manque | voie ferrée et gare, haies, cimetières, stades, clochers, châteaux d'eau, écoles et mairies, parcs | 314 | chaque catégorie présente à sa place sur échantillon |
| 5 | Haute-Ville et centre | monuments refaits, places, rues commerçantes, une façade par bâtiment sur les axes | P1 | ton avis rue par rue |
| 6 | Port, Nausicaá, plage, digues | grues, quais, criée, ferry, bâtiment de Nausicaá d'après tes photos | P1 | ton avis |
| 7 | Les cinq autres communes | centres, front de mer de Wimereux et du Portel, phare, colonne, zones commerciales | P2 | ton avis par commune |
| 8 | Vie et finitions | circulation, piétons, ambiance, nuit | partout | fluidité tenue |

## Priorités
Colonne `priorite` de l'inventaire : P1 = 15 secteurs (centre, Haute-Ville, port, monuments), P2 = 48 (au moins 250 bâtiments ou
8 commerces), P3 = 50 (au moins 60 bâtiments), P4 = 201.

## Suivi (colonne `statut`)
À faire · En cours · À vérifier · Validé · Bloqué. Tous les secteurs sont aujourd'hui « À vérifier ».

## Critères pour « Validé » (tous)
1. Sol correct (nature et limites). 2. Aucun bâtiment manquant ou flottant sur 10 points. 3. Toits et matériaux cohérents avec une
photo de référence. 4. Équipements et commerces principaux présents et nommés. 5. Rues praticables à pied et en voiture.
6. Aucune route décalée de plus de 1 m du sol hors pont. 7. En qualité Moyen, plus de 100 images/s et moins de 5 Go.
8. Vu et accepté par toi dans le jeu.

## Ce qu'il me faut de toi
La validation du plan ; la liste de tes 10 lieux les plus importants ; si possible des photos prises par toi (Haute-Ville, port, Nausicaá).
