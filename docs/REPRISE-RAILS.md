# Reprise du chantier ferroviaire (mis à jour 15/12/2026)

Dernier commit avant cette reprise : 83b985a (mission 9). Un seul agent, pas de sous-agent, commits locaux, aucun push.
Sauvegarde : F:\VICE-WORLD-sauvegarde-avant-chantier-final (rails.ts, main.ts, manifest.json d'avant).

## Terminé
- Étape 1, points 5 : 15 secteurs ajoutés (Pont-de-Briques, sud d'Outreau, nord-est) ; 89 appareils sur 105 visibles ; raccords sans anomalie.

- Étape 2, caténaires : faites (699 poteaux, section 18 de RAILS-INVENTAIRE.md), commit « caténaires ».
- Passages à niveau : barrières, feux, croix dessinés (section 19), données rx/rz/w/bar/feu dans rails-actuel.json (relancer tools/boulogne/pn-routes.py après toute régénération de rails-actuel.mjs).
- Étape 3 commencée : mur de soutènement de Boulogne-Ville (section 20) ; reste ponts routiers, tranchées, talus, port.
- Navigateur : Edge visible autorisé par l'utilisateur ; script F:\VICE-WORLD-tests\edge-vue.mjs (VISIBLE=1 CDP_PORT=9338 node edge-vue.mjs <url> <png> <attente_ms>) ; Street View : https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=lat,lon&heading=..., attendre 22 s ; conversion jeu→GPS : python F:\VICE-WORLD-tests\geo.py x z.
- Constat Street View : au boulevard Beaucerf, murs de soutènement hauts le long de la voie (étape 3), portique à signal.

## À faire dans l'étape 1
- Corriger les petits défauts de bord de ballast ; contrôler appareils près des ponts, passages à niveau, limites de secteur.
- Les 16 non reconstruits (voir docs/rails-aiguillages.csv, colonne « détail ») : 8 nœuds à 2 branches, 3 hors réseau, 3 à 4 branches, 1 divergence trop lente (2954481532), 1 branches incohérentes. Ne rien inventer sans donnée.

## Pas commencé
Étapes 2 (reste), 3 à 7 (signaux, passages à niveau, quais, gares, ouvrages, réseau historique, niveaux de détail).
Recherche Google Maps / Street View : outil navigateur non utilisé (ouvrirait une fenêtre : accord explicite demandé par les règles) ; sources utilisées jusqu'ici : OpenStreetMap, IGN (BD TOPO, photo aérienne).

## Outils
F:\VICE-WORLD-tests : rails-aig-test.mjs, rails-aig-tour.mjs (construit tous les appareils puis écrit aig-inventaire.json), rails-aig-perf.mjs. Puis `python tools/boulogne/aiguillages-inventaire.py`, carte F:\VICE-WORLD-tests\rail\carte9.py.
Ne pas commiter : main.ts, mes-objets*, voitures, véhicules, modèles de tiers.

## Prochaine action exacte
Signaux (28 en données OSM : améliorer la tête de signal ; type non documenté), puis ouvrages (murs de soutènement du boulevard Beaucerf vus sur Street View, ponts, tunnels, tranchées) : lire rails-actuel.json (sig, pn), comparer avec le rendu actuel dans rails.ts.
