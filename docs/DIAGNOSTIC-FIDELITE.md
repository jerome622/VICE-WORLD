# Diagnostic de fidélité et plan de correction (08/12/2026), à valider

Aucun fichier du jeu modifié. Base : `sols-v4/planche-haute-ville.jpg` et `sols-v4/planche-v4.jpg`.

## Validité des planches
- Les vues du jeu ne sont pas cadrées comme les photos (position, hauteur, focale) : la comparaison reste générale.
- Place Godefroy : **aucune capture valable**. Rue de Lille dans planche-v4 : caméra dans un bâtiment.
- Entre « avant » et « V4 », presque rien ne change hors pavage de la Haute-Ville.

## Différences, lieu par lieu
| Lieu | Photo réelle | Jeu |
|---|---|---|
| Rue de Lille | façades claires (pierre, enduit), lucarnes, stores rouges, étals, fanions, dôme de la basilique au bout, bande de briques dans les pavés | brique rouge sombre, fenêtres noires, ni stores ni étals, dôme non visible, trottoir gris surélevé absent de la photo |
| Place Godefroy | jardin, bacs fleuris, pavés clairs, façades toutes différentes, terrasses, voitures | non vérifiable (pas de capture) |
| Faidherbe | flèches au sol, haies, palmiers, arbres taillés, tours claires | pas de flèches ni haies, tours sombres |
| Gambetta (port) | tour blanche à balcons, lampadaires doubles, panneaux publicitaires | tour brune, mobilier différent |
| Capécure | bâtiment blanc à 2 étages et fenêtres, voitures garées | grand bloc bleu-gris sans fenêtres, sol pâle uniforme |
| Boulevard Sainte-Beuve | commerces, stores, enseignes, balcons, parking planté | façade plate sans commerce |
| Nausicaá | bornes, panneaux, immeuble clair | autre façade, arbres uniformes |

## Causes
1. Façades, vitrines, couleurs et toits sont **générés par règles** : aucune photo n'entre dans le jeu. C'est le principal écart.
2. Aucun mobilier, store, étal ni enseigne relevé sur photo.
3. Sols et ombres sombres et bleutés, textures répétées.
4. Carrefours à largeur fixe (raccords en triangles).
5. Contrôle fait sur des captures mal cadrées.

## Échelle (honnête)
41 413 bâtiments. À 15 min chacun à la main : environ 10 000 heures (estimation). Le « tout fait main » n'est pas tenable ;
la fidélité à grande échelle doit venir de **photos et mesures réelles traitées par outils**, la main servant aux lieux importants.

## Méthode proposée
1. **Couverture** : compter les photos Panoramax rue par rue. Les rues sans photo = liste à photographier par l'utilisateur.
2. **Comparaison cadrée** : le jeu capture depuis la position et l'orientation exactes de chaque photo. Sans cela, pas de validation.
3. **Fiche par façade** (identifiant IGN) : couleur, matériau, étages, fenêtres, commerce, enseigne, store ; chaque champ
   « confirmé » (avec la photo source), « estimé » ou « inconnu ».
4. **Textures de façade tirées des photos** (redressées), CC BY-SA 4.0 avec attribution. À essayer : qualité et poids non prouvés.
5. **Toits et relief** : LiDAR HD. **Sol et carrefours** : BD ORTHO, tracé à la main sur les lieux importants.
6. **Inconnu visible** : un mode d'affichage colorie en rouge ce qui est inventé.

## Grille de suivi
Une ligne par rue (rattachée à son secteur, en plus de INVENTAIRE-314-SECTEURS.csv) : présents, manquants, approximatifs,
photos disponibles, corrections, validation (À faire / En cours / À vérifier / Validé par l'utilisateur / Bloqué).

## Ordre de travail
1. Essai sur **la rue de Lille seule** (points 1 à 4 et 6). Mesure du temps par façade et des images/s.
2. Validation par l'utilisateur ; le temps mesuré donne un vrai calendrier.
3. Haute-Ville, puis centre et port, puis le reste de Boulogne, puis les cinq communes.
