// node tools/boulogne/controle-donnees.mjs — raccords de relief, bâtiments sans géométrie et objets flottants,
// calculés sur les 314 secteurs (sans rendu).
import { readFile, writeFile } from 'node:fs/promises'
import { surfaceAt } from '../../src/boulogne/data.ts'
import { detailed, emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { streetNetwork } from '../../src/boulogne/rues.ts'
import { furnish } from '../../src/boulogne/amenagements.ts'
import { urbanise } from '../../src/boulogne/urbain.ts'

const root = new URL('../../', import.meta.url)
const read = async (n, empty) => readFile(new URL(`public/data/boulogne/${n}.json`, root), 'utf8').then(JSON.parse, (e) => { if (empty) return empty; throw e })
const manifest = await read('manifest')
const sectors = new Map()
for (const t of manifest.tiles) sectors.set(`${t.x},${t.z}`, await read(t.id))
const at = (x, z) => sectors.get(`${Math.floor((x - 250) / 500) * 500 + 250},${Math.floor((z - 250) / 500) * 500 + 250}`)

const report = {}
let joins = 0, drawn = 0, objects = 0
for (const tile of manifest.tiles) {
  const s = sectors.get(`${tile.x},${tile.z}`), n = s.size / s.step + 1, issues = []
  for (const [dx, dz, mine, theirs] of [[500, 0, (k) => k * n + n - 1, (k) => k * n], [0, 500, (k) => (n - 1) * n + k, (k) => k]]) {
    const o = sectors.get(`${tile.x + dx},${tile.z + dz}`)
    if (!o) continue
    joins++
    const gap = Math.max(...Array.from({ length: n }, (_, k) => Math.abs(s.heights[mine(k)] - o.heights[theirs(k)]) / 10))
    if (gap > 0.5) issues.push(`raccord de relief avec ${o.id} : écart ${gap.toFixed(1)} m`)
  }
  const ground = await read(`${tile.id}.eau`), attributes = await read(`${tile.id}.bati`, []), decor = await read(`${tile.id}.decor`, { vegetation: [], parkings: [] }), osm = await read(`${tile.id}.osm`, { points: [], lines: [] })
  const prints = s.buildings.map((b) => footprint(b.ring))
  const context = { sector: s, attributes, prints, neighbours: occupancy(prints), nearWater: () => ground.water.length > 0, streets: [] }
  let empty = 0
  prints.forEach((_, i) => {
    const mesh = emptyMesh()
    detailed(mesh, context, i)
    if (![...mesh.surfaces.values()].some((f) => f.positions.length)) empty++
    else drawn++
  })
  if (empty) issues.push(`${empty} bâtiment(s) sans géométrie`)
  const net = streetNetwork(s, context), items = furnish(s, net, decor), city = urbanise(s, net, prints, osm)
  let floating = 0, worst = 0
  for (const q of [...items.trees, ...items.cars, ...items.props, ...city.trees, ...city.lamps]) {
    const o = at(q.x, q.z)
    objects++
    if (!o) continue
    const gap = q.y - surfaceAt(o, q.x, q.z)
    if (Math.abs(gap) > 0.6) { floating++; worst = Math.abs(gap) > Math.abs(worst) ? gap : worst }
  }
  if (floating) issues.push(`${floating} objet(s) au-dessus ou sous le sol (jusqu'à ${worst.toFixed(1)} m)`)
  if (issues.length) report[tile.id] = issues
}
await writeFile(new URL('docs/CONTROLE-DONNEES.json', root), JSON.stringify(report, null, 1))
console.log({ secteurs: manifest.tiles.length, raccordsVerifies: joins, batimentsDessines: drawn, objetsVerifies: objects, secteursAvecAnomalie: Object.keys(report).length })
console.log(Object.entries(report).slice(0, 25))
