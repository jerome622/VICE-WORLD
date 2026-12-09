// node tools/boulogne/verifier.mjs — raccords du lot, comparés à la source IGN (quelques requêtes espacées).
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { heightAt } from '../../src/boulogne/data.ts'
import { owner } from './import.mjs'
import { createClient } from './telechargement.mjs'

const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const manifest = await read('manifest')
const sectors = new Map(await Promise.all(manifest.tiles.map(async (t) => [t.id, await read(t.id)])))
const client = createClient()

// complétude : tout objet IGN appartenant à une case importée est présent exactement une fois
// requêtes par blocs de 8 × 8 cases contenant au moins un secteur
const zones = new Map()
for (const t of manifest.tiles) {
  const [i, j] = t.id.split('_').map(Number)
  const a = Math.floor(i / 8) * 8, b = Math.floor(j / 8) * 8
  zones.set(`${a}_${b}`, [a, b, a + 7, b + 7])
}
const found = { batiment: new Map(), troncon_de_route: new Map() }
for (const [a, b, c, d] of zones.values()) for (const layer of Object.keys(found)) for (let start = 0; ; start += 5000) {
  const page = JSON.parse(await client.get(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:${layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${a * 500},${b * 500},${(c + 1) * 500},${(d + 1) * 500},urn:ogc:def:crs:EPSG::2154&COUNT=5000&STARTINDEX=${start}&SORTBY=cleabs`))
  for (const f of page.features) {
    const g = f.geometry
    const parts = g.type === 'LineString' ? [g.coordinates] : g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0])
    parts.forEach((points, k) => { if (sectors.has(owner(points).join('_'))) found[layer].set(`${f.properties.cleabs}/${k}`, 1) })
  }
  if (page.features.length < 5000) break
}
const all = [...sectors.values()]
const compte = { batiments: [found.batiment.size, all.reduce((s, x) => s + x.buildings.length, 0)], routes: [found.troncon_de_route.size, all.reduce((s, x) => s + x.roads.length, 0)] }

// décalages : l'altitude des routes au sol et le pied des bâtiments doivent coller au relief
const gaps = { routes: [], batiments: [] }
let crack = 0
for (const s of all) {
  const inside = (x, z) => x >= s.x && x <= s.x + s.size && z >= s.z && z <= s.z + s.size
  for (const r of s.roads) if (r.level === 0) for (let i = 0; i < r.pts.length; i += 3) if (r.pts[i + 1] !== 0 && inside(r.pts[i], r.pts[i + 2])) gaps.routes.push(Math.abs(r.pts[i + 1] / 10 - heightAt(s, r.pts[i] / 10, r.pts[i + 2] / 10)))
  for (const b of s.buildings) if (b.base !== null && inside(b.ring[0], b.ring[1])) gaps.batiments.push(Math.abs(b.base - heightAt(s, b.ring[0] / 10, b.ring[1] / 10)))
  // fente possible entre bord fin (5 m) et bord simplifié (20 m)
  const n = s.size / s.step + 1
  for (const at of [(k) => s.heights[k], (k) => s.heights[(n - 1) * n + k], (k) => s.heights[k * n], (k) => s.heights[k * n + n - 1]]) {
    for (let k = 0; k < n - 1; k++) { const a = k - k % 4; crack = Math.max(crack, Math.abs(at(k) - (at(a) + (at(a + 4) - at(a)) * (k % 4) / 4)) / 10) }
  }
}
const stat = (v) => { v.sort((a, b) => a - b); return { points: v.length, mediane: +v[v.length >> 1].toFixed(2), '95 %': +v[Math.floor(v.length * 0.95)].toFixed(2), max: +v.at(-1).toFixed(1) } }
const routes = stat(gaps.routes), batiments = stat(gaps.batiments)
console.log({ 'IGN / importé': compte, ecartRouteReliefM: routes, ecartBatimentReliefM: batiments, fenteMaxEntreNiveauxM: +crack.toFixed(1) })
assert.deepEqual([compte.batiments[0], compte.routes[0]], [compte.batiments[1], compte.routes[1]], 'objets manquants ou en trop')
assert.ok(routes.mediane < 1 && batiments.mediane < 2, 'décalage entre les couches')
assert.ok(crack < 10, 'jupe du relief trop courte')
console.log('raccords : OK')
