// Place de la Résistance (secteur 1203_14141) : parking pavé devant le palais de justice, tracé d'après la BD ORTHO IGN
// (docs/place-resistance/photos/ortho-place.jpg, 10 px par mètre) et les photos Wikimedia du palais (pavés gris, voitures en épi,
// palmiers en bacs). Contours à environ 0,5 m ; hauteurs, matières des détails et mobilier : estimés. &place=non : revoir l'ancienne place.
import { surfaceAt, type Sector } from './data.ts'
import { surfaceOf, type Mesh } from './batiments.ts'
import { inRing, triangles } from './gambetta.ts'

export const SECTOR = '1203_14141'
type P = [number, number]
export const placeOn = (id: string) => id === SECTOR && !(typeof location !== 'undefined' && location.search.includes('place=non'))

// contour de la place : bord du palais (façade + 4,6 m), bâtiments de l'est, bord nord-est de la rue du sud (axe OSM + 2 m)
export const PLACE: P[] = [[604.2, 10.1], [614.6, 13.9], [606, 28.2], [614, 41], [624, 54], [630, 64], [637, 78], [641.5, 88], [633, 89], [622.3, 81.6], [614, 76.1], [585.4, 57.7], [579.8, 54], [580.6, 51.6], [598.3, 31.5], [597.6, 25.2]]
export const inPlace = (id: string, x: number, z: number) => placeOn(id) && inRing(PLACE, x, z)

// trottoir de l'est, le long des façades (surélevé de 10 cm, ESTIMÉ ; largeur 2,2 m d'après Street View 2025) : bord est du contour décalé vers l'intérieur
const EAST: P[] = [[606, 28.2], [614, 41], [624, 54], [630, 64], [637, 78], [641.5, 88]]
const WALK_W = 2.2
const WALK: P[] = [...EAST, ...EAST.map((p, k): P => {
  const a = EAST[Math.max(0, k - 1)]!, b = EAST[Math.min(EAST.length - 1, k + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [p[0] - (b[1] - a[1]) / l * WALK_W, p[1] + (b[0] - a[0]) / l * WALK_W]
}).reverse()]
const WALK_H = 0.1
export const placeRaised = (x: number, z: number) => inRing(WALK, x, z) ? WALK_H : 0

// parkings en épi : ligne médiane des paires de places (début → fin), profondeur de place, pas ; rangées dos à dos
type Block = { from: P; to: P; depth: number; pitch: number; skip?: number }
export const BLOCKS: Block[] = [
  { from: [604, 44.2], to: [595.6, 58.4], depth: 4.8, pitch: 2.75 },
  { from: [613.8, 52.6], to: [605.4, 66.2], depth: 4.8, pitch: 2.75, skip: 2 }, // skip : pas de voiture côté est sur les 2 premières places (tente)
]
const COLORS = ['#e8e9ea', '#1d2430', '#8a1f2b', '#d9dadb', '#26282c', '#2f5d9c', '#b9bcc0', '#5b6168', '#e8e9ea', '#7b2430']
const hash = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v) }

