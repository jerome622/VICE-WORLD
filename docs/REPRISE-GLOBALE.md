# Reprise globale VICE-WORLD (hors rails)

Dernier état : 15/12/2026, commits locaux depuis `0f81509` (rien poussé).

## Fait
- Port : coques de bateaux profilées (quille en V arrondi, étrave relevée, tableau arrière), `src/boulogne/monuments.ts` fonction `hull()`. Captures : `docs/rails-annexes/port-bateaux-avant.jpg` / `-apres.jpg`.
- Quais : murs en pierre appareillée (texture procédurale + UV), `src/boulogne/bords.ts`.
- Nausicaá : ailettes verticales blanches, seconde bande bleue, corniche (`nausicaa()` dans `monuments.ts`). Captures `nausicaa-avant/apres.jpg`. Aucun plan consulté : relief générique.

## Essais abandonnés (sauvegardés dans F:\VICE-WORLD-sauvegarde-avant-hall\)
- Écume et sable mouillé le long des rivages (`bords.ts.essai-ecume-non-fonctionnel`) : la mer n'est pas un polygone d'eau dans `*.eau.json` (3 points seulement), le rivage visible vient de la photo ; mon liseré (courbe de niveau -2,5 m du relief) ne s'affichait pas, cause non trouvée. À reprendre en lisant comment `terrain()`/`paint()` dessinent l'eau dans `main.ts`.
- Passage en gris du sol de `graphismes.ts` : sans effet visible sur le champ de Wimille, retiré.

## Constats (non corrigés)
- Wimille (1334,-3254) : champ labouré reproduit depuis la photo, teinte terne ; pas un manque de données.
- Outreau et Le Portel au niveau de la rue : déjà bons. Saint-Martin (1822,1213) : parc avec barrière, correct.
- Plages de Boulogne : sable uni sans relief ni écume (voir essai ci-dessus). Bateaux : cabines encore en boîtes.
- Pistes suivantes : cabines et mâts des bateaux, zones industrielles du port (entrepôts bleus unis), relief et textures des plages, Wimereux digue.

## Rails (rappel)
Voir `docs/REPRISE-RAILS.md` : dernier commit rails `0f81509`.

## Cabines des bateaux (fait)
Voilier : rouf bas, pare-brise incliné, hublots, capot, haubans, bôme, filières. Vedette : pare-brise incliné, montants, vitres, rambardes, toit débordant, antenne. Captures : docs/rails-annexes/bateaux-cabines-avant/apres.jpg. Sauvegarde : monuments.ts.avant-cabines.

## Toits plats des entrepôts et commerces (fait)
`detailed()` de batiments.ts : bandes d'éclairement zénithal, exutoires de fumée, centrales de ventilation sur les toits plats industriels/portuaires/commerces (génériques, aucune source par bâtiment). Sauvegarde : batiments.ts.avant-toits-plats. Captures : entrepot-toit-avant/apres.jpg.

## Plages (fait en partie)
Shader du sol (`ground()` de graphismes.ts) : estran détecté par l'altitude (< 2,6 m, clair, hors herbe) : teinte sable chaud, rides, variations, humidité et écume selon l'altitude, exclu du gris neutre des routes. Avant : sable presque blanc uni. Reste : haut de plage encore pâle (au-dessus de 3 m), l'écume et la bande mouillée ne se voient pas encore au trait de côte (la carte d'eau ne coïncide pas avec le bord du sol), pas de relief réel (dunes, barres). Sauvegarde : graphismes.ts.avant-sable.

## Pelouse (fait)
Vert de la pelouse détectée dans la photo aérienne adouci (0,13 0,27 0,05 à 65 % au lieu de 0,2 0,38 0,045 à 70 %) : moins fluo sur les champs de Wimille et les jardins d'Outreau. Digue de Wimereux : non faite, aucune donnée de digue dans les fichiers (juste une bande pâle au-dessus de 3 m), pas de mur inventé.

## Extrémités de voie (contrôle)
Vues de 49,3621 ; 1277,4604 ; 452,1201 ; 1491,4753 ; −298,2128 ; −400,2071 (planche extremites-voies-planche.jpg) : aucune voie suspendue ni enterrée. La dernière tombe dans un arbre (non vérifiable). Les 13 bouts sans voisin tombent sur 10 lieux (certains partagés par deux voies) : les 10 lieux ont été vus. Plafonnement du relief : toujours seulement 3 sites vérifiés.

## Littoral, nuit et pluie (fait)
- Haut de plage : le sable teinté monte jusqu'à 5 m d'altitude s'il reste chaud (plus de bande pâle à Wimereux). Essai à 7 m abandonné : il teintait le dessus du quai du port.
- Sable détrempé sous la pluie (−30 % de clarté). Écume artificielle : non ajoutée (ne s'intègre pas, la carte d'eau ne suit pas le bord du sol).
- Nuit : les bandes zénithales des toits s'allumaient comme des fenêtres ; remplacées par des boîtes grises (plus de lumière). Les cabines de bateaux s'éclairent comme des fenêtres (voulu).
- Reste : bord du sol à la mer en escaliers de 5 m (maillage du relief, dans main.ts, non touché).

## Digue de Wimereux (fait, partiellement supposé)
Vérifié : les fichiers IGN contiennent bien un trait de quai/ouvrage de (225,−4638) à (290,−4978) et de (89,−4191) à (225,−4638), côté plage de sable. Recherche web : la digue-promenade est un front de mer artificialisé (1987-1997 selon une étude de l'État), avec brise-lames et perré ; aucune description des matériaux ni des escaliers trouvée (sources : inventaire du patrimoine Hauts-de-France « front de mer dit esplanade digue », plages.tv). Construit dans `quayEdges()` (bords.ts) : mur vertical de béton appareillé face à la plage, dessus de 0,6 m, hauteur déduite du relief (promenade / plage, au moins 0,8 m). Supposé : le matériau (pierre appareillée comme les quais) et la hauteur. Pas fait : escaliers, rampes, brise-lames (les épis vus en vue aérienne viennent d'ailleurs). Streetview non consulté. Sauvegarde : bords.ts.avant-digue.

## Digue de Wimereux, 2e passe (Street View)
Référence consultée : Street View août 2017 depuis la plage de Wimereux (image non copiée dans le dépôt) : mur bas de béton gris lisse, en gradins, cabines de plage au sommet, immeubles derrière. Modèle refait : deux gradins lisses (marche de 0,9 m), dessus de 0,6 m, matière sans joints. Toujours supposé : hauteur exacte (déduite du relief), escaliers et rampes non relevés (non vus sur cette seule vue), extrémités non vérifiées. Pas encore revu de nuit ni sous la pluie (même matériau que les quais, déjà vus). Cabines de plage au sommet : non faites.

## Chalutiers (3e passe bateaux)
Timonerie deplacee vers l'avant (comme sur les chalutiers de peche de Boulogne), pont de travail a l'arriere avec portique rouge, tambour, caisses, bastingage et mat. Silhouette seulement d'apres la forme typique : dimensions exactes (17 m) non comparees a un navire precis. Capture : docs/rails-annexes/chalutier-apres.jpg. Sauvegarde : monuments.ts.avant-chalutier.

