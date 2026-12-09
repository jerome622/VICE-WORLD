# Phase 9 — finition de Boulogne-sur-Mer (07/12/2026)

## Corrigé
- **Mer en pleine campagne** : relief IGN RGE ALTI grossier (pas de 50 m, 3 km autour) — `tools/boulogne/horizon.mjs`, `public/data/boulogne/horizon.json`.
  Les alentours sont nus : ni routes, ni bâtiments, ni arbres.
- **Quais en dents de scie** : bord droit le long des quais IGN (`src/boulogne/bords.ts`). Il avance de 2,5 m dans l'eau (choix de rendu).
- **Haies en boules** : touffes de feuilles, 3 silhouettes.
- **Ponts infranchissables** (trouvé pendant les essais) : les voies sur pont se marchent et se roulent.
- **Conduite** : les roues peuvent mordre de 1 m sur le bas-côté (0,35 m avant).
- **Monuments** : pierre éclaircie (beffroi, remparts, château) ; porte des Dunes : portes latérales et baies ; plaque au-dessus des passages.

## Essais dans le navigateur (`tools/boulogne/trajets.mjs`, pilote automatique : ce n'est pas un essai à la main)
| Trajet | À pied | En voiture |
|---|---|---|
| Porte Neuve, des Dunes, Gayole | franchies | franchies |
| Porte des Degrés (sentier piéton) | passage franchi, arrêt 9 m après sur un obstacle | bloquée (normal : piétons) |
| Centre, Haute-Ville, Outreau | réussi | **bloqué** |
| Saint-Martin | réussi | réussi |
| Le Portel | réussi | bout de rue atteint ou presque |
| Wimereux (pont) | réussi (385 m) | **bloqué avant le pont** |
| Wimille | réussi (avant les changements) | **bloqué** (avant les changements) |

Les blocages en voiture sont surtout « roues hors chaussée » dans les virages serrés. Part du pilote et part du jeu **non départagées**.
Palm Bay → Boulogne → Palm Bay : réussi, aucune erreur ; voiture à 57 km/h à Palm Bay. GPS : un trajet de 2 490 m calculé.
Les 9 tests automatiques et la compilation passent.

## Fluidité (RTX 3050, 1920×1080, moyenne à pied / voiture)
| Qualité | Phase 9 | Mémoire graphique |
|---|---|---|
| Faible | 226 / 219 | 0,5 Go |
| Moyen | 153 / 183 | 1,3 Go |
| Élevé | 101 / 113 | 2,2 Go |
| Ultra | 57 / 66 | 3,7 Go |

Jusqu'à 4,8 Go après plusieurs déplacements (comme en phase 8). Fuite mémoire : non vérifiée spécifiquement.
Les chiffres de la phase 8 (Moyen 209) ne sont pas comparables : le même jour, **l'ancien code** donne 171 / 205 et le nouveau 150-155 / 177-179,
soit **environ −10 à −13 %** dus à la phase 9. Sans le relief des alentours : 160 / 185 ; sans les haies : 153 / 179. Cause précise non isolée.

## Pas fait ou encore faux
- Conduite dans les rues serrées (ci-dessus).
- Berges sans tracé « quai » à l'IGN : toujours en dents de scie.
- Nausicaá : inchangé (pas de photo extérieure suffisante). Basilique, hôtel de ville, palais, colonne, phare : inchangés.
- Château : pas de douves ni de pont d'entrée. Formes des portes toujours identiques, hors porte des Dunes.
- Traversée complète des communes, escaliers, parkings : non testés. Captures bord de carte et haies : « après » seulement.
- Captures : `PHASE9-CAPTURES/avant` et `apres`.

## Fichiers modifiés
Nouveaux : `src/boulogne/bords.ts`, `tools/boulogne/horizon.mjs`, `tools/boulogne/trajets.mjs`, `public/data/boulogne/horizon.json`.
Modifiés : `src/boulogne/main.ts`, `nature.ts`, `rues.ts`, `amenagements.ts`, `monuments.ts`, `jeu.ts`, `tools/boulogne/vues-monuments.mjs`.

