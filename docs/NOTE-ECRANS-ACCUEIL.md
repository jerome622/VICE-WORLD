# Écrans : accueil, chargement, pause, réglages (19/12/2026)

## Accueil (`index.html`, `src/accueil/`)
- 3 mondes en cartes : Monde normal (`/monde.html`, copie de l'ancien accueil), Boulogne-sur-Mer (`/boulogne.html?boulogne=1&jeu=1`), World 6 (pas encore disponible, bouton « BIENTÔT »).
- Le fond change au clic sur une carte. Scène 1672×941 mise à l'échelle selon la fenêtre.
- Logo du haut : un par monde, en fondu (Monde normal = texte néon, Boulogne = château et dôme, World 6 = manette d’arcade).
- Boutons autour de JOUER : à gauche le mode de commande (logo : manette + clavier = Automatique, clavier, manette ; un clic change), à droite la roue dentée des Réglages.
- Clavier : flèches gauche/droite, Entrée.

## Chargement Boulogne (`boulogne.html` + `src/boulogne/ecrans.ts`)
- Logo centré, barre qui suit les vraies étapes (puis les secteurs du quartier), texte de l'étape, pourcentage.
- Bouton retour (flèche, en haut à gauche) vers l'accueil.

## Pause Boulogne (`ecrans.ts`, `ecrans.css`)
- Échap : panneau noir à gauche par-dessus le jeu ; images et sons figés. Reprendre, Nouvelle partie, Options, Quitter (retour accueil).

## Réglages (`src/reglages/`)
- Onglets Clavier (commande du jeu, 7 touches rebindables avec échange en cas de conflit), Souris (sensibilité, inversion), Qualité (faible à ultra).
- Fonctionne sans toucher à `main.ts` : touches traduites par événements synthétiques, `movementX/Y` et `navigator.getGamepads` surchargés. Stockage : `localStorage` (`vice-reglages`, `boulogne-qualite`).
- Appliqué au monde normal via `src/reglages/jeu.ts` (chargé dans `monde.html`).

## Images (`public/ui/`)
Seules les images utilisées sont versionnées (fonds, logos, panneau de pause, chargement `.jpg`). Les maquettes sources ne sont pas dans le dépôt.

## Non testé
Vraie manette ; souris avec pointeur verrouillé (sensibilité/inversion) ; Firefox ; claviers non AZERTY ; changement de qualité depuis la pause ; autres tailles de fenêtre.
