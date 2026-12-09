# Phase 1, sols : pilote 3 (08/12/2026), en attente de validation, NON généralisé

6 secteurs seulement. Bâtiments, véhicules, conduite, sons, Palm Bay et les 308 autres secteurs : inchangés.
Sauvegarde avant : F:/VICE-WORLD-sauvegarde-avant-sols3-20261208.

## Corrections par rapport au pilote 2
- Grain, joints, réparations et fissures calculés à l'écran selon la matière : nets de près (`soilDetail`, graphismes.ts).
- Nuances de teinte tirées de la photo aérienne IGN (voitures filtrées).
- Matière inconnue : à moitié la couleur vue du ciel, aucun joint inventé.
- Trottoirs du port, du centre et du front de mer en enrobé (d'après les photos ci-dessous, **étendu au secteur : estimation**).
  Haute-Ville inchangée, faute de photo.

## Références réelles
| Lieu | Référence |
|---|---|
| haute-ville-rue | **aucune photo de rue trouvée** |
| haute-ville-place | **aucune photo de rue trouvée** |
| centre-thiers | **aucune photo de rue trouvée** |
| centre-faidherbe | Panoramax `2794ddfe-37cc-4b68-b7fd-5534a9c6c7f6`, 2018-12-31, motocultrice, licence CC-BY-SA-4.0, à 59 m du lieu |
| port-gambetta | Panoramax `3963fd36-e64a-4a1a-9fce-53a87b5242ae`, 2025-04-22, thetornado76, licence CC-BY-SA-4.0, à 2 m du lieu |
| port-capecure | Panoramax `5e1de71a-95a2-4c2a-aaa3-9fdaf90f2560`, 2025-04-22, thetornado76, licence CC-BY-SA-4.0, à 46 m du lieu |
| port-quai | **aucune photo de rue trouvée** |
| mer-beuve | Panoramax `2b21fc23-c4cd-4714-a5fe-4075e9f96433`, 2018-12-31, motocultrice, licence CC-BY-SA-4.0, à 4 m du lieu |
| mer-nausicaa | Panoramax `f96d3f87-f0ef-49ec-8eac-1c4851209076`, 2025-04-22, thetornado76, licence CC-BY-SA-4.0, à 5 m du lieu |

Vue du ciel de référence : IGN BD ORTHO 20 cm (Licence Ouverte 2.0). Les photos servent seulement à comparer, jamais de texture.

## Comparaisons (`docs/sols-validation/v2/planche-photos.jpg`)
Photo réelle, jeu ancien, jeu pilote 3 au même point et dans la même direction, ciel IGN, ciel du jeu.
La position GPS et l'angle des photos sont approximatifs.

## Confirmé et estimé
| Secteur | Matière relevée | Usage relevé | Estimé | Surfaces (≥ 1 %) |
|---|---|---|---|---|
| 1203_14141 | 3.6 % | 17.3 % | 79.1 % | indéterminé minéral 52.4 %, trottoir 26.4 %, chaussée 7.3 %, pelouse 5.4 %, parking 3.3 %, pavés 1.8 %, espace paysager 1.3 %, bordure 1.0 % |
| 1204_14141 | 3.9 % | 28.8 % | 67.3 % | indéterminé minéral 47.8 %, trottoir 19.4 %, pelouse 11.6 %, gravier 8.1 %, chaussée 6.3 %, terrain de sport 1.8 %, parking 1.7 %, piste 1.5 %, pavés 1.2 % |
| 1202_14141 | 2.5 % | 22.1 % | 75.4 % | indéterminé minéral 47.5 %, trottoir 26.9 %, chaussée 11.4 %, pelouse 6.6 %, parking 2.7 %, boisé 1.8 %, bordure 1.3 %, quai en pierre 1.1 % |
| 1200_14141 | 0.1 % | 76.6 % | 23.3 % | béton industriel 45.2 %, pelouse 18.4 %, indéterminé minéral 15.2 %, trottoir 7.7 %, quai en pierre 6.0 %, chaussée 5.6 %, bordure 1.1 % |
| 1201_14140 | 1.3 % | 68.8 % | 29.9 % | béton industriel 42.4 %, indéterminé minéral 16.5 %, trottoir 12.8 %, chaussée 11.2 %, pelouse 8.8 %, parking 4.5 %, quai en pierre 2.6 %, bordure 1.2 % |
| 1201_14142 | 13.9 % | 39.0 % | 47.2 % | indéterminé minéral 34.2 %, pelouse 23.2 %, trottoir 12.9 %, chaussée 9.6 %, quai en pierre 5.6 %, boisé 5.6 %, sable 4.7 %, espace paysager 2.0 %, bordure 1.3 % |

Chaussées, parkings, zones industrielles, quais : usage relevé, couleur et usure estimées. Trottoirs, bordures, cours,
pavés (couleur, format), réparations et fissures : **estimés** (les fissures et reprises ne sont pas relevées sur place).

## Défauts restants
- **La Haute-Ville, la rue Thiers et le quai ne sont comparés à aucune photo.**
- Zones de stockage et zones techniques du port : non distinguées, aucune donnée.
- Flèches et marquages au sol réels absents ; bandes cyclables rouges absentes ; carrefours et passages piétons non refaits.
- Bordures en relief non refaites ; massifs et haies plantés absents.
- Raccords visibles en triangles aux carrefours (chaussées en volume qui se croisent).
- Parties non pilotes : ancien sol, liseré visible à la limite.
- Les 6 décalages route/terrain (dont 4 ponts) ne sont **pas corrigés** (phase relief laser).

## Performances (Ultra 1080p, images/s moyenne / 1 % bas) : NON CONCLUANTES
| Lieu | Ancien sol | Pilote 3 |
|---|---|---|
| haute-ville-rue | 66 / 40 | 72 / 44 |
| haute-ville-place | 54 / 23 | 77 / 48 |
| centre-thiers | 60 / 38 | 80 / 44 |
| centre-faidherbe | 65 / 33 | 78 / 37 |
| port-gambetta | 123 / 73 | 84 / 44 |
| port-capecure | 128 / 56 | 135 / 76 |
| port-quai | 152 / 66 | 157 / 66 |
| mer-beuve | 183 / 75 | 129 / 70 |
| mer-nausicaa | 169 / 77 | 132 / 73 |

D'autres programmes occupaient la carte graphique ; l'ancien sol lui-même est tombé de 85-115 à 54-66 en ville depuis le matin.
Écarts dans les deux sens : à remesurer, autres programmes fermés. Code vérifié (`tsc`), aucune erreur d'affichage.