## Références ajoutées (non intégrées au jeu)
Les deux photos « remparts » de `REFERENCES-PHASE8.md` montraient Crémieu et Saint-Malo. Remplacées par :
- porte : [File:Postcard- Boulogne-sur-Mer - Porte des Dunes, sent June 1915 (6319400706).jpg](https://commons.wikimedia.org/wiki/File:Postcard-_Boulogne-sur-Mer_-_Porte_des_Dunes,_sent_June_1915_(6319400706).jpg) — CC BY 2.0
- porte : [File:Boulogne-sur-Mer - Grande Rue - View SE on Porte des Dunes.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Grande_Rue_-_View_SE_on_Porte_des_Dunes.jpg) — CC BY-SA 4.0
- porte : [File:Boulogne-sur-Mer - Grande Rue - View East on Porte des Dunes.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Grande_Rue_-_View_East_on_Porte_des_Dunes.jpg) — CC BY-SA 4.0
- gayole : [File:Boulogne-sur-Mer - Porte Gayolle.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Porte_Gayolle.jpg) — CC BY-SA 3.0
- gayole : [File:De Porte Gayole in Boulogne-sur-Mer, RP-P-1971-271.jpg](https://commons.wikimedia.org/wiki/File:De_Porte_Gayole_in_Boulogne-sur-Mer,_RP-P-1971-271.jpg) — CC0
- gayole : [File:Boulogne-sur-Mer (62), porte Gayolle 3.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_(62),_porte_Gayolle_3.jpg) — CC BY-SA 4.0
- degres : [File:Boulogne-sur-Mer - Porte des Degrés.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Porte_des_Degr%C3%A9s.jpg) — CC BY-SA 3.0
- degres : [File:Boulogne-sur-Mer - Ville Haute - Rampart of Fortifications - Porte des Degrés - View West.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Ville_Haute_-_Rampart_of_Fortifications_-_Porte_des_Degr%C3%A9s_-_View_West.jpg) — CC BY-SA 4.0
- degres : [File:Boulogne-sur-Mer (62), porte des Degrés 3.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_(62),_porte_des_Degr%C3%A9s_3.jpg) — CC BY-SA 4.0
- chateau : [File:Boulogne-sur-Mer - Ville Haute - Rampart of Fortifications - View NW on Basilica of Notre-Dame de Boulogne & Le Château Comtal.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Ville_Haute_-_Rampart_of_Fortifications_-_View_NW_on_Basilica_of_Notre-Dame_de_Boulogne_%26_Le_Ch%C3%A2teau_Comtal.jpg) — CC BY-SA 4.0
- chateau : [File:Boulogne-sur-Mer - Ville Haute - Rampart of Fortifications - View SE on Le Château Comtal.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Ville_Haute_-_Rampart_of_Fortifications_-_View_SE_on_Le_Ch%C3%A2teau_Comtal.jpg) — CC BY-SA 4.0
- chateau : [File:Boulogne-sur-Mer (62), château comtal, cour intérieure, salle comtale.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_(62),_ch%C3%A2teau_comtal,_cour_int%C3%A9rieure,_salle_comtale.jpg) — CC BY-SA 4.0
- beffroi : [File:Beffroi de Boulogne.jpg](https://commons.wikimedia.org/wiki/File:Beffroi_de_Boulogne.jpg) — CC BY-SA 4.0
- beffroi : [File:Boulogne-sur-Mer - Ville Haute - Rampart of Fortifications - View NW towards le Beffroi - Belfry de Boulogne.jpg](https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer_-_Ville_Haute_-_Rampart_of_Fortifications_-_View_NW_towards_le_Beffroi_-_Belfry_de_Boulogne.jpg) — CC BY-SA 4.0
- beffroi : [File:Boulogne beffroi.JPG](https://commons.wikimedia.org/wiki/File:Boulogne_beffroi.JPG) — CC BY-SA 1.0