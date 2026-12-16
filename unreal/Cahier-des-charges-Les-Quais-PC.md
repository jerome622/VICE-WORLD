# Boulogne-sur-Mer — Les Quais
## Cahier des charges du jeu PC

**Version 1.0 — document de cadrage · Prototype de référence : v12**  
**Plateforme cible : Windows PC · Moteur confirmé : Unreal Engine 5.8.4 · Mode : solo**

Ce document distingue ce qui est **confirmé**, ce qui **existe dans le prototype navigateur**, et ce qui est **à produire ou à valider dans Unreal**. Les seuils de performance sont des cibles proposées, pas des mesures ni une configuration minimale annoncée.

## 1. Vision du jeu

**Les Quais** est un jeu d’exploration urbaine et de conduite à la troisième personne dans un quartier reconnaissable de Boulogne-sur-Mer. Le joueur incarne un coursier. Il peut découvrir le port et le front de mer à pied, en voiture ou en trottinette électrique, ou se lancer dans une livraison au quai Gambetta.

**Promesse :** reconnaître les lieux, sentir la différence entre rouler et marcher, et pouvoir s’arrêter pour regarder un décor qui tient à hauteur de joueur. La boucle courte alterne **explorer → choisir un moyen de déplacement → suivre un itinéraire ou improviser → arriver et s’arrêter**. L’inspiration des jeux urbains en monde ouvert concerne la liberté de déplacement ; aucune licence, carte, marque ou ressource de GTA n’est reprise.

**Public visé :** joueurs PC intéressés par l’exploration, la conduite accessible ou Boulogne-sur-Mer. Français au lancement du MVP. Pas de compte ni de connexion requise pour jouer au MVP.

## 2. État du développement

| Livrable | État constaté | Conséquence pour le PC |
|---|---|---|
| Prototype `boulogne-quais/`, version 12 | Jouable dans le navigateur : marche, voiture, trottinette RGB, exploration, mini-carte et livraison. | Sert de référence fonctionnelle ; reste disponible et indépendant. |
| Carte du secteur | Fond OSM et IGN, terrain, voirie, emprises, toits, parvis, plages, quais, parkings et points d’intérêt. Le niveau de détail est variable. | Réutiliser les sources et leurs coordonnées ; vérifier chaque import et reprendre les zones trop simplifiées. |
| Nausicaá et ses abords | Extérieurs, arrière côté plage, parvis, bancs, cabines, La Kabane et Blue Bar représentés. Certains détails sont interprétés. | Priorité au rendu de proximité, à la fidélité des volumes et aux surfaces accessibles. |
| Livraison au quai Gambetta | Trajet d’environ 501 m dans le prototype ; ses collisions de parcours et la condition de victoire ont été testées automatiquement. Pas de recette complète dans Unreal. | Recréer la boucle puis valider une partie complète manuellement sur PC. |
| Projet `LesQuais-PC/LesQuais.uproject` | Descripteur créé. Unreal Engine 5.8.4 détecté. Aucun niveau importé, contrôle dans l’éditeur ni exécutable validé à ce stade. | Première étape : ouvrir le projet, vérifier le moteur et importer le secteur témoin. |

## 3. Périmètre et priorités

### Premier secteur jouable — preuve de qualité

Construire une **portion continue** autour de Nausicaá : tronçon de route, parvis et accès, côté plage, zone du petit bar et portion de quai visible. Ce secteur sert à valider le rendu du concept **dans une caméra jouable**, le terrain, les collisions et les trois modes de déplacement. Une mission complète jusqu’au quai Gambetta n’est pas exigée à ce premier jalon.

### MVP PC — première version à livrer

