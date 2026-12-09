import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const [sourcePath, outputPath] = process.argv.slice(2)
if (!sourcePath || !outputPath) throw new Error('Usage: node tools/import-osm.mjs <overpass.json> <output-directory>')

const source = JSON.parse(await readFile(resolve(sourcePath), 'utf8'))
const output = resolve(outputPath)
const origin = { lat: 27.9947, lon: -80.6375 }
const scale = 0.78
const bounds = { minX: -200, maxX: 200, minZ: -180, maxZ: 180 }
const tileBounds = [
  { id: 'west-south', minX: -200, maxX: 0, minZ: -180, maxZ: 0 },
  { id: 'east-south', minX: 0, maxX: 200, minZ: -180, maxZ: 0 },
  { id: 'west-north', minX: -200, maxX: 0, minZ: 0, maxZ: 180 },
  { id: 'east-north', minX: 0, maxX: 200, minZ: 0, maxZ: 180 },
]
const tiles = new Map(tileBounds.map((tile) => [tile.id, { ...tile, roads: [], buildings: [] }]))
const network = []
const project = ({ lat, lon }) => ({
  x: (lon - origin.lon) * 111320 * Math.cos(origin.lat * Math.PI / 180) * scale,
  z: (lat - origin.lat) * 110540 * scale,
})
const clip = (a, b, box) => {
  const dx = b.x - a.x, dz = b.z - a.z
  let low = 0, high = 1
  for (const [p, q] of [[-dx, a.x - box.minX], [dx, box.maxX - a.x], [-dz, a.z - box.minZ], [dz, box.maxZ - a.z]]) {
    if (p === 0) { if (q < 0) return null; continue }
    const ratio = q / p
    if (p < 0) low = Math.max(low, ratio)
    else high = Math.min(high, ratio)
    if (low > high) return null
  }
  return [
    { x: a.x + dx * low, z: a.z + dz * low },
    { x: a.x + dx * high, z: a.z + dz * high },
  ]
}
const inside = (p) => p.x >= bounds.minX && p.x <= bounds.maxX && p.z >= bounds.minZ && p.z <= bounds.maxZ
const roadWidth = (highway) => ({ motorway: 10, trunk: 9, primary: 9, secondary: 8, tertiary: 7, residential: 6, unclassified: 6, service: 4, living_street: 4, footway: 2, path: 2 }[highway] ?? 5)

for (const way of source.elements ?? []) {
  if (way.type !== 'way' || !Array.isArray(way.geometry) || way.geometry.length < 2) continue
  const points = way.geometry.map(project)
  if (way.tags?.highway) {
    for (let i = 1; i < points.length; i++) for (const tile of tiles.values()) {
      const segment = clip(points[i - 1], points[i], tile)
      if (!segment || Math.hypot(segment[1].x - segment[0].x, segment[1].z - segment[0].z) < 0.1) continue
      tile.roads.push({ id: way.id, name: way.tags.name ?? '', highway: way.tags.highway, width: roadWidth(way.tags.highway), points: segment })
    }
    const nodeIds = way.nodes ?? []
    for (let i = 1; i < points.length; i++) if (nodeIds[i - 1] !== undefined && nodeIds[i] !== undefined && inside(points[i - 1]) && inside(points[i])) {
      network.push({ id: way.id, name: way.tags.name ?? '', highway: way.tags.highway, width: roadWidth(way.tags.highway), nodes: [nodeIds[i - 1], nodeIds[i]], points: [points[i - 1], points[i]] })
    }
  } else if (way.tags?.building && points.length >= 4) {
    const center = points.reduce((sum, p) => ({ x: sum.x + p.x / points.length, z: sum.z + p.z / points.length }), { x: 0, z: 0 })
    if (!inside(center)) continue
    const tile = [...tiles.values()].find((candidate) => center.x >= candidate.minX && center.x <= candidate.maxX && center.z >= candidate.minZ && center.z <= candidate.maxZ)
    if (!tile) continue
    const parsedHeight = Number.parseFloat(String(way.tags.height ?? ''))
    const levels = Number.parseFloat(String(way.tags['building:levels'] ?? ''))
    const height = Math.max(3, Math.min(24, Number.isFinite(parsedHeight) ? parsedHeight : Number.isFinite(levels) ? levels * 3 : 6))
    tile.buildings.push({ id: way.id, height, points })
  }
}

await mkdir(output, { recursive: true })
for (const tile of tiles.values()) {
  await writeFile(resolve(output, `${tile.id}.json`), JSON.stringify({ id: tile.id, bounds: { minX: tile.minX, maxX: tile.maxX, minZ: tile.minZ, maxZ: tile.maxZ }, roads: tile.roads, buildings: tile.buildings }))
}
const manifest = {
  name: 'Palm Bay pilot district',
  source: 'OpenStreetMap contributors',
  license: 'Open Database License (ODbL)',
  base: source.osm3s?.timestamp_osm_base ?? null,
  attributionUrl: 'https://www.openstreetmap.org/copyright',
  origin,
  scale,
  bounds,
  tiles: [...tiles.values()].map(({ id, minX, maxX, minZ, maxZ, roads, buildings }) => ({ id, minX, maxX, minZ, maxZ, url: `/data/palm-bay/${id}.json`, roads: roads.length, buildings: buildings.length })),
}
await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
await writeFile(resolve(output, 'network.json'), JSON.stringify({ roads: network }))
await writeFile(resolve(output, 'README.md'), `# Palm Bay pilot data\n\nMap data © OpenStreetMap contributors, available under the [ODbL](https://www.openstreetmap.org/copyright).\n\nImported from an OpenStreetMap extract at ${source.osm3s?.timestamp_osm_base ?? 'an unknown snapshot date'}. The import tool projects this small area into local metres and splits it into four loadable sectors.\n`)
console.log(`Created ${tiles.size} sectors: ${[...tiles.values()].reduce((sum, tile) => sum + tile.roads.length, 0)} clipped road segments and ${[...tiles.values()].reduce((sum, tile) => sum + tile.buildings.length, 0)} building footprints.`)
