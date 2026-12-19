# Inventaire des rues hors Haute-Ville (lot 5, agent 21, 10/12/2026)

Source : lignes nommées OSM des secteurs du jeu (public/data/boulogne/*.osm.json) hors secteurs 1203_14141 et 1204_14141 (Haute-Ville : voir ROUTES-SUIVI.md section 4). Commune = plus proche centre-ville (approximatif, aux limites une rue peut être dans la commune voisine). Longueur = somme des segments dans les secteurs chargés. Une rue absente de ce tableau n'a pas de nom OSM. Statut par rue : À rechercher / Documentée / Reconstituée / Vérifiée visuellement / À corriger / Non comparable (voir ROUTES-SUIVI.md section 10 pour les sources et les constats).

## Le Portel : 126 rues nommées, 57 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| Chemin de Gravois | secondaire | 1741 | 1198_14133 | Reconstituée | lot 6 : bande claire du terre-plein assombrie (photo aérienne trop blanche, ground()), ligne de rive blanche ajoutée côté campagne (SV oct. 2024) ; terre-plein rosé réel (SV) non reproduit en teinte |
| Boulevard Raymond Splingard | secondaire | 1641 | 1198_14134 | Vérifiée en partie | mission 24, SV avril 2023 (carrefour du chemin de Ningles) : bande cyclable rouge peinte à gauche vers le nord-nord-est, ~1,8 m (largeur estimée) ; posée sur les tronçons 18, 12 et 9 (90 premiers mètres), comparée en capture (pl-spl24b.jpg) : côté et couleur conformes, petits vides aux nœuds ; reste du boulevard NON relevé |
| Rue Saint-Michel | résidentielle | 1338 | 1198_14136 | Reconstituée | lot 7, SV avril 2023 (au 101) : enrobé gris étroit, trottoir enrobé, murets ; jeu cohérent |
| Chemin d'Ecault | locale | 1192 | 1200_14132 | Vérifiée en partie | mission 25, SV avril 2023 : chemin en enrobé gris abîmé ; la donnée IGN dit « route empierrée » et le jeu le rendait en pierraille/pavés. Relevé `sol: enrobe` sur les tronçons 0 et 1 (45 m du point vu), capture avant/après conforme ; reste du chemin NON relevé |
| Rue du Cap | locale | 1166 | 1197_14135 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 0 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : lot 7, SV juin 2019 : chemin étroit (~3 m) en enrobé clair sans marquage entre herbes ; le jeu trace une chaussée plus large et sombre, non corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue du Cimetière | locale | 1106 | 1199_14132 | Reconstituée | mission 25, SV avril 2023 : enrobé étroit avec ornières, herbe de chaque côté ; jeu cohérent. 19/12 : fiche détaillée (piste béton, parking, mur, clôtures, champs, haies), presque terminée : chaussée du point 11 corrigée (main.ts ligne 443), panneaux triangulaires posés ; reste mur sans pierres, bornes rouges, ajoncs, voir RUES-VISUEL.md |
| Chemin Rural de Ningles | service | 1018 | 1197_14134 | Reconstituée en partie | 19/12 : fiche NINGLES (gravier clair à l'ouest et au nord, enrobé à l'est, champs), Street View seulement points 8 à 18 ; reste rochers/borne d'incendie du carrefour, fossés, voitures, voir RUES-VISUEL.md |
| Rue Jules Massenet | tertiaire | 897 | 1198_14135 | Reconstituée | lot 8, SV avril 2023 (au 106) : enrobé gris, ligne de rive blanche, chemin stabilisé beige à droite non rendu |
| Boulevard de la Liberté | secondaire | 880 | 1198_14136 | Reconstituée | SV juin 2025 (au 89) : enrobé avec bande rapiécée noire, bas-côté herbeux, stationnement ; jeu : tirets centraux non vus sur la photo |
| Rue Georges Bizet | résidentielle | 582 | 1198_14136 | Reconstituée | enrobé gris, caniveau en pavés, trottoir enrobé |
| Boulevard du Général de Gaulle | tertiaire | 569 | 1198_14136 | Reconstituée | lot 7, SV avril 2023 (au 99 D236) : enrobé, stationnement à gauche, trottoir gris ; jeu cohérent |
| Chemin du Nocquet | locale | 501 | 1197_14133 | Vérifiée en partie | mission 25 puis 26, SV juin 2013 (ancienne image) : chemin de terre et sable d'environ 3 m ; relevé « chaussee » (terre battue, 3 m) posé sur les tronçons 2 et 3, changement visible dans l'avant/après ; autres tronçons non relevés |
| Rue Carnot | résidentielle | 451 | 1198_14137 | Vérifiée visuellement | lot 7, SV juin 2025 (au 51) : chaussée enrobé, trottoir en pavés gris sombre à droite avec bornes ; le jeu rendait déjà des pavés, relevé posé pour la fixer ; autres tronçons ESTIMÉS |
| Rue de Tihen | résidentielle | 398 | 1198_14136 | Reconstituée | lot 8, SV avril 2023 : enrobé gris, trottoir enrobé, portail bleu ; jeu cohérent |
| Boulevard du Maréchal Lyautey | tertiaire | 396 | 1198_14137 | Reconstituée | lot 7, SV juin 2025 (au 55 D236) : trottoir rouge-brun côté droit, potelets bleus. Trottoir brique posé (releves-routes.ts), NON visible au point de contrôle (carrefour) donc non vérifié ; tronçons autres que le point vu ESTIMÉS |
| Rue Maurice Ravel | résidentielle | 387 | 1198_14135 | Reconstituée | lot 8, SV avril 2023 (au 37) : enrobé étroit, talus herbeux à droite, trottoir gauche ; jeu cohérent |
| Rue d'Outreau | tertiaire | 387 | 1198_14137 | Vérifiée visuellement | lot 7, SV juin 2025 (au 53 D235) : trottoir rouge-brun côté gauche, haie et pavés côté droit ; trottoir brique posé et vu en capture, côté droit non rendu ; autres tronçons ESTIMÉS |
| Rue des Peupliers | résidentielle | 374 | 1199_14135 | Documentée | le panorama tombe sur le carrefour voisin : passage piéton, bande cyclable verte, trottoir en enrobé rouge-brun (non rendu) |
| Rue Hector Berlioz | résidentielle | 345 | 1198_14136 | Reconstituée | mission 25, SV avril 2023 (au 50) : enrobé, trottoir enrobé à droite, stationnement à gauche ; jeu cohérent |
| Rue Claude Debussy | résidentielle | 337 | 1198_14136 | Reconstituée | mission 25 lot 10, SV avril 2023 (au 70) : enrobé, trottoir gauche enrobé avec potelets bleus, côté droit sans trottoir (accotement) ; jeu cohérent |
| Boulevard du Fort de Couppes | résidentielle | 326 | 1198_14138 | Reconstituée | lot 10, SV juin 2025 (au 1) : enrobé, trottoir gauche large le long du mur, trottoir droit étroit enrobé ; jeu cohérent |
| Rue du Fort de Couppes | résidentielle | 317 | 1198_14138 | Reconstituée | lot 10, SV juin 2025 (au 7 rue du Fort) : enrobé, pas de trottoir à gauche (herbe), trottoir droit étroit enrobé contre la clôture ; jeu cohérent |
| Résidence Dumont d'Urville | service | 312 | 1197_14136 | À rechercher |  |
| Rue de l'Aigle | résidentielle | 311 | 1197_14137 | Reconstituée | lot 10, SV avril 2023 (au 3) : enrobé étroit, trottoir gauche étroit avec garde-corps, stationnement à droite ; jeu cohérent |
| Descente de la Plage | zone de rencontre | 298 | 1197_14137 | Documentée | lot 13, SV sept. 2013 (« Quai de la Vierge ») : terrasse en dalles rouge-brun avec balustrade bleue ; le panorama ne porte pas le nom de la rue, terrasse non reproduite |
| Chemin du Centre Radio Maritime | résidentielle | 295 | 1197_14135 | Reconstituée | enrobé clair gravillonné, pas de trottoir |
| Quai de la Vierge | résidentielle | 289 | 1197_14137 | Reconstituée | lot 6 : trottoir rouge-brun côté immeubles (SV avril 2023, au 41), chaussée enrobé ; stationnement en épi côté mer non rendu ; côté exact ESTIMÉ |
| Avenue de Béthune | tertiaire | 275 | 1198_14138 | Reconstituée | lot 10, SV juin 2025 (au 20 Av. de Béthune) : enrobé, passage piéton, trottoir gauche enrobé avec pelouse ; jeu cohérent |
| Rue Jean Sébastien Bach | résidentielle | 268 | 1198_14135 | Reconstituée | lot 12, SV sept. 2013 (au 18) : enrobé, trottoir droit étroit enrobé, stationnement ; jeu cohérent |
| Rue Gournay Hédouin | résidentielle | 265 | 1198_14137 | Reconstituée | lot 12, SV juin 2025 (au 12) : rue étroite en enrobé, trottoir droit enrobé ; jeu cohérent |
| Rue Notre-Dame | résidentielle | 264 | 1198_14137 | Reconstituée | lot 12, SV juin 2025 (au 2) : enrobé, passage piéton oblique de 5 à 6 bandes (le jeu en trace 2 à ce point), non corrigé car passage non confirmé sur le tronçon ; chaussée cohérente |
| Boulevard d'Alprech | résidentielle | 263 | 1197_14136 | Reconstituée | lot 12, SV avril 2023 (au 39) : enrobé, trottoir gauche enrobé, stationnement ; jeu cohérent |
| Boulevard Pasteur | tertiaire | 251 | 1197_14137 | Reconstituée | SV avril 2023 (au 22) : enrobé, stationnement sur le côté, trottoirs en enrobé clair, commerces ; jeu proche (pas de voitures stationnées) |
| Rue des Champs | résidentielle | 251 | 1198_14138 | Reconstituée | enrobé gris, bordure, haie |
| Quai de l'Europe | service | 234 | 1197_14140 | À rechercher |  |
| Boulevard du Rieu de Cat | résidentielle | 233 | 1197_14136 | Reconstituée | lot 16, SV avril 2023 (au 26) : enrobé abîmé, bandes de stationnement, trottoirs ; jeu cohérent |
| Rue des Hayettes | résidentielle | 233 | 1198_14136 | Reconstituée | lot 16, SV sept. 2012 (au 15, panorama ancien) : enrobé, stationnement, trottoir droit ; jeu cohérent |
| Rue Chateaubriand | résidentielle | 232 | 1198_14137 | Reconstituée | lot 16, SV juin 2025 (au 9) : enrobé large, stationnement des deux côtés ; jeu cohérent |
| Rue du Maréchal Leclerc | résidentielle | 221 | 1197_14136 | Reconstituée | lot 16, SV avril 2023 (au 19) : enrobé, trottoirs, stationnement ; jeu cohérent |
| Quai Duguay Trouin | résidentielle | 220 | 1197_14137 | Vérifiée en partie | lot 13, SV avril 2023 (au 28) : chaussée en pavés, terrasses de restaurant ; relevé « paves » sur le tronçon 81, visible dans l'avant/après ; autres tronçons non relevés |
| Rue du Maréchal Foch | résidentielle | 217 | 1197_14137 | À rechercher |  |
| Rue du Monaclin | résidentielle | 213 | 1197_14137 | Reconstituée | enrobé gris, enrochement et promenade (non rendus) |
| Résidence de la Salle | résidentielle | 209 | 1198_14136 | Non comparable | lot 17, SV avril 2023 (« 24 rue des Castors ») : le panorama obtenu porte une autre rue |
| Rue Coquel | résidentielle | 204 | 1198_14137 | À rechercher |  |
| Rue du Révérend Père Coppin | résidentielle | 199 | 1197_14136 | À rechercher |  |
| Rue de l'Abbé Boidin | résidentielle | 199 | 1198_14138 | À rechercher |  |
| Rue Mozart | résidentielle | 195 | 1198_14136 | À rechercher |  |
| Rue Branly | résidentielle | 189 | 1197_14136 | À rechercher |  |
| Avenue des 4, 8 et 9 Septembre | résidentielle | 186 | 1198_14137 | Reconstituée | lot 13, SV avril 2023 (au 27) : enrobé étroit, stationnement, passage piéton ; jeu cohérent |
| Allée Léo Delibes | résidentielle | 181 | 1198_14136 | Reconstituée | enrobé usé gris-beige, caniveau, trottoirs enrobé |
| Rue Libert | résidentielle | 180 | 1198_14137 | À rechercher |  |
| Rue du Moulin à Vent | résidentielle | 176 | 1198_14137 | À rechercher |  |
| Rue de l'Amiral Courbet | résidentielle | 171 | 1197_14137 | À rechercher |  |
| Rue Jeanne d'Arc | résidentielle | 171 | 1197_14137 | À rechercher |  |
| Rue du Lieutenant Herbez | résidentielle | 168 | 1197_14137 | À rechercher |  |
| Rue de la Neuville | résidentielle | 166 | 1197_14137 | Reconstituée | lot 17, SV juin 2019 (au 19) : enrobé étroit, bornes, trottoir droit ; jeu cohérent |
| Rue de la Station | service | 164 | 1197_14136 | À rechercher |  |
| Rue de la Mer | résidentielle | 158 | 1197_14136 | Reconstituée | enrobé, ligne blanche de rive (non rendue), trottoir enrobé |
| Rue du Bocage | résidentielle | 157 | 1198_14136 | À rechercher |  |
| Rue de la Marine | résidentielle | 156 | 1198_14137 | À rechercher |  |
| Allée Maurice Chevalier | résidentielle | 156 | 1198_14135 | À rechercher |  |
| Allée Paul Dukas | résidentielle | 156 | 1198_14136 | À rechercher |  |
| Rue Monseigneur Haffreingue | résidentielle | 154 | 1198_14137 | À rechercher |  |
| Rue Paul Justin | résidentielle | 153 | 1197_14136 | Reconstituée | lot 16, SV avril 2023 (au 101) : enrobé étroit, trottoir droit ; jeu cohérent |
| Rue Louis Chochoi | résidentielle | 151 | 1198_14137 | Reconstituée | lot 16, SV juin 2025 (au 22) : enrobé étroit, trottoir droit ; jeu cohérent |
| Rue Victor Hugo | résidentielle | 148 | 1197_14137 | Reconstituée | lot 13, SV avril 2023 (au 15) : enrobé étroit, trottoirs enrobé ; jeu cohérent |
| Rue Auguste Justin | résidentielle | 142 | 1197_14137 | À rechercher |  |
| Rue Frédéric Chopin | résidentielle | 142 | 1198_14136 | À rechercher |  |
| Impasse Stein | service | 142 | 1198_14137 | À rechercher |  |
| Rue du Brigadier Rockingham | résidentielle | 140 | 1197_14135 | À rechercher |  |
| Rue Jacques Cartier | résidentielle | 136 | 1197_14136 | Reconstituée | lot 17, SV avril 2023 (au 16) : enrobé étroit, trottoirs ; jeu cohérent |
| Rue Faidherbe | résidentielle | 134 | 1198_14137 | Reconstituée | lot 14, SV avril 2023 (au 33) : enrobé étroit, stationnement à droite, trottoir droit ; jeu cohérent |
| Rue Jean Pourre | résidentielle | 133 | 1197_14137 | À rechercher |  |
| Place Poincaré | tertiaire | 129 | 1198_14137 | Non comparable | le panorama est sur la D235 (lot 19) |
| Allée des Fleurs | service | 128 | 1199_14135 | À rechercher |  |
| Rue Césaire Gournay | résidentielle | 125 | 1197_14137 | À rechercher |  |
| Rue du Mont Robin | résidentielle | 124 | 1198_14132 | À rechercher |  |
| Quai de la Violette | résidentielle | 122 | 1197_14136 | À rechercher |  |
| Rue des Castors | résidentielle | 114 | 1198_14136 | À rechercher |  |
| Place de l'Église | tertiaire | 111 | 1198_14137 | Reconstituée | lot 13, SV juin 2025 (au 12 D236, rue d'Outreau, rattachement à la place à confirmer) : enrobé, trottoir droit ; jeu cohérent |
| Rue du Commandant Charcot | résidentielle | 108 | 1197_14136 | À rechercher |  |
| Rue Amiral Ronarch | résidentielle | 107 | 1197_14137 | À rechercher |  |
| Rue Frédéric Sauvage | résidentielle | 107 | 1198_14136 | À rechercher |  |
| Rue Gilles | résidentielle | 104 | 1198_14137 | À rechercher |  |
| Rue Jean Bart | résidentielle | 102 | 1197_14137 | Reconstituée | lot 17, SV mai 2018 (au 4) : enrobé étroit, stationnement à droite ; jeu cohérent |
| Rue Meunier | résidentielle | 96 | 1197_14136 | À rechercher |  |
| Rue Surcouf | résidentielle | 96 | 1197_14136 | À rechercher |  |
| Rue Jean Philippe Rameau | résidentielle | 96 | 1198_14136 | À rechercher |  |
| Impasse Tihen | résidentielle | 89 | 1198_14136 | À rechercher |  |
| Rue Champlain | résidentielle | 88 | 1197_14136 | À rechercher |  |
| Rue Fourcroy | résidentielle | 88 | 1198_14137 | À rechercher |  |
| Rue Battez | résidentielle | 85 | 1198_14137 | Non comparable | lot 16, SV juin 2025 (« 18 rue Carnot ») : le panorama obtenu porte une autre rue |
| Place de la République | zone de rencontre | 83 | 1197_14137 | Non comparable | lot 13, SV juin 2019 (« Rue du Maréchal Foch ») : place avec parking et pont ; le panorama n'est pas celui de la place, non comparée |
| Impasse Dupleix | résidentielle | 80 | 1198_14136 | Reconstituée | lot 16, SV avril 2023 (au 13) : enrobé étroit, trottoir droit ; jeu cohérent |
| Rue Marie Laurent | résidentielle | 78 | 1197_14137 | À rechercher |  |
| Rue Lieutenant Robert | résidentielle | 78 | 1197_14137 | À rechercher |  |
| Rue Charles Gounod | résidentielle | 77 | 1198_14135 | À rechercher |  |
| Rue Brazin | résidentielle | 75 | 1198_14137 | À rechercher |  |
| Rue de l'Amiral Rosamel | résidentielle | 71 | 1198_14137 | Reconstituée | lot 17, SV juin 2025 (au 2) : enrobé étroit, mur à gauche ; jeu cohérent |
| Rue Monseigneur Leprêtre | résidentielle | 71 | 1198_14137 | À rechercher |  |
| Rue Augustin Lobez | résidentielle | 69 | 1197_14136 | À rechercher |  |
| Quai du Calvaire | résidentielle | 68 | 1197_14137 | À rechercher |  |
| Allée Offenbach | résidentielle | 66 | 1197_14136 | À rechercher |  |
| Rue Mac Mahon | résidentielle | 63 | 1198_14137 | À rechercher |  |
| Avenue du Maréchal Joffre | tertiaire | 62 | 1198_14137 | Reconstituée | lot 11, SV avril 2023 (au 14) : rond-point en enrobé, passage piéton ; jeu cohérent |
| Rue de la Source | résidentielle | 61 | 1197_14136 | À rechercher |  |
| Passage de la Poste | service | 61 | 1198_14137 | À rechercher |  |
| Square Charles Gounod | service | 57 | 1198_14135 | À rechercher |  |
| Rue Gustave Charpentier | résidentielle | 57 | 1198_14136 | À rechercher |  |
| Promenade du Petit Golf | service | 56 | 1198_14137 | À rechercher |  |
| Rue Coppin | résidentielle | 53 | 1197_14137 | Reconstituée | lot 17, SV juin 2019 (au 5) : enrobé étroit, stationnement ; jeu cohérent |
| Impasse Lamirand | service | 53 | 1198_14137 | À rechercher |  |
| Rue du Lieutenant Bernard | service | 50 | 1198_14137 | À rechercher |  |
| Rue Sœur Renée Tack | résidentielle | 40 | 1198_14137 | À rechercher |  |
| Rue du Fort de l'Heurt | résidentielle | 34 | 1197_14137 | À rechercher |  |
| Rue de l'Epi | résidentielle | 33 | 1197_14137 | À rechercher |  |
| Résidence Pierre Loti | résidentielle | 33 | 1198_14137 | À rechercher |  |
| Sentier du Littoral | locale | 30 | 1196_14135 | À rechercher |  |
| Rue de la Falaise | résidentielle | 28 | 1197_14136 | À rechercher |  |
| Pont Saint-André | résidentielle | 28 | 1197_14137 | À rechercher |  |
| Résidence Fauré | service | 28 | 1198_14136 | À rechercher |  |
| Place des Anciens Combattants | résidentielle | 25 | 1197_14137 | À rechercher |  |
| Résidence Beethoven | service | 23 | 1198_14136 | À rechercher |  |
| Résidence Verdi | service | 23 | 1198_14136 | À rechercher |  |
| Chemin Rural de la Warenne | secondaire | 21 | 1198_14133 | À rechercher | lot 11 : le panorama obtenu est « Chem. de Gravois » (Équihen), pas la bonne rue ; non comparée |
| Rue Henri Prudhomme | résidentielle | 12 | 1198_14132 | À rechercher |  |

## Outreau : 303 rues nommées, 90 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| Boulevard Industriel | tertiaire | 2859 | 1203_14136 | Reconstituée | enrobé gris, caniveau en pavés (non rendu), trottoir enrobé, séparateur central |
| Rue Édouard Vaillant | tertiaire | 1896 | 1202_14134 | Non comparable | D52 vue sous feuillage dans le jeu |
| Boulevard de la Liberté | secondaire | 1811 | 1199_14137 | Documentée | SV juin 2025 : le panorama tombe sur le terre-plein de Bd de la Liberté (bandes cyclables vertes, trottoir rosé) ; jeu : vue sous des arbres, non comparable |
| Rocade Sud de Boulogne | voie rapide | 1787 | 1204_14136 | À rechercher |  |
| Boulevard Diderot | tertiaire | 1433 | 1202_14139 | Reconstituée | SV juin 2025 (D940) : double voie séparée par une ligne continue, lignes de rive blanches, trottoirs en enrobé rosé ; jeu : tirets au lieu de la ligne continue (non corrigé) |
| Rue du Vauxhall | locale | 1392 | 1202_14138 | Reconstituée | lot 8, SV juin 2025 : chaussée étroite sous le viaduc, bordure et terre-plein caillouteux ; le jeu rend une surface plus large, non corrigé |
| Chemin d'Ecault | locale | 1352 | 1200_14133 | Reconstituée | mission 25, SV avril 2023 : enrobé étroit (~3 m) entre champ et talus ; le jeu trace 4 m, cohérent pour la matière |
| Boulevard de l'Europe | primaire | 1291 | 1202_14139 | À corriger | lot 7, SV juin 2025 (au 6) : ligne de rive blanche nette entre chaussée et haie ; le jeu montre une bande vert pâle à cet endroit, cause non cherchée ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue des Hauts Fourneaux | tertiaire | 1280 | 1201_14134 | Reconstituée | lot 8, SV avril 2023 (au 199) : enrobé, hachures centrales blanches, glissière à droite ; hachures non rendues |
| Rue Roger Salengro | tertiaire | 1277 | 1202_14136 | Reconstituée | lot 8, SV avril 2023 (au 168) : enrobé gris, axe en tirets, trottoirs enrobé, stationnement à droite ; jeu cohérent |
| Rue Danton | locale | 1241 | 1201_14132 | À corriger | lot 8 puis mission 26, SV avril 2023 (au 120) : chemin d'environ 3 m ; relevé 3 m posé sur le tronçon 9 (4 m physiques) mais changement non visible (moins de 1 % de pixels) : l'écart vient du sol autour, pas posé en correction ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue Carnot | résidentielle | 1213 | 1199_14138 | Reconstituée | lot 8, SV juin 2025 (au 248, Le Portel) : enrobé, stationnement à gauche, trottoir droit étroit beige-rosé ; le jeu rend des pavés gris, écart de teinte non tranché, non corrigé |
| Boulevard du 8 Mai | secondaire | 1093 | 1201_14137 | Reconstituée | lot 7, SV juin 2025 (au 118 D119) : enrobé gris, glissière métallique à gauche, talus ; jeu cohérent, aucune correction |
| Rue René Cassin | résidentielle | 1061 | 1202_14134 | Reconstituée | lot 12, SV avril 2023 (au 4) : enrobé, trottoir gauche enrobé ; jeu cohérent |
| Rue du Petit Port | locale | 1041 | 1199_14141 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 21 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : lot 8, SV juin 2025 (au 1057) : voie étroite d'environ 3,5 m, bas-côté enherbé, clôture ganivelle ; le jeu rend deux bandes sombres sur une large surface, non corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Boulevard Jean Jaurès | secondaire | 1026 | 1200_14139 | Non comparable | panorama sur le boulevard de la Liberté (Boulogne) ; jeu : sous des arbres |
| Rue Auguste Comte | résidentielle | 1001 | 1200_14137 | Reconstituée | lot 7, SV juin 2025 (au 50) : enrobé, trottoir enrobé étroit, marquages jaunes et place handicapée non rendus ; jeu cohérent |
| Rue Alexandre Adam | locale | 934 | 1200_14140 | Reconstituée | lot 8, SV juin 2025 (au 4) : large chaussée enrobé gris, rails au sol, trottoir bordure ; jeu cohérent |
| Boulevard Sarraz Bournet | tertiaire | 920 | 1199_14140 | Reconstituée | lot 8, SV juin 2025 (au 345) : enrobé gris, trottoir enrobé étroit, talus à droite ; jeu cohérent, surface claire du côté talus (sol) |
| Chemin Rural de Berquin | résidentielle | 898 | 1200_14134 | Reconstituée | mission 25, SV juillet 2019 (rue du Professeur Clerc) : enrobé étroit, sentier gravier à droite non rendu ; jeu cohérent pour la chaussée |
| Rue de Constantine | primaire | 838 | 1200_14140 | Reconstituée | mission 25, SV juin 2025 (N1 au 51) : enrobé, ligne de rive, trottoir enrobé à droite derrière une bordure ; jeu cohérent |
| Avenue Jean-Baptiste Gournay | résidentielle | 833 | 1198_14138 | Vérifiée en partie | lot 10 puis mission 26, SV juin 2025 (au 26) : passage piéton de 6 bandes ; relevé « bandes » 6 sur le tronçon 10 (les bandes sont plus fines que la réalité car la chaussée du jeu fait 4 m), visible dans l'avant/après ; reste de la rue non relevé |
| Pont Jean-Jacques Rousseau | tertiaire | 819 | 1202_14138 | Non comparable | giratoire et viaduc : la vue du jeu tombe dans le talus |
| Rue des Masurettes | tertiaire | 796 | 1201_14136 | Reconstituée | lot 10, SV juin 2025 (au 24) : enrobé rapiécé, trottoirs enrobé ; jeu cohérent |
| Rue du Mont Neuf | résidentielle | 780 | 1201_14137 | Reconstituée | lot 10, SV juin 2025 (au 193) : enrobé, trottoir gauche enrobé, mur à droite ; jeu cohérent |
| Rue Jean Jaurès | résidentielle | 774 | 1201_14137 | Reconstituée | lot 10, SV juin 2025 (au 85) : enrobé, passage piéton, trottoir droit enrobé devant garages ; jeu cohérent |
| Route du Portel | tertiaire | 768 | 1199_14137 | Reconstituée | lot 12, SV juin 2025 (au 8 D235) : enrobé, passage piéton ; jeu cohérent |
| Rue des Canadiens | résidentielle | 753 | 1204_14137 | Reconstituée | lot 12, SV juin 2025 (au 13) : enrobé, trottoir gauche récent en enrobé noir, droit enrobé ; jeu cohérent |
| Rue du Biez | résidentielle | 708 | 1200_14137 | Reconstituée | lot 12, SV juin 2025 (au 80) : enrobé, ligne jaune de bordure non reproduite, stationnement ; jeu cohérent |
| Route de Paris | secondaire | 700 | 1203_14137 | Reconstituée | lot 11, SV juin 2025 (au 129) : enrobé, trottoirs enrobé, zigzag jaune d'arrêt non reproduit ; jeu cohérent |
| Rue Antoine de Saint-Exupéry | résidentielle | 690 | 1201_14139 | Reconstituée | lot 12, SV juin 2025 (au 92) : enrobé, talus herbeux à droite ; jeu cohérent |
| Rue Auguste Huguet | secondaire | 672 | 1200_14140 | Reconstituée | lot 11, SV juin 2025 : enrobé à lignes de rive, talus à gauche ; jeu cohérent |
| Rue Hippolyte Adam | résidentielle | 671 | 1200_14138 | Vérifiée en partie | lot 15, SV juin 2025 (au 175) : chaussée en enrobé rouge-brun délavé, trottoirs en pavés autobloquants gris ; relevé chaussée rouge et trottoirs pavés sur le tronçon 39, visible dans l'avant/après ; autres tronçons non relevés |
| Boulevard Montesquieu | secondaire | 665 | 1201_14139 | Vérifiée en partie | lot 11 puis mission 28, SV juin 2025 : chemin rose-brun d'environ 1,8 m à droite ; piste séparée rouge sur le tronçon 35, visible dans l'avant/après ; couleur plus saturée que le rose-gris réel et stationnement générique du jeu posé dessus (non traité) ; tronçon 114 non relevé |
| Boulevard d'Alembert | tertiaire | 664 | 1203_14137 | Reconstituée | lot 13, SV juin 2025 (boulevard d'Alembert) : deux voies, hachures de bord non reproduites, chemin à droite ; jeu cohérent pour la chaussée |
| Rue Louis Blériot | locale | 658 | 1202_14134 | Reconstituée | lot 15, SV mai 2025 (au 21) : enrobé large, zone industrielle ; jeu cohérent |
| Rue de Verdun | service | 650 | 1201_14140 | À rechercher |  |
| Rue Paul Bert | résidentielle | 645 | 1201_14136 | Reconstituée | lot 15, SV juin 2025 (au 63) : enrobé étroit, trottoir droit ; jeu cohérent |
| Rue Camille Desmoulins | tertiaire | 640 | 1202_14135 | Reconstituée | lot 15, SV juin 2025 (D52) : carrefour en enrobé ; jeu cohérent |
| Rue de la Résistance | résidentielle | 630 | 1201_14138 | Reconstituée | lot 15, SV avril 2023 (au 75) : enrobé, ligne jaune de bordure non reproduite ; jeu cohérent |
| Boulevard Auguste Huguet | tertiaire | 611 | 1200_14139 | Reconstituée | passage piéton, bordure et mur proches ; piste rouge à gauche à confirmer (lot 18) |
| Rue Maryse Bastié | résidentielle | 604 | 1200_14139 | Reconstituée | lot 15, SV juin 2025 (au 33) : enrobé abîmé, talus herbeux à droite ; jeu cohérent |
| Rue Georges Clemenceau | résidentielle | 596 | 1200_14139 | Reconstituée | lot 15, SV juin 2025 (au 30) : enrobé étroit, stationnement ; jeu cohérent |
| Rue Pierre Brossolette | résidentielle | 592 | 1199_14138 | Reconstituée | lot 15, SV juin 2025 (au 37) : enrobé, trottoirs ; jeu cohérent |
| Rue Auguste et Pierre Vanheeckhoet | locale | 590 | 1199_14140 | Reconstituée | lot 6 : sol pâle (photo aérienne) assombri ; bord en herbe et pavés non rendus, rue non revue |
| Rue Apolline | résidentielle | 589 | 1204_14137 | Documentée | lot 15, SV juin 2025 (au 47) : traversée surélevée peinte en rouge non reproduite ; chaussée cohérente |
| Rue des Margats | locale | 588 | 1199_14140 | Reconstituée | lot 17, SV juin 2025 (au 481) : grand carrefour en enrobé, marquages blancs non reproduits ; chaussée cohérente |
| Rue Georges Guynemer | résidentielle | 588 | 1201_14138 | Reconstituée | trottoir, talus herbeux proches (lot 19) |
| Rue Alfred Letailleur | résidentielle | 579 | 1200_14135 | Reconstituée | rue, haie et trottoir proches (lot 19) |
| Rue du Havet | résidentielle | 575 | 1201_14133 | Reconstituée | carrefour et garages proches (lot 19) |
| Rue des Aciéries | locale | 567 | 1199_14140 | Non comparable | le panorama tombe sur la rue du Petit Port (lot 18) |
| Rue Pasteur | résidentielle | 554 | 1200_14137 | Reconstituée | lot 14, SV juin 2025 (au 63) : enrobé à axe pointillé, stationnement, trottoirs ; jeu cohérent |
| Rue des Tilleuls | résidentielle | 546 | 1200_14135 | À rechercher |  |
| Boulevard Jean-Jacques Rousseau | secondaire | 543 | 1201_14138 | Reconstituée | lot 13, SV juin 2025 (D119) : deux voies, arrêt de bus, bande médiane rayée non reproduite ; jeu cohérent pour la chaussée |
| Allée Salvador Dali | résidentielle | 536 | 1201_14134 | À rechercher |  |
| Rue des Platanes | résidentielle | 528 | 1199_14135 | À rechercher |  |
| Rue de la Paix | résidentielle | 518 | 1200_14137 | Reconstituée | lot 13, SV juin 2025 (au 21) : enrobé, trottoir gauche, stationnement ; jeu cohérent |
| Rue Georges Honoré | résidentielle | 504 | 1199_14139 | À rechercher |  |
| Rue Marcel Sembat | résidentielle | 504 | 1201_14138 | À rechercher |  |
| Rue du Professeur Clerc | résidentielle | 501 | 1200_14135 | À rechercher |  |
| Rue Lamartine | résidentielle | 500 | 1199_14136 | À rechercher |  |
| Place Léon Blum | piétonne | 495 | 1202_14139 | Reconstituée | lot 13, SV juin 2025 (au 32) : enrobé, passage piéton, trottoir droit pavé ; jeu cohérent |
| Rue Henriville | résidentielle | 480 | 1200_14140 | À rechercher |  |
| Rue Charles Lamarre | résidentielle | 464 | 1200_14139 | À rechercher |  |
| Rue Albert Lavocat | service | 449 | 1200_14140 | À rechercher |  |
| Rue du Commandant Charcot | locale | 439 | 1201_14139 | Reconstituée | trottoir, zone d'entreprises proches (lot 18) |
| Rue de la Libération | résidentielle | 434 | 1201_14138 | Reconstituée | enrobé, trottoir enrobé, bordure béton |
| Chateauneuf | service | 434 | 1203_14136 | À rechercher |  |
| Rue Roland Dorgelès | résidentielle | 432 | 1199_14138 | À rechercher |  |
| Rue Georges Braque | résidentielle | 421 | 1199_14137 | À rechercher |  |
| Rue du Président Kennedy | secondaire | 412 | 1200_14136 | Reconstituée | lot 13, SV juin 2025 (au 98) : enrobé 2 voies à axe pointillé, trottoir droit enrobé ; jeu cohérent |
| Rue Roger Farjon | résidentielle | 407 | 1201_14138 | À rechercher |  |
| Quai de l'Europe | service | 398 | 1198_14141 | À rechercher |  |
| Rue André Pantigny | résidentielle | 395 | 1200_14136 | À rechercher |  |
| Rue d'Outreau | résidentielle | 392 | 1201_14138 | Vérifiée en partie | lot 14, SV juin 2025 (au 17, Boulogne) : chaussée en enrobé rouge-brun délavé ; relevé « chaussee » rouge sur les tronçons 4 et 18, visible dans l'avant/après (teinte un peu plus soutenue que la réalité) ; autres tronçons non relevés |
| Allée des Étoiles | locale | 392 | 1202_14135 | Non comparable | le panorama est sur la D52, pas sur l'allée (lot 19) |
| Rue d'Isly | locale | 385 | 1201_14139 | Reconstituée | asphalte gris, bâtiments proches (lot 18) |
| Rue de l'Aubépine | résidentielle | 384 | 1199_14135 | À rechercher |  |
| Allée Ronsard | résidentielle | 382 | 1201_14137 | À rechercher |  |
| Rue Jules Michelet | résidentielle | 381 | 1200_14137 | À rechercher |  |
| Rue Anatole France | résidentielle | 379 | 1201_14137 | À rechercher |  |
| Allée Diego Velasquez | résidentielle | 366 | 1201_14134 | À rechercher |  |
| Rue du Colonel de l'Espérance | résidentielle | 359 | 1202_14139 | À rechercher |  |
| Allée du Petit Caporal | service | 357 | 1203_14135 | À rechercher |  |
| Boulevard de la Liane | primaire | 348 | 1203_14135 | Documentée | lot 11 puis mission 28, SV juin 2025 (panneau D901E3, Saint-Léonard) : traversée cyclable rouge ; le panorama ne porte pas le nom de la rue (D901E3), rattachement non confirmé : rien posé |
| Boulevard d'Arras | tertiaire | 342 | 1199_14138 | Vérifiée en partie | mission 37, SV juin 2025 (D236 au carrefour giratoire) : le défaut « piste rouge » était en réalité un trottoir surélevé en dalles rouge-brun (~2 m estimés) du bord extérieur de la chaussée de gauche ; posé sur le tronçon 10 (côté droite), avant/après conforme (docs/mission37-avant-apres.jpg) ; trottoir de la chaussée de droite vu de loin seulement, NON posé ; reste du boulevard NON relevé |
| Boulevard Chanzy | tertiaire | 341 | 1202_14138 | Non comparable | lot 14, SV juin 2025 (« 7 boulevard industriel ») : le panorama obtenu porte une autre rue ; non comparée |
| Résidence Albert Gambart | résidentielle | 337 | 1201_14133 | Reconstituée | lot 17, SV avril 2023 (au 15) : enrobé, trottoir droit en enrobé, pelouse ; jeu cohérent |
| Rue Saint-Vincent de Paul | service | 336 | 1201_14139 | À rechercher |  |
| Rue des Dunes | locale | 333 | 1199_14140 | Vérifiée en partie | mission 37, SV juin 2025 (au 20) : l'enrobé était gris clair uniforme (photo aérienne éclairée par le soleil du jeu), il est maintenant gris sombre granuleux dans un disque de 70 m autour du point vu (assombrissement local de la photo aérienne, bord adouci) ; avant/après conforme ; reste de la rue NON retouché ; photo plus sombre/brunâtre que le jeu |
| Avenue du Général San Martin | résidentielle | 330 | 1199_14137 | À rechercher |  |
| Rue Jean Mermoz | résidentielle | 324 | 1199_14139 | Reconstituée | enrobé gris, trottoir enrobé |
| Boulevard Raymond Splingard | secondaire | 321 | 1200_14136 | Vérifiée en partie | mission 37, SV juin 2025 (9 D119, Outreau, cap 253° et vue arrière 73°) : piste cyclable rouge-brun bordée d'une ligne blanche à gauche ; c'est le tronçon 72 (voie de 3 m parallèle, côté gauche de la vue) qui était rendu en enrobé gris : revêtement rouge posé (chaussee.matiere rouge), ~105 m dont ~70 m vus sur les deux photos ; avant/après conforme ; reste du boulevard NON relevé |
| Rive de la Liane | résidentielle | 319 | 1203_14137 | À rechercher |  |
| Rue du Régiment de la Chaudière | résidentielle | 317 | 1200_14137 | À rechercher |  |
| Rue Rosa Luxembourg | résidentielle | 316 | 1200_14138 | À rechercher |  |
| Rue Pierre Curie | tertiaire | 316 | 1202_14133 | Reconstituée | lot 14, SV avril 2023 (au 11, D52) : enrobé, trottoir droit ; jeu cohérent |
| Rue Ampère | résidentielle | 313 | 1203_14138 | À rechercher |  |
| Rue de la Tour du Renard | résidentielle | 306 | 1201_14135 | À rechercher |  |
| Rue Sœur Renée Tack | résidentielle | 303 | 1199_14137 | À rechercher |  |
| Quai Amiral Huguet | locale | 291 | 1199_14141 | Reconstituée | herbe à droite, quai industriel proches (lot 19) |
| Rue Jules Ferry | résidentielle | 290 | 1200_14138 | À rechercher |  |
| Rue Étienne Dolet | résidentielle | 286 | 1201_14133 | À rechercher |  |
| Allée du Petit Bois | résidentielle | 284 | 1201_14138 | À rechercher |  |
| Rue Auguste Angellier | résidentielle | 281 | 1203_14138 | À rechercher |  |
| Rue de Vimy | résidentielle | 280 | 1200_14135 | Reconstituée | lot 15, SV juin 2025 (au 62) : enrobé, passage piéton, trottoir droit ; jeu cohérent |
| Rue du Mont Soleil | résidentielle | 279 | 1199_14136 | Reconstituée | lot 15, SV juin 2019 (au 9) : enrobé étroit, trottoir droit enherbé ; jeu cohérent |
| Rue Condorcet | résidentielle | 276 | 1201_14136 | Reconstituée | lot 15, SV juin 2025 (au 16) : enrobé, passage piéton, accotement ; jeu cohérent |
| Rue de la Chaudière | résidentielle | 274 | 1204_14137 | Reconstituée | lot 15, SV juin 2025 (au 39) : enrobé étroit, stationnement ; jeu cohérent |
| Allée des Érables | résidentielle | 273 | 1204_14137 | À rechercher |  |
| Viaduc Jean Jaurès | secondaire | 273 | 1201_14139 | À rechercher |  |
| Place Bérégovoy | service | 271 | 1200_14137 | À rechercher |  |
| Rue Raymond Petit | résidentielle | 265 | 1200_14135 | Reconstituée | enrobé gris, trottoir enrobé étroit |
| Rue de la Marne | résidentielle | 262 | 1200_14135 | À rechercher |  |
| Rue Hénon | résidentielle | 262 | 1200_14136 | À rechercher |  |
| Allée Francisco Goya | résidentielle | 262 | 1201_14134 | À rechercher |  |
| Rue de l'Égalité | tertiaire | 260 | 1200_14136 | Reconstituée | lot 14, SV juin 2025 (au 7038) : grande chaussée avec stationnement ; jeu cohérent |
| Rue Voltaire | résidentielle | 258 | 1203_14137 | À rechercher |  |
| Rue Paul Fort | résidentielle | 255 | 1199_14137 | À rechercher |  |
| Rue Victor Hugo | résidentielle | 255 | 1200_14137 | À rechercher |  |
| Rue Jules Guesde | résidentielle | 252 | 1200_14138 | À rechercher |  |
| Rue Albert Einstein | résidentielle | 252 | 1200_14138 | À rechercher |  |
| Rue Henri Fabre | résidentielle | 248 | 1203_14138 | À rechercher |  |
| Rue Jules Lonquety | résidentielle | 247 | 1200_14136 | À rechercher |  |
| Rue de l'Aisne | résidentielle | 246 | 1200_14135 | À rechercher |  |
| Rue des Flobarts | locale | 245 | 1199_14140 | Reconstituée | zone d'entrepôts proche ; mur béton gauche à confirmer (lot 19) |
| Rue d'Alsace | service | 238 | 1201_14140 | À rechercher |  |
| Rue Jean-Jacques Rousseau | résidentielle | 237 | 1200_14137 | À rechercher |  |
| Rue Haffreingue | tertiaire | 231 | 1202_14132 | Reconstituée | lot 14, SV octobre 2024 (au 272) : enrobé, mur de pierre à gauche ; jeu cohérent |
| Rue Ernest Descleve | résidentielle | 230 | 1201_14138 | Reconstituée | lot 17, SV juin 2025 (au 2) : enrobé, marquage orange de stationnement non reproduit ; chaussée cohérente |
| Rue Karl Marx | résidentielle | 226 | 1201_14137 | À rechercher |  |
| Allée Alfred Siabas | résidentielle | 224 | 1201_14136 | À rechercher |  |
| Rue Louis David | résidentielle | 222 | 1204_14136 | À rechercher |  |
| Rue René Livenais | résidentielle | 219 | 1199_14138 | À rechercher |  |
| Rue Jean Coquelin | résidentielle | 219 | 1201_14135 | À rechercher |  |
| Rue Salvador Allende | résidentielle | 218 | 1199_14137 | Reconstituée | enrobé gris, trottoir enrobé, bordure |
| Rue Magenta | service | 217 | 1201_14140 | À rechercher |  |
| Allée Le Greco | résidentielle | 216 | 1201_14134 | À rechercher |  |
| Chemin des 20 Mesures | service | 215 | 1202_14137 | À rechercher |  |
| Place Léo Lagrange | résidentielle | 213 | 1202_14133 | À rechercher |  |
| Rue Galilée | résidentielle | 211 | 1200_14140 | À rechercher |  |
| Rue Loucheur | résidentielle | 207 | 1200_14139 | À rechercher |  |
| Rue Georges Cuvier | résidentielle | 206 | 1203_14137 | À rechercher |  |
| Rue Laennec | résidentielle | 204 | 1201_14135 | À rechercher |  |
| Rue Roger Thierry | résidentielle | 202 | 1200_14139 | À rechercher |  |
| Rue Montebello Domaine Portuaire Privatisé | locale | 194 | 1201_14139 | À rechercher |  |
| Impasse Voltaire | service | 191 | 1200_14139 | À rechercher |  |
| Rue Arthur Gosselet | résidentielle | 191 | 1201_14136 | À rechercher |  |
| Allée des Lilas | service | 187 | 1200_14140 | À rechercher |  |
| Impasse du Professeur Clerc | résidentielle | 185 | 1200_14135 | À rechercher |  |
| Rue Émile Deligny | résidentielle | 184 | 1204_14136 | À rechercher |  |
| Rue des Prévoyants | résidentielle | 183 | 1200_14139 | À rechercher |  |
| Passage du Parc | résidentielle | 181 | 1200_14139 | À rechercher |  |
| Rue Clément Ader | résidentielle | 180 | 1199_14139 | À rechercher |  |
| Allée Albert Theisz | résidentielle | 179 | 1202_14139 | À rechercher |  |
| Rue Jean-Baptiste Lebas | résidentielle | 178 | 1201_14133 | À rechercher |  |
| Rue Ernest Renan | résidentielle | 176 | 1201_14138 | À rechercher |  |
| Rue Émile Carpentier | résidentielle | 175 | 1201_14138 | À rechercher |  |
| Place de Capécure | locale | 174 | 1201_14140 | Non comparable | le panorama est sur la rue d'Alsace (piste rouge à droite absente en jeu) (lot 19) |
| Rue Paul Barbarin | résidentielle | 173 | 1200_14139 | À rechercher |  |
| Rue Antoine Minet | résidentielle | 173 | 1201_14135 | Reconstituée | enrobé gris, trottoir enrobé, gravier à gauche non rendu |
| Rue Louis Fontaine | service | 172 | 1200_14140 | À rechercher |  |
| Square Musset | résidentielle | 171 | 1199_14136 | À rechercher |  |
| Square de la Fraternité | service | 171 | 1200_14138 | À rechercher |  |
| Rue Charles Péguy | résidentielle | 170 | 1199_14138 | À rechercher |  |
| Rue du 24 Septembre | résidentielle | 169 | 1200_14137 | À rechercher |  |
| Square de la Verte Voie | résidentielle | 169 | 1201_14136 | Reconstituée | lot 17, SV juin 2025 (au 17) : enrobé large, stationnement, pelouse ; jeu cohérent |
| Résidence Pierre Loti | résidentielle | 168 | 1199_14137 | À rechercher |  |
| Impasse Pont Pitendal | résidentielle | 168 | 1203_14136 | À rechercher |  |
| Square Arthur Rimbaud | résidentielle | 166 | 1199_14137 | À rechercher |  |
| Rue de l'Orme | résidentielle | 165 | 1199_14135 | Reconstituée | lot 15, SV juin 2019 (au 21) : enrobé, stationnement des deux côtés ; jeu cohérent |
| Rue Pierre Closterman | résidentielle | 165 | 1199_14139 | Non comparable | lot 15, SV juin 2025 (« 24 rue des Canadiens ») : le panorama obtenu porte une autre rue |
| Rue Clarté | résidentielle | 165 | 1203_14137 | Reconstituée | lot 15, SV juin 2025 (au 6) : enrobé étroit, stationnement ; jeu cohérent |
| Rue du Domaine des Maraichers | résidentielle | 164 | 1201_14136 | À rechercher |  |
| Rue de la République d'Argentine | résidentielle | 163 | 1199_14137 | À rechercher |  |
| Rue du Fort Montplaisir | résidentielle | 162 | 1200_14138 | À rechercher |  |
| Rue du Chat Noir | locale | 160 | 1202_14137 | Reconstituée | rue et bâtiments proches (lot 19) |
| Résidence Marcel Pagnol | service | 159 | 1199_14137 | À rechercher |  |
| Rue de l'Abbé Boidin | résidentielle | 158 | 1199_14138 | À rechercher |  |
| Rue Lucie Aubrac | résidentielle | 157 | 1199_14138 | À rechercher |  |
| Rue du Chemin des Dames 14-18 | résidentielle | 154 | 1201_14138 | À rechercher |  |
| Square Paul Verlaine | résidentielle | 153 | 1200_14136 | À rechercher |  |
| Rue des Castors | résidentielle | 151 | 1200_14139 | À rechercher |  |
| Allée du Bellay | résidentielle | 151 | 1201_14137 | À rechercher |  |
| Place de la Sarre | service | 149 | 1200_14136 | À rechercher |  |
| Résidence Alphonse Daudet | résidentielle | 148 | 1199_14137 | À rechercher |  |
| Rue Copernic | résidentielle | 148 | 1200_14140 | À rechercher |  |
| Rue Nobel | service | 148 | 1202_14134 | À rechercher |  |
| Allée Levillain | résidentielle | 147 | 1202_14139 | À rechercher |  |
| Rue Roger Bourgeois | locale | 145 | 1199_14141 | À rechercher |  |
| Rue d'Epernay | résidentielle | 143 | 1198_14138 | À rechercher |  |
| Rue Fourrier | résidentielle | 143 | 1200_14137 | À rechercher |  |
| Square Comtesse de Noailles | résidentielle | 142 | 1201_14137 | À rechercher |  |
| Place Mendes France | résidentielle | 141 | 1200_14137 | À rechercher |  |
| Rue de la Concorde | résidentielle | 139 | 1200_14137 | À rechercher |  |
| Résidence Lamartine | service | 139 | 1199_14137 | À rechercher |  |
| Impasse du Nord | résidentielle | 138 | 1200_14139 | À rechercher |  |
| Rue Rolland | résidentielle | 137 | 1199_14137 | À rechercher |  |
| Rue Pierre Loti | service | 136 | 1201_14139 | À rechercher |  |
| Rue de Reims | résidentielle | 133 | 1198_14138 | À rechercher |  |
| Allée des Ormeaux | service | 133 | 1199_14135 | À rechercher |  |
| Square Baudelaire | résidentielle | 131 | 1199_14137 | À rechercher |  |
| Rue Firmin Blondeel | résidentielle | 131 | 1200_14136 | À rechercher |  |
| Rue Albert Thomas | résidentielle | 131 | 1201_14138 | Reconstituée | lot 17, SV avril 2023 (au 4) : enrobé, stationnement à gauche ; jeu cohérent |
| Rue Robert Delattre | résidentielle | 130 | 1201_14136 | À rechercher |  |
| Rue Joseph Gournay | résidentielle | 129 | 1199_14138 | À rechercher |  |
| Jardin des Poètes | résidentielle | 129 | 1200_14136 | À rechercher |  |
| Rue Archimède | résidentielle | 129 | 1200_14140 | À rechercher |  |
| Chemin dit la Grimpette | locale | 128 | 1202_14134 | Non comparable | le panorama est sur la rue des Hauts Fourneaux (lot 19) |
| Rue Marx Dormoy | résidentielle | 127 | 1201_14138 | À rechercher |  |
| Square Pablo Picasso | résidentielle | 126 | 1201_14135 | À rechercher |  |
| Rue des Anciens Combattants | résidentielle | 125 | 1200_14137 | À rechercher |  |
| Rue Montebello | locale | 125 | 1201_14140 | Reconstituée | îlot beige et immeubles proches (lot 19) |
| Rue Émile Zola | résidentielle | 124 | 1200_14138 | À rechercher |  |
| Rue Gaston Demailly | résidentielle | 124 | 1201_14138 | À rechercher |  |
| Rue Hélène Boucher | résidentielle | 124 | 1201_14138 | À rechercher |  |
| Rue Jules Renard | résidentielle | 122 | 1200_14138 | À rechercher |  |
| Rue Verte | résidentielle | 122 | 1202_14135 | À rechercher |  |
| Rue Séraphin Leseux | service | 121 | 1200_14135 | À rechercher |  |
| Impasse Capet | service | 121 | 1201_14135 | À rechercher |  |
| Allée François Arago | résidentielle | 121 | 1201_14136 | À rechercher |  |
| Rue Marcel Gournay | résidentielle | 120 | 1199_14138 | À rechercher |  |
| Rue Pierre Joseph Proudhon | résidentielle | 119 | 1201_14138 | À rechercher |  |
| Rue du 8° de Ligne | service | 116 | 1200_14139 | À rechercher |  |
| Allée Branly | résidentielle | 114 | 1201_14136 | À rechercher |  |
| Pont Pitendal | résidentielle | 114 | 1203_14136 | À rechercher |  |
| Rue Louis Bouclet | résidentielle | 113 | 1202_14139 | À rechercher |  |
| Allée d'Argonne | résidentielle | 110 | 1201_14138 | À rechercher |  |
| Place de Chatillon | locale | 109 | 1200_14141 | À rechercher |  |
| Résidence des Capucines | service | 108 | 1199_14136 | À rechercher |  |
| Résidence Artois | service | 105 | 1201_14137 | À rechercher |  |
| Square Blaise Pascal | résidentielle | 105 | 1201_14136 | À rechercher |  |
| Rue Robespierre | résidentielle | 103 | 1200_14138 | À rechercher |  |
| Rue François Mauriac | résidentielle | 102 | 1200_14138 | À rechercher |  |
| Square Louis Auguste Blanqui | résidentielle | 102 | 1201_14137 | À rechercher |  |
| Allée Lavoisier | résidentielle | 97 | 1201_14136 | À rechercher |  |
| Rue Lucien Hénon | résidentielle | 94 | 1201_14136 | À rechercher |  |
| Rue Haigneré | service | 94 | 1201_14139 | À rechercher |  |
| Avenue de Béthune | tertiaire | 92 | 1199_14138 | Reconstituée | lot 17, SV juin 2025 (au 113) : enrobé large, marquages blancs non reproduits ; chaussée cohérente |
| Rue Nelson Mandela | résidentielle | 92 | 1201_14137 | À rechercher |  |
| Rue des Bouleaux | résidentielle | 89 | 1199_14135 | À rechercher |  |
| Rue d'Estienne d'Orves | résidentielle | 89 | 1199_14138 | À rechercher |  |
| Rue Éric Tabarly | résidentielle | 89 | 1199_14139 | À rechercher |  |
| Rue de l'Europe | résidentielle | 89 | 1200_14136 | À rechercher |  |
| Résidence Touraine | service | 88 | 1200_14137 | À rechercher |  |
| Residence de Savoie | service | 88 | 1200_14137 | À rechercher |  |
| Rue du Sentier Militaire | résidentielle | 87 | 1200_14137 | À rechercher |  |
| Résidence Provence | service | 87 | 1200_14137 | À rechercher |  |
| Résidence Flandre | service | 85 | 1200_14137 | À rechercher |  |
| Allée des Sorbiers | résidentielle | 83 | 1199_14135 | À rechercher |  |
| Passage Jules Guesde | résidentielle | 83 | 1200_14138 | À rechercher |  |
| Rue Gabriel Péri | résidentielle | 83 | 1201_14138 | À rechercher |  |
| Allée Clément Ader | service | 83 | 1201_14139 | À rechercher |  |
| Rue de L'Asile | résidentielle | 79 | 1200_14136 | À rechercher |  |
| Résidence Bretagne | service | 79 | 1200_14137 | À rechercher |  |
| Impasse Verte Voie | résidentielle | 77 | 1201_14137 | À rechercher |  |
| Place Carnot | service | 76 | 1200_14138 | À rechercher |  |
| Rue de Solférino | locale | 76 | 1201_14139 | À rechercher |  |
| Rue du Souterrain | résidentielle | 74 | 1200_14139 | À rechercher |  |
| Rue Sézanne | résidentielle | 73 | 1199_14138 | À rechercher |  |
| Rue du Docteur Roux | résidentielle | 73 | 1200_14138 | À rechercher |  |
| Impasse Montplaisir | résidentielle | 73 | 1201_14138 | À rechercher |  |
| Rue des Mineurs | résidentielle | 72 | 1199_14138 | À rechercher |  |
| Rue des Peupliers | résidentielle | 71 | 1199_14136 | À rechercher |  |
| Rue du Charme | résidentielle | 71 | 1200_14135 | À rechercher |  |
| Square Jean Moulin | résidentielle | 71 | 1200_14137 | À rechercher |  |
| Allée Demarle | résidentielle | 70 | 1202_14139 | À rechercher |  |
| Rue de la Liane | résidentielle | 70 | 1203_14138 | À rechercher |  |
| Rue des Prunus | résidentielle | 68 | 1200_14135 | À rechercher |  |
| Square George Sand | service | 65 | 1199_14136 | À rechercher |  |
| Rue Jean Macé | résidentielle | 65 | 1201_14138 | À rechercher |  |
| Rue Pierre Héliot | service | 64 | 1201_14138 | Reconstituée | lot 17, SV juin 2025 (au 12) : enrobé étroit, maisons basses ; jeu cohérent |
| Impasse Carnot | service | 63 | 1198_14138 | À rechercher |  |
| Rue Judith Renaudin | résidentielle | 61 | 1198_14137 | À rechercher |  |
| Rue du Docteur M Vanheeckhoet | résidentielle | 61 | 1200_14139 | À rechercher |  |
| Rue Jean-Paul Gachère | résidentielle | 60 | 1199_14139 | À rechercher |  |
| Résidence Jean Gabin | service | 60 | 1201_14136 | À rechercher |  |
| Boulevard Voltaire | tertiaire | 60 | 1202_14139 | À rechercher |  |
| Rue Jean Moulin | résidentielle | 58 | 1200_14139 | À rechercher |  |
| Impasse Roger Thierry | résidentielle | 58 | 1201_14139 | À rechercher |  |
| Rue de l'Yser | résidentielle | 56 | 1200_14135 | À rechercher |  |
| Square Jean-Baptiste Clément | résidentielle | 56 | 1201_14133 | À rechercher |  |
| Rue Pablo Neruda | résidentielle | 55 | 1199_14137 | À rechercher |  |
| Rue du Cimetière | locale | 52 | 1200_14133 | À rechercher |  |
| Rue Victor Jules Vaillant | service | 52 | 1201_14138 | À rechercher |  |
| Place des Chênes | service | 51 | 1199_14135 | À rechercher |  |
| Allée Louis Bouclet | résidentielle | 50 | 1202_14139 | À rechercher |  |
| Allée Denise Réolon | résidentielle | 48 | 1199_14139 | À rechercher |  |
| Allée Robert Feucher | résidentielle | 45 | 1199_14139 | À rechercher |  |
| Allée Blaise Pascal | résidentielle | 45 | 1200_14138 | À rechercher |  |
| Place d’Estienne d’Orves | résidentielle | 44 | 1201_14138 | À rechercher |  |
| Chemin des Anglais | locale | 44 | 1202_14133 | À rechercher |  |
| Rue Édouard Legrand | service | 43 | 1200_14139 | À rechercher |  |
| Impasse des Masurettes | résidentielle | 43 | 1201_14136 | À rechercher |  |
| Square Charles de Gaulle | résidentielle | 42 | 1200_14137 | À rechercher |  |
| Passage Albert Einstein | résidentielle | 39 | 1200_14138 | À rechercher |  |
| Allée des Genêts | résidentielle | 39 | 1200_14140 | À rechercher |  |
| Résidence des Acacias | résidentielle | 37 | 1199_14135 | À rechercher |  |
| Passage Henriville | résidentielle | 33 | 1200_14140 | À rechercher |  |
| Résidence Fontaine Grises Pierres | résidentielle | 26 | 1203_14135 | À rechercher |  |
| Rue Roger Lejosne | résidentielle | 25 | 1201_14139 | À rechercher |  |
| Residence des Flandres | service | 22 | 1200_14137 | À rechercher |  |
| Route Nationale | secondaire | 4 | 1203_14135 | À rechercher |  |

## Boulogne : 483 rues nommées, 105 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| L'Européenne | autoroute | 3306 | 1206_14144 | À rechercher |  |
| Boulevard Sainte-Beuve | primaire | 1797 | 1201_14143 | Reconstituée | D940 : enrobé gris, tirets, stationnement longitudinal |
| Route de Saint-Omer | secondaire | 1407 | 1206_14141 | Reconstituée | lot 12, SV juin 2025 (au 198 route de Saint-Omer) : enrobé, trottoirs enrobé ; jeu cohérent |
| Route de Calais | secondaire | 1387 | 1205_14144 | Vérifiée en partie | mission 25, SV juin 2025 (carrefour de la station-service, vue vers le sud-ouest) : piste cyclable séparée rouge-brun avec bordure, côté droit de la vue, ~2,2 m estimés ; posée (option piste séparée + force + depuis) sur la partie vue du tronçon 25, comparée avant/après : conforme ; reste de la route NON relevé |
| Rue du Chemin Vert | tertiaire | 1359 | 1202_14143 | Vérifiée en partie | mission 25, SV juin 2025 (au 73) : trottoir droit en dalles rose-brun contre la bordure, ~1,8 m estimés ; posé sur le tronçon 27 (côté droit), comparé avant/après : conforme ; reste de la rue NON relevé |
| Boulevard Daunou | service | 1210 | 1202_14140 | Documentée | SV juin 2014 : le panorama tombe sur l'impasse Daunou (chaussée large, bordures, ligne blanche) ; jeu : arbres devant, non comparable de près |
| Avenue Percier et Fontaine | résidentielle | 1057 | 1203_14144 | Vérifiée en partie | mission 24, SV juin 2025 (au 54) : trottoir du côté parking en pavés gris d'environ 1,4 m contre la bordure, trottoir opposé en enrobé ; posé par côté (droite/gauche + force) sur les tronçons 3 et 49 et comparé en capture (pl-perc24.jpg) ; autres tronçons de la rue NON relevés |
| Boulevard Chanzy | tertiaire | 1034 | 1202_14139 | Reconstituée | lot 7, SV juin 2025 (au 30) : enrobé étroit, trottoir gris clair large ; le jeu rend le trottoir en texture de sol grenue (sols4, non modifiée) |
| Boulevard Voltaire | tertiaire | 1028 | 1203_14139 | Reconstituée | lot 7, SV juin 2025 (au 28 D119) : enrobé, haie de terre-plein, stationnement à droite ; jeu cohérent |
| Rue de la Colonne | secondaire | 1026 | 1206_14142 | Reconstituée | lot 7, SV juin 2025 (au 58) : enrobé rapiécé, stationnement à droite, trottoir enrobé gris ; jeu cohérent |
| Rue de la Tour d'Odre | résidentielle | 996 | 1201_14142 | À corriger | lot 8, SV juin 2025 (au 59) : trottoirs en enrobé gris avec bordure ; le jeu rend des pavés gris sombres (secteur pilote à sol4/mat4, texture de sol non modifiée), non corrigé ; essai trottoir « enrobe » sur le tronçon 36 sans changement visible |
| Rue d'Ambleteuse | tertiaire | 986 | 1201_14144 | Reconstituée | lot 8, SV juin 2025 (au 40) : enrobé gris fissuré, trottoir enrobé à droite, haies ; jeu cohérent |
| Rue Nationale | résidentielle | 942 | 1203_14140 | Reconstituée | lot 6 : stationnement des deux côtés et aucun axe peint (SV juin 2025, au 123) : tirets centraux retirés sur la rue Nationale ; autres tronçons ESTIMÉS |
| Rue au Bois | secondaire | 916 | 1206_14142 | Reconstituée | mission 25, SV juin 2025 : le panorama du point milieu porte le nom « rue Jean Jaurès » (rattachement à confirmer) ; enrobé, ligne centrale, stationnement de camping-cars à droite ; jeu cohérent |
| Rue du Denacre | locale | 909 | 1206_14143 | Vérifiée en partie | mission 25 puis 26, SV juin 2025 : route d'environ 3 m ; relevé « chaussee » 3 m sur le tronçon 3 (4 m physiques), rétrécissement visible (4 % de pixels), autres tronçons non relevés |
| Rue de Marlborough | secondaire | 902 | 1205_14143 | Reconstituée | lot 7, SV juin 2025 (panorama D96, point du milieu de la rue) : enrobé, trottoir enrobé étroit à droite, plus clair dans le jeu |
| Rue de Wicardenne | résidentielle | 862 | 1205_14142 | Reconstituée | lot 8, SV juin 2025 (au 39) : enrobé gris, trottoirs enrobé, potelets ; jeu cohérent |
| Boulevard du Bassin Napoléon | primaire | 857 | 1201_14140 | À corriger | lot 7, SV juin 2025 : chaussée rapiécée, piste rouge-brun en bordure et blocs de pierre ; le jeu montre une grande surface claire sans piste rouge, non corrigé (pas d'option de relevé pour une piste) ; essai piste rouge à gauche sur le tronçon 52 sans changement visible (grande étendue claire hors tronçon relevable) |
| Avenue Charles de Gaulle | secondaire | 828 | 1204_14142 | Documentée | SV juin 2025 : le panorama tombe rue des Moulins (enrobé, trottoir étroit, stationnement, tirets) ; jeu cohérent |
| Rue François Boulanger | tertiaire | 824 | 1206_14140 | Reconstituée | lot 8, SV juin 2025 : enrobé gris, passage piéton, haie et talus ; jeu cohérent |
| Boulevard Gambetta | primaire | 770 | 1202_14141 | Vérifiée en partie | mission 25, SV juin 2025 (au 48 D940, vue vers le NNO) : piste cyclable en enrobé rouge-brun entre la chaussée et la glissière de la chaussée opposée, ~2,4 m estimés. Posée sur le tronçon 97 (de 15 à 150 m, partie vue) avec l'option piste séparée + force, comparée avant/après (pl-g24f.jpg) : côté et couleur conformes. Le point est à ~126 m du rond-point tracé à la main : c'est le moteur de rues, pas gambetta.ts. Le reste du boulevard et le rond-point lui-même NON relevés |
| Rue du Camp de Droite | tertiaire | 760 | 1202_14142 | Reconstituée | lot 8, SV juin 2025 (au 70) : enrobé, tirets, stationnement à droite, passage piéton ; jeu cohérent |
| Rue Pierre et Marie Curie | résidentielle | 739 | 1203_14143 | Reconstituée | lot 8, SV juin 2025 (au 81) : enrobé, deux lignes de voie, passage piéton de 7 bandes ; jeu cohérent, passage piéton plus petit |
| Rue de l'Hôpital | tertiaire | 736 | 1205_14140 | Reconstituée | lot 7, SV juin 2025 (panorama D96) : enrobé, grand passage piéton de 5 bandes ; le jeu en trace 3 ; aucune correction |
| Rue de Bomarsund | résidentielle | 733 | 1202_14142 | Reconstituée | lot 8, SV juin 2025 (au 13) : enrobé gris, caniveau à grille, stationnement à droite, trottoir gauche gris-rosé ; jeu cohérent |
| Rue Jules Ferry | résidentielle | 708 | 1205_14141 | Reconstituée | lot 7, SV juin 2025 (au 61) : enrobé étroit, trottoir gris ; jeu cohérent |
| Cité Bressloff | service | 688 | 1205_14143 | À rechercher |  |
| Rue de la Cluse | résidentielle | 688 | 1206_14142 | À corriger | lot 10 puis mission 26, SV juin 2025 (au 38) : rue d'environ 3 m ; relevé 3 m sur le tronçon 23, changement non visible (2 %) ; le tronçon voisin 9 fait déjà 3 m ; non compté comme corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue Alfred de Musset | résidentielle | 687 | 1205_14144 | Reconstituée | lot 10, SV mai 2023 (au 138) : enrobé, trottoirs enrobé gris, mur de brique à droite ; jeu cohérent |
| Rue Ferdinand Buisson | résidentielle | 666 | 1202_14139 | Reconstituée | lot 10, SV juin 2025 (panorama rue Jules Verne, rattachement à confirmer) : enrobé, arbres, stationnement ; jeu cohérent |
| Chemin de Saint-Martin | locale | 648 | 1207_14142 | Reconstituée | lot 12, SV juin 2025 (au 105) : chemin étroit en enrobé entre haie et talus ; jeu cohérent |
| Rue de la Paix | résidentielle | 647 | 1204_14142 | Reconstituée | enrobé gris, tirets centraux, trottoir enrobé, mur |
| Rue du Vieil Atre | résidentielle | 625 | 1204_14140 | À corriger | lot 10 puis mission 26, SV juin 2025 (au 24) : cause trouvée : le trottoir est bien en enrobé (matière « trottoir_enrobe ») mais sa texture à gros grain ressemble à du pavé ; un relevé de matériau ne change donc rien ; corriger la texture toucherait tous les trottoirs en enrobé, non fait ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Avenue de Normandie | résidentielle | 619 | 1204_14144 | Reconstituée | lot 10, SV juin 2025 (au 26) : enrobé, stationnement à droite, trottoirs enrobé ; jeu cohérent |
| Rue du Chanoine Pillons | résidentielle | 608 | 1204_14139 | Reconstituée | lot 12, SV juin 2025 (au 1 rue Eugène Canu, rattachement à confirmer) : enrobé étroit, stationnement ; jeu cohérent |
| Rue Beaurepaire | résidentielle | 604 | 1203_14142 | Reconstituée | lot 12, SV juin 2025 (au 30) : enrobé, trottoir gauche enrobé, stationnement ; jeu cohérent |
| Rue de Brequerecque | secondaire | 596 | 1203_14139 | Documentée | lot 12, SV juin 2025 (au 129 D96) : îlot rouge peint au carrefour et passage piéton ; non reproduits (zone rouge peinte localisée) ; chaussée cohérente |
| Rue des Moulins | résidentielle | 592 | 1205_14143 | Reconstituée | lot 12, SV juin 2025 (au 19) : enrobé, passage piéton oblique ; jeu cohérent |
| Rue Gerhard Hansen | résidentielle | 588 | 1203_14138 | Reconstituée | lot 15, SV juin 2025 (au 10) : enrobé étroit, trottoir droit enrobé ; jeu cohérent |
| Rue Jules Baudelocque | résidentielle | 576 | 1203_14142 | Reconstituée | lot 15, SV juin 2025 (au 73) : enrobé étroit, stationnement, trottoirs ; jeu cohérent |
| Rue Pasteur | résidentielle | 575 | 1206_14142 | Reconstituée | lot 14, SV juin 2025 (au 75) : enrobé, lignes jaunes non reproduites, trottoir droit ; jeu cohérent |
| Rue Albert Calmette | résidentielle | 556 | 1203_14143 | Reconstituée | lot 15, SV juin 2025 (au 53) : enrobé, accotements herbeux, pas de trottoir marqué ; jeu cohérent |
| Rue Hénot | résidentielle | 556 | 1206_14141 | Reconstituée | lot 15, SV juin 2025 (au 7) : enrobé étroit, trottoir droit ; jeu cohérent |
| Boulevard Auguste Comte | résidentielle | 552 | 1203_14140 | À rechercher |  |
| Rue Camille Enlart | résidentielle | 544 | 1204_14140 | Reconstituée | lot 15, SV juin 2025 (au 76) : enrobé en pente, stationnement, trottoirs ; jeu cohérent |
| Rue Faidherbe | secondaire | 542 | 1202_14141 | Non comparable | le panorama tombe sur le carrefour de la D940 (sans adresse) ; jeu : grand carrefour |
| Rue de Folkestone | résidentielle | 529 | 1201_14142 | Reconstituée | lot 15, SV juin 2025 (au 81) : enrobé, passage piéton, pavés rouge-brun de l'îlot non reproduits ; chaussée cohérente |
| Rue Jules Verne | résidentielle | 525 | 1202_14139 | Reconstituée | lot 15, SV juin 2025 (au 41) : enrobé, stationnement, haie ; jeu cohérent |
| Place Dalton | piétonne | 516 | 1202_14140 | À corriger | lot 13, SV juin 2025 (au 8) : place de l'église en pavés ; le jeu rend un sol gris-violet lisse ; pavés non reproduits (place hors tronçon routier relevable), non corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Boulevard de Clocheville | résidentielle | 506 | 1203_14142 | Reconstituée | SV juin 2025 : enrobé, passages piétons, stationnement, bordure de granit, ligne jaune au carrefour non rendue ; jeu proche |
| Rue Henri Malo | résidentielle | 485 | 1204_14138 | Reconstituée | lot 15, SV juin 2025 (au 103) : enrobé, stationnement, trottoirs ; jeu cohérent |
| Boulevard Diderot | tertiaire | 478 | 1202_14140 | Reconstituée | lot 13, SV juin 2025 (D940) : enrobé, trottoir gauche en pavés non reproduit, îlot central ; chaussée cohérente |
| Rue de Sandettie | résidentielle | 471 | 1202_14143 | Non comparable | lot 15, SV juin 2025 (« Allée Kodiak ») : le panorama obtenu porte une autre voie |
| Rue Maquetra | résidentielle | 459 | 1205_14141 | Reconstituée | lot 17, SV juin 2025 (au 54) : enrobé étroit, haut mur de pierre à droite, trottoir gauche ; jeu cohérent |
| Avenue John Kennedy | secondaire | 457 | 1203_14138 | Vérifiée en partie | lot 13, SV juin 2025 (au 49) : bande rouge à gauche de la chaussée ; piste peinte rouge 1,5 m sur le tronçon 9, visible dans l'avant/après (bande réelle plus large et centrale par endroits) ; autres tronçons non relevés |
| Route de la Vallée | tertiaire | 457 | 1206_14144 | Vérifiée en partie | herbe de bord posée sur le tronçon 0 (avant/après lot 18) |
| Rue Léonce Tobo | résidentielle | 449 | 1201_14143 | À rechercher |  |
| Rue André Leduc | locale | 445 | 1199_14142 | Reconstituée | rond-point et pont proches de la photo (lot 18) |
| Rue du Tir à l'Arc | résidentielle | 445 | 1204_14138 | À rechercher |  |
| Quai Gambetta | service | 435 | 1201_14141 | Reconstituée | lot 6 : pavés de brique rouge en chevrons (SV août 2016), ponton de bois côté eau non rendu, sol blanc alentour (photo aérienne) |
| Rue de la Porte Gayole | secondaire | 435 | 1204_14140 | Reconstituée | lot 14, SV juin 2025 (au 99) : enrobé, mur de pierre à gauche, ligne jaune de bordure non reproduite ; jeu cohérent |
| Rue Louis Duflos | résidentielle | 433 | 1203_14142 | Reconstituée | enrobé gris, passage piéton rendu, trottoir enrobé |
| Rue Léon Calon | locale | 425 | 1200_14142 | Reconstituée | quai et clôture proches (lot 18) |
| Boulevard Beaucerf | tertiaire | 418 | 1203_14139 | Reconstituée | lot 14, SV juin 2025 (« 129 D96 », rattachement à confirmer) : enrobé, passage piéton, arrêt de bus ; jeu cohérent |
| Rue Aristide Briand | résidentielle | 418 | 1204_14143 | Reconstituée | lot 14, SV juin 2025 (au 55) : enrobé étroit, passage piéton oblique, ligne jaune de bordure non reproduite ; jeu cohérent |
| Rue Huret Lagache | locale | 417 | 1200_14141 | Reconstituée | zone industrielle grise proche (lot 18) |
| Rue de Solférino | secondaire | 413 | 1201_14140 | Reconstituée | lot 13, SV juin 2025 : enrobé, bande centrale plantée, passage piéton ; jeu cohérent |
| Rue Claude Chappe | résidentielle | 413 | 1203_14144 | À rechercher |  |
| Rue Édouard Branly | tertiaire | 413 | 1204_14140 | Reconstituée | lot 14, SV juin 2025 (au 2) : enrobé, axe pointillé, trottoir droit ; jeu cohérent |
| Rue Victor Hugo | résidentielle | 409 | 1202_14141 | Vérifiée en partie | mission 24, SV juin 2025 (au 84) : trottoir de gauche (côté place) en dalles rouge-brun posé (tronçon 56, ~2,2 m estimés), comparé en capture (pl-vh24.jpg) : côté et couleur conformes ; trottoir droit enrobé gris inchangé ; autres tronçons NON relevés |
| Rue Georges Honoré | service | 408 | 1200_14141 | À rechercher |  |
| Place Jean Moulin | résidentielle | 407 | 1206_14141 | À rechercher |  |
| Rue Jules César | résidentielle | 405 | 1204_14140 | À rechercher |  |
| Chemin du Blanc Pignon | locale | 405 | 1207_14142 | Reconstituée | chemin étroit entre herbes proche (lot 18) |
| Rue Ansart Rault | résidentielle | 398 | 1204_14140 | À rechercher |  |
| Allée Louis David | résidentielle | 394 | 1203_14144 | À rechercher |  |
| Rue des Sources | résidentielle | 393 | 1204_14138 | À rechercher |  |
| Rue Adolphe Thiers | piétonne | 383 | 1202_14141 | Reconstituée | lot 13, SV juin 2025 (au 103) : enrobé à sens unique, trottoir gauche, stationnement ; jeu cohérent |
| Rue de Wissant | résidentielle | 379 | 1202_14143 | À rechercher |  |
| Rue Jules Lecomte | résidentielle | 368 | 1201_14142 | À rechercher |  |
| Rue Cazin | résidentielle | 365 | 1203_14140 | À rechercher |  |
| Rue Condorcet | résidentielle | 363 | 1203_14144 | À rechercher |  |
| Rue Jacques Monod | service | 363 | 1206_14140 | À rechercher |  |
| Boulevard du Prince Albert | résidentielle | 362 | 1203_14140 | À corriger | lot 13, SV juin 2025 (au 78) : bande rouge-brun côté parc ; relevé essayé sur le tronçon 20 sans changement visible, retiré ; tracé exact à confirmer ; essai piste rouge-brun sur les tronçons 20 et 78 : le trait apparaît du côté bâti, pas côté parc, géométrie du boulevard non fiable, retiré |
| Rue de Tivoli | résidentielle | 360 | 1203_14142 | À rechercher |  |
| Résidence Les Tintelleries | résidentielle | 358 | 1203_14142 | À rechercher |  |
| Rue Nicolas Appert | service | 349 | 1200_14141 | À rechercher |  |
| Rue Panetié | résidentielle | 344 | 1204_14139 | À rechercher |  |
| Rue de Dringhen | résidentielle | 344 | 1205_14141 | À rechercher |  |
| Square Isabelle Nacry | résidentielle | 341 | 1206_14141 | À rechercher |  |
| Rue des Signaux | résidentielle | 338 | 1201_14142 | À rechercher |  |
| Boulevard du Chatillon | primaire | 336 | 1200_14141 | Reconstituée | lot 11, SV juin 2025 : enrobé 2x2 voies, quais d'entrepôts ; jeu cohérent pour la chaussée |
| Rue du Val Saint-Martin | résidentielle | 333 | 1204_14139 | À rechercher |  |
| Rue Molière | résidentielle | 332 | 1205_14142 | Reconstituée | enrobé gris, ligne jaune de bordure non rendue, trottoir enrobé |
| Rue Salvador Allende | résidentielle | 326 | 1202_14140 | À rechercher |  |
| Rue Laennec | résidentielle | 326 | 1203_14143 | À rechercher |  |
| Rue Bernard Gros | résidentielle | 325 | 1202_14143 | À rechercher |  |
| Rue Alexandre Guilmant | résidentielle | 325 | 1203_14138 | À rechercher |  |
| Rue Auguste Delacroix | résidentielle | 323 | 1202_14144 | À rechercher |  |
| Rue Marcourt | résidentielle | 323 | 1204_14139 | À rechercher |  |
| Boulevard de l'Europe | primaire | 320 | 1201_14140 | À corriger | lot 11 puis mission 28, SV juin 2025 (au 4) : bande rouge-brun en bordure ; plusieurs tronçons voisins à largeur 0 ou 3 (chaussées séparées) : tracé exact non confirmable depuis un seul panorama, rien posé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue des Prairies | service | 318 | 1206_14143 | À rechercher |  |
| Rue des Deux Ponts | résidentielle | 317 | 1203_14139 | À rechercher |  |
| Rue des Sorbiers | résidentielle | 316 | 1204_14138 | À rechercher |  |
| Boulevard de la Liane | résidentielle | 311 | 1202_14140 | À rechercher |  |
| Résidence des Églantines | résidentielle | 311 | 1205_14142 | À rechercher |  |
| Rue Émile Lemaître | résidentielle | 310 | 1204_14142 | À rechercher |  |
| Place Henri Henneguelle | résidentielle | 306 | 1203_14139 | À rechercher |  |
| Place Femeland | résidentielle | 304 | 1204_14139 | À rechercher |  |
| Rue Boucher de Perthes | résidentielle | 302 | 1204_14140 | À rechercher |  |
| Rue Charles Gounod | résidentielle | 299 | 1203_14144 | À rechercher |  |
| Rue de la République | résidentielle | 293 | 1205_14143 | Non comparable | lot 13, SV juin 2025 (« Rue Jean de la Fontaine », Saint-Martin) : le panorama obtenu est un autre carrefour ; non comparée |
| Rue Roger Bourgeois | locale | 289 | 1199_14142 | Reconstituée | route à haies et talus proche (lot 19) |
| Rue Henri Martin | résidentielle | 289 | 1203_14140 | À rechercher |  |
| Rue George Sand | résidentielle | 284 | 1205_14144 | À rechercher |  |
| Boulevard François Mitterrand | primaire | 281 | 1202_14140 | Reconstituée | lot 11, SV juin 2025 (au 20) : enrobé, passage de 6 bandes, trottoir droit en brique ; jeu cohérent |
| Rue Edmond Hedouin | résidentielle | 279 | 1203_14140 | À rechercher |  |
| Rue Florian | résidentielle | 278 | 1205_14142 | À rechercher |  |
| Rue Jean-Jacques Rousseau | résidentielle | 278 | 1206_14142 | À rechercher |  |
| Rue Marteau | résidentielle | 270 | 1206_14141 | À rechercher |  |
| Allée de Bourgogne | résidentielle | 269 | 1204_14144 | À rechercher |  |
| Rue Saint-Louis | résidentielle | 268 | 1202_14141 | Reconstituée | lot 14, SV juin 2025 (au 34) : enrobé, marquage jaune de stationnement non reproduit, trottoirs ; jeu cohérent |
| Rue du Maréchal Ney | résidentielle | 266 | 1205_14144 | À rechercher |  |
| Rue Aspirant Leuregans | résidentielle | 266 | 1203_14142 | Reconstituée | enrobé gris, trottoir enrobé, stationnement |
| Sentier de Belle Isle | service | 264 | 1205_14139 | À rechercher |  |
| Rue Émile Roux | résidentielle | 263 | 1203_14143 | À rechercher |  |
| Allée Chateaubriand | service | 263 | 1204_14144 | Documentée | lot 17, SV août 2013 (panorama ancien, sans numéro) : aire de stationnement et voie large ; le jeu y montre un vaste sol ouvert, écart non tranché |
| Rue Monsigny | résidentielle | 261 | 1202_14141 | À rechercher |  |
| Allée Alexandre Line | résidentielle | 261 | 1204_14143 | À rechercher |  |
| Rue Claude Bernard | résidentielle | 259 | 1203_14143 | À rechercher |  |
| Allée des Jardins de la Cluse | résidentielle | 259 | 1207_14142 | À rechercher |  |
| Promenade Jean Muselet | service | 258 | 1202_14141 | À rechercher |  |
| Rue Paul Bert | résidentielle | 258 | 1205_14143 | À rechercher |  |
| Rue de la Flotille | résidentielle | 256 | 1202_14142 | À rechercher |  |
| Rue André Milhamont | résidentielle | 254 | 1204_14144 | À rechercher |  |
| Quai Amiral Huguet | locale | 253 | 1200_14142 | À rechercher |  |
| Place Navarin | résidentielle | 253 | 1202_14141 | À rechercher |  |
| Rue Georges Docquois | résidentielle | 252 | 1204_14139 | À rechercher |  |
| Rue du Capitaine Maire | résidentielle | 252 | 1206_14142 | À rechercher |  |
| Rue la Fontaine | résidentielle | 251 | 1205_14143 | À rechercher |  |
| Rue Jules Huret | résidentielle | 249 | 1204_14140 | À rechercher |  |
| Rue Alexandre Dumas | résidentielle | 247 | 1203_14139 | À rechercher |  |
| Rue Léo Lagrange | résidentielle | 247 | 1204_14140 | À rechercher |  |
| Square Louis Braille | service | 247 | 1204_14143 | À rechercher |  |
| Impasse des Abeilles | service | 246 | 1203_14144 | À rechercher |  |
| Rue Belle Isle | résidentielle | 246 | 1204_14139 | À rechercher |  |
| Rue Paul André Coppin | résidentielle | 245 | 1205_14144 | Reconstituée | lot 15, SV juin 2025 (au 15) : enrobé, trottoir gauche, arbres ; jeu cohérent |
| Rue du Vivier | résidentielle | 244 | 1202_14141 | Reconstituée | lot 15, SV juin 2025 (au 102) : enrobé, passage piéton, flèche de présélection non reproduite ; jeu cohérent |
| Rue Anne Frank | résidentielle | 244 | 1205_14143 | Reconstituée | lot 15, SV juin 2025 (au 14) : enrobé étroit, trottoir gauche, stationnement ; jeu cohérent |
| Rue du Colonel de l'Espérance | résidentielle | 243 | 1201_14140 | Reconstituée | lot 15, SV juin 2025 (au 18) : enrobé étroit, stationnement, garages ; jeu cohérent |
| Rue des Sirènes | résidentielle | 241 | 1201_14144 | À rechercher |  |
| Rue de la Redoute | résidentielle | 241 | 1202_14142 | À rechercher |  |
| Rue du Mont d'Ostrohove | résidentielle | 241 | 1204_14138 | À rechercher |  |
| Rue de Joinville | résidentielle | 241 | 1203_14140 | À rechercher |  |
| Rue Marengo | résidentielle | 239 | 1201_14140 | À rechercher |  |
| Place de Bretagne | résidentielle | 238 | 1204_14143 | À rechercher |  |
| Rue de Bertinghen | résidentielle | 237 | 1204_14138 | À rechercher |  |
| Rue Bertulphe Gosselin | résidentielle | 236 | 1203_14142 | Reconstituée | enrobé gris, passages et plateau surélevé, trottoir enrobé |
| Avenue Bressloff | résidentielle | 236 | 1205_14143 | Reconstituée | lot 14, SV juin 2025 (au 5) : enrobé, stationnement, trottoir droit ; jeu cohérent |
| Rue Charles de Montesquieu | résidentielle | 236 | 1206_14142 | À rechercher |  |
| Rue d'Alprech | résidentielle | 235 | 1202_14143 | À rechercher |  |
| Rue du Docteur Duchenne | service | 234 | 1201_14140 | À rechercher |  |
| Rue de la Lampe | secondaire | 232 | 1202_14140 | Reconstituée | lot 13, SV juin 2025 (au 9) : enrobé, passage piéton, stationnement ; jeu cohérent |
| Rue Charles Dickens | résidentielle | 230 | 1203_14142 | À rechercher |  |
| Rue Marignan | résidentielle | 230 | 1204_14142 | À rechercher |  |
| Square Jeannil Dumortier | résidentielle | 230 | 1206_14142 | À rechercher |  |
| Pont de l'Entente Cordiale | primaire | 229 | 1202_14140 | À rechercher |  |
| Rue Chaptal | résidentielle | 229 | 1203_14144 | À rechercher |  |
| Rue de Boston | résidentielle | 228 | 1202_14141 | À rechercher |  |
| Rue Louis Benard | résidentielle | 228 | 1204_14139 | À rechercher |  |
| Place Rouget de Lisle | piétonne | 228 | 1203_14139 | Non comparable | lot 13, SV juin 2025 (D119, gare) : parking et chaussée sans lien clair avec la place ; non comparée |
| Rue Charles Butor | résidentielle | 225 | 1202_14140 | À rechercher |  |
| Rue de l'Amiral Bruix | résidentielle | 225 | 1202_14140 | À rechercher |  |
| Rue Leuillieux | résidentielle | 225 | 1204_14139 | À rechercher |  |
| Rue du Baron Bucaille | résidentielle | 224 | 1201_14142 | À rechercher |  |
| Rue Edouard Herriot | résidentielle | 222 | 1204_14142 | À rechercher |  |
| Parc des Quatre Moulins | résidentielle | 220 | 1204_14142 | À rechercher |  |
| Desserte locale provisoire | service | 219 | 1201_14140 | À rechercher |  |
| Rue de la Frégate | résidentielle | 219 | 1202_14142 | À rechercher |  |
| Allée du Wimereux | service | 215 | 1201_14143 | À rechercher |  |
| Rue de Rosny | résidentielle | 214 | 1204_14138 | À rechercher |  |
| Rue Jean Jaurès | résidentielle | 214 | 1206_14142 | Reconstituée | lot 14, SV juin 2025 (au 9) : enrobé étroit en virage, bordures jaunes non reproduites ; jeu cohérent |
| Rue des Pipots | résidentielle | 213 | 1203_14140 | À rechercher |  |
| Allée Boieldieu | service | 213 | 1203_14143 | À rechercher |  |
| Avenue de Lattre de Tassigny | secondaire | 213 | 1205_14141 | Non comparable | lot 14, SV juin 2025 (« 59 route de Saint-Omer ») : le panorama obtenu porte une autre rue ; non comparée |
| Rue de l'Ancien Rivage | résidentielle | 212 | 1203_14140 | À rechercher |  |
| Rue du Révérend Père Halluin | résidentielle | 211 | 1204_14144 | À rechercher |  |
| Rue Corneille | résidentielle | 210 | 1205_14143 | À rechercher |  |
| Allée Denis Thueux | résidentielle | 209 | 1201_14142 | À rechercher |  |
| Rue des Corsaires | résidentielle | 209 | 1202_14142 | Reconstituée | lot 17, SV juin 2025 (au 41) : enrobé en pente, marquage axial pointillé, trottoirs ; jeu cohérent |
| Allée des Peupliers | résidentielle | 209 | 1205_14140 | Documentée | le panorama tombe sur la rue de l'Hôpital : enrobé gris, ligne de rive, talus herbeux |
| Résidence Auguste Comte | résidentielle | 209 | 1205_14143 | À rechercher |  |
| Rue Roger Salengro | résidentielle | 209 | 1206_14141 | Reconstituée | lot 14, SV juin 2025 (au 18) : enrobé étroit, barrières, passage piéton ; jeu cohérent |
| Rue Alexander Fleming | résidentielle | 206 | 1202_14143 | À rechercher |  |
| Rue du Pot d'Etain | résidentielle | 205 | 1202_14140 | À rechercher |  |
| Route de Desvres | tertiaire | 204 | 1206_14141 | Vérifiée en partie | lot 14, SV juin 2025 (au 30) : trottoir rouge-brun à droite de la photo ; relevé brique 1,5 m sur le tronçon 18, visible dans l'avant/après ; autres tronçons non relevés |
| Rue de Béthune | résidentielle | 203 | 1202_14142 | À rechercher |  |
| Square Molière | résidentielle | 201 | 1202_14141 | À rechercher |  |
| Rue Blanzy Pourre | résidentielle | 199 | 1204_14139 | À rechercher |  |
| Rue Charles Dunant | résidentielle | 198 | 1201_14142 | À rechercher |  |
| Rue Henri Barbusse | résidentielle | 198 | 1202_14142 | À rechercher |  |
| Allée d'Auvergne | service | 197 | 1204_14144 | À rechercher |  |
| Allée Salvador Allende | résidentielle | 196 | 1205_14141 | À rechercher |  |
| Rue des Lutins | résidentielle | 195 | 1201_14144 | À rechercher |  |
| Rue Edmond et Jules Goncourt | résidentielle | 194 | 1204_14139 | À rechercher |  |
| Allée d'Austerlitz | résidentielle | 193 | 1202_14139 | À rechercher |  |
| Rue du Mont Joie | locale | 193 | 1207_14142 | Reconstituée | lot 7, SV juin 2025 (au 61) : enrobé, grand passage piéton, stationnement ; jeu cohérent |
| Rue de la Baraque de l'Empereur | résidentielle | 192 | 1201_14142 | À rechercher |  |
| Rue Saint-Marc | résidentielle | 192 | 1203_14140 | À rechercher |  |
| Square Hyppolite Renaut | service | 192 | 1204_14144 | À rechercher |  |
| Rue Napoléon | résidentielle | 192 | 1204_14144 | À rechercher |  |
| Allée Théodore Monod | résidentielle | 192 | 1207_14142 | À rechercher |  |
| Rue Pierre Remoleux | locale | 191 | 1199_14142 | Reconstituée | passage piéton, haies proches (lot 19) |
| Rue du Bras d'Or | résidentielle | 190 | 1202_14140 | À rechercher |  |
| Rue Jean Yvart | service | 190 | 1203_14143 | À rechercher |  |
| Résidence René Descartes | résidentielle | 187 | 1205_14143 | À rechercher |  |
| Rue Fabre d'Églantine | résidentielle | 186 | 1202_14144 | À rechercher |  |
| Rue Tour Françoise | résidentielle | 185 | 1203_14140 | À rechercher |  |
| Rue Vincente Gil Franco | service | 182 | 1203_14139 | À rechercher |  |
| Grande Rue | secondaire | 182 | 1202_14140 | Reconstituée | lot 13, SV juin 2025 (au 2) : enrobé, stationnement à droite, trottoirs ; jeu cohérent |
| Rue Denis Papin | résidentielle | 182 | 1202_14142 | À rechercher |  |
| Rue Paul Langevin | résidentielle | 180 | 1204_14143 | À rechercher |  |
| Rue du Régiment de la Chaudière | résidentielle | 179 | 1202_14143 | À rechercher |  |
| Rue du Docteur Degand | résidentielle | 177 | 1202_14142 | Reconstituée | lot 6 : trottoir d'enrobé assombri (rendu ~185/255 contre ~120 sur Street View, hd.ts) ; ce n'est pas la texture sols4 mais la matière trottoir_enrobe |
| Allée Giraud Sannier | service | 176 | 1202_14142 | À rechercher |  |
| Allée Stendhal | service | 176 | 1204_14144 | À rechercher |  |
| Impasse Bellevue | résidentielle | 176 | 1205_14141 | À rechercher |  |
| Rue Philippe Auguste Jeanron | service | 174 | 1203_14142 | À rechercher |  |
| Rue de Nemours | service | 173 | 1201_14140 | À rechercher |  |
| Rue du Parc Saint-Pierre | résidentielle | 173 | 1202_14142 | À rechercher |  |
| Rue du Maréchal Berthier | résidentielle | 173 | 1202_14143 | À rechercher |  |
| Rue du Colonel Dupuis | résidentielle | 172 | 1204_14140 | À rechercher |  |
| Rue Léon Blum | résidentielle | 172 | 1205_14142 | Reconstituée | lot 14, SV juin 2025 (au 4) : enrobé à lignes de rive, trottoirs enherbés ; jeu cohérent |
| Rue de Strasbourg | résidentielle | 171 | 1202_14142 | À rechercher |  |
| Résidence Beaurepaire | service | 171 | 1203_14143 | À rechercher |  |
| Rue Auguste Renoir | résidentielle | 171 | 1205_14141 | À rechercher |  |
| Rue du Mont Saint-Adrien | résidentielle | 170 | 1202_14141 | À rechercher |  |
| Rue du Gris Nez | résidentielle | 169 | 1202_14143 | À rechercher |  |
| Rue Évariste Galois | résidentielle | 169 | 1204_14138 | À rechercher |  |
| Rue Nicolas Thierry | résidentielle | 168 | 1203_14138 | À rechercher |  |
| Square Georges Brassens | résidentielle | 167 | 1205_14144 | À rechercher |  |
| Rue de Sangatte | résidentielle | 165 | 1202_14143 | À rechercher |  |
| Rue Monseigneur Haffreingue | résidentielle | 164 | 1203_14142 | À rechercher |  |
| Impasse Quehen | service | 164 | 1204_14138 | À rechercher |  |
| Rue Anatole France | résidentielle | 164 | 1204_14142 | Reconstituée | lot 15, SV juin 2025 (au 67) : enrobé, ligne jaune de bordure non reproduite, trottoir droit ; jeu cohérent |
| Rue Édouard Jenner | service | 163 | 1202_14142 | À rechercher |  |
| Rue Félix Adam | résidentielle | 162 | 1202_14141 | Vérifiée en partie | lot 15, SV avril 2023 (au 18) : chaussée en pavés ; relevé « paves » sur le tronçon 126, visible dans l'avant/après ; autres tronçons non relevés |
| Rue du Sautoir | résidentielle | 161 | 1203_14140 | Reconstituée | lot 15, SV juin 2025 (au 11) : enrobé étroit, trottoirs ; jeu cohérent |
| Chemin des Sources | résidentielle | 161 | 1204_14143 | À rechercher |  |
| Place Louise Michel | service | 160 | 1205_14144 | À rechercher |  |
| Rue Jacques Brocquant | résidentielle | 158 | 1202_14142 | À rechercher |  |
| Rue du Docteur Ovion | résidentielle | 157 | 1202_14142 | Reconstituée | lot 17, SV juin 2025 (au 36) : enrobé, stationnement à droite, trottoirs ; jeu cohérent |
| Rue du Maréchal Lefebvre | résidentielle | 157 | 1204_14144 | À rechercher |  |
| Square Andrée Leblond | service | 155 | 1201_14143 | À rechercher |  |
| Rue Michel Ange | résidentielle | 155 | 1205_14141 | À rechercher |  |
| Parvis Victor Planchon | piétonne | 154 | 1202_14140 | À rechercher |  |
| Allée Estienne Méhul | service | 154 | 1203_14144 | À rechercher |  |
| Allée de la Bédouâtre | résidentielle | 154 | 1207_14142 | À rechercher |  |
| Rue de Saint-Pol | résidentielle | 153 | 1202_14141 | À rechercher |  |
| Square Wicardenne | résidentielle | 153 | 1205_14142 | À rechercher |  |
| Clos des Sarcelles | résidentielle | 153 | 1206_14141 | À rechercher |  |
| Résidence Chopin | résidentielle | 152 | 1205_14139 | À rechercher |  |
| Rue de la Madeleine | service | 149 | 1203_14138 | À rechercher |  |
| Rue Louis Bègue | résidentielle | 149 | 1203_14142 | À rechercher |  |
| Allée des Saules | résidentielle | 149 | 1205_14140 | À rechercher |  |
| Rue Ernest Hamy | résidentielle | 147 | 1202_14141 | À rechercher |  |
| Rue Eugène Canu | résidentielle | 146 | 1204_14139 | À rechercher |  |
| Rue Belvalette | résidentielle | 145 | 1203_14140 | À rechercher |  |
| Rue d'Audresselles | résidentielle | 145 | 1202_14143 | À rechercher |  |
| Rue Jules Renard | résidentielle | 145 | 1204_14139 | À rechercher |  |
| Rue Auguste Chochoy | résidentielle | 145 | 1204_14143 | À rechercher |  |
| Rue Perrochel | résidentielle | 144 | 1202_14140 | À rechercher |  |
| Allée Talma | service | 144 | 1202_14143 | À rechercher |  |
| Rue Moras | service | 143 | 1200_14141 | À rechercher |  |
| Place d'Argentine | piétonne | 143 | 1202_14143 | À rechercher |  |
| Rue Pierre Bertrand | résidentielle | 143 | 1203_14142 | À rechercher |  |
| Impasse Maquetra | résidentielle | 143 | 1205_14142 | À rechercher |  |
| Rue Edmond Rostand | résidentielle | 142 | 1202_14141 | À rechercher |  |
| Rue Paul Graf | résidentielle | 141 | 1202_14143 | À rechercher |  |
| Rue Hippolyte Darré | résidentielle | 141 | 1203_14140 | À rechercher |  |
| Rue Baheux | résidentielle | 141 | 1204_14139 | À rechercher |  |
| Impasse Wallet | résidentielle | 141 | 1204_14139 | À rechercher |  |
| Allée Abbé Pierre Boidin | service | 141 | 1204_14143 | À rechercher |  |
| Sentier des Moulins | service | 141 | 1206_14143 | À rechercher |  |
| Rue Ferdinand Farjon | primaire | 140 | 1201_14140 | Reconstituée | lot 11, SV juin 2025 (au 20) : enrobé, passage piéton, trottoir droit enrobé ; jeu cohérent |
| Rue du Docteur Noël | résidentielle | 140 | 1203_14142 | À rechercher |  |
| Rue Hector Berlioz | résidentielle | 139 | 1204_14140 | À rechercher |  |
| Rue Jean Bouin | résidentielle | 138 | 1204_14140 | À rechercher |  |
| Rue Sabine Zaltin | résidentielle | 138 | 1205_14143 | À rechercher |  |
| Rue Raymond Poincaré | résidentielle | 137 | 1206_14142 | À rechercher |  |
| Allée de L'Alma | résidentielle | 135 | 1202_14140 | À rechercher |  |
| Place Vignon | service | 135 | 1203_14143 | À rechercher |  |
| Allée Houdon | résidentielle | 135 | 1203_14144 | À rechercher |  |
| Rue Wallet | résidentielle | 134 | 1204_14139 | À rechercher |  |
| Rue Jean Jarrett | résidentielle | 133 | 1202_14142 | À rechercher |  |
| Rue du Calvaire | résidentielle | 133 | 1202_14141 | À rechercher |  |
| Rue du Maréchal Lannes | résidentielle | 133 | 1202_14143 | À rechercher |  |
| Place de France | service | 132 | 1202_14140 | À rechercher |  |
| Rue du Jeu de Paume | résidentielle | 132 | 1203_14142 | À rechercher |  |
| Rue Ambroise Paré | résidentielle | 131 | 1202_14143 | À rechercher |  |
| Rue du Pont de Service | résidentielle | 129 | 1202_14140 | À rechercher |  |
| Rue d'Inkermann | résidentielle | 129 | 1202_14141 | À rechercher |  |
| Vallon Notre-Dame | résidentielle | 129 | 1204_14142 | À rechercher |  |
| Parking Boulogne Maina - Plaisance | service | 128 | 1201_14141 | À rechercher |  |
| Rue Charles Giraud | résidentielle | 128 | 1202_14142 | À rechercher |  |
| Rue du Mont de Terre | résidentielle | 127 | 1203_14140 | À rechercher |  |
| Rue Charles Gide | résidentielle | 127 | 1205_14140 | À rechercher |  |
| Rue du Fort Rouge | résidentielle | 126 | 1202_14141 | Reconstituée | lot 17, SV juin 2025 (au 23) : enrobé étroit, stationnement, trottoir droit ; jeu cohérent |
| Square Claude Debussy | service | 126 | 1202_14141 | À rechercher |  |
| Rue Jean Zay | résidentielle | 125 | 1205_14142 | À rechercher |  |
| Allée Louis Labarre | résidentielle | 124 | 1202_14141 | À rechercher |  |
| Allée d'Acadie | service | 124 | 1202_14143 | À rechercher |  |
| Allée Philippe Pinel | service | 124 | 1206_14140 | À rechercher |  |
| Rue Maréchal Soult | résidentielle | 123 | 1204_14144 | À rechercher |  |
| Rue Jean Molinet | résidentielle | 122 | 1202_14144 | À rechercher |  |
| Enclos Valentin Hauy | service | 122 | 1204_14143 | À rechercher |  |
| Route du Chemin Vert | locale | 122 | 1204_14144 | À rechercher |  |
| Allée Louise Michel | résidentielle | 121 | 1203_14138 | À rechercher |  |
| Square Cherubini | service | 121 | 1203_14143 | À rechercher |  |
| Rue Pierre Bourdan | résidentielle | 121 | 1205_14140 | À rechercher |  |
| Allée Gustave Flaubert | résidentielle | 120 | 1202_14139 | À rechercher |  |
| Rue de l'Aiglon | secondaire | 120 | 1205_14144 | Reconstituée | lot 14, SV juin 2025 (au 2) : enrobé à lignes de rive, stationnement ; jeu cohérent |
| Rue du Stade | résidentielle | 120 | 1207_14141 | À rechercher |  |
| Sentier du Vieil Atre | piétonne | 118 | 1204_14140 | À rechercher |  |
| Square Anita Conti | service | 116 | 1201_14143 | À rechercher |  |
| Place de Savoie | service | 116 | 1204_14144 | À rechercher |  |
| Rue Traversière | résidentielle | 116 | 1205_14142 | À rechercher |  |
| Rue d'Utsire | résidentielle | 114 | 1202_14143 | À rechercher |  |
| Allée Beauséjour | service | 113 | 1203_14143 | À rechercher |  |
| Résidence Ernest Renan | résidentielle | 113 | 1205_14143 | À rechercher |  |
| Rue Anglaise | résidentielle | 112 | 1202_14141 | À rechercher |  |
| Rue du Maréchal Davout | résidentielle | 112 | 1202_14143 | À rechercher |  |
| Rue Farinette | résidentielle | 112 | 1203_14140 | À rechercher |  |
| Résidence la Closeraie | résidentielle | 112 | 1206_14141 | À rechercher |  |
| Rue du Vice-Amiral Latouche | résidentielle | 111 | 1202_14143 | À rechercher |  |
| Place Louis Lumière | service | 111 | 1203_14140 | À rechercher |  |
| Allée Jean-Pierre Vasseur | résidentielle | 109 | 1202_14142 | À rechercher |  |
| Allée Thomas Nowell | service | 106 | 1205_14140 | À rechercher |  |
| Rue de la Marine | résidentielle | 105 | 1202_14142 | À rechercher |  |
| Rue Flour | résidentielle | 105 | 1203_14142 | À rechercher |  |
| Rue Basse des Tintelleries | résidentielle | 105 | 1203_14142 | À rechercher |  |
| Rue Alphonse Karr | résidentielle | 105 | 1204_14139 | À rechercher |  |
| Place Frédéric Sauvage | service | 104 | 1202_14140 | À rechercher |  |
| Rue du Maréchal Suchet | résidentielle | 104 | 1202_14143 | À rechercher |  |
| Allée du Roussillon | service | 103 | 1204_14144 | À rechercher |  |
| Allée Alphonse Daudet | résidentielle | 102 | 1202_14140 | À rechercher |  |
| Parking A. Herry | service | 101 | 1202_14141 | À rechercher |  |
| Rue du Maréchal Soult | résidentielle | 101 | 1202_14143 | À rechercher |  |
| Allée Ingres | service | 101 | 1203_14144 | À rechercher |  |
| Résidence Pierre de Ronsard | résidentielle | 101 | 1205_14139 | À rechercher |  |
| Rue Louis Le Nain | résidentielle | 101 | 1205_14141 | À rechercher |  |
| Rue Charles Tellier | service | 100 | 1200_14141 | À rechercher |  |
| Rue des Prêtres | résidentielle | 100 | 1203_14140 | À rechercher |  |
| Rue de la Porte Royale | résidentielle | 99 | 1203_14140 | À rechercher |  |
| Rue Coquelin | résidentielle | 98 | 1202_14141 | À rechercher |  |
| Place Saint-Pierre | service | 98 | 1202_14142 | À rechercher |  |
| Clos des Marronniers | résidentielle | 97 | 1206_14142 | À rechercher |  |
| Rue Jacques Dumont | résidentielle | 96 | 1202_14141 | À rechercher |  |
| Passage Hippolyte Adam | service | 95 | 1203_14143 | À rechercher |  |
| Rue Jehan Rictus | résidentielle | 95 | 1204_14142 | À rechercher |  |
| Rue Auguste Rodin | résidentielle | 95 | 1205_14143 | À rechercher |  |
| Impasse Lorel | résidentielle | 94 | 1206_14142 | À rechercher |  |
| Rue Leuliette | résidentielle | 93 | 1202_14141 | À rechercher |  |
| Rue de Wimille | résidentielle | 93 | 1203_14142 | À rechercher |  |
| Impasse Defachel | résidentielle | 93 | 1207_14141 | Reconstituée | lot 17, SV juin 2025 (au 42) : voie courte en enrobé, garage à droite ; trottoir du jeu plus texturé, jeu cohérent |
| Allée Damrémont | résidentielle | 92 | 1202_14139 | À rechercher |  |
| Allée Lesueur | service | 92 | 1203_14143 | À rechercher |  |
| Rue du Détroit | résidentielle | 91 | 1201_14143 | À rechercher |  |
| Rue des Religieuses Anglaises | résidentielle | 91 | 1202_14141 | À rechercher |  |
| Rue Georges Méliès | service | 91 | 1203_14140 | À rechercher |  |
| Square Michelet | service | 89 | 1202_14140 | À rechercher |  |
| Rue du Havre | résidentielle | 88 | 1202_14141 | À rechercher |  |
| Allée Kodiak | service | 87 | 1202_14143 | À rechercher |  |
| Rue Émile Zola | résidentielle | 86 | 1204_14139 | À rechercher |  |
| Rue des Courtilles | résidentielle | 86 | 1205_14143 | À rechercher |  |
| Rue Eugène Livois | résidentielle | 85 | 1203_14142 | À rechercher |  |
| Pont Marguet | primaire | 84 | 1202_14140 | À rechercher |  |
| Rue Surcouf | résidentielle | 84 | 1202_14142 | À rechercher |  |
| Allée Marcel Legrand | service | 84 | 1203_14139 | À rechercher |  |
| Place de la République | service | 83 | 1201_14140 | À rechercher |  |
| Place Auguste Blanqui | résidentielle | 83 | 1205_14144 | À rechercher |  |
| Passage de Strasbourg | résidentielle | 82 | 1201_14142 | À rechercher |  |
| Rue de l'Ancienne Comédie | résidentielle | 82 | 1202_14140 | À rechercher |  |
| Allée des Quatre Moulins | résidentielle | 82 | 1204_14142 | À rechercher |  |
| Clos des Cerisiers | résidentielle | 82 | 1206_14142 | À rechercher |  |
| Square Blanche Paugan | service | 81 | 1201_14143 | À rechercher |  |
| Allée du Périgord | résidentielle | 81 | 1204_14144 | À rechercher |  |
| Allée de Touraine | résidentielle | 81 | 1204_14144 | À rechercher |  |
| Allée du Poitou | résidentielle | 81 | 1204_14144 | À rechercher |  |
| Allée des Lucioles | service | 78 | 1201_14144 | À rechercher |  |
| Rue des Victoires | résidentielle | 78 | 1202_14141 | À rechercher |  |
| Résidence Ferdinand Sarraz Bournet | service | 78 | 1203_14138 | À rechercher |  |
| Allée Edouard Manet | service | 77 | 1202_14143 | À rechercher |  |
| Rue Léon Théry | résidentielle | 75 | 1206_14141 | À rechercher |  |
| Place Damrémont | service | 74 | 1202_14139 | À rechercher |  |
| Impasse Bonvoisin | service | 74 | 1202_14142 | À rechercher |  |
| Place Jean-Baptiste Clément | résidentielle | 74 | 1205_14143 | À rechercher |  |
| Allée Prud'Hon | service | 73 | 1203_14144 | À rechercher |  |
| Allée Pablo Neruda | résidentielle | 73 | 1205_14141 | À rechercher |  |
| Passage du Camp de Droite | résidentielle | 72 | 1202_14142 | À rechercher |  |
| Rue François Soulès | résidentielle | 72 | 1203_14140 | À rechercher |  |
| Accès Parking Centre Liane | service | 71 | 1202_14140 | À rechercher |  |
| Place d'Anjou | service | 71 | 1204_14143 | À rechercher |  |
| Rue René Cassin | résidentielle | 71 | 1205_14143 | À rechercher |  |
| Rue Duhautoy | résidentielle | 71 | 1206_14141 | À rechercher |  |
| Cour Baret | service | 68 | 1203_14140 | À rechercher |  |
| Allée Chalgrin | service | 68 | 1203_14144 | À rechercher |  |
| Impasse Volant | résidentielle | 68 | 1205_14142 | À rechercher |  |
| Impasse Racine | résidentielle | 67 | 1205_14142 | À rechercher |  |
| Impasse Daunou | service | 66 | 1202_14140 | À rechercher |  |
| Rue du Moulin à Vapeur | service | 65 | 1201_14140 | À rechercher |  |
| Rue de Saint-Nicolas | résidentielle | 65 | 1203_14140 | À rechercher |  |
| Rue du Doyen | piétonne | 65 | 1202_14140 | À rechercher |  |
| Place d'Angleterre | service | 65 | 1202_14140 | À rechercher |  |
| Rue Mutinot | résidentielle | 65 | 1203_14142 | À rechercher |  |
| Rue Alain Lesage | résidentielle | 64 | 1204_14138 | À rechercher |  |
| Allée des Naïades | résidentielle | 63 | 1201_14144 | À rechercher |  |
| Rue Damboise | résidentielle | 63 | 1202_14140 | À rechercher |  |
| Rue Buffon | résidentielle | 63 | 1206_14142 | À rechercher |  |
| Rue de la Pompe | résidentielle | 62 | 1202_14141 | À rechercher |  |
| Rue Douglas Aigre | résidentielle | 61 | 1202_14140 | À rechercher |  |
| Allée Victor Jara | résidentielle | 61 | 1205_14141 | Documentée | lot 17, SV juin 2025 (sans numéro) : aire de stationnement pavée ; le jeu y montre un espace ouvert, écart non tranché |
| Impasse Porte Royale | résidentielle | 59 | 1203_14140 | À rechercher |  |
| Rue de la Pérouse | résidentielle | 58 | 1202_14142 | À rechercher |  |
| Allée Isabey | service | 58 | 1203_14144 | À rechercher |  |
| Allée Monge | service | 56 | 1203_14144 | À rechercher |  |
| Impasse de Strasbourg | service | 55 | 1202_14142 | À rechercher |  |
| Place Aristide Briand | résidentielle | 55 | 1206_14141 | À rechercher |  |
| Allée de la Slack | service | 53 | 1201_14143 | À rechercher |  |
| Impasse Brimeux | service | 53 | 1202_14142 | À rechercher |  |
| Rue Pierre Battut | résidentielle | 53 | 1205_14141 | À rechercher |  |
| Place Saint-Michel | résidentielle | 52 | 1203_14142 | À rechercher |  |
| Rue d'Aumont | résidentielle | 51 | 1204_14140 | À rechercher |  |
| Impasse Boucher de Perthes | service | 50 | 1204_14140 | À rechercher |  |
| Rue Nicolay | résidentielle | 48 | 1202_14142 | À rechercher |  |
| Passage Alexandre Dumas | résidentielle | 48 | 1203_14139 | À rechercher |  |
| Place Honoré de Balzac | résidentielle | 48 | 1205_14143 | À rechercher |  |
| Allée des Ondines | résidentielle | 47 | 1201_14144 | À rechercher |  |
| Square Jules et André Leleu | service | 47 | 1202_14143 | À rechercher |  |
| Cour de la Mutualité | service | 46 | 1202_14141 | À rechercher |  |
| Rond-Point Albert 1er | résidentielle | 46 | 1203_14142 | À rechercher |  |
| Cour Adamy | service | 45 | 1202_14141 | À rechercher |  |
| Allée Mme de Stael | service | 45 | 1203_14144 | À rechercher |  |
| Rue Émile Sénéchal | service | 43 | 1201_14140 | À rechercher |  |
| Rue de L'Enseignement Mutuel | résidentielle | 43 | 1202_14141 | À rechercher |  |
| Impasse du Tir à l'Arc | service | 43 | 1204_14138 | À rechercher |  |
| Sentier de la Waroquerie | résidentielle | 43 | 1204_14139 | À rechercher |  |
| Allée de Provence | service | 43 | 1204_14143 | À rechercher |  |
| Impasse Broutin | résidentielle | 41 | 1202_14141 | À rechercher |  |
| Square Claude Campagne | service | 40 | 1202_14143 | À rechercher |  |
| Place de Lorraine | service | 39 | 1202_14141 | À rechercher |  |
| Place Emile-Sénéchal | service | 38 | 1201_14140 | À rechercher |  |
| Square Monsigny | service | 38 | 1202_14141 | À rechercher |  |
| Impasse Constant | résidentielle | 38 | 1203_14138 | À rechercher |  |
| Place Gustave Charpentier | service | 37 | 1202_14141 | À rechercher |  |
| Allée Rosa Bonheur | résidentielle | 37 | 1204_14138 | À rechercher |  |
| Rue du Chanoine Guillemin | résidentielle | 36 | 1202_14142 | À rechercher |  |
| Rue Duguay Trouin | résidentielle | 36 | 1202_14142 | À rechercher |  |
| Cour du Centre | service | 34 | 1202_14140 | À rechercher |  |
| Bosquet des Botanistes | résidentielle | 34 | 1207_14142 | À rechercher |  |
| Cour du Pot d'Étain | service | 33 | 1202_14141 | À rechercher |  |
| Place des Victoires | résidentielle | 32 | 1202_14141 | À rechercher |  |
| Rue du Renard | résidentielle | 31 | 1202_14141 | À rechercher |  |
| Cour des Potiers | service | 31 | 1202_14141 | À rechercher |  |
| Impasse de la Redoute | service | 30 | 1202_14142 | À rechercher |  |
| Boulevard Eurvin | secondaire | 30 | 1204_14140 | Reconstituée | lot 14, SV juin 2025 (au 115) : rond-point à anneau en pavés rose et trottoir de pavés rose non reproduits ; chaussée cohérente |
| Place Jean Febvay | piétonne | 29 | 1202_14140 | À rechercher |  |
| Rue du Mont Jean Bart | résidentielle | 29 | 1202_14141 | À rechercher |  |
| Cour Vion | service | 29 | 1203_14140 | À rechercher |  |
| Impasse Segard | service | 29 | 1205_14141 | À rechercher |  |
| Impasse de l'Ancien Rivage | service | 28 | 1203_14140 | À rechercher |  |
| Rue des Canadiens | résidentielle | 28 | 1204_14138 | À rechercher |  |
| Place Victor Hugo | résidentielle | 25 | 1205_14144 | À rechercher |  |
| Cour de Guise | service | 23 | 1202_14140 | À rechercher |  |
| Place des Capucins | service | 23 | 1202_14140 | À rechercher |  |
| Rue du Machicoulis | service | 20 | 1201_14142 | À rechercher |  |
| Place Alphonse Lamartine | résidentielle | 20 | 1205_14144 | À rechercher |  |
| Entrée A. Herry | service | 16 | 1202_14141 | À rechercher |  |
| Sortie A. Herry | service | 15 | 1202_14141 | À rechercher |  |
| Place Alexandre Colladant | service | 15 | 1202_14142 | À rechercher |  |
| Rue de Belterre | résidentielle | 8 | 1202_14141 | À rechercher |  |
| Rue de la Tour Françoise | service | 8 | 1203_14140 | À rechercher |  |
| Rue Louis Fontaine | service | 7 | 1201_14140 | À rechercher |  |

## Wimille : 77 rues nommées, 39 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| L'Européenne | autoroute | 5309 | 1206_14148 | À rechercher |  |
| Route de Rupembert | tertiaire | 3701 | 1208_14146 | Reconstituée | lot 6 : ligne de rive blanche ajoutée (SV juin 2025, côté droit vu, côté gauche ESTIMÉ) |
| Route de la Poterie | locale | 2842 | 1205_14147 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 0 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : mission 25, SV juin 2025 : route étroite (~3 m) entre haies ; jeu plus large ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue Léon Sergent | résidentielle | 2371 | 1206_14148 | À corriger | mission 25, SV juin 2025 : route de ~3,5 m, accotement enherbé ; jeu plus large ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Route de Souverain Moulin | tertiaire | 2111 | 1208_14149 | Reconstituée | mission 25, SV juin 2025 (D233) : enrobé, talus herbeux ; jeu cohérent pour la matière |
| Chemin de Cuverville | locale | 1690 | 1211_14146 | Vérifiée en partie | mission 34 : SV mai 2023 : chemin d'environ 3 m en revêtement clair ; cause trouvée : le chemin sortait en aplat bleu-noir car le détail de son secteur ne se construisait pas (route débordant sur le secteur voisin) ; correctif dans main.ts + chaussée « gravier » (relevé tronçon 2) ; avant/après pl-m48.jpg ; un seul point vu |
| Route d'Auvringhen | résidentielle | 1581 | 1205_14149 | Non comparable | chemin encaissé sous feuillage, masqué dans le jeu |
| Chemin de Grisendal | tertiaire | 1429 | 1210_14148 | À corriger | lot 11 puis mission 28, SV juin 2025 (au 1) : chemin de 3 m ; surélévation de la chaussée essayée sans changement visible (relevé retiré) ; l'écart vient de la grande étendue de sol gris autour, non corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue de l'Aiglon | secondaire | 1301 | 1204_14144 | Reconstituée | SV juin 2025 (au 106) : enrobé gris, trottoir étroit, murets ; jeu cohérent |
| Rue du Bon Secours | résidentielle | 1277 | 1205_14145 | Vérifiée en partie | lot 10 puis mission 26, SV juin 2025 (au 64) : voie d'environ 3,2 m ; relevé « chaussee » 3,2 m sur le tronçon 34 (4 m physiques), rétrécissement visible (4 % de pixels) ; bande plantée centrale non représentée ; autres tronçons non relevés |
| Chemin d'Honvault | tertiaire | 1217 | 1203_14146 | Vérifiée en partie | lot 11, SV juin 2021 (au 10) : enrobé d'environ 3 m entre champ et haie ; relevé « chaussee » 3 m sur le tronçon 5 (4 m physiques), rétrécissement visible dans l'avant/après ; autres tronçons non relevés |
| Route de la Vallée | tertiaire | 1158 | 1208_14145 | Reconstituée | enrobé gris rapiécé, tirets centraux, accotement herbeux |
| Route d'Olincthun au Pire Aller | locale | 1142 | 1210_14146 | Reconstituée | lot 12, SV juin 2025 (au 5, Olincthun) : chemin de 3 m en enrobé clair ; jeu de largeur comparable |
| Boulevard Sainte-Beuve | primaire | 1133 | 1201_14145 | Documentée | SV juin 2025 (D940, au 536) : deux voies, hachures rouge-brun du séparateur, ligne de rive, haie et piste à droite ; jeu : grand enrobé sans hachures |
| Chemin des Fonds d'Olincthun | locale | 898 | 1209_14147 | Reconstituée | lot 12, SV juin 2025 (au 3 chemin des Fonds d'Olincthun) : chemin de 3 m ; jeu cohérent |
| Route d'Olincthun | tertiaire | 893 | 1209_14146 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 1 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : lot 12, SV juin 2025 (au 3 route d'Olincthun) : chemin de 3 m avec bord de terre ; le tronçon fait déjà 3 m, écart venant du sol large, non corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Route du Chemin Vert | locale | 800 | 1204_14145 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 0 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : lot 12, SV juin 2025 : route d'environ 3,3 m ; le jeu trace deux bandes sur une chaussée plus large ; relevé de 3,3 m essayé sans changement visible, retiré ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Route de Grisendal | tertiaire | 785 | 1210_14149 | Documentée | lot 16, SV juin 2025 (au 185, Manninghen) : route étroite entre haies ; le jeu y montre un carrefour avec passage piéton, point non confirmé |
| Chemin de l'Espagnerie | locale | 774 | 1206_14145 | Reconstituée | lot 16, SV juin 2025 : chemin d'enrobé de 3 m entre haie et champ ; essai de largeur 3 m sans changement visible, relevé non posé |
| Sentier du Denacre | service | 649 | 1207_14145 | À rechercher |  |
| Route du Petit Rupembert | résidentielle | 606 | 1209_14145 | Documentée | lot 16, SV juin 2025 (au 3) : route étroite le long d'un mur de pierre ; trottoir pavé du jeu non confirmé, essai de largeur sans changement visible |
| Rue Victor Clément | résidentielle | 538 | 1206_14148 | Reconstituée | enrobé gris, caniveau, trottoir enrobé à gauche, champ à droite |
| Chemin de Terlincthun | locale | 532 | 1204_14146 | Reconstituée | lot 16, SV juin 2025 (au 1) : chemin d'enrobé étroit entre haies ; essai de largeur 3 m sans changement visible, relevé non posé |
| Chemin de Biauville | service | 526 | 1206_14146 | À rechercher |  |
| Route de Calais | tertiaire | 506 | 1207_14150 | Vérifiée en partie | mission 37, SV juin 2025 (D233E3, cap 37°) : tas de gravillons gris d'environ 3 m (largeur estimée) le long du bord droit ; nouvelle option bord « gravillon » (un côté, largeur, portée) posée sur le tronçon 7 seulement (côté gauche car sens inverse de la vue) ; visible à l'écran près du point vu ; la suite vers le nord-est (tronçon 29) n'a pas pu être contrôlée (caméra hors de la route dans le jeu) : NON relevée ; photo : tas temporaire possible (travaux) |
| Rue du Lieutenant Dely | tertiaire | 496 | 1207_14150 | Reconstituée | lot 10, SV juin 2025 (D233 à l'entrée de Wimille) : enrobé gris, accotement herbeux ; jeu cohérent |
| Rue des Carrières | locale | 479 | 1206_14149 | Non comparable | sous feuillage, masqué dans le jeu |
| Rue Jean-François Pilâtre de Rozier | résidentielle | 431 | 1205_14149 | Vérifiée en partie | lot 10, SV mai 2023 (au 5) : trottoir de gauche en pavés autobloquants gris foncé, ~2,8 m estimés ; relevé posé sur les tronçons 62 et 13 (côté gauche de la vue), changement visible à gauche dans la capture avant/après ; trottoir droit non visible, inchangé ; autres tronçons NON relevés ; pavés rendus avec « pave_gres » (approchant) |
| Rue du Général de Gaulle | tertiaire | 396 | 1206_14149 | Reconstituée | lot 13, SV juin 2025 (au 39) : enrobé, trottoir droit en briques, pavés à gauche non reproduits ; chaussée cohérente |
| Avenue Victor Hugo | résidentielle | 376 | 1205_14145 | Reconstituée | lot 13, SV juin 2025 (avenue Victor Hugo) : enrobé, passage piéton, trottoir droit ; jeu cohérent |
| Rue de Ledinghen | tertiaire | 372 | 1206_14150 | Vérifiée visuellement | devant l'église : chaussée enrobé, trottoir en pavés de grès, passage piéton (relevé ajouté, côté estimé) |
| Parc Bon Secours | résidentielle | 370 | 1205_14145 | À rechercher |  |
| Ferme du Héré | service | 347 | 1212_14148 | Documentée | lot 17, SV juil. 2013 (« Pittefaux ») : chemin de gravier clair ; rattachement à la commune à confirmer, panorama ancien |
| Impasse du Petit Rupembert | résidentielle | 340 | 1209_14144 | À rechercher |  |
| Voie de Cuverville | résidentielle | 334 | 1210_14145 | À rechercher |  |
| Rue Henri Lassemblée | résidentielle | 279 | 1206_14148 | À rechercher |  |
| Rue du Denacre | locale | 275 | 1207_14144 | Vérifiée en partie | herbe de bord posée sur le tronçon 6 (avant/après lot 18) |
| Ferme du Lucquet | locale | 274 | 1211_14148 | Non comparable | pas de Street View à cet endroit (lot 19) |
| Cité des Cheminots | résidentielle | 265 | 1203_14149 | Non comparable | panorama sur un talus, vue du jeu sous les arbres |
| Rue du Transvaal | résidentielle | 260 | 1204_14149 | Reconstituée | lot 16, SV mai 2023 (au 20) : chemin étroit sous talus, haies ; jeu cohérent |
| Hameau de Terlincthum | primaire | 254 | 1202_14146 | À rechercher |  |
| Rue Pierre-Ange Romain | résidentielle | 254 | 1205_14149 | Reconstituée | lot 16, SV mai 2023 (au 26) : enrobé, stationnement à droite ; jeu cohérent |
| Rue de Lozembrune | tertiaire | 234 | 1206_14150 | Reconstituée | D238 : enrobé gris, tirets centraux, accotements herbeux |
| Rue François d'Arlandes | résidentielle | 213 | 1205_14149 | À rechercher |  |
| Rue Georges Clemenceau | résidentielle | 194 | 1203_14149 | À rechercher |  |
| Rue du Presbytère | résidentielle | 165 | 1206_14150 | À rechercher |  |
| Rond-Point du Fort de la Crèche | primaire | 154 | 1201_14146 | À rechercher |  |
| Rue Napoléon 1er | résidentielle | 140 | 1202_14146 | À rechercher |  |
| Rue Charles de Calonne | résidentielle | 139 | 1205_14149 | Reconstituée | lot 17, SV juil. 2013 (au 14) : enrobé, bordure et trottoir de brique à droite non reproduits ; chaussée cohérente |
| Place Montaigne | résidentielle | 107 | 1205_14145 | À rechercher |  |
| Rue de Schmallenberg | résidentielle | 98 | 1202_14149 | À rechercher |  |
| Allée Claude Monet | service | 93 | 1205_14150 | À rechercher |  |
| Rue Jean-Pierre Blanchard | résidentielle | 90 | 1205_14149 | À rechercher |  |
| Rue Jean-Baptiste de Rosny | résidentielle | 88 | 1205_14149 | À rechercher |  |
| Rue du Camping | résidentielle | 81 | 1203_14149 | À rechercher |  |
| Rue des Frères Montgolfier | résidentielle | 76 | 1205_14149 | À rechercher |  |
| Avenue Percier et Fontaine | résidentielle | 72 | 1204_14144 | Reconstituée | lot 16, SV juin 2025 (au 201) : enrobé large avec berme herbeuse ; jeu cohérent |
| Rue Jean-Baptiste Réveillon | résidentielle | 72 | 1205_14149 | Reconstituée | lot 16, SV juin 2019 (au 3) : enrobé, trottoir pavé gauche, pavés non reproduits ; chaussée cohérente |
| Résidence des Fonds d'Olincthun | locale | 66 | 1209_14148 | À rechercher |  |
| Allée des Anciens Combattants | résidentielle | 63 | 1206_14149 | À rechercher |  |
| Place Molière | résidentielle | 54 | 1205_14145 | À rechercher |  |
| Rue Maisonfort | résidentielle | 51 | 1205_14149 | À rechercher |  |
| Square Marie Josèphe de Lattaignant de Ledinghen | locale | 48 | 1206_14149 | Non comparable | lot 17, SV juin 2025 (« 6 D237 ») : le panorama obtenu porte une autre route |
| Impasse des Bergeronnettes | résidentielle | 45 | 1204_14149 | À rechercher |  |
| Place La Bruyère | résidentielle | 45 | 1205_14145 | À rechercher |  |
| Place Musset | résidentielle | 41 | 1205_14145 | À rechercher |  |
| Place Montesquieu | résidentielle | 41 | 1205_14145 | À rechercher |  |
| Allée des Cornouillers | résidentielle | 39 | 1204_14149 | À rechercher |  |
| Place Boileau | résidentielle | 39 | 1205_14145 | À rechercher |  |
| Place Corneille | résidentielle | 39 | 1205_14145 | À rechercher |  |
| Place Chateaubriand | résidentielle | 38 | 1205_14145 | À rechercher |  |
| Allée des Salamandres | résidentielle | 37 | 1204_14149 | À rechercher |  |
| Allée Auguste Renoir | service | 27 | 1205_14150 | À rechercher |  |
| Rue Paul Cézanne | résidentielle | 23 | 1205_14149 | À rechercher |  |
| Voie Communale de Grisendhal à Olincthun | tertiaire | 20 | 1210_14149 | À rechercher |  |
| Place Lamartine | résidentielle | 16 | 1205_14145 | À rechercher |  |
| Rue Raoul Lebeurre | tertiaire | 12 | 1206_14150 | À rechercher |  |

## Wimereux : 207 rues nommées, 58 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| L'Européenne | autoroute | 7087 | 1209_14152 | À rechercher |  |
| Route de Pissevert | tertiaire | 2827 | 1209_14157 | Vérifiée en partie | mission 25 puis 26, SV mai 2025 : chemin d'environ 3 m ; relevé « chaussee » 3 m sur le tronçon 3 (4 m physiques), rétrécissement visible (5 % de pixels), autres tronçons non relevés ; revêtement clair non reproduit |
| Route de la Slack | tertiaire | 2735 | 1206_14157 | Reconstituée | mission 25, SV mai 2025 : enrobé gris, glissière et clôture verte, accotement ; jeu cohérent |
| Route de la Menandelle | locale | 2231 | 1208_14152 | Non comparable | chemin étroit sous couvert, vue du jeu sous un tronc |
| Avenue François Mitterrand | primaire | 1687 | 1203_14153 | Reconstituée | mission 25, SV juin 2025 (au 99) : enrobé, ligne de rive, talus herbeux et mur à gauche ; jeu cohérent |
| Route de la Trésorerie | secondaire | 1485 | 1207_14151 | Reconstituée | mission 25, SV mai 2023 (au 12 rue de la Trésorerie) : enrobé sombre, ligne de rive, talus boisé ; jeu cohérent |
| Route Aubengue | résidentielle | 1382 | 1205_14153 | Reconstituée | lot 12, SV juillet 2013 (au 1, ancienne image) : enrobé d'environ 4 m entre haies ; jeu cohérent |
| Chemin des Oies | résidentielle | 1376 | 1205_14155 | Vérifiée en partie | lot 12, SV mai 2023 (au 30) : chemin de terre et gravier d'environ 3 m ; relevé terre battue 3 m sur le tronçon 1, visible dans l'avant/après ; autres tronçons non relevés |
| Rue Carnot | primaire | 1374 | 1203_14150 | Documentée | SV juillet 2008 (ancien) : passage piéton, ligne jaune de bordure, trottoirs ; jeu : passage et potelets présents, ligne jaune non rendue (date trop ancienne pour la tracer) |
| Rue Nationale | tertiaire | 1365 | 1210_14153 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 3 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : lot 10, SV juin 2025 (au 32, Wacquinghen) : route rurale d'environ 5 m, accotement herbeux, pas de trottoir ; le jeu rend une surface large et claire ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue d'Houlouve | résidentielle | 1284 | 1204_14151 | Vérifiée en partie | lot 10 puis mission 26, SV juin 2025 (au 90) : route d'environ 3 m ; relevé « chaussee » 3 m sur le tronçon 4 (4 m physiques), rétrécissement visible (4 % de pixels), autres tronçons non relevés |
| Rue Raoul Lebeurre | résidentielle | 1167 | 1205_14150 | Reconstituée | lot 10, SV mai 2023 (au 11 D233) : enrobé, passage piéton de 7 bandes (le jeu n'en montre pas à ce point), trottoir gauche gravier, haie à droite ; jeu cohérent pour la chaussée |
| Rue René Cassin | tertiaire | 1112 | 1204_14152 | Reconstituée | lot 10, SV mai 2023 (au 56) : enrobé, stationnement à droite, trottoir gauche étroit ; jeu cohérent |
| Chemin des Garennes | résidentielle | 1100 | 1206_14155 | Reconstituée | lot 12, SV mai 2025 : chemin d'environ 3 m en enrobé entre champs ; jeu cohérent |
| Rue André Messager | résidentielle | 943 | 1205_14154 | Reconstituée | lot 10, SV juin 2019 (au 46) : enrobé, caniveau, trottoir gauche enrobé, stationnement à gauche ; jeu cohérent |
| Rue du Cimetière | tertiaire | 910 | 1206_14151 | Reconstituée | lot 12, SV octobre 2024 (au 1 D237) : enrobé, virage ; jeu cohérent |
| Rue du Bon Air | secondaire | 841 | 1204_14153 | Vérifiée en partie | lot 11 puis mission 28, SV juin 2025 (D242) : enrobé d'environ 6,5 m ; relevé « chaussee » 6,5 m + surélévation 3 cm sur le tronçon 37 : chaussée désormais lisible au-dessus du sol clair, visible dans l'avant/après ; autres tronçons non relevés |
| Rue Gutenberg | service | 809 | 1208_14152 | À rechercher |  |
| Lotissement les Dunes du Golf | zone de rencontre | 803 | 1203_14154 | À rechercher |  |
| Rue de la Gare | résidentielle | 785 | 1211_14154 | Reconstituée | lot 12, SV mai 2025 (au 7, Wacquinghen) : enrobé étroit entre maisons ; jeu cohérent |
| Rue Georges Guynemer | résidentielle | 777 | 1203_14153 | Reconstituée | enrobé gris, trottoir enrobé étroit, mur béton |
| Rue des Garennes | secondaire | 776 | 1205_14152 | Reconstituée | lot 11, SV mai 2023 (au 2, D249) : enrobé à lignes de rive, marquage rouge et blanc en bordure non reproduit ; jeu cohérent pour la chaussée |
| Avenue du Maréchal Foch | zone de rencontre | 753 | 1203_14150 | Reconstituée | SV mai 2023 : stationnement en épi marqué à droite ; jeu : tirets au centre, épis non rendus |
| Rue du Baston | résidentielle | 740 | 1204_14153 | Reconstituée | lot 16, SV juin 2019 (au 47) : lignes jaunes de bordure et hachures non reproduites ; chaussée cohérente |
| Route de Calais | tertiaire | 720 | 1208_14151 | Non comparable | lot 16, SV juin 2025 (« D233E3 ») : le panorama obtenu porte une autre route |
| Chemin du Marais de Slack | service | 688 | 1209_14158 | À rechercher |  |
| Avenue Léo Lagrange | résidentielle | 670 | 1204_14153 | Documentée | lot 16, SV mai 2023 (« rue Léo Lagrange ») : le jeu montre une chaussée plus large qu'au point de la photo ; écart non tranché |
| Rue Jean Mermoz | résidentielle | 646 | 1204_14154 | Reconstituée | lot 16, SV mai 2023 (au 26) : enrobé étroit, muret de pierre à gauche ; jeu cohérent |
| Rue Louis Blériot | résidentielle | 617 | 1206_14150 | Reconstituée | mur de briques, trottoir proches (lot 19) |
| Rue Maryse Bastié | résidentielle | 616 | 1204_14153 | Reconstituée | lot 17, SV mai 2023 (au 24) : enrobé usé, trottoir pavé à droite ; jeu cohérent |
| Rue Napoléon | primaire | 605 | 1203_14150 | Reconstituée | lot 11, SV août 2016 (D233E1) : enrobé, trottoirs enrobé, passage piéton ; jeu cohérent |
| Rue Jean Moulin | tertiaire | 558 | 1204_14152 | Reconstituée | trottoir et clôtures proches de la photo, herbe à droite en trop (lot 18) |
| Rue Jean Marie Bourguignon | résidentielle | 511 | 1204_14153 | À rechercher |  |
| Rue de Connincthun | tertiaire | 510 | 1211_14156 | Reconstituée | route claire, accotement gravillonné, rendu proche (lot 18) |
| Rue Hector Berlioz | résidentielle | 470 | 1205_14153 | À rechercher |  |
| Rue du Viaduc | résidentielle | 450 | 1204_14150 | Reconstituée | enrobé gris, trottoir enrobé, bordure |
| Promenade Michel Harriot | piétonne | 436 | 1203_14151 | À rechercher |  |
| Résidence La Naturelle | résidentielle | 420 | 1203_14153 | À rechercher |  |
| Rue du Château | résidentielle | 418 | 1205_14153 | À rechercher |  |
| Rue Georges Pompidou | tertiaire | 413 | 1203_14150 | Reconstituée | lot 13, SV juin 2019 (au 17 D233E1) : enrobé étroit, stationnement ; jeu cohérent |
| Rue du Stade | résidentielle | 405 | 1203_14152 | À rechercher |  |
| Chemin d'Etiembrique | service | 393 | 1210_14156 | À rechercher |  |
| Rue de Verdun | résidentielle | 388 | 1203_14149 | À rechercher |  |
| Rue Saint-Maurice | résidentielle | 382 | 1203_14150 | À rechercher |  |
| Rue du Charme | résidentielle | 381 | 1204_14153 | À rechercher |  |
| Rue Victor Hugo | résidentielle | 378 | 1205_14153 | Reconstituée | lot 13, SV mai 2023 (au 28) : enrobé, stationnement à droite, trottoir gauche enrobé ; jeu cohérent |
| Boulevard Alfred Thiriez | résidentielle | 371 | 1202_14150 | Vérifiée en partie | lot 13, SV juin 2019 (au 9) : trottoir droit en brique rouge ; relevé brique 1,8 m sur le tronçon 0, visible dans l'avant/après ; autres tronçons non relevés |
| Rue René Mouchotte | résidentielle | 365 | 1203_14154 | À rechercher |  |
| Route de la Ronville | service | 357 | 1206_14154 | À rechercher |  |
| Rue du Général de Gaulle | résidentielle | 351 | 1203_14150 | À rechercher |  |
| Rue Jean Colombel | résidentielle | 350 | 1204_14149 | Documentée | le panorama tombe dans une allée voisine : enrobé gris clair, bordure, haie |
| Rue du Capitaine Ferber | résidentielle | 349 | 1203_14151 | À rechercher |  |
| Rue Pierre-André Wimet | résidentielle | 346 | 1203_14151 | À rechercher |  |
| Rue de la Libération | résidentielle | 344 | 1203_14149 | À rechercher |  |
| Rue Gilbert Regnault | résidentielle | 341 | 1204_14149 | À rechercher |  |
| Rue des Anglais | résidentielle | 340 | 1203_14150 | À rechercher |  |
| Quai Hazebrouck | résidentielle | 339 | 1203_14151 | À rechercher |  |
| Rue Camille Saint-Saëns | tertiaire | 335 | 1206_14153 | Reconstituée | haie à gauche et route proches (lot 18) |
| Rue de Froissy | résidentielle | 330 | 1203_14150 | À rechercher |  |
| Rue Saint-Victor | résidentielle | 320 | 1203_14150 | À rechercher |  |
| Quai Alfred Giard | zone de rencontre | 320 | 1203_14151 | Non comparable | lot 13, SV mai 2016 (D233E1) : le panorama porte un autre nom ; trottoir non confirmé, rien posé |
| Rue Pierre-Ange Romain | résidentielle | 319 | 1205_14150 | À rechercher |  |
| Rue des Lauriers | résidentielle | 317 | 1204_14154 | Reconstituée | lot 17, SV juil. 2013 (au 25, panorama ancien) : enrobé, carrefour en courbe ; jeu cohérent |
| Rue Arthur Rimbaud | résidentielle | 310 | 1205_14153 | À rechercher |  |
| Rue du Maréchal de Lattre de Tassigny | résidentielle | 298 | 1203_14150 | Reconstituée | enrobé gris, caniveau pavé, trottoir enrobé étroit, murs de pierre |
| Rue de Waterzelle | service | 298 | 1206_14152 | À rechercher |  |
| Rue des Chardonnerets | résidentielle | 294 | 1205_14154 | À rechercher |  |
| Rue du Tennis | résidentielle | 288 | 1203_14152 | À rechercher |  |
| Rue Alfred de Musset | résidentielle | 288 | 1205_14154 | À rechercher |  |
| Rue du Docteur Vautrin | résidentielle | 282 | 1203_14150 | À rechercher |  |
| Rue Louis Ganne | résidentielle | 275 | 1206_14153 | À rechercher |  |
| Digue Promenade | piétonne | 274 | 1202_14150 | Non comparable | lot 13, SV juin 2019 (« Bd Alfred Thiriez ») : le panorama porte l'autre rue ; la digue n'est pas comparée (voir boulevard Alfred Thiriez) |
| Quai Théophile Dobelle | tertiaire | 271 | 1204_14151 | Reconstituée | viaduc, talus herbeux proches ; ruisseau à gauche à confirmer (lot 18) |
| Rue Saint-Armand | résidentielle | 268 | 1203_14150 | À rechercher |  |
| Allée Jean Bouin | résidentielle | 265 | 1204_14153 | À rechercher |  |
| Rue de la Symphorine | résidentielle | 263 | 1204_14154 | À rechercher |  |
| Impasse du Château de la Croix | locale | 257 | 1206_14150 | Reconstituée | chemin étroit, talus herbeux proches (lot 19) |
| Rue Jean de la Fontaine | résidentielle | 255 | 1204_14150 | À rechercher |  |
| Rue Calmette | résidentielle | 248 | 1203_14151 | Vérifiée visuellement | lot 6 : ligne jaune continue au pied du trottoir ajoutée (SV juin 2019), vérifiée en capture zr22e |
| Rue Léo Delibes | résidentielle | 245 | 1205_14154 | À rechercher |  |
| Rue Georges Bizet | résidentielle | 240 | 1206_14154 | À rechercher |  |
| Rue Claude Debussy | résidentielle | 239 | 1206_14154 | À rechercher |  |
| Rue Jean Bart | résidentielle | 236 | 1203_14152 | À rechercher |  |
| Rue du Maréchal Juin | résidentielle | 233 | 1203_14151 | À rechercher |  |
| Avenue Calain | résidentielle | 232 | 1203_14150 | À rechercher |  |
| Rue Sainte-Aline | résidentielle | 229 | 1203_14150 | À rechercher |  |
| Rue Surcouf | résidentielle | 222 | 1203_14153 | Reconstituée | lot 16, SV juin 2025 (au 13) : enrobé étroit, trottoirs ; jeu cohérent |
| Rue de l'Avancée | résidentielle | 222 | 1203_14152 | Reconstituée | lot 16, SV juin 2025 (au 33) : enrobé, passage piéton, trottoir droit ; jeu cohérent |
| Rue Soehnlin | résidentielle | 214 | 1203_14151 | À rechercher |  |
| Rue Édouard Zier | résidentielle | 211 | 1203_14152 | À rechercher |  |
| Square Nungesser et Coli | résidentielle | 209 | 1204_14153 | À rechercher |  |
| Avenue de la Source | résidentielle | 205 | 1204_14151 | Documentée | le panorama tombe dans un hameau voisin : enrobé gris, trottoir enrobé |
| Rue Sainte-Marguerite | résidentielle | 204 | 1203_14151 | À rechercher |  |
| Rue Jeanne d'Arc | résidentielle | 202 | 1203_14151 | Reconstituée | lot 17, SV juin 2019 (au 40) : enrobé, trottoirs, mur blanc à droite ; jeu cohérent |
| Allée du Québec | service | 197 | 1205_14153 | À rechercher |  |
| Rue Saint-Exupéry | résidentielle | 195 | 1203_14154 | À rechercher |  |
| Impasse des Genêts | résidentielle | 195 | 1205_14152 | À rechercher |  |
| Avenue de la Mer | résidentielle | 194 | 1203_14150 | Vérifiée en partie | lot 13, SV juin 2019 (avenue de la Mer) : trottoirs en brique rouge des deux côtés ; relevé brique 1,4 m à gauche et à droite sur le tronçon 75, visible dans l'avant/après ; autres tronçons non relevés |
| Rue Paul Cézanne | résidentielle | 194 | 1205_14150 | À rechercher |  |
| Rue Léon Fayolle | zone de rencontre | 192 | 1203_14151 | À rechercher |  |
| Rue Sainte-Adrienne | résidentielle | 192 | 1203_14151 | À rechercher |  |
| Rue Winston Churchill | résidentielle | 192 | 1203_14153 | À rechercher |  |
| Rue Louis Gallet | résidentielle | 190 | 1203_14150 | À rechercher |  |
| Rue Lamartine | résidentielle | 188 | 1205_14154 | À rechercher |  |
| Rue Alfred de Vigny | résidentielle | 187 | 1205_14154 | À rechercher |  |
| Rue Georges Romain | résidentielle | 186 | 1203_14151 | Vérifiée visuellement | lot 6 : ligne jaune continue au pied du trottoir ajoutée (SV août 2017) ; coupée aux passages |
| Sentier de la Gare | service | 183 | 1204_14150 | À rechercher |  |
| Rue Notre-Dame | résidentielle | 179 | 1203_14150 | Vérifiée en partie | lot 14, SV juin 2019 (au 12) : trottoir de brique rose à gauche de la photo ; relevé brique 1,5 m sur le tronçon 15, visible dans l'avant/après ; trottoir de l'autre côté non relevé ; autres tronçons non relevés |
| Rue Jean-François Pilâtre de Rozier | résidentielle | 179 | 1204_14150 | À rechercher |  |
| Rue Fort de Croy | résidentielle | 172 | 1203_14150 | À rechercher |  |
| Rue des Mauriciens | résidentielle | 171 | 1203_14150 | À rechercher |  |
| Rue Charles Lecocq | résidentielle | 169 | 1205_14154 | À rechercher |  |
| Allée des Bouvreuils | résidentielle | 169 | 1205_14154 | À rechercher |  |
| Rue Hélène Boucher | résidentielle | 168 | 1204_14153 | À rechercher |  |
| Quai de Wimille | résidentielle | 167 | 1203_14151 | À rechercher |  |
| Rue Charles Baudelaire | résidentielle | 165 | 1205_14154 | À rechercher |  |
| Rue Simone Veil | résidentielle | 163 | 1205_14153 | À rechercher |  |
| Rue Mac Crae | résidentielle | 155 | 1204_14152 | À rechercher |  |
| Rue du Général Marchand | résidentielle | 152 | 1203_14150 | À rechercher |  |
| Rue de l'Abbé Cossart | résidentielle | 152 | 1204_14150 | À rechercher |  |
| Allée André Malraux | résidentielle | 150 | 1204_14152 | À rechercher |  |
| Rue Pilâtre de Rozier | primaire | 149 | 1203_14151 | Reconstituée | lot 11, SV juin 2025 (au 3 D940, Wimereux) : enrobé, trottoir droit enrobé ; le jeu a un talus herbeux là où la photo montre un mur de pierre (terrain, non traité) ; chaussée cohérente |
| Allée des Tilleuls | résidentielle | 149 | 1205_14154 | À rechercher |  |
| Rue Edmond Audran | résidentielle | 149 | 1205_14154 | Reconstituée | lot 17, SV mai 2023 (au 6) : enrobé, trottoir droit ; jeu cohérent |
| Rue Jules Massenet | résidentielle | 148 | 1206_14154 | À rechercher |  |
| Allée Belle Vue | résidentielle | 146 | 1204_14152 | À rechercher |  |
| Rue Duguay Trouin | résidentielle | 143 | 1203_14152 | À rechercher |  |
| Rue Monsigny | résidentielle | 142 | 1205_14153 | À rechercher |  |
| Square Georges de La Tour | résidentielle | 138 | 1204_14149 | À rechercher |  |
| Allée Théodore Monod | résidentielle | 137 | 1204_14152 | À rechercher |  |
| Place du Roi Albert 1er | service | 136 | 1203_14151 | À rechercher |  |
| Rue Paul Verlaine | résidentielle | 134 | 1205_14154 | À rechercher |  |
| Rue Ambroise Thomas | résidentielle | 134 | 1206_14154 | À rechercher |  |
| Hameau de la Source | résidentielle | 126 | 1204_14151 | À rechercher |  |
| Rue Charles Gounod | résidentielle | 126 | 1206_14154 | À rechercher |  |
| Résidence Clair Vivre | résidentielle | 121 | 1205_14150 | À rechercher |  |
| Rue de l'Amiral Gervais | résidentielle | 120 | 1203_14150 | À rechercher |  |
| Rue du Courgain | résidentielle | 120 | 1205_14153 | À rechercher |  |
| Rond-Point des Canadiènnes | secondaire | 119 | 1204_14153 | À rechercher |  |
| Impasse du Golf | résidentielle | 119 | 1204_14155 | À rechercher |  |
| Rue Édouard Lalo | résidentielle | 114 | 1206_14154 | À rechercher |  |
| Avenue Agrippa | résidentielle | 109 | 1203_14149 | À rechercher |  |
| Allée des Saules | service | 108 | 1204_14153 | À rechercher |  |
| Rue Pasteur | résidentielle | 103 | 1203_14149 | Non comparable | lot 14, SV juin 2021 (« 165 D940 », avenue de la Manche) : le panorama obtenu porte une autre rue ; non comparée |
| Rue Victor Massé | résidentielle | 103 | 1206_14154 | À rechercher |  |
| Rue de l'Aurore | zone de rencontre | 99 | 1203_14151 | À rechercher |  |
| Rue de Walkyrie | résidentielle | 98 | 1203_14150 | À rechercher |  |
| Rue Branly | résidentielle | 96 | 1203_14149 | À rechercher |  |
| Square Jacques Brel | résidentielle | 94 | 1205_14153 | Non comparable | lot 16, SV mai 2023 (« 36 rue Victor Hugo ») : le panorama obtenu porte une autre rue |
| Rue de la Grangette | résidentielle | 94 | 1210_14153 | Documentée | lot 16, SV mai 2025 (au 11, Wacquinghen) : chemin d'enrobé à rive herbeuse ; rattachement à la commune à confirmer |
| Allée Alfred Capillier | service | 93 | 1203_14151 | À rechercher |  |
| Rue Charles Péguy | résidentielle | 93 | 1204_14152 | À rechercher |  |
| Rue Robert Planquette | résidentielle | 93 | 1205_14154 | À rechercher |  |
| Allée Paul Éluard | résidentielle | 91 | 1203_14152 | À rechercher |  |
| Rue de la Rochette | piétonne | 89 | 1203_14151 | Documentée | lot 17, SV juil. 2013 (au 7) : voie en bord de mer avec barrière et pavés ; ces éléments ne sont pas reproduits, panorama ancien |
| Rue d'Alsace | résidentielle | 88 | 1203_14150 | À rechercher |  |
| Rue Jacques Offenbach | résidentielle | 88 | 1205_14154 | À rechercher |  |
| Allée Charles Dickens | résidentielle | 86 | 1203_14153 | À rechercher |  |
| Impasse du 5 Juin | résidentielle | 86 | 1204_14150 | À rechercher |  |
| Rue Saint-Edouard | résidentielle | 85 | 1203_14151 | À rechercher |  |
| Square Emmanuel Chabrier | résidentielle | 84 | 1205_14154 | À rechercher |  |
| Place de la Gare | service | 81 | 1204_14150 | Reconstituée | lot 13, SV juin 2025 (place Emmanuel Vanhoutte, nom voisin) : grand espace enrobé avec stationnement ; jeu cohérent, rattachement à confirmer |
| Allée des Rosiers | résidentielle | 79 | 1204_14154 | À rechercher |  |
| Rue Michel Cépède | résidentielle | 76 | 1203_14150 | À rechercher |  |
| Rue Saint-Louis | résidentielle | 72 | 1203_14150 | Non comparable | lot 14, SV oct. 2012 (« 30 D233E1 ») : le panorama obtenu porte une autre rue ; non comparée |
| Rue du Commandant Ducuing | résidentielle | 72 | 1203_14153 | À rechercher |  |
| Rue du Transvaal | résidentielle | 71 | 1203_14149 | À rechercher |  |
| Rue Jacques Charles | résidentielle | 70 | 1205_14150 | À rechercher |  |
| Avenue des Bains | résidentielle | 69 | 1203_14149 | À rechercher |  |
| Rue des Tamaris | résidentielle | 69 | 1203_14150 | À rechercher |  |
| Rue Jean Herlem | résidentielle | 68 | 1203_14150 | À rechercher |  |
| Rue Albert | résidentielle | 67 | 1203_14150 | À rechercher |  |
| Allée Edmond Larken | résidentielle | 67 | 1205_14153 | À rechercher |  |
| Rue Dechesne | résidentielle | 65 | 1203_14150 | À rechercher |  |
| Square Maurice Ravel | résidentielle | 64 | 1206_14154 | À rechercher |  |
| Allée des Fauvettes | résidentielle | 63 | 1204_14149 | À rechercher |  |
| Avenue de la Manche | résidentielle | 61 | 1203_14149 | À rechercher |  |
| Impasse des Cinq Cheminées | service | 61 | 1205_14152 | À rechercher |  |
| Square Bernard Shaw | service | 60 | 1203_14153 | À rechercher |  |
| Square Marin la Meslée | résidentielle | 60 | 1204_14153 | À rechercher |  |
| Allée Pierre de Coubertin | résidentielle | 55 | 1204_14153 | À rechercher |  |
| Allée des Genêts | service | 53 | 1204_14153 | Documentée | lot 17, SV juil. 2013 (au 2) : cul-de-sac en enrobé ; le jeu y montre un carrefour large, écart non tranché, panorama ancien |
| Place Omer Dewavrin | résidentielle | 52 | 1203_14151 | À rechercher |  |
| Allée Marie Curie | résidentielle | 50 | 1205_14153 | À rechercher |  |
| Square Pelletier Doisy | résidentielle | 49 | 1204_14153 | À rechercher |  |
| Rue des Vinguettes | tertiaire | 49 | 1211_14154 | À rechercher |  |
| Allée des Bouleaux | résidentielle | 46 | 1204_14153 | À rechercher |  |
| Allée du Maréchal French | résidentielle | 45 | 1203_14153 | À rechercher |  |
| Allée du Buis | résidentielle | 44 | 1204_14153 | À rechercher |  |
| Impasse d'Auvringhen | service | 43 | 1204_14150 | À rechercher |  |
| Allée Troënes | résidentielle | 41 | 1204_14154 | À rechercher |  |
| Pont Napoléon | locale | 40 | 1203_14151 | À rechercher |  |
| Square du Commandant René Mouchotte | résidentielle | 39 | 1203_14154 | À rechercher |  |
| Allée Walter Scott | résidentielle | 38 | 1203_14153 | À rechercher |  |
| Square Hubert Latham | résidentielle | 38 | 1204_14153 | À rechercher |  |
| Place du Contre-Torpilleur Chacal | piétonne | 36 | 1203_14151 | À rechercher |  |
| Chemin des Ajoncs | résidentielle | 36 | 1204_14154 | À rechercher |  |
| Allée Eglantier | résidentielle | 35 | 1204_14154 | À rechercher |  |
| Rue Monseigneur Haffreingue | résidentielle | 34 | 1203_14150 | À rechercher |  |
| Allée du Docteur Wright | résidentielle | 33 | 1203_14153 | À rechercher |  |
| Allée du Bois Joli | résidentielle | 33 | 1204_14154 | À rechercher |  |
| Clos du Chèvrefeuille | résidentielle | 32 | 1204_14153 | À rechercher |  |
| Allée de la Spirée | résidentielle | 32 | 1204_14154 | À rechercher |  |
| Impasse Saint-Maurice | résidentielle | 29 | 1203_14150 | À rechercher |  |
| Allée des Bruants | résidentielle | 28 | 1204_14149 | À rechercher |  |
| Rue du Vieux Port | résidentielle | 17 | 1203_14151 | À rechercher |  |
| Le Courtil de l'Église | résidentielle | 15 | 1210_14158 | À rechercher |  |

## Saint-Martin : 85 rues nommées, 43 comparées à Street View

| Rue | Type OSM | Long. (m) | Secteur | Statut | Constat |
|---|---|---|---|---|---|
| L'Européenne | autoroute | 7270 | 1208_14142 | À rechercher |  |
| Route de Desvres | primaire | 5200 | 1212_14138 | Reconstituée | lot 6 : D341, ligne de rive blanche ajoutée côté campagne (SV mai 2025), sol pâle assombri ; en ville (trottoir) pas de ligne |
| Rue Pierre Martin | résidentielle | 2251 | 1211_14142 | Reconstituée | mission 25, SV mai 2025 : enrobé, ligne blanche continue à gauche, accotement herbeux ; jeu cohérent |
| Chemin du Lot | résidentielle | 2228 | 1212_14139 | Reconstituée | mission 25, SV mai 2025 : enrobé étroit sous les arbres ; jeu cohérent pour la matière, passage piéton du jeu non vu sur la photo |
| Route de Rupembert | tertiaire | 1924 | 1211_14144 | Reconstituée | mission 25, SV mai 2023 : enrobé avec lignes de rive blanches (déjà relevées) ; jeu cohérent |
| Chemin de la Cluse | locale | 1670 | 1209_14143 | Vérifiée en partie | mission 34 : accotement d'herbe posé (option « bord: herbe ») sur le tronçon 0 ; l'aplat gris sur les bas-côtés devient de l'herbe comme sur la photo ; avant/après pl-m49.jpg, pl-m50.jpg ; autres tronçons non relevés ; ancien constat : mission 25, SV juin 2025 : chemin étroit en virage entre haies ; le jeu trace une surface plus large ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue de la Croix Abot | locale | 1526 | 1207_14139 | Reconstituée | lot 12, SV juin 2025 (au 110) : enrobé, ligne jaune de bordure non reproduite, trottoir droit enrobé ; jeu cohérent |
| Route de Peulinghen | résidentielle | 1402 | 1210_14141 | Vérifiée en partie | lot 12, SV mai 2025 (au 109) : chemin de terre et gravier d'environ 3 m ; relevé terre battue 3 m sur le tronçon 1, visible dans l'avant/après ; autres tronçons non relevés |
| Rue Caucherie | locale | 1237 | 1209_14141 | Reconstituée | enrobé gris usé, bords herbeux, pas de trottoir |
| Rue du Chemin Vert | locale | 1211 | 1206_14137 | Reconstituée | lot 12, SV juin 2025 : chemin étroit en enrobé entre talus ; jeu cohérent |
| Rocade Sud de Boulogne | voie rapide | 1184 | 1205_14136 | À rechercher |  |
| Rue de l'Orme | résidentielle | 1180 | 1205_14138 | Reconstituée | lot 10, SV juin 2025 (au 170) : enrobé d'environ 4 m, accotement herbeux, haie ; jeu cohérent |
| Route de Saint-Omer | secondaire | 1108 | 1207_14141 | Reconstituée | lot 11, SV juin 2025 (au 348 D341) : enrobé, axe pointillé, marquages jaunes de bordure non reproduits ; jeu cohérent |
| Rue du Mont Joie | résidentielle | 1081 | 1207_14141 | Reconstituée | SV juin 2025 (au 43, autre point) : enrobé fissuré, stationnement à gauche, talus herbeux à droite ; jeu : enrobé avec aplat pâle (sol) |
| Chemin de Pelinghen | primaire | 927 | 1208_14141 | Reconstituée | lot 6 : ligne de rive blanche ajoutée côté campagne (SV mai 2025) |
| Chemin du Bois de Souverain Moulin | résidentielle | 915 | 1212_14144 | Reconstituée | lot 12, SV mai 2023 (au 22) : chemin de 3 m entre haies ; jeu cohérent |
| Bois du Mont Lambert | primaire | 840 | 1210_14139 | À rechercher |  |
| Rue de la Capelle | résidentielle | 820 | 1213_14142 | À corriger | lot 10 puis mission 26, SV octobre 2024 (au 17) : voie étroite ; relevé 3 m sur le tronçon 14, changement non visible (2 %) ; non compté comme corrigé ; mission 33 : panorama revu, l'écart vient du sol large autour ou d'une surface hors tronçon relevable, aucune option du moteur n'agit, anomalie gardée |
| Rue de la Chapelle | résidentielle | 810 | 1214_14142 | Vérifiée en partie | lot 10 puis mission 26, SV mai 2023 (au 62) : chemin de terre et gravier ; relevé « chaussee » (terre battue, 2,8 m) sur le tronçon 3, changement visible dans l'avant/après ; autres tronçons non relevés |
| Rue de l'Hippodrome | résidentielle | 808 | 1213_14141 | Reconstituée | lot 10, SV juin 2019 (au 8) : enrobé avec lignes de rive, trottoir enrobé à droite devant portail ; jeu cohérent |
| Rue du Four à Chaux | résidentielle | 789 | 1205_14139 | Reconstituée | lot 16, SV juin 2025 (au 244) : enrobé avec îlot et marquage de rive non reproduits ; chaussée cohérente |
| Rue du Moulin l'Abbé | résidentielle | 747 | 1213_14142 | Reconstituée | lot 16, SV juin 2019 (au 9) : enrobé, accotement herbeux ; jeu cohérent |
| Rue de la Plaine Saint-Martin | résidentielle | 729 | 1208_14141 | Reconstituée | lot 16, SV juin 2025 (au 17) : carrefour en enrobé, talus ; jeu cohérent |
| Le Blanc Pignon | résidentielle | 714 | 1210_14142 | Reconstituée | lot 16, SV mai 2025 : chemin d'enrobé usé, accotements herbeux ; jeu cohérent |
| Rue Charles Gide | résidentielle | 702 | 1205_14139 | Reconstituée | rue étroite à maisons de ville proche (lot 19) |
| Rue de l'Epissotte | résidentielle | 603 | 1210_14139 | Reconstituée | enrobé gris clair, bordure, haie |
| Rue Fontaine du Bourreau | locale | 598 | 1206_14138 | Reconstituée | lot 17, SV juin 2025 (au 21) : enrobé, accotement herbeux, haie ; jeu cohérent |
| Chemin de la Watine | résidentielle | 588 | 1211_14143 | Vérifiée en partie | mission 37, SV août 2013 : chemin étroit sous haies ; le sol gris autour du point vu venait de la végétation à l'ombre de la photo aérienne : pixels sombres rendus en herbe verte dans un disque de 40 m, avant/après conforme ; les haies et l'étroitesse du chemin ne sont PAS reproduites ; image Street View ancienne (2013) |
| Rue de Patin | résidentielle | 580 | 1205_14137 | À corriger | chemin enherbé en photo, grande dalle grise et mur vert en jeu ; herbe sans changement visible (lot 19) ; mission 37 : retouche verte essayée, aucun changement visible, non posée |
| Rue du Boudoir | résidentielle | 579 | 1212_14138 | Reconstituée | maisons et muret proches, talus à droite approximatif (lot 19) |
| Résidence du Maréchal Leclerc | résidentielle | 550 | 1205_14137 | À rechercher |  |
| Rue Giraux Sannier | tertiaire | 522 | 1207_14140 | Reconstituée | enrobé, lignes de rive blanches non rendues, barrière |
| Rue Ballin | résidentielle | 504 | 1210_14139 | À rechercher |  |
| Rue de Bertinghen | résidentielle | 501 | 1206_14139 | À rechercher |  |
| Route Nationale | tertiaire | 474 | 1214_14143 | Vérifiée en partie | lot 11 puis mission 28, SV mai 2025 (au 54 D237) : chaussée d'environ 6 m ; relevé « chaussee » 6 m sur le tronçon 4 (4 m physiques) : chaussée visuellement élargie avec axe, visible dans l'avant/après ; autres tronçons non relevés |
| Chemin Vert | locale | 430 | 1205_14136 | Vérifiée en partie | mission 37, SV juin 2025 : le bleu-noir venait de la végétation à l'ombre de la photo aérienne (pas du détail de secteur) : pixels sombres rendus en herbe verte dans un disque de 45 m autour du point vu, talus verts comme sur la photo ; avant/après conforme ; l'eau stagnante de la photo n'est pas reproduite ; reste du chemin NON retouché |
| Rue Gaugere | résidentielle | 403 | 1209_14142 | À rechercher |  |
| Rue d'Echinghen | tertiaire | 381 | 1211_14138 | Reconstituée | enrobé fissuré, trottoir enrobé, bordure |
| Allée des Fougères | résidentielle | 380 | 1212_14138 | À rechercher |  |
| Chemin du Petit Lot | résidentielle | 376 | 1210_14139 | À rechercher |  |
| Rue du Général Mangin | résidentielle | 340 | 1207_14141 | Reconstituée | lot 16, SV juin 2025 (au 54) : enrobé, trottoirs, stationnement ; jeu cohérent |
| Résidence des Hêtres | résidentielle | 336 | 1204_14137 | Reconstituée | lot 16, SV juin 2025 (au 19) : enrobé étroit, accotement engazonné ; jeu cohérent |
| Résidence Maréchal Leclerc | résidentielle | 331 | 1205_14138 | À rechercher |  |
| Rue Georges Boillot | résidentielle | 289 | 1207_14141 | Reconstituée | enrobé gris, trottoir enrobé usé |
| Rue Gaston Durieux | secondaire | 271 | 1207_14141 | Reconstituée | lot 11, SV juin 2025 (au 30 D96) : enrobé, axe pointillé, stationnement à droite ; jeu cohérent |
| Rue du Mont d'Ostrohove | résidentielle | 269 | 1204_14137 | À rechercher |  |
| L'Hermitage du Point du Jour | résidentielle | 261 | 1211_14144 | À rechercher |  |
| Viaduc d'Echinghen (1301 M) | autoroute | 252 | 1206_14136 | À rechercher |  |
| Viaduc d'Echinghen | autoroute | 246 | 1206_14136 | À rechercher |  |
| Rue Louis Lumière | résidentielle | 245 | 1212_14142 | À rechercher |  |
| Chemin de Bertinghen | service | 236 | 1205_14138 | À rechercher |  |
| Résidence Bellay | résidentielle | 229 | 1205_14138 | Non comparable | lot 17, SV juin 2025 (sans voie nommée) : le panorama obtenu montre une pelouse sans rue identifiable ; non comparée |
| Rue des Bouleaux | résidentielle | 228 | 1205_14138 | À rechercher |  |
| Allée des Jardins d'Anemone | zone de rencontre | 225 | 1206_14138 | Documentée | zone de rencontre devant des garages : enrobé gris, haie ; le jeu montre un grand aplat clair |
| Rue Léon Théry | résidentielle | 213 | 1207_14141 | À rechercher |  |
| Résidence les Campanules | résidentielle | 205 | 1205_14139 | À rechercher |  |
| Cité des Ormes | résidentielle | 174 | 1205_14138 | À rechercher |  |
| Rue de la Bouverie | tertiaire | 167 | 1212_14138 | Reconstituée | route et herbe à droite proches (lot 18) |
| Rue de Macquinghen | tertiaire | 165 | 1213_14139 | Reconstituée | lot 13, SV mai 2025 (D224, Baincthun) : enrobé avec lignes de rive, accotement herbeux ; jeu cohérent |
| Place de l'Orme | résidentielle | 154 | 1204_14137 | Reconstituée | lot 13, SV juin 2025 (au 6) : place enrobée avec stationnement ; jeu cohérent |
| Chemin de la Waroquerie | service | 154 | 1206_14139 | À rechercher |  |
| Rue de la Troquette | résidentielle | 144 | 1210_14139 | À rechercher |  |
| Résidence le Ruisseau | résidentielle | 124 | 1214_14142 | À rechercher |  |
| Rue du Bel Air | résidentielle | 122 | 1204_14137 | À rechercher |  |
| Clos des Feuillantines | résidentielle | 121 | 1210_14139 | À rechercher |  |
| Chemin de Villebois | locale | 120 | 1207_14140 | Non comparable | lot 16, le panorama n'a pas pu être obtenu (image noire) ; non comparée |
| Rue Duminy | locale | 115 | 1210_14139 | Reconstituée | lot 16, SV mai 2025 (au 3) : enrobé étroit, murets de brique ; jeu cohérent |
| Rue du Domaine des Maraichers | résidentielle | 111 | 1206_14138 | À rechercher |  |
| Résidence Huplandre | résidentielle | 109 | 1214_14143 | À rechercher |  |
| Rue Edmond Dumont | résidentielle | 99 | 1207_14141 | À rechercher |  |
| Rue Griset | locale | 99 | 1210_14139 | À rechercher |  |
| Impasse Sainte-Ide | résidentielle | 93 | 1204_14137 | Reconstituée | lot 17, SV juin 2014 (au 2) : enrobé étroit, mur de pierre à droite, panorama ancien ; jeu cohérent |
| Rue du Château | tertiaire | 93 | 1212_14138 | À rechercher |  |
| Impasse du Moulin l'Abbé | locale | 91 | 1213_14142 | À rechercher |  |
| Clos des Perce-Neige | résidentielle | 88 | 1210_14139 | À rechercher |  |
| Chemin du Paradis | service | 83 | 1214_14143 | À rechercher |  |
| Clos de la Bergerie | résidentielle | 81 | 1205_14138 | À rechercher |  |
| Avenue de la Forêt | service | 81 | 1214_14143 | À rechercher |  |
| Chemin des Vingt Mesures | locale | 72 | 1207_14137 | À rechercher |  |
| Impasse Georges Boillot | résidentielle | 70 | 1207_14141 | À rechercher |  |
| Clos des Chanterelles | résidentielle | 55 | 1206_14138 | À rechercher |  |
| Rue Guy Mollet | résidentielle | 55 | 1207_14141 | À rechercher |  |
| Residence Joachim du Bellay | service | 52 | 1205_14138 | À rechercher |  |
| Clos des Troënes | résidentielle | 51 | 1205_14137 | À rechercher |  |
| Route de Baincthun | tertiaire | 14 | 1211_14138 | À rechercher |  |

