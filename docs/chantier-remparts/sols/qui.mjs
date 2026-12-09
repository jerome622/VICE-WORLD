// node qui.mjs x z — quelles voies et matières sont dessinées à cet endroit
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../../src/boulogne/batiments.ts'
import { street, streetNetwork } from '../../../src/boulogne/rues.ts'
import { REMPARTS_SECTORS as IDS } from '../../../src/boulogne/remparts.ts'
globalThis.location = { search: process.argv[4] ?? '' }
const [x, z] = process.argv.slice(2).map(Number)
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const sols = await read('sols4.json'), S = {}
for (const id of IDS) S[id] = await read(`${id}.json`)
for (const id of IDS) {
  const sector = S[id], r = sols[id]
  sector.beside = IDS.filter((o) => o !== id).map((o) => S[o])
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false })
  for (const road of net.roads) {
    const m = emptyMesh()
    street(m, [], net, road, 0, road.length, true)
    for (const [name, s] of m.surfaces) for (let k = 0; k < s.positions.length; k += 9) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = s.positions.slice(k, k + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      if (Math.abs(d) < 1e-5) continue
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (u >= 0 && v >= 0 && u + v <= 1) console.log(id, 'voie', road.id, road.kind, road.w, road.level, name, (u * ay + v * by + (1 - u - v) * cy).toFixed(3))
    }
  }
}