- **Côté ville :** Nausicaá, boulevard Sainte-Beuve dans la zone utile, parvis, entrées visibles, trottoirs, bordures, commerces documentés et accès de stationnement visibles.
- **Côté plage :** contournement de Nausicaá, digue, sable sec et humide, cabines, garde-corps et passages, bancs, petit mobilier, **La Kabane de Plage** au toit rouge et **Blue Bar** comme terrasse saisonnière distincte.
- **Côté port :** raccord continu jusqu’au quai Gambetta, quais, eau, bateaux de décor, bornes et zone de livraison.
- **Jouabilité :** exploration libre, marche, voiture, trottinette RGB, mission, commandes et aide, pause, redémarrage et version Windows autonome pour la recette interne ; mode d’installation à définir.

**Hors MVP :** ville entière, intérieurs visitables de Nausicaá et des commerces, parking souterrain visitable, circulation simulée, foule dynamique, police, combat, multijoueur, économie et météo ou marée dynamiques. Rien de cette liste ne doit être présenté comme déjà prévu pour une date de sortie. Le mobilier et les bars sont des éléments de décor, pas des commerces interactifs au MVP.

## 4. Exigences fonctionnelles

| ID | Exigence | Critère de réception |
|---|---|---|
| JEU-01 | Exploration libre à la troisième personne, sans chrono ni objectif obligatoire. | Démarrer directement en exploration ; marcher jusqu’à la plage et revenir sans impasse invisible ni déclenchement de livraison. |
| JEU-02 | Marcher et courir ; caméra orientable à la souris. La caméra évite les murs et limites du terrain. | Tester le parvis, les escaliers, la terrasse et les passages du garde-corps à hauteur de joueur. Pas de sol traversé ni de caméra derrière une paroi opaque dans les cas testés. |
| JEU-03 | Voiture jouable : accélérer, tourner, freiner, reculer, monter et descendre à l’arrêt. | Démarrer près de Nausicaá, rejoindre Gambetta, s’arrêter dans la zone, puis ressortir sans apparaître dans un mur ou dans l’eau. |
| JEU-04 | Trottinette électrique moderne, guidon et roues animés, vitesse plafonnée à **25 km/h**, LED RGB réglables. Point de départ près de la voiture et repère dédié sur la mini-carte lorsqu’elle est garée. | La trouver depuis le départ, y monter, accélérer, braquer, changer les LED, freiner et descendre. La couleur est visible en jeu en plein jour ; prendre la trottinette ne déclenche pas la livraison. |
| JEU-05 | Livraison express : le chrono démarre à l’entrée dans la voiture en mode mission. Itinéraire indiqué. Livrer en voiture au quai Gambetta avant la fin. | Tester une réussite, un arrêt hors zone, une arrivée trop rapide, une expiration, une relance et une transition vers l’exploration libre. |
| JEU-06 | Interface : mini-carte orientée, position du joueur, véhicules garés, route et destination en mission ; état du véhicule, vitesse, chrono, aide au contexte. | Comprendre où aller et comment monter sans documentation externe. La mini-carte, les messages et le chrono restent lisibles en 1080p. |
| JEU-07 | Menu principal : Jouer, Exploration libre, Options, Quitter. Pause et Recommencer pendant la partie. | La pause suspend le chrono et les commandes. Le redémarrage remet les véhicules et la mission à leur état initial sans effacer les réglages. |
| JEU-08 | Réglages enregistrés localement : affichage, graphismes, volumes et sensibilité. Clavier et souris obligatoires ; manette à valider après le premier secteur. | Fermer et rouvrir le jeu ; retrouver les options, et pouvoir rétablir les réglages par défaut. La reprise d’une mission en cours n’est pas exigée au MVP. |
| JEU-09 | Signalement d’un acteur hors du terrain : retour au dernier emplacement sûr ou au départ, avec message clair. | Tester une sortie de limites, une voiture coincée et un retour après une chute. Aucun blocage ne nécessite de fermer l’application. |

**Commandes PC à conserver comme base :** ZQSD ou flèches pour se déplacer ou conduire ; souris pour la caméra ; **E** pour monter/descendre ; **Espace** pour freiner en véhicule ; **C** pour les LED ; **Échap** pour la pause ; **R** pour recommencer avec avertissement si une mission est en cours. Proposition : **Maj** pour courir ; commandes remappables, dispositions AZERTY et QWERTY à tester.

