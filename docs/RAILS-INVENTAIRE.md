# Réseau ferroviaire des six communes : inventaire et enquête historique

Mission ferroviaire 1 (inventaire), mission 2 (enquête historique et validation), mission 3 (cartographie historique approfondie), mission 4 (reconstruction, phase 1 : réseau actuel), mission 5 (couche historique), mission 6 (couche « statut non confirmé »), mission 7 (validation visuelle), mission 8 (pointillé nocturne), toutes le 14/12/2026. La section 11 décrit ce qui est reconstruit dans le jeu. Carte : `docs/rails-carte.png`. Tableau complet, un enregistrement par élément (536 lignes : identifiant, commune, position dans le jeu, état, source, certitude, note, et depuis la mission 4 la colonne « jeu » qui dit si l'élément est reconstruit) : `docs/rails-elements.csv`. Images d'appui : `docs/rails-annexes/`. La section 10 résume la mission 3 et prime sur les sections 1 à 9 en cas de différence.

Statuts utilisés : Confirmé par plusieurs sources ; Documenté par une seule source ; Tracé historique probable ; À vérifier ; Information contradictoire. Règle : aucun nom, aucune date, aucune fonction n'est donné ici sans source écrite ; ce qui ne vient que d'une hypothèse est écrit comme hypothèse.

## 1. Sources

Consultées et utilisées :
- OpenStreetMap, requête du 14/12/2026 sur la zone (voies, aiguillages, signaux, quais, ouvrages, limites communales).
- IGN BD TOPO, tronçons de voie ferrée et équipements de transport (fichier du dépôt `tools/boulogne/rails-brut.json`, 94 tronçons).
- Photographie aérienne IGN du jeu (`public/data/boulogne/ortho/`), superposée aux tracés.
- Wikipédia en français, articles lus en entier : Ligne de Boulogne-Ville à Calais-Maritime ; Ligne de Longueau à Boulogne-Ville ; Tunnel de l'Ave-Maria ; Gare de Boulogne-Aéroglisseurs ; Gare d'Outreau ; Gare de Boulogne-Ville ; Gare de Boulogne-Maritime ; Gare de Boulogne-Tintelleries ; Gare de Wimille - Wimereux ; Hoverport de Boulogne-sur-Mer ; Chemin de fer Boulogne - Bonningues ; Ligne de tramway de Boulogne-sur-Mer au Portel ; Tramway de Boulogne-sur-Mer ; Tramway d'Aubengue à Wimereux ; articles de communes (Wimereux, Wimille, Le Portel, Outreau, Boulogne-sur-Mer).
- Nominatim (OpenStreetMap), pour situer la route d'Aubengue (50,779 N, 1,625 E).
- Une recherche web : sa seule contribution retenue est une page d'un site d'histoire ferroviaire britannique (kentrail.org.uk) sur la gare maritime, non relue en entier.

Non consultées (pas d'accès utile obtenu dans cette session, ou non faites) : cartes IGN anciennes (carte d'état-major, cartes de 1950), photographies aériennes historiques, archives départementales ou locales, documents SNCF Réseau, cartes postales et photographies d'époque, Street View. Les sources du jeu sont donc modernes (OSM, IGN récent) et Wikipédia ; aucune ne remplace une carte ancienne pour dater un tracé.

## 2. Lignes actuelles

| Ligne | Faits sourcés | Dans les six communes | Statut |
|---|---|---|---|
| Longueau – Boulogne-Ville | Neufchâtel – Boulogne ouvert le 17 avril 1848 (Compagnie d'Amiens à Boulogne, absorbée par le Nord le 19 février 1852). Électrification Boulogne – Rang-du-Fliers : 10 décembre 2010. | Outreau, Boulogne-sur-Mer | Confirmé par plusieurs sources (Wikipédia, OSM, IGN) |
| Boulogne-Ville – Calais-Maritime | Ouverte le 7 janvier 1867 (Marquise – Calais : marchandises seulement dès le 22 avril 1866). Électrifiée en mai 1994. Viaduc de Wimille détruit en 1944 (circulation interrompue). Talus de Wimereux conforté après affaissement du 7 novembre 2022 (ligne fermée du 21 novembre 2022 au 3 février 2023). | Boulogne-sur-Mer, Wimille, Wimereux | Confirmé par plusieurs sources |
| Raccordement d'Outreau-Poste 1 à l'hoverport (n° 312 300), dit « de l'Ave-Maria » | Mis en service le 29 janvier 1929, double voie, tunnel de 1 891 m ; relie le triage d'Outreau au faisceau Loubet. Wikipédia : « toujours en service pour le fret » ; tunnel utilisé pour le fret « jusqu'en 2011 ». | Outreau, Le Portel | Information contradictoire (voir § 8) |

## 3. Anciennes lignes et réseaux disparus

| Ancienne ligne | Dates et fonction (source Wikipédia sauf mention) | Tracé dans nos données | Statut |
|---|---|---|---|
| Boulogne-Maritime (embranchement ferroviaire de 3 km depuis la bifurcation d'Outreau) | Voyageurs fermés le 21 janvier 1995 ; gare maritime desservie par le train depuis 1875 ; voies « démontées dans les années qui suivent ». | Non retrouvé dans OSM ni IGN | Documenté par une seule source (tracé : à vérifier) |
| Raccordement de la gare Boulogne-Aéroglisseurs | Voyageurs Paris-Nord – hoverport de 1970 à 1991 (correspondance avec les aéroglisseurs). | Tunnel et voie principale présents ; quai désaffecté présent (OSM, `779285999`) | Confirmé par plusieurs sources pour le quai |
| Boulogne – Le Portel (tramway CEN/TEB, voie métrique, électrifiée) | Mis en service le 16 août 1900 ; fermé en 1940 (article de la ligne). Utilise 1 500 m des voies du tramway de Boulogne jusqu'à la gare de Boulogne-Ville (quai Chanzy), puis site propre jusqu'à la gare du Portel. Arrêts avec bâtiment : Le Portel (gare type 1a) et Outreau Ave-Maria (aubette). | Aucun tracé dans OSM ni IGN | Documenté par une seule source ; date de fermeture : Information contradictoire (l'article « Tramway de Boulogne-sur-Mer » écrit que la ligne du Portel est abandonnée « dans l'entre-deux-guerres ») |
| Boulogne – Saint-Martin – Colembert – Bonningues-lès-Ardres (CEN, voie métrique, 43,2 km) | Concession du Portel à Bonningues le 20 mars 1890 ; Saint-Martin – Bonningues ouvert le 22 avril 1900 ; Boulogne (quai Chanzy) – Saint-Martin ouvert le 1er mai 1902 ; concession rachetée par le département le 31 décembre 1935 (la page française écrit « fermée le 31/12/1935 », la page anglaise indique une fermeture complète seulement en 1948 ; fret conservé de Colembert à Bonningues jusqu'en 1947 ou 1948 selon la page). Voir la section 10. Le centre du réseau est la gare de Saint-Martin-Boulogne, avec le dépôt et les ateliers. | Aucun tracé dans OSM ni IGN | Documenté par une seule source. Contredit l'idée du premier inventaire : Saint-Martin-Boulogne avait bien un réseau (métrique) aujourd'hui absent de nos données |
| Tramway de Boulogne-sur-Mer, lignes urbaines et ligne de Wimereux | Réseau de 1879 à 1951 ; ligne « Corps-de-Garde – Wimereux (église) » déclarée d'utilité publique le 8 octobre 1901 ; ligne de Wimereux abandonnée, concurrencée par les autocars (date non donnée). | Aucun | Documenté par une seule source |
| Tramway d'Aubengue à Wimereux | Concédé le 29 juin 1906 ; fonctionne de 1909 à 1914 ; saisonnier (17 mai – 15 octobre) ; 4,6 km, voie métrique, électrifié, du pont de Wimereux à l'hippodrome d'Aubengue ; raccordé en 1913 à la ligne de Wimereux du tramway de Boulogne. | Voir ci-dessous | Voir ci-dessous |
| Voies abandonnées au nord de Wimereux (OSM `268318056`, `268465455`, `268465465`, 5,8 km au total) | Aucun nom ni date dans OSM. Hypothèse du tramway d'Aubengue examinée en mission 3 et affaiblie (section 10.2). | Oui (OSM) ; plate-forme visible sur la photo aérienne IGN de 1950-1965 | Tracé historique probable (existence d'une ancienne plate-forme) ; fonction non établie |
| Réseau désaffecté du Portel et d'Outreau (OSM, 15,9 km au Portel, 4,9 km à Outreau ; sources OSM : cadastre 2011) | Secteur décrit par Wikipédia : faisceau Loubet déplacé en 1929, nouvelle darse, hauts fourneaux des aciéries de Paris et Outreau (APO) ; avant 1929 ils n'étaient accessibles que par une boucle au nord depuis la gare maritime. Rattachement de chaque voie OSM précise à ces usages : non établi. | Oui | Les voies existent dans deux sources (OSM + IGN « non exploité ») : Confirmé par plusieurs sources ; leur fonction exacte : À vérifier |
| Ligne Boulogne-Ville – Saint-Omer (embranchement à Hesdigneul) | Mentionnée par l'article de Boulogne-Ville ; OSM nomme « Ligne de Saint-Omer à Hesdigneul ». | Hors des six communes | Documenté par une seule source |
| Boulogne – Pont-de-Briques – Hardelot (Tramways du Boulonnais) | Citée par l'article « Tramway de Boulogne-sur-Mer ». | Pas de tracé | Documenté par une seule source |

## 4. Gares, haltes et arrêts

| Gare | Faits sourcés | État | Statut |
|---|---|---|---|
| Boulogne-Ville (actuelle, rive droite de la Liane, Bréquerecque) | Inaugurée en 1962 ; cinq voies à quai de 400 m, plateau de remisage de neuf voies, halle marchandises ; poste d'aiguillage n° 5. | En service | Confirmé par plusieurs sources ; date exacte : Information contradictoire (27 mai 1962 dans l'article de la ligne, 28 juin 1962 dans l'article de la gare) |
| Première gare de Boulogne (« gare de Capécure », rive gauche, en impasse) | Projet de 1845 ; l'article la dit construite en 1855 alors que la ligne ouvre en 1848 ; détruite pendant la Seconde Guerre mondiale ; emplacement dit occupé par le casino et la tour Damrémont. | Disparue | Documenté par une seule source ; date : Information contradictoire |
| Boulogne-Maritime (gare maritime) | Première gare en 1875 sur le site de l'Éperon, détruite pendant la guerre (le site kentrail.org.uk parle d'un incendie le 27 janvier 1876, non recoupé) ; seconde gare inaugurée en 1962 (architecte Pierre Vivien) ; train fermé le 21 janvier 1995 ; fermeture totale en 2009 ; bâtiment encore debout. | Bâtiment en place, voies déposées | Documenté (Wikipédia) ; position exacte dans le jeu : à rechercher |
| Ancien dépôt vapeur de Boulogne | Situé à l'origine du raccordement maritime ; démoli après 1962 (voies de débord de la nouvelle gare). | Disparu | Documenté par une seule source ; position : à rechercher |
| Boulogne-Tintelleries | Arrêt pour trains légers en 1888 (desserte confirmée le 3 janvier 1889), halte en 1892, gare mise en service le 1er mai 1893 ; bâtiment d'origine encore en service ; passerelle métallique détruite en 1982 ; souterrain actuel. | En service | Confirmé par plusieurs sources (OSM, IGN, Wikipédia) |
| Wimille – Wimereux | Halte, bâtiment de type standard du Nord ; bâtiment racheté par Wimille en 2010. | En service | Confirmé par plusieurs sources |
| Pont de Briques | Arrêt voyageurs (OSM et IGN). | En service, hors des six communes | Confirmé par OSM et IGN |
| Outreau | Gare fret ; « en 1950, une halte voyageurs jouxtait le passage à niveau au nord du triage ». | Fret ; halte disparue | Documenté par une seule source |
| Boulogne-Aéroglisseurs | Ouverte en 1970, fermée le 1er juin 1991 ; deux voies de passage, quai central couvert ; sur le territoire du Portel ; installations disparues sauf la voie principale et le quai désaffecté. | Quai désaffecté présent | Confirmé par plusieurs sources (Wikipédia, OSM) |
| Hoverport | Mis en service en 1968, fermé en 1991, sur la commune du Portel ; bâtiments encore debout en 2019 (entreprises installées en 2018). | Bâtiments en place | Documenté par une seule source |
| Aire de triage IGN (sans nom) ; gare fret IGN (sans nom) ; Terminal Hub Port | Citées par l'IGN. Pour le triage d'Outreau, Wikipédia : sert de garage de trains de fret. | — | À vérifier (positions à relire) |
| Gares du tramway ou des CEN : Le Portel, Outreau Ave-Maria, Saint-Martin-Boulogne, quai Chanzy | Citées par Wikipédia (voir § 3). | Disparues | Documenté par une seule source ; positions : à rechercher |

## 5. Tunnels, ponts, ouvrages

| Ouvrage | Faits | Statut |
|---|---|---|
| Tunnel de l'Ave-Maria | 1 891 m, percé 1926 – 29 janvier 1929, double voie, diamètre 10,6 m ; renforcé en 2009-2010 ; Wikipédia : abri pour un canon ferroviaire pendant la guerre. OSM : 1 892 m, « désaffecté ». IGN : tunnel « non exploité » de 1 904 m, décalé de 41 m en moyenne (85 m au maximum) par rapport au tracé OSM. | Information contradictoire (statut) ; existence : confirmé |
| Tunnel de Hauteville (ou de la Citadelle, ou de Boulogne) | 511 m (article de la ligne), 500 m (article de Tintelleries), 514 m (OSM). | Confirmé ; longueur : Information contradictoire mineure |
| Tunnel d'Odre | 960 m (Wikipédia), 966 et 968 m (OSM). | Confirmé par plusieurs sources |
| Viaduc de Wimereux | 54 m, trois arches, 20 m de hauteur (Wikipédia) ; deux ouvrages de 55 m côté Wimille et Wimereux (OSM, un par voie). Viaduc détruit en 1944. | Confirmé par plusieurs sources |
| Viaduc de la Liane (ligne de Calais) | 148 m (Wikipédia). Non localisé : OSM ne contient aucun pont de cette longueur sur la ligne de Calais ; un pont OSM de 200 et 201 m existe sur la ligne de Longueau. | À vérifier |
| Pont en pierre sur la Liane | Cité par l'article de la ligne (travaux 1863-1866). | Documenté par une seule source ; à rechercher |
| Pont-viaduc métallique des Tintelleries (1866) et passage à niveau de la rue Basse-des-Tintelleries | Cités par l'article de Tintelleries ; état actuel inconnu. | Documenté par une seule source ; à vérifier |
| Passerelle métallique de Tintelleries | Détruite en 1982. | Documenté par une seule source |
| Tunnel de Neufchâtel (184 m) | « Désormais détruit » (article de la ligne de Longueau), hors des six communes. | Documenté par une seule source |

OSM compte 50 tronçons marqués pont et 6 marqués tunnel dans la zone ; murs de soutènement, tranchées (10 « cutting » dans OSM, non localisés ici), caténaires et poteaux ne sont pas inventoriés ligne par ligne.

## 6. Installations industrielles et portuaires

- Faisceau Loubet : déplacé en 1929 (Wikipédia) ; desservi par le raccordement de l'Ave-Maria. Position exacte : non établie.
- Aciéries de Paris et Outreau (APO) et darse : voir § 3.
- Trafic marchandises du milieu des années 1970 : 676 000 t à Boulogne (triage d'Outreau, faisceau Loubet, Boulogne-Ville) (Wikipédia).
- Carrières et embranchements particuliers : sur la ligne de Calais après Wimille – Wimereux (Haut-Banc, Marquise – Rinxent, Caffiers, hors des six communes).

## 7. Vérifications chiffrées

### 7.1 Limites communales et attribution
Les limites OpenStreetMap forment six anneaux fermés. Surfaces calculées à partir d'elles, comparées à Wikipédia : Outreau 7,10 km² (7,09), Le Portel 3,89 (3,85), Wimille 22,13 (22,24), Boulogne-sur-Mer 7,85 (8,42, écart de 7 % : l'anneau OSM exclut probablement des surfaces maritimes ou portuaires), Wimereux 8,11 (7,71, écart de 5 %). Saint-Martin-Boulogne 12,97 : non comparée (valeur Wikipédia non relevée). Les longueurs par commune sont maintenant calculées segment par segment, et non plus au milieu de chaque voie : 21 voies chevauchent plusieurs communes. Aucun contrôle visuel de la frontière n'a été fait.

Longueurs cumulées de toutes les voies, une double voie comptant deux fois :

| Commune | En service | Désaffectée | Abandonnée |
|---|---|---|---|
| Boulogne-sur-Mer | 18,71 km | 1,69 km | 0,71 km |
| Outreau | 9,88 km | 4,92 km | 0 |
| Le Portel | 0 | 15,94 km | 0,77 km |
| Wimille | 10,71 km | 0 | 0,20 km |
| Wimereux | 4,22 km | 0 | 5,08 km |
| Saint-Martin-Boulogne | 0 | 0 | 0 (réseau métrique historique, voir § 3) |
| Hors des six communes (dans la zone) | 55,75 km | 2,35 km | 2,28 km |

(Ces chiffres remplacent ceux du premier inventaire, qui attribuaient chaque voie à une seule commune.)

### 7.2 Les 34 tronçons IGN « non exploités »
- 26 coïncident (à moins de 20 m) avec une voie OSM désaffectée ou abandonnée : existence confirmée par deux sources, mais « non exploité » n'est pas « disparu » : ces voies sont encore au sol.
- 7 coïncident avec une voie OSM « en service » (tous à Outreau : 480 m, 514 m, 510 m, 245 m et trois courts ponts) : Information contradictoire.
- 1 est le tunnel de l'Ave-Maria, décalé par rapport à OSM (voir § 5) : Information contradictoire.
Le jeu écarte ces 34 tronçons ; ils restent à classer un par un, ce qui est fait dans `rails-elements.csv`.

### 7.3 Aiguillages, passages à niveau, signaux, heurtoirs, quais
Vérification de cohérence des données seulement (position sur une voie OSM), sans contrôle visuel :
- 106 aiguillages (58 dans les six communes) : tous situés sur une voie OSM ; 98 relient exactement deux voies, 7 en relient trois ou quatre, 1 est sur une seule voie. Aucun n'a d'identifiant ni de type précisé. Documenté par une seule source.
- 28 passages à niveau (13 dans les six communes) : tous sur une voie ; leur existence routière n'a pas été croisée avec les routes du jeu. Documenté par une seule source.
- 25 signaux (11 dans les six communes) : 24 sur une voie, 1 isolé ; aucun n'a de nom ; un seul type d'étiquette. Documenté par une seule source.
- 28 heurtoirs (26 dans les six communes) : tous placés à l'extrémité exacte d'une voie, ce qui est cohérent. Documenté par une seule source.
- 14 quais (8 dans les six communes : 5 à Boulogne, 1 à Wimille, 1 à Wimereux, 1 ancien quai au Portel) : ce sont des polygones, leur « longueur » OSM est un périmètre (800 m pour environ 400 m de quai). Les 400 m de Boulogne-Ville sont compatibles avec Wikipédia (voies à quai de 400 m). Le quai désaffecté du Portel est confirmé par Wikipédia.
Street View n'a pas pu être utilisé (voir 10.5). Un contrôle sur échantillon par photo aérienne actuelle a été fait en mission 3 (10.4). Nombre de passages à niveau corrigé en 10.4 : 28 nœuds = 14 sites.

### 7.4 Comparaison avec la photo aérienne IGN
Superposition (trois zones) des voies sur la photo du jeu. Limites : résolution d'environ 1 m par pixel, un seul millésime récent.
- Le Portel / port : les voies désaffectées longent la digue ouest et le quai de la darse ; la bande orange épaisse correspond à un faisceau de voies parallèles. On ne peut pas confirmer à cette échelle si des rails sont encore posés.
- Outreau : les voies désaffectées passent entre des entrepôts, à l'ouest du faisceau principal.
- Wimereux (nord) : le tracé abandonné suit une courbe régulière le long de limites de champs et d'une haie : compatible avec une ancienne plate-forme, nature non prouvée.
Aucune trace de voie du réseau métrique de Saint-Martin-Boulogne n'a été cherchée sur la photo (tracé inconnu).

## 8. Contradictions et incertitudes

1. Tunnel de l'Ave-Maria et raccordement à l'hoverport : OSM et IGN disent hors service ; Wikipédia dit fret jusqu'en 2011 et voie « toujours en service pour le fret » ; les 7 tronçons d'Outreau confirment que les sources ne s'accordent pas. À trancher sur une source récente (SNCF Réseau) ou sur photo.
2. Date de mise en service de Boulogne-Ville (1962) : 27 mai ou 28 juin selon l'article.
3. Date de construction de la première gare (1855 ou 1848).
4. Longueur du tunnel de Hauteville (500, 511 ou 514 m).
5. Fermeture du tramway du Portel : 1940 ou « entre-deux-guerres ».
6. Voies abandonnées de Wimereux : nom, date et fonction inconnus ; plate-forme visible en 1950-1965 ; hypothèse du tramway d'Aubengue affaiblie (10.2).
7. Viaduc de la Liane (148 m) non localisé.
8. Aucun tracé cartographiable pour les lignes métriques (CEN, tramways) : les tracés sont décrits par noms de rues mais pas localisés (10.1).
9. Les 106 aiguillages, 28 passages à niveau, 25 signaux, 28 heurtoirs et 14 quais ne sont documentés que par OSM.

## 9. Reste à faire (liste de la mission 2 ; voir 10.6 pour l'état après la mission 3)

- Cartes anciennes (carte d'état-major, cartes IGN de 1950, plans de Boulogne) pour dater et localiser les lignes métriques et le réseau du port.
- Photographies aériennes historiques (1947 et suivantes) pour la plate-forme des voies disparues.
- Consulter un document SNCF Réseau ou un site local pour l'état des voies d'Outreau et du Portel.
- Street View sur un échantillon d'aiguillages, de passages à niveau et de signaux.
- Localiser la gare maritime, l'ancien dépôt vapeur, le faisceau Loubet et le viaduc de la Liane.
- Valider avec toi l'ordre de la reconstruction (plan de la mission 1 : ligne principale, faisceau de Boulogne-Ville, voies désaffectées du Portel et d'Outreau, anciennes lignes de Wimereux).

## 10. Mission 3 : cartographie historique approfondie

### 10.1 Ce qui a été retrouvé

Sources nouvelles réellement lues (liens en 10.7) : la page anglaise complète du chemin de fer de Boulogne à Bonningues (elle donne le tracé en ville par noms de rues, les arrêts avec leurs distances, les dates, le sort du dépôt), les couches historiques du Géoportail de l'IGN (carte de 1950 « SCAN 50 historique », photos aériennes 1950-1965), la photo aérienne IGN actuelle à 20 cm par pixel.

Ligne de Boulogne à Bonningues (CEN, voie métrique, 43 km) : source unique (Wikipédia anglais, qui cite le livre de Farebrother). Départ quai Chanzy, à côté de la gare de Boulogne-Ville ; en rue sur le pont de la Lampe, rue Pierre Daunou, sous la ligne Boulogne-Calais, rue de Bréquerecque, halte de La Madeleine ; puis montée avec un pont sur la route de Paris (détruit en septembre 1944, non reconstruit) ; Ostrohove ; La Waroquerie ; gare de Saint-Martin-Boulogne (114,4 m, à 6,1 km), siège de la compagnie, avec dépôt de locomotives et remises. Arrêts : rue de la Lampe 0,5 km, rue de la Liane, Abattoir 1,3 km, La Madeleine 1,8 km, Ostrohove 2,8 km, La Waroquerie 3,7 km. Ouverture Saint-Martin - Bonningues le 22/04/1900 ; prolongement jusqu'à Boulogne le 12/05/1902 (page anglaise) ou le 01/05/1902 (page française). Concession rachetée le 31/12/1935, partie de Boulogne remise à la ville en janvier 1936 comme tramway industriel, fermeture complète en 1948 selon la page anglaise. Un embranchement de 1911 vers l'usine d'incinération (boulevard Daunou), voie enlevée en avril 1944. Le dépôt de Saint-Martin existait donc bien (il est occupé par une unité motorisée en mai 1940). Son emplacement exact n'a pas été trouvé.

Tramways de Boulogne (Wikipédia français) : hippomobile dès 1879 ; réseau électrique métrique de 7 lignes, 20 km, centré sur la place Dalton, dont des lignes vers Outreau (pied du Mont-Neuf, par rue de la Gare et rue Damrémont), Capécure/Châtillon, Wimereux (par le chemin de grande communication 119) et Saint-Martin (route nationale 42, supprimée le 09/07/1951). Le dépôt des tramways a été détruit le 16/06/1944.

Tramway Boulogne - Le Portel : mis en service le 16/08/1900, fermé en 1940 selon la page de la ligne, mais « abandonné dans l'entre-deux-guerres » selon la page du réseau : contradiction conservée.

### 10.2 Voies abandonnées au nord de Wimereux

Les trois voies forment un Y de 5,75 km. Une branche de 2,2 km part de la ligne principale vers la côte (Pointe aux Oies) et passe à 280 m du golf de Wimereux. Une autre branche de 3,3 km monte vers le nord. Sur la carte de 1950, je n'y ai pas distingué de voie ferrée (lecture visuelle, non mesurée). Sur la photo aérienne de 1950-1965, une plate-forme linéaire continue (tranchée et remblai, courbe régulière) correspond exactement au tracé OpenStreetMap, ce qui rend l'existence d'une ancienne plate-forme probable. Aucune source écrite ne donne son nom, sa date ni sa fonction. Le tramway d'Aubengue (pont de Wimereux - hippodrome, 4,6 km) ne correspond pas bien : le pont de Wimereux est à 1,5 km de ces voies. Deux recherches (batteries côtières, carrières, Atlantikwall) n'ont rien donné. Conclusion : plate-forme probable, fonction inconnue, à ne pas nommer. Images : `rails-annexes/wimereux-photo-1950-1965.jpg`, `rails-annexes/wimereux-carte-1950-avec-voies-osm.jpg`.

### 10.3 Contradictions : ce que la mission 3 a apporté

- Tunnel de l'Ave-Maria : la ligne s'appelle officiellement « raccordement d'Outreau-Poste 1 à l'hoverport », n° 312300, et figure dans le système SNCF VigiExpress ; mise en service le 29/01/1929 ; tunnel de 1 891 m (PK 252,005 à 253,896) renforcé de juin 2009 à février 2010 pour la desserte du port ; voie principale « toujours en service pour le fret » (Wikipédia, géocache de 2015) ; un titre de La Voix du Nord de février 2022 parle d'un « retour du trafic ferroviaire au port » (contenu non lu). Ces indices penchent pour une ligne maintenue au réseau, mais aucun document SNCF Réseau récent n'a été trouvé : l'état réel en 2026 n'est pas prouvé, la contradiction avec OSM et IGN reste.
- Sept tronçons IGN d'Outreau : sur la photo aérienne actuelle (4 tronçons examinés, 1 749 m sur 1 840 m), la voie électrifiée entretenue ne coïncide pas avec le tracé IGN, qui traverse un bois dense où aucune voie n'est visible ; une voie secondaire envahie de végétation est visible à environ 40 m. La photo ne dit pas si cette voie est utilisée. Statut conservé : contradictoire. Image : `rails-annexes/outreau-4-troncons-ign-contradictoires.jpg`.
- Longueur de Hauteville : 500 m (inventaire du patrimoine Hauts-de-France, vu seulement par un résumé de recherche, PDF non ouvert) ; tunnel d'Odre 960 m. Écart de moins de 3 % avec 511 et 514 m, non tranché.
- Viaduc de la Liane : pont de pierre pour l'inauguration du 07/01/1867, pont métallique dit « viaduc » entre 1867 et 1882 ; destruction en janvier 1962 selon une notice, pendant la guerre 1939-1945 selon une autre ; la page anglaise du chemin de fer de Bonningues indique que tous les ponts sur la Liane étaient détruits après le bombardement du 17/09/1944. Contradiction conservée ; longueur de 148 m non confirmée.
- Dates de Boulogne-Ville (1962), de la première gare (1848 ou 1855), du tramway du Portel : aucune pièce nouvelle, contradictions conservées.
- Limites communales contestées : aucune source de comparaison nouvelle trouvée ; les écarts de surface de Boulogne (-7 %) et de Wimereux (+5 %) restent inexpliqués.

### 10.4 Vérification visuelle sur photo aérienne actuelle

Échantillon de 25 éléments tirés au hasard dans les six communes (7 passages à niveau, 9 aiguillages, 5 heurtoirs, 4 signaux), photo IGN à 20 cm par pixel. Image : `rails-annexes/echantillon-visuel-25-elements.jpg`. Les photos IGN et les nœuds OSM ne sont pas totalement indépendants (au moins un nœud OSM cite la photo IGN comme source).
- Passages à niveau : 6 sur 7 confirmés (une route croise bien les voies, parfois avec une guérite). 1 sans voie visible (quai du port d'Outreau) : à vérifier.
- Découverte : les 28 « passages à niveau » sont 14 sites, car OSM met un nœud par voie croisée (4 nœuds pour un même passage à Outreau). Dans les six communes : 13 nœuds pour 5 sites.
- Aiguillages : des voies sont présentes à 8 des 9 emplacements, mais aucun aiguillage ne se distingue individuellement à cette échelle ; 1 emplacement montre deux voies parallèles sans bifurcation. Statut inchangé (une seule source).
- Heurtoirs : voie présente ou plausible à 4 sur 5, heurtoir non distinguable ; 1 sans voie visible : à vérifier.
- Signaux : voies présentes aux 4 emplacements, signal non distinguable. Statut inchangé.
- Quais : non échantillonnés.
Résultat : la photo confirme les passages à niveau et la présence des voies ; elle ne permet pas de contrôler aiguillages, heurtoirs ni signaux un par un.

### 10.5 Sources cherchées et non trouvées ou inutilisables

- Carte d'état-major : couche disponible dans le Géoportail, non examinée.
- Cartes et photos IGN 1950 et 1950-1965 : utilisées, elles postdatent la fermeture des tramways et de la ligne de Bonningues (1948) ; elles ne montrent pas ces lignes avec certitude. Sur la photo de Saint-Martin, la ligne de Bonningues n'a pas été identifiée avec assez de sûreté pour être notée.
- Archives départementales, nationales, locales, cartes de compagnies, cartes postales : une recherche web n'a rien donné d'accessible ; aucun document n'a été téléchargé.
- Fiche de l'inventaire des tunnels ferroviaires (tunnels-ferroviaires.org) sur le tunnel de l'Ave-Maria : téléchargée, mais c'est une image sans texte et aucun outil de lecture de PDF n'est installé ; non exploitée.
- Dossiers de l'inventaire du patrimoine Hauts-de-France : protégés par un contrôle anti-robot, vus seulement par les résumés de recherche (à relire à la main).
- Forum RMweb (plans de voies de Boulogne et Outreau) : protégé, non lu.
- Street View : pas d'accès invisible possible (pas de clé, il faudrait ouvrir un navigateur).
- Serveur Overpass principal d'OpenStreetMap : il a banni mes requêtes ; je n'ai plus d'accès à OSM en direct. À ne pas relancer sans autre moyen. Les données OSM du dépôt (`osm-rail.json`, hors du jeu) restent utilisables.

### 10.6 Ce qui reste incertain

- Tracés réels des tramways et de la ligne de Bonningues : décrits par rues et arrêts, jamais localisés avec précision. Pour les placer, il faut une carte ancienne (plan de ville, carte de compagnie) que je n'ai pas obtenue.
- Emplacement du dépôt de Saint-Martin, de la gare maritime, du dépôt vapeur de Boulogne, du faisceau Loubet, du viaduc de la Liane.
- État réel en 2026 du raccordement d'Outreau et du tunnel.
- Fonction du Y de Wimereux.

### 10.7 Liens

- https://en.wikipedia.org/wiki/Chemin_de_fer_de_Boulogne_%C3%A0_Bonningues (lue en entier)
- https://fr.wikipedia.org/wiki/Tramway_de_Boulogne-sur-Mer
- https://fr.wikipedia.org/wiki/Ligne_de_tramway_de_Boulogne-sur-Mer_au_Portel
- https://fr.wikipedia.org/wiki/Tramway_d%27Aubengue_%C3%A0_Wimereux
- https://fr.wikipedia.org/wiki/Gare_de_Boulogne-A%C3%A9roglisseurs
- https://fr.wikipedia.org/wiki/Ligne_de_Longueau_%C3%A0_Boulogne-Ville
- https://data.geopf.fr/wmts (Géoportail IGN : couches GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950, ORTHOIMAGERY.ORTHOPHOTOS.1950-1965, ORTHOIMAGERY.ORTHOPHOTOS)
- https://m.tellnoo.com/lieu_tunnel-de-l-ave-maria_T011:Q19308497.html (via résumé de recherche)
- https://vigiexpress.sncf.fr/saisie/ligne (via résumé de recherche, code 312300)
- https://www.geocaching.com/geocache/GC5Q026 (géocache de 2015, via résumé de recherche)
- https://inventaire.hautsdefrance.fr/dossier/pdf/032f595b-d59a-4fee-8eb8-420035a9db56/tunnels-de-la-citadelle-ou-hauteville-et-tunnel-d-odre.pdf (via résumé de recherche, non ouvert)
- https://inventaire.hautsdefrance.fr/dossier/pdf/39def744-18ea-4fa6-a7e1-f57a8095dba9/ponts-de-la-voie-ferree-paris-calais-dits-ponts-sur-la-liane-pont-de-pierre-et-pont-metallique-dit-viaduc-detruits.pdf (via résumé de recherche, non ouvert)
- http://www.tunnels-ferroviaires.org/tu62/62643.1.pdf (téléchargée, image non lisible)

## 11. Mission 4 : reconstruction, phase 1 (réseau actuel)

### 11.1 Ce qui est dans le jeu

Code : `src/boulogne/rails.ts`. Données : `public/data/boulogne/rails-actuel.json`, produit par `tools/boulogne/rails-actuel.mjs` à partir de `tools/boulogne/rails-osm.json` (données OpenStreetMap, licence ODbL : © contributeurs OpenStreetMap) et du tableau des certitudes. Le jeu l'appelle par `chargerRails` (ligne dans `main.ts` ; `&rails=non` le cache). Sauvegarde avant travail : `F:\VICE-WORLD-sauvegarde-avant-rails-phase1`.

Sont reconstruites les voies OpenStreetMap « en service » (railway=rail), sauf celles classées « Information contradictoire » ou « À vérifier » (9 voies, section 7.2 et 10.3) : 134 voies, 68,9 km de voie. Seuls 44,4 km (64 %) sont dans des secteurs qui existent dans le jeu ; le reste (sud, vers Pont-de-Briques, et est) n'a pas de sol dans le jeu et n'est pas construit.
- Géométrie : chaque voie passe exactement par les points OpenStreetMap, courbée par interpolation (stations tous les 2,5 m). Les doubles voies et les faisceaux viennent des voies séparées d'OpenStreetMap, pas d'un décalage artificiel. Les jonctions utilisent les mêmes nœuds : les voies sont raccordées (9 extrémités libres sur 268, toutes des voies d'évitement ou de service sans heurtoir dans les données).
- Relief : la hauteur vient du sol du jeu à chaque station, lissée sur environ 9 m, avec les extrémités fixées sur le sol réel (deux voies qui se rejoignent ont la même hauteur au nœud). Mesure sur la surface réellement dessinée (rayon de 260 m) : écart médian de 9 à 10 cm entre le haut du ballast et le sol (valeur voulue) à Boulogne-Ville, Outreau, Wimille, Odre et Tintelleries ; aucun rail flottant de plus de 30 cm ni enterré de plus de 15 cm à Boulogne-Ville, Outreau, Wimille ; 4 points flottants et 4 enterrés aux Tintelleries (tranchée raide, écarts de 40 à 60 cm).
- Éléments : ballast, deux rails de profil UIC60 simplifié (écartement 1,435 m), traverses béton en 3D (visibles à moins d'environ 300 m de la caméra), ponts (tablier à altitude interpolée entre les deux culées, longerons, piles si le vide dépasse 2 m ; 27 voies sur pont), quais fermés (10 polygones, dalle à 0,72 m au-dessus du sol), heurtoirs (19), signaux (17, mât à 2,7 m de la voie), passages à niveau (21 nœuds, rails affleurants à la chaussée, sans traverses ni barrières), portails de tunnel (tunnels d'Odre et de Hauteville).
- Non faits : tunnels (sous terre), caténaires, lames et cœurs d'aiguillage (les 105 aiguillages sont reproduits seulement par la divergence des voies), barrières et feux de passage à niveau, signaux avec leur vrai aspect, bâtiments de gare (ils viennent des façades du jeu), voies non « en service » dans les données.
- Limites connues : le côté où se trouve chaque signal n'est pas documenté (dessiné à droite de la voie) ; les quais sont plats à une hauteur moyenne ; dans les tranchées profondes (Odre, Tintelleries) le terrain recouvre par endroits les bords du ballast. Le raccordement et le tunnel de l'Ave-Maria, les voies d'Outreau classées contradictoires et le quai d'Aéroglisseurs ne sont pas construits en phase 1 (voir 11.3).

### 11.2 Comparaison avec des références

Captures du jeu (navigateur sans fenêtre) dans `rails-annexes/jeu-*.jpg` ; vue verticale du faisceau de Boulogne-Ville comparée à la photo aérienne IGN : `rails-annexes/comparaison-boulogne-ville-jeu-et-photo.jpg`. Les voies, les quais, la friche à l'est du faisceau et le pont sur la Liane sont aux mêmes endroits. Comparaison faite à l'œil, sans mesure de superposition. Le nombre exact de voies dans le faisceau n'a pas été compté sur la photo.

### 11.3 Phase 2 : règle de classement des tracés historiques

- Géométrie documentée (position connue par une source cartographique) : peut être reconstruite et marquée « documentée ».
- Voie décrite seulement par des noms de rues (ligne de Bonningues, tramways, tramway du Portel) : ne pas la placer. Elle ne sera dessinée qu'après obtention d'une carte ancienne, ou alors marquée « hypothétique » dans une couche séparée, désactivée par défaut.
- Voies OpenStreetMap désaffectées ou abandonnées (Outreau, Le Portel, Wimereux) : géométrie documentée par OpenStreetMap, fonction inconnue pour le Y de Wimereux ; à construire dans une couche « historique » séparée.
- Raccordement de l'Ave-Maria et tunnel : à construire seulement après décision sur son statut (section 10.3).
- Séparation actuel / historique : le code actuel ne lit que `rails-actuel.json` ; le réseau historique aura son propre fichier et son propre interrupteur.

### 11.4 Ce qui n'est pas testé

Pas de test de conduite ni de mesure de images par seconde (non demandés). Pas de test sur tablette ou autre qualité graphique que « moyen ». Les captures ne couvrent que 13 endroits ; les 134 voies n'ont pas toutes été regardées une par une. Les traverses et rails n'ont pas de collision (les véhicules les traversent comme avant).

## 12. Mission 5 : couche historique (anciennes voies)

### 12.1 Fonctionnement

Code : `src/boulogne/rails-historique.ts` ; données : `public/data/boulogne/rails-historique.json`, produit par `tools/boulogne/rails-historique.mjs` à partir de `rails-osm.json` (OpenStreetMap, ODbL). Elle est indépendante du réseau actuel : autre module, autre fichier, autre groupe d'objets. Elle est cachée par défaut ; on l'affiche avec le réglage « Anciennes voies : cachées / affichées » (liste en haut à droite du jeu, mémorisé) ou avec `&histo=oui` dans l'adresse. Les données ne sont même pas chargées tant qu'elle n'est pas activée. Sauvegarde avant travail : `F:\VICE-WORLD-sauvegarde-avant-rails-historique`.

### 12.2 Ce qui est dessiné (19 voies, 9.9 km, dont 7.3 km dans des secteurs qui existent dans le jeu)

Voies OpenStreetMap « désaffectée » ou « abandonnée », en dehors du complexe de l'Ave-Maria. Chacune est une ancienne emprise : une bande de terre, graviers et herbe de 4,4 m aux bords irréguliers, posée sur le relief (hauteur relevée en 5 points de la largeur, lissée, tronçons de 180 m construits dès que leur sol est chargé). Aucun rail, aucune traverse : sur 12 emplacements regardés sur la photo aérienne IGN actuelle (`rails-annexes/histo-photos-ign-12-emplacements.png`), aucun rail n'est visible.
- Wimereux, nord : les 3 voies abandonnées (3,3 km + 2,2 km + 0,3 km), nom inconnu, fonction incertaine (statut « Tracé historique probable » conservé). Sur la photo elles sont sous les arbres ou dans les champs ; la plate-forme est visible en 1950-65 seulement.
- Outreau : 4 voies désaffectées au bord du faisceau actuel (761 m en tout). Boulogne : une voie désaffectée de 278 m au centre-ville, qui traverse une place pavée : la photo n'y montre ni rail ni terre, elle est donc dessinée comme une simple trace grise étroite (0,4 m) et non comme une bande d'herbe.
- Hors des 6 communes : une emprise de 93 m près de la digue (524963608, dans le jeu) ; 10 autres voies (estran 524963609 et groupe au sud d'Outreau 815396660 à 815396672, dont un pont désaffecté de 24 m) sont dans des secteurs absents du jeu : elles sont dans le fichier mais ne sont pas construites. Une voie abandonnée à l'est (780661637) est hors de la zone du jeu.

### 12.3 Ce qui n'est PAS dessiné, et pourquoi

- Complexe de l'Ave-Maria : 51 voies OpenStreetMap reliées au tunnel désaffecté ou classées contradictoires (dont le tunnel désaffecté, Le Portel et le raccordement d'Outreau-port). Le statut n'est pas tranché, donc rien n'est dessiné. À cause de cela, le Portel n'a aucune ancienne emprise dans la couche pour l'instant, et le tunnel désaffecté non plus.
- Saint-Martin-Boulogne, lignes métriques (tramways de Boulogne, Boulogne–Le Portel, Aubengue–Wimereux, Boulogne–Bonningues) : décrites seulement par des noms de rues, aucune carte ancienne assez précise. Elles restent dans l'inventaire (section 9 et 10) sans géométrie.
- Aiguillages, gares et ouvrages anciens non localisés. Une voie en mer (525026368) et la voie 780661637 (hors zone) sont écartées.
- Les emprises situées dans des secteurs absents du jeu (sud d'Outreau, estran) ne sont pas construites ; la construction coupe aux limites des secteurs existants.

### 12.4 Contrôles faits

- Couche cachée au démarrage : constaté (`actif:false`, aucun objet, données non chargées).
- Réseau actuel inchangé : à 8 endroits, mesure de l'écart ballast/surface par raycast (plusieurs centaines de points) et état du réseau actuel (cases, traverses, voies) identiques avec et sans la couche ; désactivation : la couche redevient invisible, le réseau actuel reste complet (134 voies). Aucune erreur dans la console.
- Captures du jeu avec et sans la couche (`rails-annexes/histo-*-off.jpg` et `-on.jpg`) : Outreau, Boulogne (place), nord et est de Wimereux. La bande suit le relief sans flotter ni s'enfoncer sur ces vues.
- Raccordement : les voies historiques n'ont pas d'aiguillage inventé ; les extrémités se rejoignent par les mêmes nœuds OpenStreetMap quand elles se touchent (les coupures aux limites de secteur ne sont pas des extrémités réelles).
- Carte `rails-carte.png` : ancienne emprise en orange. Tableau : colonne « jeu » mise à jour pour les 72 voies concernées.

### 12.5 Non testé et limites

- Pas de mesure de hauteur par raycast pour la couche historique elle-même, seulement à l'œil sur les captures ; pas de test de conduite ni d'images par seconde ; qualité « moyen » seulement ; pas de vue de nuit ni de pluie.
- La bande est un décor homogène : elle ne reproduit ni le vrai ballast restant, ni l'état réel de chaque tronçon (remblai, déblai, chemin). L'état « déposée » est déduit de l'absence de rails sur la photo actuelle, pas d'un relevé de terrain. Sous des arbres denses (nord de Wimereux), la photo ne permet pas de confirmer la voie.
- Le pont désaffecté est un simple tablier plat, jamais vu dans le jeu (secteur absent).

## 13. Mission 6 : intégration provisoire du complexe de l'Ave-Maria (statut non tranché)

### 13.1 Ce qui est dans le jeu

Troisième couche, indépendante des deux autres : réseau actuel (`rails.ts`), anciennes emprises (`rails-historique.json`) et « statut non confirmé » (`public/data/boulogne/rails-incertain.json`, produit par `tools/boulogne/rails-historique.mjs`, même module de rendu `rails-historique.ts` avec l'option `incertain`). Sauvegarde avant travail : `F:\VICE-WORLD-sauvegarde-avant-rails-incertain`.
- Contenu : les 51 voies OpenStreetMap du complexe (25,1 km, tous dans des secteurs existants du jeu) : Le Portel 26 voies, Outreau 23, Boulogne 2 ; états OSM : 41 « désaffectée », 1 « abandonnée », 9 « rail » (classées contradictoires). Certitudes de l'inventaire conservées dans les données (`cert`, `commune`, `s`).
- Représentation : tracé en pointillés gris translucide (version mission 6 : 2,2 m de large, posé à +8 cm ; modifié en mission 7, voir 14.1), sans rail, sans traverse, sans équipement. Les tunnels (2 : le tunnel de 1 851 m et un tronçon de 53 m à Outreau) sont les mêmes pointillés teintés de bleu : c'est la projection du tracé OpenStreetMap sur le sol au-dessus du tunnel, rien n'est dessiné sous terre ni aux portails. Ce n'est ni une voie en service ni une voie abandonnée.
- Indication dans le jeu : le message « Statut ferroviaire non confirmé » s'affiche en bas de l'écran tant que la couche est affichée.
- Commandes : liste « Statut non confirmé : caché / affiché » (en haut à droite, sous « Anciennes voies »), mémorisée, ou `&incertain=oui` dans l'adresse. Cachée par défaut, données non chargées tant qu'elle n'est pas activée. Indépendante de « Anciennes voies » (section 12).

### 13.2 Contrôles faits

- Départ : couche cachée, message absent (constaté).
- Indépendance : à 5 endroits (Le Portel, Outreau, deux extrémités du tunnel, milieu du tunnel), statut non confirmé seul, puis avec les anciennes emprises, puis seulement les anciennes emprises : chaque couche s'affiche et se cache sans toucher l'autre.
- Réseau actuel strictement inchangé : mesure des écarts ballast/surface par raycast (rayon 300 m) et état interne du réseau actuel (cases, traverses, voies) identiques couche cachée, avec statut non confirmé, et avec les deux couches. Console sans erreur.
- Captures avant/après (`rails-annexes/incertain-*-off.jpg` et `-on.jpg`) : le pointillé gris suit le relief à Le Portel et Outreau ; le pointillé bleu du tunnel est visible au-dessus de son tracé (`incertain-tun-mid-on.jpg`).
- Raccordements (`tools/boulogne/raccords-incertain.py`) : les 51 voies forment 3 groupes connexes (27, 19 et 5 voies). Le tunnel de 1 851 m partage un nœud avec le réseau actuel à Outreau et un nœud avec 2 voies à son autre bout, au Portel. Au total 4 voies ont un nœud en commun avec le réseau actuel ; aucune avec les anciennes emprises confirmées (section 12). 28 extrémités ne sont reliées à rien (voies de service, impasses ou limites des données OpenStreetMap) ; elles ne sont pas prolongées.
- Carte `rails-carte.png` (gris pointillé, tunnel en bleu), tableau `rails-elements.csv` (colonne « jeu » mise à jour pour les 51 voies).

### 13.3 Non testé et limites

- Raccordements vérifiés dans les données, pas en suivant chaque voie dans le jeu ; sur la capture du portail sud du tunnel (`incertain-tun-sud-on.jpg`) le pointillé n'était pas visible : expliqué en mission 7 (section 14.1).
- L'état actuel du tunnel et des voies n'est pas affirmé : le jeu n'indique que « non confirmé ». Rien n'est présenté comme abandonné ni comme en service.
- Pas de mesure de hauteur par calcul pour cette couche (à l'œil sur captures), pas de mesure d'images par seconde (170 tronçons de 180 m), pas de vue de nuit ou de pluie.

## 14. Mission 7 : validation visuelle des trois couches

Sauvegarde avant intervention : `F:\VICE-WORLD-sauvegarde-avant-rails-validation`. Aucun tracé modifié : seuls le dessin du pointillé (largeur, hauteur, liseré) et un crochet de lecture ont changé dans `rails-historique.ts`. Aucune voie incertaine n'est devenue abandonnée ou active.

### 14.1 Portail sud du tunnel de l'Ave-Maria : pourquoi le pointillé bleu ne se voyait pas

Le tracé existe bien : mesure dans le jeu, le sommet du tracé est à 12,06 m pour un sol à 11,98 m exactement au nœud du portail (x −400, z 2071). Trois causes cumulées :
- Le tunnel (1 851 m) n'a que 11 nœuds OpenStreetMap ; à partir du portail sa première portion file en ligne droite vers le nord-ouest (1,4 km) en montant sur le flanc de la tranchée. Vu de côté, depuis la voie actuelle, le pointillé est de profil sur une pente (`portail-sud-vue-rasante.jpg`).
- Le portail est dans un bois : le feuillage des arbres masque le sol en vue oblique ; en vue verticale à 30 m les tirets bleus sont nets (`portail-sud-vue-verticale.jpg`).
- Quand un tracé incertain suit une voie actuelle (voies 1474856675 et 1474856676 le long de la voie 96811604, au sud d'Outreau), les 8 cm au-dessus du sol étaient sous le ballast et les rails : invisible. Corrigé en posant le pointillé à 30 cm du sol (au-dessus des rails actuels), 3,1 m de large (au lieu de 2,2) avec un liseré sombre autour de chaque tiret, car le tiret gris se confondait avec un sol gris de jour (`validation-incertain-liseré-jour.png`). Conséquence connue : le pointillé flotte jusqu'à 30 cm au-dessus du sol (c'est un marqueur de statut, pas un rail ; il n'a ni ballast ni rail).

### 14.2 Raccordements et extrémités libres : vérification automatique

Nouveau : `tools/boulogne/verifier-raccords.mjs` (`node tools/boulogne/verifier-raccords.mjs`, code de sortie 1 en cas d'anomalie) ; il écrit `docs/rails-raccords.csv`. Il contrôle les 204 voies des 3 couches : voies dégénérées, nombre de nœuds incohérent, nœud à deux positions, voie présente dans deux couches, jonction manquante (une extrémité posée sur une autre voie sans nœud commun, seuil 1,5 m), cassure (deux bouts face à face dans l'axe à moins de 5 m sans nœud commun). Résultat : aucune anomalie, 332 extrémités reliées par un nœud, 76 extrémités libres classées :
- Réseau actuel (30) : 19 impasses confirmées (heurtoir OSM), 6 limites du jeu (secteur absent), 3 lacunes possibles, 2 voies parallèles voisines.
- Anciennes emprises (18) : 1 impasse confirmée, 8 impasses non étiquetées, 1 lacune possible, 1 limite des données OSM, 7 limites du jeu.
- Statut non confirmé (28) : 8 impasses confirmées, 6 impasses non étiquetées, 10 lacunes possibles, 4 voies parallèles voisines. Aucune limite de données ni de jeu : le complexe est entièrement dans la zone.
- « Lacune possible » : le bout d'une autre voie est à moins de 30 m sans nœud commun (par exemple 95918640 et 95918645 au Portel, 17 m ; 630767404 et 632135314 à Outreau, 10 m ; 95941545 et 942590657 à Boulogne, 26 m). Rien n'est ajouté : OpenStreetMap ne dit pas s'il s'agit d'une impasse ou d'une voie coupée. « Impasse non étiquetée » : aucun heurtoir OSM et aucun autre bout proche ; une impasse réelle ou une voie non prolongée dans les données, indiscernable sans source.
- Raccord avec le réseau actuel : 4 nœuds communs, tous avec des voies actuelles : le tunnel de 1 851 m au portail d'Outreau (voie 772889692, nœud 1110364509), la voie 772889693 (même voie, 298 m plus loin), les voies 1474856675 et 1474856676 (voie 96811604, sud d'Outreau). Aucun nœud commun entre les emprises historiques (couche 2) et les voies incertaines (couche 3) : les deux couches ne se touchent qu'en proximité, pas en jonction.
- Contrôle visuel de ces points : jonction du spur d'Outreau, jonction sud, lacunes du Portel, d'Outreau nord et de Boulogne, faisceau d'Outreau, vue entre couches (`validation-raccords-jour-1.png` et `-2.png`). Sur ces vues, les tronçons se rejoignent bien aux nœuds communs ; les lacunes apparaissent comme de petits intervalles entre deux pointillés, sans rien d'ajouté.

### 14.3 Les trois couches, indépendamment

Test automatisé en jeu (navigateur sans fenêtre) à plus de dix endroits : pour chacun, tout caché, statut non confirmé seul, puis avec les anciennes emprises, puis statut non confirmé caché (emprises seules). Chaque couche s'affiche et se cache sans toucher les autres ; réseau actuel identique (état interne et positions/hauteurs des points mesurés, de 0 à 202 selon l'endroit) ; console sans erreur. Nuance de méthode : la mesure « écart ballast/surface » touchait les surcouches (écart passé de 0,10 à 0,02 m en un point sur 13) ; ce champ est exclu de la comparaison, l'état du réseau actuel est resté identique. Les mesures de la mission 5 et 6 avaient eu lieu sans pointillé sur les points mesurés.

### 14.4 Nuit et pluie

Paramètres du jeu `&heure=23` et `&pluie=1` (4 vues pour le statut non confirmé, 2 pour les emprises) :
- Statut non confirmé : de nuit les tirets sont très visibles, presque lumineux, car le matériau n'est pas éclairé (voulu : c'est un marqueur, mais il ressort plus que la scène) ; sous la pluie ils restent visibles, un peu plus pâles. De jour le liseré sombre les rend lisibles sur sol gris.
- Anciennes emprises : de nuit elles sont presque invisibles (bande sombre sur sol sombre) ; sous la pluie visibles. Je ne les ai pas rendues lumineuses : une emprise abandonnée n'est pas censée l'être (`validation-emprises-nuit-pluie.png`).
- Non vérifié : vent, brouillard dense, neige ; les captures de nuit sont prises à 23 h seulement.

### 14.5 Non testé

Pas de mesure d'images par seconde ; qualité « moyen » seulement ; pas d'inspection de chacune des 76 extrémités sur le terrain du jeu (seuls 7 points ont été vus) ; les captures n'ont pas été comparées à une carte ancienne. Les tests en jeu utilisent des scripts hors dépôt (`F:\VICE-WORLD-tests\rails-incertain-test.mjs`, `rails-histo-test.mjs`).

## 15. Mission 8 : atténuation du pointillé « statut non confirmé » de nuit

Sauvegarde avant modification : `F:\VICE-WORLD-sauvegarde-avant-pointille-nuit`. Une seule modification, dans `src/boulogne/rails-historique.ts` : la couleur du pointillé (gris et bleu du tunnel) est multipliée à chaque image par `1 − 0,5 × night`, où `night` est la valeur du jeu (0 le jour, 1 la nuit, déjà utilisée pour les fenêtres et les lampadaires). Le jour (`night = 0`) le facteur vaut exactement 1 ; à la pleine nuit la couleur est réduite de moitié ; au crépuscule la transition suit celle du jeu. Aucune lumière ni effet ajoutés. Tracés, positions, largeur de 3,1 m, hauteur de 30 cm, liseré : inchangés. Réseau actuel et anciennes emprises : non touchés.

### 15.1 Mesures avant/après (4 vues, mêmes caméras, captures `rails-annexes/pointille-nuit-avant-apres-*.png`, script `tools/boulogne/comparer-pointille.py`)

Luminance moyenne (0 à 255) des pixels du pointillé, avant → après, à côté de celle du terrain voisin :
- Nuit (23 h) : 84 → 50 (terrain 5), 144 → 92 (terrain 16), 138 → 88 (terrain 25), 125 → 77 (terrain 17). Baisse de 33 à 40 %, le pointillé reste 4 à 10 fois plus clair que le sol.
- Crépuscule (20 h 30, le jeu est déjà en « nuit ») : mêmes valeurs qu'à 23 h (84 → 50, 144 → 92, 128 → 87, 126 → 84).
- Jour : 72 → 72, 83 → 84, 90 → 90 ; la vue du faisceau d'Outreau passe de 74 à 80, mais la scène y varie d'elle-même d'une capture à l'autre (écart de 29 en moyenne entre deux captures sans la couche), ce n'est pas le pointillé. Le jour est inchangé par construction (facteur 1).
- Pluie (de jour) : 66 → 63, 78 → 78, 68 → 67, 80 → 80 : inchangé aux fluctuations de capture près.

### 15.2 Contrôles

Pour chaque vue, test en jeu : tout caché, statut non confirmé seul, avec les anciennes emprises, puis anciennes emprises seules : chaque couche s'affiche et se cache sans toucher les autres, réseau actuel identique (état interne et points mesurés), console sans erreur ; refait à 4 moments (jour, 23 h, pluie, 20 h 30). Compilation sans erreur.

### 15.3 Non testé

Une seule intensité essayée (0,5) ; pas de test sur écran très lumineux ou sombre autre que celui de la machine ; pas de mesure d'images par seconde ; la nuit est prise à 23 h et 20 h 30 seulement ; le jour n'a été comparé qu'à l'œil et par la luminance, pas image à image.

## 16. Mission 9 : modélisation des aiguillages (15/12/2026)

### 16.1 Ce que donnent les données

Les 105 nœuds `railway=switch` retenus (106 dans le CSV, un est hors des voies) ne portent ni type, ni côté, ni position des lames dans OpenStreetMap (étiquettes : opérateur, source, ref, électrification, « position:exact »). Tout est déduit de la géométrie : nombre de branches au nœud, angle de divergence, longueur de la voie déviée. Le nœud OSM est pris comme pointe des lames (hypothèse, non vérifiée au mètre). Détail appareil par appareil : `docs/rails-aiguillages.csv` (généré par `tools/boulogne/aiguillages-inventaire.py` depuis `window.__aiguillages()`), et colonne « jeu » de `rails-elements.csv`.

| Classe déduite | Nombre | Reconstruit |
|---|---|---|
| Aiguillage simple (3 branches) | 91 | 89 (60 visibles dans le jeu, 29 modélisés mais dans des secteurs absents du jeu) ; 2 non : divergence trop lente (1), branches incohérentes (1) |
| Nœud à 2 branches (la deuxième voie n'existe pas dans les données retenues) | 8 | 0 |
| 4 branches non alignées deux à deux (traversée-jonction ou bretelle ?) | 3 | 0 |
| Hors des voies retenues | 3 | 0 |

Usage déduit de la voie déviée (colonne « usage déduit », indicatif, orientation de circulation inconnue) : bifurcation 49, garage ou impasse 16, liaison entre voies 15, embranchement court 11, sans objet 14. Aucun appareil n'est classé « croisement » : aucun nœud n'a deux paires de branches alignées. La distinction bifurcation / convergence n'est pas faisable sans le sens de circulation.

### 16.2 Le modèle (aiguillage simple)

Pour chaque appareil reconstruit : deux lames effilées (6,5 m, en métal clair) sur la voie déviée avec plaques de glissement ; cœur en V à pointe (nez) placé au croisement du rail intérieur de la déviée et du rail voisin de la directe, avec deux ailes ; deux contre-rails ; traverses longues tous les 0,6 m couvrant les deux voies ; bande de ballast continue sous l'appareil qui suit le relief (relevée de 6 cm au plus). Les rails ordinaires sont coupés sous les lames pour éviter tout doublon ; l'écartement reste de 1,435 m. Tout est regroupé par case de 250 m dans les maillages existants (une mesh par matériau, traverses instanciées) : pas d'objet par appareil. Option d'adresse `&aiguilles=non` : sans le détail (comparaisons avant/après).

### 16.3 Contrôles faits

- Captures vue verticale et oblique de 3 appareils à Boulogne-Ville et Saint-Martin (côté gauche, côté droit, 3,8° à 4,7°) et 4 autres angles (1,6° à 8,4°), avant/après, à côté de la photo aérienne IGN (`rails-annexes/aiguillages-photo-avant-apres.png`, `aiguillages-oblique-avant-apres.png`).
- Mesure : 3 passages de 4 s, images par seconde 231, 226, 236 sans le détail contre 234, 236, 240 avec (machine de développement, vue à Boulogne-Ville) ; triangles des rails 319 008 → 327 886 (+2,8 %) ; traverses visibles 23 460 → 22 078 (les traverses ordinaires sous les appareils sont retirées) ; hauteur des rails par rapport au sol (2 061 points) : médiane 0,10 m, 5 % à −0,02 m, 95 % à 0,22 m dans les deux cas.
- Les trois couches (réseau actuel, anciennes emprises, statut non confirmé) restent indépendantes : test refait sur 3 vues, réseau actuel identique, console sans erreur. Compilation sans erreur.

### 16.4 Limites et non testé

- Les appareils sont tous de la même famille (aiguillage simple) ; ils ne sont pas tous adaptés à leur configuration réelle : aucune comparaison à une photo de chacun, et la photo aérienne IGN est trop floue à cette échelle (20 m) pour confirmer cœur ou lames. Seuls 7 appareils ont été regardés de près.
- Les lames sont dessinées en position « directe » par convention ; rien n'est animé, aucune commande (moteur, tringlerie, boîtier) n'est dessinée : non documentée.
- Les 3 appareils à 4 branches, les 8 nœuds à 2 branches, 3 hors réseau, 1 divergence trop lente (2954481532, 54 m) et 1 incohérence ne sont pas reconstruits. Les 29 appareils de la zone Wimille / Pont de Briques sont modélisés mais ce secteur n'existe pas dans le jeu : non vérifiés en image.
- Pas de test des limites de secteur et des appareils proches d'un pont ou d'un passage à niveau ; les images par seconde ne sont mesurées qu'à un endroit. Les bords de ballast montrent encore de petits défauts à quelques endroits.

## 17. Grand chantier, étape 1 : secteurs étendus (15/12/2026)

- 15 secteurs ajoutés au jeu, hors des 6 communes, parce que des voies du réseau actuel y entraient : 10 vers Pont-de-Briques et le sud d'Outreau (x 250 à 2750, z 3750 à 5750) et 5 au nord-est de Wimereux (x 4750 à 6250, z −8250 à −7750). Données IGN (BD TOPO et RGE ALTI, Licence Ouverte 2.0) par `tools/boulogne/import.mjs --tout --extra=…`, sans échec ; manifeste de 314 à 329 secteurs. Les secteurs sont étiquetés « extension ferroviaire ».
- Résultat : les 29 appareils de Wimille / Pont-de-Briques sont maintenant construits (89 visibles sur 105, aucun modélisé en secteur absent). Vérification des raccordements : aucune anomalie. Vue vérifiée : gare de Pont-de-Briques (bâtiment, faisceau, signaux).
- Limites : `horizon.json` (lointain) n'a pas été recalculé pour ces secteurs ; pas de .bati / .decor / .osm / sol photo pour ces 15 secteurs (le jeu les traite comme facultatifs) ; le nord-est, la vue montre un terrain nu avec une route, aucune voie vérifiée à cet endroit.
- Rien d'autre du chantier (équipements, ouvrages, historique) n'est commencé : voir `docs/REPRISE-RAILS.md`.

## 18. Étape 2 : caténaires (15/12/2026)

- Sources consultées avec Edge visible : Google Maps en vue satellite (faisceau de Pont-de-Briques : poteaux de caténaire entre les voies, rangées de wagons) et Google Street View (boulevard Beaucerf à Boulogne ; image de juin 2025 : grand mur de soutènement, portique à signal, supports de caténaire). Ces images ne sont pas copiées dans le dépôt : simples références visuelles.
- Données : le champ « electrified » d'OpenStreetMap (86 voies sur 134 ; tension 25 kV). Les voies de service sans ce champ n'ont pas de caténaire : cohérent avec la photo de Pont-de-Briques (le grand faisceau de service n'a pas de poteaux).
- Rendu (rails.ts) : poteaux en acier galvanisé tous les 60 m, sur le côté de la voie, à 2,1 m au moins de l'axe de toute autre voie, avec socle béton ; console et tirant ; fil de contact à 5,3 m au-dessus du rail avec zigzag de 20 cm ; porteur avec pendules. Une voie qui n'a pas de place pour son poteau s'appuie sur celui d'une voie voisine (console longue jusqu'à 14 m). 699 poteaux ; 25 appuis sans poteau à moins de 14 m (fil dessiné quand même). Coût : environ 13 % de triangles en plus près de Boulogne-Ville (327 886 → 370 494), sans changement du nombre de traverses. Option d'adresse `&caten=non`.
- Pas fait / non testé : ponts, tunnels (rien dans les tunnels), portiques de faisceau (consoles longues à la place), côté réel des poteaux et type exact non documentés, nombre de poteaux non comparé à la réalité, hauteur du fil non vérifiée sur place, caténaire sur les ponts dessinée à partir du tablier sans contrôle. Pas de mesure d'images par seconde.

## 19. Étape 2 : passages à niveau (15/12/2026)

- Données : type de barrière (`crossing:barrier` = half, double_half ou no), feux (`crossing:light`) et cloche d'après OpenStreetMap ; route qui croise (direction, largeur de chaussée) d'après les routes IGN, calculée par `tools/boulogne/pn-routes.py` et écrite dans `rails-actuel.json` (champs rx, rz, w, bar, feu). 20 nœuds sur 21 ont une route ; le 21e (nœud 7615435529, sans barrière) n'a rien.
- Rendu : les nœuds à moins de 14 m forment un seul passage. Par sens d'arrivée : mât avec croix de Saint-André (blanche, filet rouge), deux feux rouges si feux, demi-barrière rouge et blanche dessinée relevée (au repos) du côté droit de la route ; deux par sens pour « double_half » ; croix seule pour « no ». Les barrières sont à 3,4 m des rails extrêmes et à la demi-largeur de chaussée plus 1 m de l'axe.
- Contrôle : captures de deux passages (Saint-Martin, `docs/rails-annexes/passage-a-niveau-jeu.jpg`). Vérifiés visuellement : équipements présents, orientés vers la route, au sol.
- Non fait / non testé : barrières animées, cloche, cabine de commande, largeur réelle des routes (IGN donne souvent 3 ou 4 m par défaut), côté réel des mâts, comparaison point par point avec Street View, passages dans le sud (Pont-de-Briques) et au nord-est non regardés de près.

## 20. Étape 3 : ouvrages (début, 15/12/2026)

- Requête IGN (BD TOPO, construction_lineaire et construction_surfacique) sur les 52 secteurs qui contiennent des voies, enregistrée dans `tools/boulogne/ouvrages-ign.json` : 42 ponts et 6 ponts surfaciques, 36 murs, 12 quais, 4 tunnels, 7 ruines, 2 murs de soutènement, 1 barrage. À moins de 20 m d'une voie : 13 ponts, 4 tunnels, 1 mur, 6 quais, 1 barrage, 1 mur de soutènement (les ponts et tunnels sont déjà dessinés à partir d'OpenStreetMap).
- Dessiné : le mur de soutènement de Boulogne-Ville (263 m, de (576, 873) à (449, 1031), 20 premiers mètres à Saint-Martin). Il correspond au grand mur du boulevard Beaucerf vu sur Street View (juin 2025). Fichier `rails-ouvrages.json` produit par `tools/boulogne/rails-ouvrages.py`. L'IGN ne donne pas la hauteur : déduite du relief de chaque côté (1 à 4 m), mur décalé de 1,5 m vers le côté bas parce que le relevé du sol (pas de 5 m) arrondit la pente et enterrait le mur. Forme générique : pas de contreforts, pas de chaperon, pas de texture de pierre.
- Pas fait : les ponts routiers qui passent au-dessus des voies (passages sous les routes), tranchées, talus, remblais, ouvrages du port, raccordements industriels ; les hauteurs réelles du mur (Street View suggère plus haut, environ 5 m, que le relief IGN).

## 21. Étape 1 (suite) : signaux (15/12/2026)

- Données : 25 nœuds `railway=signal` dans OSM, 18 dans la zone du jeu. Aucun type, aucun sens, aucun côté (seulement `operator` SNCF Réseau et `source` = PCRS raster 2024). Tous les points sont posés SUR l'axe d'une voie (un seul à 2,3 m). Le type de chaque signal reste donc inconnu.
- Référence réelle : Street View (N1, Boulogne-sur-Mer, juin 2025, vers le signal 9960178399) : mât en treillis d'acier avec échelle, petite plate-forme à garde-corps, tête rectangulaire noire à feux superposés. Capture de travail hors dépôt (images Google = référence seulement).
- Rendu : ce mât en treillis (4 montants, croisillons tous les 0,8 m, échelle côté opposé à la voie, plate-forme à 4,3 m), tête noire à liseré blanc et 4 verres. Feux ÉTEINTS (l'état n'est pas connu). Captures avant/après : `docs/rails-annexes/signal-avant.jpg`, `signal-apres.jpg`.
- Non vérifié : le côté du mât (par convention à 2,7 m à droite du sens de dessin), le sens de la tête, le type exact de chaque signal (carré, feu d'annonce, feu de manœuvre bas…), un seul signal comparé à une photo. Les 7 signaux hors zone ne sont pas dessinés.

## 22. Étape 2 : gares et quais (15/12/2026)

- Constat : 10 quais OSM (dont un ancien quai désaffecté hors du réseau actuel) pour 4 gares dans la zone : Boulogne-Ville (3 quais), Boulogne-Tintelleries (2), Wimereux (2), Pont-de-Briques (2). Les grandes verrières de Boulogne-Ville étaient des bâtiments IGN « Indifférencié » de 10,5 m de haut dessinés en blocs pleins.
- Référence : Google Maps satellite (Boulogne-Ville : deux grands auvents à panneaux jointifs au-dessus des quais, bâtiment de gare long et clair côté ville) et Street View (côté parvis uniquement ; les quais ne sont pas visibles depuis la rue).
- Fait : `tools/boulogne/rails-auvents.py` repère les bâtiments IGN posés à plus de 70 % sur un quai (usage « Indifférencié » ou « Annexe ») -> `public/data/boulogne/rails-auvents.json` : 4 auvents (2 grands à Boulogne-Ville, 2 petits abris). `monuments.ts` ne redessine plus ces blocs (liste AUVENTS) ; `rails.ts` les dessine ouverts : toit mince gris sur poteaux tous les 12 m. Les collisions des anciens blocs restent. Bande blanche de sécurité le long des bords de quai côté voie. `&rails=non` redonne les blocs d'origine.
- Captures : `docs/rails-annexes/gare-avant-bvhaut.jpg`, `gare-apres-bvhaut.jpg`, `gare-apres-bvquai.jpg`, `gare-apres-tint.jpg`.
- Valeurs SUPPOSÉES, non mesurées : hauteur du toit (5,6 m au-dessus du quai, 2,6 m pour les abris), écartement des poteaux, couleur. Les bâtiments de gare eux-mêmes (hall, bâtiment voyageurs) restent les blocs IGN. Hauteur des quais fixée à 0,72 m partout (non vérifiée par gare). Pas de bancs, abris vitrés, escaliers ni panneaux de quai : non dessinés faute de plan fiable.
- Non fait : Wimereux et Pont-de-Briques non regardés en captures ; la bande blanche est peu visible, non vérifiée de près.

## 23. Étape 3 (suite) : ponts routiers au-dessus des voies (15/12/2026)

- Données : `tools/boulogne/rails-ponts-routiers.py` liste les routes OSM en pont (`level` > 0) à moins de 25 m d'une voie hors pont -> `public/data/boulogne/rails-ponts-routiers.json` : 15 routes (dont 2 petites routes empierrées, 2 de type autoroutier, 1 sentier ignoré). Le jeu les traçait comme une surface plate sans épaisseur ni bords ; la tranchée est déjà creusée dessous.
- Référence : Street View, pont de Terlincthun (Wimereux, 50.746249 / 1.607606) : pont en béton, balustrade blanche à jours, talus très raides jusqu'aux voies. Un seul pont comparé.
- Rendu (`rails.ts`) : là où le tablier est à plus de 1,2 m du sol : dalle de 0,7 m sous la chaussée (largeur route + 1 m), balustrade blanche (soubassement, main courante, balustres tous les mètres) des deux côtés. Captures : `docs/rails-annexes/pont-routier-*.jpg`.
- Non fait : culées et piles (inutiles tant que le terrain est creusé sous le tablier), parapets propres à chaque pont (forme unique pour les 15), trottoirs, éclairage, talus empierrés de la tranchée (la couleur grise sombre des talus vient du terrain, non touchée). Un seul pont vérifié en capture du jeu ; les 14 autres non regardés. Ponts qui portent la voie ferrée (déjà gérés avant) non retouchés. Les ponts « Quai », « Mur », « Ruines », « Barrage » de l'IGN ne sont pas traités.

## 24. Étapes 4 à 6 : port, appuis de caténaire, ballast, aiguillages (15/12/2026)

- Port et raccordements industriels (réseau ACTUEL) : le réseau actuel ne contient qu'un embranchement (117 m, nœud 772889692 à Outreau). Les autres voies du port (faisceau Loubet, hoverport, aciéries) sont désaffectées : elles relèvent de l'étape historique. Huit voies « en service » d'OSM mais « non exploité » à l'IGN, toutes à Outreau (95805083, 96811602, 560842709, 560842710, 772889693, 1128207598, 1128207599, 1474856675/6, environ 2,1 km), ont été regardées : Google Maps satellite (Outreau, rue Roger Salengro / rue Camille Desmoulins) montre une voie encombrée de végétation le long de la rue Camille Desmoulins ; Street View de cette rue ne montre qu'un mur de béton et des buissons (photo de 2013). Résultat : l'état « en service » ne peut pas être confirmé depuis le ciel ni la rue. Elles restent en couche « statut non confirmé » (aucun changement de rendu). Captures de travail hors dépôt.
- Appuis de caténaire : 25 points de fil sans poteau (aucun emplacement libre à moins de 14 m) -> 1. `rails.ts` cherche maintenant un poteau jusqu'à 8 m de la voie et décalé de 3 à 9 m le long de la voie, toujours à 2,1 m au moins de toute voie : +20 poteaux (699 -> 719). Mesure : `window.__caten()` (champ `recours` = positions des poteaux ajoutés). Captures : `docs/rails-annexes/caten-recours-c1.jpg` (Boulogne-Ville, 12 de ces poteaux sont autour des quais) et `-c2.jpg` (Pont-de-Briques). Un point reste sans appui. Le type réel et le côté des poteaux restent non documentés.
- Ballast : le bord dentelé vu sous le pont de Terlincthun vient du relief du sol (grille de 5 m), pas du profil du ballast. Essai : flancs approfondis à -1,2 m, comparaison sur la même vue : aucun gain visible, essai ANNULÉ (profil d'origine rétabli). Défaut non corrigé.
- 16 aiguillages non reconstruits : aucune nouvelle donnée fiable obtenue (OSM ne donne ni type ni côté ; le satellite ne donne pas la topologie des branches) : rien reconstruit, rien inventé. Liste inchangée dans `docs/rails-aiguillages.csv`.
- Pas fait : tranchées et talus (leur couleur sombre vient du terrain, non touché), ouvrages du port.

## 25. Étape 4 : réseau historique, enquête (15/12/2026) et niveaux de détail

- Contenu actuel de la couche historique (`&histo=oui`, `rails-historique.ts`) : 19 voies OSM `disused` / `abandoned` dans la zone (environ 9,9 km), dessinées en bande de terre envahie d'herbe, sans rails (aucun rail visible sur la photo aérienne actuelle) ; couche « statut non confirmé » (`&incertain=oui`) en pointillé.
- Recherche de tracés des lignes disparues (Boulogne-Maritime, Boulogne-Le Portel et Boulogne-Bonningues à voie métrique, tramways) : (1) recherche Google : aucune carte ancienne ni donnée de tracé trouvée pour le quai Gambetta / l'embranchement de Boulogne-Maritime ; (2) OpenStreetMap contient une relation « Ligne de Boulogne à Bonningues » (18005596, `railway=abandoned`, d'après le cadastre 2009) : lue en entier par l'API OSM (65 Ko, 30 tronçons, 14,98 km) puis convertie en mètres du jeu : TOUS les points sont à plus de 20 km à l'est de la zone (x de 20 000 à 28 000, zone limitée à 6 250) ; le dernier tronçon proche, 478719887 (2 945 m, `razed`), commence à x = 20 092. Aucun mètre exploitable. (3) Aucune donnée `razed` ni `tram` dans `tools/boulogne/rails-osm.json`. Aucun tracé fiable des lignes disparues dans la zone : RIEN n'a été reconstruit et RIEN n'a été inventé. Fichiers de travail hors dépôt : `F:\VICE-WORLD-tests\histo\` (relation XML, `lire-rel.py`).
- Pistes restantes (non faites) : cartes d'état-major / cadastre ancien des Archives départementales, inventaire du patrimoine Hauts-de-France (photos de la gare maritime), OpenHistoricalMap ; dessiner des rails rouillés sur les voies `disused` serait une supposition (OSM `disused` = voie encore posée, mais la photo aérienne n'en montre pas).
- Niveaux de détail (réseau actuel) : les petits détails (matériaux acier, blanc, noir, rouge, cœur : caténaires, mâts de signaux, balustrades, bandes de quai, consoles) ne s'affichent plus qu'à moins de 500 m (+ 175 m de marge de case) au lieu de 1 100 m ; ballast, rails, béton et pierre restent à 1 100 m, traverses 3D à 170 m. Mesure (`window.__railsEtat()`, nombre de triangles affichés) : au centre de Boulogne-Ville, 49 394 triangles de détail au lieu de 54 698 ; à 800 m d'un secteur : 0 au lieu de 23 979 (sur un total d'environ 127 000, soit 19 % en moins). Non mesuré : le nombre d'images par seconde ; seulement 14 cases sur 108 étaient construites pendant la mesure ; les poteaux disparaissent d'un coup à 500 m (pas de fondu).

## 26. Tranchées et talus (15/12/2026, reprise)

- Constat : le terrain est habillé par la photo aérienne IGN ; dans les tranchées, les pentes raides y apparaissent en gris sombre (ombres et arbres étirés). Référence Street View (Terlincthun) : talus herbeux et buissonneux, en partie revêtus de pierre.
- Fait (`rails.ts`) : là où le sol monte d'au moins 1,8 m au-dessus de la voie à moins de 15,5 m, une bande d'herbe et de terre suit le sol (8 cm au-dessus) du ballast jusqu'au sommet de la pente, des deux côtés ; texture générée, `&talus=non` la retire. Captures : `docs/rails-annexes/talus-avant.jpg`, `talus-apres.jpg`, `talus-apres-haut.jpg`.
- Incertain / non fait : revêtements en pierre ou en béton des talus, buissons, grillages, talus de remblai (voie au-dessus du sol), couleur réelle ; un petit pic vert est visible près d'une culée de pont (artefact non corrigé) ; seul le secteur du pont de Terlincthun a été regardé, les autres tranchées non.

## 27. Hall de la gare de Boulogne-Ville (15/12/2026, reprise)

- Constat : les blocs IGN de la gare (secteur 1203_14139, bâtiments 247, 279, 280, 281, usage « Commercial et services ») étaient dessinés en brique rouge à toit incliné avec devantures d'arcades, comme un immeuble de commerces. Références : Street View (parvis, juin 2025) : bâtiment clair à longues rangées de fenêtres à cadre bleu, hall à toit courbe en béton avec façade vitrée ; Google Maps satellite : toits plats (mousse sombre côté nord, bande blanche le long des quais).
- Fait : attributs des 4 blocs `murs = '3'` (béton) et `toit = '4'` (plat) dans `public/data/boulogne/1203_14139.bati.json` (sauvegarde de l'original : `F:\VICE-WORLD-sauvegarde-avant-hall`). Résultat : façade en béton/enduit gris à toit plat. Captures : `docs/rails-annexes/hall-avant-f1.jpg`, `hall-apres-f1.jpg`, `hall-apres-h1.jpg`.
- Non fait / incertain : le dessin reste un immeuble générique (devantures d'arcades, fenêtres standard) ; le hall à toit courbe et façade vitrée n'est PAS reconstruit (aucune mesure, un seul angle de photo) ; la teinte exacte (blanc réel contre gris du jeu) et la hauteur des étages ne sont pas vérifiées ; je ne sais pas lequel des 4 blocs est le hall lui-même.

## 28. Mobilier des quais (15/12/2026, reprise)

- Données : `tools/boulogne/rails-quais-mobilier.py` lit les étiquettes OSM des quais (`bench`, `lit`, `shelter`, `bin`) -> `rails-quais-mobilier.json` : 4 quais ont un banc (2 à Boulogne-Ville, 2 à Tintelleries), 2 à Boulogne-Ville sont éclairés. Les autres quais n'ont AUCUNE étiquette : inconnu, donc rien dessiné.
- Rendu (`rails.ts`) : un banc en bois à piètement d'acier tous les 24 m au milieu du quai ; un lampadaire à crosse de 4,5 m tous les 18 m sur les quais éclairés. Capture : `docs/rails-annexes/quai-mobilier-m1.jpg` (quai de Boulogne-Ville).
- Non fait : escaliers et passages souterrains (aucune donnée : pas de `highway=steps` près des quais), abris vitrés, poubelles, panneaux de numéro de voie, horloges, affichage ; formes, hauteurs et espacements génériques, non mesurés sur photo.

## 29. Quais de Wimereux et de Pont-de-Briques (15/12/2026, reprise)

- Références : Google Maps satellite (les deux gares) ; Street View à Wimille-Wimereux (place Emmanuel Vanhoutte, juin 2025 : bâtiment de gare beige à toit de tuiles orange, petit abri vitré sur le quai) ; Pont-de-Briques : AUCUN Street View exploitable (écran noir), satellite seul (deux quais longs et étroits, double voie, une bande blanche de sécurité visible, poteaux de caténaire fins, aucun auvent).
- Comparaison avec le jeu (captures `docs/rails-annexes/gare-wimereux-pdb-*.jpg`) : implantation des quais et des voies correcte aux deux gares ; pas d'auvent (juste). Écart corrigé : le toit du bâtiment de gare de Wimereux (bâtiment 365 du secteur 1204_14150) était gris ardoise ; mis en tuiles (`toit = '1'` dans `1204_14150.bati.json`, sauvegarde dans `F:\VICE-WORLD-sauvegarde-avant-hall`).
- Incertain / non fait : abri vitré du quai de Wimereux (vu une fois sur Street View, position non relevée, non dessiné) ; mobilier des deux gares inconnu (aucune étiquette OSM de banc) donc rien dessiné ; matière des murs du bâtiment de Wimereux (le jeu le montre en enduit gris-bleu, la photo montre du beige : non modifié) ; Pont-de-Briques : bâtiment voyageurs non localisé.

## 30. Ponts routiers : comparaison avec Street View (15/12/2026, reprise)

Street View regardé sur les 9 sites restants (10 avec Terlincthun). Constat : la balustrade blanche n'existe qu'à Terlincthun ; la plupart des ponts ont un garde-corps métallique galvanisé (ou des glissières). Le champ `style` des routes de `rails-ponts-routiers.json` (script `rails-ponts-routiers.py`, liste `STYLES`) choisit le dessin :

| Site (jeu x, z) | Lieu | Style | Vérifié |
|---|---|---|---|
| 290, -2300 | Terlincthun (Wimereux) | balustrade blanche | oui |
| -12, 2404 | N1, viaduc au-dessus du faisceau d'Outreau | garde-corps métal | oui |
| 410, -141 | rue Dutertre, Boulogne (vue sur la gare) | parapet de pierre à chaperon | oui |
| 554, -3335 | route empierrée (Wimille) | métal | NON (Street View noir) |
| 1370, -5688 | rue des Garennes, Wimereux (balustres métalliques) | métal | oui |
| 1989, 5155 | rue Edmond Madare, Saint-Étienne-au-Mont | parapet de béton bas (+ glissière de l'autre côté, non dessinée) | oui |
| 2592, 5779 | route empierrée (Condette) | métal | NON (la vue ne tombait pas sur le pont) |
| 4112, -6538 | chemin du Mont Duez, Wimille | métal | oui |
| 4830, -7343 | rue de Conincthun, Beuvrequen | métal (glissière) | oui |
| 6211, -8127 | A16, Beuvrequen | métal (glissières, séparateur béton non dessiné) | oui |

Rendu : garde-corps métal = main courante, lisse basse, poteaux tous les mètres (matière claire) ; parapet de pierre : mur de 1 m à chaperon ; parapet béton : mur plein de 0,9 m. Captures : `docs/rails-annexes/pont-n1-metal.jpg`, `pont-dutertre-pierre.jpg`.
Non fait : séparateurs centraux, glissières, grillages et candélabres des ponts routiers, trottoirs, hauteurs réelles ; les sites 5 à 9 et le pont de la route empierrée n'ont pas été regardés en capture du jeu (seuls les sites 1, 2 et Terlincthun l'ont été) ; sites au-delà de x = 4 000 probablement hors de la zone jouable.

## 31. Vérification visuelle d'ensemble (15/12/2026, reprise)

- Signaux : captures de jour à 4 positions supplémentaires (nœuds 5408642317, 9264210060 zone, 9291837429/30, 9910373129). Mât en treillis, échelle, plate-forme et tête visibles et posés au sol à 3 endroits (`docs/rails-annexes/signaux-verif-g3.jpg`, `-g4.jpg`) ; à un endroit (808, 4287) la caméra était derrière un poteau de caténaire et le signal n'a pas été vu. Vu de dos (côté opposé aux feux), la tête paraît noire et pleine : normal pour le dessin actuel. Écart connu : deux signaux voisins (9291837429/30) apparaissent côte à côte sur deux voies, cohérent avec leurs positions OSM.
- Auvents de Boulogne-Ville, mobilier de quai, ponts routiers (3 sites), talus de tranchée : vus en captures dans les sections 22 à 30.
- Passages à niveau et mur de soutènement : non revus dans cette reprise (vérifiés dans les sections 19 et 20).
- Pas testé : conduite, FPS, nuit, pluie (les captures sont de jour, `&heure=13`).

## 32. Vérification complète de jour et références (15/12/2026, reprise 3)

Captures du jeu en plein jour (`&heure=13`), fichiers `docs/rails-annexes/verif2-*`.

- Ponts routiers : 9 vus sur 10 (Terlincthun, N1, rue Dutertre, route empierrée de Wimille, rue des Garennes, rue Edmond Madare, chemin du Mont Duez, rue de Conincthun, A16). Les garde-corps correspondent aux photos (blanc à Terlincthun, parapet de pierre, parapet béton, métal ailleurs). Pont de Condette (2592, 5779) : pas vu, la caméra tombait sur une rue sans pont visible, état inconnu. Défauts restants : tabliers en dalle épaisse blanche à bord net (pas de culées ni de rampes), parapets pierre et béton en segments un peu décalés.
- Signaux : 18 sur 18 ont maintenant un mât. Le signal du nœud 9264210060 (808, 4287) n'était jamais dessiné : son nœud OSM n'appartient à aucun tracé. Repli sur la voie la plus proche à moins de 6 m (voie à 3,0 m). Côté du mât = côté droit du sens de dessin, donc supposé (OSM ne donne pas de côté).
- Passages à niveau : 3 sites revus (Tintelleries, Saint-Martin, 1823/-6034) : croix, feux rouges, demi-barrières, mât au sol. Les 2 autres sites (5283/-7824, 909/4353 et sans barrière) non revus de près.
- Mur de soutènement : visible (mur gris sombre, 1 à 4 m, forme générique). Hauteur réelle probablement plus grande (voir section 20), pas de pierre.
- Talus : bande d'herbe continue le long des tranchées ; les pics verts de la culée de l'A16 (parois quasi verticales, > 1,3 m de dénivelé par mètre) sont supprimés : plus de bande là où la pente est plus raide (avant/après `talus-pic-avant-a16.jpg`, `talus-pic-apres-a16.jpg`). Conséquence : plus de talus sous les culées elles-mêmes.
- Gares : Boulogne-Ville (façade, quais, bancs, lampadaires, auvents sur poteaux) et Wimereux (bâtiment à toit de tuiles, banc, lampadaire, bande blanche de quai) cohérents. Pas d'abri vitré à Wimereux, pas de hall courbe à Boulogne-Ville.
- Fichiers de bâtiments modifiés à la main : `1203_14139.bati.json` (bâtiments 247, 279, 280, 281 : murs=3, toit=4) et `1204_14150.bati.json` (bâtiment 365 : toit=1) ; comparés aux sauvegardes `F:\VICE-WORLD-sauvegarde-avant-hall` : seules ces 9 valeurs diffèrent, et les sauvegardes sont identiques à la version Git d'avant (empreintes b6dd29ec et d284f914).

Références cherchées, rien d'exploitable pour dessiner (pas de géométrie inventée) :
- Hall de Boulogne-Ville : une source indique que la gare a été reconstruite en 1962-1963 après la guerre ; aucune dimension, aucun plan, aucune description de toit ou de façade vitrée trouvés. Il manque : emprise et hauteur du hall, forme du toit (courbe ou non), surface vitrée, plans de la reconstruction (archives SNCF, Inventaire général Hauts-de-France / base POP, architecte de la reconstruction). Photos Street View de l'intérieur ou de la façade à prendre depuis la place.
- Abri vitré de Wimereux : le site de la gare (nommée « Wimille - Wimereux ») ne décrit pas les abris de quai. Il manque : nombre, longueur, hauteur et emplacement exacts de l'abri ; mesure possible seulement avec une photo de face (Street View ne passe pas sur le quai) ou un relevé.
- Revêtement de pierre des talus : l'Inventaire de la ligne Paris-Calais cite les ponts n° 2 (rue Dutertre) et n° 3 (boulevard Clocheville) et les tunnels, mais aucun dossier sur le talus ou le mur du boulevard Beaucerf. Il manque : localisation des tronçons en pierre, hauteur, appareil. Une publication du Parc des Caps et Marais d'Opale sur les murets de pierre du Boulonnais décrit des murets agricoles, pas des talus ferroviaires : non applicable.

## 33. Ponts routiers : reconstruction des ouvrages (15/12/2026, reprise 4)

Avant : chaque pont était une suite de blocs plats de 70 cm, sans pente, donc en escalier ou disjoints sur les rampes, sans culées, et sous-face noire (`pont3d-*-avant.jpg`).
Après : `rails.ts`, bloc « ponts routiers » entièrement refait (`pont3d-*-apres.jpg`).

Références utilisées (aucune n'est copiée dans le dépôt) :
- Satellite Google (20z) sur les 11 sites : forme en plan, biais, largeur, présence de murs de soutènement latéraux.
- Street View (sections 30 et 32) : type de garde-corps, parapets.
- Inventaire Hauts-de-France, dossier IA62000557 : pont de la rue Dutertre (Boulogne), 1865, ingénieur Petiet, « arche unique, pierre de taille, culées en moellons avec chaîne d'angle », surélevé en 1993 pour l'électrification.

Identification des sites :
- Condette (2592, 5779) : à l'image satellite, la D52 (rue Huret Lagache / Eugène Huret) ne franchit pas la voie ferrée, qui passe à environ 25 m ; l'ouvrage OSM enjambe le ruisseau des Dunes. Champ `franchit: "ruisseau"` ajouté dans `rails-ponts-routiers.json` (script `rails-ponts-routiers.py`) : il n'est plus dessiné comme pont de voie ferrée. Un pont sur ruisseau n'est pas reconstruit (hors sujet ferroviaire).
- Pont-de-Briques (1576, 4832) : tracé « sentier » = passerelle piétonne de la gare au-dessus des voies ; toujours pas dessinée (aucune vue de face ni de dessous).
- Les 9 autres : ponts routiers au-dessus de la voie (N1 en deux tabliers, Dutertre, Terlincthun D96, chemin de la Chapelle, rue des Garennes D242, rue Edmond Madare, chemin du Mont Duez, rue de Conincthun, A16 en deux tabliers).

Construction (tout est calculé au chargement à partir du relief réel) :
1. Les tronçons contigus d'un même pont sont réunis, puis rééchantillonnés tous les 2 m.
2. Tablier : dalle balayée en continu le long de la route (la pente suit la chaussée), profil à arêtes vives : dessus plat, fascia de 40 cm, débord de 45 cm, sous-face inclinée vers une épaisseur centrale. Béton texturé (joints de banchage, coulures) ; maçonnerie à assises de 40 cm pour le pont de pierre.
3. Culées : un mur en travers à chaque bout, posé au pied de la pente de la tranchée (premier point de l'axe à moins de 75 cm du point bas sous le tablier), de la sous-face du tablier jusqu'à 40 cm sous le sol, en tranches de 1 m qui suivent le terrain ; épaisseur 1 m, flancs fermés.
4. Parapets : balayés eux aussi, ils suivent la pente et se prolongent de 4 m au-delà du tablier (pierre à chaperon saillant, béton bas, balustrade blanche de Terlincthun, garde-corps métallique à main courante, lisse basse et poteaux).
5. Matériaux : béton `tablier`, pierre `culee`, légère émission pour que la sous-face ne soit pas noire.

HYPOTHÈSES, NON DOCUMENTÉES (à ne pas prendre pour des mesures) : épaisseur du tablier (portée / 22, entre 55 cm et 1,6 m), fascia de 40 cm, position et épaisseur des culées (déduites du relief, pas d'un plan), absence de piles et de murs en retour, forme de l'arche de la rue Dutertre (sous-face plate : l'inventaire dit « arche unique » sans en donner le profil), N1 et A16 sans piles intermédiaires alors qu'ils sont à 14 m et 36 m de haut (aucune photo de dessous).
Pas fait : passerelle de Pont-de-Briques, piles, murs en retour, séparateurs centraux et glissières de la N1 et de l'A16, trottoirs, éclairage, joints de chaussée, arche cintrée de Dutertre.
Vérifié en capture (jeu, de jour) : Garennes, Madare, Mont Duez, chemin de la Chapelle, Terlincthun, Dutertre (côté route), N1, A16 ; non revu : Conincthun. Pas testé : conduite sur les ponts, images par seconde, nuit, pluie. Le train des Tintelleries n'a pas été touché.

16 aiguillages non reconstruits : aucune donnée fiable nouvelle depuis la section 24 ; rien changé.

## 34. Recherche de piles et de la passerelle de Pont-de-Briques (15/12/2026, reprise 5)

Résultat : AUCUNE information supplémentaire exploitable ; les ouvrages de la section 33 sont conservés tels quels.

- Piles sous la N1 (viaduc d'Outreau, deux tabliers, courbe, environ 14 m de haut) : satellite 18z (Airbus/Maxar) : tablier continu avec ombre portée large côté sud-est, aucune pile identifiable à cette résolution (vue verticale). Street View : depuis la rue Roger Salengro, des garages et des maisons cachent le viaduc ; la rue Charles Pochet n'a pas de couverture (écran noir) ; depuis le tablier (juin 2025) on ne voit que le garde-corps métallique, des candélabres et un terre-plein central avec caniveau. Recherche web (viaduc RN1 Outreau, piles, longueur) : rien sur cet ouvrage (les résultats parlent du viaduc d'Echinghen sur l'A16, autre ouvrage, 1 301 m, piles jusqu'à 70 m). Piles : INCONNUES.
- Piles sous l'A16 (Beuvrequen, deux tabliers au-dessus de la ligne littorale) : satellite 17z, 19z et 20z : la ligne est un faisceau de deux voies en tranchée peu profonde, les deux chaussées passent au-dessus sans rien de visible entre les voies ; Street View sur les chemins voisins (Hardenthun) et sur l'autoroute : aucune vue de dessous. Recherche web : rien sur cet ouvrage. Piles : INCONNUES. Les deux tabliers sont courts (portée de l'ordre de la largeur de la tranchée), donc des piles intermédiaires sont peu probables, mais aucune source ne le dit.
- Passerelle de Pont-de-Briques : satellite 20z et 21z : une structure étroite traverse la tranchée des voies à hauteur des quais, mais l'image est floue et verticale ; Street View depuis la rue de la Gare et la D52 : écran sur les façades, aucune vue de face ni de dessous ; recherche web : la fiche SNCF indique un ascenseur desservant le quai 1 (donc un franchissement équipé), sans description de la structure. Largeur, hauteur, escaliers, couverture : INCONNUS. Toujours non dessinée.
- Culées et tabliers (section 33) : aucune source nouvelle sur leurs dimensions ; rien corrigé. Rappel : épaisseurs et culées sont des hypothèses déduites du relief.
- Contrôle en capture du jeu (de jour) du pont de Conincthun et de la vue haute du pont de Madare : tablier continu, garde-corps, culées au pied de la pente, cohérents. Rails et ballast près de Conincthun et de Madare montrent encore une bosse de ballast venue du relief (défaut ancien, section 24).
- 16 aiguillages : les raisons de la liste `rails-aiguillages.csv` n'ont pas changé (voie absente des données : 4 cas ; appareil à 4 branches non documenté ; divergence trop lente ; nœud hors réseau). Une vue satellite ne donne pas la topologie des voies, donc rien de reconstruit.
- Pas testé : conduite, FPS, nuit, pluie. Le train des Tintelleries n'a pas été touché.

## 35. Mur de soutènement du boulevard Beaucerf : refait en talus de moellons (15/12/2026)

- Avant : mur vertical mince (0,5 m) déduit du relief. Street View (sept. 2020, rive est du boulevard) montre en réalité un talus incliné d'environ 50 degrés revêtu de moellons gris bruts, végétation au sommet ; pas de chaperon ni de contreforts visibles.
- Après : revêtement de moellons (texture procédurale grise avec lichens) plaqué à 8 cm au-dessus de la pente réelle du terrain, sur ±9 m de la ligne IGN, par rangée de la première à la dernière maille de pente >= 0,35 m/m. Aucune hauteur ni épaisseur inventée : la forme suit le relief. Option `&moellons=non` pour comparer.
- Limites : le relief IGN (pas de 5 m) donne une pente irrégulière, quelques zones sombres restent ; hauteur réelle du talus non documentée.
- Captures : `docs/rails-annexes/talus-moellons-essai1.jpg` (plaques), `talus-moellons-apres.jpg` (continu).
- Extrémités de voie vérifiées (13 bouts sans voisin) : 4 vus en capture (Outreau 2949,6192 ; 169,3766 ; 6649,-8061 ; 540,1233) : raccordés ou impasses plausibles, aucun défaut évident.

## 36. Bosse de ballast sous les ponts (Conincthun, Madare) (15/12/2026)

- Cause : la voie suit le relief IGN ; sous un pont routier, le relief contient une crête étroite (tablier ou remblai routier compté comme sol), d'où une bosse de ballast de 1 à 2 m.
- Correction (`hauteurs()` de `rails.ts`, voies hors ponts) : la hauteur de voie est plafonnée à 0,6 m au-dessus de la corde entre les points situés à 35 m de part et d'autre ; les creux (tranchées) ne sont pas touchés, les extrémités restent sur le sol réel.
- Vérifié en capture : Conincthun (bosse disparue), Madare (pont routier au-dessus d'une voie plate), Boulogne-Ville (aucun changement visible). Captures : `ballast-conincthun-avant.jpg`, `ballast-conincthun-apres.jpg`.
- Non vérifié : tous les autres secteurs ; une vraie butte courte (moins de 70 m) de plus de 0,6 m serait aplatie à tort.

## 37. Aiguillages non reconstruits et anciennes emprises : nouvelle revue (15/12/2026)

- 16 aiguillages (liste dans `rails-aiguillages.csv`) : 5 « hors des voies retenues » ou hors des six communes (pas de voie dans le réseau), 7 « nœud à 2 branches » (ce n'est pas un aiguillage : simple jonction de deux tronçons d'une même voie, rien à ajouter), 1 divergence de 0,7 degré (deux voies quasi parallèles : géométrie OSM imprécise), 1 appareil à 3 branches incohérentes, 3 appareils à 4 branches (traversée-jonction ou bretelle, configuration non documentée). Aucune source nouvelle sur leur topologie : rien reconstruit, rien inventé.
- Tramways : nouvelle recherche web. Les archives nationales (cote TT 2349-2350) listent deux réseaux (1875-1898 et 1906-1929), la Compagnie des Chemins de Fer Économiques du Nord a obtenu en 1890 une ligne métrique Boulogne - Le Portel, exploitation électrique (TEB) jusqu'en 1951 : AUCUN tracé rue par rue accessible en ligne. Aucune emprise ajoutée.
