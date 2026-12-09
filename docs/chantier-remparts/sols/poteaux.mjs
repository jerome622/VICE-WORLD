// node poteaux.mjs [?remparts=non] — mobilier automatique à moins de 1,5 m du passage d'une voiture (demi-largeur 0,9 m)
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../../src/boulogne/batiments.ts'
import { street, streetNetwork, frame } from '../../../src/boulogne/rues.ts'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../src/boulogne/remparts.ts'
globalThis.location = { search: process.argv[2] ?? '' }
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const sols = await read('sols4.json')
const parLargeur = {}
let total = 0
for (const id of IDS) {
  const sector = await read(`${id}.json`), r = sols[id]
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false })
  for (const road of net.roads) {
    const obstacles = []
    street(emptyMesh(), obstacles, net, road, 0, road.length, true)
    for (const [x, z] of obstacles) {
      if (!inRemparts(x, z)) continue
      total++
      let d = 99
      for (let s = 0; s < road.length; s += 0.25) { const f = frame(road, s); d = Math.min(d, Math.hypot(f.x - x, f.z - z)) }
      const k = road.w <= 4.5 ? 'voie de 4,5 m ou moins' : 'voie plus large'
      parLargeur[k] = (parLargeur[k] ?? 0) + 1
    }
  }
}
console.log('mobilier automatique avec collision dans les remparts :', total, parLargeur)
