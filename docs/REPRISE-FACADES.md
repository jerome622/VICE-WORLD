# Reprise du chantier des façades (Haute-Ville, Boulogne-sur-Mer)

Dernier commit local : voir `git log` (ba5a801 à l'origine du fichier) (rien poussé sur GitHub, ne rien pousser).
Lien de test : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=800&z=-26&cap=1.05

## Objectif
1. Terminer toutes les façades de la rue de Lille.
2. Puis toutes les rues à l'intérieur des remparts, rue par rue (liste : docs/FACADES-SUIVI.csv, 25 rues nommées + 50 bâtiments sans nom, 519 bâtiments).
3. Routes et chaussées SEULEMENT après la validation de toutes les façades.
Règles : un seul agent qui modifie les fichiers, pas de test automobile, pas d'audit FPS, aucun push GitHub, ne rien inventer (noter l'incertitude), ne pas refaire ce qui est fini, ne pas toucher à : tribunal et voisins, place de la Résistance, jardin du beffroi, rue Saint-Jean, bâtiments 650/431/432.

## Ce qui est fait (rue de Lille)
- Fiches Street View (juin 2025) : 516, 517 (portail cintré, Maison du Croissant probable), 518 (rideau métallique), 575, 187, 189, 610, 611, 612, 867, 889 ; vérifiées par capture : 518, 187, 189, 575, 610, 611, 612.
- Moteur : option de fiche `rideau` (devanture à rideau métallique) et `gris` (pierre refroidie), dans src/boulogne/facades-donnees.ts et facades-rendu.ts.
- Fontaine à coquille : src/boulogne/commerces.ts (constante FONTAINE, branche secteur 1204), position estimée (~1-2 m).
- 527 et 541 sont des murs pleins : pas de fiche (ne pas en remettre).
- Déjà présents avant : lot 1 détaillé (161, 184, 194, 196, 521) dans lille-lot1.ts, commerces documentés dans commerces.ts.

## Reste à faire (rue de Lille)
- Environ 40 façades sans fiche fiable (les « R » de src/boulogne/facades-reconstituees.ts : 272-289, 866 La Pierre chaude, 285 Le Swan, 515, 520, 572, 576, 613, etc.). Street View est rare dans la rue piétonne : en dehors des images valides, garder les R et noter l'incertitude dans le suivi.
- Mur de la fontaine : le jeu a un mur en moellon orangé, le vrai est enduit gris à chaperon de pierre.
- Stores, lanternes, enseignes documentés (photos Commons c0..c11, Street View). Lanterne et store existent déjà dans lille-lot1.ts (fonctions lantern, awning) et commerces.ts (awning, board).
- Captures de nuit (HEURE=23), contrôle des 516, 517, 867, 889 en image (cadrage à refaire).
- Bâtiments écartés faute de référence fiable : 276, 878, 272, 576, 572, 613, 697, 520.

## Outils et méthode
- Captures du jeu : cd F:\VICE-WORLD-tests ; node tribunal-vue.mjs <préfixe> '[[x,z,cap],…]' → F:\VICE-WORLD\docs\chantier-remparts\visuel-actif\<préfixe>-<n>.jpg. cap = −(cap boussole Street View en radians). Caméra trop près d'un mur : reculer de 3 à 5 m. HEURE=23 pour la nuit.
- Street View : node F:\VICE-WORLD-tests\place2\pano2.mjs '[["nom",x,z,cap_boussole_degres,fov],…]' → place2/sv-<nom>.jpg (attention : le panorama le plus proche est choisi, certaines images sont des intérieurs ou identiques).
- Données : F:\VICE-WORLD-tests\lille (liste.json : 52 bâtiments, groupes.json, game-g.json, commons/c0..c11.jpg), rattachement commerce → bâtiment : lille/attrib.mjs.
- Fiches : FICHES (photo, facades-donnees.ts, par secteur '1203_14141' / '1204_14141', clé = indice du bâtiment) priment sur FICHES_RECONSTITUEES. `vues` = un point dans la rue en FACE de la façade (si la fiche ne s'applique pas, la façade n'est pas reconnue : essayer un point à 1-2 m de la façade).
- Textures : 'moellon' (orangé : teintes claires + gris:true), 'enduit_vieux', 'brique'.
- Vérifier : cd F:\VICE-WORLD ; npx tsc --noEmit ; for f in tools/boulogne/test*.mjs; do node $f; done (node : /c/Program Files/nodejs dans le PATH).
- Suivi : mettre à jour docs/FACADES-VERIFIEES.json (clé "secteur:indice") puis node tools/boulogne/suivi-facades.mjs > docs/FACADES-SUIVI.csv. Ne marquer « vérifié » qu'avec une capture après modification.
- Sauvegarde avant gros changement : copie du dossier à côté (ex. F:\VICE-WORLD-sauvegarde-…). Dernier : F:\VICE-WORLD-sauvegarde-avant-lille-20261209.
- Commit local régulier, avec la ligne Co-Authored-By de la session. Mettre à jour ce fichier et la mémoire (C:\Users\AMO\.claude\projects\C--Users-AMO\memory\vice-world-reprise.md) à chaque groupe.

