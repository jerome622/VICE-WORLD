// Chemin de ronde sur les hautes courtines : tabliers de niveau 1 ajoutés au réseau, et réglages des murs dessous. &remparts=non : rien.
import { RONDES } from './chemins-de-ronde.ts'
import { ESCALIERS } from './escaliers-ronde.ts'
import { rempartsOff } from './remparts.ts'
import type { Sector } from './data.ts'

export const RONDE_W = 2.2 // largeur praticable ; parapets à ±1,3 m de l'axe du mur

// segment de monuments.json → sommet lissé et côté extérieur
const parSegment = new Map<number, { sommet: number; cote: number }>()
for (const r of RONDES) r.idx.forEach((i, k) => parSegment.set(i, { sommet: r.sommet[k]!, cote: r.cote[k]! }))
export const rondeDuSegment = (index: number) => rempartsOff() ? undefined : parSegment.get(index)

export function rondeRoads(sector: Sector) {
  if (rempartsOff()) return []
  const inside = (p: [number, number, number]) => p[0] * 10 >= sector.x && p[0] * 10 < sector.x + sector.size && p[2] * 10 >= sector.z && p[2] * 10 < sector.z + sector.size
  const roads: Array<Sector['roads'][number] & { ronde: boolean }> = []
  for (const r of RONDES) {
    let run: number[] = []
    const flush = () => { if (run.length >= 6) roads.push({ w: RONDE_W, kind: 'Sentier', oneway: 0, level: 1, pts: run, ronde: true }); run = [] }
    for (const p of r.pts) { if (inside(p)) run.push(p[0] * 10, (p[1] + 0.14) * 10, p[2] * 10); else flush() }
    flush()
  }
  // escaliers d'accès : la volée est un tablier ordinaire (on y monte depuis la rue), le raccord au chemin de ronde est un tablier « ronde »
  for (const e of ESCALIERS) for (const rt of e.routes) {
    const p = rt.pts.map(([x, y, z]) => [x, y, z] as [number, number, number])
    if (inside(p[0]!)) roads.unshift({ w: rt.w, kind: 'Sentier', oneway: 0, level: rt.level, pts: p.flatMap(([x, y, z]) => [x * 10, y * 10, z * 10]), ronde: rt.ronde })
  }
  return roads
}

