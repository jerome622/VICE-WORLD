// node mesure.mjs [?remparts=non] — sol et passage en voiture dans tout le périmètre des remparts, rue par rue (noms OSM)
import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../../../src/boulogne/data.ts'
import { emptyMesh, footprint, occupancy } from '../../../../src/boulogne/batiments.ts'
import { street, streetNetwork, frame } from '../../../../src/boulogne/rues.ts'
import { furnish, solids, world } from '../../../../src/boulogne/amenagements.ts'
import { urbanise, realCrossings } from '../../../../src/boulogne/urbain.ts'
import { lot1, LOT1, lot1Obstacles } from '../../../../src/boulogne/lille-lot1.ts'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../../src/boulogne/remparts.ts'
globalThis.location = { search: process.argv[2] ?? '' }
const D = new URL('../../../../public/data/boulogne/', import.meta.url)
const read = async (n, d) => JSON.parse(await readFile(new URL(n, D), 'utf8').catch(() => JSON.stringify(d)))
const sols = await read('sols4.json', {})
const S = {}, names = []
for (const id of IDS) {
  S[id] = await read(`${id}.json`)
  for (const l of (await read(`${id}.osm.json`, { lines: [] })).lines) if (l.highway && l.name) for (const s of l.segments) names.push([l.name, ...s])
}
const nameAt = (x, z) => { let best = 'sans nom', d = 8; for (const [n, ax, az, bx, bz] of names) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d) { d = e; best = n } } return best }
const off = location.search.includes('remparts=non')
for (const id of IDS) {
  if (!off) S[id].beside = IDS.filter((o) => o !== id).map((o) => S[o])
  else if (id === '1203_14141') S[id].beside = [S['1204_14141']]
}
const inS = (s, x, z) => x * 10 >= s.x && x * 10 < s.x + s.size && z * 10 >= s.z && z * 10 < s.z + s.size
const done = {}, meshes = []
for (const id of IDS) {
  const sector = S[id], r = sols[id]
  if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const context = { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false }
  const net = streetNetwork(sector, context), mesh = emptyMesh(), obstacles = []
  const osm = await read(`${id}.osm.json`, { points: [], lines: [] }), decor = await read(`${id}.decor.json`, { vegetation: [], parkings: [] })
  realCrossings(net, osm)
  const city = urbanise(sector, net, prints, osm), items = furnish(sector, net, decor)
  for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, obstacles, net, road, 0, road.length, true)
  meshes.push(mesh)
  if (id === '1204_14141') for (const i of LOT1) { const m = emptyMesh(); lot1(m, context, i, true); meshes.push({ surfaces: new Map([['pave_lille', m.own.surfaces.get('pave_lille') ?? { positions: [] }]]) }) }
  const fixed = [...solids(items), ...city.obstacles, ...lot1Obstacles(sector.id)]
  done[id] = { sector, net, w: world(sector, context, net, [...fixed, ...obstacles]), bare: world(sector, context, net, []), obstacles, fixed }
}
const own = (x, z) => Object.values(done).find((d) => inS(d.sector, x, z))
const cells = new Map()
for (const m of meshes) for (const [name, s] of m.surfaces) {
  if (name === 'peinture' || name === 'caniveau' || name === 'velo_rouge') continue
  const p = s.positions
  for (let k = 0; k + 8 < p.length; k += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = p.slice(k, k + 9)
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
    if (Math.abs(d) < 1e-5) continue
    for (let i = Math.floor(Math.min(ax, bx, cx) * 2); i <= Math.floor(Math.max(ax, bx, cx) * 2); i++) for (let j = Math.floor(Math.min(az, bz, cz) * 2); j <= Math.floor(Math.max(az, bz, cz) * 2); j++) {
      const x = i / 2 + 0.013, z = j / 2 + 0.017
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (u < 0 || v < 0 || u + v > 1 || !inRemparts(x, z) || !own(x, z)) continue
      const key = i * 100000 + j
      if (!cells.has(key)) cells.set(key, { i, j, x, z, list: [] })
      cells.get(key).list.push([u * ay + v * by + (1 - u - v) * cy - surfaceAt(own(x, z).sector, x, z), name])
    }
  }
}
const total = {}, rues = {}, LIST = []
const count = (rue, k, v = 1, max = false) => { for (const o of [total, rues[rue] ??= {}]) o[k] = max ? Math.max(o[k] ?? 0, v) : (o[k] ?? 0) + v }
for (const c of cells.values()) {
  const o = own(c.x, c.z)
  if (o.net.inBuilding(c.x, c.z)) continue
  const top = Math.max(...c.list.map((q) => q[0])), rue = nameAt(c.x, c.z), T = surfaceAt(o.sector, c.x, c.z)
  count(rue, 'points'); count(rue, 'max', top, true)
  if (top < 0.012) { count(rue, 'traverse'); LIST.push(['traverse', rue, c.x, c.z, top, c.list.map((q) => q[1]).join('/')]) }
  if (top > 0.2) count(rue, 'flottant')
  if (new Set(c.list.filter((q) => top - q[0] < 0.0015).map((q) => q[1])).size > 1) { count(rue, 'superposes'); LIST.push(['superposes', rue, c.x, c.z, top, c.list.map((q) => q[1]).join('/')]) }
  for (const k of [(c.i + 1) * 100000 + c.j, c.i * 100000 + c.j + 1]) { const n = cells.get(k); if (n && Math.abs(Math.max(...n.list.map((q) => q[0])) - top) > 0.08) count(rue, 'marches') }
  const gap = Math.abs(o.w.height(c.x, c.z) - T - top)
  if (gap > 0.03) { count(rue, 'pieds'); LIST.push(['pieds', rue, c.x, c.z, gap, c.list.map((q) => q[1]+':'+q[0].toFixed(2)).join('/') + ' h=' + (o.w.height(c.x, c.z) - T).toFixed(2) + ' T=' + T.toFixed(1)]) }; count(rue, 'piedsMax', gap, true)
}
for (const spec of (process.env.PRES ?? '').split(';').filter(Boolean)) {
  const [x, z] = spec.split(',').map(Number), d = own(x, z)
  const near = (list, tag) => list.filter(([a, b, r]) => Math.hypot(a - x, b - z) < r + 3).map(([a, b, r]) => `${tag} ${a.toFixed(1)},${b.toFixed(1)} r${r.toFixed(2)}`)
  console.log('PRES', spec, 'bâtiment', d.w.blocked(x, z, 2), [...near(d.obstacles, 'mobilier'), ...near(d.fixed, 'fixe')].join(' ; '))
}
// voiture : axe de chaque chaussée, demi-largeur 0,9 m
const blocks = []
for (const { net, w, bare, obstacles, fixed } of Object.values(done)) for (const road of net.roads) {
  if (road.kind === 'Sentier' || road.level) continue
  let last = ''
  for (let s = 0; s < road.length; s += 0.25) {
    const f = frame(road, s)
    if (!inRemparts(f.x, f.z) || !own(f.x, f.z)) continue
    const hit = w.blocked(f.x, f.z, 0.9)
    if (!hit) { last = ''; continue }
    const from = hit === 'obstacle' ? (obstacles.some(([a, b, r]) => Math.hypot(a - f.x, b - f.z) < r + 0.9) ? 'mobilier de rue' : 'arbre, voiture ou objet') : hit
    if (from === last) continue
    last = from
    blocks.push([nameAt(f.x, f.z), from, +f.x.toFixed(1), +f.z.toFixed(1), road.w])
  }
}
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(3)]))
console.log('TOTAL', round(total))
for (const [n, o] of Object.entries(rues).sort((a, b) => b[1].points - a[1].points)) console.log(n.padEnd(34), JSON.stringify(round(o)))
console.log('Arrêts voiture sur l\'axe :', blocks.length)
for (const b of blocks) console.log(' ', b.join(' | '))

import { writeFileSync } from 'node:fs'
writeFileSync(process.env.OUT ?? 'liste.json', JSON.stringify(LIST))
