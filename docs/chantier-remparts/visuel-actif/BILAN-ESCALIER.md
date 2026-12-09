# Sécurisation de la promenade ouest + escalier d'accès (09/12/2026)
## Sources
- OBSERVÉ (Google Maps satellite via Edge sans fenêtre, cookies refusés) : enceinte en quadrilatère fermé ; bande dallée de 2–3 m sur le mur près de la Porte des Dunes, collée au Palais de Justice ; jardins verts au pied des murs. Captures : sources/maps/.
- DOCUMENTÉ : Office de tourisme (4 portes donnent accès aux remparts) ; l'Inventaire mentionne un « escalier du rempart » près de la Porte des Dunes (emplacement non lu : site protégé).
- NON OBTENU : Street View (écran noir en mode invisible), Chrome (extension non connectée), Firefox (pas d'image en mode invisible). Aucune photo d'escalier réel : l'escalier construit est ESTIMÉ (emplacement, forme, dimensions), pas historique.
## Fait (tests en mode jeu réel)
- Garde-fous : rangée de cercles sur chaque parapet, miter côté intérieur des coudes, arcs côté extérieur, parapets sur le raccord de la porte. Test de chute : 2 412 essais, 0 fuite vers le vide ; 9 sondes restantes = coins intérieurs où la sonde retombe sur le chemin.
- Marche de 0,42 m à la porte des Dunes : supprimée (0 saut > 0,09 m sur 974 pas, 0 blocage).
- Escalier : 27 marches de 0,18 m, 9,9 m de long, 4,8 m de haut, côté intérieur près de (527,50), palier de 2,4 m de plain-pied avec le chemin, ouverture dans le parapet intérieur. Montée et descente à pied : 0 blocage, 0 saut ; marche continue vers la porte (28 m) et vers le sud (105 m). Garde-fous sur les deux côtés de la volée et du palier, sans chute détectée.
- tsc 0 erreur ; tests hd, rues, lille, gameplay, conduite, gambetta, téléchargement, collisions, monuments : OK.
## Reste à faire / non vérifié
- Liaison avec la Porte des Degrés (chemin arrêté 7 m avant sa tour) ; autres chaînes de murs (non commencées, comme demandé) ; autres escaliers.
- Test à la main (clavier) non fait : mesures par fonctions du jeu. Nuit et performance RTX 3050 non re-testées après ces changements. Escalier : texture claire, sans garde-corps visible (seulement collision).
- Retour arrière : &remparts=non. Sauvegarde : F:\VICE-WORLD-sauvegarde-remparts-complet-20261209\apres-escalier.
Fichiers : ronde.ts, chemins-de-ronde.ts, escaliers-ronde.ts (nouveau), monuments.ts, amenagements.ts, rues.ts. Générateurs : promenade/gen-ronde.mjs, site-escalier.mjs.
