// node tools/boulogne/test-rues.mjs [secteur] — trottoirs, marquages et mobilier cohérents avec les futures collisions.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../src/boulogne/data.ts'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { frame, street, streetNetwork, walkWidth, KERB, ROAD } from '../../src/boulogne/rues.ts'

const id = process.argv[2] ?? '1203_14141'
const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const sector = await read(id)
const before = JSON.stringify(sector)
const prints = sector.buildings.map((b) => footprint(b.ring))
const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints) })
const mesh = emptyMesh(), obstacles = []
for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, obstacles, net, road, 0, road.length, true) // les ponts gardent leur altitude

// trottoirs : jamais dans un bâtiment ni sur une autre chaussée (contrôle au milieu de la largeur et au bord extérieur)
let stations = 0, withWalk = 0, inBuilding = 0, onRoad = 0, narrow = 0
for (const road of net.roads) for (let s = 0.5; s < road.length; s += 1.5) for (const side of [-1, 1]) {
  stations++
  const w = walkWidth(net, road, s, side)
  if (!w) continue
  withWalk++
  if (w < 1.2) narrow++
  const f = frame(road, s)
  for (const d of [w / 2, w - 0.05]) {
    const x = f.x + f.nx * side * (road.w / 2 + d), z = f.z + f.nz * side * (road.w / 2 + d)
    if (net.inBuilding(x, z)) inBuilding++
    if (net.onRoad(x, z, road.id)) onRoad++
  }
}
const blockedLane = obstacles.filter(([x, z]) => net.onRoad(x, z)).length
const inWall = obstacles.filter(([x, z]) => net.inBuilding(x, z)).length
const sunk = []
for (const [name, s] of mesh.surfaces) for (let i = 0; i < s.positions.length; i += 3) {
  const [x, y, z] = s.positions.slice(i, i + 3)
  if (x * 10 < sector.x || x * 10 > sector.x + sector.size || z * 10 < sector.z || z * 10 > sector.z + sector.size) continue
  const lift = y - surfaceAt(sector, x, z)
  if ((lift < ROAD - 0.02 || lift > ROAD + KERB + 0.02)) sunk.push([name, +lift.toFixed(3)])
}
const crossings = [...net.crossings.values()].flat()
const stats = { voies: net.roads.length, postes: stations, avecTrottoir: `${(withWalk / stations * 100).toFixed(0)} %`, etroits: `${(narrow / (withWalk || 1) * 100).toFixed(0)} %`, trottoirDansBatiment: inBuilding, trottoirSurChaussee: onRoad, passages: crossings.length, lignesArret: crossings.filter((c) => c.stop).length, obstacles: obstacles.length, obstaclesSurChaussee: blockedLane, obstaclesDansMur: inWall, regards: mesh.discs.length, hauteursAnormales: sunk.length }
console.log(stats)
assert.equal(JSON.stringify(sector), before, 'données IGN modifiées')
assert.ok(inBuilding === 0, 'trottoir dans un bâtiment')
assert.ok(onRoad <= withWalk * 0.005, 'trottoir sur une chaussée')
assert.ok(blockedLane <= obstacles.length * 0.01, 'mobilier sur la chaussée')
assert.ok(inWall <= obstacles.length * 0.01, 'mobilier dans un mur')
assert.equal(sunk.length, 0, `surface mal posée ${JSON.stringify(sunk.slice(0, 5))}`)
console.log('rues : OK')
