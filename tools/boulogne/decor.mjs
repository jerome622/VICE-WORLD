// node tools/boulogne/decor.mjs <secteur> — végétation et parkings IGN (BD TOPO) dans <id>.decor.json.
import { readFile, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createClient } from './telechargement.mjs'
import { clipRing } from './import.mjs'

const url = (n) => new URL(`../../public/data/boulogne/${n}.json`, import.meta.url)
const { origin } = JSON.parse(await readFile(url('manifest'), 'utf8'))
const client = createClient()
const id = process.argv[2] ?? '1203_14141'
const [i, j] = id.split('_').map(Number)
const box = [i * 500, j * 500, i * 500 + 500, j * 500 + 500]
async function polygons(layer, keep) {
  const page = JSON.parse(await client.get(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:${layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${box},urn:ogc:def:crs:EPSG::2154`))
  return page.features.filter(keep).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((rings) => ({
    nature: f.properties.nature,
    ring: clipRing(rings[0].slice(0, -1), box).flatMap(([a, b]) => [Math.round((a - origin.e) * 10), Math.round((origin.n - b) * 10)]),
  }))).filter((p) => p.ring.length >= 6)
}
const decor = { vegetation: await polygons('zone_de_vegetation', () => true), parkings: await polygons('equipement_de_transport', (f) => f.properties.nature === 'Parking') }
const path = fileURLToPath(url(`${id}.decor`))
await writeFile(`${path}.tmp`, JSON.stringify(decor))
await rename(`${path}.tmp`, path)
console.log(id, `${decor.vegetation.length} zones de végétation, ${decor.parkings.length} parkings`)
