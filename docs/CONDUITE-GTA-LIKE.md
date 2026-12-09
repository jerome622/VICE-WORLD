# Conduite inspirée de GTA V (sans en copier le code ni les ressources)

État : **prototype sur une seule voiture, non validé** (pas encore essayé par le joueur).

## Audit de l'ancienne conduite (`src/vehicle.ts`)
Pas de masse ni de pneus : vitesse imposée, la voiture suit son nez ; accélération irréaliste (80 km/h en 2 s) ; dérapage ajouté
par un angle de glisse ; ni boîte, ni transfert de masse, ni suspension.

## Architecture retenue
Modèle maison `src/physique.ts` (sans affichage), branché dans `Vehicle` ; collisions, sol et ponts existants réutilisés.
Moteur externe (Rapier) écarté : il faudrait reconstruire les collisions des 314 secteurs en volumes physiques, et le charger
à chaque secteur. Modèle à deux essieux (« bicyclette ») : les roues gauche et droite ne sont **pas** calculées séparément.

## Prototype : la sportive garée au départ
Les autres voitures et Palm Bay sont inchangés par le prototype. `&conduite=ancienne` dans l'adresse remet l'ancienne physique.
Les autres voitures de Boulogne ont le réglage de direction plus réactif de la phase 9.2 (non essayé non plus).

| Fait | Détail |
|---|---|
| Direction | angle réduit avec la vitesse, montée et retour progressifs, contre-braquage assisté |
| Pneus | courbe d'adhérence, cercle de friction, patinage, sous-virage et survirage |
| Masse | transfert avant/arrière au freinage et à l'accélération |
| Moteur | couple, 6 rapports automatiques, marche arrière, frein moteur, propulsion |
| Freins | ABS simulé, frein à main sur l'arrière |
| Suspension | roulis, tangage, caisse qui suit les bosses avec retard (visuel ; pas de ressort par roue) |
| Sol | hors chaussée (herbe, trottoirs) : adhérence 72 % ; pentes prises en compte |
| Chocs | glissement le long de l'obstacle ou petit rebond |
| Caméra | champ élargi avec la vitesse, légère inclinaison |

## Pas fait
Dégâts, sons moteur, route mouillée, traction/4x4 essayées, autres catégories (citadine, SUV, utilitaire, poids lourd),
roues indépendantes, réaction aux véhicules mobiles, rapport affiché en marche arrière seulement par « R ».

## Mesures (`node tools/boulogne/mesure-conduite.mjs`, terrain d'essai, pas la carte)
| Essai | Résultat |
|---|---|
| 0-50 / 0-100 km/h | 2,5 s / 5,8 s |
| Freinage 50 / 100 km/h | 9 m / 36 m ; sur herbe à 50 : 12 m |
| Rayon de virage à 20 / 50 / 100 | 4 m / 27 m / 127 m (la vitesse tombe à 75) |
| Demi-tour à 20 km/h | 2,6 s, 8,6 m de large |
| Slalom à 60 | 2,6 m d'écart |
| Frein à main à 60 | 59° de glisse, reprise en 0,9 s |
| Côte à 10 % | 62 km/h après 4 s |
| Mur | non traversé, marche arrière possible |
| Vitesse de pointe | 227 km/h |

Dans le jeu (navigateur caché) : démarrage et conduite sans erreur. Non essayés avec le prototype : ponts, portes des remparts,
changement de monde, fluidité par qualité. Les 9 tests existants et la compilation passent.

## Suite
Essai du joueur, réglages, puis généralisation aux autres catégories ; ensuite sons et dégâts.

## Réglage du 08/12 (retour du joueur : braquage mou, marche arrière catastrophique)
Adhérence en virage +20 % (hors frein à main), volant deux fois plus rapide. Marche arrière : suit les roues sans glisser,
braquage réduit avec la vitesse, 22 km/h maximum. Rayon à 50 km/h : 27 → 20 m ; à 100 : 127 → environ 80 m.
Sauvegarde avant : F:\VICE-WORLD-sauvegarde-avant-braquage-20261208. Pas encore essayé par le joueur.

## 08/12 : réglage validé par le joueur, puis étendu aux 4 types
Berline (traction), citadine (traction), SUV (4x4, penche plus) et sportive (propulsion) : réglages dans `SPECS` (src/physique.ts).
0-100 : 5,8 / 7,7 / 8,5 / 7,7 s. Mesure par type : `node tools/boulogne/mesure-conduite.mjs sedan|compact|suv|sport`.
Berline, citadine et SUV pas encore essayés par le joueur. Pas d'utilitaire ni de poids lourd (aucun modèle).
