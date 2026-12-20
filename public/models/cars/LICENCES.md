# Modèles de véhicules

Source : mint.gg (https://mint.gg/free-3d-models/<nom>), licence CC0 1.0 (domaine public, usage commercial permis, sans attribution).
Mint indique avoir généré lui-même chaque maillage et lui avoir appliqué la CC0 (https://mint.gg/3d-model-licenses). Vérifié page par page le 09/12/2026.

| Fichier | Page source | Style dans le jeu |
|---|---|---|
| silver-sedan-car.glb | silver-sedan-car | sedan |
| blue-hatchback-car.glb | blue-hatchback-car | compact |
| gray-station-wagon.glb | gray-station-wagon | wagon |
| gray-crossover-suv.glb | gray-crossover-suv | suv |
| white-delivery-van.glb | white-delivery-van | van |
| white-compact-coupe.glb | white-compact-coupe | sport |
| red-sedan-car.glb | red-sedan-car | sedan2 |
| navy-blue-sedan-car.glb | navy-blue-sedan-car | sedan3 |
| burgundy-hatchback-car.glb | burgundy-hatchback-car | compact2 |
| beige-hatchback-car.glb | beige-hatchback-car | compact3 |
| red-crossover-suv.glb | red-crossover-suv | suv2 |
| blue-crossover-suv.glb | blue-crossover-suv | suv3 |
| silver-crossover-suv.glb | silver-crossover-suv | suv4 |

Les 7 derniers modèles ont aussi été vérifiés « CC0 » page par page le 09/12/2026. Les variantes ont les cotes, la physique et le son de leur carrosserie de base.

Limites : maillage unique, roues détachées au chargement (elles tournent et braquent sur la voiture du joueur seulement) ; peinture d'origine conservée, seule la voiture du joueur est repeinte en noir mat.

## Trottinette « Dualtron Aminia » (ajoutée le 13/12/2026)

| Fichier | Source | Licence | Style dans le jeu |
|---|---|---|---|
| electric-stand-up-scooter-unfolded.glb | Innerscene Corp (innerscene.com), « Electric stand-up scooter, unfolded » | CC0 1.0 (indiqué dans le fichier) | scooter |

Ce n'est pas un modèle officiel Dualtron : c'est une trottinette électrique générique libre, utilisée comme Dualtron Aminia. Limites : pièces fusionnées en un seul maillage (couleur moyenne de chaque texture, sans les textures d'origine). Les deux roues (pneus, jantes, moyeux) sont détachées et tournent. Le pilote est le personnage Rocketbox du joueur (licence MIT, voir public/characters/LICENCE.md), figé dans une pose debout sur le plateau, visible seulement quand on conduit la trottinette.


## Trottinette « Angwatt F1 Max » (version améliorée du 14/12/2026)

Deux fichiers, `angwatt-cadre.glb` (cadre, guidon, bras de roue) et `angwatt-roue.glb` (une roue, utilisée deux fois), fournis par le propriétaire du projet (`ElectricScooter.glb` et `ScooterWheel.glb`), puis allégés pour le jeu (70 000 et 80 000 faces, textures couleur 2048 px, métal/rugosité 1024 px et relief 2048 px). Ce n'est pas un modèle officiel Angwatt. Source et licence des deux fichiers d'origine non vérifiées : à confirmer avant tout usage hors de ce projet. Pilote : même personnage Rocketbox que la Dualtron, pose propre à ce modèle.

## Trottinette « OOTD T30 » (ajoutée le 14/12/2026)

`ootd-t30-cadre.glb` : cadre à trois roues fourni par le propriétaire du projet (`Meshy_AI_electric_scooter_frame_20261213_image-to-3d-texture.glb`, généré par Meshy à partir d'une image), allégé à 70 000 faces (textures couleur 2048 px, métal/rugosité 1024 px, relief 2048 px). La roue est la même que celle de l'Angwatt (`angwatt-roue.glb`), utilisée trois fois : une à l'avant, deux à l'arrière. Ce n'est pas un modèle officiel OOTD. Source et droits des fichiers d'origine non vérifiés : à confirmer avant tout usage hors de ce projet.

## Trottinette « Langfeite GT3 » (ajoutée le 14/12/2026)

`langfeite-gt3-cadre.glb` : cadre fourni par le propriétaire du projet (`electric_scooter.glb`, 1 million de faces, compressé en Draco). Forme simplifiée à 120 000 faces, puis dépliée et recuite (couleur d'origine reportée sur une texture 3072 px) avec Blender. `langfeite-gt3-roue.glb` : roue « Splach 90/65-6.5 » fournie par le propriétaire du projet, allégée à 60 000 faces (textures 2048 / 1024 / 2048 px) ; elle sert trois fois (deux devant, une derrière). Ce n'est pas un modèle officiel Langfeite ni Splach. Source et droits des fichiers d'origine non vérifiés : à confirmer avant tout usage hors de ce projet.

## Monoroue électrique « Begode Future 14 » (ajouté le 14/12/2026)

`begode-future14-corps.glb` : coque, jambes et repose-pieds fournis par le propriétaire du projet (`bike_tail_light.glb`, 1 million de faces, compressé en Draco). `begode-future14-roue.glb` : roue à moteur intégré fournie par le propriétaire du projet (`hub_motor_wheel.glb`, 1 million de faces, compressé en Draco). Les deux ont été simplifiés (120 000 et 60 000 faces) puis dépliés et recuits avec Blender (textures 3072 et 2048 px). Ce n'est pas un modèle officiel Begode. Source et droits des fichiers d'origine non vérifiés : à confirmer avant tout usage hors de ce projet.

## Cyclomoteur « Motobécane AV88 » (ajouté le 14/12/2026)

`motobecane-av88-cadre.glb` (cadre, selle, guidon, moteur, garde-boue, béquille), `motobecane-av88-roue-arriere.glb` (roue avec pignon) et `motobecane-av88-roue-avant.glb` (roue avant) : fichiers fournis par le propriétaire du projet (`scooter.glb`, `bicycle_wheel.glb`, `bicycle_wheel(1).glb`, 1 million de faces chacun, compressés en Draco). Simplifiés (120 000 et 80 000 faces) puis dépliés et recuits avec Blender (textures 3072 et 2048 px). Ce ne sont pas des modèles officiels Motobécane. Source et droits des fichiers d'origine non vérifiés : à confirmer avant tout usage hors de ce projet.

## Poids lourd plateau « Scania » (ajouté le 14/12/2026)

`scania-plateau-cadre.glb` (cabine, châssis, plateau, grue de dépannage), `scania-plateau-roue-avant.glb` (roue avant) et `scania-plateau-roue-arriere.glb` (pneu large des 4 roues arrière jumelées) : fichiers fournis par le propriétaire du projet (`scania_truck.glb`, `truck_wheel.glb`, `truck_tire.glb`, environ 1 million de faces chacun, compressés en Draco). Simplifiés (150 000 et 60 000 faces) puis dépliés et recuits avec Blender (textures 2048 et 1024 px). Le modèle est mis à l'échelle à 6,4 m de long, 2,55 m de large, 3,6 m de haut. Ce n'est pas un modèle officiel Scania. Source et droits des fichiers d'origine non vérifiés : à confirmer avant tout usage hors de ce projet.

## Autobus urbain (ajouté le 20/12/2026)

`bus-carrosserie.glb` (carrosserie sans roues, 13 matières), `bus-pneu.glb` et `bus-jante.glb` (jante n° 4 de la série `rim_truck_001` à `014`, choisie parmi les 14 fournies) : fichiers fournis par le propriétaire du projet (`bus2_frag_hi.glb`, `tyre_truck_001_hi.glb`, `rim_truck_004_hi.glb`, dossier `F:\map\bus`). Origine et licence NON vérifiées : les noms de fichiers (`_frag_hi`, `_hi`, nœuds `wheel_lf_link`) ressemblent à ceux d'un jeu vidéo du commerce. À contrôler avant toute publication du dépôt.
