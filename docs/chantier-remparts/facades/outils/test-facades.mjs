// chaque fiche : géométrie finie, près de l'emprise, façade photographiée trouvée, dans les remparts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { emptyMesh, footprint, occupancy, detailed, simple } from '../../../../src/boulogne/batiments.ts'
import { FICHES } from '../../../../src/boulogne/facades-donnees.ts'
import { frontOf, sides } from '../../../../src/boulogne/facades-rendu.ts'
import { inRemparts } from '../../../../src/boulogne/remparts.ts'
const read = (f) => JSON.parse(readFileSync(new URL('../../../../public/data/boulogne/' + f, import.meta.url)))
let total = 0
for (const [s, fiches] of Object.entries(FICHES)) {
  const sector = read(s + '.json'), attributes = read(s + '.bati.json'), prints = sector.buildings.map((b) => footprint(b.ring))
  const context = { sector, attributes, prints, neighbours: occupancy(prints), nearWater: () => false, streets: [] }
  for (const [key, f] of Object.entries(fiches)) {
    const i = Number(key), [x0, z0, x1, z1] = prints[i].box
    assert.ok(inRemparts((x0 + x1) / 2, (z0 + z1) / 2), `${s} ${i} hors remparts`)
    const list = sides(prints[i].points), fronts = f.vues.map((v) => frontOf(list, v))
    const info = fronts.map((e) => e ? `${e.length.toFixed(1)} m` : 'AUCUNE').join(' + ')
    for (const make of [detailed, simple]) {
      const mesh = emptyMesh(); make(mesh, context, i)
      const own = mesh.own
      for (const sf of [...mesh.surfaces.values(), ...own.surfaces.values()]) assert.ok(sf.positions.every(Number.isFinite) && sf.colors.length === sf.positions.length)
      for (const b of [...own.boxes, ...own.glass]) assert.ok(b.slice(0, 7).every(Number.isFinite) && b[0] > x0 - 6 && b[0] < x1 + 6 && b[2] > z0 - 6 && b[2] < z1 + 6, `${s} ${i} détail loin`)
      if (make === detailed) { total++; console.log(s, i, 'façades', info, '| h', sector.buildings[i].h, '|', own.boxes.length + own.glass.length, 'pièces') }
    }
    assert.ok(fronts.every(Boolean), `${s} ${i} façade non trouvée`)
  }
}
console.log('OK', total, 'bâtiments')
