# Sources et recherches complémentaires (agent 10, 10/12/2026)

Règle : URL et métadonnées seulement, aucune image tierce dans git. Aucune façade modifiée dans cette passe, aucun statut changé (164 vérifiées, 74 documentées, 246 reconstituées, 27 non rattachables, 8 à corriger).

## Sources réellement ouvertes

### S1 - Commons, « Boulogne-sur-Mer, the Rue Auguste d'Hautefeuille.JPG »
- URL : https://commons.wikimedia.org/wiki/File:Boulogne-sur-Mer,_the_Rue_Auguste_d%27Hautefeuille.JPG
- Auteur Dguendel (travail personnel), prise de vue 2017-09-03, position GPS annoncée 50.724878 / 1.615253 = jeu (797,8 ; 93,9).
- Image ouverte (version réduite, local seulement). Vue d'une ruelle pavée : à droite une façade en pierre gris-beige, 3 niveaux, 2 travées, bandeau entre étages, lanterne en fer forgé, 2 rideaux bois bruns au rez ; à gauche mur de jardin couvert de vigne vierge ; au fond maisons en moellon à volets blancs.
- Bâtiment visé : 165 (secteur 1204_14141, rue d'Hautefeuille n° 4 probable) ou 172 (déjà vérifié), voisins immédiats. Attribution : INCERTAINE. Le GPS de Commons est celui de l'appareil sans cap ; depuis ce point, les captures du jeu (zqa10-h-0..3, locales, non versionnées) montrent un angle de rue sans trancher entre 165 et 172.
- Comparaison photo/jeu : couleur (pierre grise ici, crème dans le jeu) et nombre de travées (2) cohérents avec la fiche 165 ; rideaux bruns (2017) contre baie noire (Street View 2025) : même rez possible, transformé entre 2017 et 2025 (non prouvé).
- Modification : AUCUNE (ressemblance approximative, pas de « vérifié »). 165 reste « à corriger » (baie noire non rendue par le moteur).

### S2 - Commons, recherche géographique (API geosearch, rayon 1 km autour de la Haute-Ville)
- 377 fichiers géolocalisés listés (titres et coordonnées lues). Autour des 8 bâtiments à corriger, aucun fichier à moins de 70 m qui montre une façade de rue :
  - 394 (rue de Pressy) : seulement la basilique/cathédrale (27 m et plus). Rien sur la rue de Pressy.
  - 845 / 869 (rue de la Providence) : « Beffroi de Boulogne », « Rue de Lille und die Kathedrale », « Old Town - panoramio » (rue de Lille). Rien sur la Providence.
  - 637 / 644 / 214 (rue Saint-Martin) : « the Rue de l'Oratoire » (36 m), château, rue de Bernet. Rien sur la rue Saint-Martin.
  - 570 (impasse de la rue de Lille) : séries « Rue de Lille - View ... Dome » (11 à 46 m), « Vieux centre de Boulogne - panoramio (6) » (21 m). Ouvert « panoramio (6) » (2015-10-23, ekstijn, CC BY-SA 3.0) : détail de toit/grille en fer forgé, pas de façade exploitable ; les vues du dôme montrent la basilique, pas l'impasse. Aucun lien sûr avec 570.
- Catégories Commons ouvertes : Boulogne-sur-Mer (27 sous-catégories), Streets and squares in Boulogne-sur-Mer (7 sous-catégories, 30 fichiers : seule la rue d'Hautefeuille concerne nos cibles), Buildings in Boulogne-sur-Mer. Aucune catégorie « rue de Pressy », « Providence », « Saint-Martin » n'existe.

## Sources tentées sans résultat
- Inventaire Hauts-de-France (PDF d'illustrations, dossiers rue de Pressy n° 2 et 7, rue de la Providence n° 13, 16-18, 25, rue Saint-Martin n° 34, rue d'Hautefeuille n° 4-6-8) : trouvés par la recherche web, mais le contenu est bloqué par une vérification anti-robot (page « Vérification de la connexion ») : NON lus. Droits : reproduction soumise à autorisation.
- Google Maps / Street View historiques : non ré-ouverts dans cette passe. Le navigateur caché a servi seulement aux captures du jeu. Les anciens panoramas (2008-2019) restent à explorer avec pano3.mjs en y ajoutant le paramètre de date, non fait.
- Photos de commerces, associations, agences immobilières : recherche web générique non lancée par adresse (aucun nom de commerce connu sur les 8 cibles). Non fait.
- Page tourisme de la ville : aucune page par bâtiment (déjà constaté par l'agent 8).

## Bilan par bâtiment à corriger
| Bâtiment | Nouvelle source | Résultat |
|---|---|---|
| 165 | S1 (2017) | attribution incertaine, rien modifié |
| 394, 845, 869, 637, 644, 214, 570 | aucune | statut inchangé |
| 74 documentées, 246 reconstituées | non reprises rue par rue | inchangé |

## Corrections de moteur
Aucune faite dans cette passe (dents de scie 845/869, garages 394/637, baie noire 165 restent notés dans REPRISE-FACADES.md).

# Passe de l'agent 11 (10/12/2026)

## Anciens panoramas Street View datés (réellement ouverts)
Méthode : Google Maps, panorama à la position de la fiche, lien « Voir plus de dates », clic sur chaque date (script local F:\VICE-WORLD-tests\place2\zqh2.mjs ; captures locales place2\zqh-p<indice>-<date>.jpg et planches zqhs-<indice>.jpg, non versionnées, aucune image tierce dans git). Provenance : Google Street View, dates lues dans l'interface.
| Bâtiment | Secteur | Dates trouvées | Ce que les anciennes dates apportent | Attribution |
|---|---|---|---|---|
| 394 (1 rue de Pressy) | 1203 | 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2023, 2025 | même grande porte de garage blanche, mêmes volets blancs ; rien de nouveau (10 dates ouvertes, 1 planche non relue en détail) | certaine (même adresse, même cap) |
| 845 (rue de la Providence 18/9) | 1203 | 2013, 2014, 2015, 2017, 2018 | façade blanche à panneaux en arc, volets bleu vif, soubassement anthracite : confirme la fiche, aucune nouvelle information | probable |
| 869 | 1203 | une seule date proposée | rien | - |
| 570 (11 impasse de la rue de Lille) | 1204 | 2013, 2025 | 2013 : même grande porte brune cintrée, garage blanc à gauche, 2 fenêtres à volets roulants sur moellon ; confirme la photo, le problème d'emprise IGN reste | probable |
| 637 (48 rue Saint-Martin) | 1204 | 2013, 2014, 2018, 2019, 2020, 2025 | garages blancs à panneaux, enduit crème à joints, moellon à droite : confirme la fiche, aucune date sans voiture meilleure | certaine |
| 165 (2 rue Auguste d'Hautefeuille d'après Google) | 1204 | 2013, 2014, 2020, 2025 | 2013 et 2014 : rideau métallique brun écaillé dans un encadrement de pierre, mur gris à faux joints ; 2020 et 2025 : même mur gris, à ce cap on ne voit plus le rideau | voir ci-dessous |
| 644 (48 rue Saint-Martin) | 1204 | 2013, 2014, 2018, 2019, 2025 | moellon, fenêtre à cadre brun arrondi, bâtiment voisin à encadrements blancs : même description que la fiche | probable |
| 214 | 1204 | 2013, 2014, 2018, 2019, 2025 | 2013 et 2014 : rez avec vitrine de boutique (articles visibles derrière la vitre), volets blancs, enduit gris ; 2019 et 2025 : volets fermés | probable |
Les 74 façades « documentées » n'ont PAS été reprises une à une (non fait, voir REPRISE-FACADES.md).

## Tranche 165 / 172 (photo Commons S1, 2017)
Constat : Google nomme « 2 rue Auguste d'Hautefeuille » le panorama pris vers le centre du 165 ; la fiche 172 (vérifiée) est aussi libellée « 2 rue d'Hautefeuille », et la fiche 165 « n° 4 ». Les rideaux bruns de 2013-2014 correspondent à ceux de la photo Commons de 2017. Captures du jeu depuis (804,9 ; 100,4) aux caps 205, 232, 260 et depuis le point GPS Commons (797,8 ; 93,9) cap 190 : zqhg-0..3 (visuel-actif, locales). Les captures du jeu sont trop proches du mur et l'avatar masque la façade : pas de comparaison de travées/bandeau/lanterne possible.
Conclusion : NON TRANCHÉ. Aucune fiche modifiée, 165 reste « à corriger ». Pistes : le rideau brun semble appartenir à l'adresse « 2 » (donc plutôt 172 que 165) ; à confirmer par un panorama pris plus loin dans la rue.

## Recherche web (résultats de recherche lus ; pages ouvertes = seulement celles marquées « ouverte »)
- Pressy : résultats de recherche lus ; seule structure d'accueil trouvée = « Enclos de l'Evêché », 6 rue de Pressy (Booking, Priceline, etc., chambres d'hôtes). Page Booking : redirection, NON ouverte. Aucune photo de façade exploitée.
- Providence, Saint-Martin, Oratoire, Hautefeuille, Bernet, Échevins : résultats de recherche lus ; uniquement des PDF de l'Inventaire Hauts-de-France (hôtels n° 2 Pressy, 16-18 Providence, 34 et 48 Saint-Martin, 2-4 Oratoire, hôtel Dixmude de Hames 4-6-8 Hautefeuille, 1 et 3 Bernet), le PDF de dossier ouvert est bloqué par l'anti-robot (« Vérification de la connexion ») : NON lus. Aucun commerce ni annonce immobilière avec adresse précise trouvé. Henry, Placette : rien.
- Orpi (annonces) : résultats lus, aucune adresse de rue.
Rien d'attribuable : aucun statut changé par cette recherche.

## Correction de moteur appliquée
- 637 (rue Saint-Martin) : option existante `rideau` (#e6e4de) ajoutée à la fiche : le rez-de-chaussée montre maintenant des portes de garage blanches (avant : fenêtres). Limite : 5 portes à lames au lieu de 2 ou 3 portes pleines ; statut reste « à corriger ». Captures avant/après : visuel-actif/zqg637a-0.jpg, zqg637b-0.jpg, zqg637b-1.jpg ; planche F:\VICE-WORLD-tests\place2\zqg637.jpg.
- Non fait : dents de scie 845/869, garage 394 (une seule des trois travées est un garage, l'option rideau s'applique à toutes), baie noire 165 (attribution non tranchée).

## Passe de l'agent 12 (10/12) : reprise des 8 bâtiments « à corriger »
Aucune nouvelle photo cherchée. Comparaisons faites avec les panoramas déjà conservés en local (F:\VICE-WORLD-tests\place2\zqh-p<indice>-*.jpg, non versionnés) depuis la position demandée du panorama (zq8/ref.sh, captures F:\VICE-WORLD-tests\zq8\zqref<indice>-0.jpg). Mesure de hauteur : IGN LiDAR HD (WMS-R data.geopf.fr, MNS moins MNT), script F:\VICE-WORLD-tests\zq8\lidar.py.
- 845 : photos 2013 à 2018 (« 18 / 9 rue de la Providence ») : mur blanc, volets bleu vif, soubassement anthracite, niches aveugles en arc entre les fenêtres. Rendu : volets bleus du rez et de l'étage sur toutes les arêtes, soubassement anthracite. Niches non posées.
- 869 : cliché P8b (14 rue de la Providence, sept. 2017) : portail brun-orangé à gauche, porte de garage blanche à panneaux à droite, mur blanc bas. Rendu : portail cintré brun + garage blanc à panneaux.
- 394 : 10 dates (2013-2025), même adresse certaine (1 rue de Pressy) : porte gris-vert, grand garage blanc à planches verticales, fenêtres à volets blancs ouverts, enduit gris-taupe. Rendu : garage sur la travée centrale seulement, fenêtre à volets ouverts, enduit taupe.
- 637 : photo 2025 (48 rue Saint-Martin) : calcaire crème appareillé, deux portes de garage blanches à panneaux carrés, moellon à droite. Rendu : 2 travées, 2 portes sectionnelles (au lieu de 5 portes à lames).
- 570 : photos 2013 et 2025 (11 impasse de la rue de Lille) : grande porte brune cintrée à arc de pierre, fenêtres rectangulaires, garage blanc sur le mur voisin. Rendu : porte cochère cintrée brune, fenêtres rectangulaires. L'emprise IGN (21 x 23 m) n'a pas pu être confrontée à une référence : non modifiée.
- 165 : aucune modification. La grande baie noire n'est pas posée : le panorama 2025 pris vers le 165 ne montre pas de baie (mur gris à bossages), le rideau brun de 2013-2014 est à l'adresse « 2 » (plutôt 172), l'attribution de la photo Commons reste indécise.
- 644 : LiDAR HD (MNS - MNT) sur l'emprise : 6 à 7 m au-dessus du sol, crête 7,0 m ; IGN BD TOPO : 6,6 m. La hauteur de gouttière de 4,3 m posée par l'agent 7 n'était pas soutenue : retirée, hauteur IGN conservée. La photo 2025 (moellon beige, fenêtre à barreaux, fenêtre brune cintrée) ne montre pas le haut du mur.
- 214 : panorama demandé en (882,1 ; 69,5) cap 125 : le rayon touche l'arête nord-ouest du 214 (le 644 est en face, côté nord-ouest de la rue) ; enduit gris et volets blancs écaillés = fiche conservée. L'ancienne fiche (garages crème) n'est pas revenue. Photo 2013 : rez avec vitrine et volets ouverts ; 2019 et 2025 : volets fermés (rendu : fermés).

## Agent 13 (10/12)
- 845 : Street View sept. 2017 (« 18 rue de la Providence », pano 680,8 ; 20,3, caps 76 et 110, capture place2/sv-g845a.jpg et sv-g845b.jpg) : niches aveugles en arc de la hauteur d'une fenêtre du rez, deux niches côte à côte entre une fenêtre à volets bleus et le porche cintré. Certain pour l'ordre fenêtre / niche / niche / porche, non confirmé pour le reste du rez. Posé : nichesRez [2, 3].
- 394 : Street View août 2016 (1 rue de Pressy, déjà tracé) : arc surbaissé de pierre autour du garage blanc. Posé : rideauArc. Certain.
- Panoramax (api.panoramax.xyz, recherche par bbox sur la Haute-Ville, 10/12) : 267 photos (2020, 2025), dont 14 seulement dans les remparts, aucune à moins de 22 m et dans l'axe d'un bâtiment reconstitué ou documenté : AUCUNE application.
