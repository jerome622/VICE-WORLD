// node tools/boulogne/test-hd.mjs [secteur] — les bâtiments détaillés respectent l'emprise, la hauteur et le sol IGN.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { heightAt } from '../../src/boulogne/data.ts'
import { detailed, emptyMesh, footprint, inside, occupancy, plan, simple } from '../../src/boulogne/batiments.ts'

const id = process.argv[2] ?? '1203_14141'
const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const [sector, attributes] = await Promise.all([read(id), read(`${id}.bati`)])
const before = JSON.stringify(sector)
const prints = sector.buildings.map((b) => footprint(b.ring))
const context = { sector, attributes, prints, neighbours: occupancy(prints), nearWater: () => false, streets: [] }
const toEdge = (points, x, z) => Math.min(...points.map((a, i) => {
  const b = points[(i + 1) % points.length], dx = b.x - a.x, dz = b.y - a.y
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.y) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - a.x - dx * t, z - a.y - dz * t)
}))
const families = {}, wallsUsed = {}, roofs = {}
let off = 0, floating = 0, heightError = 0, outside = 0, elements = 0, openings = 0
sector.buildings.forEach((building, index) => {
  const p = plan(context, index)
  for (const [group, key] of [[families, p.f], [wallsUsed, p.wall], [roofs, p.roof]]) group[key] = (group[key] ?? 0) + 1
  heightError = Math.max(heightError, Math.abs(p.eave - p.ground - (building.h ?? 6)))
  const mesh = emptyMesh()
  simple(mesh, context, index)
  let bottom = Infinity
  for (const s of mesh.surfaces.values()) for (let i = 0; i < s.positions.length; i += 3) {
    const [x, y, z] = [s.positions[i], s.positions[i + 1], s.positions[i + 2]]
    bottom = Math.min(bottom, y)
    // chaque sommet est sur le contour ou à l'intérieur (faîtage) de l'emprise
    if (toEdge(p.points, x, z) > 0.02 && !inside(p.points, x, z)) off++
  }
  if (p.points.some((q) => bottom > heightAt(sector, q.x, q.y) - 0.5)) floating++
  const full = emptyMesh()
  detailed(full, context, index)
  elements += full.boxes.length + full.glass.length
  openings += full.glass.length
  for (const [x, , z] of full.boxes) if (toEdge(p.points, x, z) > 1.5 && !inside(p.points, x, z)) outside++
})
console.log({ batiments: sector.buildings.length, familles: families, murs: wallsUsed, toits: roofs, vitrages: openings, elements, sommetsHorsEmprise: off, flottants: floating, ecartHauteurM: +heightError.toFixed(3), elementsLoinDuBatiment: outside })
assert.equal(off, 0, 'sommets hors emprise')
assert.equal(floating, 0, 'bâtiments flottants')
assert.ok(heightError < 0.001, 'hauteur modifiée')
assert.equal(outside, 0, 'détails détachés')
assert.ok(Object.keys(families).length >= 5, 'façades trop uniformes')
assert.equal(JSON.stringify(sector), before, 'données IGN modifiées')
console.log('bâtiments détaillés : OK')
