# Inventaire des espaces publics et du patrimoine de la Haute-Ville (agent espaces, 09/12/2026)

Sources : points OSM des 4 secteurs (comptés dans l'enceinte `inRemparts`), `monuments.json` (IGN + OSM), code `monuments.ts`, `espaces.ts`, `urbain.ts`, rapport de la nuit (`docs/chantier-remparts/espaces/JOURNAL.md`).
État : présent / approximatif / absent. Fiabilité : CONFIRMÉ, CONFIRMÉ-DONNÉES, PROBABLE, ESTIMÉ, INCONNU.

## Dans l'enceinte : comptage OSM
Bancs 38, poubelles 26, lampadaires 3 (OSM), arbres 6, mâts de drapeau 4, passages piétons 4, toilettes 3, boîte aux lettres 1, borne de recharge 1, parking 5, portes historiques 5 (Dunes, Degrés, Neuve, Aumont/Gayole, plus un doublon « viewpoint »), fontaines 2, mémoriaux 6, boîte à livres 1.

## Patrimoine
| Élément | Source | État dans le jeu | Fiabilité |
|---|---|---|---|
| Courtines, murs, tours (1087 segments) | monuments.json (IGN/OSM) | présent, pierre moellons | CONFIRMÉ-DONNÉES (tracé), teinte ESTIMÉE |
| Porte des Dunes | OSM, photos | présente (`gates`) | PROBABLE |
| Porte Neuve | photos Commons, IGN, laser | refaite la nuit (bastions à pans) | PROBABLE, détails ESTIMÉS |
| Porte Gayole / Aumont | OSM, photos | présente + fenêtre | place de la fenêtre ESTIMÉE |
| Porte des Degrés | OSM | passage bouché (murs OSM sur l'axe) | non corrigé, INCONNU (voir plus bas) |
| Château-musée, Beffroi, Basilique, Hôtel de ville, Palais impérial, Palais de justice | monuments.json + photos | présents (modèles de la nuit) | PROBABLE |
| Fontaine Louis XVI | IGN + photo Commons | pavillon de pierre (la nuit) | emprise CONFIRMÉE, décor ESTIMÉ |
| Fontaine de Boulogne (Bullant) 797.9,-28.5 | OSM | ABSENTE | non traitée : pas de photo, point proche d'un mur |
| Parterres place Godefroy | photo Commons, IGN | présents | position PROBABLE |

## Mobilier patrimonial (ce lot)
| Élément | Source | Avant | Après | Fiabilité |
|---|---|---|---|---|
| 4 mâts de drapeau (hôtel de ville) | OSM man_made=flagpole | absents | mâts + drapeaux | position CONFIRMÉE-DONNÉES, forme et drapeaux ESTIMÉS |
| Mémorial sans nom 644.3,77.3 | OSM historic=memorial | absent | stèle de pierre sur socle | position CONFIRMÉE-DONNÉES, forme ESTIMÉE (nature inconnue) |
| Fontaine/mémorial Auguste Angellier 556.5,148.3 | OSM | absent | stèle + vasque | position CONFIRMÉE-DONNÉES, forme ESTIMÉE |
| Mémorial Eugène de Rosny 845.7,11.2 | OSM | absent | piédestal + buste de bronze | position CONFIRMÉE-DONNÉES, forme ESTIMÉE |
| Boîtes à livres | OSM | absentes | petites armoires (si dans l'enceinte) | ESTIMÉ |

## Mobilier urbain (déjà dessiné par `urbain.ts`, non touché)
Bancs OSM (38), poubelles, bornes, boîte aux lettres : présents, positions CONFIRMÉES-DONNÉES. Lampadaires : 3 relevés OSM, les autres reconstitués le long des rues (ESTIMÉ). Murets : pierre dans l'enceinte.

## Absent faute de source (rien inventé)
Bateau égyptien (582,-33), plaque commémorative de la porte des Dunes (mur), Monument de l'Afrique du Nord (498,11, à vérifier), statues Henri II / Duchenne / Hamy / Souvenir français (hors de l'enceinte ou sans photo), obélisque Mariette.
