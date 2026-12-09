# Rue photo 22 : façades remises sur les bons bâtiments (09/12/2026). Pilote NON validé

## Identifiants corrigés (secteur 1204_14141)
- 161 : immeuble de pierre sur toute la façade ; maison jaune retirée. Rez-de-chaussée, store, enseigne et baguette inchangés.
- 521 : maison jaune à bow-window sur ses deux faces sur rue (2,1 m et 5,9 m), baie à cadre rouge, corniche à 6,2 m.
- 518 : pignon gris, horloge et plaque, sur la seule face de 1,3 m tournée vers la photo. Le reste du 518 est inchangé.
- 516 : vérifié, non visible depuis la photo (face partagée avec le 518) ; non modifié.

Vérification des empreintes : `../geometrie/mesure_faces.py` (pignon et horloge tombent sur la face du 518, à 2,4 m ;
corniche et fenêtres jaunes sur les faces du 521).

## Non touché
Aucun bâtiment déplacé. Ruine : code et coordonnées identiques (hauteur des murs du 521 conservée). Rues, pavés, lumière.

## Fichiers
`src/boulogne/lille-lot1.ts` (bakery, yellowHouse, pignon518), `src/boulogne/batiments.ts` (appel de pignon518).

## Comparaisons
`compare-photo22.jpg`, `compare-droite.jpg`, `compare-photo4.jpg`. Avant et après sont pris avec le même point de vue
corrigé (`poses.json` : x 758,9 z 21,1). Point de vue non ajusté pour arranger les façades ; FOV par défaut inchangé.

## Tests
- Types et 11 tests Boulogne réussis, sans modifier un seuil.
- Géométrie des 41 413 bâtiments comparée avant/après (près et loin) : seuls 161, 518 et 521 diffèrent.
- Pilote automatique à pied : trajet complet. En voiture : blocage à x 771,4 z 3,1, identique avec et sans le lot (défaut antérieur).
- Non fait : essai à la main, nuit, mesure des images par seconde.

## Différences restantes
- La ruine n'est pas visible depuis l'angle de la photo.
- Pignon gris plus étroit et plus simple que sur la photo (pas de coude de gouttière ni d'enseigne ronde).
- Maison jaune : la rangée de fenêtres fait un angle marqué, avancée du rez-de-chaussée non reproduite.
- Fenêtres hautes du 161 : au-delà des deux premières travées, répétées sans preuve photo.
- Baguette en grande partie hors cadre ; couleurs plus vives et ciel plus clair que la photo.