## Prochain bâtiment
Rue de Lille : traiter dans l'ordre de liste.json, en commençant par les « R » du bas de la rue côté place Godefroy-de-Bouillon (272, 275, 277-281, 878), en cherchant des photos de ces bâtiments (Street View au bon cap, Commons) ; puis 866/285 ; puis stores/enseignes ; puis nuit ; puis rue suivante du suivi (Rue Saint-Martin : 42 bâtiments, aucune fiche).
Sections de reprise : écrire ici « Dernier bâtiment traité : … / Prochain : … » à chaque commit.

Bas de la rue de Lille, côté place Godefroy (10/12, panorama Street View août 2016 « La Poivrière », seul panorama utilisable dans la rue ; il est toujours choisi quel que soit le point demandé de 713,80 à 728,58) :
- fiches ajoutées (facades-donnees.ts, 1203_14141) : 279 (boutique gris ardoise, porte à gauche), 280 (crème), 281 (pierre grise), 285 (Le Swan, devanture bordeaux), 886 (restaurant La Poivrière, rez brun), 909 (encadrements brique). Vérifiés par capture du jeu : 279, 285, 886, 909. 280 et 281 : fiche posée, comparaison faible (statut « photo »).
- Découverte : les « vues » doivent être à 1-2 m DEVANT la façade côté rue (les R de facades-reconstituees.ts ont des vues du mauvais côté). Côté sud-est de la rue = façades tournées vers le nord-ouest (cap de vue 128° = cap jeu -2.234) ; côté nord-ouest : cap 308° (-5.375). La rue va à peu près vers l'est (85°) dans ce tronçon, pas vers le nord-est.
- 279 contient en fait 2 maisons (boutique grise 7 m + porte verte 2,5 m, emprise IGN fusionnée).
Non fait : stores/enseignes, lanternes, nuit, autres rues.

Dernier bâtiment traité : 909 (rue de Lille, bas). Prochain : 872, 871, 277, 272, 276, 878 (bas de rue, côté place Godefroy) ; Street View : réutiliser le panorama La Poivrière en faisant varier le cap (pano2.mjs, cap 215 pour le bas de rue).

