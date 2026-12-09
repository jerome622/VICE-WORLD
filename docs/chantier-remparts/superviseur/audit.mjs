// node audit.mjs — lecture seule : fabrique les sols comme le jeu et les mesure. Aucun fichier du jeu modifié.
import { readFile, writeFile } from 'node:fs/promises'
const R = new URL(process.argv[2] === 'depart' ? './depart/src/boulogne/' : '../../../src/boulogne/', import.meta.url).href
const { heightAt, surfaceAt } = await import(R + 'data.ts')
const { emptyMesh, footprint, occupancy } = await import(R + 'batiments.ts')
const { street, streetNetwork, frame } = await import(R + 'rues.ts')
const { world } = await import(R + 'amenagements.ts')
const { lot1, LOT1 } = await import(R + 'lille-lot1.ts')
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const IDS = ['1203_14140', '1203_14141', '1204_14140', '1204_14141']
const mons = await read('monuments.json'), sols = await read('sols4.json').catch(() => ({}))
// périmètre : enveloppe convexe des remparts, élargie de 12 m
const P = mons.walls.flatMap(([a, b, c, d]) => [[a, b], [c, d]]).sort((p, q) => p[0] - q[0] || p[1] - q[1])
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
const half = (l) => l.reduce((h, p) => { while (h.length > 1 && cr(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); return h }, []).slice(0, -1)
const hull = [...half(P), ...half([...P].reverse())]
const cx = hull.reduce((s, p) => s + p[0], 0) / hull.length, cz = hull.reduce((s, p) => s + p[1], 0) / hull.length
const ring = hull.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz); return [x + (x - cx) / d * 12, z + (z - cz) / d * 12] })
const inside = (x, z) => ring.reduce((c, a, i) => { const b = ring[(i + 1) % ring.length]; return (a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) ? !c : c }, false)
// terrain laser IGN, 0,5 m, x 480..942, z -200..328
const raw = await readFile(new URL('../../audit-sols-remparts/lidar-mnt.bil', import.meta.url))
const lid = new Float32Array(raw.buffer, raw.byteOffset, 924 * 1056)
const L = (x, z) => { const u = Math.max(0, Math.min(922.99, (x - 480) * 2 - 0.5)), v = Math.max(0, Math.min(1054.99, (z + 200) * 2 - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, h = (c, r) => lid[r * 924 + c]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }

const S = new Map()
for (const id of IDS) {
  const sector = await read(`${id}.json`), r = sols[id]
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const context = { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false }
  const net = streetNetwork(sector, context), mesh = emptyMesh()
  for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, [], net, road, 0, road.length, true)
  const meshes = [mesh]
  if (id === '1204_14141') for (const i of LOT1) { const m = emptyMesh(); lot1(m, context, i, true); meshes.push(m.own) }
  S.set(id, { sector, net, meshes, world: world(sector, context, net, []) })
}
const own = (x, z) => [...S.values()].find(({ sector: s }) => x * 10 >= s.x && x * 10 < s.x + s.size && z * 10 >= s.z && z * 10 < s.z + s.size)
const T = (x, z) => surfaceAt(own(x, z).sector, x, z)

// écart de référence entre le jeu et le laser (même repère attendu)
const all = []
for (let x = 482; x < 940; x += 5) for (let z = -198; z < 326; z += 5) if (inside(x, z)) all.push(T(x, z) - L(x, z))
all.sort((a, b) => a - b)
const median = all[all.length >> 1]

// triangles de sol rangés par case de 0,5 m
const N = 0.5, cells = new Map(), key = (i, j) => i * 100000 + j
for (const { meshes } of S.values()) for (const mesh of meshes) for (const [name, s] of mesh.surfaces) {
  if (name === 'peinture' || name === 'caniveau' || name === 'velo_rouge') continue
  const p = s.positions
  for (let k = 0; k + 8 < p.length; k += 9) {
    const [ax, ay, az, bx, by, bz, qx, qy, qz] = p.slice(k, k + 9)
    const d = (bz - qz) * (ax - qx) + (qx - bx) * (az - qz)
    if (Math.abs(d) < 1e-6) continue // vertical ou plat nul
    for (let i = Math.ceil(Math.min(ax, bx, qx) / N); i <= Math.floor(Math.max(ax, bx, qx) / N); i++) for (let j = Math.ceil(Math.min(az, bz, qz) / N); j <= Math.floor(Math.max(az, bz, qz) / N); j++) {
      const x = i * N + 0.013, z = j * N + 0.017
      const u = ((bz - qz) * (x - qx) + (qx - bx) * (z - qz)) / d, v = ((qz - az) * (x - qx) + (ax - qx) * (z - qz)) / d
      if (u < 0 || v < 0 || u + v > 1) continue
      const y = u * ay + v * by + (1 - u - v) * qy
      if (!inside(x, z) || Math.abs(y - T(x, z)) > 0.6) continue
      const c = cells.get(key(i, j)) ?? []
      c.push([y - T(x, z), name]); cells.set(key(i, j), c)
    }
  }
}

const found = [] // [type, x, z, valeur]
const area = { dessine: 0 }
for (const [k, list] of cells) {
  const i = Math.round(k / 100000), j = k - i * 100000, x = i * N + 0.013, z = j * N + 0.017, o = own(x, z)
  if (o.net.inBuilding(x, z)) continue
  area.dessine++
  const top = Math.max(...list.map((c) => c[0]))
  if (top > 0.27) found.push(['surface_flottante', x, z, top])
  if (top < 0.012) found.push(['terrain_traverse', x, z, top])
  if (new Set(list.filter((c) => top - c[0] < 0.016).map((c) => c[1])).size > 1) found.push(['surfaces_confondues', x, z, top])
  for (const [di, dj] of [[1, 0], [0, 1]]) {
    const n = cells.get(key(i + di, j + dj))
    if (!n) continue
    const step = Math.abs(Math.max(...n.map((c) => c[0])) - top)
    if (step > 0.08) found.push(['marche', x, z, step])
  }
  const feet = o.world.height(x, z) - T(x, z)
  if (Math.abs(feet - top) > 0.06) found.push(['pieds_decales', x, z, feet - top])
  if (top > 0.1 && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => o.net.inBuilding(x + a, z + b))) found.push(['trottoir_dans_porte', x, z, top])
}
// terrain : écart au laser, partout hors bâtiments
let terrain = 0
for (let x = 482; x < 940; x += 1) for (let z = -198; z < 326; z += 1) {
  if (!inside(x, z) || own(x, z).net.inBuilding(x, z) || !cells.has(key(Math.round(x / N), Math.round(z / N)))) continue
  terrain++
  const e = T(x, z) - L(x, z) - median
  if (Math.abs(e) > 0.1 && Math.abs(e) <= 0.3) found.push(['relief_imprecis', x, z, e])
  if (Math.abs(e) > 0.3) found.push([e > 0 ? 'terrain_bosse' : 'terrain_creux', x, z, e])
}
// profils des rues : ondulation (jeu contre laser) et dévers
const stairs = []
for (const { net, sector } of S.values()) {
  for (const road of net.roads) for (let s = 2; s < road.length - 2; s += 1) {
    if (road.level > 0) break
    const f = frame(road, s)
    if (!inside(f.x, f.z) || own(f.x, f.z)?.sector !== sector) continue
    const bend = (H) => { const a = frame(road, s - 2), b = frame(road, s + 2); return H(f.x, f.z) - (H(a.x, a.z) + H(b.x, b.z)) / 2 }
    const wave = bend(T) - bend(L)
    if (Math.abs(wave) > 0.12) found.push(['ondulation', f.x, f.z, wave])
    const w = road.w / 2, side = (H) => (H(f.x + f.nx * w, f.z + f.nz * w) - H(f.x - f.nx * w, f.z - f.nz * w)) / road.w
    const tilt = side(T) - side(L)
    if (Math.abs(tilt) > 0.06) found.push(['devers', f.x, f.z, tilt])
  }
  for (const r of sector.roads) if (r.kind === 'Escalier' && inside(r.pts[0] / 10, r.pts[2] / 10) && own(r.pts[0] / 10, r.pts[2] / 10)?.sector === sector) {
    const n = r.pts.length - 3
    stairs.push({ x: r.pts[0] / 10, z: r.pts[2] / 10, x2: r.pts[n] / 10, z2: r.pts[n + 2] / 10, denivele: Math.abs(r.pts[n + 1] - r.pts[1]) / 10 })
  }
}
// raccords entre secteurs (x = 750 et z = 250)
let seam = 0
const H = (id, x, z) => heightAt(S.get(id).sector, x, z)
for (let z = -198; z < 248; z += 5) if (inside(750, z)) seam = Math.max(seam, Math.abs(H('1203_14141', 750, z) - H('1204_14141', 750, z)))
for (let z = 255; z < 326; z += 5) if (inside(750, z)) seam = Math.max(seam, Math.abs(H('1203_14140', 750, z) - H('1204_14140', 750, z)))
for (let x = 482; x < 940; x += 5) if (inside(x, 250)) seam = Math.max(seam, Math.abs(H(x < 750 ? '1203_14141' : '1204_14141', x, 250) - H(x < 750 ? '1203_14140' : '1204_14140', x, 250)))

