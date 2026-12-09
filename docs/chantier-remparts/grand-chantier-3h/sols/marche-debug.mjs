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
const out = []
const names2 = (x, z) => nameAt(x, z)
for (const { net, w } of Object.values(done)) for (const road of net.roads) {
  if (road.level) continue
  let prev = null, blk = ''
  for (let s = 0; s < road.length; s += 0.25) {
    const f = frame(road, s)
    if (!inRemparts(f.x, f.z) || !own(f.x, f.z) || own(f.x, f.z).net !== net) { prev = null; continue }
    for (const off of [0, road.w / 4, -road.w / 4]) {
      const x = f.x + f.nx * off, z = f.z + f.nz * off
      const hit = w.blocked(x, z, 0.3), y = w.height(x, z)
      const k = off === 0 ? 'axe' : off > 0 ? 'g' : 'd'
      if (hit && off === 0) { if (blk !== hit) out.push(['blocage', nameAt(x, z), +x.toFixed(1), +z.toFixed(1), hit]); blk = hit } else if (off === 0) blk = ''
      if (off === 0) { if (prev !== null && Math.abs(y - prev) > 0.3) out.push(['saut', nameAt(x, z), +x.toFixed(1), +z.toFixed(1), +(y - prev).toFixed(2)]); prev = y }
    }
  }
}
for (const d of Object.values(done)) console.log('FORME', JSON.stringify(d.fixed[0]).slice(0,200), '|', JSON.stringify(d.obstacles[0]).slice(0,200), d.fixed.length, d.obstacles.length)
const PT=[[725.1,-167.8],[719.8,-162.2],[714.1,-156.2],[719.4,328.4],[915.9,46.4],[899,25.7]]
for (const [px,pz] of PT) for (const d of Object.values(done)) { if (!inS(d.sector,px,pz)) continue
  for (const [nom,L] of [['fixe',d.fixed],['mobile',d.obstacles]]) { const n=L.filter(([x,z,r])=>Math.hypot(x-px,z-pz)<r+0.6).slice(0,4); if(n.length) console.log('PT',px,pz,nom,n.length,JSON.stringify(n.map(o=>o.map(v=>+v.toFixed(2))))) } }
{ const d=own(545,30); const [ax,az,bx,bz]=[556,18,534,43]; let l=''
  for (let t=0;t<=1.0001;t+=1/36){ const x=ax+(bx-ax)*t,z=az+(bz-az)*t; l+=`(${x.toFixed(0)},${z.toFixed(0)}) h=${d.w.height(x,z).toFixed(1)} bare=${d.bare.height(x,z).toFixed(1)}${d.w.blocked(x,z,0.3)?' B:'+d.w.blocked(x,z,0.3):''}\n` }
  console.log('PROFIL\n'+l) }
