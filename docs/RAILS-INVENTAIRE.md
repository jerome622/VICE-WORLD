# Réseau ferroviaire des six communes : inventaire et enquête historique

Mission ferroviaire 1 (inventaire, 14/12/2026) puis mission ferroviaire 2 (enquête historique et validation, 14/12/2026). Rien n'est reconstruit dans le jeu. Carte : `docs/rails-carte.png`. Tableau complet, un enregistrement par élément (525 lignes : identifiant, commune, position dans le jeu, état, source, certitude, note) : `docs/rails-elements.csv`.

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
| Boulogne – Saint-Martin – Colembert – Bonningues-lès-Ardres (CEN, voie métrique, 43,2 km) | Concession du Portel à Bonningues le 20 mars 1890 ; Saint-Martin – Bonningues ouvert le 22 avril 1900 ; Boulogne (quai Chanzy) – Saint-Martin ouvert le 1er mai 1902 ; fermée le 31 décembre 1935 (fret conservé de Colembert à Bonningues jusqu'en 1947). Le centre du réseau est la gare de Saint-Martin-Boulogne, avec le dépôt et les ateliers. | Aucun tracé dans OSM ni IGN | Documenté par une seule source. Contredit l'idée du premier inventaire : Saint-Martin-Boulogne avait bien un réseau (métrique) aujourd'hui absent de nos données |
| Tramway de Boulogne-sur-Mer, lignes urbaines et ligne de Wimereux | Réseau de 1879 à 1951 ; ligne « Corps-de-Garde – Wimereux (église) » déclarée d'utilité publique le 8 octobre 1901 ; ligne de Wimereux abandonnée, concurrencée par les autocars (date non donnée). | Aucun | Documenté par une seule source |
| Tramway d'Aubengue à Wimereux | Concédé le 29 juin 1906 ; fonctionne de 1909 à 1914 ; saisonnier (17 mai – 15 octobre) ; 4,6 km, voie métrique, électrifié, du pont de Wimereux à l'hippodrome d'Aubengue ; raccordé en 1913 à la ligne de Wimereux du tramway de Boulogne. | Voir ci-dessous | Voir ci-dessous |
| Voies abandonnées au nord de Wimereux (OSM `268318056`, `268465455`, `268465465`, 5,8 km au total) | Aucun nom ni date dans OSM. Hypothèse seulement : un lien avec le tramway d'Aubengue, car la route d'Aubengue passe tout près. La géométrie ne coïncide pas clairement (le tramway partait du pont de Wimereux, ces voies partent d'un point plus au nord), donc non démontré. | Oui (OSM seul) ; sur la photo aérienne, le tracé suit une courbe régulière à travers champs, compatible avec une ancienne plate-forme, sans preuve de sa nature | À vérifier |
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
Un contrôle par Street View de ces équipements n'a pas été fait : le statut maximal pour eux reste « documenté par une seule source ».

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
6. Voies abandonnées de Wimereux : nom, date et fonction inconnus ; hypothèse du tramway d'Aubengue non démontrée.
7. Viaduc de la Liane (148 m) non localisé.
8. Aucun tracé disponible pour les lignes métriques (CEN, tramways) : à chercher dans des cartes anciennes.
9. Les 106 aiguillages, 28 passages à niveau, 25 signaux, 28 heurtoirs et 14 quais ne sont documentés que par OSM.

## 9. Reste à faire (avant toute reconstruction)

- Cartes anciennes (carte d'état-major, cartes IGN de 1950, plans de Boulogne) pour dater et localiser les lignes métriques et le réseau du port.
- Photographies aériennes historiques (1947 et suivantes) pour la plate-forme des voies disparues.
- Consulter un document SNCF Réseau ou un site local pour l'état des voies d'Outreau et du Portel.
- Street View sur un échantillon d'aiguillages, de passages à niveau et de signaux.
- Localiser la gare maritime, l'ancien dépôt vapeur, le faisceau Loubet et le viaduc de la Liane.
- Valider avec toi l'ordre de la reconstruction (plan de la mission 1 : ligne principale, faisceau de Boulogne-Ville, voies désaffectées du Portel et d'Outreau, anciennes lignes de Wimereux).
