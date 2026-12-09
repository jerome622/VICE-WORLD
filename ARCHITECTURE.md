# VICE-WORLD — état technique et feuille de route

## Scène de référence

Le quartier procédural reste la scène de référence et le mode lancé à l’ouverture. Il contient un réseau rectangulaire de 20 intersections (5 × 4), une voiture jouable, 8 voitures de trafic, 12 piétons, des feux, des collisions de bâtiments et une caméra à la troisième personne. Le déplacement au clavier et à la manette est conservé.

### Commandes

- À pied : ZQSD ou WASD pour bouger, Maj pour courir, E pour entrer dans la voiture, Espace pour sauter.
- En voiture : Z/W accélérer, S freiner ou reculer, Q/A/D tourner, E sortir à l’arrêt.
- Souris : cliquer dans la scène puis bouger pour orienter la caméra; Échap libère le pointeur.
- Manette : stick gauche déplacement/direction, stick droit caméra; A courir, Y entrer/sortir, X sauter.
- Carte : M agrandit la carte; clic pour poser un waypoint; flèches puis Entrée quand la carte est focalisée; Échap referme la carte ou efface le waypoint.
- Le bouton « Charger secteur OSM » commute entre la scène procédurale et le secteur réel pilote.

### Limites connues de la scène procédurale

Le quartier est une grille synthétique, pas une ville issue de données géographiques. Le routage GPS suit les intersections de cette grille. Les voitures suivent des boucles déterministes et les piétons des segments de trottoir; les déplacements ne simulent ni règles de circulation complètes ni navigation piétonne vers un objectif. La circulation et les piétons procéduraux sont suspendus dans le mode OSM.

## Réseau partagé

`src/road-network.ts` expose maintenant les 20 `ROAD_NODES`, leurs `ROAD_EDGES`, les voisins du graphe, un chemin Dijkstra pour le GPS, et un graphe `SIDEWALK_GRAPH` de segments et de coins de trottoir. `src/traffic.ts` vérifie les arêtes du graphe pour construire ses boucles; `src/pedestrians.ts` construit ses itinéraires à partir des arêtes du graphe de trottoirs. Le minimap et le GPS utilisent ce même réseau routier.

## Secteur cartographique pilote

Le secteur Palm Bay est un mode indépendant, importé depuis OpenStreetMap et crédité dans l’interface et dans `public/data/palm-bay/README.md`. L’extrait importé (instantané du 5 décembre 2026) donne 74 segments de route découpés pour rendu, 49 empreintes de bâtiment et un graphe routier de segments. Les bâtiments sont rendus comme volumes simples depuis leurs emprises; les routes comme bandes planes. Il n’y a pas de terrain, niveaux d’altitude, façades détaillées, trafic ou piétons OSM.

Les quatre tuiles JSON sont chargées à proximité du joueur (tuile courante et voisines à moins de 12 m) et libérées lorsque le joueur s’éloigne à plus de 70 m. Un seul chargement de tuile est traité à la fois, avec un passage de frame entre créations. En quittant le mode OSM, toutes les géométries/materials des tuiles sont supprimées et libérées; le manifeste et le graphe routier restent en mémoire. Les simulations procédurales masquées sont mises en pause sans accumuler de temps de rattrapage.

### Comparaison au quartier fictif

| Sujet | Quartier procédural | Palm Bay OSM |
|---|---|---|
| Source | Grille conçue pour le prototype | Extrait OSM local crédité, ODbL |
| Réseau | 20 intersections régulières, routes connectées | Géométrie routière irrégulière; graphe OSM pour le GPS |
| Bâtiments | Modèles procéduraux du décor actuel | 49 emprises converties en volumes simples |
| Circulation | 8 véhicules, feux et 12 piétons | Pas encore de trafic ni de piétons OSM |
| Chargement | Scène de référence conservée en entier | Quatre tuiles, chargement/déchargement à proximité |
| Carte | Grille, joueur, destination et itinéraire | Routes OSM, joueur, destination et itinéraire |

## Mesures et règle d’extension

Build de production exécuté avec `npm run build` (sortie de vérification isolée hors de `dist`) : réussite; TypeScript passe; bundle JavaScript minifié de 641 031 octets (168,68 Ko gzip); CSS 7 415 octets; les fichiers pilote OSM totalisent 45 495 octets. Vite émet son avertissement habituel pour un chunk supérieur à 500 Ko. La durée observée de la commande complète dans cette session est d’environ 4 secondes; le rapport Vite indique environ 215 ms pour le build après transformation.

Cette mesure statique ne donne ni FPS en jeu, ni mémoire GPU, ni pic de RAM navigateur. Le contrôle direct de la fenêtre Firefox active n’a pas fourni d’état lisible pendant cet audit. **Aucune densité ni surface n’a donc été augmentée** : l’extension est conditionnée à une mesure en jeu sur la cible RTX 3050 8 Go / 16 Go RAM. Relever scène procédurale puis OSM, après 60 secondes de chauffe et pendant 3 minutes : FPS moyen et 1 % low, mémoire du processus, mémoire GPU si disponible, temps de démarrage et temps de chargement d’une tuile. Répéter à 8 puis 12 voitures et 12 puis 20 piétons; ne retenir la hausse que si le 1 % low reste ≥ 30 FPS et si le pic de mémoire est stable. Pour agrandir la carte, répéter ensuite avec une tuile supplémentaire à la fois.

## Vérification

Commande : `npm run build`. Le build de cette version passe. Pour ne pas écraser le `dist` ou perturber un serveur Vite déjà actif, les vérifications de cette session ont écrit leurs sorties dans un dossier temporaire externe au projet, puis l’ont supprimé. Aucun redémarrage de serveur n’est nécessaire pour ces changements; actualiser la page déjà ouverte pour les voir.