**Paramètres de référence de la livraison :** 90 s à partir de l’entrée dans la voiture, rayon cible de 7,5 m et vitesse inférieure à 2,2 m/s pour valider, d’après le prototype. Conserver ces valeurs pour le premier test, puis stabiliser le réglage selon la conduite PC. Aucun réglage final de difficulté n’est encore validé.

## 5. Direction artistique et fidélité des lieux

**Référence de rendu :** `boulogne-quais/art/key-art.png`, approuvée par l’utilisateur. Le concept fixe le niveau de finition, la lumière, la profondeur et la densité visuelle. **Le plan réel garde la priorité** sur la position des rues, le relief, la silhouette de Nausicaá et les emplacements documentés. Ne pas copier un volume ou déplacer une rue pour reproduire la composition d’une seule image.

| ID | Exigence visuelle | Vérification en jeu |
|---|---|---|
| VIS-01 | Lumière de littoral chaude et directionnelle, ciel bleu nuancé, nuages avec volume, ombres de contact lisibles. Pas de voile gris uniforme. | Comparer une vue depuis le quai et une depuis le parvis, à la même heure de jeu, à la palette et au contraste du concept. |
| VIS-02 | Sols différenciés et texturés à l’échelle : chaussée, dalles, pierre, béton, bois, sable sec et humide. Joints, bordures et raccords lisibles sans motifs trop répétitifs. | Captures à hauteur de marche et au ras du sol. Les matériaux restent distincts en ombre et au soleil. Pas de surface flottante ou de texture étirée dans les zones contrôlées. |
| VIS-03 | Nausicaá reconnaissable sur tout le tour : volumes, toit, vitrages, panneaux, entrées visibles et parvis. Façades avec épaisseur, reflets et ombres, pas de grandes parois provisoires dans les vues témoins. | Comparer quatre vues d’Unreal : arrivée, parvis, arrière côté plage et retour par le quai. Vérifier les volumes par rapport aux références IGN et aux photos disponibles. |
| VIS-04 | Plage et port lisibles : transition humide au rivage, eau et reflets, accès au sable, bancs, cabines, terrasses et mobilier. | Marcher du parvis jusqu’au sable et au bar, puis longer le quai. Vérifier les raccords, l’orientation des bancs, le passage libre et l’absence d’objets au milieu de la conduite. |
| VIS-05 | Personnage, voiture jaune et trottinette cohérents avec le décor : échelles, matières, ombres au sol, roues au contact et pose du coursier sur la trottinette. | Comparer à pied puis en mouvement avec les caméras de jeu. Vérifier que ni le personnage ni les deux véhicules ne flottent sur la zone testée. |
| VIS-06 | Cohérence visuelle entre les quatre côtés, pas uniquement dans une capture de présentation. | Présenter les quatre vues témoins **et** une traversée continue en jeu, sans image précalculée à la place de la 3D. Validation artistique par l’utilisateur avant extension de la carte. |

**Statut documentaire des détails :** chaque repère majeur doit être marqué **mesuré/cartographié**, **confirmé par photo** ou **interprété**. Les références saisonnières (terrasses, cabines, parasols) peuvent représenter un jour d’été, sans prétendre décrire l’état du jour. Aucune photo de référence n’est intégrée comme texture sans autorisation.

## 6. Son, confort et accessibilité

- **Ambiances MVP :** mer et vent par zones, activité portuaire discrète, transitions progressives en s’approchant du rivage. Les sources ou créations sonores doivent être documentées.
- **Sons d’action :** pas distincts sur pavés, bois et sable ; moteur de voiture, roulement de trottinette, freinage, interaction, lancement et fin de mission. Pas de musique imposée pour valider le premier secteur.
- **Confort :** vitesse caméra réglable, sous-titres ou équivalents visuels pour toute information portée par un son, volumes séparés. Le chrono urgent et la destination ne doivent pas dépendre de la seule couleur.
- **Lisibilité :** interface française sans texte tronqué, réglage plein écran/fenêtré, option de réduction des effets de caméra s’ils sont ajoutés (flou ou secousses).

