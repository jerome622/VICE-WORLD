// node tools/boulogne/monuments.mjs — prépare public/data/boulogne/monuments.json (monuments et port)
// à partir d'OpenStreetMap (osm-phase8.json) et des secteurs IGN. Les fichiers IGN ne sont pas modifiés.
import { readFile, writeFile } from 'node:fs/promises'
import { heightAt } from '../../src/boulogne/data.ts'
import { inside } from '../../src/boulogne/batiments.ts'

const data = (n) => new URL(`../../public/data/boulogne/${n}.json`, import.meta.url)
const read = async (n) => JSON.parse(await readFile(data(n), 'utf8'))
const manifest = await read('manifest')
const { e, n } = manifest.origin
const osm = JSON.parse(await readFile(new URL('./osm-phase8.json', import.meta.url), 'utf8')).elements

function local(lat, lon) {
  const k = 0.7256077650532670, C = 11754255.426096, E = 0.0818191910428158
  const phi = lat * Math.PI / 180, iso = Math.atanh(Math.sin(phi)) - E * Math.atanh(E * Math.sin(phi))
  const r = C * Math.exp(-k * iso), g = k * (lon - 3) * Math.PI / 180
  return [700000 + r * Math.sin(g) - e, n - (12655612.049876 - r * Math.cos(g))]
}
const round = (v) => Math.round(v * 10) / 10
const line = (el) => (el.geometry ?? el.members?.filter((m) => m.role === 'outer').flatMap((m) => m.geometry) ?? [el]).map((p) => local(p.lat, p.lon))
const byId = (id) => line(osm.find((el) => el.id === id))

const sectors = new Map(), waters = new Map()
for (const t of manifest.tiles) { sectors.set(t.id, await read(t.id)); waters.set(t.id, await read(`${t.id}.eau`)) }
const tileId = (x, z) => `${Math.floor((x + e) / 500)}_${Math.floor((n - z) / 500)}`
const height = (x, z) => { const s = sectors.get(tileId(x, z)); return s ? heightAt(s, x, z) : 0 }
const P = (r) => Array.from({ length: r.length / 2 }, (_, i) => ({ x: r[i * 2] / 10, y: r[i * 2 + 1] / 10 }))
const wet = (x, z) => (waters.get(tileId(x, z))?.water ?? []).some((rings) => rings.reduce((w, r) => inside(P(r), x, z) ? !w : w, false))

const roads = [...sectors.values()].flatMap((s) => s.roads.filter((r) => r.kind !== 'Sentier' && r.kind !== 'Escalier' && r.level === 0)
  .flatMap((r) => Array.from({ length: r.pts.length / 3 - 1 }, (_, i) => [r.pts[i * 3] / 10, r.pts[i * 3 + 2] / 10, r.pts[i * 3 + 3] / 10, r.pts[i * 3 + 5] / 10, r.w])))
const toSegment = (x, z, [ax, az, bx, bz]) => {
  const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - ax - dx * t, z - az - dz * t)
}
// découpe une ligne en morceaux d'au plus `step` mètres : [x0, z0, x1, z1]
const pieces = (pts, step) => pts.slice(1).flatMap((b, i) => {
  const a = pts[i], count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
  return Array.from({ length: count }, (_, k) => [0, 1].flatMap((j) => [a[0] + (b[0] - a[0]) * (k + j) / count, a[1] + (b[1] - a[1]) * (k + j) / count]))
})

