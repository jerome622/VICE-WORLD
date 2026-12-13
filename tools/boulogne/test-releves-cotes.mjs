// node tools/boulogne/test-releves-cotes.mjs — options de relevé par côté (trottoir gauche/droit, piste cyclable) : résolution pure, largeurs réelles du moteur, maillage, compatibilité.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { streetNetwork, street, walkWidth } from '../../src/boulogne/rues.ts'
import { RELEVES, coteDe, largeurCote, largeurPiste, matierePiste, pisteDe, sansTrottoir } from '../../src/boulogne/releves-routes.ts'

// 1. résolution pure
assert.equal(largeurCote(undefined, 1, 3), 3, 'sans relevé : largeur automatique')
assert.equal(largeurCote({ trottoir: 'paves' }, -1, 3), 3, 'ancien relevé (matériau commun) : largeur inchangée')
assert.equal(largeurCote({ gauche: { aucun: true } }, -1, 3), 0)
assert.equal(largeurCote({ gauche: { aucun: true } }, 1, 3), 3, 'l\'autre côté ne bouge pas')
assert.equal(largeurCote({ trottoir: 'aucun' }, 1, 3), 0)
assert.equal(largeurCote({ trottoir: 'aucun', droite: { materiau: 'brique' } }, 1, 3), 3, 'aucun commun + côté explicite : le côté explicite garde son trottoir')
assert.equal(largeurCote({ droite: { largeur: 1.2 } }, 1, 3), 1.2)
assert.equal(largeurCote({ droite: { largeur: 5 } }, 1, 3), 3, 'jamais plus que la largeur libre')
assert.equal(largeurCote({ droite: { largeur: 1.5 }, piste: { cote: 'droite', type: 'separee', largeur: 1 } }, 1, 4), 2.5, 'piste séparée : s\'ajoute au trottoir')
assert.equal(largeurCote({ droite: { largeur: 1.5 }, piste: { cote: 'droite', type: 'bande', largeur: 1 } }, 1, 4), 1.5, 'bande peinte : n\'ajoute rien au trottoir')
assert.equal(largeurCote({ gauche: { largeur: 2 } }, 1, 0), 0, 'jamais de trottoir là où il n\'y a pas de place')
assert.ok(sansTrottoir({ trottoir: 'aucun' }, -1) && !sansTrottoir({}, -1))
assert.equal(pisteDe({ piste: { cote: 'gauche', type: 'bande' } }, -1)?.type, 'bande')
assert.equal(pisteDe({ piste: { cote: 'gauche', type: 'bande' } }, 1), undefined)
assert.equal(matierePiste({ cote: 'droite', type: 'bande', couleur: 'rouge' }), 'velo_rouge')
assert.equal(matierePiste({ cote: 'droite', type: 'bande', couleur: 'vert' }), 'velo_vert')
assert.equal(matierePiste({ cote: 'droite', type: 'separee', materiau: 'beton' }), 'piste_beton')
assert.equal(matierePiste({ cote: 'droite', type: 'separee' }), 'piste_enrobe')
assert.equal(largeurPiste({ cote: 'droite', type: 'bande' }), 1.5)
assert.deepEqual(coteDe(undefined, 1), {})

