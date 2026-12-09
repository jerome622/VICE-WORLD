// node tools/boulogne/test-conduite.mjs — la zone roulable suit les chaussées IGN, sans trou aux carrefours, hors pelouses et trottoirs.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { frame, streetNetwork } from '../../src/boulogne/rues.ts'
import { drivable } from '../../src/boulogne/amenagements.ts'

const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const sector = await read('1203_14141'), decor = await read('1203_14141.decor')
const prints = sector.buildings.map((b) => footprint(b.ring))
const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints) })
const can = drivable(net, decor.parkings)

let axis = 0, holes = 0, beyond = 0, refused = 0
for (const road of net.roads) {
  if (!road.kind.startsWith('Route à') || road.level) continue
  for (let s = 0.5; s < road.length - 0.5; s += 0.5) {
    const f = frame(road, s)
    axis++
    if (!can(f.x, f.z)) holes++
    // 3 m au-delà du bord : hors de toute autre rue, ce doit être interdit (sauf parking)
    for (const side of [-1, 1]) {
      const o = side * (road.w / 2 + 3), x = f.x + f.nx * o, z = f.z + f.nz * o
      if (net.onRoad(x, z, -1, 2)) continue
      beyond++
      if (!can(x, z)) refused++
    }
  }
}
console.log({ pointsDeChaussee: axis, trous: holes, pointsHorsChaussee: beyond, refuses: `${(refused / beyond * 100).toFixed(1)} %` })
assert.equal(holes, 0, 'chaussée interdite')
assert.ok(refused / beyond > 0.9, 'pelouses et trottoirs accessibles')
console.log('conduite : OK')
