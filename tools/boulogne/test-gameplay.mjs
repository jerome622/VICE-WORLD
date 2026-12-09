// node tools/boulogne/test-gameplay.mjs — aménagements bien placés, sol et obstacles essayés par des déplacements simulés.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { frame, kerbAt, street, streetNetwork, walkWidth } from '../../src/boulogne/rues.ts'
import { furnish, solids, world } from '../../src/boulogne/amenagements.ts'

const id = '1203_14141'
const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const [sector, decor] = await Promise.all([read(id), read(`${id}.decor`)])
const before = JSON.stringify(sector)
const prints = sector.buildings.map((b) => footprint(b.ring))
const context = { sector, prints, neighbours: occupancy(prints) }
const net = streetNetwork(sector, context)
const items = furnish(sector, net, decor)
const obstacles = []
for (const road of net.roads) street(emptyMesh(), obstacles, net, road, 0, road.length, true)
const w = world(sector, context, net, [...solids(items), ...obstacles])

// placement
const onCrossing = (x, z) => net.roads.some((road) => (net.crossings.get(road.id) ?? []).some((c) => { const f = frame(road, c.at); return Math.hypot(f.x - x, f.z - z) < road.w / 2 + 1 }))
const placement = {
  arbres: items.trees.length, hauteursDArbres: new Set(items.trees.map((t) => t.size.toFixed(1))).size, voitures: items.cars.length, haiesEtMobilier: items.props.length,
  dansUnBatiment: [...items.trees, ...items.cars, ...items.props].filter((q) => net.inBuilding(q.x, q.z)).length,
  arbresSurChaussee: items.trees.filter((q) => net.onRoad(q.x, q.z)).length,
  voituresSurPassage: items.cars.filter((q) => onCrossing(q.x, q.z)).length,
  voituresSurTrottoir: items.cars.filter((q) => net.onWalk(q.x, q.z) && !net.onRoad(q.x, q.z)).length,
}
console.log(placement)

// conduite : un véhicule de 0,9 m de rayon suit l'axe de chaque rue
let drive = 0, driveBlocked = 0
const why = {}
for (const road of net.roads) {
  if (!road.kind.startsWith('Route à') && road.kind !== 'Rond-point') continue
  // sur une rue avec stationnement, le véhicule roule dans la voie restante
  const side = road.w - 2 >= (road.oneway ? 3.5 : 5.5) && road.kind === 'Route à 1 chaussée' ? (road.oneway < 0 ? -1 : 1) : 0
  for (let s = 0.5; s < road.length; s += 1) {
    const f = frame(road, s), x = f.x - f.nx * side, z = f.z - f.nz * side
    drive++
    const hit = w.blocked(x, z, 0.9)
    if (hit) { driveBlocked++; why[hit] = (why[hit] ?? 0) + 1 }
  }
}
// marche : un piéton de 0,3 m de rayon au milieu de chaque trottoir d'au moins 1,2 m
let walk = 0, walkBlocked = 0, lowered = 0, crossings = 0
for (const road of net.roads) {
  for (let s = 0.5; s < road.length; s += 1) for (const side of [-1, 1]) {
    const width = walkWidth(net, road, s, side)
    if (width < 1.2) continue
    const f = frame(road, s)
    walk++
    // trois passages possibles dans la largeur
    if ([0.45, width / 2, width - 0.4].every((d) => w.blocked(f.x + f.nx * side * (road.w / 2 + d), f.z + f.nz * side * (road.w / 2 + d), 0.3))) walkBlocked++
  }
  for (const c of net.crossings.get(road.id) ?? []) { crossings++; if (kerbAt(net, road, c.at) < 0.03) lowered++ }
}
// collisions : marcher droit sur des murs, rien ne doit traverser
let tries = 0, through = 0, stopped = 0
for (let i = 0; i < prints.length; i += 3) {
  const p = prints[i].points, a = p[0], b = p[1], length = Math.hypot(b.x - a.x, b.y - a.y)
  if (length < 2) continue
  const nx = (b.y - a.y) / length, nz = -(b.x - a.x) / length
  const from = { x: (a.x + b.x) / 2 + nx * 1.5, z: (a.y + b.y) / 2 + nz * 1.5 }
  if (w.blocked(from.x, from.z, 0.3)) continue
  let at = from
  for (let k = 0; k < 60; k++) { at = w.move(at, -nx * 0.1, -nz * 0.1, 0.3); if (net.inBuilding(at.x, at.z)) { through++; break } }
  tries++
  if (Math.hypot(at.x - from.x, at.z - from.z) < 5.9) stopped++
}
const result = { conduite: `${driveBlocked}/${drive} points bloqués`, causes: why, trottoirs: `${walkBlocked}/${walk} points sans passage`, passagesAbaisses: `${lowered}/${crossings}`, essaisContreLesMurs: tries, arretes: stopped, traversees: through }
console.log(result)
assert.equal(JSON.stringify(sector), before, 'données IGN modifiées')
assert.equal(placement.dansUnBatiment + placement.arbresSurChaussee + placement.voituresSurPassage, 0, 'élément mal placé')
assert.equal(through, 0, 'mur traversé')
assert.equal(lowered, crossings, 'bordure non abaissée')

// eau : le pilote n'en a pas, on essaie sur les secteurs qui en contiennent, depuis la terre ferme vers l'eau
{
  const { inside } = await import('../../src/boulogne/batiments.ts')
  const manifest = await read('manifest')
  let tries = 0, entered = 0, sectors = 0
  for (const tile of manifest.tiles) {
    if (sectors >= 12) break
    const g = await read(`${tile.id}.eau`)
    if (!g.water.length) continue
    const s = await read(tile.id), p = s.buildings.map((b) => footprint(b.ring)), c = { sector: s, prints: p, neighbours: occupancy(p) }, n = streetNetwork(s, c)
    const lakes = g.water.map((rings) => rings.map((r) => footprint(r).points))
    const wet = (x, z) => lakes.some((rings) => rings.reduce((w, ring) => inside(ring, x, z) ? !w : w, false))
    const ground = world(s, c, n, [], wet)
    let here = 0
    for (const rings of lakes) for (let i = 0; i < rings[0].length && here < 10; i++) {
      const a = rings[0][i], b = rings[0][(i + 1) % rings[0].length], l = Math.hypot(b.x - a.x, b.y - a.y)
      if (l < 4) continue
      for (const side of [1, -1]) {
        const nx = side * (b.y - a.y) / l, nz = -side * (b.x - a.x) / l
        let at = { x: (a.x + b.x) / 2 + nx * 1.5, z: (a.y + b.y) / 2 + nz * 1.5 }
        if (ground.blocked(at.x, at.z, 0.38) || n.onRoad(at.x, at.z) || !wet(at.x - nx * 3, at.z - nz * 3) || n.onRoad(at.x - nx * 3, at.z - nz * 3)) continue
        for (let k = 0; k < 50; k++) at = ground.move(at, -nx * 0.1, -nz * 0.1, 0.38)
        tries++; here++
        if (wet(at.x, at.z) && !n.onRoad(at.x, at.z)) entered++
      }
    }
    if (here) sectors++
  }
  console.log({ eau: `${tries} essais dans ${sectors} secteurs`, entreesDansLEau: entered })
  assert.ok(tries > 20 && entered === 0, 'on peut marcher sur l\'eau')
}
console.log('gameplay : OK')
