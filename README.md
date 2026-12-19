# VICE-WORLD

Jeu en Three.js dans Boulogne-sur-Mer, à partir de données IGN et OpenStreetMap. Projet en cours, rien n'est définitif.

```
npm install
npm run dev
```
Puis http://localhost:5173/ (accueil à 3 mondes) ou directement http://localhost:5173/boulogne.html?boulogne=1&jeu=1

Attention : `npm run build` vide le dossier `dist`. Pour vérifier sans construire : `npx tsc --noEmit`, tests dans `tools/boulogne/test*.mjs`.

# Où en est le projet (au 20/12/2026)

Rien de ce qui suit n'a encore été jugé visuellement par le propriétaire du projet.

## Fait depuis le 09/12
- **Remparts** : 5 chaînes de courtines avec chemin de ronde, escaliers (estimés) et garde-corps. Le chemin de ronde est désormais caché par défaut ; `&ronde=oui` le remet.
- **Place de la Résistance** : palais de justice à sept travées, bâtiment d'angle en brique, pavés, places en épi, jardin du beffroi, rue Saint-Jean (`&place=non` = avant).
- **Façades de la Haute-Ville** (519 bâtiments) : 164 vérifiées sur Street View, 80 documentées, 247 reconstituées, 27 non rattachables, 1 à corriger. Suivi : `docs/FACADES-SUIVI.csv`, détails : `docs/NOTE-CHANTIER-FACADES-ROUTES.md`.
- **Train à la gare de Boulogne-Tintelleries** (15/12) : rame de 4 éléments à l'arrêt sur la voie ouest (motrice, 2 wagons, motrice retournée), barres d'attelage, 2,9 m de large pour 4,3 m de haut (sous le fil de contact à 5,5 m, sans toucher la voie voisine). Code : `src/boulogne/train.ts`, appelé depuis `main.ts` (`&train=non` le cache). Réglages dans l'adresse : `&trainL`, `&trainW`, `&trainH`, `&trainS`, `&trainR`, `&arrL`, `&arrN`, `&arrEcart`, `&arrSens`, `&arrR`, `&finR`. Les deux modèles GLB (`public/models/boulogne/train.glb` et `train-arriere.glb`) ne sont pas dans le dépôt. Le train ne roule pas, collisions et fluidité non testées ; barre d'attelage (hauteur, diamètre) estimée.
- **Routes et chaussées** : asphalte, trottoirs, pavés, lignes de rive. 68 rues comparées sur 1 281 ; aucune commune terminée (`&routes=non` = avant). Suivi : `docs/ROUTES-SUIVI.md`.
- **Éditeur d'objets** (`&editeur=1`) : on clique sur presque tout (arbres, bancs, voitures, pièces de façade, enseignes, bâtiments, voies, monuments, murs du rempart) pour le déplacer, le tourner (flèches et anneaux), l'agrandir, le dupliquer ou le masquer, et on peut poser ses propres objets et sols. Tout est noté à part dans `public/data/boulogne/mes-objets.json` (fichier personnel, non versionné). `&mesobjets=non` = jeu sans aucune modification. Mode d'emploi et limites : `docs/NOTE-EDITEUR.md`.
- **Accueil, chargement, pause, réglages** (19/12) : page d'accueil à 3 mondes (`index.html` ; l'ancien monde est dans `monde.html`, World 6 pas encore disponible), écran de chargement Boulogne avec barre qui suit les vraies étapes et bouton retour, menu pause (Échap) par-dessus le jeu, réglages clavier / souris / qualité / mode de commande (automatique, clavier, manette). Sans toucher à `main.ts`. Détails : `docs/NOTE-ECRANS-ACCUEIL.md`.
- **Enceinte énergétique** (19-20/12) : mur lumineux de 14 m autour de la carte (58,98 km, 3 686 piliers terrestres et marins, panneau hexagonal translucide cyan, rendu de jour et de nuit). Par défaut deux tronçons d'essai ; `&enceinte=tout` montre les 59 km (aperçu, activation permanente non validée), et retire alors tout ce qui est derrière le mur (`&exterieur=1` le remet). Code : `src/enceinte/`, appelé par deux lignes de `main.ts`. Détails : `docs/NOTE-ENCEINTE.md`.

## Non testé
Vraie souris dans l'éditeur (essais faits par clics simulés), rotation d'un bâtiment ou d'une route déplacés, conduite réelle, FPS récents, nuit complète, iPad. Enceinte : images par seconde non mesurées, tour complet des 59 km non fait. Accueil et réglages : vraie manette, souris avec pointeur verrouillé, Firefox, claviers non AZERTY.

## Question ouverte sur les routes
Continuer toutes les rues une par une, seulement les axes principaux, ou arrêter.

# Tout ce qui reste à faire (au 09/12/2026)

- Place de la Résistance (09/12) : pavés, places en épi, pots, terrasse faits (docs/place-resistance/RAPPORT.md, `&place=non`), non validé ; reste : raccord nord dentelé, horodateurs/lampadaires non observés, Street View non vu.

## 1. Rue de Lille, pilote « photo 22 » : NON VALIDÉ

Comparaisons : `docs/rue-photo22/fidelite/`. Référence : état de 2013 (photo 22), complétée par la photo 4 (2008).