// --- remparts : face extérieure (haute) et face intérieure (parapet), ouvertes là où une rue traverse
const outer = byId(65620891), inner = [byId(66126465), byId(427960078)]
const innerPieces = inner.flatMap((l) => pieces(l, 3))
const gates = [['Porte Neuve', 50.72657, 1.61627], ['Porte des Dunes', 50.72537, 1.61172], ['Porte Gayole', 50.72353, 1.6151], ['Porte des Degrés', 50.72389, 1.61245]].map(([name, lat, lon]) => {
  const [x, z] = local(lat, lon)
  const near = pieces(outer, 3).reduce((a, b) => toSegment(x, z, b) < toSegment(x, z, a) ? b : a)
  const length = Math.hypot(near[2] - near[0], near[3] - near[1])
  const gx = (near[0] + near[2]) / 2, gz = (near[1] + near[3]) / 2
  // la porte des Degrés est un escalier piéton : passage étroit
  return { name, x: round(gx), z: round(gz), y: round(height(gx, gz)), ux: (near[2] - near[0]) / length, uz: (near[3] - near[1]) / length, half: name === 'Porte des Degrés' ? 2 : 4 }
})
const crossesRoad = (x, z, ux, uz) => roads.some(([ax, az, bx, bz, w]) => {
  const length = Math.hypot(bx - ax, bz - az) || 1
  return toSegment(x, z, [ax, az, bx, bz]) < w / 2 + 1.5 && Math.abs(((bx - ax) * ux + (bz - az) * uz) / length) < 0.7
})
const walls = []
for (const [list, isOuter] of [[pieces(outer, 3), true], [innerPieces, false]]) for (const [x0, z0, x1, z1] of list) {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, length = Math.hypot(x1 - x0, z1 - z0)
  if (length < 0.05) continue
  if (gates.some((g) => Math.hypot(g.x - x, g.z - z) < g.half + 1) || crossesRoad(x, z, (x1 - x0) / length, (z1 - z0) / length)) continue
  const ground = height(x, z)
  let top = ground + 1.1
  if (isOuter) {
    const back = innerPieces.reduce((a, b) => toSegment(x, z, b) < toSegment(x, z, a) ? b : a)
    top = Math.max(ground + 7, height((back[0] + back[2]) / 2, (back[1] + back[3]) / 2) + 1.2)
  }
  walls.push([x0, z0, x1, z1, ground, Math.min(top, ground + 16)].map(round))
}

// --- bâtiments IGN remplacés par un modèle particulier
const masks = {}
const mask = (tile, id) => { (masks[tile] ??= []).includes(id) || masks[tile].push(id) }
for (const [tile, ids] of [['1204_14141', [661, 697, 698, 699, 706, 707]], ['1203_14141', [654, 949, 950]], ['1204_14144', [504]]]) for (const id of ids) mask(tile, id)
const nausicaa = byId(96085211)
const poly = nausicaa.map(([x, y]) => ({ x, y }))
const covered = (x, z) => inside(poly, x, z) || pieces(nausicaa, 4).some((p) => toSegment(x, z, p) < 6)
const nausicaaBuildings = []
for (const s of sectors.values()) s.buildings.forEach((b, i) => {
  const points = P(b.ring)
  if (points.filter((p) => covered(p.x, p.y)).length < points.length * 0.8) return
  mask(s.id, i)
  nausicaaBuildings.push({ ring: b.ring.map((v) => v / 10), base: b.base ?? round(height(points[0].x, points[0].y)), h: b.h ?? 12 })
})
const ring = (tile, id) => { const b = sectors.get(tile).buildings[id]; return { ring: b.ring.map((v) => v / 10), base: b.base, h: b.h } }

// --- port
const els = (key) => osm.filter((el) => el.tags?.man_made === key)
const piers = els('pier').map((el) => {
  const pts = line(el), closed = pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.5
  return { floating: el.tags.floating === 'yes', area: closed, pts: pts.map((p) => [...p.map(round), round(height(...p))]) }
})
const breakwaters = els('breakwater').map((el) => ({ name: el.tags.name ?? '', pts: line(el).map((p) => p.map(round)) }))

// quais IGN du port : bornes, défenses et lampadaires côté eau (emplacements reconstitués)
const port = (x, z) => x > -2700 && x < 100 && z > -900 && z < 1500
const bollards = [], fenders = [], lamps = []
for (const [id, g] of waters) for (const quay of g.quays) {
  let travelled = 0
  for (const [x0, z0, x1, z1] of pieces(P(quay).map((p) => [p.x, p.y]), 3)) {
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, length = Math.hypot(x1 - x0, z1 - z0)
    if (!length || !port(x, z) || tileId(x, z) !== id) continue
    const nx = -(z1 - z0) / length, nz = (x1 - x0) / length
    const side = wet(x + nx * 2, z + nz * 2) ? 1 : wet(x - nx * 2, z - nz * 2) ? -1 : 0
    if (!side) continue
    const angle = round(Math.atan2(-(z1 - z0), x1 - x0))
    const at = (offset) => [round(x + nx * side * offset), round(z + nz * side * offset)]
    const before = travelled
    travelled += length
    const every = (m) => Math.floor(travelled / m) !== Math.floor(before / m)
    const onRoad = (px, pz) => roads.some((r) => toSegment(px, pz, r) < Math.max(r[4] / 2, 1.5) + 0.5)
    if (every(12)) { const [px, pz] = at(-0.6); if (!wet(px, pz) && !onRoad(px, pz)) bollards.push([px, round(height(px, pz)), pz]) }
    if (every(6)) { const [px, pz] = at(0.25); fenders.push([px, round(height(px, pz)), pz, angle]) }
    if (every(36)) { const [px, pz] = at(-3.5); if (!wet(px, pz) && !onRoad(px, pz)) lamps.push([px, round(height(px, pz)), pz]) }
  }
}