function layout(b: Block) {
  const dx = b.to[0] - b.from[0], dz = b.to[1] - b.from[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len
  const ax = uz, az = -ux // axe des voitures, perpendiculaire à la rangée
  const n = Math.floor(len / b.pitch) + 1
  return { ux, uz, ax, az, n, at: (i: number, s: number): P => [b.from[0] + ux * i * b.pitch + ax * s, b.from[1] + uz * i * b.pitch + az * s] }
}

export function placeDetails(sector: Sector) {
  const cars: Array<{ x: number; y: number; z: number; angle: number; color: string }> = []
  BLOCKS.forEach((b, k) => {
    const l = layout(b)
    for (let i = 0; i < l.n; i++) for (const side of [-1, 1]) {
      if (hash(i + k * 40, side) < 0.16 || (side === 1 && i < (b.skip ?? 0))) continue // places libres : la présence des voitures varie
      const [x, z] = l.at(i, side * (b.depth / 2 + 0.1))
      cars.push({ x, y: surfaceAt(sector, x, z), z, angle: Math.atan2(-l.az * side, l.ax * side), color: COLORS[Math.floor(hash(i, side + k * 7) * COLORS.length)]! })
    }
  })
  // deux voitures isolées de la rue sud (photo aérienne)
  for (const [x, z, a] of [[619, 70.2, 0.9], [617.8, 72.4, 0.9], [616.4, 74.6, 0.9], [636, 80.5, 1.0]] as const) cars.push({ x, y: surfaceAt(sector, x, z), z, angle: a, color: COLORS[(x | 0) % COLORS.length]! })
  const obstacles: Array<[number, number, number]> = []
  for (const [x, z] of POTS) obstacles.push([x, z, 0.45])
  for (const [x, z] of FENCE_POSTS) obstacles.push([x, z, 0.08])
  return { cars, obstacles }
}

// couronne de dix pots sombres sur la photo aérienne (centre 628,8 ; 79,3, rayon 3,2 m) : pots ou bornes, nature ESTIMÉE
const RING_C: P = [628.8, 79.3]
const POTS: P[] = Array.from({ length: 10 }, (_, i) => [RING_C[0] + Math.cos(i * Math.PI / 5) * 3.2, RING_C[1] + Math.sin(i * Math.PI / 5) * 3.2] as P)
// terrasse : grande tente blanche à deux pans vue sur la photo aérienne IGN 2021 (environ 4 × 5 m, faîtage le long des façades) ; deux ombrelles rondes sur la photo 5.
// Absente sur Street View de juin 2025 : terrasse saisonnière, emplacement et dimensions ESTIMÉS.
const TERRACE = { c: [618.6, 55.8] as P, w: 5.2, d: 4.2, turn: 1.01 }
const FENCE_POSTS: P[] = (() => {
  const { c, w, d, turn } = TERRACE, out: P[] = []
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as const) out.push([c[0] + Math.cos(turn) * u - Math.sin(turn) * v, c[1] + Math.sin(turn) * u + Math.cos(turn) * v])
  return out
})()

