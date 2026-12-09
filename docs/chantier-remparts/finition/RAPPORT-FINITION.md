# Rapport de la finition avant le grand chantier (09/12/2026)

Périmètre respecté : seulement les 5 points demandés. Aucun autre bâtiment modifié, aucun bâtiment déplacé.
Sauvegardes : `F:\VICE-WORLD-sauvegarde-avant-lot-facades-20261209` (code avant le lot façades) et `F:\VICE-WORLD-sauvegarde-chantier-20261209-reprise` (projet complet avant tout).
Fichiers modifiés par la finition : `src/boulogne/hd.ts` (2 nouvelles matières, 1 mot dans la liste des matières sans ombre), `src/boulogne/facades-rendu.ts`, `src/boulogne/facades-donnees.ts` (teintes de 4 devantures). Rien dans git.
Interrupteur pour comparer : `&vitrage=non` remet l'ancien verre et l'ancienne niche.

## 1. Hôtel de Rosny — niche sombre
- Avant : rectangles noirs à texture rugueuse (matière « plat » sombre) dans les niches du premier étage.
- Après : renfoncement de pierre, de la même matière que le mur et un peu plus sombre, avec encadrement et arc. Il se lit comme une niche aveugle, ce que montrent les photos 17 et 33. VÉRIFIÉ sur capture jour (`planche2-jour-1.jpg`, `aumont-haut`).
- ESTIMÉ : place exacte des niches (travées 3, 4, 5).

## 2. Bâtiment 460 — vitrine
- Fond plus clair, étagères et objets contrastés (bleu-gris, rose pâle, gris), imposte et petits-bois conservés. Lisible de jour et de nuit (le fond clair s'allume la nuit).
- Limite : la vitrine reste en partie cachée derrière le grand panneau d'enseigne « Un Courant d'Hair / Artisan Coiffeur ». Ce panneau vient de `commerces.ts`, hors du périmètre de cette finition : non modifié. Le contenu de l'intérieur est ESTIMÉ.

## 3. Place Godefroy-de-Bouillon — intérieurs
- Fond d'intérieur désormais lumineux la nuit (même mécanisme que les enseignes, nouvelle matière « interieur »), suspensions dessinées en surfaces lumineuses, teintes de fond restaurants éclaircies (brun chaud).
- Constat honnête : de nuit, de près, les intérieurs des restaurants sont lisibles (fond, suspensions, tables) ; de loin ils restent discrets. De jour, le fond des restaurants est un brun clair un peu uniforme.
- Intérieurs ESTIMÉS (décoratifs) pour 878, 79, 286, 337.

## 4. Vitrages
- Nouvelle matière « vitrage » : transparente (opacité 0,2), reflet discret, sans ombre portée, uniquement devant les fonds des devantures de la liste ci-dessus. L'ancienne vitre-miroir opaque est retirée de ces devantures.
- De jour : léger voile bleu-gris avec reflet du ciel sur les restaurants, intérieur visible. De nuit : pas de reflet marquant.
- Les fenêtres ordinaires (verre opaque avec fenêtres allumées) ne sont pas touchées.

## 5. Bâtiment 461 — portes
Non modifiées (portes vertes plates). Elles restent en attente de références (pas assez visibles sur les photos 19 et 22).

## Captures aux mêmes angles, jour (11 h) et nuit (23 h)
`avant/` (&vitrage=non), `apres/` (première version), `apres-1/` (version finale pour les vues refaites : godefroy79, 286, 878, stjean460-c). Planches : `planche2-jour-1.jpg`, `planche2-jour-2.jpg`, `planche2-nuit-1.jpg`, `planche2-nuit-2.jpg`, `planche3-nuit.jpg`. 0 erreur navigateur sur toutes les captures.
Limite : la dernière version de l'éclairage nocturne n'a été recapturée que sur 4 vues ; les autres planches « après » montrent la version précédente (plus sombre la nuit).

## Contrôles
- TypeScript : 0 erreur. 11 tests : 11 réussis (après le dernier changement).
- Non-régression : les 12 vues « après » des 12 rues, refaites et comparées image par image à celles de ce matin (`regression/` contre `reprise/captures/`) : 8 rues identiques à 0,00 près ; Parvis 0,05 (négligeable) ; modifiées là où on a travaillé : rue d'Aumont (porche, portail, niches), rue Saint-Jean (vitrine 460), place Godefroy et vue de la rue de Lille prise depuis la place (devantures). Aucune autre façade précédemment corrigée n'a changé : Résistance, Henry, Bernet, Oratoire, Balance, Château, Puits d'Amour pixel pour pixel identiques.
- À pied (robot, touches simulées, vraies collisions) : place Godefroy et rue Saint-Jean : parcours complets, sans blocage, avec et sans la finition. Rue d'Aumont : NON CONCLUANT. Le robot reste immobile dès le départ aux trois points essayés, même avec `&remparts=non` (avant tout le chantier) : cela vient du robot ou d'un obstacle existant à cet endroit, pas de la finition. Aucun essai à la main n'a été fait.
- Voiture, images par seconde : non testés.

## Reste à faire / limites
Portes du 461 ; panneau d'enseigne du 460 qui masque en partie la vitrine ; éclairage de nuit des intérieurs vu de loin ; fps non mesurés (quelques dizaines de surfaces et de boîtes par devanture) ; marche rue d'Aumont à refaire à la main ou avec un autre point de départ.
