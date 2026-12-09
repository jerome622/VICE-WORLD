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
import { RONDES } from '../../../../src/boulogne/chemins-de-ronde.ts'
const secOf = (x, z) => IDS.find((id) => inS(S[id], x, z))
for (const [k, r] of RONDES.entries()) {
  const P = r.pts; let jumps = 0, bloques = 0, n = 0, maxJump = 0, lat = { in: 0, rail: 0, sol: 0, solMonte: 0 }, longueur = 0
  let prev = null
  for (let i = 1; i < P.length; i++) {
    const [ax, , az] = P[i - 1], [bx, , bz] = P[i], L = Math.hypot(bx - ax, bz - az); longueur += L
    const nx = -(bz - az) / L, nz = (bx - ax) / L
    for (let s = 0; s < L; s += 0.25) {
      const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L, w = done[secOf(x, z)].w
      n++
      if (w.blocked(x, z, 0.35)) { bloques++; if (bloques < 6) console.log('bloqué', x.toFixed(1), z.toFixed(1), w.blocked(x, z, 0.35)) }
      const y = w.height(x, z); if (prev !== null) { const d = Math.abs(y - prev); maxJump = Math.max(maxJump, d); if (d > 0.4) { jumps++; if (jumps < 6) console.log('saut', d.toFixed(2), 'à', x.toFixed(1), z.toFixed(1)) } } prev = y
      if (s === 0 || Math.abs(s - Math.round(s / 3) * 3) < 0.13) {
        for (const o of [-0.75, 0.75]) { const px = x + nx * o, pz = z + nz * o, ww = done[secOf(px, pz)].w; if (!ww.blocked(px, pz, 0.3)) lat.in++ }
        for (const o of [-1.1, 1.1]) { const px = x + nx * o, pz = z + nz * o, ww = done[secOf(px, pz)].w; if (ww.blocked(px, pz, 0.3)) lat.rail++ }
        for (const o of [-2.4, 2.4]) { const px = x + nx * o, pz = z + nz * o, ww = done[secOf(px, pz)]?.w; if (!ww || ww.blocked(px, pz, 0.3)) continue; lat.sol++; if (ww.height(px, pz) > r.pts[i][1] - 2) lat.solMonte++ }
      }
    }
  }
  console.log(`chaîne ${k} : ${longueur.toFixed(0)} m, ${n} pas, bloqués ${bloques}, sauts>0,4 m ${jumps}, saut max ${maxJump.toFixed(2)} | latéral : praticable ±0,75 ${lat.in}, barrière ±1,1 ${lat.rail}, sol à ±2,4 m ${lat.sol} dont remonte sur le chemin ${lat.solMonte}`)
}
