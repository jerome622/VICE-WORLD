# Grand chantier : audit général de Boulogne (08/12/2026)

Aucun fichier du jeu modifié. Ajouts : ces documents et `audit-captures/`.
Voir aussi : INVENTAIRE-314-SECTEURS.csv, SOURCES-DONNEES.md, ANOMALIES-ET-MANQUES.md, PLAN-RECONSTRUCTION.md.

## Verdict
La carte est **géométriquement solide** (emprises, hauteurs, tracés, relief) et **visuellement inventée**. Aucun secteur ne peut
être déclaré validé.

## Chiffres vérifiés (relus dans `public/data/boulogne`)
| Élément | Nombre |
|---|---|
| Secteurs 500 × 500 m | 314 (49 sans bâtiment, 97 avec 1 à 14) |
| Bâtiments | 41 413 (97 sans hauteur) |
| … matériau des murs / du toit connu | 26 834 (65 %) |
| … année connue | 25 370 (61 %) |
| … nombre d'étages connu | 29 403 (71 %) |
| … hauteur de faîtage | 38 309 (93 %) |
| Tronçons de route | 8 625 |
| Commerces OSM / équipements nommés | 624 / 640 |
| Monuments modélisés à la main | 10 types, sur 5 secteurs |

Secteurs touchant chaque commune (un secteur peut en toucher plusieurs) : Boulogne 51, Saint-Martin 80, Outreau 45,
Le Portel 38, Wimille 123, Wimereux 56.

## Origine de ce que l'on voit
| Origine | Éléments |
|---|---|
| IGN officiel | emprises et hauteurs des bâtiments, routes, relief (pas de 5 m), eau, sable, rochers, quais, végétation, parkings |
| OpenStreetMap | lampadaires (2 162), passages, abribus, bancs, noms de rues, commerces et équipements, remparts, pontons, digues |
| Généré par règles | façades, fenêtres, portes, toits, trottoirs, marquages, arbres des zones boisées, voitures garées |
| Modélisé à la main | monuments (`src/boulogne/monuments.ts`) |
| Approximatif | volumes des monuments, Nausicaá (ressemblance faible), château, portes |
| Inventé faute de données | 6 013 lampadaires, 649 bateaux, 925 bornes, 2 531 défenses de quai, couleurs, vitrines, forme des objets |

## Le moteur (`src/boulogne`)
`main.ts` chargement et déchargement par secteur ; `hd.ts` construction d'un secteur ; `batiments.ts` façades et toits par
familles ; `rues.ts` chaussées et trottoirs ; `amenagements.ts` mobilier et collisions ; `urbain.ts` données OSM ;
`monde.ts` sol et collisions entre secteurs ; `monuments.ts`, `nature.ts`, `bords.ts` ; `jeu.ts`, `voitures.ts`.
À préserver : streaming, niveaux de détail, instanciation, 4 qualités graphiques.

## Contrôle visuel réellement fait aujourd'hui
13 vues au sol, une par lieu (`audit-captures/planche1.jpg`, `planche2.jpg`). « digue » = digue Carnot de Boulogne, pas Wimereux.
Constats : pelouse verte à la place de places, parvis, trottoirs et zones industrielles ; fenêtres et vitrines en rectangles
noirs ; mêmes façades répétées ; mêmes fissures et plaques d'égout partout ; parkings avec voitures identiques en rangs.
**Non comparé à des photos réelles.** La phase 8 avait vu les 314 secteurs en vignettes seulement.

## À inspecter encore (jamais jugé de près)
Remparts et portes, Nausicaá de face, plage de Boulogne, front de mer de Wimereux, plage du Portel, phare d'Alprech, colonne,
gare, zones commerciales de Saint-Martin, Capécure intérieur, quartiers pavillonnaires, campagne de Wimille.

## Performances (reprises de la phase 9.1, **non remesurées**)
RTX 3050, 1080p, à pied / en voiture : Faible 228/220, Moyen 155/185, Élevé 107/122, Ultra 56/66 images/s.
Mémoire graphique 0,5 à 3,7 Go, jusqu'à 4,8 Go après plusieurs déplacements (sur 8 Go). Budget : rester en Moyen au-dessus
de 100 images/s et sous 5 Go.

## Limites de l'audit
Le niveau de fidélité par secteur est une règle sur les données, pas un jugement à l'œil. Le « quartier » est le nom IGN le plus
proche du centre du secteur (parfois une simple résidence ; colonne de distance fournie). Collisions et conduite non rejouées.
Défauts routiers repris de `tools/boulogne/analyser.mjs`, mais seuls les lieux listés en détail sont reportés par secteur.
Les couches IGN « non intégrées » sont comptées au centre de chaque objet.
