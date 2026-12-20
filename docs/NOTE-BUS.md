# Bus conduisible (Boulogne) — note du 20/12/2026

Le bus remplace toutes les voitures. Modèle : `bus-carrosserie.glb` (pièces `geom_NNN`), roue et pneu à part. Ces fichiers viennent d'un jeu du commerce (extraits avec l'outil de l'utilisateur) : ils ne sont PAS dans le dépôt (voir « Droits »).

## Commandes (quand on conduit le bus)
- E : monter / descendre. À la montée, on est en vue cabine.
- V : vue cabine ↔ vue de derrière.
- M : menu de l'écran (texte avant/côtés/intérieur jusqu'à 120 caractères, qui défile ; case arrière de 4 caractères max). Fichier `src/boulogne/ecran-bus.ts`.
- F3 : réglage des trois rétroviseurs (gauche/droite et haut/bas, ±15°). `src/boulogne/reglage-retros.ts`.
- F4 : place des yeux du conducteur et hauteur du volant (volant + capot + disque + haut de colonne). `src/boulogne/poste-conduite.ts`. Valeurs par défaut : x −0,78 ; y 2,38 ; z −4,45 ; volant −0,15 m.
- Tout est mémorisé dans le navigateur (localStorage : `boulogne-bus-*`).

## Choix techniques
- Écrans : on utilise les enseignes d'origine du modèle (`geom_028` avant et flancs, `geom_020` arrière). Fond d'origine gardé, seul le texte est lumineux (emissiveMap).
- Rétroviseurs : vrais miroirs (`Reflector`) posés sur les glaces d'origine (`geom_000_peinture` extérieurs, `geom_023_peinture` intérieur). Actifs seulement en vue cabine, une image sur deux. `src/retroviseurs-bus.ts`.
- Caméra de recul : l'écran noir du tableau de bord (`geom_034`, 12 triangles) affiche une caméra au-dessus de la lunette arrière quand le bus recule (vitesse < −0,3 km/h), tenue 1,5 s après l'arrêt. `src/camera-recul.ts`.
- Caméra de cabine : collée au siège. Suit la suspension de la caisse (roulis, tangage, rebond) mais pas la pente du sol (`Vehicle.seat()`).
- Volant : séparé du modèle (`car-model.ts`, `busVolant`) ; le haut de la colonne est pris triangle par triangle (`carve`) car collé à d'autres pièces.
- Fluidité (essai invisible) : ~67 i/s à l'arrêt en cabine, ~37 i/s en marche arrière (3 miroirs + caméra).

## Non vérifié
Conduite réelle (virages, freinage), vraie souris, iPad, rétroviseur droit de près, fluidité sur la machine de l'utilisateur.

## Droits (à trancher avant de pousser les modèles)
Fichiers du jeu du commerce, marques « Marinéo », « Communauté d'Agglomération du Boulonnais », « GROUPE RATP » sur la livrée. C'est pourquoi les `.glb` du bus ne sont pas versionnés. Sans eux, le bus ne se charge pas chez quelqu'un d'autre.

## Outils d'essai (`tools/boulogne/`)
`voir-cabine.mjs`, `voir-recul.mjs`, `voir-retros.mjs`, `voir-reglage-cabine.mjs`, `voir-defile.mjs`, `voir-ecran-bus.mjs`, `voir-bus*.mjs` (captures en navigateur invisible), `mesure-*.mjs` (mesures dans le modèle).
