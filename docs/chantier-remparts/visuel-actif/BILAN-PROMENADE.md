# Promenade des remparts — portion ouest (Porte des Dunes → vers la Porte des Degrés), 09/12/2026

## Sources consultées (observé / documenté)
- Office de tourisme du Boulonnais (boulonnaisautop.com, page « The ramparts ») : enceinte de 1227–1231 (Philippe Hurepel) sur des enceintes plus anciennes ; 4 portes donnent accès aux remparts ; 9 tours ; promenade avec vues sur la ville ; Porte des Degrés = escalier ; Porte Neuve refaite au XVIIe s. avec tours à éperons. DOCUMENTÉ.
- Recherche web (Inventaire du patrimoine Hauts-de-France, dossier IA00059456) : le site est protégé contre les robots, notice NON lue. Rien sur le remblai du XVIe s., les parapets ou les largeurs : NON DOCUMENTÉ.
- Google Maps / Street View / Panoramax / Wikimedia : NON consultés (outils non utilisés).
- Données du jeu (IGN/OSM) : 592 hautes courtines = 5 chaînes qui relient les 4 portes ; sommet à ≈6 m au-dessus du sol des deux côtés.
## Construit (RECONSTITUÉ, profil non relevé)
- Chemin de ronde sur la chaîne ouest (≈243 m) : gravier, dalle de 3 m, parapets de 0,95 m des deux côtés, sommet lissé pour suivre la pente. Branché sur le tablier existant de la Porte des Dunes.
- Pas de remblai intérieur modélisé (non documenté pour ce secteur).
## Tests
- tsc 0 erreur ; tests monuments, hd, rues, lille, gameplay, conduite, gambetta, téléchargement, collisions OK.
- Marche dans le vrai jeu (mode jeu) : 974 pas, 0 blocage, 0 saut > 0,45 m (1 marche de 0,42 m à la jonction avec la porte des Dunes) ; garde-fou côté vide présent sur 154 sondes sur 174 (manque dans certains coudes).
- Jour et nuit : captures OK (nuit sans éclairage sur la promenade). Perf RTX 3050 : NON mesurée.
## Pas fait
- Autres chaînes (nord, sud, est), liaison avec la Porte des Degrés, escaliers d'accès (aucun escalier ne mène du sol au chemin, sauf par le tablier de la porte), tours intermédiaires, remblai, éclairage.
- Marche dans les deux sens non faite (un seul sens testé), chute depuis le bord non testée à la main.
## Fichiers
src/boulogne/ronde.ts (nouveau), chemins-de-ronde.ts (généré), rues.ts, amenagements.ts, monuments.ts. Générateur : docs/.../promenade/gen-ronde.mjs. &remparts=non = état d'avant.
Sauvegarde : F:\VICE-WORLD-sauvegarde-remparts-complet-20261209\apres-ronde-ouest. Captures : ronde2-0.jpg, ronde-nuit-0.jpg, ronde-avant-0.jpg.
