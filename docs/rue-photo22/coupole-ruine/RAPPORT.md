# Rue de Lille : coupole, mur en ruine, fond de rue, matières (09/12/2026). Rue NON validée

Captures : `compare-photo22.jpg`, `compare-photo4.jpg`, `compare-coupole.jpg`, `compare-ruine-fond.jpg` (photo, avant, après).
Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-coupole-ruine-20261209`.

## Modifié (aucun bâtiment déplacé)
- Coupole : 16 colonnes à chapiteaux évasés et arcades (au lieu de 24 sans arcs), baies à petits bois, corniches à denticules,
  balustrade, 16 paires de colonnettes, nervures doubles, croix, étoile, œil-de-bœuf, lanterneau à 8 piliers et arcs, flèche.
  Hauteur totale (101 m) et diamètre inchangés ; teinte zinc lisse.
- 521 : mur en ruine replacé (l'ancien, du côté opposé, était caché) ; toit abaissé à 6,3 m (laser : 6,2 m).
- 161 : ancien mur en ruine retiré.
- 184 (dessine ces ajouts) : mur d'enclos jusqu'au 697, arbre, 5 potelets, avec collisions pour le mur et les potelets.
- 697 : pierre et ardoise au lieu de la brique.
- Pavés et moellons : tailles et teintes plus variées, usure sur les pavés.

## Références
Photos 22 (G. Guillamot, CC BY-SA 3.0, 2013) et 4 (Romainberth, CC BY-SA 3.0, 2008).
IGN LiDAR HD, modèles de surface et de terrain (Licence Ouverte 2.0), pas de 0,5 m : `lidar/`, scripts `lidar.py`, `coupe.py`, `fond.py`.
IGN BD TOPO (empreintes).

## Vérifié / estimé
- Vérifié au laser : arbre (position, 12 m, rayon 4 m), hauteur du 521 côté rue, environ 8 à 9 m du mur en ruine côté boulangerie.
- Vérifié sur photo : forme de la crête vue depuis la photo 22, détails de la coupole, potelets, mur d'enclos.
- Estimé : profondeur du mur en ruine (1 m derrière la façade), partie gauche de la crête (absente du laser actuel),
  tracé et hauteur du mur d'enclos (3,2 m, mesuré à un seul bout), nombre exact de colonnettes, denticules et balustres.

## Encore approximatif
- Ruine partielle : la photo la montre plus large vers la gauche et plus haute à l'œil.
- Maison à lucarne : seule la matière est changée. Le laser montre une aile d'environ 5 m, le jeu la monte à 11,2 m ; lucarne non faite.
- Mur d'enclos sans portail, piliers ni jardinières ; arbre fait de petits cubes ; potelets seulement devant le pan coupé.
- Coupole : chapiteaux sans feuilles, couverture plus sombre et brillante que sur la photo, nervures peu visibles de loin.
- Pavés encore plus clairs et réguliers que les vrais ; ciel et lumière inchangés (non demandés).

## Tests
Types et 11 tests réussis. Bâtiments modifiés d'après le contrôle des 41 413 : 161, 184, 521, 697 (coupole hors contrôle).
À pied : trajet complet. En voiture : blocage x 771,4 z 3,1, identique avec et sans le lot (défaut antérieur).
240 images/s (plafond de la mesure), environ +19 500 triangles. Non fait : essai à la main, nuit, collisions des nouveaux
objets essayées une à une, coupole vue d'ailleurs.
