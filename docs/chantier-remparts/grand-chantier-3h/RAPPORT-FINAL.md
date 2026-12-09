# Grand chantier de 3 heures — rapport final (09/12/2026)

## Déroulement réel
- 12 h 21 : sauvegarde complète de départ. 12 h 23 : départ, six agents lancés (superviseur, sols, façades, commerces, espaces, qualité). Le premier superviseur s'est arrêté à 12 h 27 après sa mise en place et a été remplacé.
- 12 h 40 : arrêt des six agents à la demande de l'utilisateur (économie de tokens), après contrôle du code (TypeScript 0 erreur, 11 tests sur 11) et sauvegarde. Ensuite un seul agent, jusqu'au bilan à 14 h environ. Le créneau prévu allait jusqu'à 15 h 23 ; ce bilan est fait plus tôt à la demande de l'utilisateur.
- Les heures écrites dans les journaux des agents ne sont pas fiables (certaines dépassent l'heure réelle).
- Ce chantier n'a PAS été une avancée massive : aucune façade supplémentaire n'a été reconstruite (voir « Limites »).

## Réellement modifié dans le jeu (4 fichiers, tout le reste du code est identique à 12 h 21)
1. `espaces-mobilier.ts` (nouveau) et `espaces.ts` : 4 mâts de drapeau devant l'hôtel de ville, stèle du point 644 ; 77, stèle Auguste Angellier, buste de Rosny, boîtes à livres. Positions OSM (CONFIRMÉ-DONNÉES), formes ESTIMÉES. Drapeaux vus sur capture (espaces/planche-controle.jpg).
2. `amenagements.ts` : plus de haies ni d'arbres mesurés au milieu des sentiers des remparts. Seul effet démontré : moins d'obstacles sur l'axe (100 → 31), mais les 21 blocages restants sont tous contournables (bancs OSM de 0,6 m) : le gain est faible, pas un blocage réel levé.
3. `monuments.ts` : porte des Degrés. Des murs OSM de 7 m posés dans le passage le fermaient. Ils sont retirés (milieu du mur dans |u| < 2,6 et |v| < 10 autour de la porte, jamais avec `&remparts=non`). Vérifié : capture avant/après en mode jeu (sols/portes/planche-degres-avant-apres.jpg, le mur de briques au milieu du passage a disparu), mesure dans le vrai monde (axe libre de −8 à +8 m, avant : bloqué à 2 m), 11 tests sur 11, `&remparts=non` inchangé. Forme exacte du passage ESTIMÉE (photo 89 : arc entre deux tours rondes). Sauvegarde de l'avant : espaces/monuments.ts.avant-degres.

## Essais retirés (sans effet ou non vérifiables)
Limite de falaise dans le déplacement (sans effet, les remparts sont un tablier) ; première version du correctif des Degrés (non validable avant d'avoir trouvé que les monuments ne s'affichent qu'avec `&jeu=1`).

## Mesures et constats (aucune modification)
- Images par seconde (sans fenêtre, rendu logiciel) : ~230-240 place Godefroy et rue Saint-Jean, 150-165 rue d'Aumont ; aucune différence nette entre état normal, `&remparts=non` et `&vitrage=non`. À refaire sur la carte graphique réelle.
- Raccords entre les 4 secteurs : 0,01 m d'écart exactement sur la frontière ; les « 70 cm » vus à x=750 (z 270-285) viennent de la pente du rempart (0,9 m par m), pas d'un défaut.
- Portes : Neuve, Dunes, Gayole libres sur leur axe ; Degrés corrigée.
- 10 « sauts » de 5 à 7 m le long des chemins : la promenade des remparts est un tablier à 6-9 m au-dessus du sol, le joueur y monte d'un pas (règle « moins de 8 m sous un pont »). Aucun escalier dans les données OSM (`highway=steps` : 0) : non corrigé.
- 4 chemins OSM traversent un mur de 7 m sans porte ni escalier connus : (582 ; 219) à 6 m de l'axe de la porte des Degrés, et promenade des Douves (923 ; 54), (897 ; 14), (907 ; −10). Non corrigé, sans source.
- Lampadaires : 3 relevés OSM utilisés (OSM n'en contient pas plus dans l'enceinte), 55 reconstitués (ESTIMÉ), environ 1 pour 53 m de voie : non modifié.
- Murets : déjà en pierre dans l'enceinte (fait la nuit précédente).

## Non-régression (qualite/NON-REGRESSION-FINALE.md)
facades-donnees.ts, lille-lot1.ts, facades-rendu.ts, hd.ts, remparts.ts : identiques à 12 h 21, donc les 44 bâtiments corrigés, les devantures, le porche, le portail, les niches et le vitrage ne peuvent pas avoir changé. 12 rues recapturées : différences 0,00 à 1,89 sur 255, une seule zone à 2 % (place Godefroy) = nuages animés, scène identique. 0 erreur navigateur.

## Références utilisées
OSM (Overpass : commerces, lampadaires ; points du jeu), IGN (hauteurs, murs de `monuments.json`), 40 photos Wikimedia Commons libres (`facades/photos/`, auteurs et licences CC BY / CC BY-SA dans `facades/SOURCES.md`), photo 89 (porte des Degrés).

## Documents produits
LISTE-PHOTOS-A-PRENDRE.md (461 bâtiments, 25 rues, consignes de prise de vue, point de départ et d'arrivée de chaque rue) ; facades/SANS-PHOTO.md (462 bâtiments) ; commerces/INVENTAIRE-COMMERCES.md (53 objets OSM) ; espaces/INVENTAIRE-ESPACES.md ; fps.json ; journaux et scripts de mesure dans sols/, espaces/, qualite/.

## Limites et anomalies restantes
- Façades : AUCUNE nouvelle façade reconstruite. Les 40 photos de la rue de Lille et des remparts n'ont pas pu être rattachées à un bâtiment précis (GPS faux de 20 à 30 m, focale inconnue) : fabriquer une façade aurait été inventer. 475 bâtiments sur 519 restent au volume IGN avec style tiré des données BD TOPO ; 178 d'entre eux sont dans 10 rues sans aucune photo libre.
- Commerces : aucune devanture ajoutée ; les autres commerces OSM ont déjà une enseigne automatique au nom OSM.
- Portes du bâtiment 461 toujours plates (en attente de références). Panneau « Un Courant d'Hair » masquant en partie la vitrine du 460 : non traité.
- Fontaine de Boulogne (Bullant) absente ; escalier des Degrés non dessiné ; matière sombre du tablier de la promenade à vérifier avec photo.
- Écart non expliqué : 48 fiches de façades comptées par le premier superviseur contre 44 annoncées.

## Non testé
Nuit sur les 12 rues et sur la porte des Degrés ; voiture (mesure `voiture.mjs` lancée, non terminée à l'écriture de ce rapport) ; mode jeu sur les 12 rues ; images par seconde sur la carte graphique réelle ; essai à la main (tous les essais de marche sont des robots).

## Sauvegardes
`F:\VICE-WORLD-sauvegarde-chantier3h-20261209-` suivi de : 1221-depart, 1223, 1240-arret-agents, 1254, 1325, 1357, bilan-final. Aucun commit ni envoi git.

## Prochaines priorités
1. Photos prises sur place avec numéros de maison visibles (LISTE-PHOTOS-A-PRENDRE.md), en commençant par les 10 rues sans photo.
2. Décider du traitement des chemins qui traversent les remparts : escaliers ou rampes, sur relevé ou photo (Douves, (582 ; 219), promenade).
3. Mesure des fps sur la vraie carte graphique ; essai à la main de la porte des Degrés, de nuit aussi.
4. Portes du 461 et vitrine du 460 dès qu'une référence existe.
