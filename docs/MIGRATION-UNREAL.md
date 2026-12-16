# Proposition : VICE-WORLD sur Unreal Engine 5 seul

Statut : proposition, rien n'est décidé. Elle sert à discuter avant de toucher au moteur actuel.

## Pourquoi

- VICE-WORLD tourne aujourd'hui en Three.js (navigateur). Le dossier `unreal/` de cette branche contient un second chantier, « Les Quais », en Unreal Engine 5.8 (C++), sur un secteur témoin : Nausicaá, la plage, le port et la Haute-Ville.
- Deux moteurs sur la même ville, c'est deux fois le travail de rendu, d'éclairage et de matériaux. Unreal donne l'éclairage global, Nanite pour les monuments, les ombres et les reflets sans développement propre.
- Proposition : **ne garder qu'Unreal comme moteur de jeu**. La version Three.js est gelée, elle reste dans le dépôt comme référence. Le dossier `tools/` reste la chaîne de données (IGN, OSM, façades, routes) qui alimente Unreal.

## Qui fait quoi

| Rôle | Qui | Périmètre |
|---|---|---|
| Textures et matériaux | lerapeurdu62280-debug | Matériaux et textures dans Unreal, éclairage, import des modèles 3D, captures de contrôle |
| Mapping de la ville | jerome622 | Données géographiques et reconstitution : emprises, routes, façades, relevés, vérification sur photos. Export vers Unreal |

## Contrat d'échange entre les deux

Pour que le mapping de l'un arrive sans retouche chez l'autre :

- **Unités et repère Unreal** : mètres du prototype `(x, z)` vers centimètres Unreal, `X = 100·x − 6800`, `Y = 100·z + 11300`, `Z = altitude IGN × 100`. X vers l'Est, Y vers le Sud.
- **Fichiers 3D** : GLB en mètres, avec le décalage `gl(x, y, z) = (x − 68, y, z + 113)` utilisé par `unreal/_outils/gen_haute.py` et `gen_monu.py`. **Sans compression meshopt** : Unreal 5.8 ne la lit pas (les GLB exportés par Tripo en ont une ; passer par le FBX).
- **Un fichier par tuile** de 100 m pour les bâtiments, comme les `HVBati_x_y.glb` actuels. Un changement local ne régénère alors qu'une tuile.
- **Matériaux** : le mapping livre des noms de matériau (`F0`…`F4`, `R0`…`R4`, `herbe`) ; l'association à de vrais matériaux Unreal se fait côté textures.

## Étapes proposées

1. Valider ce découpage et le contrat d'échange.
2. Brancher la sortie des outils existants de `tools/` sur le format ci-dessus (une tuile test de la Haute-Ville).
3. Reprendre dans Unreal ce qui est déjà fait côté Three.js : routes, façades vérifiées, remparts, place de la Résistance.
4. Geler la version Three.js une fois le parcours de jeu équivalent dans Unreal.

## Ce que contient cette branche

Dossier `unreal/` : `LesQuais.uproject`, `Source/` (C++), `Config/`, les 173 scripts Python d'import et de placement (`_outils/`), le cahier des charges. Pas de modification du reste du dépôt.

## Ce qui n'est volontairement pas dedans

- Les contenus lourds (`Content`, `SourceAssets` : environ 1 Go), à échanger hors Git ou plus tard avec Git LFS.
- Les données IGN utilisées par les scripts (`_outils/ign/`) : à régénérer depuis `tools/` ou à fournir.
- Toute clé d'API.

## Limites et points à vérifier

- **Rien n'est validé en jeu** par le propriétaire du projet : les captures de contrôle existent côté Unreal mais les monuments (basilique, château, beffroi) sont des modèles générés par Tripo, orientés et mis à l'échelle à l'estime.
- **Licences** : à garder comme dans `docs/SOURCES-DONNEES.md` pour IGN (Licence Ouverte) et OSM (ODbL). Les modèles générés par Tripo doivent être vérifiés avant toute diffusion publique.
- Le cahier des charges d'`unreal/` citait VICE-WORLD comme référence consultée sans import de fichiers tant qu'une autorisation de réutilisation n'était pas établie : cette proposition est la demande de cette autorisation.
- Les scripts d'`unreal/_outils/` contiennent des chemins Windows absolus de la machine d'origine, à adapter.

## Questions pour la discussion

- Es-tu d'accord pour qu'Unreal soit le seul moteur de jeu ?
- Que devient la version Three.js : gelée, ou gardée comme visionneuse de contrôle ?
- Comment échanger les gros fichiers : disque partagé, Git LFS, autre ?
