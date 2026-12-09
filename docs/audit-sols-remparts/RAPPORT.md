# Audit des sols des remparts (09/12/2026). Aucun sol modifié.

## Périmètre
Enveloppe des remparts élargie de 12 m : 4 secteurs inspectés en partie (1203_14140, 1203_14141, 1204_14140, 1204_14141),
environ 21 400 m² de sol dessiné. Les autres secteurs n'ont pas été touchés.

## Méthode
Les rues et le pavage du pilote sont fabriqués avec le code du jeu puis mesurés (`audit.mjs`), et le terrain du jeu est
comparé au terrain laser IGN LiDAR HD à 0,5 m. 187 zones en défaut (type + rue) : voir `INVENTAIRE.md`, carte
`carte-anomalies.png`, photos du jeu `planche-1.jpg` à `planche-3.jpg`. Décalage d'altitude jeu / laser : 5,5 cm, retiré.

## Causes (par ordre de priorité)
1. Maillage des rues : bandes droites posées sur un terrain en triangles. Elles s'enfoncent ou flottent (jusqu'à 60 cm,
   limite de la mesure) et se superposent aux carrefours. Pire endroit visible : x 888 z 18 (sol en morceaux).
2. Relief trop grossier : une altitude tous les 5 m. En ville, 95 % des écarts sont sous 14 cm avec 5 m ; ils passeraient
   sous 7 cm avec 2,5 m et sous 2 cm avec 1 m (calcul sur le laser, non essayé dans le jeu).
3. Remparts : cette grille transforme les murs verticaux en pentes (écarts jusqu'à 8,8 m, terrain qui traverse les chemins).
4. Trottoirs automatiques de 17 cm collés aux façades, surtout en ville (rues Saint-Jean, Saint-Martin, de l'Oratoire).
5. Hauteur de marche calculée à part du dessin : pieds et roues décalés, jusqu'à 8 m près d'un passage surélevé.

Hors cause : les raccords entre secteurs sont bons (écart maximal 8 mm). L'escalier présent dans les données n'est pas dessiné.

## Plan de correction proposé (à valider)
1. Découper rues, trottoirs et carrefours selon les triangles du terrain, sans recouvrement, et marcher sur ces surfaces.
2. Relief à 1 m dans les remparts seulement, avec raccord au relief à 5 m autour ; mesurer le coût en images par seconde.
3. Remparts : terrain coupé au droit des murs, chemins de ronde à leur vraie hauteur, escaliers.
4. Trottoirs : vérifier sur photos, rue par rue, lesquelles sont de plain-pied.
Commencer par une seule rue pilote, comparer avant et après, puis étendre.

## Limites
- 23 endroits photographiés, pas les 187 ; certaines photos sont gênées par la végétation ou un mur.
- Les seuils (8, 27, 30 cm) sont des choix ; les bordures voulues comptent dans « marches ».
- Terrain sous les bâtiments, portes une par une, places hors rues et décor des monuments : non contrôlés.
- Pas d'essai à la main. La capture citée dans la demande n'a pas été jointe.