// Garde-fou aux coudes. Côté intérieur du coude : les rangées de cercles de deux segments se raccourcissent (jonction d'angle) ; côté extérieur : arc de cercles autour du sommet.
type Mur = number[]
const voisins = (walls: Mur[]) => {
  const ext = new Map<string, Array<[number, 0 | 1]>>(), cle = (x: number, z: number) => `${Math.round(x / 0.7)},${Math.round(z / 0.7)}`
  for (const [index] of parSegment) { const w = walls[index]!; for (const [k, x, z] of [[0, w[0]!, w[1]!], [1, w[2]!, w[3]!]] as const) for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { const q = `${Math.round(x / 0.7) + dx},${Math.round(z / 0.7) + dz}`; ext.set(q, [...(ext.get(q) ?? []), [index, k]]) } }
  return { ext, cle }
}
export function rondeCoudes(walls: Mur[]) {
  const trims = new Map<number, { a: [number, number]; b: [number, number] }>(), arcs: Array<[number, number]> = []
  if (rempartsOff()) return { trims, arcs }
  const { ext, cle } = voisins(walls), vus = new Set<string>()
  for (const [i] of parSegment) for (const k of [0, 1] as const) {
    const w = walls[i]!, vx = k ? w[2]! : w[0]!, vz = k ? w[3]! : w[1]!
    const autres = (ext.get(cle(vx, vz)) ?? []).filter(([j, kk]) => j !== i && Math.hypot((kk ? walls[j]![2]! : walls[j]![0]!) - vx, (kk ? walls[j]![3]! : walls[j]![1]!) - vz) < 0.7)
    if (autres.length !== 1) continue
    const [j, kj] = autres[0]!, id = i < j ? `${i}-${j}` : `${j}-${i}`
    if (vus.has(id)) continue
    vus.add(id)
    const wj = walls[j]!
    // sens de marche : on entre dans le sommet par le segment i et on repart par le segment j
    const din = Math.atan2(k ? w[3]! - w[1]! : w[1]! - w[3]!, k ? w[2]! - w[0]! : w[0]! - w[2]!), dout = Math.atan2(kj ? wj[1]! - wj[3]! : wj[3]! - wj[1]!, kj ? wj[0]! - wj[2]! : wj[2]! - wj[0]!)
    let turn = dout - din; while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI
    if (Math.abs(turn) < 0.03) continue
    const inner = Math.sign(turn), m = Math.min(1.3 * Math.tan(Math.abs(turn) / 2), 6)
    for (const [seg, wall, end] of [[i, w, k], [j, wj, kj]] as const) {
      const L = Math.hypot(wall[2]! - wall[0]!, wall[3]! - wall[1]!) || 1, nx = -(wall[3]! - wall[1]!) / L, nz = (wall[2]! - wall[0]!) / L
      const ang = seg === i ? din : dout + Math.PI, iv = [Math.cos(ang + inner * Math.PI / 2), Math.sin(ang + inner * Math.PI / 2)] as const
      const side = Math.sign(iv[0] * nx + iv[1] * nz) === 1 ? 1 : 0 // 1 : côté +n est l'intérieur ; 0 : côté −n
      const t = trims.get(seg) ?? { a: [0, 0], b: [0, 0] }
      ;(end ? t.b : t.a)[side] = Math.min(m, L * 0.98)
      trims.set(seg, t)
    }
    for (let a = 0, steps = Math.max(1, Math.ceil(Math.abs(turn) * 1.3 / 0.35)); a <= steps; a++) { const ang = din + turn * a / steps - inner * Math.PI / 2; arcs.push([vx + Math.cos(ang) * 1.3, vz + Math.sin(ang) * 1.3]) }
  }
  return { trims, arcs }
}

// distance à l'axe du chemin (pour garder le passage libre de tout cercle de garde-fou)
export function rondeDist(x: number, z: number) {
  let best = Infinity
  for (const r of RONDES) for (let i = 1; i < r.pts.length; i++) {
    const [ax, , az] = r.pts[i - 1]!, [bx, , bz] = r.pts[i]!, dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    best = Math.min(best, Math.hypot(x - ax - dx * u, z - az - dz * u))
  }
  return best
}

// jonction avec le tablier de la porte : garde-fou sur les deux bords du premier tronçon (hors du dernier mètre côté porte, qui reste ouvert)
export function rondeRaccord() {
  const out: Array<[number, number]> = []
  if (rempartsOff()) return out
  for (const r of RONDES) {
    const [ax, , az] = r.pts[0]!, [bx, , bz] = r.pts[1]!, L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L
    for (let s = 1.2; s <= L; s += 0.35) for (const side of [-1, 1]) out.push([ax + (bx - ax) * s / L + nx * side * 1.3, az + (bz - az) * s / L + nz * side * 1.3])
  }
  out.push(...RUSTINES.filter(([x, z]) => rondeDist(x, z) > 0.6)) // un coin en épingle : le point de sondage tombe sur l’autre branche du chemin lui-même
  return out
}

// shortcut: points de garde-fou relevés au test de chute (ronde-chute.mjs) là où la rangée de cercles laissait un passage dans un coin ; à refaire si le tracé change
const RUSTINES: Array<[number, number]> = [[539.13, 38.38], [538.74, 38.45], [514.93, 56.23], [509.12, 63.76], [493.5, 123.33], [498.34, 131.23], [498.51, 131.59], [496.91, 131.1], [500.93, 132.14], [499.65, 131.57], [519.42, 152.04]]

// escaliers : volumes, garde-fous et ouvertures dans le parapet intérieur
export const escalierBoites = () => rempartsOff() ? [] : ESCALIERS.flatMap((e) => e.boxes)
export const escalierCercles = () => rempartsOff() ? [] : ESCALIERS.flatMap((e) => e.cercles)
export const escalierOuvertures = () => rempartsOff() ? [] : ESCALIERS.flatMap((e) => e.ouvertures)
