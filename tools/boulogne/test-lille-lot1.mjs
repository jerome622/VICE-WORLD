// lot 1 rue de Lille : seuls trois bâtiments changent, géométrie finie et dans l'emprise
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { lot1, lot1On, LOT1 } from '../../src/boulogne/lille-lot1.ts'

const sector = JSON.parse(readFileSync(new URL('../../public/data/boulogne/1204_14141.json', import.meta.url)))
const prints = sector.buildings.map((b) => footprint(b.ring))
const context = { sector, attributes: [], prints, neighbours: occupancy(prints), nearWater: () => false, streets: [] }
assert.deepEqual(LOT1, [161, 184, 194, 196, 521])
assert.ok(!lot1On('1203_14141', 184) && !lot1On('1204_14141', 185))
for (const index of LOT1) for (const near of [true, false]) {
  const mesh = emptyMesh()
  lot1(mesh, context, index, near)
  assert.ok(mesh.own && !mesh.boxes.length && !mesh.surfaces.size, 'tout passe par la couche locale')
  const own = mesh.own
  const [x0, z0, x1, z1] = prints[index].box
  for (const s of own.surfaces.values()) {
    assert.ok(s.positions.every(Number.isFinite) && s.uvs.length * 3 === s.positions.length * 2 && s.colors.length === s.positions.length)
    for (let i = 0; i < s.positions.length; i += 3) assert.ok(s.positions[i] > x0 - 14 && s.positions[i] < x1 + 14 && s.positions[i + 2] > z0 - 14 && s.positions[i + 2] < z1 + 14, 'surface loin du bâtiment (stores, fanions compris)')
  }
  for (const b of [...own.boxes, ...own.glass]) assert.ok(b.slice(0, 7).every(Number.isFinite) && b[0] > x0 - 14 && b[0] < x1 + 14 && b[2] > z0 - 14 && b[2] < z1 + 14, 'détail loin du bâtiment')
  console.log(index, near ? 'près' : 'loin', own.boxes.length + own.glass.length, 'pièces')
}
