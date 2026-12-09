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
const ids = Object.keys(done), res = []
for (const a of ids) for (const b of ids) { if (a >= b) continue
  const A = done[a].sector, B = done[b].sector
  // frontière verticale (x constante) ou horizontale (z constante) entre A et B
  const segs = []
  if (Math.abs(A.x + A.size - B.x) < 1 && A.z === B.z) segs.push(['x', (A.x + A.size) / 10, A.z / 10, (A.z + A.size) / 10, A, B])
  if (Math.abs(B.x + B.size - A.x) < 1 && A.z === B.z) segs.push(['x', (B.x + B.size) / 10, A.z / 10, (A.z + A.size) / 10, B, A])
  if (Math.abs(A.z + A.size - B.z) < 1 && A.x === B.x) segs.push(['z', (A.z + A.size) / 10, A.x / 10, (A.x + A.size) / 10, A, B])
  if (Math.abs(B.z + B.size - A.z) < 1 && A.x === B.x) segs.push(['z', (B.z + B.size) / 10, A.x / 10, (A.x + A.size) / 10, B, A])
  for (const [ax, c, lo, hi, S1, S2] of segs) { let n = 0, max = 0, at = null, big = 0
    for (let t = lo; t < hi; t += 1) { const p1 = ax === 'x' ? [c - 0.3, t] : [t, c - 0.3], p2 = ax === 'x' ? [c + 0.3, t] : [t, c + 0.3]
      if (!inRemparts(...p1) && !inRemparts(...p2)) continue
      const h1 = done[S1.id].w.height(...p1), h2 = done[S2.id].w.height(...p2); const d = Math.abs(h1 - h2); n++; if (d > 0.3) big++; if (d > max) { max = d; at = p1.map((v) => +v.toFixed(0)) } }
    res.push(`${S1.id} | ${S2.id} frontière ${ax}=${c} : ${n} points dans l'enceinte, plus gros écart ${max.toFixed(2)} m en ${at}, ${big} écarts > 0,3 m`) }
}
console.log(res.join('\n') || 'aucune frontière trouvée')
