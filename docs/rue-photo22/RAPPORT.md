# Pilote rue de la photo 22 (08/12/2026). NON TERMINÉ, à juger sur images

Référence : photo 22, Gilles Guillamot, CC BY-SA 3.0, 24/11/2013 (état de 2013, commerces actuels non vérifiés).
Aucune autre photo ni source nouvelle. Les images citées dans la demande sont les captures du jeu et cette photo.

## Images (photo / avant / après)
`compare-photo22.jpg` (même point de vue), `compare-generale.jpg`, `compare-face196.jpg`, `compare-face194.jpg`,
`compare-devanture.jpg`, `compare-detail-facade.jpg`, `compare-droite.jpg`.

## Bâtiments (secteur 1204)
184 immeuble d'angle (menuiseries affinées, lanterne ajoutée) ; 196 façade blanche ; 194 façade en pierre ;
161 boulangerie à droite ; 521 pignon gris à horloge.
Non faits : le bâtiment jaune à baies vitrées entre 161 et le pignon, le haut mur en ruine derrière.

## Commerces (2013)
La Petite Auberge (bandeau et chevalet avec le nom, stores, devanture, menus illisibles, terrasse) ;
Le Délice du Palais (store, nom, baguette).

## Éléments de rue
Fanions, deux types de pavés irréguliers, lanterne en fer, terrasse avec collisions.
Non faits : grille au milieu de la rue, sens interdit de la photo, personne assise, descentes d'eau (sauf une).

## Encore approximatif ou faux
- Façades à l'ombre trop bleues et sombres (éclairage du jeu non modifié) : la façade blanche paraît gris-bleu.
- Vitrines : aplats bruns sans intérieur ni reflets. Chaises et tables très simplifiées, moins nombreuses.
- Moellons réguliers, comme de la petite brique. Pavés plus réguliers que les vrais.
- Boulangerie : mur de premier plan trop lisse, porte et colonne non reproduites.
- Lettrage de l'enseigne différent de l'original ; dessin de la maison sur le chevalet absent.
- De loin, ces bâtiments restent des volumes sans fenêtres.
- Dimensions mesurées sur une seule photo calée (précision non mesurée) ; faces cachées et teintes estimées.

## Fichiers
`src/boulogne/lille-lot1.ts`, `hd.ts` (enseignes, collisions, pavés), `lille.ts` (pavés),
`tools/boulogne/test-lille-lot1.mjs` (marges élargies pour stores et fanions).
Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-rue22-20261208`. Comparer : `&lot1=non` (le sol reste le nouveau),
`&lille=non` (tout le pilote).

## Essais
Types et 11 tests Boulogne réussis. À pied : trajet complet. En voiture : blocage à x 771, z 3, identique avec et sans
(défaut antérieur). Un premier réglage de la terrasse bloquait la voiture : corrigé. Aucune erreur d'affichage.
Non vérifié : essai à la main, objets flottants vus sous d'autres angles, secteurs voisins en image.
240 images/s (plafond de la mesure), environ 2 000 triangles de moins qu'avant.
