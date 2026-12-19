# Enceinte énergétique autour de la carte (19-20/12/2026)

Mur lumineux de 14 m de haut autour de la carte : 3 686 piliers tous les 16 m (58,98 km), panneau hexagonal translucide cyan entre les piliers. Rien de ce qui suit n'a été jugé en vrai par une conduite : tout est vérifié par captures (carte graphique, navigateur sans fenêtre).

## Ce qui est dans le jeu
- Code : `src/enceinte/` (`enceinte.ts` matériaux, `mur.ts` placement et boucle, `rogner.ts` retrait de l'extérieur, `proto.ts` + `enceinte-proto.html` page d'essai). `main.ts` ne contient que deux lignes : l'import et `createEnceinte(scene, camera)`.
- Données : `public/data/boulogne/enceinte.json` (tracé, 3 686 points : x, altitude du sol, z), `enceinte-decalages.json` (42 piliers glissés le long du mur pour que leurs patins ne recouvrent pas une chaussée, marge 1,2 m ; `&decalages=0` les annule).
- Modèles : `public/models/enceinte/` (pilier terrestre en 3 niveaux de détail, pilier marin à patins en 3 niveaux ; pilier d'origine `pylone-orig.glb`). Piliers instanciés (6 maillages instanciés), portées 60 / 220 / 1 600 m, morceaux de panneau masqués au-delà de 2 700 m, aucune lumière individuelle.

## Adresse (`boulogne.html?boulogne=1&...`)
- `&enceinte=portion` (défaut) : deux tronçons d'essai (pointe sud en mer, nord-est en relief).
- `&enceinte=tout` : les 59 km. **Aperçu seulement : l'activation permanente n'est pas validée.**
- `&enceinte=0` : aucune enceinte. `&enceinte=<premier>:<nombre>` : un tronçon (300 piliers au plus).
- `&exterieur=1` : en mode `tout`, remet l'extérieur visible (comparaison avec l'ancien rendu).

## Rendu (finition du 19/12)
- Panneau : deux couches d'hexagones décalées (profondeur), traits assez épais pour rester lisibles, voiles verticaux, impulsion d'énergie le long du mur, étincelles, filet lumineux à chaque pilier, bords haut et bas brillants.
- Jour : une couche de « verre teinté » multiplicative sous le panneau évite l'effet blanc délavé devant le ciel clair. Nuit : cyan plus intense sans surexposition.
- Piliers : lueur au sol instanciée (même matrices que les faisceaux) pour les relier au panneau.
- Sous le sol, le panneau continue (même mur hexagonal, bord lumineux tout en bas). En mode `tout`, il descend jusqu'au niveau de la mer ; sinon 10 m.

## Extérieur retiré (mode `tout`, `rogner.ts`)
Tout ce qui est derrière le mur est retiré à chaque chargement, **rien n'est effacé sur le disque** :
- terrain lointain (« horizon », jusqu'à 3 km au-delà du mur) découpé sur le tracé ;
- mer : le plan de 6 km de `main.ts` suit la caméra, il est remplacé par une surface fixe qui épouse le tracé (même matériau) ;
- secteurs réels : chaque morceau est gardé (dedans), caché (entièrement dehors) ou découpé au mètre près (test exact contre le segment de mur le plus proche, subdivision jusqu'à 0,7 m). Les objets instanciés (arbres, mobilier) ne sont pas retirés dehors.
- De jour, l'extérieur sous le mur est blanc (le ciel) puisqu'il n'y a plus rien derrière.

## Défauts corrigés en route (pour mémoire)
- « Lignes noires » au pied du mur : pixels invalides (`pow` d'un nombre hors 0..1, carré d'un nombre négatif) au bord des bandes de lueur, pas le terrain. Corrigé par `clamp` et de vrais carrés.
- Coupure entre le pilier 3685 et le pilier 0 en mode `tout` : N+1 piliers et dédoublonnage.
- « Barre blanche » après retrait de l'extérieur : c'était le bas du mur (sous le sol), éclairé en blanc à fond. Corrigé comme ci-dessus.

## Non vérifié
Images par seconde (aucune mesure faite), tour complet des 59 km (quelques dizaines de vues seulement), rendu sans carte graphique dédiée, autres navigateurs, arbres et mobilier posés dehors, licence du pilier (modèle généré par IA, licence non confirmée).
Sauvegardes d'avant chaque étape : fichiers `*.avant-*` à côté du code (non versionnés).