// regroupement par rue (nom OSM le plus proche)
const lines = (await Promise.all(IDS.map((id) => read(`${id}.osm.json`)))).flatMap((o) => o.lines).filter((l) => l.name)
const street_ = (x, z) => { let best = 'hors rue nommée', d = 12; for (const l of lines) for (const [a, b, c, e] of l.segments) { const dx = c - a, dz = e - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))), q = Math.hypot(x - a - dx * t, z - b - dz * t); if (q < d) { d = q; best = l.name } } return best }
const groups = new Map()
for (const [type, x, z, v] of found) {
  const k = `${type}|${street_(x, z)}`, g = groups.get(k) ?? { type, rue: street_(x, z), points: [], secteurs: new Set() }
  g.points.push([x, z, v]); g.secteurs.add(own(x, z).sector.id); groups.set(k, g)
}
const out = [...groups.values()].filter((g) => g.points.length >= 4).map((g) => {
  const worst = g.points.reduce((a, b) => Math.abs(b[2]) > Math.abs(a[2]) ? b : a)
  return { type: g.type, rue: g.rue, secteurs: [...g.secteurs], points: g.points.length, pire: +worst[2].toFixed(3), x: +worst[0].toFixed(1), z: +worst[1].toFixed(1), tous: g.points.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]) }
}).sort((a, b) => a.type.localeCompare(b.type) || b.points - a.points)
await writeFile(new URL(`anomalies-${process.argv[2] ?? 'now'}.json`, import.meta.url), JSON.stringify({ ring, median, seam, stairs, area: area.dessine / 4, terrain, groupes: out }))
const total = {}
for (const [t] of found) total[t] = (total[t] ?? 0) + 1
console.log({ median: +median.toFixed(3), q: [all[all.length * 0.02 | 0], all[all.length * 0.98 | 0]], seam, m2: area.dessine / 4, terrain, total, escaliers: stairs.length })
for (const t of Object.keys(total)) console.log(t, out.filter((g) => g.type === t).slice(0, 5).map((g) => `${g.rue} n=${g.points} pire=${g.pire} @${g.x},${g.z}`).join(' ; '))
