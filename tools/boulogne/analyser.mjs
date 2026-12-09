// node tools/boulogne/analyser.mjs — classe les écarts route/relief et contrôle le réseau routier. N'écrit aucun secteur.
import { readFile } from 'node:fs/promises'
import { buildGraph, heightAt, largestComponent, route } from '../../src/boulogne/data.ts'
import { lambert93 } from './import.mjs'
import { createClient } from './telechargement.mjs'

const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const manifest = await read('manifest'), o = manifest.origin
const sectors = await Promise.all(manifest.tiles.map(async (t) => ({ ...await read(t.id), zone: t.zone })))
const client = createClient()
async function wfs(layer, box) {
  const features = []
  for (let start = 0; ; start += 5000) {
    const page = JSON.parse(await client.get(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:${layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${box},urn:ogc:def:crs:EPSG::2154&COUNT=5000&STARTINDEX=${start}&SORTBY=cleabs`))
    features.push(...page.features)
    if (page.features.length < 5000) return features
  }
}
const lonlat = (x, z) => `E${Math.round(o.e + x)} N${Math.round(o.n - z)}`

// ---------- 1. écarts route / relief de plus de 4 m (routes « au sol ») ----------
const gaps = []
for (const s of sectors) s.roads.forEach((r) => {
  if (r.level !== 0) return
  for (let i = 0; i < r.pts.length; i += 3) {
    const [x, y, z] = [r.pts[i] / 10, r.pts[i + 1] / 10, r.pts[i + 2] / 10]
    if (r.pts[i + 1] === 0 || x * 10 < s.x || x * 10 > s.x + s.size || z * 10 < s.z || z * 10 > s.z + s.size) continue
    const gap = y - heightAt(s, x, z)
    if (Math.abs(gap) > 4) gaps.push({ s, x, z, gap, kind: r.kind })
  }
})
const places = [] // points voisins regroupés en un même lieu
for (const g of gaps.sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))) {
  const p = places.find((q) => Math.hypot(q.x - g.x, q.z - g.z) < 60)
  if (p) p.points++; else places.push({ ...g, points: 1 })
}
const near = (feature, e, n, d) => {
  const walk = (c) => typeof c[0] === 'number' ? [[c]] : typeof c[0][0] === 'number' ? [c] : c.flatMap(walk)
  return walk(feature.geometry.coordinates).some((line) => line.some((a, i) => {
    const b = line[i + 1] ?? a, dx = b[0] - a[0], dy = b[1] - a[1]
    const t = Math.max(0, Math.min(1, ((e - a[0]) * dx + (n - a[1]) * dy) / (dx * dx + dy * dy || 1)))
    return Math.hypot(e - a[0] - dx * t, n - a[1] - dy * t) < d
  }))
}
for (const p of places) {
  const e = o.e + p.x, n = o.n - p.z, box = `${e - 30},${n - 30},${e + 30},${n + 30}`
  const works = [...await wfs('construction_lineaire', box), ...await wfs('construction_surfacique', box)].filter((f) => near(f, e, n, 20)).map((f) => f.properties.nature)
  const heights = [-10, -5, 0, 5, 10].flatMap((dx) => [-10, -5, 0, 5, 10].map((dz) => heightAt(p.s, p.x + dx, p.z + dz)))
  const slope = Math.max(...heights) - Math.min(...heights)
  p.cause = works.includes('Pont') ? 'pont (marqué au niveau du sol)' : works.includes('Tunnel') ? 'tunnel' : works.some((w) => w.startsWith('Mur')) ? 'mur ou soutènement' : works.includes('Quai') ? 'quai' : slope >= Math.abs(p.gap) * 0.7 ? 'talus ou falaise (forte pente à 10 m)' : 'NON EXPLIQUÉ'
}
const causes = {}
for (const p of places) { const c = causes[p.cause] ??= { lieux: 0, points: 0, max: 0 }; c.lieux++; c.points += p.points; c.max = Math.max(c.max, +Math.abs(p.gap).toFixed(1)) }
console.log(`écarts > 4 m : ${gaps.length} points, ${places.length} lieux ; route au-dessus ${gaps.filter((g) => g.gap > 0).length}, en dessous ${gaps.filter((g) => g.gap < 0).length}`)
console.table(causes)
console.log('lieux de plus de 8 m ou non expliqués :')
for (const p of places) if (Math.abs(p.gap) > 8 || p.cause === 'NON EXPLIQUÉ') console.log(` ${p.gap > 0 ? '+' : ''}${p.gap.toFixed(1)} m | ${lonlat(p.x, p.z)} | ${p.s.zone} | ${p.kind} | ${p.cause}`)

// ---------- 2. Wimille : d'où viennent les ruptures ----------
const wim = sectors.filter((s) => s.zone.startsWith('Wimille'))
const nodes = buildGraph(wim), main = new Set(largestComponent(nodes))
const x0 = Math.min(...wim.map((s) => s.x)) / 10, x1 = Math.max(...wim.map((s) => s.x + s.size)) / 10
const z0 = Math.min(...wim.map((s) => s.z)) / 10, z1 = Math.max(...wim.map((s) => s.z + s.size)) / 10
const isolated = nodes.map((_, i) => i).filter((i) => !main.has(i))
// même réseau, avec 1,5 km de routes autour (lues en mémoire, rien n'est enregistré)
const wide = await wfs('troncon_de_route', `${o.e + x0 - 1500},${o.n - z1 - 1500},${o.e + x1 + 1500},${o.n - z0 + 1500}`)
const toSector = (features) => ({ roads: features.map((f) => ({ w: 4, kind: f.properties.nature, level: 0, oneway: f.properties.sens_de_circulation === 'Sens direct' ? 1 : f.properties.sens_de_circulation === 'Sens inverse' ? -1 : 0, pts: f.geometry.coordinates.flatMap(([a, b, h]) => [Math.round((a - o.e) * 10), Math.round((h > -100 ? h : 0) * 10), Math.round((o.n - b) * 10)]) })) })
const big = buildGraph([toSector(wide)]), bigMain = new Set(largestComponent(big))
const find = (graph, n) => graph.findIndex((m) => Math.hypot(m.x - n.x, m.z - n.z) < 1.2 && Math.abs(m.y - n.y) < 2.5)
const joined = isolated.filter((i) => bigMain.has(find(big, nodes[i]))).length
console.log(`Wimille : ${nodes.length} nœuds, ${isolated.length} hors du réseau principal du lot ; ${joined} d'entre eux sont reliés dès qu'on ajoute les routes voisines ; ${isolated.length - joined} restent isolés`)

// ---------- 3. GPS entre les six communes (réseau régional lu en mémoire) ----------
const towns = { 'Boulogne-sur-Mer': [50.7257, 1.6137], 'Saint-Martin-Boulogne': [50.7262, 1.6318], 'Outreau': [50.7055, 1.5897], 'Le Portel': [50.7085, 1.5755], 'Wimereux': [50.7690, 1.6120], 'Wimille': [50.7640, 1.6310] }
const points = Object.entries(towns).map(([name, [lat, lon]]) => { const [e, n] = lambert93(lat, lon); return { name, x: e - o.e, z: o.n - n } })
const all = await wfs('troncon_de_route', `${o.e + Math.min(...points.map((p) => p.x)) - 2000},${o.n - Math.max(...points.map((p) => p.z)) - 2000},${o.e + Math.max(...points.map((p) => p.x)) + 2000},${o.n - Math.min(...points.map((p) => p.z)) + 2000}`)
const region = buildGraph([toSector(all)]), part = largestComponent(region)
console.log(`réseau régional : ${all.length} tronçons, ${region.length} nœuds, ${(part.length / region.length * 100).toFixed(1)} % reliés`)
const closest = (p) => part.filter((i) => region[i].out.length).reduce((a, b) => Math.hypot(region[b].x - p.x, region[b].z - p.z) < Math.hypot(region[a].x - p.x, region[a].z - p.z) ? b : a)
let ok = 0, total = 0, slowest = 0
for (const a of points) for (const b of points) {
  if (a === b) continue
  total++
  const t = performance.now()
  const r = route(region, closest(a), closest(b))
  slowest = Math.max(slowest, performance.now() - t)
  if (!r) { console.log(` ÉCHEC ${a.name} -> ${b.name}`); continue }
  ok++
  const direct = Math.hypot(a.x - b.x, a.z - b.z)
  if (a.name < b.name) console.log(` ${a.name} -> ${b.name} : ${(r.length / 1000).toFixed(2)} km (à vol d'oiseau ${(direct / 1000).toFixed(2)})`)
}
console.log(`trajets réussis ${ok}/${total}, calcul le plus long ${Math.round(slowest)} ms ; requêtes ${client.stats.requests}`)
