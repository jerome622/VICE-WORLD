# Journal de l'agent « espaces et patrimoine » (09/12/2026)

## DEMANDE À L'AGENT SOLS (à relayer par le superviseur) — arbres réels
`src/boulogne/espaces-arbres.ts` contient 287 arbres mesurés au laser IGN. Dans `amenagements.ts` (à toi), juste avant
`return { trees, cars, props }` de `furnish()` :

```ts
import { arbresMesures } from './espaces-arbres.ts'
import { inRemparts, rempartsOff } from './remparts.ts'
// ...
  if (!rempartsOff()) {
    const kept = trees.filter((t) => !inRemparts(t.x, t.z))
    trees.splice(0, trees.length, ...kept, ...arbresMesures(sector, (x, z) => !net.inBuilding(x, z) && !net.onRoad(x, z, -1, 0.3)))
  }
```
Les collisions suivent toutes seules (`solids`). Réponds ici ou dans ton journal une fois fait.

## Pour le superviseur : erreur hors de mes fichiers (vue dans la console)
`hd.ts`, `release()` : `child.geometry.dispose()` plante quand un enfant est un sous-groupe (`mesh.own`).
Message : « Cannot read properties of undefined (reading 'dispose') », répété en changeant de vue. `hd.ts` n'est à personne.

## Lot 1 — arbres mesurés (04 h 20)
`src/boulogne/espaces-arbres.ts` (nouveau), 287 arbres (laser IGN HD + photo aérienne du jeu pour la couleur ;
contrôle : `photos/controle-arbres.jpg`). PROBABLE. **Pas encore visible dans le jeu** (voir la demande ci-dessus).

## Lot 2 — pierre des remparts, porte Gayole, fontaine Louis XVI, parterres (04 h 30)
Fichiers : `monuments.ts`, `espaces.ts`. Sauvegarde : `sauvegardes/` (la première date d'avant tout changement).
- Courtines et portes en moellons beiges : CONFIRMÉ (photos), teinte ESTIMÉE.
- Porte Gayole, fenêtre au-dessus de l'arc : présence CONFIRMÉE, place ESTIMÉE.
- Fontaine Louis XVI : le faux immeuble (bâtiment 145 de 1204_14141) est remplacé par un pavillon de pierre, même
  emprise, même hauteur, mêmes collisions. Emprise CONFIRMÉE (IGN), décor ESTIMÉ.
- Place Godefroy-de-Bouillon, trois parterres : présence CONFIRMÉE, position PROBABLE, découpage ESTIMÉ.
- Tests : tsc 0 erreur, 11 tests verts (04 h 40). Un échec passager de test-hd (« bâtiments flottants ») avant mon
  premier changement, venu d'un autre fichier, disparu ensuite.

## Lot 3 — Porte Neuve refaite (04 h 48)
Elle était dessinée avec deux tours rondes : les photos montrent deux bastions à pans. Contour relevé sur la photo
aérienne IGN, hauteur au laser. Arc central, deux arcs bas, niche à statue. Passage libre vérifié (environ 4 m ; avant
environ 5,5 m). Forme PROBABLE, détails ESTIMÉS.

## Constats hors de mes fichiers
- Porte des Degrés : passage bouché avant comme après (murs OSM/IGN `monuments.json` qui traversent l'axe). Non corrigé :
  la photo aérienne (arbres, ombre) ne permet pas de trancher.
- Dalle noire au-dessus des portes Neuve et Gayole : tablier de chemin dessiné par les rues (sols).
- Muret de pierre OSM (x 647-674, z 225-251) dessiné en brique par `urbain.ts`.
- Escalier des Degrés non dessiné : le relief du jeu monte là où le terrain réel descend.

## Non fait faute de photo (rien inventé)
Fontaine place Notre-Dame, monument Angellier, plaque Rosny, barque égyptienne, monument près du beffroi,
lampadaires anciens (graphismes, pas à moi). Statues Henri II, Duchenne, Lemaitre, Hamy, Souvenir français, obélisque
Mariette : hors du périmètre.
