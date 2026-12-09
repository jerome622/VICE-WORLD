// node mesure.mjs [?remparts=non] — sol et passage en voiture dans tout le périmètre des remparts, rue par rue (noms OSM)
import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../../../src/boulogne/data.ts'
import { emptyMesh, footprint, occupancy } from '../../../../src/boulogne/batiments.ts'
import { street, streetNetwork, frame } from '../../../../src/boulogne/rues.ts'
import { furnish, solids, world } from '../../../../src/boulogne/amenagements.ts'
import { urbanise, realCrossings } from '../../../../src/boulogne/urbain.ts'
import { lot1, LOT1, lot1Obstacles } from '../../../../src/boulogne/lille-lot1.ts'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../../src/boulogne/remparts.ts'
globalThis.location = { search: process.argv[2] ?? '' }
const D = new URL('../../../../public/data/boulogne/', import.meta.url)
const read = async (n, d) => JSON.parse(await readFile(new URL(n, D), 'utf8').catch(() => JSON.stringify(d)))
const sols = await read('sols4.json', {})
const S = {}, names = []
for (const id of IDS) {
  S[id] = await read(`${id}.json`)
  for (const l of (await read(`${id}.osm.json`, { lines: [] })).lines) if (l.highway && l.name) for (const s of l.segments) names.push([l.name, ...s])
}
const nameAt = (x, z) => { let best = 'sans nom', d = 8; for (const [n, ax, az, bx, bz] of names) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d) { d = e; best = n } } return best }
const off = location.search.includes('remparts=non')
for (const id of IDS) {
  if (!off) S[id].beside = IDS.filter((o) => o !== id).map((o) => S[o])
  else if (id === '1203_14141') S[id].beside = [S['1204_14141']]
}
const inS = (s, x, z) => x * 10 >= s.x && x * 10 < s.x + s.size && z * 10 >= s.z && z * 10 < s.z + s.size
const done = {}, meshes = []
for (const id of IDS) {
  const sector = S[id], r = sols[id]
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const context = { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false }
  const net = streetNetwork(sector, context), mesh = emptyMesh(), obstacles = []
  const osm = await read(`${id}.osm.json`, { points: [], lines: [] }), decor = await read(`${id}.decor.json`, { vegetation: [], parkings: [] })
  realCrossings(net, osm)
  const city = urbanise(sector, net, prints, osm), items = furnish(sector, net, decor)
  for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, obstacles, net, road, 0, road.length, true)
  meshes.push(mesh)
  if (id === '1204_14141') for (const i of LOT1) { const m = emptyMesh(); lot1(m, context, i, true); meshes.push({ surfaces: new Map([['pave_lille', m.own.surfaces.get('pave_lille') ?? { positions: [] }]]) }) }
  const fixed = [...solids(items), ...city.obstacles, ...lot1Obstacles(sector.id)]
  done[id] = { sector, net, w: world(sector, context, net, [...fixed, ...obstacles]), bare: world(sector, context, net, []), obstacles, fixed }
}
const M = JSON.parse(await readFile(new URL('monuments.json', D), 'utf8'))
const secOf = (x, z) => IDS.find((id) => inS(S[id], x, z))
const hs = (x, z) => { const id = secOf(x, z); return id ? done[id].bare.height(x, z) : null }
const rows = []
for (const [x0, z0, x1, z1, g, t] of M.walls) {
  if (t - g <= 4) continue
  const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.5) continue
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, nx = -(z1 - z0) / L, nz = (x1 - x0) / L
  const a = hs(mx + nx * 3, mz + nz * 3), b = hs(mx - nx * 3, mz - nz * 3)
  if (a == null || b == null) continue
  rows.push({ mx, mz, top: t, a: a, b: b, nx, nz })
}
const lo = rows.map((r) => Math.min(r.top - r.a, r.top - r.b)), hi = rows.map((r) => Math.max(r.top - r.a, r.top - r.b))
const q = (arr, p) => arr.slice().sort((u, v) => u - v)[Math.floor(arr.length * p)].toFixed(1)
console.log('segments', rows.length, 'côté bas: médiane', q(hi, .5), 'p10', q(hi, .1), 'p90', q(hi, .9), '| côté haut: médiane', q(lo, .5), 'p10', q(lo, .1), 'p90', q(lo, .9))
const bins = { 'côté haut ≤1 m sous le sommet': 0, '1–3 m': 0, '3–5 m': 0, '>5 m': 0 }
for (const v of lo) bins[v <= 1 ? 'côté haut ≤1 m sous le sommet' : v <= 3 ? '1–3 m' : v <= 5 ? '3–5 m' : '>5 m']++
console.log(bins)