10/12 (suite, agent de continuité) :
- Moteur : nouvelles options de fiche `store` (pan incliné en 4 marches + lambrequin ; de, a, haut, saillie en m depuis le début de la façade) et `lanternes` ([u, hauteur]) dans facades-donnees.ts / facades-rendu.ts (la fonction `lantern` de lille-lot1.ts est exportée). Les lanternes ne s'allument pas la nuit (pas d'émissif).
- Fiches ajoutées d'après Street View : 277, 272, 872, 871 (août 2016, vues de loin, AFFECTATION PROBABLE) ; 288, 283, 282, 289 (Herboristerie, avril 2025 : panorama « Herboristerie Notre Dame » vers x738 z52, pano2.mjs avec 40° et 220°, comparaison GROSSIÈRE). Store brun + lanterne sur 285, store vert + lanterne sur 886, store rouge sur 272.
- 276 et 878 avaient déjà des fiches (photos 09 et 21) : non touchés.
- Piège : pour vérifier un bâtiment, se placer à 1,6 m devant la façade (px,pz de liste.json reculé le long de hd) et NON à 3,5 m (on se retrouve dans le bâtiment d'en face, rue étroite). Contrôle de 867, 889, 516 : 889 (moellon, Froggy Blues) et 516/518 (rideau) conformes en capture ; 867 : rez-de-chaussée sans vitrine visible (la fiche demande `vitrine` mais le moteur ne l'affiche pas) ; 517 : point de vue encore à refaire.
- Mur de la fontaine (moellon orangé) : le bâtiment ou muret responsable n'a PAS été localisé (ce n'est pas la barrière OSM de urbain.ts : essai sans effet, annulé). À chercher avec la liste des bâtiments autour de (796,-27).
- Nuit (HEURE=23) vue en bas de rue : fenêtres allumées, lampadaires OK, devantures sombres.
- Panoramas utiles : « La Poivrière » (août 2016, bas de rue, jusqu'à x≈728) et « Herboristerie Notre Dame » (avril 2025, x≈738 z≈52, le plus utile pour le haut de la rue) ; regarder 40° (nord-est) et 220° (sud-ouest). Côté nord-ouest en 2025 : Papi Henri (devanture brune, store noir), immeuble crème à balcon et lanterne : non rattachés à un indice, laissés en R.
- Reste côté rue de Lille : 866 (La Pierre chaude), 280/281 comparaison faible, 853-855, 876, 879-885, 906-907, 888, 883, 26, 27, 157, 193, 520, 526, 572-576, 613, 697, 700, 568-574 ; puis les 24 autres rues (suivi CSV).
Dernier bâtiment traité : 289 (haut de la rue de Lille, côté sud-est). Prochain : 888, 883 (côté nord-ouest, Papi Henri probable), 26, 27, 157 (côté sud-est, entre l'Herboristerie et la basilique), puis 866.

10/12 (agent de continuité 2, rue de Lille haut et rues suivantes ; commits locaux 4e03059 et suivants, rien poussé) :
- Rue de Lille : fiches 883, 888 (corrigée), 26, 27, 157, 854, 855, 853, 879, 880, 906 (Street View avril 2025, de loin ; 27, 157, 853, 879, 880, 906 = reconstitué), 520 (laverie jaune, juin 2025), 541 (n'est PAS un mur plein : moellon à grandes fenêtres, vu de la fontaine), 572, 576, 613 (juin 2025), 866 (reconstitué, aucune photo), 867 (devanture fleuriste + store marine ; son ancienne vue était mal placée, d'où l'absence de vitrine).
- Mur de la fontaine : trouvé, c'est `enclosure()` dans lille-lot1.ts (mur d'enclos 783,6;-15,4 -> 797,4;-27,3) ; maintenant enduit gris + chaperon pierre claire. Lanternes : verre 'interieur' (s'allume la nuit).
- 697 : pas de fiche (le mur de la fontaine n'est pas la façade 697). 517 non recapturé.
- Nouveau : générateur docs/chantier-remparts/gen-rues-reconstituees.mjs (+ styles-rues.json) -> src/boulogne/facades-reconstituees-rues.ts (FICHES_RUES, fusionné dans facades-rendu.ts `fiche()`, coupé par &reconstitue=non). Usage : node docs/chantier-remparts/gen-rues-reconstituees.mjs "Rue Saint-Martin" "…" (les rues déjà générées sont conservées). Point de vue = 1,6 m devant l'arête la plus proche d'une route. Rue Saint-Martin faite (reconstitué, jamais « vérifié »).
- Outils de capture (F:\VICE-WORLD-tests) : vues2.mjs <préfixe> <recul> <indices rue de Lille> (debout dans l'axe, regard oblique : évite la caméra arrière dans le mur d'en face = grande dalle noire), vues3.mjs <préfixe> <secteur> <recul> <indices> (même chose pour les fiches de FICHES/R/FICHES_RUES), vp.mjs (points de vue). tsc : node node_modules/typescript/bin/tsc --noEmit (npx ne trouve pas node dans ce shell).

ÉTAT DE REPRISE (10/12, fin agent de continuité 2) :
- Dernier bâtiment traité : 697 (rue de Lille, portail rouge de la crypte, attribution probable, non « vérifié »). Les 29 façades « vérifiées » de la rue de Lille sont dans FACADES-VERIFIEES.json.
- Toutes les autres rues ont des fiches RECONSTITUÉES générées (FICHES_RUES ; zone protégée rayon 60 m autour de (606,62) exclue du générateur). Jamais marquées « vérifié » : aucune photo bâtiment par bâtiment. Les 16 rues photographiées en Street View (planches F:\VICE-WORLD-tests\place2\sv-<Rue><0..3>.jpg) ont un style dans styles-rues.json ; pour affiner un bâtiment précis, écrire une vraie fiche dans facades-donnees.ts (elle prime).
- Reste rue de Lille : 517 non recapturé (le portail gris du n° 54 existe bien, vu de (778,6) cap 135 ; la capture de vérification n'a pas montré le portail), 280/281 comparaison faible, 853/879/880/906/27/157/866 = reconstitué, 193/526/700/185/186/190/876/882/884/885/907 sans fiche utile (hors route ou trop petits), 520 : le restaurant « de la Haute Ville » (rez crème, base marine) est juste à côté, non rendu.
- Défauts : stores vus de dessous = grandes plaques sombres (acceptable) ; lanternes : verre émissif ajouté, effet de nuit peu visible de loin.
- Pas fait : routes et chaussées (seulement après validation des façades), tests de conduite/FPS (interdits), push GitHub (interdit).
- Piège outils : un seul navigateur à la fois (pano2.mjs et tribunal-vue.mjs en parallèle se mélangent les images).
- Prochain : demander à l'utilisateur de juger les rues, puis affiner par photos (Commons) les rues les plus visibles (Saint-Martin, Providence, Oratoire), puis routes.

10/12 (agent de continuité 3) :
- Nouveaux outils (F:\VICE-WORLD-tests\outils) : pano3.mjs (dans place2 : comme pano2 mais écrit la POSITION RÉELLE du panorama, ligne « POS nom [x,z] ») ; plan-pano.mjs "<rue>" <préfixe> [pas] [max] (points le long de la rue, caps perpendiculaires) ; rayons.mjs plan.json pano.log (quel bâtiment est touché par chaque cliché : c'est la clé pour rattacher une photo à un indice) ; ajoute-fiches.mjs fiches.json (ajoute/remplace des fiches dans FICHES de facades-donnees.ts, vues reprises des R) ; planche.py (montage réduit pour économiser le contexte) ; groupe.sh "message" (tsc + tests + suivi + commit local).
- Méthode qui marche : pano3 sur toute une rue (2 clichés par point, fov 70), rayons.mjs pour l'indice, lecture en planche, fiche courte (mur, couleur, volets, porte), capture vues3.mjs, puis verifie.mjs. Piège : teinte du moellon, une teinte trop foncée donne du brun sombre ; pour le moellon jaune/beige utiliser des teintes claires (#d0bc8a et plus clair).
- 517 : le point de vue de la fiche (779,9) est DERRIÈRE le bâtiment 518 (rue de la Balance, h 3,5 m) : la fiche « portail gris du n° 54 » n'est pas rattachable au bon bâtiment du jeu (le 54 réel, pierre + portail gris, est juste à droite du restaurant « de la Haute Ville » ; dans le jeu, c'est le moellon à rideau « The Vole Hole » = 518). Laissé tel quel, incertain. Restaurant « de la Haute Ville » (crème, 3 travées, soubassement marine) : aucun bâtiment du jeu assez large à côté de 520, non rendu.
- Rue Saint-Martin, 15 façades d'après Street View (2018-2025) et capture après : 121, 30, 33, 128, 130, 36, 132, 133, 134, 135, 137, 210, 212, 213, 639 (commit 12676ff). 634 et 37 : fiche posée mais pas contrôlée en capture (37 : vues3 prend la fiche d'un autre secteur, à contrôler à la main).
- Rue de l'Oratoire (panoramas de juin 2025), vérifiés par capture : 42, 43, 169, 657, 651, 558, 550, 649. 549 et 645 : fiche posée, non capturée. 151 = mur seul (pas de fiche). Reste ~25 bâtiments de cette rue en R (panoramas O0..O8 dans place2 : sv-O*.jpg).
- Rue de la Providence (panoramas P0..P9, sept. 2017 surtout), vérifiés par capture : 444, 437, 846, 424, 844, 422, 425, 427, 875 + 381 (rue du Cloître). 463 avait déjà une fiche vérifiée ; 421 : cliché flouté (visages), non traité. Secteur de ces rues = 1203_14141 (attention : ajoute-fiches.mjs cherche les vues dans le secteur donné).
- Rue du Cloître (panoramas C0..C5), vérifiés par capture : 389, 891, 390, 892, 896, 381 (refaite : la première fiche 381 venait d'un mauvais rattachement), 900, 386, 915. 846/890 : non traités.
- Rue de la Balance (panoramas B0..B5, juin 2025), vérifiés par capture : 544, 163, 535 (attribution probable), 536, 559. 160 : fiche posée, non capturée. 161/521 = lot 1 (déjà détaillés).
- Rue du Château (540, 537, 569, 566, 615), rue Guyale (102, 103), rue de Campaigno (69, 75, 70, 88) : fiches d'après Street View 2025 (panoramas H*, G*, K*), vérifiées par capture. Rue Guyale : beaucoup de bâtiments « sans fiche » (statut san) non traités (pas de point de vue) ; 58 de Campaigno : cliché de gros plan non rattachable.
- Rue d'Aumont (59, 95, 94, 33, 32), rue des Ursulines (48), rue du Puits d'Amour (42, 45), Promenade des Remparts (109) : Street View 2013-2025 (panoramas A*, U*, W*, R*), vérifiés par capture. 81 : fiche posée, capture non concluante (bâtiment d'angle). Murs de jardin ou pignons aveugles (66, 46, 11, 92, 22) : pas de fiche. Les bâtiments de la Promenade des Remparts voisins de la rue Saint-Jean sont déjà « vérifiés » ou « sans fiche » (zone protégée).
- Rue Saint-Martin (deuxième passage, panoramas N*c..f à ±40° du cap perpendiculaire) : 211 vérifié ; 633, 632, 634 (maisons blanches basses) et 37 : fiches posées mais la capture vues3.mjs ne montre pas le bon bâtiment (indices en double entre secteurs 1203/1204, vues3 prend la première fiche trouvée) : À CONTRÔLER avec une capture manuelle depuis la position du panorama (tribunal-vue.mjs, x z cap = -cap_boussole en radians). 31, 124 (cliché flou), 195, 636, 638, 47 : non attribués.

ÉTAT DE REPRISE (10/12, fin agent de continuité 3) :
- Commits locaux : 12676ff (Saint-Martin 15), 3790dd9 (Oratoire 8), fd5e20b (Providence 10), Cloître 9, f9c665e (Balance 6), 73869cb (Château/Guyale/Campaigno 11), a9ea306 (Aumont/Ursulines/Puits d'Amour 9), puis le commit final de cette session. Environ 68 façades nouvelles « vérifiées » (Street View + capture après modification) hors rue de Lille. Rien poussé.
- Dernier bâtiment traité : 211 (rue Saint-Martin). Lien de test : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=849.7&z=104.1&cap=-2.36
- Pas fait : rue de Lille (517 non rattachable, 280/281, restaurant « de la Haute Ville », stores vus de dessous, 193/526/700/185/186/190/876/882/884/885/907 sans référence fiable), Promenade des Remparts (déjà vérifiée ou protégée près de la rue Saint-Jean), rues sans panorama utile : Echevins, Pressy, Bernet, Hautefeuille, Henry, Placette, Enclos Évéché, Parvis Notre-Dame, Place Godefroy, (sans nom) ; suite de l'Oratoire (~25 en R), Saint-Martin (~15 en R), Providence/Cloître (reste en R), Campaigno, Aumont.
- Prochain : refaire la méthode (plan-pano.mjs puis pano3.mjs puis rayons.mjs) avec caps décalés de ±40° pour l'Oratoire et la Providence ; puis Pressy, Bernet, Hautefeuille, Henry. Routes et chaussées : seulement après toutes les façades.
- Limites : la teinte des moellons du jeu est plus saturée (dorée) que les photos ; les portes de garage sont rendues comme de simples portes ; les fiches « vérifiées » le sont par comparaison de couleurs, matériaux et portes, pas au centimètre.

10/12 (agent de continuité 4) :
- Contrôle des fiches posées : 632, 633, 634, 37 (1204, Saint-Martin), 160 (Balance), 645 (Oratoire), 81 (Aumont) passées « vérifiées » après capture + contrôle de rattachement. 549 : non concluant (porte 0 alors que la photo montre une grande porte), laissé « photo ». 37 du secteur 1203 (Oratoire, fiche ancienne) : son point de vue (722,128) est DANS le bâtiment 23, bâtiment au fond d'un îlot à ~20 m de toute route : fiche non fiable, non touchée.
- Nouveaux outils (F:\VICE-WORLD-tests) : outils/attrib.mjs (bâtiment le plus proche d'un point de vue : doit être celui de la fiche, à 1,6 m), outils/vue-cand.mjs secteur:id (points de vue candidats), outils/verifie.mjs "note" secteur:id… (écrit FACADES-VERIFIEES.json), near.mjs x z R (bâtiments proches avec statut), vues4.mjs (comme vues3 mais cherche la fiche dans le BON secteur : vues4.mjs préfixe 1204_14141 recul id…), pose.mjs préfixe "x,z,boussole;…" (capture depuis la position d'un panorama). PIÈGE : sous Windows, un préfixe de capture « l1 » écrase « L1-0.jpg » (fichier suivi par git) : utiliser des préfixes uniques (zq…). Les 3 fichiers écrasés ont été restaurés par git checkout.
- Piège moteur : seule la façade « principale » (premier point de vue) reçoit le nombre de travées de la fiche ; une façade en dents de scie (ex. 845, rue de la Providence) a plusieurs petites arêtes qui n'ont ni volets ni travées voulus. Pour ce genre de bâtiment, il faudrait un point de vue par arête. 845 : fiche posée, NON vérifiée. 869 idem. Option `socle` = assises de pierre autour des baies, PAS un soubassement.
- 280/281 (rue de Lille) : 281 éclairci (#c2beb2, était trop sombre) ; comparaison toujours faible, pas « vérifié ». 517 : aucun bâtiment du jeu à droite du restaurant « de la Haute Ville » (520 couvre 19 m, 778 à 797) ; le portail gris n° 54 ne correspond à aucun bâtiment, laissé tel quel.
- Caps ±40° : Oratoire (23, 153, 44 vérifiés ; 557 posé, non concluant), Providence (845, 869 posés non vérifiés), Pressy (379, 380, 385), Henry (25), Hautefeuille (172, 166, 48) vérifiés ; 395 (enclos de l'Evéché) posé non vérifié. Bernet/Echevins : peu de panoramas utiles (même panorama pour 3 points).
- Suite (même session) : Balance 524, 529 ; Cloître 383, 902 ; Campaigno 89, 73 ; Ursulines 74 ; Puits d'Amour 44 : fiches Street View (caps ±40°) vérifiées par capture. Posées mais NON vérifiées (capture peu lisible) : 97, 30 (placette), 145 (bas rue d'Aumont, Gayole), 395, 557, 845, 869. Tous les points de vue contrôlés par outils/controle.mjs secteur indice… (OK = à 1,6 m du bon bâtiment).
- Inspection par captures dans l'axe des rues (along.mjs préfixe plan.json) : Oratoire, Providence, Saint-Martin : pas de façade manifestement fausse ; défauts vus = chaussée/trottoir (rubans bleutés aux courbes de la Providence, plaque rose sur trottoir près de l'entrée de la rue) → à traiter avec les routes, après les façades. Restent en R (faute de Street View exploitable) : Providence 421 (cliché flouté), 429, 433, 434, 440, 851, 870, 874 ; Oratoire 38 ; Saint-Martin ~15 ; Château/Guyale ; Promenade ; (sans nom).
- Dernier bâtiment traité : 44 rue du Puits d'Amour. Lien : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=607.1&z=198.2&cap=-2.18
- Prochain : 874/851/870 (Providence, point de vue Rz9x/Rz7x), 429/433/434/440, puis Saint-Martin R restants, Château/Guyale, Promenade, (sans nom) ; puis routes.

10/12 (agent de continuité 6, commits locaux depuis 9ac940b, RIEN poussé) :
- Nouvelle méthode qui marche bien : outils/zpl.mjs (fiche R existante) ou zpl2.mjs (aussi pour les « sans fiche » : écrit <préfixe>-vues.json, point de vue 1,6 m devant l'arête) fabriquent un plan de 3 clichés par bâtiment (cap vers le centre, ±35°) -> place2/pano3.mjs -> outils/rayons.mjs (indice touché) -> planche.py ; puis fiche (ajoute-fiches.mjs) ; puis COMPARAISON DIRECTE : pose.mjs préfixe "x,z,boussole;…" avec la POSITION réelle du panorama (lignes POS du log) et le même cap -> planche photo / jeu côte à côte. Bien plus fiable que vues4.mjs (caméra trop près ou dans le mur d'en face).
- Piège : le point de vue d'une fiche peut tomber DANS un autre bâtiment (controle.mjs : ATTENTION) : fiche retirée (229, 310 Guyale). `porte` compte depuis la droite quand on regarde la façade (107 : porte 2 sur 3 travées = à gauche).
- Providence : 874, 870, 429 vérifiés ; 851 (vu par-dessus un portail) et 434 posés non vérifiés ; 433, 440 : aucune photo rattachable.
- Saint-Martin : 31 vérifié ; 47, 195, 636, 638 posés. Placette 31, Cloître 890, Saint-Martin 644 posés ; Campaigno 68 vérifié.
- Oratoire : 23, 38 (1203), 170, 641, 648 (1204) vérifiés. Aumont/Campaigno : 55, 57, 78, 58, 99 vérifiés ; 34, 53, Ursulines 47, Campaigno 67 posés.
- Guyale : 104, 107, 335, 332 vérifiés ; 228, 333 posés.
- Château/Balance : 523 vérifié ; 538, 555, 614, 617, 616 (Promenade), 522 posés (comparaison peu lisible).
- Pressy 388, Puits d Amour 108 vérifiés ; Pressy 394 posé (garage blanc non rendu).
- Revérification à 1,6 m (comparaison photo/jeu depuis la position du panorama) : 97, 395, 549 (porche brun ajouté), 557 passés vérifiés ; 30 (fiche refaite : enduit gris, porte verte, fenêtres murées), 145 (moellon gris), 845, 869 restent posés non vérifiés (caméra dans le mur, capture illisible).
- Parvis Notre-Dame 863, 901, place Godefroy 60, impasse de la rue de Lille 568 vérifiés ; Hautefeuille 165 posé (baie noire non rendue). « (sans nom) » et Promenade des Remparts : aucun panorama utilisable (les clichés tombent sur d'autres bâtiments, 1203_14140:221 est dans un autre secteur), non traités. 56, 61, 92, 570, 914, 847, 848 : non attribués ou déjà couverts.

ÉTAT DE REPRISE (10/12, fin agent de continuité 6) :
- Dernier bâtiment traité : 568 (impasse de la rue de Lille). Environ 38 façades vérifiées en plus et 20 posées (voir FACADES-SUIVI.csv).
- Limites connues : seule la façade principale reçoit travées/volets (845, 869 : captures illisibles, caméra dans le mur, non vérifiés) ; étages en enduit sur rez de moellon non rendus (55, 57) ; garages blancs et grande baie noire non rendus (394, 165) ; l'index `porte` compte depuis la droite ou la gauche selon l'orientation de la façade (à contrôler par capture à chaque fois).
- Prochain : 433, 440, 851, 421 (aucune photo rattachable) ; 56, 61, 92, 570, 914, 847, 848 ; Saint-Martin 122, 124, 127, 131, 136, 214, 635, 637, 643 ; (sans nom) et Promenade (pas de panorama) ; puis, seulement après validation de toutes les façades, les routes.

10/12 (agent de continuité 7) :
- Groupe 1 : 56, 61 (clichés tombent sur Puits d'Amour/Godefroy déjà traités, attribution ambiguë), 92 (mur de jardin + portail blanc devant, bâtiment non visible), 914/847/848 (portes de garage, ou recoupe 890/891 déjà traités) : NON traités, aucune photo rattachable. 570 : fiche posée (moellon beige, porte brune cintrée) mais capture de comparaison depuis le panorama (852.8,-26.5 cap 255) montre une façade à 4 niveaux sans porte : NON vérifié.
- Groupe 2 (Saint-Martin) : panoramas Street View à 1 m des murs (rue très étroite), clichés de très près. Fiches posées NON vérifiées : 122 (enduit blanc-crème, volets bordeaux), 131 (enduit beige, porte grise à carreaux), 214 (enduit gris, volets blancs), 637 (enduit crème appareillé, garages blancs non rendus ; comparaison depuis (878.5,75.6) cap 317 cohérente : crème à gauche, moellon à droite avec panneau). 124, 127, 136, 635, 643 : clichés identiques ou déjà traités (134), aucune photo rattachable. Piège : `porte: 9` = aucune porte (le moteur n'a pas d'option « sans porte »).
