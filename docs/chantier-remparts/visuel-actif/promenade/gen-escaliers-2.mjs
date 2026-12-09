// Génère src/boulogne/escaliers-ronde-2.ts : un escalier d'accès (RECONSTITUÉ, emplacement estimé) pour chacune des quatre autres chaînes. Même méthode que site-escalier.mjs.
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

import { RONDES2 } from '../../../../src/boulogne/chemins-de-ronde-2.ts'
import { writeFileSync } from 'node:fs'
const secOf = (x, z) => IDS.find((id) => inS(S[id], x, z))
const W = (x, z) => done[secOf(x, z)]?.w
const WID = 1.6, O = 3.1
function build(P, SA, SB, SIDE) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]))
  const at = (s) => { s = Math.max(0, Math.min(cum.at(-1), s)); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), [ax, ay, az] = P[i - 1], [bx, by, bz] = P[i], L = Math.hypot(bx - ax, bz - az) || 1; return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, z: az + (bz - az) * u, nx: -(bz - az) / L, nz: (bx - ax) / L } }
  const a = at(SA), b = at(SB), ax = a.x + a.nx * SIDE * O, az = a.z + a.nz * SIDE * O, bx = b.x + b.nx * SIDE * O, bz = b.z + b.nz * SIDE * O
  const wA = W(ax, az); if (!wA) return null
  const gA = wA.height(ax, az), yTop = b.y + 0.14, rise = yTop + 0.05 - gA, L = Math.hypot(bx - ax, bz - az)
  return { a, b, ax, az, bx, bz, gA, yTop, rise, L, SIDE, at }
}
// candidat valable : le sol est libre et continu sous la volée, le palier est libre, la pente reste de 0,35 à 0,6
function essai(P, s, side) {
  let SB = s + 8, c = null
  for (let k = 0; k < 6; k++) { c = build(P, s, SB, side); if (!c) return null; const want = Math.abs(c.rise) / 0.49; if (Math.abs(want - (SB - s)) < 0.4) break; SB = s + Math.max(3, want) }
  c = build(P, s, SB, side); if (!c || c.rise < 1.2 || c.rise > 7.5 || c.rise / c.L > 0.62 || c.rise / c.L < 0.3) return null
  // chaîne droite autour du raccord (pas de coude à moins de 5 m du palier, ni le long de la volée)
  const nb = c.at(SB); for (let t = s - 1; t <= SB + 5; t += 1) { const m = c.at(t); if (m.nx * nb.nx + m.nz * nb.nz < 0.985) return null }
  const ux = (c.bx - c.ax) / c.L, uz = (c.bz - c.az) / c.L
  let prev = null
  for (let t = -1.5; t <= c.L + 3; t += 0.4) for (const lat of [-0.9, 0, 0.9]) { const x = c.ax + ux * t + -uz * lat, z = c.az + uz * t + ux * lat, w = W(x, z); if (!w || w.blocked(x, z, 0.5)) return null; const y = w.height(x, z); if (lat === 0) { if (prev !== null && Math.abs(y - prev) > 0.6) return null; prev = y } }
  return { c, s, SB, side }
}
function donnees(c) {
  const { a, b, ax, az, bx, bz, gA, yTop, rise, L, SIDE } = c
  const ux = (bx - ax) / L, uz = (bz - az) / L, ang = Math.atan2(-uz, ux), nStep = Math.max(4, Math.round(rise / 0.18)), tread = L / nStep
  const boxes = [], cercles = []
  for (let k = 1; k <= nStep; k++) {
    const t = (k - 0.5) / nStep, x = ax + (bx - ax) * t, z = az + (bz - az) * t, w = W(x, z), base = w.height(x, z) - 0.5, top = gA + rise * k / nStep
    boxes.push(['taille', +x.toFixed(2), +base.toFixed(2), +z.toFixed(2), +(tread + 0.02).toFixed(2), +(top - base).toFixed(2), WID, +ang.toFixed(4)])
  }
  const pcx = b.x + b.nx * SIDE * 2.7, pcz = b.z + b.nz * SIDE * 2.7, wB = W(pcx, pcz), baseP = wB.height(pcx, pcz) - 0.6
  const tang = [b.nz, -b.nx], angMur = Math.atan2(-tang[1], tang[0])
  boxes.push(['rempart', +pcx.toFixed(2), +baseP.toFixed(2), +pcz.toFixed(2), 3.0, +(yTop + 0.03 - baseP).toFixed(2), 2.4, +angMur.toFixed(4)]) // palier de 3 m le long du mur (2,4 m pour le premier escalier) : le passage est plus large pour un joueur
  for (let s = 0; s <= L; s += 0.35) for (const sg of [-1, 1]) cercles.push([+(ax + ux * s + -uz * sg * (WID / 2 + 0.15)).toFixed(2), +(az + uz * s + ux * sg * (WID / 2 + 0.15)).toFixed(2)])
  for (let s = -1.5; s <= 1.5; s += 0.35) cercles.push([+(b.x + b.nx * SIDE * 3.95 + tang[0] * s).toFixed(2), +(b.z + b.nz * SIDE * 3.95 + tang[1] * s).toFixed(2)])
  for (let o = 1.6; o <= 3.95; o += 0.35) cercles.push([+(b.x + b.nx * SIDE * o + tang[0] * 1.55).toFixed(2), +(b.z + b.nz * SIDE * o + tang[1] * 1.55).toFixed(2)])
  const arrivee = Math.sign((ax - b.x) * tang[0] + (az - b.z) * tang[1]) || -1
  for (let o = 1.6; o <= 3.95; o += 0.35) cercles.push([+(b.x + b.nx * SIDE * o - tang[0] * 1.55 * -arrivee * -1).toFixed(2), +(b.z + b.nz * SIDE * o - tang[1] * 1.55 * -arrivee * -1).toFixed(2)])
  const cx = b.x - bx, cz = b.z - bz, cl = Math.hypot(cx, cz), px = bx + cx / cl * 0.5, pz = bz + cz / cl * 0.5
  const sur = (x, z) => { const t = Math.max(0, Math.min(1, ((x - bx) * cx + (z - bz) * cz) / (cl * cl))); return Math.hypot(x - bx - cx * t, z - bz - cz * t) }
  const gardes = cercles.filter(([x, z]) => sur(x, z) > 0.65)
  return { routes: [{ w: WID, level: 1, ronde: false, pts: [[+ax.toFixed(2), +gA.toFixed(2), +az.toFixed(2)], [+bx.toFixed(2), +yTop.toFixed(2), +bz.toFixed(2)]] }, { w: 2.2, level: 1, ronde: true, pts: [[+px.toFixed(2), +yTop.toFixed(2), +pz.toFixed(2)], [+b.x.toFixed(2), +yTop.toFixed(2), +b.z.toFixed(2)]] }], boxes, cercles: gardes, ouvertures: [[+(b.x + b.nx * SIDE * 1.3).toFixed(2), +(b.z + b.nz * SIDE * 1.3).toFixed(2)]], arrivee }
}
// pour chaque chaîne : on prend, au voisinage des fractions demandées, le candidat à la plus faible hauteur à monter
const demandes = [[0, 0.3], [0, 0.7], [1, 0.3], [2, 0.5], [3, 0.5]]
const out = []
for (const [k, f] of demandes) {
  const P = RONDES2[k].pts, total = P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[2] - P[i - 1][2]) : 0, 0)
  let best = null
  for (let s = Math.max(k === 3 ? 6 : 14, total * f - (k === 3 ? 60 : 40)); s <= Math.min(total - (k === 3 ? 14 : 30), total * f + (k === 3 ? 60 : 40)); s += 3) for (const side of [-1]) { const r = essai(P, s, side); if (r && (!best || r.c.rise < best.c.rise)) best = r }
  if (!best) { console.log('chaîne', k, f, ': aucun emplacement libre trouvé'); continue }
  const d = donnees(best.c); out.push(d)
  console.log('chaîne', k, 'escalier à s =', best.s.toFixed(0), 'côté', best.side, 'hauteur', best.c.rise.toFixed(2), 'm, longueur', best.c.L.toFixed(1), 'm, bas', d.routes[0].pts[0].join(','))
}
writeFileSync('F:/VICE-WORLD/src/boulogne/escaliers-ronde-2.ts', "// Escaliers d'accès aux quatre autres chaînes (RECONSTITUÉS : emplacements, formes et dimensions estimés, ni historiques ni relevés). Généré par gen-escaliers-2.mjs.\nexport const ESCALIERS2 = " + JSON.stringify(out) + '\n')