// bateaux : les positions réelles changent chaque jour, celles-ci sont reconstituées
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const boats = []
const free = (x, z, r) => wet(x, z) && boats.every((b) => Math.hypot(b[0] - x, b[2] - z) > r)
// voiliers et vedettes contre les pontons flottants de la marina
for (const pier of piers.filter((p) => p.floating)) for (const [x0, z0, x1, z1] of pieces(pier.pts, 4.2)) {
  const length = Math.hypot(x1 - x0, z1 - z0)
  if (length < 2) continue
  const nx = -(z1 - z0) / length, nz = (x1 - x0) / length
  for (const side of [1, -1]) {
    const x = (x0 + x1) / 2 + nx * side * 5.4, z = (z0 + z1) / 2 + nz * side * 5.4
    if (random() < 0.7 && free(x, z, 3.4)) boats.push([round(x), round(height(x, z)), round(z), round(Math.atan2(-nz * side, nx * side)), random() < 0.55 ? 0 : 1, Math.floor(random() * 5)])
  }
}
// chalutiers le long des quais, autour des bassins de pêche et du chantier naval relevés sur OpenStreetMap
const fishing = [[50.726, 1.5957], [50.7281, 1.5947], [50.7279, 1.5912], [50.7259, 1.5944], [50.7234, 1.5804]].map(([a, b]) => local(a, b))
for (const [px, , pz, angle] of fenders) {
  if (!fishing.some(([x, z]) => Math.hypot(px - x, pz - z) < 220) || random() > 0.3) continue
  // côté eau du quai : normale à la ligne
  for (const side of [1, -1]) {
    const x = px + Math.sin(angle) * side * 4, z = pz + Math.cos(angle) * side * 4
    if ([-9, 0, 9].every((t) => wet(x + Math.cos(angle) * t, z - Math.sin(angle) * t)) && free(x, z, 22)) { boats.push([round(x), round(height(x, z)), round(z), angle, 2, Math.floor(random() * 5)]); break }
  }
}

const at = (lat, lon) => { const p = local(lat, lon); return [round(p[0]), round(height(...p)), round(p[1])] }
const lights = osm.filter((el) => el.type === 'node' && el.tags?.man_made === 'lighthouse').map((el) => [...at(el.lat, el.lon), Number(el.tags.height) || 10])
await writeFile(data('monuments'), JSON.stringify({
  source: 'OpenStreetMap (ODbL) pour les formes, IGN BD TOPO et RGE ALTI (Licence Ouverte 2.0) pour les emprises et altitudes',
  masks, walls, gates,
  hotel: [ring('1203_14141', 950)], palais: ring('1203_14141', 654), chateau: { ...ring('1204_14141', 661), outline: byId(1022553).map((p) => p.map(round)) },
  nausicaa: nausicaaBuildings,
  colonne: [984.8, round(height(984.8, -1729)), -1729], alprech: at(50.69844, 1.56261), beffroi: at(50.72509, 1.61319), basilique: [753.7, round(height(798, -66)), -31.9],
  port: { piers, breakwaters, bollards, fenders, lamps, boats, lights, hoist: at(50.72506, 1.59441) },
}))
console.log({ remparts: walls.length, portes: gates.length, batimentsRemplaces: Object.values(masks).flat().length, nausicaa: nausicaaBuildings.length, pontons: piers.length, digues: breakwaters.length, bornes: bollards.length, defenses: fenders.length, lampadaires: lamps.length, bateaux: boats.length, chalutiers: boats.filter((b) => b[4] === 2).length, feux: lights.length })
