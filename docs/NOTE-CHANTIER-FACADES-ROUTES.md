# Note du chantier façades et routes de la Haute-Ville (10 décembre 2026)

Cette note résume tout ce qui a été fait depuis le commit fc09683 (poussé le 9 décembre). L'état précis pour reprendre est à la fin de `docs/REPRISE-FACADES.md`. Rien dans ce travail n'a été jugé par l'utilisateur : les captures ont été faites sans fenêtre, jamais dans Firefox.

## Façades (519 bâtiments, rues des remparts de Boulogne-sur-Mer)

- Suivi : `docs/FACADES-SUIVI.csv` (colonne `statut_final`), `docs/FACADES-ETAT.json`, `docs/FACADES-VERIFIEES.json`, sources et traces dans `docs/FACADES-SOURCES.md`.
- Totaux à la fin : 164 vérifiées, 80 documentées, 247 reconstituées, 27 non rattachables, 1 à corriger (le 570). « Vérifié » veut dire comparé en couleurs, matériaux et portes à une photo Street View, pas au centimètre.
- Options de fiche ajoutées au moteur : rideau métallique (`rideau`, `rideauArc`), pierre refroidie (`gris`), stores, lanternes, niches aveugles (`nichesRez`), travées sur les arêtes latérales (845, 869), moellon désaturé de 40 %, petites annexes basses qui ne sont plus en tôle bleue.
- Fontaine de la rue de Lille et mur d'enclos corrigés.
- Défauts connus : emprise du 570 douteuse, baie noire du 165 non posée (165 ou 172 indécis), garages blancs du 394 et du 637 approximatifs, étages en enduit sur rez de moellon non rendus, 246 façades restées reconstituées faute de photo.
- Sources épuisées : Street View (anciennes dates 2013 à 2025), Commons, Panoramax. Les fiches de l'Inventaire Hauts-de-France sont bloquées aux robots.

## Routes et chaussées

- Suivi : `docs/ROUTES-SUIVI.md` (statut par rue) et `docs/ROUTES-INVENTAIRE.md` (1 281 rues nommées hors Haute-Ville).
- Code : `src/boulogne/releves-routes.ts` (relevés par rue, zones de pavés, lignes de rive), `rues.ts`, `hd.ts`, `graphismes.ts`, `sol.ts`. Tout se coupe avec `&routes=non` dans l'adresse.
- Fait : asphalte éclairci et neutralisé, trottoirs en enrobé par défaut hors Haute-Ville, pavés de la Haute-Ville, dalles de la rue de Lille sans bleu, placette Guyale en pavés, lignes de rive et lignes jaunes relevées sur Street View, rue Nationale, quai Gambetta, quai de la Vierge.
- Comparées à Street View : 68 rues sur 1 281. 1 213 restent à rechercher, aucune commune n'est terminée.
- Non fait : bandes cyclables, caniveaux, largeurs, niveaux, parkings, passages piétons hors relevés. L'orthophoto n'est pas chargée dans les secteurs pilotes.
- Règle inventée repérée : `road.id % 3 === 2` (trottoirs en pavés sans donnée), conservée seulement avec `&routes=non`.

## Liens et captures

- Un lien de caméra donné à l'utilisateur doit être ouvert pour de vrai, hors bâtiment et hors mur (le paramètre `cap` oriente maintenant aussi la caméra : `game.look(cap)` dans `main.ts`). Le crochet `__bras` a été retiré.
- Le cap du jeu est l'opposé du cap compas.

## Sauvegardes locales (F:\)

`VICE-WORLD-sauvegarde-avant-lille-20261209`, `-avant-8-corrections`, `-avant-routes`, `-avant-routes-lot2` à `-lot6`. Outils de capture et planches dans `F:\VICE-WORLD-tests`.

## Tests

`tsc --noEmit` propre. 11 fichiers `tools/boulogne/test*.mjs`, tous avec code de sortie 0 (`test-lille-lot1` n'imprime pas de ligne « OK »). Jamais lancés : conduite réelle, FPS, nuit complète, pluie sur les nouveaux pavés, iPad.

## Images non publiées

Les captures de comparaison avec Street View et les photos de référence (`docs/place-resistance/*.jpg`, `photos/`) viennent de tiers : elles sont gardées sur le disque F: mais pas publiées sur GitHub.
