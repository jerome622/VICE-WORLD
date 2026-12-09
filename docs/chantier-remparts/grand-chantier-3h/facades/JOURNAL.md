# Journal de l'agent façades (grand chantier du 09/12/2026)

## 12 h 23 à 12 h 40 : lot 0, photos et inventaire
- Lecture des règles, de l'ETAT, des rapports du lot façades et de la finition.
- Recherche de photos libres sur Wikimedia Commons : par texte (Saint-Martin, Providence, Cloître, Guyale, Campaigno, Ursulines, Échevins, Pressy, Enclos de l'Évêché) : rien d'utile (livres numérisés). Par position (5 points de la Haute-Ville, rayon 400 m) : aucune photo de ces rues. 40 photos nouvelles téléchargées (numéros 35 à 101) dans `facades/photos/`, licences dans `facades/SOURCES.md` (CC BY, CC BY-SA, auteurs notés).
- Ce sont surtout des vues de la rue de Lille (Txllxt, CC BY-SA 4.0), de la Basilique (hors périmètre, agent espaces) et de l'extérieur des remparts.

## 12 h 40 à 13 h 10 : essai de rattachement photo vers bâtiment (rue de Lille, rue d'Aumont)
- Outil écrit : projection des emprises IGN sur une photo (position GPS de la photo convertie en coordonnées du jeu, cap, focale estimés). Résultat : la position GPS d'une photo est fausse de 20 à 30 m, la focale est inconnue ; les cadres tombent à côté des façades. Les photos 67 et 71 (rue de Lille) montrent 10 à 20 façades chacune, mais je n'arrive pas à dire laquelle est quel index sans risque de se tromper d'une maison.
- Essai de comparaison avec la vue du jeu : le point de vue tombait dans un bâtiment et le décor lointain est en volumes sans détail ; abandonné.
- Décision (règle : ne rien fabriquer) : aucune fiche ajoutée à partir de ces photos. Les bâtiments concernés sont dans SANS-PHOTO.md avec la mention « photo de rue existante, non rattachée ».
- SANS-PHOTO.md généré à partir de l'inventaire : 462 bâtiments, par rue (numéro, secteur, index, hauteur, étages IGN, usage).

## Contrôles
- tsc : 0 erreur. Aucun fichier de `src/` modifié par moi : pas de régression possible de mon fait.
- Les 44 bâtiments déjà corrigés, devantures 460/878/79/286/337, porche et portail d'Aumont 35, bâtiment 461 : intacts.
