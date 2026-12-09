// node tools/boulogne/lot-controle.mjs [--tout] — construit chaque secteur détaillé (sans rendu), le contrôle et le note
// dans docs/SUIVI-PHASE7.json. Reprenable : les secteurs déjà réussis sont sautés (--tout pour tout refaire).
import { readFile, rename, writeFile } from 'node:fs/promises'
import { detailed, emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { street, streetNetwork } from '../../src/boulogne/rues.ts'
import { furnish } from '../../src/boulogne/amenagements.ts'
import { realCrossings, urbanise } from '../../src/boulogne/urbain.ts'

const root = new URL('../../', import.meta.url)
const read = async (n, empty) => readFile(new URL(`public/data/boulogne/${n}.json`, root), 'utf8').then(JSON.parse, (e) => { if (empty) return empty; throw e })
const trackPath = new URL('docs/SUIVI-PHASE7.json', root)
const track = process.argv.includes('--tout') ? {} : await readFile(trackPath, 'utf8').then(JSON.parse, () => ({}))
const manifest = await read('manifest')

let done = 0
for (const tile of manifest.tiles) {
  if (track[tile.id]?.ok) continue
  const start = performance.now()
  try {
    const sector = await read(tile.id), ground = await read(`${tile.id}.eau`)
    const attributes = await read(`${tile.id}.bati`, []), decor = await read(`${tile.id}.decor`, { vegetation: [], parkings: [] }), osm = await read(`${tile.id}.osm`, { points: [], lines: [] })
    const prints = sector.buildings.map((b) => footprint(b.ring))
    const context = {
      sector, attributes, prints, neighbours: occupancy(prints), nearWater: () => ground.water.length > 0,
      streets: sector.roads.filter((r) => r.kind !== 'Sentier' && r.kind !== 'Escalier').flatMap((r) => Array.from({ length: r.pts.length / 3 - 1 }, (_, i) => [r.pts[i * 3] / 10, r.pts[i * 3 + 2] / 10, r.pts[i * 3 + 3] / 10, r.pts[i * 3 + 5] / 10])),
    }
    const net = streetNetwork(sector, context)
    const crossings = realCrossings(net, osm)
    const city = urbanise(sector, net, prints, osm)
    const items = furnish(sector, net, decor)
    const mesh = emptyMesh()
    for (let i = 0; i < prints.length; i++) detailed(mesh, context, i)
    for (const road of net.roads) street(mesh, [], net, road, 0, road.length, true)
    const bad = [...mesh.surfaces.values()].some((s) => s.positions.some((v) => !Number.isFinite(v))) || [...mesh.boxes, ...mesh.glass, ...city.boxes].some((b) => b.slice(0, 7).some((v) => !Number.isFinite(v)))
    if (bad) throw new Error('géométrie invalide')
    track[tile.id] = {
      ok: true, zone: tile.zone, batiments: sector.buildings.length, attributsIGN: attributes.filter(Boolean).length, rues: net.roads.length,
      arbres: items.trees.length + city.trees.length, voituresGarees: items.cars.length, passagesReleves: crossings, ajouts: city.counts, ms: Math.round(performance.now() - start),
    }
  } catch (error) {
    track[tile.id] = { ok: false, zone: tile.zone, erreur: error.message }
  }
  await writeFile(new URL('docs/SUIVI-PHASE7.json.tmp', root), JSON.stringify(track, null, 1))
  await rename(new URL('docs/SUIVI-PHASE7.json.tmp', root), trackPath)
  if (++done % 40 === 0) console.log(done, 'secteurs contrôlés')
}
const all = Object.values(track), ok = all.filter((t) => t.ok)
const sum = (k) => ok.reduce((s, t) => s + t[k], 0)
const added = {}
for (const t of ok) for (const [k, v] of Object.entries(t.ajouts)) added[k] = (added[k] ?? 0) + v
console.log({ secteurs: manifest.tiles.length, reussis: ok.length, echecs: all.length - ok.length, batiments: sum('batiments'), avecAttributsIGN: sum('attributsIGN'), rues: sum('rues'), arbres: sum('arbres'), voituresGarees: sum('voituresGarees'), passagesPietonsReleves: sum('passagesReleves'), preparationLaPlusLongueMs: Math.max(...ok.map((t) => t.ms)) })
console.log(added)
for (const [id, t] of Object.entries(track)) if (!t.ok) console.log(id, t.erreur)
