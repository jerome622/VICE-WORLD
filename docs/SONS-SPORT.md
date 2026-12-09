# Prototype : vrais sons pour la sportive (08/12/2026), NON validé à l'oreille

| Original (F:\Sons-Sonniss) | Auteur / bibliothèque | Format | Taille |
|---|---|---|---|
| Engine,Start,Accelerate,Stop,Hood_03.M.wav | Carlo Ascrizzi, Race Cars Essential Library | PCM 24 bits, 96 kHz, mono, 23,2 s | 6 716 172 o |
| Sport Car Revving 01.wav | Membrans, Rally Cars Sound Pack 02 | PCM 24 bits, 96 kHz, stéréo, 4,9 s | 2 821 150 o |

Source : archive officielle sonniss.com/gameaudiogdc, GDC 2015 parties 1 et 3, téléchargées le 08/12/2026 par le joueur.
Licence : docs/licences/Sonniss-GDC2015-License.pdf. Usage dans un jeu fini permis ; ne pas fournir les fichiers à part
ni en pack ; pas d'entraînement d'IA. Attention : si le jeu est mis en ligne, les fichiers de public/sons sont
téléchargeables un par un : à régler (ou à vérifier avec la licence) avant toute publication, et à ne pas mettre sur GitHub.

Copies de jeu : public/sons/sport/moteur.wav (2 229 292 o) et charge.wav (469 942 o), mono 16 bits 48 kHz.
Code : src/sons-sport.ts, branché dans src/sons.ts (sportive seulement).
Démarrage, ralenti, relâché, arrêt : Carlo Ascrizzi. Accélération : mélange avec Membrans (deux voitures différentes).
Aucun enregistrement de changement de rapport : le coup synthétique est gardé. BMW E46 non utilisée.
Les prises sont à l'arrêt (coups de gaz), pas en roulant.

Retour au son précédent : ajouter &son=ancien à l'adresse. Retrait complet : restaurer
F:\VICE-WORLD-sauvegarde-avant-sons-reels-20261208 (dossier src).

## Correction après écoute (08/12) : ralenti « très beau », accélération « vraiment mauvaise »
Causes : petits morceaux répétés environ 12 fois par seconde, lecture jusqu'à 1,66 fois, deux voitures mélangées, prises à l'arrêt.
Remplacé : trois boucles continues de la Nissan 370Z (Pole Position, Sonniss GDC 2020 partie 8, téléchargée le 08/12/2026),
fichier Nissan_370Z_t6_Onbrd_Start_Drive_Steady_RPMs_Exhaust_Right_DPA4062.wav (24 bits 96 kHz mono, 234,7 s).
Copies : public/sons/sport/regime1.wav (139,5-150,5 s), regime2.wav (184-193 s), regime3.wav (214,5-221,5 s).
Vitesse de lecture limitée à 0,75-1,35. Décélération : mêmes boucles, étouffées et baissées (pas de vraie prise pied levé).
Ralenti, démarrage, arrêt : inchangés (Carlo Ascrizzi). Membrans et charge.wav ne sont plus utilisés.
Retour à la version précédente : F:\VICE-WORLD-sauvegarde-avant-nissan-20261208. NON validé à l'oreille.

## Autres véhicules (09/12/2026), NON validé à l'oreille
Berlines, citadines, break, SUV, fourgon : six boucles CC0 d'OpenGameArt (domasx2), voir `public/sons/moteur/LICENCES.md`.
Code : `src/sons-moteur.ts`, branché dans `src/sons.ts` ; hauteur propre à chaque carrosserie (citadine plus aiguë, SUV et fourgon plus graves).
Boucles faites pour un jeu, pas des prises de vraies voitures ; les prises Sonniss de la sportive restent seules à être de vrais enregistrements.
Retour au son synthétique : `&son=ancien`.
