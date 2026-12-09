# Chantier remparts, 09/12/2026 — règles communes (à lire par chaque agent)

Échéance repoussée par l'utilisateur à **12 h 30** : plus aucune modification du code après **12 h 15** ; rapport rendu avant 12 h 30. Cette règle remplace les « 09 h 15 / 09 h 20 » des consignes. Vérifier l'heure avec `date`.
Tout écrire en français simple (l'utilisateur ne lit pas l'anglais).

## Périmètre
Haute-Ville et remparts seulement : `src/boulogne/remparts.ts` (`inRemparts`). Rien en dehors ne doit changer.
Avant / après dans le jeu : chaque nouveauté doit être désactivée par `&remparts=non` (`rempartsOff()`).

## Fichiers : un seul propriétaire, ne jamais écrire dans le fichier d'un autre
- sols : `sol.ts`, `rues.ts`, `lille.ts` (parties sol seulement), `amenagements.ts`, `data.ts`, `main.ts`, `monde.ts`
- façades : `batiments.ts`, `lille-lot1.ts`, nouveaux fichiers `facades-*.ts` (les matières `FACADES` de `lille.ts` sont lues,
  pas modifiées : mettre les nouvelles dans un fichier `facades-*.ts`)
- commerces : `commerces.ts` (et `commerces-*.ts`)
- espaces : `espaces.ts` (et `espaces-*.ts`), `monuments.ts`, `nature.ts`
- personne ne modifie `hd.ts`, `remparts.ts`, ni `public/data` : besoin d'un accroc ou d'une donnée → l'écrire dans le journal.

## Interdits
Rien supprimer ni écraser hors de ses fichiers. Pas de git (ni commit ni envoi). Rien installer. Ne pas ouvrir de fenêtre
visible. Ne pas déplacer de bâtiment. Ne pas assouplir un test : si un test échoue, revenir sur le changement.
Pas de `npm run build`. Ne pas relancer ni arrêter le serveur du jeu (déjà lancé sur http://localhost:5173).

## Fidélité
Chaque élément est noté CONFIRMÉ, PROBABLE ou ESTIMÉ ; INCONNU = ne rien inventer. Sources autorisées : IGN (Licence
Ouverte), OSM, Wikimedia Commons et Panoramax (licences libres, noter auteur, licence, adresse), dossiers docs/ existants.
Ne jamais envoyer à l'extérieur autre chose que des coordonnées ou des noms de rues de Boulogne.
Fichiers téléchargés : dans `docs/chantier-remparts/<agent>/photos/`, jamais mélangés aux scripts.

## Travail
Petits lots. Après chaque lot : `node node_modules/typescript/bin/tsc --noEmit`, puis les 11 tests `tools/boulogne/test*.mjs`
(node : `C:\Program Files\nodejs\node.exe`). Une erreur dans le fichier d'un autre agent : ne pas y toucher, réessayer plus tard.
Avant le premier changement d'un lot, copier ses fichiers dans `docs/chantier-remparts/<agent>/sauvegardes/<heure>/`.
Journal obligatoire, au fil de l'eau : `docs/chantier-remparts/<agent>/JOURNAL.md` (lot, fichiers, références, fiabilité,
tests, restes à faire). Captures avec navigateur invisible : `F:\VICE-WORLD-tests\nav-sols.mjs` (`openBrowser(profil)`),
avec sa variable `CDP_PORT` et son profil à soi (donnés dans la consigne) ; vue libre `window.__cam(x,y,z,cap,pente)`.
Regarder ses captures avant de dire qu'une chose est faite.
Coordonnées : x = E − 601250, z = 7070750 − N (Lambert 93).
