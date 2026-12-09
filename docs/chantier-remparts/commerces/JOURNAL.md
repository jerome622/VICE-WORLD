# Journal de l'agent commerces (09/12/2026)

## Lot 1 : recensement et premières devantures (04 h 15 à 04 h 45)

Fichier modifié : `src/boulogne/commerces.ts` (sauvegarde : `sauvegardes/04h24/`). Désactivé par `&remparts=non`.
Photos : `photos/` et `docs/pilote-lille/photos/` ; auteurs et licences dans `SOURCES.md` et `docs/pilote-lille/SOURCES.md`.
Positions et noms : OpenStreetMap (données du jeu du 07/12/2026).

### Reproduits (aspect vu sur une photo libre)

| Commerce | Façade (secteur/bâtiment) | Preuve | Date | Fiabilité |
|---|---|---|---|---|
| Café de la Mairie : enseigne, store, terrasse, pots | 1203_14141/340 | Dguendel « café de la Mairie » | 03/09/2017 | CONFIRMÉ |
| Tabac Goldenberg (absent d'OSM) | 1203_14141/340, pan voisin | même photo | 03/09/2017 | CONFIRMÉ |
| La Table du Beffroi : devanture bleue, store, ardoises, terrasse | /334 | Dguendel « La Table du Beffroi » | 03/09/2017 | CONFIRMÉ |
| La Place : bandeau, auvent, claustra, tables | /79 | Dguendel « La Place » | 03/09/2017 | CONFIRMÉ |
| Pharmacie de l'Hôtel de Ville : bandeau, emblème, croix | /878 | Dguendel « pharmacy » + rue de Lille | 03/09/2017 | CONFIRMÉ |
| Minirêves : store, potence, tourniquets | /276 | Txllxt 2010, Dguendel 2017 | 2010, 2017 | CONFIRMÉ |
| Les Annonciades : bandeau, store | /426 et /431 | Dguendel « Place de la Résistance » | 03/09/2017 | CONFIRMÉ |
| Un Courant d'Hair : bandeau, vitrine, potence | /460 et /461 | Dguendel « Rue Saint-Jean » | 03/09/2017 | aspect CONFIRMÉ, pan PROBABLE |
| Le Swan : potence verte | /285 | ekstijn (panoramio) | 23/10/2015 | CONFIRMÉ |
| Galerie d'art : chevalet « exposition du mois » | /288 | ekstijn | 23/10/2015 | CONFIRMÉ |
| Panneau « zone piétonne » | bas de la rue de Lille | Dguendel | 03/09/2017 | aspect CONFIRMÉ, position ESTIMÉE |
| Potence verticale « RESTAURANT » | 1204_14141/520 | Txllxt | 05/06/2010 | aspect CONFIRMÉ, rattachement PROBABLE |

Hauteurs, largeurs et places des tables : ESTIMÉES d'après les photos (aucune mesure).

### Connus par OSM seul (PROBABLE) : rien d'ajouté
`urbain.ts` leur pose déjà une enseigne sobre à leur nom : La Poivrière, La Pierre chaude, Froggy Blues, La belle barbue,
La belle époque, Ô à la bouche, La Cave de Monsieur Guy, La grange de Monsieur Guy, Minéraux Fossile Coquillage,
Au Panier gourmand, Casanova, Tazka, La petite Fringale, La Ferme Gourmande, L'Ilot Vert, La grillardine, La Gourmandise,
Bazilic, Taj Mahal, a l'intrigue, Les Terrasses de l'Enclos, Le Bouillon, Le Petit Cargo, Cocktail Cadeaux, Le Forban,
Le Petit, Le violon d'ingre.

Déjà faits par `lille-lot1.ts` (non refaits) : La Petite Auberge, Le Délice du Palais, The Vole Hole.

### Laissés de côté
- Vus sur des photos de 2010 mais absents d'OSM (probablement fermés) : Boulangerie Notre-Dame, Brocante,
  Boucherie Charcuterie Traiteur, Restaurant Le Parisien, La Scala, Century 21.
- La Cantine (devanture rouge, 2017) : OSM indique aujourd'hui « Le Bouillon » au même endroit.
- Locaux « vacant » d'OSM : aucune devanture.

## Accroc à signaler
Pour éviter les doubles enseignes, `commerces.ts` efface au chargement 8 panneaux automatiques de `hd.ts`
(liste `REPLACED`, positions relevées dans le jeu). Si `urbain.ts` ou les empreintes changent, la liste est à relever
à nouveau. Plus propre : un filtre dans `hd.ts` (hors de mes fichiers).

## Constatés chez les autres (non corrigés)
- 04 h 28 : `test-hd.mjs` échoue (« bâtiments flottants », 19).
- 04 h 30 : erreur navigateur dans `release` de `hd.ts` (`dispose` sur un enfant sans géométrie) ; disparue à 04 h 34.

## Contrôles (04 h 43)
Types : sans erreur. 11 tests sur 11 réussis. Captures dans `captures/` (`*-apres.png`, `*-avant.png` avec `&remparts=non`),
sans erreur navigateur au dernier passage. Après le dernier réglage de hauteur de l’enseigne du café : types et tests refaits.
Non testé : marche et conduite entre les terrasses, vue de nuit, coût en images par seconde (mesure isolée non faite).
