# Rond-point Gambetta : détails (08/12/2026), en attente de validation

Seul ce rond-point est modifié. Palm Bay, conduite, autres carrefours et secteurs : inchangés.
Sauvegarde avant : F:/VICE-WORLD-sauvegarde-avant-gambetta-details-20261208.

## Google Maps : non utilisé
Ses conditions d'utilisation interdisent de tracer ou relever des objets d'après la vue satellite ou Street View, même sans
copier d'image. Aucune donnée n'en provient. Tu peux le consulter et signaler les écarts.

## Sources libres
- IGN BD ORTHO 2018, 2021, 2024 (Licence Ouverte 2.0) ; OpenStreetMap (ODbL).
- Photos de rue Panoramax (CC BY-SA 4.0), `docs/gambetta/rue`, utilisées comme références seulement :

| N° | Identifiant | Date | Auteur |
|---|---|---|---|
| 0 | `7f6b8cd0-3de3-4737-aca9-d5c14f78d87f` | 2025-04-22 | thetornado76 |
| 1 | `78fdc226-e160-4111-918d-6a242ba8ddfc` | 2018-12-31 | motocultrice |
| 2 | `324082a0-a87c-448e-a12f-9b46d6be87ae` | 2025-04-22 | thetornado76 |
| 3 | `0b9379b6-c1a1-4e23-b1d4-ab474a39296c` | 2025-04-22 | thetornado76 |
| 4 | `75240359-7db5-47e8-878c-aa1f911fc9d1` | 2018-12-31 | motocultrice |
| 5 | `9ebcf132-bfbf-48ca-8832-6c82e16f1b27` | 2018-12-31 | motocultrice |
| 6 | `6e798ab0-c3e0-49e5-9ef0-36b4d0018240` | 2015-05-23 | H@mlet |
| 7 | `a0cdbd0c-eccd-4c15-b6d9-b5a43dbfd95d` | 2018-12-31 | motocultrice |
| 8 | `1e031c05-9436-4af1-8406-c5dd39fb5ad6` | 2025-04-22 | thetornado76 |
| 9 | `cda2a6ba-6f9d-41a8-b3c5-105db4544704` | 2025-04-22 | thetornado76 |
| 10 | `e03456e7-6cbb-4319-9fc7-a2e317aadde0` | 2018-12-31 | motocultrice |
| 11 | `6feaf6e0-52de-46ed-9477-406784959e53` | 2025-04-22 | thetornado76 |
| 12 | `25782cca-0287-483f-a453-2896a9092481` | 2018-12-31 | motocultrice |
| 13 | `f86ea0fc-8740-4ab9-b749-3b58db54ddb6` | 2025-04-22 | thetornado76 |
| 14 | `dd943cbf-c1da-4a14-86ce-8cb21bb61695` | 2025-04-22 | thetornado76 |
| 15 | `370a2daf-56d6-4305-a7a8-46a880e3867e` | 2018-12-31 | motocultrice |
| 16 | `41604dc0-95ec-4393-b5f6-5ab2da0939f5` | 2018-12-31 | motocultrice |

## Ajouté ou corrigé
Branche sud prolongée de 7 m ; couronne en pavés sombres ; bordures abaissées aux passages ; 5 panneaux cédez-le-passage ;
2 panneaux ronds bleus sur les îlots ; poteau directionnel de l'îlot nord ; 6 lampadaires à deux têtes (éclairés la nuit) ;
potelets ; haies du massif nord-est ; 11 places et voitures dans le parking ouest ; flèches « tout droit » et « à gauche »
à l'entrée sud ; arbres du terre-plein sud et du massif nord-ouest ; bouée rouge.

## Vérifié / estimé
- **Vérifié sur au moins une photo** : existence de chaque élément ci-dessus.
- **Estimé** : positions (environ 1 m, relevées à l'œil), hauteurs, tailles, couleurs, nombre et espacement des potelets,
  voitures garées (leur présence change dans la réalité), forme des îlots en volume.

## Comparaisons
- `details3/comparaison-ciel.jpg` : IGN, ancien automatique, après.
- `details/comparaison-rue.jpg` : 8 photos réelles au même point et même cap, ancien, après (version avant les deux
  dernières corrections : panneau sud et arbres).
- `details3/comparaison-corrigee.jpg` : vues 2, 7 et 12 après correction.
Position et cap des photos sont approximatifs ; le cadrage du jeu n'est pas identique.

## Essais (pilote automatique, pas un essai à la main)
Trois trajets en voiture complets sans blocage ni montée sur une surface en relief ; traversée à pied de l'îlot central ;
tests Boulogne et `tsc` sans erreur (`essais-4.json`). Un essai intermédiaire s'était bloqué sur des arbres que j'avais mal placés.

## Défauts restants
- Panneaux sans texte ni pictogramme (poteau directionnel, flèche des ronds bleus) ; panneau publicitaire absent.
- Abri à toit ondulé et sanitaires du parking, kiosque : absents. Bouée très simplifiée.
- Centre de l'anneau : les photos montrent un bassin (2015), des sapins (hiver 2018) et des plantes (2025) ; le jeu garde la
  jardinière. À toi de choisir.
- Rangée d'arbres est de la branche sud : incomplète. Parking ouest partiel (une seule rangée).
- Raccord avec les rues automatiques toujours perceptible aux limites de la zone.
- Façades des immeubles non retouchées : elles font la plus grande différence restante avec les photos.

## Performances (Ultra 1080p, images/s moyenne / 1 % bas, 3 passages alternés) : NON CONCLUANTES
| Vue | Ancien | Après |
|---|---|---|
| depuis le nord | 96/58, 88/60, 94/60 | 97/71, 94/60, 112/42 |
| depuis le sud | 94/60, 90/60, 101/70 | 100/62, 93/60, 156/112 |

Carte graphique occupée à environ 40 % par d'autres programmes, mesures dispersées. Aucune perte visible, sans certitude.
Mesures faites avant les deux dernières corrections (un panneau en moins, quelques arbres déplacés).
