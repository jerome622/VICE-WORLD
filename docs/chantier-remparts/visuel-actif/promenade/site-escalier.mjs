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
const P = RONDES[0].pts, cum = [0]
for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]))
const at = (s) => { s = Math.max(0, Math.min(cum.at(-1), s)); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), [ax, ay, az] = P[i - 1], [bx, by, bz] = P[i], L = Math.hypot(bx - ax, bz - az) || 1; return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, z: az + (bz - az) * u, nx: -(bz - az) / L, nz: (bx - ax) / L } }
const W = (x, z) => done[secOf(x, z)]?.w
import { writeFileSync } from 'node:fs'
const SA = 18, SB = 28, SIDE = -1, O = 3.1, WID = 1.6
const a = at(SA), b = at(SB), ax = a.x + a.nx * SIDE * O, az = a.z + a.nz * SIDE * O, bx = b.x + b.nx * SIDE * O, bz = b.z + b.nz * SIDE * O
const gA = W(ax, az).height(ax, az), yTop = b.y + 0.14, rise = yTop + 0.05 - gA, L = Math.hypot(bx - ax, bz - az)
const ux = (bx - ax) / L, uz = (bz - az) / L, ang = Math.atan2(-uz, ux), nStep = Math.round(rise / 0.18), tread = L / nStep
const boxes = [], cercles = []
for (let k = 1; k <= nStep; k++) {
  const t = (k - 0.5) / nStep, x = ax + (bx - ax) * t, z = az + (bz - az) * t, w = W(x, z), base = w.height(x, z) - 0.5, top = gA + rise * k / nStep
  boxes.push(['taille', +x.toFixed(2), +base.toFixed(2), +z.toFixed(2), +(tread + 0.02).toFixed(2), +(top - base).toFixed(2), WID, +ang.toFixed(4)])
}
// palier : du bord intérieur du chemin de ronde (1,5 m de l'axe) à 3,9 m, sur 2,4 m le long du mur, au niveau du chemin
const pcx = b.x + b.nx * SIDE * 2.7 + (b.nz * -SIDE * 0) , pcz = b.z + b.nz * SIDE * 2.7
const ptan = [ -b.nz * SIDE * 0 + 0, 0 ]
const wB = W(b.x + b.nx * SIDE * 2.7, b.z + b.nz * SIDE * 2.7), baseP = wB.height(b.x + b.nx * SIDE * 2.7, b.z + b.nz * SIDE * 2.7) - 0.6
const along = Math.atan2(-b.nx, -b.nz) // direction du mur au point B : perpendiculaire à la normale
const tang = [b.nz, -b.nx], angMur = Math.atan2(-tang[1], tang[0])
boxes.push(['rempart', +pcx.toFixed(2), +baseP.toFixed(2), +pcz.toFixed(2), 2.4, +(yTop + 0.03 - baseP).toFixed(2), 2.4, +angMur.toFixed(4)])
// garde-fou : de chaque côté de la volée, et sur le pourtour du palier sauf du côté de la volée
for (let s = 0; s <= L; s += 0.35) for (const sg of [-1, 1]) cercles.push([+(ax + ux * s + -uz * sg * (WID / 2 + 0.15)).toFixed(2), +(az + uz * s + ux * sg * (WID / 2 + 0.15)).toFixed(2)])
for (let s = -1.2; s <= 1.2; s += 0.35) cercles.push([+(b.x + b.nx * SIDE * 3.95 + tang[0] * s).toFixed(2), +(b.z + b.nz * SIDE * 3.95 + tang[1] * s).toFixed(2)])
for (let o = 1.6; o <= 3.95; o += 0.35) cercles.push([+(b.x + b.nx * SIDE * o + tang[0] * 1.25).toFixed(2), +(b.z + b.nz * SIDE * o + tang[1] * 1.25).toFixed(2)])
// bout du palier côté opposé à la volée (la volée arrive du côté s<0 du mur ou s>0 selon le sens) : on ferme le côté où la volée n'arrive pas
const arrivee = Math.sign((ax - b.x) * tang[0] + (az - b.z) * tang[1]) || -1
for (let o = 1.6; o <= 3.95; o += 0.35) cercles.push([+(b.x + b.nx * SIDE * o - tang[0] * 1.25 * -arrivee * -1).toFixed(2), +(b.z + b.nz * SIDE * o - tang[1] * 1.25 * -arrivee * -1).toFixed(2)])
// le raccord plat ne commence qu'à 1 m du haut de la volée (la volée garde la main jusque-là : pas de marche) ; on retire les cercles de garde-fou posés sur son passage
const cx = b.x - bx, cz = b.z - bz, cl = Math.hypot(cx, cz), px = bx + cx / cl * 1.0, pz = bz + cz / cl * 1.0
const sur = (x, z) => { const t = Math.max(0, Math.min(1, ((x - bx) * cx + (z - bz) * cz) / (cl * cl))); return Math.hypot(x - bx - cx * t, z - bz - cz * t) }
const gardes = cercles.filter(([x, z]) => sur(x, z) > 0.65)
const data = { routes: [{ w: WID, level: 1, ronde: false, pts: [[+ax.toFixed(2), +gA.toFixed(2), +az.toFixed(2)], [+bx.toFixed(2), +yTop.toFixed(2), +bz.toFixed(2)]] }, { w: 2.2, level: 1, ronde: true, pts: [[+px.toFixed(2), +yTop.toFixed(2), +pz.toFixed(2)], [+b.x.toFixed(2), +yTop.toFixed(2), +b.z.toFixed(2)]] }], boxes, cercles: gardes, ouvertures: [[+(b.x + b.nx * SIDE * 1.3).toFixed(2), +(b.z + b.nz * SIDE * 1.3).toFixed(2)]], arrivee }
console.log('volée', L.toFixed(1), 'm, hauteur', rise.toFixed(2), 'm,', nStep, 'marches de', (rise / nStep).toFixed(2), 'm, pente', (rise / L).toFixed(2), 'arrivée', arrivee)
writeFileSync('F:/VICE-WORLD/src/boulogne/escaliers-ronde.ts', '// Escalier d\'accès au chemin de ronde (RECONSTITUÉ : emplacement, forme et dimensions estimés, ni historiques ni relevés). Généré par site-escalier.mjs.\nexport const ESCALIERS = [' + JSON.stringify(data) + ']\n')
