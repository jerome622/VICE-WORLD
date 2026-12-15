# Reprise du chantier ferroviaire (mis à jour 15/12/2026, après le réseau actuel)

Règles : un seul agent, pas de sous-agent, commits locaux, AUCUN push. Ne jamais commiter `main.ts`, `mes-objets*`, voitures, véhicules, modèles de tiers (toujours lister les fichiers avec `git add`). Vite (5173) laissé allumé. Edge en mode INVISIBLE (voir plus bas).
Sauvegardes : `F:\VICE-WORLD-sauvegarde-avant-chantier-final` (avant caténaires) et `...-avant-aiguillages`.

## Réseau actuel : TERMINÉ (commits 4f56c2b, d3e386d, 20773f9, dde1aaf, puis les précédents d2f2089, b0ec3f9, 6ac7961)
Détail et limites dans `docs/RAILS-INVENTAIRE.md`, sections 18 à 24 :
- 18 caténaires ; 19 passages à niveau ; 20 mur de soutènement ;
- 21 signaux : mât en treillis + échelle + plate-forme + tête à feux éteints (d'après Street View N1) ; type, sens et côté inconnus ;
- 22 gares : 4 auvents IGN redessinés ouverts sur poteaux (liste `tools/boulogne/rails-auvents.py` -> `rails-auvents.json`, masquage des blocs via `AUVENTS` dans `monuments.ts`), bande blanche de quai ; hauteurs supposées ;
- 23 ponts routiers : 15 routes en pont près des voies (`tools/boulogne/rails-ponts-routiers.py`), dalle 0,7 m + balustrade ; un seul pont comparé ;
- 24 : port (rien de confirmable : 8 voies d'Outreau restent « statut non confirmé »), appuis de caténaire 25 -> 1 point sans poteau, défaut de ballast NON corrigé (vient du relief), 16 aiguillages non reconstruits faute de donnée.
Non fait dans le réseau actuel : tranchées et talus (couleur du terrain), bancs / abris vitrés / escaliers de quai, hall de gare (bloc IGN), niveaux de détail.

## Étape 4 : réseau historique (en cours, voir section 25 de RAILS-INVENTAIRE.md quand elle existe)
Lire d'abord `docs/RAILS-INVENTAIRE.md` sections 3 à 6 (sources Wikipédia, liste des lignes disparues) et `src/boulogne/rails-historique.ts` / `tools/boulogne/rails-historique.mjs` (couche existante `&histo=oui`).
Reste à faire : Portel, Outreau (faisceau Loubet, hoverport, aciéries), Wimereux, voie métrique Boulogne-Bonningues, tramways ; puis niveaux de détail.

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