export function placeMesh(mesh: Mesh, sector: Sector, road: number) {
  const y = (x: number, z: number, lift: number) => surfaceAt(sector, x, z) + road + lift
  // pavés de granit gris-mauve chaud (Street View 2025) : la texture de base est plus orangée
  const TINT: Record<string, number[]> = { pave_lille: [0.93, 0.86, 0.85], trottoir: [0.97, 0.91, 0.92] }
  const SCALE: Record<string, number> = { pave_lille: 0.8 } // pavés de granit plus gros que la texture de base (Street View)
  const wear = (x: number, z: number) => 1 + 0.07 * (Math.sin(x * 0.7 + Math.cos(z * 0.45)) * 0.5 + Math.sin(z * 0.38 - x * 0.21 + 1.3) * 0.5)
  const push = (name: string, points: number[][]) => {
    const s = surfaceOf(mesh, name), tint = TINT[name] ?? [1, 1, 1], k = SCALE[name] ?? 1
    for (const p of points) { const w = name === 'peinture' ? 1 : wear(p[0]!, p[2]!); s.positions.push(...p); s.uvs.push(p[0]! * k, p[2]! * k); s.colors.push(tint[0]! * w, tint[1]! * w, tint[2]! * w) }
  }
  // triangle tourné vers le haut, recoupé tant qu'un côté dépasse 2 m pour suivre le relief
  const flat = (name: string, a: P, b: P, c: P, lift: number) => {
    const sides = [[a, b, c], [b, c, a], [c, a, b]].map((t) => ({ t, l: Math.hypot(t[0]![0] - t[1]![0], t[0]![1] - t[1]![1]) })).sort((p, q) => q.l - p.l)
    if (sides[0]!.l > 2) {
      const [p, q, r] = sides[0]!.t as [P, P, P], m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      flat(name, p, m, r, lift); flat(name, m, q, r, lift)
      return
    }
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0
    push(name, (up ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y(x, z, lift), z]))
  }
  const fill = (name: string, ring: P[], lift: number) => triangles(ring).forEach(([a, b, c]) => flat(name, a, b, c, lift))
  const band = (a: P, b: P, width: number, lift = 0.016, name = 'peinture') => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * width / 2, nz = (b[0] - a[0]) / l * width / 2
    flat(name, [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], lift)
    flat(name, [a[0] + nx, a[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz], lift)
  }
  const box = (x: number, z: number, up: number, w: number, h: number, d: number, tone: string, turn = 0) => mesh.boxes.push([x, y(x, z, up), z, w, h, d, turn, tone])

  fill('pave_lille', PLACE, 0)
  // trottoir de l'est : dalles surélevées, bordure en pierre sur le côté chaussée
  fill('trottoir', WALK, WALK_H)
  for (let i = 0; i < WALK.length; i++) {
    const a = WALK[i]!, b = WALK[(i + 1) % WALK.length]!
    if (i < 6 || i === WALK.length - 1) continue // seulement le côté chaussée (retour du contour)
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)
    for (let k = 0; k < steps; k++) {
      const p: P = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps], q: P = [a[0] + (b[0] - a[0]) * (k + 1) / steps, a[1] + (b[1] - a[1]) * (k + 1) / steps]
      const v = [[p[0], y(p[0], p[1], 0), p[1]], [q[0], y(q[0], q[1], 0), q[1]], [q[0], y(q[0], q[1], WALK_H), q[1]], [p[0], y(p[0], p[1], WALK_H), p[1]]]
      push('bordure', [v[0]!, v[1]!, v[2]!, v[0]!, v[2]!, v[3]!, v[0]!, v[2]!, v[1]!, v[0]!, v[3]!, v[2]!])
    }
  }
  // places en épi : un trait entre deux voitures voisines, et le trait du fond
  for (const b of BLOCKS) {
    const l = layout(b), h = b.depth + 0.2
    for (let i = 0; i <= l.n; i++) {
      const s = -0.5 // les traits sont entre les centres de place
      band(l.at(i + s, -h), l.at(i + s, h), 0.08)
    }
    band(l.at(-0.5, -h), l.at(l.n - 0.5, -h), 0.08)
    band(l.at(-0.5, h), l.at(l.n - 0.5, h), 0.08)
  }
  // couronne de pots (photo aérienne) autour d'un petit massif rond
  fill('herbe', Array.from({ length: 16 }, (_, i): P => [RING_C[0] + Math.cos(i * Math.PI / 8) * 1.1, RING_C[1] + Math.sin(i * Math.PI / 8) * 1.1]), 0.05)
  for (const [x, z] of POTS) {
    mesh.discs.push([x, y(x, z, 0.12), z, 0.36, 0.22, 0.36, 0, '#8d8f8b'])
    mesh.discs.push([x, y(x, z, 0.27), z, 0.3, 0.04, 0.3, 0, '#3a6a30'])
  }
  // tente blanche de la terrasse : toit à deux pans en trois dalles, quatre mâts, quelques tables dessous
  {
    const { c, w, d, turn } = TERRACE, cs = Math.cos(turn), sn = Math.sin(turn)
    const local = (u: number, v: number): P => [c[0] + cs * u - sn * v, c[1] + sn * u + cs * v]
    const roof = (dv: number, up: number) => box(c[0], c[1], up, w, 0.1, dv, '#f4f3ee', -turn)
    roof(d, 2.5); roof(d * 0.68, 2.68); roof(d * 0.34, 2.84)
    for (const sgn of [-1, 1]) box(...local(0, sgn * d / 2), 2.38, w, 0.34, 0.04, '#e9e7df', -turn) // retombées
    for (const [x, z] of FENCE_POSTS) box(x, z, 1.25, 0.08, 2.5, 0.08, '#c9c9c4')
    for (const [u, v] of [[-1.4, -0.9], [1.2, -0.8], [-0.6, 1.0], [1.5, 0.9]] as const) {
      const [x, z] = local(u, v)
      box(x, z, 0.38, 0.6, 0.04, 0.6, '#6b4a2f'); box(x, z, 0.2, 0.05, 0.4, 0.05, '#2b2f33')
    }
  }
}
