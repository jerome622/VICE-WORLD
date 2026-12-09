http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=631&z=74&cap=-1.57

(ancienne version : ajouter &place=non)

# Finitions : jardin du beffroi et place de la Résistance

Changements observés à l'écran (captures vg-cmp-0..7, vg-nuit, park-cmp-*, rang2, tr-bas-cmp dans docs/place-resistance) :

- Massifs du jardin : vrais volumes de feuillage (ellipsoïdes) avec têtes de fleurs groupées par couleur, hauteurs variées, arbustes sombres près de la tour.
- Hortensias roses dans les bacs : dôme vert et inflorescences roses visibles.
- Objets ronds noirs : cause trouvée, ils utilisaient la texture de plaque d'égout. Nouvelles listes « rounds » et « blobs » avec un matériau neutre. Les pots gardent leur place : jardinières en pierre grise avec arbuste vert.
- Trottoirs : triangles nus comblés au sud-ouest et au nord-ouest (contour pavé élargi de 1,4 m sous les tronçons existants), coupes d'angle ajustées.
- Voitures du parking : nez vers le centre, alignées sur les traits, plus d'utilitaire qui déborde de sa place.
- Camion blanc et voiture rouge isolés (au milieu des pavés et devant le jardin) : retirés, ils n'étaient dans aucune place tracée. Les voitures conduisibles près de la place ne viennent plus que des places tracées.

Sources réellement consultées : Street View (août 2020 et juin 2025), Google Maps satellite, IGN BD ORTHO 2021, photos Wikimedia. Non consultées : Google Images, PDF de l'Inventaire (bloqué).
Confirmé : emplacements des massifs et des pots. Estimé : essences et couleurs des fleurs, hauteurs.

Fichiers : src/boulogne/place.ts, hd.ts, batiments.ts. Sauvegarde : F:\VICE-WORLD-sauvegarde-avant-vegetal-20261209.
Contrôles : tsc OK, 11 tests OK. Pas de test voiture ni de mesure de fps.