## 7. Architecture et migration vers Unreal

| Domaine | Choix ou règle de mise en œuvre |
|---|---|
| Projet | Projet natif séparé `LesQuais-PC/`. Le prototype Web ne sert pas de dépendance à l’exécutable Windows. Garder une version jouable identifiable à chaque jalon. |
| Terrain et géographie | Importer le relief IGN, les repères de voirie et les emprises dans un même repère local ; documenter l’origine, la transformation mètres → centimètres et les axes. Contrôler distances et altitudes avant d’ajouter les bâtiments. Les coordonnées navigateur ne sont pas des unités Unreal. |
| Assets | Auditer les modèles existants avant import. Préserver UV, matériaux, textures et animations réutilisables ; vérifier orientation, taille, pivots et collision. Utiliser un format d’import Unreal compatible avec chaque asset. Les matériaux et effets codés dans Three.js sont à reconstruire dans Unreal. |
| Décor et collisions | Séparer rendu et collision ; instancier le mobilier répété ; utiliser LOD ou Nanite selon le type d’asset et les mesures. Distinguer terrain, garde-corps, marches, terrasses, accès voiture et zones d’eau. Garder les entrées et voies de circulation libres. |
| Hydrologie | Niveau d’eau fixe au MVP, raccord terrain/eau, matériau côtier, reflets à vérifier sur le PC cible. Ne pas promettre une simulation de marée. |
| Gameplay | Séparer les contrôles du personnage et des véhicules, l’état de la mission, la mini-carte et les sauvegardes. L’implémentation Blueprint/C++ et la solution véhicule se valident après un premier essai dans l’éditeur. |
| Rendu PC | Essayer les fonctions natives adaptées (éclairage indirect, reflets, ombres), puis choisir leurs réglages après mesure. Prévoir au moins deux profils de qualité : rendu cible et profil allégé. Le PC de référence et le niveau de ray tracing restent à confirmer. |
| Sources et versions | Garder les données brutes, données converties et assets importés séparés. Mettre sous contrôle de version les sources, configs et contenus nécessaires ; exclure les caches et sorties générées. Utiliser Git LFS ou une solution équivalente pour les gros binaires avant le travail en équipe. |
| Contrôle éditorial | Pour le travail depuis Meshy, ouvrir d’abord le projet dans Unreal et connecter le serveur officiel de l’éditeur. Vérifier le projet et la carte chargés avant un import ou un enregistrement. |

**Contrôles d’échelle proposés pour la recette :** positions du parvis, de l’accès plage et du quai Gambetta recalées sur les mêmes repères ; écart maximal de 1 m aux points de contrôle comparés à la carte importée et justifié en cas d’écart. Ce seuil vérifie la conversion du projet, pas l’exactitude absolue d’un relevé topographique.

## 8. Performances et exécutable Windows

- **Cible proposée :** 1080p, 60 images/s sur un PC de référence à définir, en qualité cible ou avec un réglage d’upscaling documenté. Prévoir un profil permettant de privilégier la fluidité. Aucune compatibilité matérielle minimale n’est annoncée avant les mesures.
- Mesurer séparément les quatre vues et un trajet d’au moins 60 secondes à pied ou en véhicule, dans un **build Windows**. Relever FPS, 1 % low, temps CPU/GPU, VRAM/RAM, résolution, profil et upscaling. Première cible de stabilité proposée : 1 % low à 45 i/s sur le PC retenu. Si ce seuil n’est pas atteint, réduire le coût mesuré puis retester la même trajectoire.
- Vérifier le premier lancement et une session de recette sans outils développeur : menu, exploration, livraison complète, échec, redémarrage, options persistantes, fermeture propre. Aucun plantage ni blocage de progression accepté sur ce parcours.
- L’exécutable, les prérequis et le profil de qualité recommandé seront établis après le test sur le PC cible. Un lancement dans l’éditeur ne vaut pas validation du build final.

