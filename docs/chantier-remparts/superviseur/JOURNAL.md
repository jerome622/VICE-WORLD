# Journal du superviseur
Outils : controle.sh (audit.mjs = copie adaptée de l'audit des sols, bati.mjs = empreintes et emprises). Départ des sols : anomalies-depart.json.
hd.ts, commerces.ts, espaces.ts, remparts.ts : accroches posées par le coordinateur à 04:11:08, prises comme référence.

## Contrôle 1 — 04:16 à 04:21
- Fichiers : seuls les fichiers « sols » en cours de modification (main, rues, sol, data, lille). hd.ts, remparts.ts, public/data intacts.
- tsc : 0 erreur. Tests : 10 verts, test-rues ROUGE (1800 surfaces mal posées) [ouvert, sols].
- Empreintes : 3 bâtiments changés, 0 hors remparts, 0 emprise déplacée de plus de 1 m.
- Sols (départ -> maintenant) : flottantes 3148->3001, pieds décalés 9435->4657, marches 10916->7418, terrain traversé 4594->647,
  superpositions 1484->1515 (+31, à surveiller). Surface dessinée 21359->21313 m². Raccords : 0,0075 m (inchangé).
- Sauvegardes : sols/depart présente ; façades, commerces, espaces : aucune à cette heure (à revoir).
