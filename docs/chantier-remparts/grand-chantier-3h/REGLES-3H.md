# Grand chantier de 3 heures — règles communes (à lire en entier avant de toucher à quoi que ce soit)

Départ prévu 12 h 25 (heure du PC, vérifier avec `date`). **Plus aucune modification du code après 15 h 10. Rapport final de chaque agent avant 15 h 20.** Fin du chantier 15 h 25.
Tout écrire en français simple : l'utilisateur ne lit pas l'anglais (journaux, rapports, messages).

## Périmètre et protections
- Haute-Ville et remparts seulement : `src/boulogne/remparts.ts` (`inRemparts`). Rien ne doit changer en dehors. Chaque nouveauté doit être désactivable par `&remparts=non` (`rempartsOff()`).
- Ne JAMAIS défaire ni écraser ce qui existe : les 44 bâtiments corrigés (`facades-donnees.ts`, `lille-lot1.ts`), les devantures 460/878/79/286/337, le porche et le portail d'Aumont 35, les matières « vitrage » et « interieur » (hd.ts), l'éclairage de nuit des intérieurs. Lire `docs/chantier-remparts/lot-facades/RAPPORT-LOT-FACADES.md` et `finition/RAPPORT-FINITION.md` avant d'intervenir sur ces zones.
- Ne déplacer aucun bâtiment (emprises et hauteurs IGN inchangées). Ne rien supprimer ni écraser hors de ses propres fichiers. Pas de git (ni commit ni envoi). Pas de `npm run build`. Rien installer. Pas de fenêtre visible. Ne pas relancer ni arrêter le serveur du jeu (déjà lancé sur http://localhost:5173, une seule instance).
- Le bâtiment 1203_14141/461 (portes) reste intact : en attente de références.
- Ne pas assouplir un test : s'il échoue à cause de son propre changement, revenir en arrière. S'il échoue à cause du fichier d'un autre agent, le noter dans `ETAT.md` et réessayer plus tard.
- Sauvegarde automatique du projet toutes les 30 min (script du coordinateur). Avant un changement important dans un de ses fichiers, copier ce fichier dans `<son dossier>/sauvegardes/<heure>/`.

## Fichiers : un seul propriétaire
- sols : `sol.ts`, `rues.ts`, `lille.ts` (parties sol), `amenagements.ts`, `data.ts`, `main.ts`, `monde.ts`
- façades : `batiments.ts`, `lille-lot1.ts` (lecture des aides), `facades-donnees.ts`, `facades-rendu.ts`
- commerces : `commerces.ts`, nouveaux `commerces-*.ts`
- espaces : `espaces.ts`, `monuments.ts`, `nature.ts`, `urbain.ts` (mobilier : lampadaires, bancs, potelets, murets), nouveaux `espaces-*.ts`
- coordinateur seul : `hd.ts`, `remparts.ts`, `ETAT.md`. Besoin d'une accroche ou d'une matière dans `hd.ts` : l'écrire dans `ETAT.md` section « Demandes au coordinateur ».
- qualité et superviseur : AUCUN fichier de `src/`.
**Demandes entre agents** : écrire une ligne dans `ETAT.md`, section « Demandes entre agents » (de qui, pour qui, quoi, bâtiment ou lieu, référence) ; le destinataire la traite à son prochain lot et note « fait » (ex. : les commerces demandent aux façades d'ajouter le champ `devanture` à une fiche).
Si deux agents ont besoin du même fichier, l'un l'écrit dans `ETAT.md` et attend la réponse ; ne jamais écrire dans le fichier d'un autre.

## Fidélité à la vraie ville
Chaque élément porte un niveau : CONFIRMÉ (photo fiable), CONFIRMÉ-DONNÉES (IGN/OSM/laser), PROBABLE (plusieurs indices), ESTIMÉ (reconstitué), INCONNU (ne rien inventer, noter « sans photo »).
Sources autorisées : IGN (BD TOPO, RGE ALTI, LiDAR HD via WMS data.geopf.fr : utile pour mesurer des hauteurs), OSM, Wikimedia Commons (licence libre notée : auteur, licence, adresse), Panoramax, photos fournies par l'utilisateur dans `docs/`. JAMAIS Google Maps ni Street View ni photos dont la licence interdit la réutilisation.
Recherche de photos : l'API publique de Wikimedia Commons `action=query&list=geosearch&gscoord=<lat>|<lon>&gsradius=<m>&gsnamespace=6` donne les fichiers photographiés près d'une coordonnée (n'envoyer que des coordonnées ou des noms de rues de Boulogne, rien d'autre). Télécharger dans `<son dossier>/photos/` et noter la licence dans `SOURCES.md`.
Ne pas fabriquer de détails pour remplir ; un intérieur de commerce ou un détail non visible se marque ESTIMÉ.

## Façon de travailler
- Petits lots (25 min maximum). Après chaque lot : `node node_modules/typescript/bin/tsc --noEmit` (Node : `C:\Program Files\nodejs\node.exe`), puis au moins les tests qui concernent son travail ; les 11 tests `tools/boulogne/test*.mjs` avant chaque point d'étape.
- Écrire dans son `JOURNAL.md` (heure, lot, fichiers, résultat) ET mettre à jour sa ligne dans `ETAT.md` après chaque lot : un agent silencieux plus de 15 min est considéré arrêté et relancé.
- Contrôle visuel : captures en navigateur sans fenêtre avec Edge via `F:\VICE-WORLD-tests\nav-sols.mjs` ; copier `F:\VICE-WORLD-tests\finition-vues.mjs` dans un script à soi (propre dossier de profil `profil-<agent>`, propres vues, propre dossier de sortie) ; heure du jeu `&heure=11` (jour) ou `&heure=23` (nuit) ; `window.__cam(x, y, z, cap, pente)`. Un seul navigateur à la fois par agent. Relire les captures en planches réduites (économiser le contexte) et ne juger qu'après lecture de la ligne « erreurs ».
- Une caméra posée dans l'emprise d'un bâtiment voit des murs vus de l'intérieur : vérifier le point de vue avant de conclure à un défaut.
- Ne pas déclarer une rue terminée sans : captures avant/après aux mêmes angles (jour et nuit si possible), comparaison à la référence, tests verts.
- Ne pas travailler hors de sa mission ; si une tâche est bloquée, en prendre une autre et noter le blocage dans le journal.
- Inventaire : `docs/chantier-remparts/facades/inventaire.json` (519 bâtiments : champs `s` secteur, `i` index, `x`, `z`, `h`, `rue`, `numero`). Secteurs : 1203_14140, 1203_14141, 1204_14140, 1204_14141. Photos déjà téléchargées : `docs/chantier-remparts/facades/photos/` (34 fichiers, auteurs dans `facades/SOURCES.md`) et `docs/pilote-lille/photos/`.
- Données du jeu : coordonnées du monde = valeurs des emprises ÷ 10 (secteur `public/data/boulogne/<secteur>.json`).

## Fin de mission
15 h 10 : arrêt des modifications du code. 15 h 10 à 15 h 20 : tests complets, dernier journal, **rapport final de l'agent** dans son dossier (`RAPPORT-FINAL.md`) avec : ce qui est réellement fait (bâtiments, rues, commerces, espaces, anomalies), ce qui reste, références utilisées, éléments estimés, fichiers modifiés, tests réussis ou échoués, régressions. Si la session est coupée : le dire dans le journal avec l'heure.

## Piège connu : rechargement du serveur
Quand un autre agent enregistre un fichier, le serveur du jeu recharge la page : une capture en cours peut être noire ou à moitié chargée. Après chaque capture, vérifier qu'elle n'est pas vide (taille du fichier, ligne « erreurs ») et la refaire au besoin.
