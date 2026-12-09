# Rue photo 22 : vérification géométrique du côté droit (09/12/2026). Pilote NON validé

Aucun bâtiment déplacé ni modifié. Planche : `planche-4-vues.jpg`. Plan IGN superposé aux photos : `over.jpg`.

## Deuxième photo
N° 4, Romainberth, CC BY-SA 3.0, 05/09/2008 (voir `../../pilote-lille/SOURCES.md`). Même rue, mêmes bâtiments.
Limite importante : elle est prise presque au même endroit que la photo 22 (environ 1 m d'écart au calcul).
Elle confirme ce que montre chaque façade, mais ne permet PAS de mesurer les distances par recoupement.

## Origine du défaut
Une mauvaise attribution des façades aux bâtiments du plan, faite par moi au pilote.
- La maison jaune à bow-window correspond au bâtiment 521. Je l'avais construite sur le 161 (à partir de 3,35 m),
  d'où une maison vue presque de profil.
- Le pignon gris à horloge (« The Vole Hole ») correspond à 518 / 516. Je l'avais construit sur le petit bout du 521,
  à la place de la maison jaune.
- Le 161 est seulement l'immeuble de pierre de la boulangerie.
Le plan IGN superposé aux deux photos concorde avec cette lecture, sans déplacer aucun bâtiment.
Le point de vue de la photo 22 avait une erreur plus faible : environ 2 m en profondeur
(x 758,9 z 21,1 au lieu de z 23,2 ; focale 1037 inchangée). Elle n'explique pas le défaut.

## Confirmé par les deux photos
Ordre à droite : immeuble de pierre, maison jaune, pignon gris à horloge. Pignon gris plus bas que le mur en ruine.
À gauche et au fond (Petite Auberge, immeuble 184, dôme), le jeu concorde en position à l'écran.

Réserve : sur la photo 4 la maison jaune est presque cachée par le store ; sa forme repose surtout sur la photo 22.

## Incertain
- Distances et largeurs exactes (photos trop proches ; le calcul change de plusieurs mètres si on retire un repère de gauche).
- Le mur en ruine : à quel bâtiment il appartient, sa distance, sa hauteur. Il est derrière la maison jaune, c'est tout.
- Le rez-de-chaussée sous la maison jaune (521 ou avancée).
- Les angles des façades : non mesurables avec ces deux photos.

## Corrections nécessaires (à faire après accord)
1. 161 : immeuble de pierre sur toute sa façade, retirer la maison jaune.
2. 521 : maison jaune à bow-window sur sa longue façade, retirer le pignon gris.
3. 518 : pignon gris, horloge et plaque.
4. Ruine : ne rien reconstruire sans une photo prise d'ailleurs (idéalement depuis le côté gauche de la rue ou plus haut).

## Méthode et fichiers
`joint.py` (les deux points de vue calculés ensemble), `geo.py`, `over.py`, `planche.py`, `poses.json`, repères placés à la main.
`diag.py` et `rob.py` : essais intermédiaires, conclusions non retenues.
Seul changement dans le jeu : `&fov=` dans l'adresse (src/boulogne/main.ts), sans effet s'il est absent.