### Différences majeures
- [ ] Lumière et ciel : jeu ensoleillé, bleuté et contrasté ; photos sous ciel gris et plus sombres.
- [ ] Mur en ruine : replacé mais partiel ; profondeur et partie gauche non confirmées (il faut une photo prise d'ailleurs).
- [ ] Devantures trop simples : cadres rouges unis, vitrines sombres, portes absentes, colonne de la boulangerie absente.
- [ ] Auvents plats et sans épaisseur ; store de la boulangerie et lettrage différents de l'original.
- [ ] Moellons encore trop gros et réguliers ; joints et pierres d'angle à reprendre.
- [ ] Fenêtres encore trop identiques (formes, bois, volets, garde-corps).
- [ ] Pavés trop clairs, trop réguliers, sans caniveau ni arcs de pose ; grille au milieu de la rue absente.
- [ ] Pignon gris : plus étroit et plus simple que sur la photo, pierre de couronnement et enseigne ronde absentes.
- [ ] Maison jaune : angle trop marqué, avancée du rez-de-chaussée et petit store absents.

### Éléments absents
- [ ] Trottoir et suite des potelets devant l'immeuble d'angle, panneaux sens interdit et fléché fidèles.
- [ ] Mur d'enclos : portail, piliers, jardinières ; arbre plus naturel ; maison à lucarne (aile trop haute : 11 m au lieu d'environ 5, lucarne absente).
- [ ] Panneau « Les Terrasses de l'Enclos », présentoir au milieu de la rue, voiture, personne assise.
- [ ] Terrasse plus remplie, tables de la boulangerie, chevalets, bacs à fleurs.
- [ ] Dessin de la maison sur le chevalet de La Petite Auberge.
- [ ] De loin, les bâtiments reconstruits restent des volumes sans fenêtres.

### Coupole de la basilique
- [ ] Couverture trop sombre et brillante, nervures peu visibles de loin.
- [ ] Feuillage des chapiteaux corinthiens, moulures des corniches.
- [ ] Aile blanche à droite (fenêtres cintrées, balustrade).

### Non vérifié
- [ ] Distances, largeurs et angles des façades : les deux photos sont prises presque au même endroit.
- [ ] Fenêtres hautes les plus éloignées de l'immeuble 161 (répétées sans preuve).
- [ ] Essai à la main, nuit, secteurs voisins en image, coupole vue d'ailleurs.
- [ ] Photos de façade de face à prendre sur place.
- [ ] Commerces actuels (la référence date de 2013).
- [ ] La voiture se bloque à x 771, z 3 (défaut plus ancien que le pilote).
- [ ] Reste de la rue de Lille : 44 bâtiments recensés dans `docs/facades-lille/INVENTAIRE.md`, très peu reconstruits. Lot suivant seulement après validation.

## 2. Rond-point Gambetta
- [ ] Valider les détails (panneaux, lampadaires, parking, arbres) ; choisir le centre de l'anneau.
- [ ] Immeubles autour : la plus grande différence avec les photos.
- [ ] Texte des panneaux, abri, sanitaires, kiosque, raccords avec les rues automatiques.
- [ ] Second rond-point côté Sainte-Beuve ; jardin de la place Godefroy.
- [ ] Performances à mesurer programmes fermés (mesures non concluantes).

## 3. Sols
- [ ] Nouveau sol essayé sur 6 secteurs seulement ; extension aux 308 autres après accord.
- [ ] Sol uniformément vert hors routes et bâtiments.

## 4. Voitures et son
- [ ] Écouter l'accélération sportive (le ralenti est validé).
- [ ] Essayer berline, citadine, SUV ; utilitaire et poids lourd à faire.
- [ ] Dégâts, route mouillée, roues indépendantes, réaction aux véhicules mobiles.
- [ ] Vue intérieure ; changements de rapport, son hors chaussée et curseurs à vérifier à l'oreille.
- [ ] Virages serrés et 8 ponts à rejouer avec la nouvelle conduite.

## 5. Carte entière
### Absent (présent dans les données IGN)
- [ ] Haies, ponts, murs, ruines, clochers, antennes, pylônes, réservoirs.
- [ ] Voie ferrée, gares, trains ; terrains de sport, cimetières, tunnels, parcs, aires de jeux.
- [ ] Apparence propre des écoles, mairies, complexes sportifs.
- [ ] Port : grues, conteneurs, ferry, pontons et digues en volume.
- [ ] Piétons et circulation à Boulogne, intérieurs, enseignes.

### Approximatif
- [ ] Façades et vitrines répétitives, toits.
- [ ] Nausicaá, basilique, hôtel de ville, palais, colonne, phare, château (douves, pont), portes, beffroi, remparts.
- [ ] Végétation, mobilier, bateaux ; éclairage de nuit sans vraie lumière ni phares.

### Défauts connus
- [ ] 107 lieux avec plus de 4 m d'écart entre route et relief (maximum 28 m à Wimille).
- [ ] 4,2 % des nœuds routiers non reliés ; interdictions de tourner non gérées.
- [ ] Berges en dents de scie ; bords de carte nus.
- [ ] Mémoire graphique jusqu'à 4,8 Go (fuite non vérifiée) ; perte de 10 à 13 % d'images en phase 9 non expliquée.
- [ ] 97 bâtiments sans hauteur (6 m par défaut).

### Jamais vérifié
- [ ] Collisions secteur par secteur, escaliers, parkings, objets flottants, positions des commerces, hauteurs réelles.

Les points des parties 3 à 5 viennent des rapports de `docs/` et n'ont pas tous été revérifiés le 09/12.

## Sources et licences
Données : © IGN (Licence Ouverte 2.0), © contributeurs OpenStreetMap (ODbL). Photos de référence : auteurs et licences dans
`docs/pilote-lille/SOURCES.md`. Personnages : Microsoft Rocketbox (MIT). Sons : voir `docs/SONS-SPORT.md` et `docs/licences/`. Piliers de l'enceinte : modèles générés par IA fournis par le propriétaire, licence non confirmée.
