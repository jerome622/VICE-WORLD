# Pilote des sols, rue de Lille (09/12/2026). En attente de validation, non généralisé

Zone : toute la rue de Lille (de x 691 z 100 à la Porte Neuve) et ses raccords à moins de 9 m, secteurs 1203_14141 et
1204_14141. `&drape=non` dans l'adresse montre la version d'avant. Sauvegarde : `F:\VICE-WORLD-sauvegarde-avant-sols-lille-20261209-src`.

## Causes trouvées (correction de l'audit)
- Les grosses plaques flottantes (40 à 57 cm) venaient de la limite entre deux secteurs (x = 750) : le bout de rue qui
  dépasse était dessiné à l'altitude de la route IGN au lieu du terrain. L'audit les attribuait à tort aux bandes droites.
- Les bandes droites s'écartaient du terrain de 7 cm au plus.

## Méthode
1. Chaque triangle de sol est recoupé par les lignes du terrain (tous les 5 m en x, en z, et en diagonale), puis chaque
   sommet est reposé sur le terrain avec la même surélévation. Textures inchangées (`sol.ts`).
2. Le secteur 1203 reçoit le relief de son voisin 1204 pour le bout de rue qui dépasse.
3. Aux croisements, la voie qui coupe passe 6 mm dessous et les fonds de carrefour environ 1 cm dessous.

## Fichiers
`src/boulogne/sol.ts` (nouveau), `rues.ts`, `lille.ts`, `lille-lot1.ts` (pavage), `data.ts`, `main.ts` (relief voisin,
et hauteur de la voiture ajoutée à l'outil d'essai).

## Mesures (grille de 0,5 m, `mesure.mjs`, détail dans `mesures.txt`)
| | Avant | Après |
|---|---|---|
| Surélévation maximale du sol | 57 cm | 17 cm (trottoir voulu) |
| Points à plus de 20 cm au-dessus du terrain | 612 | 0 |
| Écart entre le triangle et la forme du terrain | 6,8 cm | 0 |
| Surfaces superposées | 142 | 41 |
| Marches de plus de 8 cm | 608 | 416 |
| Pieds décalés du dessin de plus de 6 cm | 1172 | 613 |
| Décalage maximal des pieds | 57 cm | 17 cm |
| Contre les façades, hauteur maximale | 48 cm | 17 cm |
| Points couverts perdus (trous) | | 0 |

## Essais (navigateur invisible, pilote automatique)
- Types et 11 tests réussis. Bâtiments dont l'empreinte de rendu change : 161, 184, 194, 196, 521 (leur pavage).
- À pied, rue entière : 11/11 points dans les deux sens.
- En voiture : le bas de la rue passe dans les deux sens. Montée du haut : 3 passages sur 4 après, 2 sur 4 avant
  (même arrêt occasionnel à x 834 z -53 des deux côtés). Rue entière impossible, avant comme après : blocage contre un bâtiment (x 771 z 3) à la
  montée, contre un obstacle (x 844 z -62) à la descente. La descente du haut n'est donc pas essayée en entier.
- Roues et pieds par rapport au sol calculé par le jeu : 3 cm au plus en voiture, 0 à pied.
- Vitesse (processeur bridé 6 fois, 1920 x 1080, 3 passages) : 25 à 42 ms par image avant comme après, aucune différence
  mesurable. Environ 5 000 triangles de plus (+0,6 %), fabrication des rues +15 ms sur 390.

## Défauts restants (la rue n'est pas terminée)
- Pieds encore décalés jusqu'à 17 cm par endroits : hauteur de marche calculée à part du dessin (cause 5, non traitée).
- Trottoirs de 17 cm contre les façades (cause 4) ; marche visible entre pavé et trottoir en haut de la rue.
- Cassures de pente tous les 5 m : relief grossier (cause 2). Aucune altitude n'a changé.
- 41 points de surfaces superposées ; raccords de motif visibles entre deux pavages.
- Les deux blocages en voiture.
- Non fait : essai à la main, nuit, version lointaine des rues.
