# Journal de l'agent sols (09/12/2026)

Départ : types et 11 tests réussis. Sauvegarde : `sauvegardes/depart/`. Mesure : `mesure.mjs` (tout le périmètre,
points tous les 0,5 m), `mesure-avant2.txt` = état avant le chantier (`&remparts=non`). `mesure-avant.txt` est fausse
(relief voisin non prêté), à ne pas utiliser.

## Lot 1 (04 h 20) : méthode de la rue de Lille étendue à tout le périmètre
Fichiers : `lille.ts` (`pilotAt`, `wallsAt`), `sol.ts`, `rues.ts`, `data.ts` (`beside` = liste), `main.ts` (relief des
3 secteurs voisins prêté), `docs/pilote-sols-lille/mesure.mjs` (adapté à la liste).
La bordure basse de 3 cm reste limitée à la rue de Lille (seule vue en photo). Voies croisées : 0, 3 ou 6 mm dessous.
Fiabilité : géométrie calculée sur le relief du jeu (inchangé).
test-rues rouge à 04 h 20 (allée 8 mm trop basse) : corrigé (niveaux de 3 mm au lieu de 4).

## Lot 2 (04 h 27) : chaussée blanche la nuit
Cause trouvée : `rues.ts` demande les matières `pave_gres` (chaussées relevées en pavés) et `paves` (certains trottoirs),
qui n'existent pas dans `hd.ts`. Le moteur les dessine alors en blanc uni, sans éclairage, donc lumineux la nuit.
Correction dans les remparts seulement (`sol.ts`) : `pave_gres` → pavés `pave_lille`, `paves` → `trottoir`.
Présence de pavés : relevé existant (`sols4.json`), PROBABLE ; teinte ESTIMÉE.
**Hors périmètre, non corrigé (pour le coordinateur)** : le même défaut existe partout ailleurs où ces deux matières sont
demandées, ainsi que la couronne pavée du rond-point (`gambetta.ts`). La vraie correction est d'ajouter les deux
matières dans `hd.ts`.

## Lot 3 (04 h 30) : poteaux
Dans les remparts, toutes les voies concernées font 4,5 m ou moins : plus de mobilier automatique tous les 14 m
(lampadaires, bancs, poubelles, panneaux de stationnement) ni de potelets de passage. Aucune référence ne les justifiait.
Gardés : panneaux de sens interdit (sens unique IGN) et de passage piéton. Obstacles avec collision : 102 → 20.
Les réverbères qui éclairent (`urbain.ts`) ne sont pas touchés.

## test-rues (04 h 40)
Corrigé et revérifié : types et 11 tests réussis. La ligne de `superviseur/A-CORRIGER-sols.md` peut être fermée.

## Essai en voiture, toutes les chaussées (04 h 42 à 05 h 08), `voiture.mjs`, `voiture-apres.txt`
48 tronçons, pilote automatique qui suit l'axe sans rien éviter (pas un essai à la main) : 34 passent, 8 s'arrêtent
(coins de bâtiments pour Pressy, Godefroy, Ursulines ; obstacles de la devanture reconstruite au bas de la rue de Lille ;
autres à préciser), 6 départs où le robot n'a pas réussi à monter. Roues à 7 cm au plus du sol, sauf Rue du Château
(27 cm, près du pont) et le tronçon 918 ; 56 de la Promenade des Remparts (86 cm, douves).

## Lot 4 (05 h 10) : demandes de l'agent espaces, couleur des pavés
- `amenagements.ts` : 287 arbres mesurés branchés (`arbres.mjs` : 0 sur chaussée, 0 dans un bâtiment ; avant 1 et 1 ;
  `&remparts=non` inchangé).
- `urbain.ts` : murets des remparts en pierre au lieu de brique (PROBABLE, teinte ESTIMÉE).
- `sol.ts` : pavés des remparts en gris froid (photos Commons Saint-Jean et Puits d'Amour, voir
  `commerces/SOURCES.md` pour auteur et licence). Teinte ESTIMÉE.
- Ces photos montrent des bordures hautes rues Saint-Jean et du Puits d'Amour : la bordure de 12 cm y est gardée.
  Elles montrent aussi de vrais potelets noirs le long des trottoirs : non ajoutés (positions non relevées).

## Étude relief, escaliers, chemins de ronde (`etude.mjs`)
- Écart du relief du jeu au laser IGN : en ville, médiane 10 cm, 95 % sous 68 cm ; à moins de 8 m d'un mur, médiane
  48 cm, 95 % sous 6,8 m (la grille de 5 m transforme les murs en pentes). Relief fin non fait : il déplacerait le pied
  des bâtiments et des murs de tous les autres agents.
- Escalier du périmètre (x 604, z 195) : les données descendent de 47 à 45,2 m, le terrain du jeu monte de 46,7 à
  47,5 m. Impossible à dessiner sans creuser le relief : non fait.
- Seulement 7 photos Panoramax dans la Haute-Ville : pas de quoi vérifier les bordures rue par rue.

## Contrôle final (05 h 25)
Types et 11 tests réussis après le dernier changement de code. Vitesse (node, 4 secteurs) : rues 1,3 s -> 1,9 s à fabriquer,
251 636 -> 320 431 triangles de rues (+27 %) ; fps du navigateur non remesurés.
Essai voiture avant/après sur les tronçons en échec (`voiture-avant.txt`, `voiture-apres.txt`, `voiture-apres-2.txt`) :
mêmes arrêts avant et après (Pressy, Godefroy, Providence, Ursulines, Guyale, Saint-Martin = coins de bâtiments ; Aumont
754 248 = poteau fixe ; Rue de Lille 764 10 = rangée d'obstacles de la devanture reconstruite, `lille-lot1.ts`, pas à moi).
Les « PAS MONTÉ » venaient du robot (touche E ratée) ; avec une nouvelle tentative tous démarrent.
Fin du travail sur le code.