## Facades des halles du port (1re passe individuelle)
Chaque halle industrielle/portuaire tire 4 styles (soubassement beton gris, bandeau de couleur, portes sectionnelles multiples, quai de chargement avec auvent), une couleur de porte et de bandeau, une rangee de fenetres a pas variable. Avant : une seule porte et la meme rangee de fenetres partout. Limite : styles tires au hasard par batiment, PAS releves batiment par batiment sur Street View (non fait). Captures : halle-quai-apres.jpg, halles-port-apres.jpg. Sauvegarde : batiments.ts.avant-facades-port.

## Espaces verts : essences et tailles (1re passe)
Les zones IGN avaient toutes le meme arbre arrondi de taille uniforme. Maintenant : landes ligneuses = arbustes bas (sans tronc), peupleraies = peupliers en fuseau, vergers = petits arbres espaces, forets de coniferes/mixtes/bois = conifères sombres en proportion, tailles plus variees dans les bois. Fichiers : amenagements.ts, nature.ts (3 nouveaux houppiers, 3 nouveaux feuillages). Non fait : parcs et jardins de particuliers (les donnees IGN ne les distinguent pas), alignements d'arbres en ville, pelouses uniformes (seul le vert du shader a ete adouci). Peupleraies/coniferes/vergers de la zone non vus en capture (hors des six communes ou trop loin) : seuls landes et bois verifies. Sauvegardes : amenagements.ts.avant-essences, nature.ts.avant-essences.

## Digue de Wimereux : nuit et pluie (verifie)
Pluie : sable fonce, mur et promenade lisibles. Nuit : le sable ressortait trop clair, assombri de 45 % la nuit (graphismes.ts, sauvegarde graphismes.ts.avant-sable-nuit). Le mur reste peu visible la nuit (sombre comme le reste), sans eclairage propre. Captures : digue-nuit-apres.jpg, digue-pluie-apres.jpg.

## Halle du quai Thurot : toit documente (1re halle relevee individuellement)
Observe : vue satellite Google Maps (Airbus/Maxar) du quai Thurot : grande halle (~100 x 45 m) a toit plat en deux zones, gris-bleute au nord, gris-vert au sud avec grille de lanternaux carres sombres. Identification : position calculee (geo.py) = batiment 1201_14141 indice 3. Table TOITS_RELEVES dans batiments.ts : ces batiments recoivent ce toit a la place des bandes/centrales generiques. Captures : halle-thurot-toit-avant/apres.jpg.
NON observe : facades de cette halle (Street View de 2016 ne la montre pas ; le bleu des murs reste suppose), nombre exact de lanternaux (approx.). Les 4 styles de facades au hasard restent pour les autres halles. Constat : les donnees IGN du jeu n'ont pas de matiere de mur pour ces batiments (murs/toit = null). Sauvegarde : batiments.ts.avant-thurot.

## Chalutiers : couleurs et bandeau (observe sur Street View)
Observe : Street View sept. 2020, quai Gambetta (Boulogne) : bateaux de peche a coque blanche, liseré bleu sombre, timonerie blanche a bandeau bleu, mats a antennes, hublots. Applique : coques majoritairement blanches (3 sur 5 teintes), bandeau bleu sur la timonerie, poste de veille bleu. Non observe : dimensions mesurees d'un navire precis (silhouette generique de chalutier), noms/immatriculations. Vu aussi un bateau d'excursion cremeux a coque bleue (non modelise). Sauvegarde : monuments.ts.avant-chalutier2. Capture : chalutier-blanc-bleu-apres.jpg.
Observe pour les espaces verts (non encore applique) : sur le quai Gambetta, arbres isoles en fosses de granit avec paillis, bornes noires, piste rouge-brun et pave.

## Digue de Wimereux : observations 3e passe (rien modelise)
Observe (Street View aout 2017, meme photosphere depuis la plage) : mur bas continu avec une rangee de cabines de plage colorees au sommet sur le tronçon sud ; enrochement (blocs avec algues) en epi et au pied de la falaise a l'extremite nord. Trop flou pour placer escaliers, rampes ou cabines avec fiabilite : NON modelise, a refaire avec une photo plus nette ou depuis la promenade (pas de Street View sur la plage hors photosphere). Idee suivante : cabines de plage = petites boites (~2 x 2 x 2,4 m) sur le haut du mur, extension et couleurs a verifier.

## Reste a faire (par priorite)
1. Facades des halles du port : seule la halle du quai Thurot est documentee (toit). Murs inconnus. Chercher d'autres vues (Street View quai Thurot ancien, Bassin Loubet, quai Gambetta cote halle a maree).
2. Quais : arbres isoles en fosses de granit + bornes noires + piste rouge (quai Gambetta, observe) a transposer sur les quais du jeu (les coordonnees de test du jeu etaient dans le bassin, a recaler).
3. Parcs/jardins/haies des six communes : donnees IGN sans distinction parc/jardin ; envisager arbres d'alignement le long des rues relevees sur Street View.
4. Plages : relief (barres, rides plus marquees), bord du sol en escaliers de 5 m (main.ts protege).

## Alignements d'arbres OSM (fait, 15/12 nuit)
Constat : les donnees OSM des secteurs contiennent 79 `natural=tree_row` (218 segments) que le jeu ne dessinait pas (seuls les 161 arbres isoles `natural=tree` etaient places). `urbanise()` de urbain.ts pose maintenant un arbre tous les 7 m le long de chaque tracé (hors chaussee, hors batiment, pas a moins de 5 m d'un arbre deja la). Interrupteur d'adresse : `&alignements=non` (= avant). Captures : v-alg-av/ap-b.jpg (campagne, -298/4505), v-alg-ap-c.jpg (place a 16/-1110) dans F:\VICE-WORLD-tests\rails-vues. Sauvegarde : urbain.ts.avant-alignements.
Suppose : l'espacement de 7 m (OSM ne le donne pas), essence/taille au hasard deterministe. Non verifie sur Street View rue par rue. Capture a (1887/2057) : secteur non charge a la prise de vue, pas vu.

## Quai Gambetta : arbres relevés sur satellite (fait, 15/12 nuit)
Observe : Google Maps satellite (Airbus/Maxar 2026) a 70 m de zoom au quai Gambetta (centre GPS 50,7262 ; 1,5999 = jeu -286 ; -72) : 4 arbres sur le quai et une rangée de 7 arbres le long du boulevard, plus 4 sur le trottoir est. Positions lues a la main sur l'image (detection automatique par couleur essayee : echec, confond ombres et voitures), 0,1338 m/pixel, precision ~2-3 m. Fichier src/boulogne/arbres-releves.ts (15 arbres), branche dans urbanise() de urbain.ts, `&releves=non` = avant. Captures v-rel-av/ap-q.jpg. Methode reutilisable pour d'autres lieux : capture maps-vue.mjs a 70 m + conversion.
Suppose : taille et essence (arbre generique), fosses de granit et paillis non modelises, aucune comparaison Street View de ce tronçon. Rangee proche d'une haie/massif deja present (se melange).

## Chalutiers : 3 silhouettes (fait, 15/12 nuit)
Avant : un seul modele de chalutier (17 m) decline en couleurs. Maintenant les 70 bateaux du type chalutier se repartissent (tirage fixe selon la position, `silhouette()` dans monuments.ts) : ~moitie grand chalutier existant, ~1/4 petit chalutier cotier de 11 m (timonerie avant, portique en A rouge, tambour, caisses), ~1/4 bateau d'excursion de 14 m (cabine vitree sur toute la longueur, etage de timonerie, coque bleue sombre ; observe sur Street View quai Gambetta 2020 : bateau d'excursion creme a coque bleue). Captures v-sil-ap-a/b.jpg. Sauvegarde : monuments.ts.avant-silhouettes.
Suppose : toutes les cotes et la repartition (non mesurees sur des navires precis) ; pas d'identification de bateaux reels (noms/immatriculations). Voiliers et vedettes inchanges (un modele chacun).

