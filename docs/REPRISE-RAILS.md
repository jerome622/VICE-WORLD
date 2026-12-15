# Reprise du chantier ferroviaire (mis à jour 15/12/2026, après le réseau actuel)

Règles : un seul agent, pas de sous-agent, commits locaux, AUCUN push. Ne jamais commiter `main.ts`, `mes-objets*`, voitures, véhicules, modèles de tiers (toujours lister les fichiers avec `git add`). Vite (5173) laissé allumé. Edge en mode INVISIBLE (voir plus bas).
Sauvegardes : `F:\VICE-WORLD-sauvegarde-avant-chantier-final` (avant caténaires) et `...-avant-aiguillages`.

## Réseau actuel : TERMINÉ (commits 4f56c2b, d3e386d, 20773f9, dde1aaf, 9ccf332 ; avant :  les précédents d2f2089, b0ec3f9, 6ac7961)
Détail et limites dans `docs/RAILS-INVENTAIRE.md`, sections 18 à 24 :
- 18 caténaires ; 19 passages à niveau ; 20 mur de soutènement ;
- 21 signaux : mât en treillis + échelle + plate-forme + tête à feux éteints (d'après Street View N1) ; type, sens et côté inconnus ;
- 22 gares : 4 auvents IGN redessinés ouverts sur poteaux (liste `tools/boulogne/rails-auvents.py` -> `rails-auvents.json`, masquage des blocs via `AUVENTS` dans `monuments.ts`), bande blanche de quai ; hauteurs supposées ;
- 23 ponts routiers : 15 routes en pont près des voies (`tools/boulogne/rails-ponts-routiers.py`), dalle 0,7 m + balustrade ; un seul pont comparé ;
- 24 : port (rien de confirmable : 8 voies d'Outreau restent « statut non confirmé »), appuis de caténaire 25 -> 1 point sans poteau, défaut de ballast NON corrigé (vient du relief), 16 aiguillages non reconstruits faute de donnée.
Non fait dans le réseau actuel : tranchées et talus (couleur du terrain), bancs / abris vitrés / escaliers de quai, hall de gare (bloc IGN), niveaux de détail.

## Étape 4 : réseau historique, BLOQUÉ faute de données (section 25 de RAILS-INVENTAIRE.md)
Aucun tracé fiable des lignes disparues dans la zone (relation OSM Boulogne-Bonningues entièrement à plus de 20 km ; pas de `razed` ni de `tram` dans les données). Rien reconstruit, rien inventé. Couche existante inchangée (`&histo=oui`, 19 voies désaffectées en bande herbeuse, sans rails).
Pour reprendre : trouver un tracé daté (cartes d'état-major, cadastre ancien, Archives du Pas-de-Calais, inventaire du patrimoine Hauts-de-France, OpenHistoricalMap) AVANT de dessiner quoi que ce soit ; ne pas dessiner de rails rouillés sur les voies `disused` sans accord (supposition).

## Niveaux de détail : FAIT (commit 9ccf332)
Petits détails à moins de 500 m, ballast et rails à 1 100 m, traverses à 170 m ; mesure en triangles (pas en FPS). Reste : fondu à l'apparition, ballast à moindre détail au loin, FPS en jeu.

## Prochaines actions possibles
1. Valider avec l'utilisateur à l'œil : signaux, auvents de Boulogne-Ville, ponts routiers (rien testé à la main en conduite).
2. Wimereux et Pont-de-Briques : regarder les quais en captures (non regardés).
3. Hall de gare de Boulogne-Ville (bloc IGN 280/247) ; bancs, abris vitrés, escaliers de quai.
4. Talus et tranchées (couleur du terrain), les 14 autres ponts routiers à comparer en captures.
5. Lot 20 des routes (en attente de la fin du chantier ferroviaire).

## Outils (F:\VICE-WORLD-tests, hors dépôt)
- `rails-vue.mjs` : captures du jeu, hauteur de cible relative au sol. `TAG=x node rails-vue.mjs nom:x:z:hauteur:cibleX:cibleZ:hauteurCible` -> `rails-vues/vx-nom.jpg`. `rails-aig-test.mjs` = ancienne version (hauteur de cible absolue).
- `edge-vue.mjs` : Edge pour Google. INVISIBLE (par défaut, ça marche) : `CDP_PORT=9338 node edge-vue.mjs <url> <png> 22000`. Street View : `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=lat,lon&heading=..&fov=90`, attendre 22 s. Satellite : `https://www.google.com/maps/@lat,lon,19z/data=!3m1!1e3`. Si « webSocketDebuggerUrl null » : attendre 3 s, réessayer sur le port 9338. Images Google = références seulement, jamais copiées dans le dépôt.
- `geo.py x z` : jeu -> GPS. `caten-compte.mjs` : compte des poteaux et appuis manquants.
- Typage : `node node_modules/typescript/bin/tsc --noEmit -p .` (avec `C:\Program Files\nodejs` dans le PATH).
- Régénérations : `python tools/boulogne/pn-routes.py` après `rails-actuel.mjs` ; `rails-auvents.py` et `rails-ponts-routiers.py` si les secteurs changent.

## Pièges
- Coordonnées des secteurs (`public/data/boulogne/<id>.json`) : en DÉCIMÈTRES (x, y, z des routes ; ring des bâtiments).
- OSM ne donne ni type ni côté ni sens des signaux et des aiguillages : tout est déduit ou supposé ; le dire.
- Ne pas confondre supposé et vérifié : chaque section d'inventaire liste ce qui n'est PAS testé (pas de FPS mesuré en jeu, pas de test à la main).
