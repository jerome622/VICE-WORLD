# Place de la Résistance : jardin du beffroi et raccords (09/12/2026)

Lien Firefox : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=631&z=74&cap=-1.57 (jardin) ; place : x=606&z=52&cap=0.45. `&place=non` = ancienne version.
Sauvegarde avant : F:\VICE-WORLD-sauvegarde-avant-jardin-20261209. Rien envoyé sur GitHub. Non validé.

## Sources réellement ouvertes
Google Maps satellite (2026) ; Street View août 2020 (4 vues du jardin) et juin 2025 (vues de la place) ; photo aérienne IGN 2021 (jardin dans l'ombre, éclaircie) ; photos Wikimedia déjà en local. Google Images : NON consulté. PDF de l'Inventaire : bloqué par page anti-robot, non lu.
## Confirmé (Street View)
Jardin allongé le long d'une grille de fer noir d'environ 1 m, entre la place et la tour du beffroi ; massif dense de plantes mêlées (vert, rose, orange, jaune) avec un peu de pelouse ; grands bacs verts à hortensias roses côté pavés ; large trottoir de dalles devant la grille ; parking de la mairie en enrobé au nord.
## Estimé
Contour du jardin (environ 1 m), nature et répartition exactes des plantes, hauteur du massif (16 cm), positions des deux bacs, barrière blanche et rouge du parking mairie non reproduite (position non établie).
## Construit
- Jardin : pelouse, massif de touffes de plantes colorées (aléatoire fixe), arbustes contre la tour, bordure basse, grille (poteaux, lisses, barreaux) avec collisions, 2 bacs à hortensias.
- Trottoir large de dalles entre la place et la grille, au même niveau que celui de l'est (10 cm), praticable.
- Nouvelle matière `trottoir_chaud` (dalles gris-rose) : trottoirs de la place ET trottoirs automatiques voisins (raccords sud-ouest et nord-ouest) pour supprimer le contraste bleu-blanc contre les pavés chauds.
- Rien supprimé : palais, 650, 431/432, pavés, places, tente, pots, palmiers inchangés.
## Contrôles
Captures avant/après (6 caméras) : docs/place-resistance/jd-cmp-0..5.jpg ; nuit : jd-nuit.jpg. tsc OK, 11 tests OK. Marche à pied le long du jardin, jour et nuit, aller-retour : 0 saut, 0 chute, 0 erreur. Aucun test de conduite (demande de l'utilisateur).
## Reste
Raccords : petits bouts de trottoir en pointe à la sortie sud-ouest, trottoir étroit nord-ouest encore un peu pointu ; plantes en blocs colorés (pas d'arrondi possible avec les objets du jeu) ; les pots restent noirs (objets ronds mal éclairés).
