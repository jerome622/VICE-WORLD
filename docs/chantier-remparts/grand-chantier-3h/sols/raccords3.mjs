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
const A = done['1203_14140'], B = done['1204_14140']
let maxMeme = 0, maxVois = 0, nPente = 0, lignes = []
for (let z = 250; z < 300; z += 0.5) {
  const hA = surfaceAt(A.sector, 750, z), hB = surfaceAt(B.sector, 750, z)           // exactement sur la frontière
  const a1 = surfaceAt(A.sector, 749.9, z), b1 = surfaceAt(B.sector, 750.1, z)       // 20 cm de part et d'autre
  const pente = Math.abs(surfaceAt(A.sector, 749.5, z) - surfaceAt(A.sector, 748.5, z))
  maxMeme = Math.max(maxMeme, Math.abs(hA - hB)); maxVois = Math.max(maxVois, Math.abs(a1 - b1))
  if (Math.abs(hA - hB) > 0.25) lignes.push(`z=${z} A=${hA.toFixed(2)} B=${hB.toFixed(2)} écart ${Math.abs(hA - hB).toFixed(2)} (pente locale ${pente.toFixed(2)} m/m)`)
}
console.log('même point (x=750) : plus gros écart entre les deux secteurs', maxMeme.toFixed(2), 'm ; à ±20 cm :', maxVois.toFixed(2), 'm'); console.log(lignes.slice(0, 8).join('\n') || 'aucun écart > 0,25 m à x=750 exact')
const d1 = A.sector.x + A.sector.size, d2 = B.sector.x; console.log('bord A', d1, 'bord B', d2)
