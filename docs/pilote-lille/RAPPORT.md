# Pilote rue de Lille (08/12/2026). Diagnostic seul, jeu non modifié

## 1. Périmètre
Toute la voie nommée « Rue de Lille » (environ 240 m ; partie sud-ouest piétonne, partie nord-est ouverte aux voitures).
60 numéros officiels, 44 bâtiments du jeu : voir `PERIMETRE.md`. L'impasse de la Rue de Lille est exclue.
Côté nord-ouest = numéros impairs (surtout), côté sud-est = pairs. Les données du jeu n'ont pas d'identifiant IGN.

## 2 et 3. Photos
28 images Wikimedia trouvées : 12 montrent la rue, 14 la basilique ou la fontaine, 2 hors sujet. Panoramax : aucune.
**0 photo de façade prise de face**, donc **0 utilisable telle quelle comme texture**. Détail et licences : `SOURCES.md`.
Aperçus téléchargés dans `photos/` (hors du jeu) ; planche : `apercu-photos.jpg`.

## Points de vue (`poses.json`, comparaisons `jeu/compare-*.jpg`)
Position calculée d'après la focale de l'appareil et la taille apparente de la coupole (modèle du jeu : estimation).
| Photo | Résultat |
|---|---|
| 10 | bon alignement (dôme, axe de rue) ; haut et bas coupés (champ du jeu plus étroit) |
| 22 | bon alignement ; focale supposée (inconnue) |
| 03 | approximatif : dôme décalé, ne prouve pas l'identité d'une façade |
| 23 | **échec** : la caméra calculée tombe dans un bâtiment. `compare-23.jpg` n'est pas une preuve |
Précision de position non mesurée ; une erreur de quelques mètres décale d'une à deux façades.

## 5. Fiches (6 façades reconnaissables)
Temps : non chronométré fiche par fiche (voir 6).

### A. Le Délice du Palais, n° 46 (bâtiment 1204/161)
Photo 22 (auteur et licence dans SOURCES.md), capture `jeu/compare-22.jpg` (à droite).
| Confirmé | Estimé | Inconnu |
|---|---|---|
| enseigne et store brun, nom identique dans OSM ; enseigne en forme de baguette à côté | numéro 46 (par OSM) | façade complète, étages, toit, date de la photo à vérifier |

Jeu : vitrines noires, brique rouge, ni store ni enseigne. Question : le commerce existe-t-il toujours ?

### B. La Petite Auberge (côté nord-ouest, numéro inconnu)
Photo 22, `jeu/compare-22.jpg` (à gauche).
| Confirmé | Estimé | Inconnu |
|---|---|---|
| moellons gris au 1er bâtiment, enduit blanc au voisin, stores jaunes, bandeau vert, fenêtres cintrées, jardinières, terrasse | situé entre les n° 43 et 55 | numéro, bâtiment du jeu, toit |

Jeu : grand mur sans fenêtre et enseigne « Tazka ». Questions : quel numéro ? « Tazka » a-t-il remplacé l'auberge ?

### C. Immeuble d'angle en pierre devant la basilique (bâtiment probable 1204/184)
Photos 22 et 9, `jeu/compare-22.jpg` (au centre).
| Confirmé | Estimé | Inconnu |
|---|---|---|
| pierre brun-gris à chaînages clairs, pan coupé, toit d'ardoise à lucarnes | rez-de-chaussée + 2 étages + combles ; identifiant | usage actuel |

Jeu : volume et pan coupé bien placés, mais brique rouge. La forme est bonne, la matière est fausse.

### D. La Poivrière, n° 15-17 (bâtiment 1203/867)
Photo 23 (enseigne agrandie : `jeu/enseignes-23.jpg`). Pas de vue comparable (photo 23 non reproduite).
| Confirmé | Estimé | Inconnu |
|---|---|---|
| enseigne bordeaux « Restaurant La Poivrière » dans la rue, côté gauche | numéro (OSM), façade en pierre et store rouge juste à côté | couleur et ouvertures exactes de SA façade |

Jeu (vu dans `compare-10.jpg`) : crépi bleu-gris, bandeau blanc. Aucune photo vue ne confirme ce bleu.

### E. Pharmacie d'angle, bas de la rue (bâtiment probable 1203/878)
Photo 23. Pas de vue comparable.
| Confirmé | Estimé | Inconnu |
|---|---|---|
| enduit gris-beige, chaînage d'angle clair, fenêtres blanches à garde-corps, croix verte, stores noirs et blancs | identifiant ; 3 étages au-dessus du commerce | toit complet |

Question : la croix des photos 3 et 10 est de l'autre côté : deux pharmacies, ou déménagement ?

### F. Minirêves, n° 2 (bâtiment 1203/276)
Photo 23. Pas de vue comparable.
| Confirmé | Estimé | Inconnu |
|---|---|---|
| enseigne « Minirêves cadeaux-bijoux » côté droit, store bleu | numéro (OSM) | presque toute la façade (cachée par le lampadaire et le store) |

## Écarts généraux (photos 10 et 22)
Réel : pierre et enduits clairs ou gris, sol d'un seul niveau avec bandes de briques rouges, stores, étals, fanions, coupole gris clair.
Jeu : brique rouge presque partout, trottoirs surélevés, fenêtres identiques, coupole bleu foncé et moins détaillée.

## Faisabilité des photos en texture
Démontré : des photos sous licence libre existent ; deux points de vue se superposent au jeu.
Non démontré, à tester : poser une image par façade dans le moteur (les façades sont générées par familles dans
`batiments.ts`, il faudrait un panneau par façade), poids et fluidité, rendu.
Limites : vues rasantes (déformation, flou après redressement), étals, stores et passants devant les rez-de-chaussée,
éclairage figé, saisons et années différentes. CC BY-SA : attribution obligatoire, texture dérivée sous la même licence.

## 6. Temps
Collecte, positionnement, captures et rédaction par l'assistant : environ 8 à 10 minutes d'horloge au total, soit environ
1,5 minute par fiche en moyenne (**non chronométré par fiche**). Ne comprend ni modélisation ni préparation de texture :
**le temps par façade à construire reste inconnu**.

## 7. Recommandation (rue de Lille seulement)
1. Ne pas coller les photos actuelles sur les façades.
2. Photographier chaque façade de face (44 bâtiments), numéro visible, par temps couvert, sans zoom.
3. Possible sans nouvelle photo, après accord et sauvegarde : retirer les trottoirs surélevés, ajouter les bandes de briques,
   remplacer la brique rouge là où une photo montre pierre ou enduit.

## 8. Fichiers du jeu
`src/`, `public/`, `boulogne.html`, `index.html` : aucun fichier modifié. Serveur non redémarré.
Ajouts : `docs/pilote-lille/` ; scripts `lille-*.mjs`, `lille-planche.py`, `p23.mjs` et profil `profil-lille` dans F:\VICE-WORLD-tests.
