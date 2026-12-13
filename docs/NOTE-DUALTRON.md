# Nouvelle fonction : trottinette Dualtron Aminia (13/12/2026)

Une trottinette électrique conduisible a été ajoutée à Boulogne (`?boulogne=1&jeu=1`).

Comment l'utiliser : s'approcher de la trottinette garée sur la chaussée, devant la première voiture près du point d'apparition, puis E pour monter, ZQSD pour rouler, E pour descendre.

## Ce qui a été fait
- Nouveau type de véhicule `scooter` (`src/car-model.ts`, `src/physique.ts`, `src/sons.ts`, `src/boulogne/voitures.ts`).
- Modèle 3D : `public/models/cars/electric-stand-up-scooter-unfolded.glb`, CC0 (Innerscene Corp), voir `public/models/cars/LICENCES.md`. Ce n'est pas un modèle officiel Dualtron : une trottinette électrique générique utilisée comme Dualtron Aminia.
- Physique : 100 kg avec le pilote, un seul rapport, environ 62 km/h en pointe (calcul numérique), virage stable. La boîte de la physique accepte maintenant une liste de rapports par véhicule (`gears`).
- Son : bourdonnement électrique synthétisé (jamais écouté).
- Roues : les deux roues (pneus, jantes, moyeux) sont détachées du modèle et tournent ; la roue avant braque.
- Pilote : `src/pilote.ts`, le personnage du joueur figé en pose debout sur le plateau, mains sur le guidon (mains mesurées à environ 1 cm des poignées). Visible seulement quand on conduit la trottinette. Réglages à chaud dans la console : `window.__pilote`.
- Aides d'essai : `window.__zoom(distance)` règle la distance de la caméra de conduite.

## Vérifié
Rendu en navigateur caché : trottinette garée, montée, roulée à 14 km/h, pilote vu de face, de côté et en trois-quarts. Types compilés.

## Non vérifié / limites
- Pas testé à la main, ni sur iPad ; le son n'a pas été écouté.
- La rotation des roues n'a pas été constatée en image (même code que les voitures).
- Pose du pilote figée : les bras ne suivent pas le guidon, les jambes ne se plient pas.
- Couleurs du modèle = couleur moyenne de chaque texture (pas les textures d'origine) ; le phare ne brille pas.
- Posée sur le trottoir, la trottinette restait coincée : elle est donc placée sur la chaussée.
