# Phase audio (08/12/2026)

`src/sons.ts` : sons synthétisés par le navigateur (Web Audio), aucun fichier ni licence. Ils n'imitent aucun moteur réel.
Nœuds créés une seule fois. Physique et Palm Bay inchangés. Sauvegarde avant : F:\VICE-WORLD-sauvegarde-avant-audio-20261208.

Fait : démarreur, ralenti, régime lié à la boîte, souffle au frein moteur, coup sec au changement de rapport, crissement,
roulement (chaussée / hors chaussée), 4 timbres différents, volume selon la distance caméra, gauche/droite, 2 curseurs
(Moteurs, Effets) visibles en voiture, coupure à la sortie et quand l'onglet est caché.

Pas fait : vue intérieure (la caméra n'existe pas), terre distincte de l'herbe (données absentes : les trottoirs sonnent aussi
« hors chaussée »), son à la manette seule avant une première touche ou un clic.

## Essai réel (Edge caché, `F:\VICE-WORLD-tests\sons.mjs`)
Pour les 4 voitures : niveau sonore mesuré au démarrage, ralenti, accélération, dérapage, freinage ; silence à la sortie ;
changement de voiture ; aucune erreur. Régime vu jusqu'à 5 700 tr/min.
**Non vérifié** : écoute à l'oreille, changement de rapport, son hors chaussée, curseurs, changement de monde (la page est rechargée).

## Correction au passage
La voiture du départ était le modèle berline avec la physique sportive. Depuis l'extension aux 4 types, elle avait pris la
physique berline. Elle est maintenant le modèle sportive avec la physique sportive validée.

## Constaté, non modifié
Sans toucher aux commandes, une voiture garée en pente recule (jusqu'à environ 5 km/h en 2 s).

## Suite du 08/12 : pente et vérifications

**Pente.** Frein automatique : presque arrêtée (moins de 1 km/h) et pédales lâchées, la voiture tient, même en pente.
Lancée, elle roule et ralentit normalement. Il n'y a pas d'option pour le désactiver. Remplace la section « Constaté ».
Testé (4 voitures, pentes ±10 et ±25 %) : tient, démarre en côte, recule en côte, roule si lancée.
Dans le jeu : sportive au départ, 0,000 m en 5 s. Mesures de conduite de la sportive identiques à la version validée.

**Sons, vérification automatique (ne vaut pas une écoute).** Module piloté avec des états fabriqués : 4 timbres différents,
coup au changement de rapport, souffle au frein moteur, roulement plus fort hors route, crissement au dérapage, silence à la
sortie. Dans le jeu : curseurs actifs, retour à Palm Bay sans son de Boulogne, aucune erreur.

**À valider à l'oreille par le joueur :** tout le rendu. Berline et citadine ont une hauteur moyenne proche (751 et 745 Hz) :
elles risquent de se ressembler. Crissement hors route volontairement coupé (le roulement seul).
Sauvegarde du projet : F:\VICE-WORLD-sauvegarde-audio-pente-20261208 (code, docs, outils ; sans public ni node_modules).
