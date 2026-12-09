# Inventaire des commerces de la Haute-Ville (09/12/2026, agent commerces du grand chantier)

Source des noms et adresses : OpenStreetMap, requête Overpass sur le rectangle des remparts (seules des coordonnées de Boulogne envoyées), filtrée par `inRemparts` : 53 objets (script `scripts/osm.mjs`, résultat `osm.json`). Coordonnées jeu = x, z.
« Dans le jeu » : R = devanture ou enseigne refaite d'après photo (commerces.ts ou lille-lot1.ts) ; A = enseigne automatique sobre au nom OSM (urbain.ts, sans devanture propre) ; F = fiche de façade `devanture` (agent façades).
Niveaux : CONFIRMÉ (photo libre), CONFIRMÉ-DONNÉES (OSM), ESTIMÉ, INCONNU.

## Reproduits d'après photo (R)
| Commerce (OSM) | Adresse | x, z | Dans le jeu | Fiabilité | Source |
|---|---|---|---|---|---|
| Café de la Mairie (cafe) | 46 pl. de la Résistance | 643.8, 107.5 | R enseigne, store, terrasse, pots + tabac Goldenberg voisin | CONFIRMÉ | Dguendel 2017 |
| La Table du Beffroi (restaurant) | pl. de la Résistance | 636.4, 104.7 | R devanture bleue, store, ardoises | CONFIRMÉ | Dguendel 2017 |
| La Place (restaurant) | 14 pl. Godefroy | 692.9, 118.0 | R bandeau, auvent, claustra, tables ; fiche F bâtiment 79 | CONFIRMÉ (façade), intérieur ESTIMÉ | Dguendel 2017 |
| Pharmacie de l'Hôtel de Ville | 13 pl. Godefroy | 696.2, 89.2 | R bandeau, croix verte, emblème ; fiche F 878 | CONFIRMÉ (façade), intérieur ESTIMÉ | Dguendel 2017 (+ Txllxt 2010, croix vue rue de Lille) |
| Minireves (gift) | 2 rue de Lille | 703.9, 99.5 | R store, potence, tourniquets | CONFIRMÉ | Txllxt 2010, Dguendel 2017 |
| Les Annonciades (restaurant) | pl. de la Résistance | 624.0, 50.0 | R bandeau, store | CONFIRMÉ | Dguendel 2017 |
| Le Courant d'Hair (hairdresser) | pl. de la Résistance / rue Saint-Jean | 613.9, 26.2 | R bandeau, vitrine, potence ; fiche F 460 | aspect CONFIRMÉ, pan PROBABLE, intérieur ESTIMÉ | Dguendel 2017 |
| Le Swan (restaurant) | 18 rue de Lille | 729.3, 67.6 | R potence verte | CONFIRMÉ | ekstijn 2015 |
| Galerie d'art (absente d'OSM) | rue de Lille | ~738, 54 | R chevalet « exposition du mois » | CONFIRMÉ | ekstijn 2015 |
| « Haute-Ville » (restaurant) | rue du Château | 783.0, -1.4 | R potence verticale RESTAURANT | aspect CONFIRMÉ, rattachement PROBABLE | Txllxt 2010 |
| La Petite Auberge, Le Délice du Palais (boulangerie 765.4, 22.7), The Vole Hole (pub 775.7, 5.5) | parvis / rue de Lille | | R par lille-lot1.ts | voir lot Lille | |
| Bâtiment 286 (brasserie voisine), 337 (café de la Mairie, côté Godefroy) | pl. Godefroy | | F fiche de façade | PROBABLE | Txllxt 2010 |

