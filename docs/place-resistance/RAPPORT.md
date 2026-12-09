# Place de la Résistance : reconstruction (09/12/2026)

Lien Firefox : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=606&z=52&cap=0.45
(`&place=non` = ancienne place, pour comparer.)

Sauvegarde avant : F:\VICE-WORLD-sauvegarde-avant-place-20261209. Rien envoyé sur GitHub. Non validé par l'utilisateur.

## Confirmé (photo aérienne IGN + photos Wikimedia)
- Le sol est du pavé gris (photos 5, 8, 9), pas de l'asphalte : l'ancienne place était un aplat gris sans pavé.
- C'est un parking en épi sans arbre ; palmiers en bacs seulement au pied du palais (déjà construits).
- Contour : palais à l'ouest, façades de l'est, rue sud (axe OSM + 2 m). Précision environ 0,5 m.
- Couronne de dix pots sombres vers (628,8 ; 79,3), rayon 3,2 m (photo aérienne).
- Tache blanche vers (618 ; 55) : terrasse de café avec grandes ombrelles (photo 5).
## Estimé
- Nature des pots (pierre/bornes), hauteur 0,5 m ; hauteur du trottoir de l'est (10 cm) ; barrière et mobilier de la terrasse.
- Nombre et tracé des places : deux blocs de places en épi dos à dos (pas 2,5 m, profondeur 4,8 m) calés sur la photo aérienne ; la présence des voitures varie en réalité.
- Teinte des pavés (gris froid).
## Construit (src/boulogne/place.ts, branché dans hd.ts et rues.ts)
- Revêtement en pavés sur tout le contour, trottoir de l'est surélevé avec bordure, marquage blanc des places.
- 2 blocs de places avec voitures (certaines places libres), 3 voitures isolées de la rue sud.
- Couronne de pots autour d'un petit massif, terrasse du café (barrière, 2 ombrelles, tables).
- Rien d'automatique à l'intérieur (voitures, arbres, mobilier, bandes de rue, trottoirs) ; collisions des pots, mâts et poteaux.
- Palais, bâtiment 650, angle brique 431/432 : non touchés.
## Vérifié
- tsc OK, 11 tests OK.
- Marche au clavier (W simulé) : trottoir de l'est, rues ouest et sud, jour, nuit, `&remparts=non` : 0 saut, 0 chute, 0 erreur.
- Conduite (voiture) tour de la place jour et nuit : 9 points sur 9, sans blocage.
- Captures avant/après : docs/place-resistance/cmp-*.jpg, cmpb-*.jpg (depuis le palais, accès nord, sud-est, ouest) ; nuit : verif-nuit-remp.jpg.
## Reste à faire / non testé
- Street View non ouvert (reste noir), Google Maps non utilisé : tracé fondé sur IGN + Wikimedia seulement.
- Raccord nord (rue entre palais et 650) : bord dentelé entre pavés et ancien trottoir à l'entrée.
- Marquages spéciaux (handicapé), horodateurs, lampadaires de la place : non observés, non ajoutés.
- Avec `&remparts=non`, la rue du sud est blanche : défaut déjà présent avant ce chantier (vérifié avec &place=non).
- Non testé : vrai clavier humain, iPad, FPS.
