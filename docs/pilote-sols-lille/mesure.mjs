// node mesure.mjs — mesure le sol de la rue de Lille avant (&drape=non) et après
import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../src/boulogne/data.ts'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { street, streetNetwork } from '../../src/boulogne/rues.ts'
import { world } from '../../src/boulogne/amenagements.ts'
import { lot1, LOT1 } from '../../src/boulogne/lille-lot1.ts'
import { streetDistance } from '../../src/boulogne/lille.ts'
const D = new URL('../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const sols = await read('sols4.json').catch(() => ({}))
for (const version of ['?sol2=non', '']) {
  globalThis.location = { search: version }
  const out = { triangles: 0, millisecondes: 0, points: 0, surelevationMin: 9, surelevationMax: -9, terrainTraverse: 0, flottant: 0, ecartCorde: 0, cordeSup2cm: 0, superposes: 0, marches: 0, pieds: 0, piedsPlus6cm: 0, piedsMax: 0, facadeMax: 0, facadeHaute: 0, facadeHauteRue: 0, aLaFacade: 0 }
  const covered = new Set(), cells = new Map(), done = []
  const S = {}
  for (const id of ['1203_14141', '1204_14141']) S[id] = await read(`${id}.json`)
  const own = (x) => S[x < 750 ? '1203_14141' : '1204_14141']
  const T = (x, z) => surfaceAt(own(x), x, z)
  for (const id of ['1203_14141', '1204_14141']) {
    const sector = S[id], r = sols[id]
    if (id === '1203_14141') sector.beside = [S['1204_14141']]
    if (r) { sector.sol = true; sector.releves = r; for (const i of r.paves) sector.roads[i].sol = 'paves' }
    const prints = sector.buildings.map((b) => footprint(b.ring))
    const context = { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false }
    const net = streetNetwork(sector, context), mesh = emptyMesh()
    const t0 = performance.now()
    for (const road of net.roads) street(road.level > 0 ? emptyMesh() : mesh, [], net, road, 0, road.length, true)
    out.millisecondes += Math.round(performance.now() - t0)
    const meshes = [mesh]
    if (id === '1204_14141') for (const i of LOT1) { const m = emptyMesh(); lot1(m, context, i, true); meshes.push({ surfaces: new Map([['pave_lille_pilote', m.own.surfaces.get('pave_lille') ?? { positions: [] }]]) }) }
    done.push({ sector, net, w: world(sector, context, net, []) })
    for (const m of meshes) for (const [name, s] of m.surfaces) {
      if (name === 'peinture' || name === 'caniveau') continue
      const p = s.positions
      for (let k = 0; k + 8 < p.length; k += 9) {
        const [ax, ay, az, bx, by, bz, cx, cy, cz] = p.slice(k, k + 9)
        if (streetDistance((ax + bx + cx) / 3, (az + bz + cz) / 3) >= 30) continue
        if (streetDistance((ax + bx + cx) / 3, (az + bz + cz) / 3) < 9) out.triangles++
        const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
        if (Math.abs(d) < 1e-5) continue
        // écart de corde : le triangle s'écarte-t-il de la forme du terrain entre ses sommets ?
        const lift = [ay - T(ax, az), by - T(bx, bz), cy - T(cx, cz)]
        for (const [u, v] of [[1 / 3, 1 / 3], [0.5, 0.5], [0.5, 0], [0, 0.5], [0.2, 0.6], [0.6, 0.2]]) {
          const q = 1 - u - v, x = u * ax + v * bx + q * cx, z = u * az + v * bz + q * cz
          const e = Math.abs(u * ay + v * by + q * cy - T(x, z) - (u * lift[0] + v * lift[1] + q * lift[2]))
          if (streetDistance(x, z) >= 7) continue
          out.ecartCorde = Math.max(out.ecartCorde, e)
          if (e > 0.02) out.cordeSup2cm++
        }
        for (let i = Math.floor(Math.min(ax, bx, cx) * 2); i <= Math.floor(Math.max(ax, bx, cx) * 2); i++) for (let j = Math.floor(Math.min(az, bz, cz) * 2); j <= Math.floor(Math.max(az, bz, cz) * 2); j++) {
          const x = i / 2 + 0.013, z = j / 2 + 0.017
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
          if (u < 0 || v < 0 || u + v > 1 || streetDistance(x, z) >= 7) continue
          const h = u * ay + v * by + (1 - u - v) * cy - T(x, z)
          const key = `${i},${j}`
          if (!cells.has(key)) cells.set(key, { i, j, x, z, list: [] })
          cells.get(key).list.push([h, name])
        }
      }
    }
  }
  {
    for (const [key, c] of cells) {
      const { net, w, sector } = done.find((d) => d.sector === own(c.x))
      if (net.inBuilding(c.x, c.z)) continue
      covered.add(key)
      const top = Math.max(...c.list.map((q) => q[0]))
      out.points++
      out.surelevationMin = Math.min(out.surelevationMin, top); out.surelevationMax = Math.max(out.surelevationMax, top)
      if (top < 0.012) out.terrainTraverse++
      if (top > 0.2) out.flottant++
      if (new Set(c.list.filter((q) => top - q[0] < 0.004).map((q) => q[1])).size > 1) out.superposes++
      for (const k of [`${c.i + 1},${c.j}`, `${c.i},${c.j + 1}`]) { const n = cells.get(k); if (n && Math.abs(Math.max(...n.list.map((q) => q[0])) - top) > 0.08) out.marches++ }
      const gap = Math.abs(w.height(c.x, c.z) - T(c.x, c.z) - top)
      if (gap > 0.03) out.pieds++
      if (gap > 0.06) out.piedsPlus6cm++
      out.piedsMax = Math.max(out.piedsMax, gap)
      if ([[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => net.inBuilding(c.x + a, c.z + b))) { out.aLaFacade++; out.facadeMax = Math.max(out.facadeMax, top); if (top > 0.1) { out.facadeHaute++; if (streetDistance(c.x, c.z) < 3.5) out.facadeHauteRue++ } }
    }
  }
  console.log(version ? 'AVANT (étape 1)' : 'APRÈS (étape 2)', Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +v.toFixed(3)])))
  if (version) globalThis.avant = covered
  else console.log('points couverts avant et plus après (trous) :', [...globalThis.avant].filter((k) => !covered.has(k)).length, [...globalThis.avant].filter((k) => !covered.has(k)).map((k) => k.split(',').map((v) => v / 2).join(' ')).join(' ; '))
}
