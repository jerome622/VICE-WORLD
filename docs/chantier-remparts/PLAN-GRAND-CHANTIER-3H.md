# Plan du grand chantier de 3 heures — Haute-Ville et remparts (PRÊT, NON LANCÉ)

Rédigé le 09/12/2026. Rien n'est lancé tant que l'utilisateur n'a pas donné le départ et l'heure. Durée : 3 h, fin des modifications à T+2 h 45, rapport final à T+3 h.

## 1. Leçons de la nuit du 09/12 (pourquoi ce plan est différent)
- 5 agents lancés à 04 h 15, tous arrêtés entre 04 h 36 et 05 h 30, session principale coupée à 05 h 31 sur une commande sans résultat, cause inconnue, aucun rapport final.
- Le superviseur n'a fait qu'un contrôle ; pas d'agent de contrôle qualité séparé ; aucune sauvegarde horaire ; personne ne savait qui avait fini quoi.
- Seulement 44 bâtiments sur 519 (8 %). Les rues sans photo libre n'ont rien reçu (bon choix : rien inventé).

## 2. Protections nouvelles
1. Départ : sauvegarde complète `F:\VICE-WORLD-sauvegarde-chantier3h-AAAAMMJJ-HHMM` + vérification (tsc, 11 tests, serveur répond).
2. Sauvegarde automatique du code et des docs toutes les 30 minutes (nouveau dossier à chaque fois, aucun écrasement).
3. Fichier d'état commun `docs/chantier-remparts/ETAT.md` mis à jour par chaque agent à chaque lot (heure, lot, fichiers touchés, prochain lot). Si un agent se tait plus de 15 minutes, le coordinateur le relance avec son journal.
4. Si la session principale est coupée : `ETAT.md` + journaux permettent de reprendre sans rien refaire (consigne « reprends le chantier » suffit).
5. Contrôle du superviseur toutes les 15 minutes (script existant `superviseur/controle.sh` : fichiers hors périmètre, tsc, tests, empreintes, sols, sauvegardes), résultat ajouté à son journal.
6. Aucune modification des fichiers d'un autre agent ; pas de git ; pas de `npm run build` dans `dist`.

## 3. Agents et propriété des fichiers
| Agent | Mission | Fichiers à lui |
|---|---|---|
| Coordinateur | planning, sauvegardes, relances, rapport | `hd.ts`, `remparts.ts`, `ETAT.md` |
| Superviseur (continu) | contrôle 15 min, régressions, hors périmètre | `superviseur/` |
| Sols | anomalies restantes, raccords, Porte Neuve (3 zones non mesurées) | `sol.ts`, `rues.ts`, `lille.ts` (sol), `amenagements.ts`, `data.ts`, `main.ts` |
| Façades | bâtiments par rue, d'après photos | `batiments.ts`, `lille-lot1.ts`, `facades-*.ts` |
| Commerces | devantures et enseignes documentées | `commerces*.ts` |
| Espaces | remparts, portes, escaliers, jardins, mobilier | `espaces*.ts`, `monuments.ts`, `nature.ts` |
| Contrôle qualité (NOUVEAU, indépendant) | captures avant/après jour et nuit, marche, voiture, fps, comparaison aux photos | rien dans `src/` ; ses captures dans `docs/chantier-remparts/qualite/` |
Règle : l'agent qualité renvoie les défauts au propriétaire du fichier via `ETAT.md`, il ne corrige jamais lui-même.

## 4. Ordre des rues (par intérêt et photos disponibles)
Bâtiments corrigés / total (inventaire de 519, rue = adresse la plus proche, PROBABLE) :
1. Rue de Lille 1/70 — pilote déjà riche, finir les façades non touchées.
2. Place de la Résistance 9/36, Rue Saint-Jean 5/36 — photos 16, 19, 22, 30.
3. Place Godefroy-de-Bouillon 7/14, Parvis Notre-Dame 3/14, Rue Henry 3/5 — photos 02, 07, 09, 15, 21, 29.
4. Rue du Puits d'Amour 6/23, Rue de la Balance 4/22, Rue de Bernet 3/10, Rue du Château 1/26, Rue de l'Oratoire 1/44, Rue d'Aumont 1/22 — photos 03, 17, 20, 26, 28, 32, 33.
5. SANS photo libre (rien à reproduire sans références, ne pas inventer) : Rue Saint-Martin 0/49, Rue de la Providence 0/41, Rue du Cloître 0/26, Rue Guyale 0/16, Rue de Campaigno 0/16, Rue des Ursulines 0/9, Rue d'Hautefeuille 0/9 (photo 23 non exploitable), Rue des Échevins 0/7, Rue de Pressy 0/5, Enclos de l'Évêché 0/5.
   → ces dix rues = 178 bâtiments : le chantier ne pourra les améliorer qu'avec des photos de l'utilisateur (ou Panoramax s'il en trouve). Les agents préparent à la place une liste « photos à prendre » par rue (point de vue, côté, heure conseillée).
Objectif réaliste des 3 heures : finir les rues des groupes 1 à 4 là où une référence existe, et livrer la liste de photos pour le groupe 5.

## 5. Déroulé (T = heure de départ)
- T+0:00 à 0:15 : sauvegarde, état de départ (tsc, tests, anomalies mesurées), lancement des agents, premier `ETAT.md`.
- T+0:15 à 2:30 : lots de 25 minutes maximum par rue ; après chaque lot : tsc + 11 tests, captures avant/après jour et nuit, entrée au journal.
- T+0:30, 1:00, 1:30, 2:00, 2:30 : sauvegarde automatique ; bilan du superviseur.
- T+2:30 à 2:45 : plus de nouvelle fonctionnalité, corrections seulement ; tests complets, marche à pied et voiture sur les rues traitées, fps.
- T+2:45 : arrêt des modifications du code. T+3:00 : rapport final (même plan A à E que la consigne de la nuit) + liste des photos à prendre.

## 6. Règles de fidélité (inchangées)
CONFIRMÉ / PROBABLE / ESTIMÉ / INCONNU pour chaque élément ; sources libres seulement (IGN, OSM, Wikimedia Commons, Panoramax) avec auteur et licence notés ; pas de commerce ni d'enseigne inventés ; intérieurs décoratifs marqués ESTIMÉ ; aucun bâtiment déplacé ; périmètre = `inRemparts` ; chaque nouveauté désactivable par `&remparts=non`.
Une rue n'est « terminée » que si : captures avant/après aux mêmes angles (jour et nuit), comparaison avec les photos de référence, tests verts, marche à pied sans blocage.

## 7. Acquis de la finition (à ne pas casser)
Aumont n° 4 (porche, portail, niches), devantures 460, 878, 79, 286, 337, matière « vitrage » transparente, interrupteur `&vitrage=non`. Bâtiment 461 : portes en attente de références. Contrôle de non-régression : refaire les 12 captures « après » des 12 rues avant et après chaque série de lots.

## 8. Points à décider par l'utilisateur avant le départ
1. L'heure de départ (3 h pleines) et si les agents peuvent continuer pendant son sommeil.
2. Faut-il enregistrer dans git (en privé) à la fin ? Par défaut : non, seulement des copies sur disque.
3. Autorisation de photographier / fournir des photos pour les 10 rues sans références.
4. Faut-il laisser le serveur du jeu tourner pendant tout le chantier ? (par défaut oui, un seul, port 5173, sans fenêtre visible).
