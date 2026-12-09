# Lot façades : rue d'Aumont, rue Saint-Jean, rue du Château, place Godefroy-de-Bouillon (09/12/2026)

Sauvegarde du code avant le lot : `F:\VICE-WORLD-sauvegarde-avant-lot-facades-20261209` (dossier `src`).
Fichiers modifiés : `src/boulogne/facades-rendu.ts` (nouvelles fonctions), `src/boulogne/facades-donnees.ts` (3 champs facultatifs + 6 fiches), `src/boulogne/lille-lot1.ts` (un seul mot : `panel` devient `export`).
Aucun bâtiment déplacé (emprises et hauteurs IGN inchangées). Tout est désactivé par `&remparts=non`. Les nouveautés ne s'appliquent qu'aux 6 fiches citées (champs `devanture`, `portail`, `niches` : rien n'est généralisé).
Contrôles : `tsc` 0 erreur, 11 tests réussis après chaque série de changements, 0 erreur navigateur sur toutes les captures.
Captures : `actuel/` (avant correction), `corrige-3/` (après), `avant-chantier/` (rue du Château, avant le chantier), mêmes angles ; planches : `planche-finale-1.jpg`, `planche-finale-2.jpg`, `planche-chateau-avant-apres.jpg`.

## Lot 1 — rue d'Aumont
Bâtiment 1203_14141/35 (rue d'Aumont n° 4, hôtel de Rosny). Références : photos 17 (Dguendel, CC BY 4.0, 2017) et 33 (Pdersn, CC BY-SA 4.0, 2019), voir `facades/SOURCES.md`.
- VÉRIFIÉ sur les photos : mur de moellons ; porche cintré en pierre avec deux vantaux gris à planches ; portail de pierre à fronton avec porte grise à deux battants ; niches aveugles à encadrement de pierre au-dessus du porche. L'arc est à GAUCHE du portail quand on regarde depuis la rue.
- Avant : deux panneaux gris plats et lisses, dans l'ordre inverse de la photo (portail à gauche, porche à droite).
- Après : porche à arc de claveaux, vantaux à planches et poignées ; portail à bossages, panneaux et fronton en gradins ; ordre conforme à la photo ; niches de pierre aveugles au premier étage.
- ESTIMÉ : numéros exacts des travées (porche = 4, portail = 2, niches = 3, 4, 5, comptés depuis la droite), teintes, profondeur des moulures. Le fronton est en gradins, pas courbe. Les sculptures et ferronneries ne sont pas faites.
- Défaut restant : en haut de la vue, une niche apparaît comme un rectangle sombre à texture (à regarder de près).
- Rue d'Aumont, autres bâtiments : photo 24 vue, mais aucun bâtiment identifié avec certitude ; non touchés.

## Lot 1 — rue Saint-Jean / angle place de la Résistance
Bâtiment 1203_14141/460 (« Un Courant d'Hair »). Références : photo 30 (Dguendel, CC BY 4.0), la devanture n'y est visible qu'en bord d'image.
- Fait : devanture avec allège à panneaux, montants, imposte, fond clair et étagères blanches (au lieu d'une grande vitre noire). Détail de l'intérieur ESTIMÉ (seul le caractère « vitrine claire avec étagères » est vu sur la photo).
- Constaté : les deux grands panneaux vert très sombre voisins ne sont pas des vitrines : ce sont la porte et la porte cochère du bâtiment 461 (bois vert CONFIRMÉ par les photos 19 et 22). Ils restent plats et non corrigés : les photos disponibles ne montrent pas assez leur dessin.
- Non fait : le lettrage vient de `commerces.ts` (inchangé). Rue Saint-Jean, bâtiments 650, 652, 655, 453 : aucun changement, les photos disponibles ne montrent pas leur rez-de-chaussée.

## Lot 2 — rue du Château (bâtiment 553, hôtel Eugène de Rosny)
Comparaison avant le chantier / actuel depuis 4 points de vue strictement identiques (`planche-chateau-avant-apres.jpg`). Référence : photo 32 (Pdersn, CC BY-SA 4.0).
- Régression NON confirmée. La façade du 553 existe : enduit gris, fenêtres, volets blancs fermés au rez-de-chaussée (CONFIRMÉ : la photo 32 montre ces volets blancs).
- L'impression « façade sans fenêtres » de mon rapport précédent venait d'un point de vue mal placé : (864, 18) tombe dans l'emprise du bâtiment 565 (rue de Bernet n° 1). La caméra voyait l'intérieur d'un mur voisin. Rien à corriger sur le 553, donc aucune modification faite.
- Écart noté, pas une régression : l'ancienne porte du rez-de-chaussée a disparu (la photo 32 n'en montre pas sur cette face).
- Non vérifié : les faces latérales du 565 vues de l'extérieur.

## Lot 3 — place Godefroy-de-Bouillon
Références : photos 09 (Txllxt, CC BY-SA 4.0, 2010), 21 (Dguendel, CC BY 4.0, 2017), 02 (Demeester, CC BY-SA 3.0).
| Bâtiment | Commerce | Avant | Après | Fiabilité |
|---|---|---|---|---|
| 878 (n° 13) | pharmacie | vitres noires plates | allège verte, montants, imposte, fond clair, rayons de boîtes pâles ; porte et enseigne inchangées | façade CONFIRMÉE (21), intérieur ESTIMÉ |
| 79 (n° 12) | « Crêpes Restaurant Brasserie » | vitres noires plates | boiseries rouille avec imposte, intérieur sombre, tables et suspensions chaudes | façade CONFIRMÉE (09), intérieur ESTIMÉ |
| 286 (n° 18) | brasserie voisine | vitres noires plates | même traitement, boiserie vert foncé | PROBABLE (09), intérieur ESTIMÉ |
| 337 (n° 3) | café de la Mairie (côté Godefroy) | vitres plates | même traitement | PROBABLE (02), pas recapturé |
- Rez-de-chaussée non modifiés : 873, 905, 77 (maisons à porte et fenêtres cintrées). Les photos disponibles ne justifient pas d'autre détail ; ils restent fidèles au dessin précédent.
- Pas de bâtiment ni de commerce inventé. Les intérieurs sont décoratifs : à ne pas présenter comme vérifiés.

## Choix technique à signaler
La vitre des devantures est retirée sur les fiches `devanture` : elle reflétait le ciel comme un miroir et masquait tout intérieur. Conséquence : plus de reflet sur ces devantures, et le fond est visible de jour comme de nuit sans éclairage propre (aspect plus sombre la nuit). La nuit n'a pas été capturée.

## Non testé
- Nuit, essai à pied ou en voiture, mesure des images par seconde (quelques dizaines de boîtes ajoutées par devanture, négligeable en principe, non mesuré).
- Captures « avant correction / corrigé » faites en un seul passage chacune, à un seul moment de la journée ; la lumière ressemble à celle d'un ciel couvert / crépuscule, pas à un plein jour.
- Photo contre jeu pour les 5 devantures : comparaison visuelle seulement, aucune superposition.

## Éléments encore manquants (non traités)
Portes 461 (Saint-Jean), rez-de-chaussée de 650 / 652 / 655 / 453, intérieur détaillé des commerces, enseignes sans lettrage vérifié (hors `commerces.ts`), 9 rues sans photo libre, niche rectangulaire sombre à retoucher rue d'Aumont.
Rien n'est enregistré dans git.