## Connus par OSM seul : enseigne automatique (A), devanture ESTIMÉE ou sans photo
| Commerce | Type | Adresse | x, z | Remarque |
|---|---|---|---|---|
| La Poivrière | restaurant | 15 rue de Lille | 719.5, 62.4 | sans photo récente identifiée |
| Froggy Blues | pub | 21 bis rue de Lille | 729.6, 49.2 | sans photo |
| Minéraux Fossile Coquillage | art | 27 rue de Lille | 732.4, 44.2 | sans photo |
| La belle époque | restaurant | 5 rue de Lille | 705.1, 80.0 | sans photo ; côté gauche de la photo 2010 « rue de Lille NE » : restaurant « Le Parisien » (fermé depuis ?) |
| La Cave de Monsieur Guy | restaurant | rue de Lille | 709.7, 94.7 | sans photo |
| La grange de Monsieur Guy | restaurant | 6 rue de Lille | 712.1, 89.7 | sans photo |
| La Pierre chaude | restaurant | 19 rue de Lille | 724.2, 55.9 | sans photo |
| La belle barbue | bar | rue de Lille | 737.8, 58.6 | sans photo |
| Cévé | restaurant | 30 rue de Lille | 739.7, 54.4 | même immeuble que la galerie d'art (ekstijn 2015) |
| La grillardine | restaurant | 36 rue de Lille | 748.6, 43.6 | sans photo |
| Au Panier gourmand | convenience | 35 rue de Lille | 742.3, 34.6 | sans photo |
| Casanova | deli | 39 rue de Lille | 746.3, 26.2 | sans photo |
| L'Ilot Vert | restaurant | 40 rue de Lille | 754.5, 35.6 | sans photo |
| La Ferme Gourmande | restaurant | 44 rue de Lille | 761.0, 27.6 | sans photo |
| Tazka | restaurant | 43 rue de Lille | 751.3, 20.1 | sans photo |
| La petite Fringale | fast-food | rue de Lille | 755.1, 16.6 | sans photo |
| Bazilic | restaurant | rue de Lille | 761.7, 6.9 | sans photo |
| La Gourmandise | confiserie | rue de Lille | 775.5, 13.8 | sans photo |
| laverie au centre | laverie | rue du Château | 792.9, -8.8 | sans photo |
| Le Comptoir des Remparts | restaurant | 2 rue du Château | 805.6, -22.4 | sans photo |
| Les Terrasses de l'Enclos (+ chambres d'hôtes, B&B) | restaurant / hébergement | | 726.5, -83 | sans photo |
| Ô à la bouche | restaurant | pl. Godefroy | 701.9, 109.3 | sans photo |
| Le Bouillon | restaurant | 3 pl. Godefroy | 642.9, 117.7 | « La Cantine » (devanture rouge, 2017) vue sur d'anciennes photos au même endroit : non reproduite (non confirmée) |
| Le Petit Cargo | peinture/déco | 30 pl. de la Résistance | 618.3, 93.1 | sans photo |
| Cocktail Cadeaux | cadeaux | pl. de la Résistance | 608.9, 86.3 | sans photo |
| Le Forban | antiquités | pl. Godefroy | 686.5, 124.5 | sans photo |
| a l'intrigue | vêtements | 48 rue Saint-Martin | 895.1, 69.7 | sans photo |
| Le Petit | encadreur | | 551.2, 57.9 | sans photo |
| La Boulonnaise | chambres d'hôtes | 18 rue d'Aumont | 699.3, 176.7 | sans photo |
| chambre d'hôtes sans nom | | | 709.7, 183.2 | INCONNU |
| tailleur sans nom | | | 900.3, 60.2 | INCONNU |

## Locaux vacants (OSM) : aucune devanture
La petite boutique de Paris (27-29 rue de Lille, 734.6, 39.7) ; L'étoile des mers (10 rue de Lille, 717.7, 83.2) ; trois locaux sans nom (748.6, 23.3 ; 611.9, 83.4 ; 709.7, 151.2). Rien à dessiner.

## Équipements non commerciaux (non traités ici)
Office de tourisme / points d'information (671.4, 80.4 ; 553.7, 3.7 ; 902.6, -20.5), boîte à livres (702, 282.4).

## Vus sur d'anciennes photos, absents d'OSM aujourd'hui (probablement fermés)
Restaurant Le Parisien, La Scala (chevalets rouge « La Scala » sur la photo Dguendel 2017 de la rue de Lille, devant le Café de la Mairie voisin du 13), Boulangerie Notre-Dame, Brocante, Boucherie Charcuterie Traiteur, Century 21. Non reproduits.

## Bilan
53 objets OSM dans l'emprise : 12 reproduits d'après photo, 30 environ connus par OSM seul (enseigne automatique), 5 locaux vacants, 3 équipements, 2 INCONNU.
