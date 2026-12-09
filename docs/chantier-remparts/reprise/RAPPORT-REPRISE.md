# Reprise et vérification du grand chantier des remparts — 09/12/2026 (11 h 15 à 12 h)

Aucune donnée ni aucun code du jeu n'a été modifié pendant cette vérification. Nouveaux fichiers seulement :
ce rapport, `captures/` (24 images), `planche-1/2/3.jpg`, et hors projet : `F:\VICE-WORLD-tests\reprise-vues.mjs`, `reprise-vues.json`, `vite-boulogne-build.mjs`.

## 1. Protection
- Copie complète du projet (sans `node_modules` ni `dist`) : `F:\VICE-WORLD-sauvegarde-chantier-20261209-reprise` (28 fichiers de code identiques à l'original, vérifié).
- Les 5 traces d'exécution des agents sont copiées dans `_traces-agents` de cette sauvegarde (avec leurs fichiers meta). Les journaux sont dans `docs/chantier-remparts/*/JOURNAL.md`.
- Point de départ du chantier : `F:\VICE-WORLD-sauvegarde-chantier-remparts-20261209-0410` (conservé).
- Git : rien enregistré ni envoyé (état vérifié : main = origin/main, 12 fichiers modifiés non suivis).

## 2. Tests
| Vérification | Résultat |
|---|---|
| TypeScript (`tsc --noEmit`) | 0 erreur |
| 11 tests `tools/boulogne/test*.mjs` | 11 réussis (camera, conduite, gambetta, gameplay, hd, lille-lot1, lille, monuments, rues, telechargement, test) |
| Dernière modification de `hd.ts` (05 h 31) | saine : elle remplace la boucle de `release()` par un parcours complet (corrige l'erreur `dispose` vue à 04 h 30) et branche commerces et espaces. Les tests passent avec elle. 0 erreur dans le navigateur sur les 24 vues. |
| Test non couvert | `test-hd` sur le seul secteur 1204_14141 (5 « flottants » du lot 1 rue de Lille, antérieurs au chantier) : n'est pas dans les 11, non relancé. |

## 3. Build de production
- `npm run build` officiel : réussi, mais il ne construit que `index.html` (l'ancien jeu). La page Boulogne n'est PAS dans ce build (aucune configuration Vite dans le projet). Constat préexistant, pas dû au chantier. Écrit hors de `dist` : `F:\VICE-WORLD-tests\build-reprise-20261209`.
- Build de la page Boulogne (configuration temporaire hors projet) : réussi, 61 modules, 959 ko (276 ko compressé), contient le code des remparts. Dossier : `F:\VICE-WORLD-tests\build-boulogne-reprise-20261209`.
- Avertissement de taille de morceau (> 500 ko) : sans gravité.
- `dist` du projet : non touché.

## 4. Fichiers modifiés depuis le départ du chantier
Modifiés : amenagements, batiments, data, hd, lille-lot1, lille, main, monuments, rues, sol, urbain (`src/boulogne/`).
Nouveaux : commerces, espaces, espaces-arbres, facades-donnees, facades-rendu, remparts (`src/boulogne/`).
`tools/` et `public/` (données) : inchangés. Cela correspond aux journaux des agents : sols (rues, sol, data, lille, main, amenagements, urbain), façades (batiments, lille-lot1, facades-*), commerces, espaces (espaces, monuments, espaces-arbres), coordination (remparts, hd).
Hors périmètre remparts : aucun changement détecté dans les données ; le code ajouté est protégé par `inRemparts` et `&remparts=non`. (Non testé ici : le rendu d'un secteur hors remparts.)

## 5. Recoupement avec les journaux
- 44 bâtiments : 43 fiches dans `facades-donnees.ts` (34 secteur 1203_14141, 9 secteur 1204_14141) + la face parvis du 196 dans `lille-lot1.ts` = 44. CONFORME.
- 12 rues : les 43 fiches se répartissent bien sur 12 rues (liste de BATIMENTS-CORRIGES.md). CONFORME.
- 12 devantures : `commerces.ts` définit 12 façades (Mairie, Tabac, Beffroi, La Place, Pharmacie, Minirêves, Annonciades, Un Courant d'Hair, Swan, Galerie, potence restaurant, panneau zone piétonne). CONFORME.
- 184 contre 187 : l'audit initial (docs/audit-sols-remparts) compte 187 zones ; la copie adaptée du superviseur en trouve 184 au départ. Les 3 zones manquantes sont toutes « Porte Neuve » (marche, pieds décalés, trottoir dans porte). Cause : NON établie (script adapté ou nom de rue ; la Porte Neuve n'a été refaite qu'à 04 h 48, après la mesure). Les 184 ne sont donc pas un sous-ensemble résolu : ce sont 3 zones non mesurées.
- Anomalies (mesure 04 h 20, la dernière complète) : 184 -> 163 groupes (23 disparus, 2 apparus) ; points 47 705 -> 35 307. Terrain traversé 4591 -> 644 ; pieds décalés 9430 -> 4648 ; marches 10 916 -> 7418. Sans changement : ondulation, dévers, relief imprécis, terrain creux, trottoirs dans les portes. En hausse : surfaces confondues 1479 -> 1513. Aucune mesure n'a été refaite depuis 05 h 31.

## 6. État des 12 rues (d'après les captures `planche-1/2/3.jpg` et `captures/`)
Les points de vue sont calculés automatiquement devant un bâtiment corrigé ; plusieurs tombent dans des passages étroits ou face à un mur. Ce n'est PAS une validation de fidélité : aucune comparaison avec les photos de référence n'a été faite pour ce rapport.
| Rue | Changement visible | Remarque |
|---|---|---|
| Parvis Notre-Dame | oui, net | pierre, fenêtres en arc, volets bleus, porte brune ; pavés. Bon. |
| Place Godefroy-de-Bouillon | oui, net | place pavée au lieu d'une plaque blanche ; façades brique rouge et crème ; devanture « Crêpes Restaurant Brasserie » ; volets de la devanture = blocs gris plats. |
| Rue de Lille | oui, net | pavés, façades en pierre, pharmacie. Bon. |
| Rue d'Aumont | oui | façade en pierre, fenêtres en arc ; les devantures d'avant sont remplacées par deux panneaux gris plats (aspect pauvre, à vérifier). |
| Rue du Puits d'Amour | oui | façade en pierre à fenêtres en arc ; banc et poteau d'avant ont disparu (mobilier retiré par l'agent sols). |
| Rue Saint-Jean | oui | enseigne « Un Courant d'Hair » ; deux grandes vitrines noires et plates, très sombres. Vue trop proche. |
| Rue du Château | oui, suspect | mur sombre bleuté en brique ; la façade perd ses fenêtres (visibles avant). À vérifier. |
| Place de la Résistance | oui, peu lisible | passage étroit de nuit ; façades unies beiges, brique disparue. Vue inadaptée. |
| Rue Henry | aucun | vue face à un mur : corrections non visibles. |
| Rue de Bernet | aucun visible | fenêtres = cadres blancs vides (préexistant). |
| Rue de la Balance | aucun visible | idem. |
| Rue de l'Oratoire | aucun visible | idem. |
Ces 4 dernières rues sont soit mal cadrées, soit pas réellement modifiées sur la face vue : non tranché.

## 7. Défauts visuels constatés
1. Grand panneau bleu-gris translucide vertical au milieu de la place de la Résistance, avant ET après (préexistant, non expliqué).
2. Fenêtres sans vitre (cadres blancs vides) sur plusieurs façades de briques (Bernet, Balance, Oratoire, Château), avant ET après : préexistant.
3. Devantures remplacées par des panneaux plats (Aumont, Godefroy, Saint-Jean) : plus pauvres que celles d'avant.
4. Rue du Château : façade sans fenêtres et teinte bleuâtre après le chantier : possible régression.
5. Mobilier retiré (banc, poteaux) rue du Puits d'Amour : voulu par l'agent sols, mais à valider.
6. Teintes de façades ESTIMÉES : plusieurs « PROBABLE » seulement.
7. Hors captures (non vu) : nuit, voiture, performances : fps non mesurés ; les triangles de rues ont augmenté de 27 % (mesure node de 05 h 25).

## 8. Risques
- Rien n'est dans git : seule la copie disque protège le travail (copie faite aujourd'hui).
- Le build officiel ne contient pas la page Boulogne : à régler avant toute livraison.
- 3 zones Porte Neuve non mesurées, 2 anomalies apparues, surfaces confondues en hausse.
- Dépôt GitHub public : tout envoi serait visible de tous.
- Les ~28 commerces connus par OSM seul n'ont pas de devanture reconstruite ; 9 rues n'ont aucune photo libre.

## 9. Serveur
Vite lancé par cette reprise sur http://localhost:5173 (processus node 19932), répond (page lue : la page Boulogne se charge, 24 vues sans erreur). Une seule instance. Lien d'essai : http://localhost:5173/boulogne.html?boulogne=1&jeu=1&x=762&z=-12 (ajouter `&remparts=non` pour voir l'ancien état).
Non fait : aucun essai à la main (à pied ou en voiture) pendant cette reprise, ni de nuit, ni de mesure de fps.

## 10. Suite proposée (rien lancé)
1. L'utilisateur regarde les rues dans le jeu et juge (Parvis, Godefroy, Lille semblent les plus réussies).
2. Corriger d'abord, après accord : rue du Château (fenêtres), devantures plates (Aumont, Godefroy, Saint-Jean).
3. Enregistrer dans git (en privé si souhaité) après validation.
4. Ajouter la page Boulogne au build officiel.
