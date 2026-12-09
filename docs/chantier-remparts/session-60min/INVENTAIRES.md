# Réconciliation exacte des chiffres (09/12/2026, calculée sur les fichiers du projet)
- 519 : bâtiments de `facades/inventaire.json`.
- 43 : fiches de façades présentes dans `FICHES` (facades-donnees.ts), 0 hors inventaire.
- 5 : bâtiments du lot 1 de la rue de Lille (`LOT1` dans lille-lot1.ts : index 161, 184, 194, 196, 521 du secteur 1204_14141). Aucun n'est aussi dans `FICHES`.
- 48 = 43 + 5 : bâtiments avec une façade propre dans le code. C'est le chiffre « 48 fiches » du premier superviseur, il est exact.
- 44 : lignes de `facades/BATIMENTS-CORRIGES.md` (44 identifiants distincts) = les 43 de `FICHES` + le n° 1 du parvis (index 196), qui est dans LOT1. Les 4 autres bâtiments de LOT1 (161, 184, 194, 521, rue de Lille pilote) ne figurent pas dans ce tableau : d'où 48 − 44 = 4. Aucune contradiction.
- 471 = 519 − 48 : bâtiments sans façade propre. Le « 475 » du plan vient de 519 − 44 et ignore les 4 de la rue de Lille déjà faits.
- 462 : lignes de `facades/SANS-PHOTO.md` (462 distincts, aucun n'est dans les 48). 471 − 462 = 9 bâtiments de l'inventaire hors de cette liste : le château comtal (1204_14141/661), la basilique (699), et 7 autres sans explication écrite : 1203_14141/654 (place de la Résistance), 949 (place Godefroy), 950 (rue de la Providence), 1204_14141/697 (rue du Château), 698 (enclos de l'Évêché), 706 et 707 (rue de Lille). À vérifier (probablement annexes ou volumes sans façade).
- 461 : total erroné de LISTE-PHOTOS-A-PRENDRE.md : il omet le n° 26 rue d'Aumont (hauteur IGN « None »). Total exact : 462 (correction ajoutée dans ce fichier).
Les chiffres ne sont pas fusionnés : 519 = 48 + 462 + 9.

## Correction (même session)
Les 9 bâtiments hors de SANS-PHOTO sont exactement les 9 de l'inventaire marqués `monument: true` : tribunal judiciaire (654), tour ou donjon n° 7 place Godefroy (949, probablement le beffroi), 950 (rue de la Providence n° 1, 12,3 m, même hauteur que 949), château comtal (661) et 5 éléments de la basilique (697, 698, 699, 706, 707). Ils sont dessinés par `monuments.ts`, pas par les fiches de façade : l'exclusion est voulue, pas un oubli. Bilan exact : 519 = 48 (façade propre) + 462 (sans photo exploitable) + 9 (monuments).
Doute non levé : 950 est marqué monument sans nom ni usage clair (« Commercial et services », 12,3 m) ; son statut de monument est à vérifier.

## Photo 19 (« house 11 Place de la Résistance »)
Le nom du fichier donne le n° 11. Dans l'inventaire, le n° 11 de la place de la Résistance existe deux fois : index 447 (9,3 m, sans étages) et 449 (10,9 m, 3 étages). Le bâtiment 461 (n° 9, 14,1 m, 5 étages), auquel le lot de façades avait associé cette photo, ressemble plus à la photo (rez-de-chaussée + 3 étages + lucarne) que 449. Conflit de numéro non résolu : association NON certaine, aucune fiche créée.
