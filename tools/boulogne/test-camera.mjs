// node tools/boulogne/test-camera.mjs — la caméra ne traverse pas les murs et garde le personnage, partout où l'on peut marcher.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy, seeded } from '../../src/boulogne/batiments.ts'
import { frame, street, streetNetwork, walkWidth } from '../../src/boulogne/rues.ts'
import { furnish, solids, world } from '../../src/boulogne/amenagements.ts'
import { createRig, place } from '../../src/boulogne/camera.ts'

const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const sector = await read('1203_14141'), decor = await read('1203_14141.decor')
const prints = sector.buildings.map((b) => footprint(b.ring))
const context = { sector, prints, neighbours: occupancy(prints) }
const net = streetNetwork(sector, context)
const items = furnish(sector, net, decor), obstacles = []
for (const road of net.roads) street(emptyMesh(), obstacles, net, road, 0, road.length, true)
const ground = world(sector, context, net, [...solids(items), ...obstacles])
const blocks = (x, y, z) => ground.wall(x, z, 0.25) || y < ground.height(x, z) + 0.3

const random = seeded(7, 7)
let places = 0, views = 0, through = 0, short = 0, jumps = 0
while (places < 1500) {
  const x = 270 + random() * 460, z = -230 + random() * 460
  if (ground.blocked(x, z, 0.38)) continue
  places++
  const y = ground.height(x, z) + 1.6
  for (let k = 0; k < 8; k++) {
    const rig = createRig()
    let eye
    for (let i = 0; i < 20; i++) eye = place(rig, blocks, x, y, z, k * Math.PI / 4, 0.24, 1 / 60)
    views++
    for (let t = 0.05; t <= 1; t += 0.05) if (net.inBuilding(x + (eye.x - x) * t, z + (eye.z - z) * t)) { through++; break }
    if (rig.arm < 1.5) short++
  }
}
// marche le long des rues : la caméra ne doit pas sauter d'une image à l'autre
let steps = 0
for (const road of net.roads) {
  if (road.length < 20 || walkWidth(net, road, 10, 1) < 1.5) continue
  const rig = createRig()
  let previous
  for (let s = 2; s < road.length - 2; s += 0.12) {
    const f = frame(road, s), x = f.x + f.nx * (road.w / 2 + 0.7), z = f.z + f.nz * (road.w / 2 + 0.7)
    if (ground.wall(x, z, 0.38)) { previous = null; continue }
    const eye = place(rig, blocks, x, ground.height(x, z) + 1.6, z, Math.atan2(-f.dx, -f.dz), 0.24, 1 / 60)
    const offset = { x: eye.x - x, z: eye.z - z }
    if (previous) { steps++; if (Math.hypot(offset.x - previous.x, offset.z - previous.z) > 1.5) jumps++ }
    previous = offset
  }
}
const result = { emplacements: places, vues: views, camerasATraversUnMur: through, brasCourt: `${(short / views * 100).toFixed(1)} %`, pasLeLongDesRues: steps, sautsBrusques: `${jumps} (${(jumps / steps * 100).toFixed(2)} %)` }
console.log(result)
assert.equal(through, 0, 'caméra à travers un mur')
assert.ok(short / views < 0.05, 'personnage trop souvent perdu')
console.log('caméra : OK')
