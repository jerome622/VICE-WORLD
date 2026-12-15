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

## Reprise du 15/12 (après 3267e33) : FAIT (sections 26 à 31 de RAILS-INVENTAIRE.md)
1. Tranchées et talus : bande d'herbe qui suit le sol (d3883bd) ; `&talus=non` la retire ; pas de revêtement de pierre, un pic vert près d'une culée.
2. Hall de Boulogne-Ville : 4 blocs passés en béton / toit plat (94fb84f) ; le hall à toit courbe et façade vitrée n'est PAS reconstruit.
3. Mobilier de quai : bancs et lampadaires d'après les étiquettes OSM (f5a1f3b) ; escaliers : aucune donnée, rien dessiné.
4. Wimereux et Pont-de-Briques : implantation juste ; toit du bâtiment de Wimereux en tuiles (c41f8ff) ; Pont-de-Briques sans Street View.
5. 9 sites de ponts routiers comparés à Street View, garde-corps selon le pont (c83c527) : 2 sites sans référence exploitable.
6. Vérification des signaux (commit de cette section) ; conduite / FPS / nuit non testés.
Données modifiées à la main (sauvegardes dans `F:\VICE-WORLD-sauvegarde-avant-hall`) : `1203_14139.bati.json`, `1204_14150.bati.json`.

## Reprise 3 du 15/12 (après 056422b) : vérification de jour, FAIT (section 32 de RAILS-INVENTAIRE.md)
- 9 ponts routiers sur 10 revus en capture (celui de Condette non vu), signaux 18/18 (1 signal n'était jamais dessiné : repli sur la voie proche), 3 passages à niveau, mur, talus, gares : cohérents.
- Corrigé : pics verts de talus aux culées (84dc82f) ; signal orphelin (5621971).
- Bâtiments modifiés à la main : seules les 9 valeurs voulues diffèrent des sauvegardes, qui sont intactes.
- Références hall courbe / abri de Wimereux / pierre des talus : introuvables ; ce qui manque est décrit en section 32. Rien dessiné.

## Reprise 4 du 15/12 (après e2a408c) : PONTS ROUTIERS RECONSTRUITS (section 33 de RAILS-INVENTAIRE.md)
- Tabliers continus (balayés), culées au pied des pentes, parapets qui suivent la pente, béton et pierre texturés ; Condette = pont sur ruisseau (plus dessiné) ; passerelle de Pont-de-Briques non dessinée.
- Hypothèses listées en section 33 (épaisseurs, culées, pas de piles). Sauvegarde de l'ancien code : `F:\VICE-WORLD-sauvegarde-avant-hall\rails.ts.avant-ponts`.
- 16 aiguillages : aucune donnée fiable nouvelle, rien fait.
- Train des Tintelleries : jamais touché ; ne pas le déplacer sans autorisation.

## Reprise 5 du 15/12 (après 295cf6c) : recherches négatives (section 34 de RAILS-INVENTAIRE.md)
- Piles N1 / A16 et passerelle de Pont-de-Briques : aucune vue de dessous ni de face (Street View noir ou masqué, satellite vertical flou, web muet). Ouvrages conservés, incertitudes documentées.
- 16 aiguillages : raisons inchangées, rien reconstruit.
- Blocage général : tout ce qui reste à faire demande une donnée externe (plans, photos de dessous, tracés historiques datés).

## Reprise 6 du 15/12 : mur Beaucerf refait en talus de moellons (section 35)
- Street View a montré un talus incliné en pierre, pas un mur vertical : revêtement plaqué sur le relief. 13 extrémités de voie contrôlées (4 vues), rien d'anormal.

## Reprise 7 du 15/12 : bosse de ballast sous les ponts supprimée (section 36)
- Plafonnement des crêtes étroites de voie (corde ±35 m + 0,6 m). Vérifié Conincthun, Madare, Boulogne-Ville.

## Reprise 8 du 15/12 : revue des 16 aiguillages et des tramways (section 37)
- Aiguillages : 7 sont de simples jonctions, 5 hors réseau, 4 douteux : rien à reconstruire sans donnée. Tramways : pas de tracé en ligne (archives nationales TT 2349-2350 seulement).

## Prochaines actions possibles
1. Valider à l'œil avec l'utilisateur (rien testé à la main) : signaux, auvents, talus, ponts, gare.
2. Hall à toit courbe et façade vitrée de Boulogne-Ville (BLOQUÉ : plans de la reconstruction de 1962-63 ou mesures à fournir, voir section 32) ; abri vitré du quai de Wimereux ; glissières et séparateurs des ponts.
3. Mur de pierre / revêtement des talus (Street View rue Dutertre / boulevard Beaucerf montre un revêtement de pierre).
4. Sites de ponts 3 et 6 (pas de référence) ; sites de ponts 5 à 9 non vus dans le jeu.
5. Réseau historique : toujours bloqué (voir plus haut).
6. Lot 20 des routes (en attente de la fin du chantier ferroviaire).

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
