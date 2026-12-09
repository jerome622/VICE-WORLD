# Non-régression (agent unique, après la correction de la porte des Degrés)
Code : facades-donnees.ts, lille-lot1.ts, facades-rendu.ts (les 44 bâtiments corrigés, devantures, porche, portail, niches, vitrage) strictement identiques à la sauvegarde de 12 h 21 ; hd.ts et remparts.ts non modifiés. Fichiers du jeu modifiés depuis le départ : amenagements.ts, espaces.ts, monuments.ts, espaces-mobilier.ts (nouveau).
Images : 12 rues (jour 11 h) recapturées et comparées à `finition/regression/` : différence moyenne 0,00 à 1,89 sur 255 ; pixels très différents 0,00 % partout sauf place Godefroy 1,99 % = forme des nuages (ciel animé), scène identique (planche qualite/godefroy-avant-apres.jpg). Aucune erreur navigateur sur les 12 captures.
Tests : TypeScript 0 erreur, 11 tests sur 11 (après la correction).
Non testé : nuit sur les 12 rues, voiture, mode jeu sur les 12 rues (les monuments ne s'y affichent qu'avec &jeu=1).
