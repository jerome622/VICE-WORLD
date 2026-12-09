# Grand chantier des remparts — état réel (constaté le 09/12/2026 vers 11 h 15)

Ce document décrit ce qui a réellement été exécuté, d'après les fichiers, les journaux et les traces des agents.
Aucun fichier du jeu n'a été modifié pour l'écrire. Une analyse ou une proposition n'est pas comptée comme du travail fait.
Heures = heure locale (les traces des agents sont en heure universelle, décalage d'une heure, converti ici).

## 1. Résumé honnête
- Le chantier a vraiment démarré : 5 sous-agents ont été lancés à 04 h 15 et ont modifié du code et des données.
- Il s'est arrêté brutalement à 05 h 31, bien avant l'échéance (09 h 30, repoussée ensuite à 12 h 30 par l'utilisateur).
- Aucun agent n'a rendu de rapport final. Le rapport demandé à l'échéance n'a jamais été écrit avant ce document.
- Très peu de rues ont été traitées. La plupart des rues n'ont rien reçu, faute de photo libre (rien n'a été inventé).
- Rien n'est validé par l'utilisateur, rien n'est enregistré dans git, rien n'est envoyé sur GitHub.

## 2. Chronologie
| Heure | Événement | Preuve |
|---|---|---|
| 01 h 44 | début de la session de la nuit | trace de session f0da3572 |
| 04 h 08 | étape 2 des sols rue de Lille livrée | docs/pilote-sols-lille/RAPPORT-ETAPE-2.md |
| 04 h 11 | accroches de coordination posées (remparts.ts) | fichier |
| 04 h 15 | lancement des 5 sous-agents | traces subagents |
| 04 h 23 | règles communes écrites | chantier-remparts/REGLES.md |
| 04 h 36 | dernière trace du superviseur | trace |
| 04 h 45 | dernière trace de l'agent commerces | trace |
| 04 h 56 | dernière trace de l'agent espaces | trace |
| 05 h 08 | dernière trace de l'agent façades | trace |
| 05 h 30 | dernière trace de l'agent sols | trace |
| 05 h 31 | dernier fichier code modifié (hd.ts) ; dernière action de la session = une commande lancée sans résultat | trace + fichier |
| après | rien jusqu'à la reprise de 11 h | — |

La consigne enregistrée dans la session (« tu peux aller jusqu'à 12 h 30 ») montre que l'échéance n'a pas été atteinte : ce n'est pas elle qui a arrêté le travail.
Cause de l'arrêt : non établie. Les 5 agents et la session principale s'arrêtent tous sur une action sans suite, sans message de fin. Aucune erreur n'est enregistrée.

## 3. Agents
| Agent | Créé | Dernière trace | Rapport final | Journal |
|---|---|---|---|---|
| REMPARTS-SUPERVISOR | oui | 04 h 36 | non | superviseur/JOURNAL.md |
| Sols et géométrie | oui | 05 h 30 | non | sols/JOURNAL.md |
| Bâtiments et façades | oui | 05 h 08 | non | facades/JOURNAL.md |
| Commerces et enseignes | oui | 04 h 45 | non | commerces/JOURNAL.md |
| Espaces publics et patrimoine | oui | 04 h 56 | non | espaces/JOURNAL.md |
| Contrôle qualité (agent 5 de la consigne) | NON, pas lancé séparément | — | — | — |

- 5 sous-agents réellement lancés (type général, en arrière-plan). Leurs journaux et leurs sauvegardes existent.
- Le superviseur n'a laissé qu'un seul contrôle complet (04 h 16 à 04 h 21) puis s'est arrêté à 04 h 36. Il n'a donc PAS surveillé le chantier en continu. Un contrôle final des sols (05 h 25) a été écrit par l'agent sols lui-même.
- Le « contrôle qualité » n'a pas eu d'agent propre : l'agent sols a fait ses essais voiture et ses mesures.

## 4. Travail réellement effectué
Fichiers du jeu modifiés (heure) : batiments.ts 04:24, data.ts / lille.ts / main.ts 04:20, rues.ts 04:30, commerces.ts 04:35, espaces.ts 04:41,
monuments.ts 04:45, lille-lot1.ts 04:51, facades-rendu.ts 04:54, facades-donnees.ts 05:01, amenagements.ts / sol.ts / urbain.ts 05:09, hd.ts 05:31 ; nouveau : espaces-arbres.ts.
Les nouveautés sont désactivables par `&remparts=non`.

Sols (agent sols) :
- méthode du pilote rue de Lille étendue aux voies des remparts ; chaussée blanche la nuit corrigée dans les remparts (matières manquantes) ;
- mobilier automatique retiré des voies étroites (obstacles 102 -> 20) ; pavés gris froid ; murets en pierre ;
- 287 arbres mesurés au laser IGN branchés (0 sur chaussée, 0 dans un bâtiment).
- Anomalies : 184 groupes au départ, 163 à la mesure de 04 h 20 (21 de moins). Mesure de 04 h 21 du superviseur : terrain traversé 4594 -> 647 ;
  pieds décalés 9435 -> 4657 ; marches 10916 -> 7418 ; flottantes 3148 -> 3001 ; superpositions 1484 -> 1515 (en hausse). Pas de mesure plus récente sur tout le périmètre.
- L'utilisateur parlait de 187 anomalies : les fichiers du chantier en comptent 184 au départ. L'écart n'est pas expliqué.
- Donc : anomalies de sol résolues entièrement = au moins 21 groupes ; la grande majorité reste ouverte.

Bâtiments et façades : 44 bâtiments corrigés d'après des photos libres (43 fiches + la face parvis du 196), répartis sur 12 rues :
Parvis Notre-Dame, place Godefroy-de-Bouillon, place de la Résistance, rue Henry, rue Saint-Jean, rue d'Aumont, rue de Bernet, rue de Lille,
rue de la Balance, rue de l'Oratoire, rue du Château, rue du Puits d'Amour. Liste : facades/BATIMENTS-CORRIGES.md. Inventaire de départ : 519 bâtiments, soit environ 8 % corrigés.
Beaucoup de fiches sont PROBABLE (identification du bâtiment), les teintes et détails sont ESTIMÉS.

Commerces : 12 devantures/enseignes reproduites d'après photo (Café de la Mairie, Tabac, La Table du Beffroi, La Place, Pharmacie, Minirêves, Les Annonciades, Un Courant d'Hair, Le Swan, galerie, panneau zone piétonne, potence restaurant).
Les autres commerces (≈ 28 connus par OSM seulement) n'ont pas été touchés.

Espaces publics : pierre des remparts, porte Gayole, fontaine Louis XVI (le faux immeuble remplacé), 3 parterres place Godefroy, Porte Neuve refaite (de deux tours rondes à deux bastions à pans).
Non faits faute de photo : fontaine place Notre-Dame, monuments divers, lampadaires anciens, escalier des Degrés (relief impossible sans creuser), porte des Degrés toujours bouchée.

## 5. Inventaire par rue (honnête)
- Traitées en partie (au moins un bâtiment ou un élément corrigé) : les 12 rues ci-dessus.
- Terminée au sens « photo contre jeu, validée » : AUCUNE. Aucune rue n'a été comparée à l'utilisateur ni validée.
- Sans photo libre trouvée, laissées telles quelles : rue Guyale, Enclos de l'Évêché, rue de la Providence, rue Campaigno, rue Pressy, rue Saint-Martin, Cloître, rue des Échevins, rue des Ursulines.
- Non examinées en détail : les autres ruelles et passages des remparts (l'inventaire des rues n'a pas été repris rue par rue).
- Aucune réponse ici à « combien d'anomalies restantes par rue » : le détail est dans superviseur/anomalies-now.json (mesure de 04 h 20 seulement).

## 6. Contrôle qualité : preuves
- Types (tsc) et 11 tests réussis à 05 h 25 (journal sols). À 05 h 31, dernière modification de hd.ts : la commande de test qui suivait n'a jamais rendu de résultat dans la trace.
- Vérification non refaite aujourd'hui : je n'ai pas relancé les tests pour ce document.
- Bâtiments hors remparts modifiés : le contrôle de 04 h 21 en trouvait 0. Pas de contrôle plus récent.
- Essai voiture (48 tronçons, pilote automatique) : 34 passent, 8 s'arrêtent, 6 départs ratés par le robot. Les arrêts sont les mêmes qu'avant, aucun nouveau.
- Vitesse : rues 1,3 s -> 1,9 s à fabriquer, triangles +27 %. fps dans le navigateur NON mesurés.
- Échec connu antérieur au chantier : test-hd (5 bâtiments flottants du lot 1 rue de Lille, même résultat avec &remparts=non).
- Erreur navigateur (`dispose` dans `release` de hd.ts) vue à 04 h 30 : correction tentée à 05 h 31, résultat non vérifié.
- Captures avant/après : dans chaque dossier du chantier (captures/), non relues zone par zone ce jour.

## 7. Ce qui n'a PAS été fait
- Reconstruction de toute la Haute-Ville rue par rue : non.
- Surveillance continue : non (un contrôle).
- Agent contrôle qualité séparé, rapport final de chaque agent, rapport de 09 h 30 : non.
- Relief fin près des murs, escaliers, chemins de ronde : non (étudié, jugé impossible sans changer le relief de tous les agents).
- Matières `pave_gres` et `paves` manquantes dans hd.ts pour le reste du jeu : signalé, non corrigé (hors périmètre).
- Enregistrement git, envoi GitHub, validation visuelle par l'utilisateur : non.

## 8. Sauvegardes
facades/sauvegardes (04 h 25), commerces/sauvegardes (04 h 24 et 04 h 43), espaces/sauvegardes (04 h 24 et 04 h 43), sols/depart (départ), plus F:\VICE-WORLD-sauvegarde-avant-report-pr-20261209.

## 9. Pour reprendre
1. Relancer le serveur, regarder les rues traitées (&remparts=non pour comparer) et dire ce qui est bon ou faux.
2. Relancer les tests et vérifier la correction de hd.ts coupée à 05 h 31.
3. Seulement ensuite : poursuivre rue par rue, avec photos de l'utilisateur pour les rues sans référence libre.