## Parcs de Boulogne-sur-Mer (1re passe, 15/12 nuit)
Liste obtenue dans Google Maps (recherches parc/square/jardin) : Square Bucciali, Jardin Auguste Mariette / Square Mariette-Pacha, Square Pilatre de Rozier, Jardin Valentine Hugo, Jardin des Tintelleries, Jardin de Nausicaa + Square Bayard, Square Georges Griois, Bois Farjon, Jardin ephemere / Jardin de la Basilique / remparts (Haute-Ville : deja couverts par les arbres mesures au laser, non retouches).
Fait (satellite 90 m, lecture a la main, outils F:\VICE-WORLD-tests : maps-liste.mjs, sat2jeu.py, grille.py, releves-parcs.py qui regenere src/boulogne/parcs-releves.ts) :
- Square Mariette-Pacha : 13 arbres lus un par un (rangee le long du boulevard + cote rue Saint-Jean) et la haie taillee.
- Jardin des Tintelleries : 6 grands arbres.
- Square Bucciali (vallon Notre-Dame) : 3 contours de bois + une clairiere de pelouse. Le jeu n'avait qu'un sol sombre et quelques haies ; la canopee est continue sur satellite, donc POSITIONS INTERNES NON RELEVEES : grille de 6 m decalee de facon fixe.
`&releves=non` = avant (tout le lot). Captures v-parc-av/ap-a,b,c.jpg. Sauvegarde : urbain.ts.avant-parcs.
Constats : la detection automatique par couleur ne trouve que les pelouses (deja dans la photo du sol), pas les couronnes. Non fait / non vu : Pilatre de Rozier, Valentine Hugo, Nausicaa/Bayard, Griois, Bois Farjon ; essences (pas de Street View consulte), fosses et paillis, massifs de fleurs, kiosques et pavillons du square Mariette.

Parcs de Boulogne, suite : Jardin de Nausicaa (talus planté du boulevard Sainte-Beuve) : 1 contour de bois (clairiere du mini-golf exclue) + 3 arbres du rond-point. Le jeu avait deja des masses d'arbres a cet endroit (zones IGN) : l'ajout densifie surtout le haut du talus. Captures v-nau-av/ap-n.jpg. Square Georges Griois : cite de logements, 2-3 arbres seulement, rien releve avec fiabilite. Pilatre de Rozier / Valentine Hugo / Bois Farjon : pas encore faits.

