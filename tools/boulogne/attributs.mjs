// node tools/boulogne/attributs.mjs <secteur…> — attributs IGN des bâtiments, dans <id>.bati.json, alignés sur le secteur.
import assert from 'node:assert/strict'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { createClient } from './telechargement.mjs'

const url = (n) => new URL(`../../public/data/boulogne/${n}.json`, import.meta.url)
const read = async (n) => JSON.parse(await readFile(url(n), 'utf8'))
const { origin } = await read('manifest')
const client = createClient()

for (const id of process.argv.slice(2)) {
  const sector = await read(id)
  const [i, j] = id.split('_').map(Number)
  const page = JSON.parse(await client.get(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:batiment&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${i * 500},${j * 500},${i * 500 + 500},${j * 500 + 500},urn:ogc:def:crs:EPSG::2154&COUNT=5000`))
  // on rapproche par le contour exact : les fichiers de secteur validés ne sont pas touchés
  const byRing = new Map()
  for (const f of page.features) for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
    byRing.set(p[0].slice(0, -1).flatMap(([a, b]) => [Math.round((a - origin.e) * 10), Math.round((origin.n - b) * 10)]).join(), f.properties)
  }
  const list = sector.buildings.map((b) => {
    const p = byRing.get(b.ring.join())
    if (!p) return null
    return {
      usage: p.usage_1, nature: p.nature, murs: p.materiaux_des_murs || null, toit: p.materiaux_de_la_toiture || null,
      etages: p.nombre_d_etages, logements: p.nombre_de_logements, annee: p.date_d_apparition ? Number(p.date_d_apparition.slice(0, 4)) : null,
      leger: p.construction_legere,
      faitage: p.altitude_maximale_toit != null && p.altitude_minimale_toit != null ? Math.round((p.altitude_maximale_toit - p.altitude_minimale_toit) * 10) / 10 : null,
    }
  })
  const found = list.filter(Boolean).length
  assert.ok(found >= sector.buildings.length * 0.99, `${id} : seulement ${found}/${sector.buildings.length} bâtiments retrouvés`)
  await writeFile(`${url(`${id}.bati`).pathname.slice(1)}.tmp`, JSON.stringify(list))
  await rename(`${url(`${id}.bati`).pathname.slice(1)}.tmp`, url(`${id}.bati`))
  console.log(id, `${found}/${sector.buildings.length} bâtiments avec attributs`)
}
