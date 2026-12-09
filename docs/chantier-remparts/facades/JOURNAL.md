# Journal de l'agent bâtiments et façades (09/12/2026)

## Lot 0 : inventaire et photos (04 h 15 à 04 h 25)
- INVENTAIRE.md (519 bâtiments), SOURCES.md (34 photos Commons). Panoramax : 2 photos seulement dans les remparts (rue Saint-Jean), non utilisées.

## Lot 1 : places, parvis, Bernet, Oratoire, Château (04 h 25 à 04 h 45)
- Nouveaux fichiers src/boulogne/facades-donnees.ts (une fiche par bâtiment) et facades-rendu.ts.
- batiments.ts : branchement des fiches, `walls` et `roof` exportés. lille-lot1.ts : aides exportées.
- &remparts=non rend les bâtiments d'avant.
- Photos 03, 07, 09, 10, 15 à 17, 19 à 22, 32, 33.
- test-hd a d'abord échoué (19 « flottants ») : le volume est repassé dans la couche commune. Test non modifié.

## Lot 2 : Saint-Jean, Puits-d'Amour, Balance, face parvis du 196 (04 h 47 à 05 h 00)
- Photos 26, 28, 30, 15.

## Pour l'agent commerces
- Les devantures (champ `vitrine`) sont sans lettres : place libre pour les enseignes.

## Restes
- Rue d'Aumont (photo 24), rue Auguste-d'Hautefeuille (23), photo 25 (Oratoire, porte n° 32), rue du Château (photo 27) : bâtiment non identifié avec assez de certitude, laissés tels quels.
- Aucune photo libre trouvée : rue Guyale, Enclos de l'Évêché, rue de la Providence, Campaigno, Pressy, Saint-Martin, Cloître, Échevins, Ursulines.
- Simplifications : sculptures, ferronneries, fronton (en gradins), toits à la Mansart réduits à un brisis.
- test-hd sur le secteur 1204_14141 (non lancé par défaut) échoue avec 5 « flottants » : ce sont les 5 bâtiments du lot 1 rue de Lille ; même résultat avec &remparts=non, donc antérieur au chantier.

## Lot 3 : Café de la Mairie (337, 338, 340) et rue Henry (80, 84, 271) (05 h 00 à 05 h 02)
- Photos 02 et 29. Captures mairie-* et henry-*.
- 43 fiches + la face parvis du 196 = 44 bâtiments corrigés (liste : BATIMENTS-CORRIGES.md).