// 2. moteur : un tronçon réel (avenue Percier et Fontaine, 1203_14144 #3), relevé injecté sans toucher au fichier
const id = '1203_14144', index = 3
const sector = JSON.parse(await readFile(new URL(`../../public/data/boulogne/${id}.json`, import.meta.url), 'utf8'))
const prints = sector.buildings.map((b) => footprint(b.ring))
const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints) })
if (RELEVES[id]?.[index]) delete RELEVES[id][index] // ce tronçon porte un vrai relevé (avenue Percier et Fontaine) : le test part d'un tronçon vierge, dans ce processus seulement
const road = net.roads.find((r) => r.index === index)
assert.ok(road, 'tronçon de test présent')
const probe = []
for (let s = 2; s < road.length - 2; s += 1) { const l = walkWidth(net, road, s, -1), r = walkWidth(net, road, s, 1); if (l > 1.5 || r > 1.5) probe.push([s, l, r]) }
assert.ok(probe.length > 5, 'le tronçon de test a un trottoir mesurable')
const [s0, l0, r0] = probe[Math.floor(probe.length / 2)]
const widths = (rel) => { const saved = RELEVES[id]?.[index]; (RELEVES[id] ??= {})[index] = rel; const w = [walkWidth(net, road, s0, -1), walkWidth(net, road, s0, 1)]; if (saved) RELEVES[id][index] = saved; else delete RELEVES[id][index]; return w }
const meshOf = (rel) => { const saved = RELEVES[id]?.[index]; (RELEVES[id] ??= {})[index] = rel; const m = emptyMesh(); street(m, [], net, road, 0, road.length, true); if (saved) RELEVES[id][index] = saved; else delete RELEVES[id][index]; return m }
const side = l0 >= r0 ? [-1, 'gauche', l0] : [1, 'droite', r0]
const other = side[0] === -1 ? 'droite' : 'gauche'
assert.deepEqual(widths({}), [l0, r0], 'relevé vide : rien ne change')
assert.equal(widths({ [side[1]]: { aucun: true } })[side[0] === -1 ? 0 : 1], 0, 'trottoir supprimé d\'un seul côté')
assert.equal(widths({ [side[1]]: { aucun: true } })[side[0] === -1 ? 1 : 0], side[0] === -1 ? r0 : l0, 'l\'autre côté inchangé')
assert.equal(widths({ [side[1]]: { largeur: 1 } })[side[0] === -1 ? 0 : 1], 1, 'largeur imposée')
assert.deepEqual(widths({ trottoir: 'aucun' }), [0, 0], 'rue sans trottoir')
// maillage : matières de chaque côté, piste séparée et bande peinte
const has = (m, name) => (m.surfaces.get(name)?.positions.length ?? 0) > 0
assert.ok(has(meshOf({ [side[1]]: { materiau: 'brique' } }), 'trottoir_brique'), 'matériau par côté')
assert.ok(has(meshOf({ [side[1]]: { materiau: 'brique' }, [other]: { materiau: 'paves' } }), 'pave_gres') && has(meshOf({ [side[1]]: { materiau: 'brique' } }), 'trottoir_brique'), 'deux matériaux différents')
assert.ok(has(meshOf({ piste: { cote: side[1], type: 'separee', couleur: 'rouge' } }), 'velo_rouge'), 'piste séparée rouge')
const otherSide = side[0] === -1 ? 1 : -1
let otherWalk = false
for (let s = 0.5; s < road.length; s += 1) if (walkWidth(net, road, s, otherSide) > 0) otherWalk = true
if (!otherWalk) assert.ok(!has(meshOf({ piste: { cote: other, type: 'separee', couleur: 'rouge' } }), 'velo_rouge'), 'piste séparée : rien là où aucun trottoir n\'existe')
assert.ok(has(meshOf({ piste: { cote: other, type: 'bande', couleur: 'vert' } }), 'velo_vert'), 'bande peinte même sans trottoir de ce côté')
assert.ok(!has(meshOf({}), 'velo_rouge') && !has(meshOf({}), 'velo_vert'), 'rue non relevée : aucune piste')
// `force` : un trottoir relevé sans bâtiment voisin n'est posé qu'avec `force`, et jamais plus large que la place libre ni que `largeur`
const oi = other === 'gauche' ? 0 : 1
assert.equal(widths({ [other]: { largeur: 1.2 } })[oi], widths({})[oi] ? Math.min(widths({})[oi], 1.2) : 0, 'sans force : pas de trottoir là où il n\'y en a pas')
const forcedW = widths({ [other]: { largeur: 1.2, force: true } })[oi]
assert.ok(forcedW <= 1.2 && forcedW >= (widths({})[oi] ? Math.min(widths({})[oi], 1.2) : 0), 'avec force : jamais plus que largeur, jamais moins que l\'automatique plafonné')
console.log('OK test-releves-cotes : résolution, largeurs, maillage, compatibilité')
