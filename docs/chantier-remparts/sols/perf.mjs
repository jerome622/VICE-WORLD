// node perf.mjs [?remparts=non] — temps de fabrication des rues et nombre de triangles, 4 secteurs
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../../src/boulogne/batiments.ts'
import { street, streetNetwork } from '../../../src/boulogne/rues.ts'
import { REMPARTS_SECTORS as IDS } from '../../../src/boulogne/remparts.ts'
globalThis.location = { search: process.argv[2] ?? '' }
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const sols = await read('sols4.json'), S = {}
for (const id of IDS) S[id] = await read(`${id}.json`)
let ms = 0, tri = 0
for (const id of IDS) {
  const sector = S[id], r = sols[id]
  sector.beside = process.argv[2] ? (id === '1203_14141' ? [S['1204_14141']] : []) : IDS.filter((o) => o !== id).map((o) => S[o])
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false })
  const t = performance.now(), mesh = emptyMesh()
  for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, [], net, road, 0, road.length, true)
  ms += performance.now() - t
  for (const s of mesh.surfaces.values()) tri += s.positions.length / 9
}
console.log(process.argv[2] || 'avec le chantier', 'rues :', Math.round(ms), 'ms,', tri, 'triangles')
