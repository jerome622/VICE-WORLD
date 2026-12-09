# Développement visuel actif — rue de Lille (09/12/2026)
Niveau de fidélité : RECONSTITUÉ (aucune photo). À CONFIRMER par photo avec numéro lisible.
- 67 bâtiments de la rue de Lille sans fiche : nouvelles façades (fenêtres rythmées, encadrements, portes, cheminées, toits d'ardoise, teintes variées). Volumes IGN inchangés.
- Fichiers : src/boulogne/facades-reconstituees.ts (généré par docs/chantier-remparts/gen-lille-reconstitue.mjs), facades-rendu.ts (3 lignes), facades-donnees.ts (type 'R').
- Interrupteur : &reconstitue=non rend l'état d'avant. Hors remparts : inchangé.
- Captures : lille-avant-0.jpg / lille-apres-0.jpg.
- Contrôles : tsc 0 erreur ; tests OK (test-hd, lille, lot1, monuments, rues, gameplay, collisions…). test-camera ne sort rien (non conclu).
- Non testé : nuit, mode jeu, autre sens de la rue, performances. Les 44 bâtiments ne sont pas touchés (fiches intactes).
- Sauvegardes : F:\VICE-WORLD-sauvegarde-visuel-lille-20261209 ; facades-donnees.ts.avant-lille-reconstitue.