## Outreau et Le Portel (1re passe, 15/12 nuit)
Parcs trouves dans Google Maps : Parc du Mont Soleil (Outreau), Square Ansel et Jardin public (Le Portel), Parc de Loisirs de la Falaise, Jardin public d'Outreau (2 epingles).
- Parc du Mont Soleil : 7 bosquets releves en contour sur satellite 130 m (grande pelouse ouverte, chemins deja dans la photo du sol). Le bosquet du bas, aligne sur l'ombre d'arbres visible dans la photo aerienne du jeu, est maintenant plante ; petits bosquets isoles ajoutes. Captures v-ms-av/ap-m.jpg.
- Square Ansel (Le Portel) : 1 contour de bois (canopee continue) + clairiere de pelouse. Captures v-ms-ap-a.jpg (avant = sans bois).
- Jardin public d'Outreau (50,7079 ; 1,5930) : l'epingle tombe sur des logements (residences Provence/Touraine), pas de parc visible : rien fait. Jardin public du Portel (place de l'eglise) : petite place minerale avec pelouses : non traite.
Positions internes des bosquets : grille de 6 m (suppose), comme au square Bucciali.

## Wimereux / Wimille : Jardin de la Baie Saint-Jean (15/12 nuit)
Satellite 130 m : jardin en carres (dans la photo du sol), bastion en ruine, bassin a roseaux, et trois masses boisees (nord-ouest, nord-est entre la route et le jardin, bas-gauche). 3 contours de bois ajoutes (parcs-releves.ts). Captures v-bsj-av/ap-b.jpg. Non fait : le bastion (pas de modele), les carres du jardin (restent un dessin de la photo).
Passes sans rien relever (diffus ou trop petit) : Parc de Loisirs de la Falaise (Le Portel : landes, buissons et lac, deja rendus par les zones IGN), Parc de jeux de Saint-Martin-Boulogne (aire de jeux + jardins ouvriers, arbres epars trop petits pour une lecture fiable), Square Georges Griois (cite). Square de l'Amphitrite (50,7364 ; 1,6009) : capture faite, non lue. Pas encore : Pilatre de Rozier, Valentine Hugo, Bois Farjon, plaine d'Houlouve et vallee du Denacre (Wimille).

## Bois Farjon, Houlouve, Denacre (16/12)
- Pilatre de Rozier et Valentine Hugo : verifies, deja bien plantes par les arbres mesures au laser (Haute-Ville, bord des remparts) : RIEN ajoute (capture v-pil-av-p.jpg).
- Bois Farjon (Boulogne) : 1 grand contour (canopee continue sur satellite 150 m) avec 2 clairieres exclues (pelouse nord-ouest, terrain de sable a l'est). Avant : sol sombre et arbres epars ; apres : bois dense. Captures v-w-av/ap-f.jpg. Limite : les arbres passent aussi sur le chemin du milieu du bois (non exclu).
- Plaine d'Houlouve (Wimille, vallee du Wimereux) : 3 masses boisees (rive nord, rive sud-ouest, bas) en contour ; la rivière n'est pas exclue : a verifier si des arbres tombent dans l'eau (quelques-uns vus pres de l'etang, probablement les anciens). Capture v-w-ap-h.jpg.
- Vallee du Denacre (Wimille, entre l'A16 et la route de Rupembert) : 3 masses boisees (vallee du ruisseau, groupe pres des maisons, bois sud-est). Capture v-w-ap-d.jpg.
Essences : non relevees (Street View non consulte), arbre generique ; hauteurs variees (grille decalee, taille 1,0 a 1,6). Positions internes supposees.

## Wimille : ruisseau d'Honvault et bois de l'avenue de la Colonne (16/12)
- Ruisseau d'Honvault (50,7585 ; 1,6105, vue satellite 200 m) : 3 masses boisees (bois nord, bois du ruisseau, bande le long de la voie ferree) en contour ; la lande/pres alentour reste sans arbres (buissons non reproduits). Capture v-w2-ap-h.jpg.
- Bois de l'avenue de la Colonne / route du Chemin Vert (Parc de jeux de Maps, au pied de la colonne de la Grande Armee) : grand bois nord avec clairiere de pelouse et terrain de sable exclus. Capture v-w2-ap-c.jpg.
- Aire de jeux de Wimereux (digue nord) : plage et esplanade minerales, aucune vegetation a relever.
Meme limites : essences non relevees, positions internes sur grille de 6 m.

## Street View : essences (essai, 16/12)
Square Mariette (Street View sept. 2020, depuis le parking vers l'est, outil F:\VICE-WORLD-tests\maps-pano.mjs, attente 22 s) : rangee d'arbres d'alignement hauts, a houppier ovale et feuillage clair, troncs droits, au pied d'un muret de pierre et de haies basses taillees ; pelouse et grilles derriere. Essence NON identifiee avec certitude (ni tilleul ni platane affirmes) : arbre generique conserve, aucune essence inventee. Les arbres du jeu sont plus petits que ceux-la (hauteur vue ~15 m) : a reprendre si on veut les rangees plus hautes.
Restent a traiter : Saint-Martin-Boulogne (parc de jeux et jardins ouvriers : arbres epars), arbres d'alignement des rues de Wimereux, Outreau et Le Portel (non releves), fosses/paillages/massifs, essences.

## Corrections 16/12 : sentiers et eau (fait)
urbanise() recoit maintenant une fonction « eau » (polygones de ground.water, passee par hd.ts) : les bois, rangees OSM et arbres releves evitent l'eau a 2 m pres, et les bois evitent les sentiers (marge 2,4 m + demi-largeur). hd.ts retire aussi du jeu tout arbre (meme ancien, IGN) dont le pied est dans l'eau. Verifie : Houlouve (riviere et etang degages, 1 arbre au bord de l'etang), Bois Farjon (boucle du chemin du milieu visible ; clairieres nord-ouest et sable est intactes). Captures v-w3/w4-ap-f/h.jpg. Sauvegardes : urbain.ts.avant-eau-chemins, hd.ts.avant-eau. Limite : les houppiers debordent encore un peu sur le chemin vu d'en haut.

## Wimereux : alignements urbains et coteau (16/12)
Satellite 100 a 420 m : les quais Hazebrouck / Alfred Giard et les rues du centre n'ont AUCUN arbre d'alignement visible (quai = stationnement et trottoir) : rien ajoute, rien invente. La vegetation de Wimereux est surtout le coteau boise entre le hameau de la Source et la voie ferree : 3 contours de bois ajoutes (parcs-releves.ts). Capture v-wim-av/ap-w.jpg (la bande sombre a droite de la voie est ancienne). Street View non consulte pour ce coteau (non accessible a pied).

## Outreau (mairie, rue du Biez) et Mariette-Pacha plus haut (16/12)
- Outreau : 7 arbres releves un par un sur satellite 90 m (cour de l'ecole maternelle, devant la mairie, rue du Biez). Pas d'alignement de rue lisible ailleurs a Outreau (rues residentielles, jardins prives : arbres trop petits et epars pour une lecture fiable). Le « jardin public d'Outreau » de Maps est une petite place minerale avec pelouse, a cote de la mairie (non modelisee). Captures v-out-av/ap-o.jpg.
- Mariette-Pacha : Street View (sept. 2020) montre des arbres d'alignement environ deux fois plus hauts que le mur de rempart voisin. Les 9 arbres de la rangee passent a taille 1,6 (~11 m) avec la forme ovale haute du moteur ; les 4 autres a 1,3. Hauteur ESTIMEE (pas mesuree), essence non identifiee. Format ARBRES_PARCS = [x, z, taille?]. Captures v-mar2/3-ap-b.jpg.
Pas encore : Le Portel (alignements), Saint-Martin-Boulogne, fosses/paillages/massifs.

## Le Portel (16/12)
Satellite 110 a 380 m : tissu urbain dense, jardins prives, AUCUN alignement d'arbres lisible dans les rues ni le long du boulevard de la Liberte (pas de rangee, seulement des arbres de jardin trop petits). Rien invente. Ajoute : le bois a l'est du boulevard de la Liberte (flanc ouest du parc du Mont Soleil), 1 contour (parking et aire de jeux exclus). Capture v-por-av/ap-p.jpg. Les dunes/landes du sud-ouest (Cap, route de la Mer) relevent des zones IGN deja rendues.
Pas encore : Saint-Martin-Boulogne (rues), fosses/paillages/massifs.

## Saint-Martin-Boulogne (16/12)
Maison de quartier, ecole maternelle Jacques Prevert et parc de jeux (satellite 90 m, lecture sur agrandissement) : 11 arbres releves un par un (square Isabelle Nacry, entourage du parc de jeux, abords du centre d'action sociale) + 1 petit bois de jardins ouvriers a l'est de l'ecole. Cour de l'ecole, aire de jeux (sols colores), batiments et parkings gardes degages. Aucun alignement invente : les rues voisines n'ont pas de rangees lisibles. Captures v-sm-av/ap-s.jpg. Street View non utilise ici (interieur d'ilot).

## Finitions des espaces verts (16/12)
- Fosses d'arbres du quai Gambetta (reference : Street View 2020, arbres isoles en fosse carree bordee de granit gris avec paillis brun) : les 15 arbres releves du quai ont chacun une fosse de 1,5 m, bordure grise de 12 cm, paillis sombre. Dimensions ESTIMEES (non mesurees). Capture v-fos-ap-q.jpg.
- Massifs fleuris (MASSIFS_PARCS dans parcs-releves.ts, rendu dans urbain.ts) : 2 parterres releves sur satellite au square Mariette-Pacha (bande de 2 m, bordure de pierre claire, touffes de 4 teintes attenuees). Couleurs, essences et hauteurs supposees ; le rendu reste simple (dalle verte et touffes carrees). Captures v-mas-ap-m.jpg et v-mas3-ap-m.jpg.
- Bois : marge des sentiers portee a 3,6 m ; le debordement de houppiers sur le chemin du Bois Farjon reste visible d'en haut (les anciens arbres du jeu, non touches, y contribuent ; capture v-fos-ap-f.jpg).
- Pas fait : bordures et paillages des autres parcs (aucune reference nette trouvee sur satellite), haies taillees autres que Mariette, massifs de Nausicaa/Tintelleries (non vus).

## Halles du port : toits releves batiment par batiment (Capecure, 16/12)
Methode : satellite Google Maps (260 m) du quartier Capecure ; emprises du jeu superposees (halles-sat.py, alignement verifie visuellement) ; teinte mediane d'un carre au centre de chaque batiment de plus de 500 m2 (84 batiments), balance des blancs (la prise de vue tire vers le rose), saturation reduite pour les toits sombres. Table generee src/boulogne/halles-releves.ts (TOITS_PORT, cle 'secteur:indice'), lue par roof() de batiments.ts (toits non tuile seulement ; `&releves=non` = ancien rendu au hasard). Resultat : le long entrepot sombre de la rue Alexandre Adam, les halles claires, le toit bleu de la formation SST, les toits rouille/bordeaux sont maintenant a leur place. Captures v-hal-av-c.jpg / v-hal4-ap-c.jpg.
LIMITES : seule la couleur du toit est relevee (pas les lanternaux ni les sheds en dents de scie visibles sur le satellite) ; les murs/portes/quais NE sont PAS relevés (Street View non fait ici, les 4 styles de facade au hasard restent) ; l'emprise est decalee de quelques metres sur l'image (vue legerement oblique), la teinte vient du centre ; couleurs approximatives (eclairage, ombres, voitures).
Sauvegarde : batiments.ts.avant-toits-port.
Street View (juin 2025, rue Albert Lavocat, Capecure) : les halles de mareyeurs ont un rez-de-chaussee a grands rideaux metalliques gris (~6 m de large, quelques portes sectionnelles blanches), un etage-bureaux a bandes de fenetres et un bardage nervure bleu/brun, certaines facades bleu marine avec enseigne, d'autres blanches. Applique : bardage bleu patine sur 5 batiments a l'ouest de la rue Albert Lavocat (MURS_PORT dans batiments.ts : 1200_14140 indices 58 a 62). ATTENTION : releve PAR BLOC (identification par position, pas d'adresse dans OSM), pas verifie batiment par batiment ; portes et fenetres restent celles des styles au hasard, les rideaux gris, l'enseigne, le bandeau brun et les facades blanches de l'autre cote ne sont pas reproduits. Captures v-mur4-r.jpg / v-mur4av-r.jpg.

## Cabines de plage de Wimereux (16/12) : AUCUNE reference trouvee, rien place
Recherche Maps « cabines de plage Wimereux » : seul resultat « Cabines de Plage » = Berck (50,479 ; 1,576), hors zone. Satellite 130 m de la digue (Av. Calain / rue Notre-Dame) : promenade dallee, bancs, aucun alignement de cabines au sommet. Street View Digue de Wimereux (fev. 2023, regard nord) : digue, brise-lames en enrochements, promenade, villas ; aucune cabine. Vu au passage (non place, position non relevee) : un petit kiosque octogonal a toit bleu sur la promenade, cote nord. Captures sat-cab1.jpg, sv-cab1.jpg (dossier tests). A refaire si une photo datee des cabines est fournie.
Missions 3 et 4 (quartiers generiques, trottoirs, bordures, eclairage, mobilier) : NON commencees cette session.

## Capecure : facades individuelles (16/12, suite)
Remplace le bardage « par bloc » : table FACADES_PORT (batiments.ts), UN batiment a la fois, d'apres 6 vues Street View (juin 2025) prises a 3 points de la rue Albert Lavocat (sv-lav-planche.jpg). Batiments documentes (identifies par leur position face au point de vue, +-5 m, pas d'adresse dans OSM) :
- 1200_14140:62 Alprech Filets : bardage bleu marine, bande de fenetres a l'etage, rideaux rouille 5 m, soubassement bleu.
- 1200_14140:58 halle a bardage bleu, deux grands rideaux gris 6,5 x 5 m.
- 1201_14140:73 beton use a deux niveaux, bande de fenetres.
- 1201_14140:80 Regal Maree : bardage creme, bandeau bleu, rideau rouille (enseigne non reproduite).
- 1200_14140:70 gris peint, portail sombre ; 1200_14140:49 et :52 beton blanc.
Vu dans le jeu (v-fac5-r.jpg : halle bleue a deux grands rideaux gris puis halle marine). NON verifie au niveau de la rue : la camera de test tombe dans les murs (rues etroites), seule la vue oblique a 20 m a ete controlee.
NON fait : enseignes (pas de texte dessine), bureaux a l'etage distincts, sheds en dents de scie, lanternaux releves, quais de chargement, facades de la rue Alexandre Adam / Georges Honore / Louis Fontaine (non photographiees). Les autres halles gardent le style au hasard.

## Kiosque et cabines de Wimereux (16/12, 2e passe) : position NON confirmee, rien place
Street View (fev. 2023 et mars 2022) : un kiosque octogonal a toit bleu-vert (pavillon de promenade) est visible au nord-est de l'entree de digue (50,7673 ; 1,6061), vers le cap 35-46 deg, a ~60-80 m (estime a vue d'apres sa largeur apparente, +-30 %). Aucun satellite (130, 70 et 60 m) ne montre de toit bleu octogonal net : la position ne peut pas etre confirmee a quelques metres. Pour le placer : un Street View pris depuis le nord (promenade au niveau de la rue Capitaine Ferber) ou une vue satellite a 40 m centree vers 50,7679 ; 1,6066. Les petites structures alignees vues sur le satellite (50,769 ; 1,6066) ne sont pas des cabines : Street View montre des bancs de beton blanc, des bornes de granit et un pilier blanc a calotte bleue. Captures : sv-kio1/2/3.jpg, sat-kio.jpg, sat-kio2.jpg (dossier tests).
Rien de nouveau dans le jeu pour cette etape.

## Cabines de plage de Wimereux : TROUVEES et placees (16/12)
CORRECTION de la note precedente (« aucune cabine ») : elles sont saisonnieres. Street View juillet 2014 (pano 50,7691808 ; 1,6064878, cap 160-180) montre une rangee de cabines blanches a montants/encadrement bleu et portes a panneaux, collees aux facades du cote est de la promenade, nommees (« Le Voilier »...), ~2 m de large. Satellite 60 m (centre 50,7690 ; 1,6066) : 13 ombres regulieres (pas 4,4 m) sur 52 m le long de la promenade, relevees par profil de luminance (positions = cabines-releves.ts, genere ; lat/lon ~ 50,7689 ; 1,6065). Rendu : urbain.ts, cabine 2,4 x 1,9 x 2,2 m blanche, toit, 2 montants bleus, bandeau bleu, panneau de porte, face a la mer. Captures v-cab-av/ap-k.jpg. `&releves=non` = sans cabines.
LIMITES : la rangee continue au sud sur Street View (≥ 25 cabines), seules 13 sont relevees (le satellite ne montre pas les autres) ; le pas de 4,4 m vient des ombres et peut cacher des cabines contigues ; dimensions estimees ; chaque cabine est identique (couleurs, noms et dessins des portes non reproduits) ; 2014 vs satellite recent : la rangee a pu changer.
Kiosque : toujours NON confirme. Les panos exacts (entree de digue 50,7676495 ; 1,606377 et nord 50,7691808 ; 1,6064878) ne le montrent pas de facon mesurable depuis le nord (cap 160-180). Reste a trouver une prise de vue le montrant de face depuis la promenade a mi-digue.

## Promenade de Wimereux : cabines completees, mobilier NON place (16/12)
Cabines : 22 (13 troncon nord + 9 troncon sud, satellite 60 m centre 50,7681 ; 1,6066, ombres lues par profil de luminance). Le troncon sud est MOINS net (pas irregulier 3,4 m, 2 ombres manquantes vers y=345-370) ; trou de ~25 m non releve entre les deux troncons (satellite coupe/flou) : laisse vide, la rangee reelle y est probablement continue. Generateur : F:/VICE-WORLD-tests/cabines-gen.py. Capture v-cab2-ap-k.jpg.
Bornes de granit, bancs de beton blanc, piliers blancs a calotte bleue : NON places. Satellite 40 m (sat-pr1/pr2.jpg) trop flou pour les distinguer (seules des taches d'ombres) ; Street View ne donne qu'une distance estimee a vue (+-30 %), ce qui est refuse par la consigne. Pour les placer il faut au moins 2 Street View exacts (positions du pano lues dans l'URL) montrant le meme objet, ou une vue satellite plus nette.
Escaliers/acces a la digue : non releves cette session.

## Rue Nationale (Boulogne), secteur 1 de la methode rue par rue (16/12)
Reference : Street View juillet 2021, pano EXACT 50,7198752 ; 1,61471 (jeu 749,7 ; 650,7), caps 20 (face nord) et 200 (face sud). Identification par cap + distance + hauteur (3 etages ~10 m) ; les 3 immeubles du sud s'alignent a <= 5 deg :
- 1203_14140:731 immeuble rose, trois garages au rez-de-chaussee (cap 197 contre 193 sur la photo).
- 1203_14140:726 immeuble jaune pale a magasin (218 contre 214).
- 1203_14140:725 immeuble gris-brun (234 contre 236).
Face nord (moins verifiee, caps 352/16/49 contre 353/23/52 ; non controlee visuellement dans le jeu) : 1203_14140:639 crepi gris-brun, 1204_14140:19 crepi gris, 1204_14140:56 facade blanche d'auto-ecole.
Modifications : matiere « enduit » forcee (au lieu de brique) + couleur relevee (table FACADES_PORT, champ mat) ; la couleur est corrigee de moitie pour la lumiere du jeu (lightComp : le jeu rend rouge/vert plus sombres que le bleu a l'ombre ; compromis ombre/soleil, luminosite d'ensemble reduite). ENSEIGNE : OSM place « WebDealAuto » (730,6 ; 663,4) un immeuble trop loin ; Street View la montre sur l'immeuble jaune ; correction POI_CORRIGES dans urbain.ts (735 ; 669). Captures v-nat-av-s.jpg (avant), v-nat6-ap-s.jpg (apres).
LIMITES : le jaune est rendu olive par l'eclairage (R sature) ; luminosite plus basse que la photo ; ouvertures, balcons, volets de ces immeubles inchanges (le jeu garde ses fenetres generiques : les vraies ont des encadrements blancs, des balcons a garde-corps noirs et rideaux metalliques, partiellement presents par hasard) ; le restaurant « Au Royal » (OSM : La Turquoise) n'est pas corrige ; le cote nord n'a pas ete controle sur capture comparable (camera trop proche).

## Rue Nationale : finalisation du cote sud (16/12, suite)
- Couleurs calees par comparaison cote a cote avec la photo (compare-nat.py, cmp-nat.jpg) : le jeu plafonne a ~0,6 de luminosite a l'ombre (rouge 0,6, vert 0,7, bleu 0,88) ; teintes de jeu fixees directement (champ exact) : 731 rose poudre #ffac87, 726 jaune moutarde #ffcd73 (plus d'olive-vert), 725 taupe #d8ab77. Luminosite d'ensemble plus basse que la photo (limite de l'eclairage du jeu).
- Details documentes (Street View) : trois niveaux (floors 3), fenetres larges (rose 2,4 x 1,3 m cadre sombre ; jaune 2,2 x 1,4 ; gris-brun 2,0 x 1,4), travees mesurees sur la photo (rose ~4,6 m, jaune ~6 m, gris-brun ~4,6 m). Nouveaux champs FACADES_PORT : floors, frame, bay, win.
- NON reproduits : balcons a garde-corps noirs, rideaux metalliques du rez-de-chaussee rose (le jeu y met une grande vitrine/porte generique, pas les 3 garages), volets, vitrines reelles. La couleur de facade s'applique a TOUS les murs du batiment (arriere et cotes non photographies).
- Cote nord (639, 1204:19, 1204:56) : RETIRE. Impossible a confirmer sur une capture comparable (la camera de test ne permet pas de reproduire le champ de la photo Street View), donc la regle « jamais de modification si identification incertaine » s'applique. Photo de reference gardee : sv-nat-20.jpg.
- « Au Royal » (OSM : La Turquoise, 724,3 ; 660,2) : NON corrige. Sur la photo il est au rez-de-chaussee du batiment gris-brun (cap ~236-244 deg) mais le point OSM est au cap 249 (bat. 724, a droite) : identification et nom ambigus.
- WebDealAuto : reste sur l'immeuble jaune (visible dans v-nat12-ap-s.jpg).
Captures : v-nat-av-s.jpg (avant), v-nat12-ap-s.jpg (apres, sud rapproche), v-fin-g.jpg / v-finav-g.jpg (vue d'ensemble arriere). Cote nord rapproche : non fourni (cf. ci-dessus).
Prochain secteur : voisinage immediat (rue Nationale cote est/ouest) a documenter avec un nouveau pano exact.

## Giratoire Gayole / rue de Brequerecque (16/12, secteur 2 autour de la rue Nationale)
- Pano exact : 50,7197646 ; 1,6151864 = jeu (783,1 ; 663,6). Photos : sv-bq-*.jpg (planche), sv-bq-z318.jpg et sv-bq-z345.jpg (champ vertical 40 deg, a comparer avec &fov=40 dans le jeu). Outil de comparaison : cmp-bq3.jpg (avant) et cmp-bq4.jpg (apres).
- Maison d'angle 1204_14140:55 (cap 332-334 deg, 23 m, 5 x 5 m) IDENTIFIEE : creppi gris-bleu (rendu 110,109,122 contre 108,112,124 sur la photo), pignon sud avec panneau publicitaire violet (« escape game », 2,4 x 2,8 m, pose a 2,5 m du sol). Nouveaux champs FACADES_PORT : roof, panel (mur repere par sa position). Fenetres des etages supprimees sur le mur du panneau.
- Limites : le pignon est plus sombre dans le jeu que sur la photo (direction de la lumiere differente) ; le toit reste rouge (la texture de tuile ne peut pas devenir orange) ; le texte du panneau n'est pas reproduit ; l'annexe a toit orange a droite et les maisons suivantes de la rue ne sont pas traitees.
- NON modifie : 1204_14140:187 (immeuble CAPVIE au pignon aveugle) car l'emprise OSM fusionne le grand pignon (16 m) et des annexes basses : le jeu monte tout a 16 m avec des fenetres ; le corriger demande de redecouper l'emprise. La maison verte a volets (57/66, cap ~305) et le pignon blanc a bardage ne correspondent pas en hauteur : laisses intacts.
- Outils : la camera du jeu accepte &fov=<degres vertical> ; Street View : le parametre « y » de l'URL est le champ VERTICAL (75y = 117 deg en largeur).

## Rue de la Porte Gayole (16/12, secteur 3 autour de la rue Nationale)
- Pano exact Street View (juin 2025) : 50,7200175 ; 1,6152068 = jeu (785,08 ; 635,46), cap 340 deg, champ vertical 60 (jeu : &fov=60). Photo : sv-r2-340.jpg ; avant : cmp-r2.jpg ; apres : cmp-r5.jpg (photo a gauche, jeu a droite).
- Identification verifiee par les angles des aretes de facade (OSM) contre la photo : 1204_14140:54 = maison ocre (296-318 deg, 3,5 m de large), :58 = maison taupe (318-332 deg, 3,4 m), :59 = maison de brique a balcon (332-345 deg, 5,3 m). L'abribus du jeu est au meme endroit que celui de la photo.
- Reproduit (documente sur la photo) : 3 etages, deux travees pour les maisons etroites (fenetre + porte au rez-de-chaussee), sans volets, porte brun-rouge (54), porte blanche (58), porte verte (59), soubassement de brique brun a l'ocre, balcon a garde-corps au 1er etage de la maison de brique uniquement, balcons aleatoires supprimes sur 54 et 58. Nouveaux champs FACADES_PORT : shutters, doorColor, doorBay, balcony (null = aucun), plinth.
- Ecarts restants : ocre rendu plus brun/sombre que sur la photo (eclairage du jeu) ; brique rendue en aplat (pas de motif de briques) ; le rez-de-chaussee de la maison de brique n'a pas le garage a volets gris ; encadrements en pierre des fenetres, soupiraux, boites aux lettres, corniches et lucarnes NON reproduits ; le cote de la porte (gauche/droite) n'est pas verifie travee par travee ; les maisons suivantes (60 a 63) et la face est de la rue ne sont pas traitees.
- Verifie seulement par captures sans fenetre (rails-vue.mjs) ; rien teste dans le jeu reel a la main.

## Chantier routes et ponts (16/12, nuit) : recensement et pont Marguet
- Recensement : F:\VICE-WORLD-tests\ponts-inventaire.py -> ponts-inventaire.json : 195 tronçons en niveau > 0 regroupés en 135 ouvrages (certains sont des sentiers, bretelles ou ronds-points marqués niveau 1 par la donnée). Les ponts SUR LA VOIE FERRÉE sont déjà reconstruits (docs/RAILS-INVENTAIRE.md sections 29-34). Les ponts AU-DESSUS DE L'EAU ou de routes n'avaient AUCUN habillage : tablier = ruban nu.
- Premier ouvrage : pont Marguet (Boulogne, secteur 1202_14140, tronçon 22, largeur 9 m, tablier ~8,1 m). Références : satellite Google 18z (sat-p1.png) ET Street View juin 2025 au niveau du tablier, pano exact 50,7230962 ; 1,6006616 = jeu (-237,7 ; 274,3), 4 directions (sv-m-*.jpg, planche sv-m-planche.jpg). Dans le jeu : captures à 1,7 m du tablier, mêmes 4 directions, &fov=75.
- Observé sur Street View : deux voies à axe pointillé, trottoir surélevé de chaque côté, garde-corps noir à lisses et grillage (hauteur ~1,1 m), lampadaires de fonte noirs des deux côtés, grosse conduite sous le garde-corps sud, pylône haubané et auvents de ponton à côté. Dans le jeu AVANT : dalle d'asphalte nue, aucun trottoir, aucun garde-corps, aucune lampe, tablier sans épaisseur (cmp-mg.jpg).
- Fait : nouveau module src/boulogne/ponts-routiers.ts (table PONTS, &ponts=non pour l'ancien rendu) ; rues.ts : habillerPont() (fascia de 60 cm sous le tablier, trottoirs surélevés de 1,5 m, garde-corps à 3 lisses, barreaux et poteaux tous les 1,5 m, segments de 1,5 m) ; urbain.ts : vraies lampes du jeu (halo de nuit) tous les 22 m, un côté puis l'autre, hors rampes. Captures : cmp-mg2.jpg, cmp-mg3.jpg (jour), cmp-mn2.jpg (nuit), cmp-m12.jpg (vue d'ensemble avant/après).
- Nuit (23 h) vérifiée : le tablier est éclairé par les halos, marquages blancs, garde-corps et trottoir lisibles ; avant : tablier noir sans lampe.
- NON fait / écarts : la conduite sous le garde-corps, le pylône haubané, les auvents, l'ornement des lampadaires de fonte (lampe du jeu générique) ; largeurs de trottoir et espacements de lampes estimés sur les photos (pas de plan) ; les rampes d'accès de la donnée (altitude 5 m aux extrémités, pente > 15 %) ne sont pas habillées ; les blocs de pierre irréguliers des quais aux deux bouts du pont restent à reprendre ; le tablier n'a pas de dessous détaillé (vue sous le pont non faite, Street View n'y passe pas).
- Vérifié par captures sans fenêtre uniquement (jour et nuit) ; PAS testé : conduite sur le pont, collisions du garde-corps, images par seconde, pluie.
- Prochains ouvrages candidats (inventaire) : (-164,472) L193 w9 ; (-547,855) L425 w12 ; (121,1277) L213 ; (-117,1346) ; pont de l'Entente Cordiale (sud du bassin).

## Chantier routes et ponts : pont de l'Entente Cordiale (16/12, nuit, suite)
- Site : Boulogne, sud du bassin Napoléon, secteur 1202_14140, tronçon 21 (chaussée 9 m, sens unique, niveau 1) + sentier 132 (4 m, côté nord). Street View juin 2025, pano exact 50,721329 ; 1,601768 = jeu (-162,9 ; 472,6), 4 directions (sv-e-planche.jpg) ; dans le jeu : captures à 1,7 m du tablier (sol 6,45), cmp-eg.jpg (avant), cmp-eg2.jpg (après), cmp-egn.jpg (nuit).
- Observé : pont large à plusieurs voies avec flèches et lignes blanches, côté nord = bande rouge piétons-cycles avec bordure en pierre grise et garde-corps argenté à lisses horizontales, lampadaires noirs à bannières ; côté sud = chaussée jusqu'à l'auvent de ponton. AVANT dans le jeu : sentier de gravier, eau visible au bord, aucun garde-corps, aucune lampe, rien sur le côté sud.
- Fait : PONTS['1202_14140:132'] (côté nord seulement : option `cotes`, trottoir 0) = garde-corps argenté + fascia + lampes du jeu tous les 25 m ; releves-routes.ts : bande rouge sur le tronçon 132 ('rouge', relevé Street View). Nuit : lampes allumées, marquages visibles.
- NON fait / écarts : la largeur réelle de la chaussée (4 voies ?) n'est pas dans la donnée (9 m à sens unique) : NON modifiée, pas de plan ; le côté sud (chaussée jusqu'à l'auvent), les bannières, la forme des lampadaires, le dessous et les culées ne sont pas reproduits ; chaussée centrale sombre la nuit (lampes d'un seul côté).
- Vérifié par captures sans fenêtre (jour et nuit) ; non testé : conduite, collisions du garde-corps.

## Chantier routes et ponts : viaduc Jean Jaures (16/12, nuit, suite 2)
- Site : Boulogne, secteur 1201_14139, tronçons 17 (12 m) et 7 (7 m, accès nord). Street View juin 2025, pano exact 50,7178489 ; 1,5964607 = jeu (-545,2 ; 853,7), tablier a 14 m (sol 6,2 m dessous), sv-f-planche.jpg. Dans le jeu : captures a 9,5 m du sol (= sur le tablier) : cmp-fg.jpg (avant : camera sous le viaduc, tablier = dalle noire sans garde-corps ni lampe), cmp-fg2.jpg (apres, 4 directions), cmp-fgn.jpg (nuit + dessous).
- Observe : garde-corps galvanise a barreaux des deux cotes, bande de rive rouge (~2 m) de chaque cote, lignes blanches, grands lampadaires, entrepots le long du viaduc.
- Fait : PONTS['1201_14139:17'] et ['1201_14139:7'] (garde-corps clair a 4 lisses et barreaux, fascia de 90 cm, bandes de rive rouges 2 m en nouvelle option `bande`, lampes du jeu tous les 30 m). Nuit : lampes et marquages visibles.
- NON fait / ecarts : le reste de l'ouvrage (troncons 95, 105, bretelles de 3 m) ; piles et culees (aucune vue du dessous exploitable) ; le dessous reste tres sombre (boite de fascia peu eclairee) ; densite des barreaux et forme des lampadaires estimees ; largeur de bande 2 m estimee.
- Verifie par captures sans fenetre uniquement.

## Chantier routes et ponts : viaduc Jean-Jacques Rousseau (16/12, nuit, suite 3)
- Site : Boulogne, au-dessus de la Liane, secteur 1202_14138, tronçon 10 (213 m, 6 m dans la donnée, niveau 1). Street View juin 2025, pano exact 50,7141406 ; 1,6060239 = jeu (124 ; 1278,9), tablier à 12,3 m, sv-g-planche.jpg ; satellite 20z (sat-g.png) : largeur du tablier mesurée ~14 m (échelle 10 m = 135 px), axe de la donnée cohérent avec l'axe réel (écart < 1 m).
- Observé : 4 voies, balustrade de béton beige à barreaux des deux côtés, trottoir surélevé séparé de la chaussée par des blocs de béton, grands lampadaires sombres. AVANT : ruban de 6 m, caméra au bord, pas de garde-corps ni de lampe (cmp-gg.jpg).
- Fait : nouvelle option `largeur` (PONTS) qui élargit la chaussée elle-même (marquages et collisions suivent : rues.ts, streetNetwork) ; PONTS['1202_14138:10'] : largeur 14 m, trottoirs de 1,8 m, balustrade beige, fascia 90 cm, lampes tous les 28 m ; barreaux plus denses pour tous les ponts (5 par segment de 1,5 m). Captures : cmp-gg2.jpg, cmp-gg3.jpg (jour et nuit).
- NON fait / écarts : les blocs de béton entre chaussée et trottoir, les pilastres de la balustrade, la forme des lampadaires, la bande centrale hachurée, les piles et culées (aucune vue du dessous) ; la largeur de 14 m est une mesure satellite à ±1 m, pas un plan.
- Vérifié par captures sans fenêtre (jour et nuit) ; non testé : conduite sur le tablier élargi, collisions.
- Suite ouest du viaduc Rousseau (16/12) : tronçons 18 et 9 du même secteur (1202_14138) habillés avec le même profil (14 m, balustrade beige, trottoirs, lampes). Street View : pano 50,7134853 ; 1,6026872 = jeu (-113,4 ; 1347,7), mêmes caractéristiques (sv-h-planche.jpg). Captures : cmp-hh.jpg (sur le tablier), v-hh2-t.jpg (vue de haut : tablier droit, habillage continu, rond-point en dessous). Nuit non refaite (même réglage que le tronçon 10).

## Chantier routes et ponts : pont de la N1 sur la Liane, Outreau (16/12, nuit, suite 4)
- Site : secteur 1203_14136, tronçons 21 (nord) et 31 (sud), deux chaussées séparées de 7 m, tablier à 8,2 m. Street View juin 2025, pano exact 50,7024212 ; 1,6101977 = jeu (396,2 ; 2589,9) (sv-i-planche.jpg). Dans le jeu : cmp-ii.jpg (avant avec &ponts=non en haut, après en bas), cmp-ii2.jpg (jour et nuit).
- Observé : balustrade crème à barreaux des deux côtés de chaque chaussée, trottoir de pavés rouges, lampadaires verts, marquage « N1 » au sol. AVANT : rubans nus, aucun garde-corps, aucune lampe.
- Fait : PONTS['1203_14136:21'] et ['…:31'] : balustrade crème (1,05 m), trottoirs de 1,3 m en brique foncée, fascia 90 cm, lampes du jeu tous les 30 m.
- NON fait / écarts : lampadaires verts (lampe du jeu générique), marquage « N1 » peint, pavés de brique (aplat), espace entre les deux chaussées, piles (la Liane passe dessous, aucune vue du dessous) ; nuit : tablier très sombre près de la caméra (lampes espacées de 30 m, une seule éclaire au loin) ; largeurs de trottoir estimées.
- Vérifié par captures sans fenêtre (jour et nuit) ; non testé : conduite, collisions.

## Chantier routes et ponts : rampe de la rue du Petit Port, Le Portel (16/12, nuit, suite 5)
- Site : secteur 1198_14139, tronçons 3 et 5 (niveau 1, 12 et 20 m) + tronçons 1 et 4 (niveau 0, remblai de la rampe, y 13 à 14 m). Street View juin 2025, pano exact 50,7159067 ; 1,5756359 = jeu (-2022,3 ; 1043,7) (sv-j-planche.jpg). Dans le jeu : cmp-jj.jpg (avant), cmp-jj2.jpg (après).
- Observé : rampe en béton gris clair avec glissières métalliques galvanisées des deux côtés et large accotement de béton. AVANT : aucune glissière, aucun lampadaire sur la rampe.
- Fait : option `glissiere` (lisse en tôle + poteaux) ; PONTS['1198_14139:3', ':5', ':1', ':4'] ; rues.ts : une route de niveau 0 est habillée seulement si elle est listée (fascia 0).
- NON fait / écarts : l'accotement de béton, la nature réelle de l'ouvrage (la donnée est découpée en tronçons de niveau 1 de 12 et 20 m, la structure réelle n'est pas établie), les lampadaires de la rampe, le dessous ; les glissières suivent la pente par marches (boîtes à plat) ; le mur gris visible derrière la glissière (au sud) existait déjà, non identifié ; nuit non vérifiée pour ce site.
- Vérifié par captures sans fenêtre (jour seulement).

## Chantier routes et ponts : bretelle de la N416, Saint-Léonard (16/12, nuit, suite 6)
- Site : secteur 1203_14135, tronçons 11 et 30 (5 m, niveau 1, y 27 m). Street View juin 2025, pano exact 50,6989571 ; 1,6133601 = jeu (613,2 ; 2979,8) (sv-k-planche.jpg). Avant/après : cmp-kk.jpg (haut : &ponts=non, bas : avec habillage).
- Observé : muret de béton bas (~0,8 m) de chaque côté de la bretelle ; écran anti-bruit (panneaux gris sur poteaux blancs) à l'est ; lampadaires verts.
- Fait : option `mur` (muret plein de 0,8 m, 30 cm d'épaisseur) ; PONTS['1203_14135:11'] et [':30'].
- NON fait : l'écran anti-bruit, le reste de la bretelle (les tronçons habillés ne font que 15 à 20 m), le dessous ; jour seulement, nuit non vérifiée.

## Chantier routes et ponts : boulevard de la Liberté sur la rue Saint-Michel, Outreau (16/12, nuit, suite 7)

- Source : Street View juin 2025 (pano 50,699787 ; 1,579715) et satellite 20z. Pont D236E2 de 16 m : chaussée ~7 m (donnée : 5,5 m), trottoirs gris ~1,5 m avec bordure, garde-corps à barreaux fins vert-olive, glissière galvanisée côté est.
- Fait : entrée `1198_14135:22` dans `ponts-routiers.ts` (largeur 7, trottoir 1,5, garde-corps olive 1,1 m, lampes). Avant/après `&ponts=non` en captures sans fenêtre ; nuit 23 h vue : tablier sombre entre les lampes, marquage blanc visible.
- Non fait : bandes rouges d'avertissement des bords de chaussée, dessous (rue Saint-Michel, mur), glissière galvanisée côté est. Rien testé à la main en jeu.

## Chantier routes et ponts : boulevard Jean Jaurès au-dessus de la rue Maryse Bastié, Boulogne (16/12, nuit, suite 8)

- Source : Street View juin 2025 (pano 50,71698 ; 1,592926), satellite 19z. Tronçon `1200_14139:70` (24 m, niveau 1) : bandes de rive rouges (piste cyclable), balustrade métallique à barreaux gris clair sur muret de béton, trottoir gris étroit.
- Fait : entrée dans `ponts-routiers.ts` (bande rouge 2,2 m, garde-corps 1,1 m, lampes). Le seuil de pente de l'habillage passe de 15 % à 22 % dans `rues.ts` (la rampe d'accès du viaduc fait ~16 % et laissait des trous). Captures jour et nuit sans fenêtre.
- Non fait : une seule bande rouge très large côté sud-ouest (on en met deux de 2,2 m), bollards, trottoir gris côté nord-est, dessous. Les bandes sont un peu décalées dans la courbe. Rien testé à la main en jeu.