## 9. Données, droits et crédits

- **Géographie :** IGN RGE ALTI pour le relief ; BD TOPO pour des emprises et hauteurs ; LiDAR HD pour les toits ; BD ORTHO pour les tracés visibles ; OpenStreetMap pour réseau, points d’intérêt et données de terrain complémentaires. Conserver les dates, zones et licences des jeux utilisés, avec renvoi vers `boulogne-quais/credits.json` et `boulogne-quais/art/sources-lieux.md`.
- **Distribution :** conserver les attributions IGN et OpenStreetMap ; vérifier les obligations de la Licence Ouverte et de l’ODbL sur les données dérivées distribuées. Les marques, enseignes, logos, fresques et photos sont à vérifier avant toute publication. Si des droits sont incertains, remplacer l’élément par une création originale ou obtenir l’autorisation.
- **Références externes :** le dépôt VICE-WORLD reste une référence consultée, sans import de ses fichiers tant qu’une autorisation de réutilisation n’est pas établie. Archiver la provenance des modèles, sons et textures avant distribution.

## 10. Jalons, livrables et réception

| Jalon | Livrable | Condition de passage |
|---|---|---|
| M0 — Initialisation | Projet natif ouvert dans Unreal, connexion officielle opérationnelle, version du moteur et PC de test documentés. | Ouvrir la bonne carte, exécuter une scène minimale, identifier le matériel de test. |
| M1 — Secteur témoin | Carte jouable autour de Nausicaá avec terrain recalé, sols, entrées, plage et bar ; personnage, voiture et trottinette en test ; quatre vues témoins. | Accord sur le rendu en mouvement, vérification d’échelle et passages à pied, premier relevé des performances. Pas d’extension de carte avant ce retour. |
| M2 — MVP fonctionnel | Route continue jusqu’au quai Gambetta, mini-carte, chrono, réussite/échec, exploration libre et options ; son de base. | Jeux d’essai JEU-01 à JEU-09 exécutés sur la zone prévue ; bugs bloquants corrigés. |
| M3 — Version PC de recette | Build Windows autonome, guide de lancement, commandes, crédits, journal des tests et limites connues. | Exécution sur le PC de référence hors de l’éditeur ; recette d’un parcours complet et mesures de fluidité. Validation distincte avant publication. |

**Recette type :** (1) lancer le jeu et choisir l’exploration ; (2) faire le tour de Nausicaá et accéder à la plage ; (3) rejoindre La Kabane et identifier le Blue Bar ; (4) prendre la trottinette, changer les LED et descendre ; (5) lancer la mission en voiture, livrer à Gambetta ; (6) refaire un essai en échec et relancer ; (7) tester la pause, les options et le redémarrage. Pour chaque point : noter la version, le matériel, le résultat et le défaut éventuel. Distinguer visuellement confirmé, collision testée et non vérifié.

**Risques à suivre :** géométrie réelle parfois incomplète côté plage → interprétations signalées ; rendu du concept trop coûteux → validation sur une petite zone et deux profils ; différences de collision après import → recette à hauteur de joueur avant ajout de décor ; droits d’enseignes et d’images → revue avant publication ; dérive vers la ville entière → geler le périmètre MVP jusqu’à validation de M3.

**Décisions encore ouvertes :** matériel PC cible, mode de distribution, budget et calendrier, prise en charge manette, et degré de détail des zones non documentées. Aucune date ni coût n’est engagé par ce document. La prochaine décision concrète est de valider le secteur témoin dans Unreal et d’évaluer le rendu **en jeu** avec le concept à côté.
