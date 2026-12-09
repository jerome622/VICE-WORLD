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
const g = M.gates.find((q) => q.name.includes('Degr')), nx = -g.uz, nz = g.ux
const d = Object.values(done).find((q) => inS(q.sector, g.x, g.z))
const uv = (x, z) => [(x - g.x) * g.ux + (z - g.z) * g.uz, (x - g.x) * nx + (z - g.z) * nz]
const dansPassage = (x, z) => { const [u, v] = uv(x, z); return Math.abs(u) < g.half + 0.6 && Math.abs(v) < 10 }
const fix = process.argv[3] === 'fix'
for (const [x0, z0, x1, z1, ground, top] of M.walls) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
  if (fix && dansPassage(mx, mz)) continue
  const thick = top - ground > 2 ? 1.8 : 0.6, L = Math.hypot(x1 - x0, z1 - z0)
  for (let t = 0; t <= 1; t += 1 / Math.ceil(L / 0.8)) d.w.add([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, thick / 2])
}
const r = 2; for (const s of [-1, 1]) d.w.add([g.x + g.ux * s * (g.half + r - 0.6), g.z + g.uz * s * (g.half + r - 0.6), r])
for (const u of [-1.2, 0, 1.2]) {
  let stop = null, ymin = 1e9, ymax = -1e9
  for (let v = -8; v <= 12; v += 0.1) { const x = g.x + g.ux * u + nx * v, z = g.z + g.uz * u + nz * v; const b = d.w.blocked(x, z, 0.3); const y = d.w.height(x, z); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); if (b && !stop) stop = [v.toFixed(1), b] }
  console.log(fix ? 'APRÈS ' : 'AVANT ', 'u=' + u, stop ? 'BLOQUÉ à v=' + stop[0] + ' (' + stop[1] + ')' : 'passage libre de v=-8 à +12', '; altitude de', ymin.toFixed(1), 'à', ymax.toFixed(1))
}
