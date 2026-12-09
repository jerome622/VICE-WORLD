# Place de la Résistance : corrections d'après Google Maps (09/12/2026)

Lien Firefox : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=606&z=52&cap=0.45
Ancienne version : ajouter `&place=non`. Sauvegarde avant : F:\VICE-WORLD-sauvegarde-avant-place2-20261209. Rien envoyé sur GitHub. Non validé par l'utilisateur.

## Références réellement consultées
- Google Maps satellite (images 2026) : consulté (docs : F:\VICE-WORLD-tests\place2\sat1.jpg, sat2.jpg).
- Street View : ACCESSIBLE à 5 endroits (juin 2025, un point août 2020) ; un 6e point est resté noir. Vues : F:\VICE-WORLD-tests\place2\sv-*.jpg, sv-planche.jpg.
- IGN BD ORTHO 2021 (10 cm) : base du tracé ; photos Wikimedia du palais.
- PDF de l'Inventaire : NON LU. Le serveur renvoie une page anti-robot (5 Ko de HTML) ; je ne la contourne pas.
## Ce que les références ont montré
- Pavés de granit gris-mauve chaud, plus gros que la texture du jeu (pas gris-bleu).
- Trottoir de l'est en dalles gris-rose avec bordure de granit, environ 2 m (j'avais 1,5 m).
- Places : marquage blanc fin, angles droits ; orientation en épi confirmée sur la photo aérienne zoomée (rangées dos à dos, 7 paires à l'ouest, 7 à l'est, pas environ 2,75 m).
- Terrasse : grande tente blanche à deux pans sur l'IGN 2021 (pas deux ombrelles) ; absente sur Street View de juin 2025 (saisonnière).
- Couronne de 10 pots : vue sur l'IGN 2021 seulement ; Street View ne la montre pas. Gardée, non confirmée.
- Panneau « sens interdit » et lampadaires de l'entrée nord : réels (Street View), gardés.
## Corrections faites (src/boulogne/place.ts, hd.ts, monuments.ts)
- Pavés : teinte chaude, motif 25 % plus gros, légère variation lente de ton.
- Entrée nord : le bord du contour qui longeait la rue faisait un escalier dans les trottoirs ; remplacé par une coupe en travers et un couloir pavé de 12 m (axe de rue ± 5,5 m).
- Entrée ouest : grande bande claire sous le coin du palais supprimée (contour étendu), pavés jusqu'au pied.
- Trottoir est : 2,2 m, dalles gris-rose, bordure.
- Places : deux blocs recalés, pas 2,75 m, 7 paires chacun, traits plus fins ; plus de voiture côté tente ; 3 voitures isolées recalées.
- Terrasse : tente blanche (toit à deux pans, 4 mâts, tables), sans barrière ; ne gêne pas les places ni la circulation.
- Pots : plus bas (45 cm) et gris pierre au lieu de noirs.
- « Ombrelles vertes » : c'étaient les palmiers en bacs du palais (cône plein). Remplacés par des palmes rayonnantes. Seul le feuillage a changé (monuments.ts, palaisJustice) ; le bâtiment, les bacs, positions et collisions sont intacts. À défaire si vous voulez le palais strictement intouché.
## Contrôles
- Captures avant/après, mêmes 6 caméras : docs/place-resistance/pm-cmp-0..5.jpg (palais, accès nord, sud-est, ouest, terrasse, parking de près) ; nuit : pm-nuit.jpg ; palmes : docs/chantier-remparts/visuel-actif/pm-palmes-0.jpg.
- tsc OK, 11 tests OK.
- Marche au clavier : jour, entrée nord → ouest, nuit, &remparts=non : 0 saut, 0 chute, 0 erreur.
- Conduite : tour de la place jour et nuit, 10 points sur 10 ; arrêtée ensuite à la demande de l'utilisateur.
## Encore estimé / non fait
- Tracé des places au mètre près (photo aérienne 2021) ; la présence des voitures varie.
- Tente : position, taille, existence permanente. Pots : nature et existence actuelle.
- Hauteur du trottoir (10 cm). Reste de petites pointes claires de trottoir automatique à la sortie sud-ouest et un trottoir étroit dentelé au nord-ouest (rue Saint-Jean).
- Jardin du beffroi (parterre vert à l'est) non reproduit : hors du contour.
- Non testé : vrai clavier humain, iPad, FPS.
