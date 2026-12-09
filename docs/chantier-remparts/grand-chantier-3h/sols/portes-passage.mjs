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
const P = [['Porte Neuve', 871.5, -93.1], ['Porte des Dunes', 540.3, 26.6], ['Porte Gayole', 784.7, 243.6], ['Porte des Degrés', 583, 209.1]]
for (const [nom, gx, gz] of P) {
  const d = Object.values(done).find((q) => inS(q.sector, gx, gz)); if (!d) { console.log(nom, 'hors secteur'); continue }
  const res = []
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 16, ux = Math.cos(a), uz = Math.sin(a); let ok = true, jump = 0, stop = null, prev = d.w.height(gx - 9 * ux, gz - 9 * uz)
    for (let t = -9; t <= 9; t += 0.15) { const x = gx + t * ux, z = gz + t * uz; const b = d.w.blocked(x, z, 0.3); const h = d.w.height(x, z); jump = Math.max(jump, Math.abs(h - prev)); prev = h; if (b && ok) { ok = false; stop = [t.toFixed(1), String(b)] } }
    res.push({ a: Math.round(a * 180 / Math.PI), ok, jump: +jump.toFixed(1), stop })
  }
  const libres = res.filter((r) => r.ok && r.jump < 1.2)
  console.log(nom.padEnd(18), libres.length ? `PASSAGE LIBRE selon ${libres.map((r) => r.a + '°').join(' ')}` : 'AUCUN PASSAGE : ' + res.slice(0, 16).map((r) => r.a + '°:' + (r.stop ? 'bloqué à ' + r.stop[0] + ' m (' + r.stop[1] + ')' : 'saut ' + r.jump + ' m')).join(' ; '))
}
