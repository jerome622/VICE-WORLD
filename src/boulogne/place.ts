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
export const PLACE: P[] = [[602.7, 9.6], [614.6, 13.9], [606, 28.2], [614, 41], [624, 54], [630, 64], [637, 78], [641.5, 88], [633, 89], [622.3, 81.6], [614, 76.1], [585.4, 57.7], [579.8, 54], [581.5, 51.5], [598.3, 31.5], [596.1, 24.8]]
// jardin du beffroi (Street View 2020 et 2025, satellite Google) : massif fleuri derrière une grille de fer noir, entre la place et la tour ; limites ESTIMÉES à environ 1 m
const RAIL_A: P = [634.2, 68.6], RAIL_B: P = [642, 80.6]
export const GARDEN: P[] = [RAIL_A, RAIL_B, [644.3, 78.4], [641.9, 73.5], [639.6, 67.2], [636.8, 64.6]]
// trottoir large de dalles entre la place et la grille (Street View : grandes dalles gris-rose devant le jardin)
export const SIDE: P[] = [[630, 64], [636.8, 64.6], RAIL_A, RAIL_B, [641.5, 88], [637, 78]]
export const inPlace = (id: string, x: number, z: number) => placeOn(id) && (inRing(PLACE, x, z) || inRing(SIDE, x, z) || inRing(GARDEN, x, z))
// la place et ses abords : sert à teinter les trottoirs automatiques voisins comme ceux de la place
// rue Saint-Jean (axe relevé dans les données, 3 m de chaussée) : trottoirs en dalles rose-brun
const SJ: P[] = [[647, -41], [615, 1], [612, 6], [603, 30]]
export function saintJean(id: string, x: number, z: number) {
  if (!placeOn(id) || z > 40) return false
  for (let i = 0; i + 1 < SJ.length; i++) {
    const [ax, az] = SJ[i]!, [bx, bz] = SJ[i + 1]!, dx = bx - ax, dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    if (Math.hypot(x - ax - t * dx, z - az - t * dz) < 7) return true
  }
  return false
}
export const placeNear = (id: string, x: number, z: number) => placeOn(id) && Math.hypot(x - 612, z - 50) < 48

// trottoir de l'est, le long des façades (surélevé de 10 cm, ESTIMÉ ; largeur 2,2 m d'après Street View 2025) : bord est du contour décalé vers l'intérieur
const EAST: P[] = [[606, 28.2], [614, 41], [624, 54], [630, 64], [637, 78], [641.5, 88]]
const WALK_W = 2.2
const WALK: P[] = [...EAST, ...EAST.map((p, k): P => {
  const a = EAST[Math.max(0, k - 1)]!, b = EAST[Math.min(EAST.length - 1, k + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [p[0] - (b[1] - a[1]) / l * WALK_W, p[1] + (b[0] - a[0]) / l * WALK_W]
}).reverse()]
const WALK_H = 0.1
export const GARDEN_H = 0.16
export const placeRaised = (x: number, z: number) => inRing(GARDEN, x, z) ? GARDEN_H : inRing(WALK, x, z) || inRing(SIDE, x, z) ? WALK_H : 0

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
      let [x, z] = l.at(i, side * (b.depth / 2 + 0.1))
      // le jeu choisit le modèle d'après la position (indice 4 = utilitaire, trop large pour une place) : léger décalage pour en prendre un autre
      for (let t = 0; t < 4 && Math.abs(Math.round(x * 7 + z * 3)) % 12 === 4; t++) x += 0.15
      // voitures garées en avant : le nez vers la ligne médiane, les feux arrière côté allée (Street View)
      cars.push({ x, y: surfaceAt(sector, x, z), z, angle: Math.atan2(l.az * side, -l.ax * side), color: COLORS[Math.floor(hash(i, side + k * 7) * COLORS.length)]! })
    }
  })
  const obstacles: Array<[number, number, number]> = []
  for (const [x, z] of POTS) obstacles.push([x, z, 0.45])
  for (const [x, z] of FENCE_POSTS) obstacles.push([x, z, 0.08])
  for (const [a, b] of RAILS) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9); for (let i = 0; i <= n; i++) obstacles.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0.14]) }
  for (const [x, z] of TUBS) obstacles.push([x, z, 0.55])
  return { cars, obstacles }
}

// couronne de dix pots sombres sur la photo aérienne (centre 628,8 ; 79,3, rayon 3,2 m) : pots ou bornes, nature ESTIMÉE
const RING_C: P = [628.8, 79.3]
const POTS: P[] = Array.from({ length: 10 }, (_, i) => [RING_C[0] + Math.cos(i * Math.PI / 5) * 3.2, RING_C[1] + Math.sin(i * Math.PI / 5) * 3.2] as P)
// terrasse : grande tente blanche à deux pans vue sur la photo aérienne IGN 2021 (environ 4 × 5 m, faîtage le long des façades) ; deux ombrelles rondes sur la photo 5.
// Absente sur Street View de juin 2025 : terrasse saisonnière, emplacement et dimensions ESTIMÉS.
const TERRACE = { c: [618.6, 55.8] as P, w: 5.2, d: 4.2, turn: 1.01 }
// grille du jardin : côté place, extrémités nord et sud ; le côté est s'appuie sur la tour et la mairie
const RAILS: Array<[P, P]> = [[GARDEN[0]!, GARDEN[1]!], [GARDEN[1]!, GARDEN[2]!], [GARDEN[5]!, GARDEN[0]!], [GARDEN[4]!, GARDEN[5]!]]
// grands bacs verts à hortensias roses, côté pavés (Street View 2020) : deux, positions ESTIMÉES
const TUBS: P[] = [[633.3, 66.6], [640.2, 82.6]]
const FENCE_POSTS: P[] = (() => {
  const { c, w, d, turn } = TERRACE, out: P[] = []
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as const) out.push([c[0] + Math.cos(turn) * u - Math.sin(turn) * v, c[1] + Math.sin(turn) * u + Math.cos(turn) * v])
  return out
})()

// contour élargi de d mètres (pointes limitées) : les trottoirs automatiques s'arrêtent par tranches de 1,25 m, il reste des triangles de terrain nu entre eux et le contour droit
function grow(ring: P[], d: number): P[] {
  const area = ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]!; return a + p[0] * q[1] - q[0] * p[1] }, 0), sgn = area > 0 ? 1 : -1
  return ring.map((v, i) => {
    const a = ring[(i + ring.length - 1) % ring.length]!, b = ring[(i + 1) % ring.length]!
    const n = (p: P, q: P): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [sgn * (q[1] - p[1]) / l, -sgn * (q[0] - p[0]) / l] }
    const n1 = n(a, v), n2 = n(v, b), mx = n1[0] + n2[0], mz = n1[1] + n2[1], ml = Math.hypot(mx, mz) || 1, cos = Math.max(0.5, (n1[0] * mx + n1[1] * mz) / ml)
    return [v[0] + mx / ml * d / cos, v[1] + mz / ml * d / cos]
  })
}

export function placeMesh(mesh: Mesh, sector: Sector, road: number) {
  const y = (x: number, z: number, lift: number) => surfaceAt(sector, x, z) + road + lift
  // pavés de granit gris-mauve chaud (Street View 2025) : la texture de base est plus orangée
  const TINT: Record<string, number[]> = { pave_lille: [0.93, 0.86, 0.85] }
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
  fill('pave_lille', grow(PLACE, 1.4), -0.012) // comble les triangles nus aux bouts des trottoirs automatiques ; reste sous les tronçons de rue existants
  // trottoir de l'est : dalles surélevées, bordure en pierre sur le côté chaussée
  fill('trottoir_chaud', WALK, WALK_H)
  // premier tronçon, au débouché de la rue Saint-Jean : même dalles rose-brun que la rue (Street View, coin du 2 rue Saint-Jean)
  fill('trottoir_brique', [WALK[0]!, WALK[1]!, WALK[WALK.length - 2]!, WALK[WALK.length - 1]!], WALK_H + 0.003)
  fill('trottoir_chaud', SIDE, WALK_H)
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
    ;(mesh.rounds ??= []).push([x, y(x, z, 0.28), z, 0.7, 0.55, 0.7, 0, '#8d8f8b']) // pot de pierre
    ;(mesh.blobs ??= []).push([x, y(x, z, 0.78), z, 0.75, 0.55, 0.75, 0, '#3a6a30']) // arbuste dedans
  }
  // jardin du beffroi : pelouse et massifs de plantes mêlées (vert, rose, orange, jaune, violet, blanc), bordure basse, grille de fer noir
  {
    const lift = GARDEN_H
    fill('herbe', GARDEN, lift)
    GARDEN.forEach((a, i) => {
      const b = GARDEN[(i + 1) % GARDEN.length]!, steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) || 1
      for (let k = 0; k < steps; k++) {
        const p: P = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps], q: P = [a[0] + (b[0] - a[0]) * (k + 1) / steps, a[1] + (b[1] - a[1]) * (k + 1) / steps]
        const v = [[p[0], y(p[0], p[1], WALK_H), p[1]], [q[0], y(q[0], q[1], WALK_H), q[1]], [q[0], y(q[0], q[1], lift), q[1]], [p[0], y(p[0], p[1], lift), p[1]]]
        push('bordure', [v[0]!, v[1]!, v[2]!, v[0]!, v[2]!, v[3]!, v[0]!, v[2]!, v[1]!, v[0]!, v[3]!, v[2]!])
      }
    })
    // volumes végétaux : touffes de feuillage (ellipsoïdes verts) surmontées de têtes de fleurs groupées par plages de couleur, comme les massifs de Street View
    const blob = (x: number, z: number, up: number, w: number, h: number, d: number, tone: string) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, d, 0, tone])
    const GREEN = ['#4a7436', '#3d6a2f', '#5f8a40', '#34602c', '#6f9448', '#56803a'], BLOOM = ['#b8607e', '#cf8a4a', '#d9bf5a', '#7e5a8a', '#dcd8cf', '#a8454f']
    const minx = Math.min(...GARDEN.map((q) => q[0])), maxx = Math.max(...GARDEN.map((q) => q[0])), minz = Math.min(...GARDEN.map((q) => q[1])), maxz = Math.max(...GARDEN.map((q) => q[1]))
    const railDist = (x: number, z: number) => Math.min(...RAILS.map(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }))
    let n = 0
    for (let gx = minx; gx < maxx; gx += 0.42) for (let gz = minz; gz < maxz; gz += 0.42) {
      const x = gx + (hash(gx, gz) - 0.5) * 0.3, z = gz + (hash(gz, gx + 3) - 0.5) * 0.3
      if (!inRing(GARDEN, x, z) || railDist(x, z) < 0.5 || Math.hypot(x - 645.3, z - 72) < 3.7) continue
      const d = railDist(x, z), r = hash(x * 3, z * 5)
      if (d < 1.3 && r < 0.55) continue // bande de pelouse le long de la grille
      const mound = 0.5 + 0.5 * Math.sin(x * 0.9) * Math.cos(z * 0.8) // buttes lentes : le massif n'est pas plat
      const h = 0.28 + mound * 0.4 + hash(x, z * 2) * 0.2 + (d > 3 ? 0.25 : 0), w = 0.5 + hash(x + 1, z) * 0.45
      blob(x, z, lift + h * 0.4, w, h, w, GREEN[n++ % GREEN.length]!)
      if (r > 0.45) { // têtes de fleurs : plages de couleur
        const zone = Math.floor(((Math.sin(x * 0.55 + 1) + Math.cos(z * 0.5)) * 0.25 + 0.5 + hash(x, z + 5) * 0.2) * BLOOM.length) % BLOOM.length
        const heads = 1 + Math.floor(hash(z, x) * 3)
        for (let k = 0; k < heads; k++) { const s2 = 0.2 + hash(x + k, z) * 0.16; blob(x + (hash(x, z + k) - 0.5) * w * 0.7, z + (hash(z, x + k) - 0.5) * w * 0.7, lift + h * 0.85 + hash(k, x) * 0.12, s2, s2 * 0.8, s2, BLOOM[zone]!) }
      }
    }
    // arbustes plus hauts contre la tour (feuillage dense, deux tons)
    for (const [x, z, h] of [[641.2, 70.2, 1.5], [640.4, 74.8, 1.3], [642.6, 77.2, 1.2], [639.2, 68.4, 1.1]] as const) { blob(x, z, lift + h * 0.45, 1.2, h, 1.2, '#2f5a2a'); blob(x + 0.3, z - 0.2, lift + h * 0.6, 0.8, h * 0.8, 0.8, '#3d6a2f') }
    // grille : poteaux tous les 1,6 m, deux lisses, barreaux tous les 12 cm
    for (const [a, b] of RAILS) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2
      box(mx, mz, lift + 1.0, len, 0.04, 0.05, '#1d1f21', ang); box(mx, mz, lift + 0.15, len, 0.04, 0.05, '#1d1f21', ang)
      const nb = Math.round(len / 0.14)
      for (let i = 0; i <= nb; i++) { const f = i / nb; box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, lift + 0.52, 0.018, 0.98, 0.018, '#1d1f21') }
      for (let i = 0; i <= Math.round(len / 1.6); i++) { const f = i / Math.round(len / 1.6); box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, lift + 0.56, 0.07, 1.12, 0.07, '#1d1f21') }
    }
    // bacs verts à hortensias
    for (const [x, z] of TUBS) {
      box(x, z, WALK_H + 0.35, 0.85, 0.7, 0.85, '#27402f')
      blob(x, z, WALK_H + 0.95, 1.15, 0.7, 1.15, '#3f6a38') // dôme de feuilles
      for (let k = 0; k < 11; k++) { const a = hash(x, k) * 6.28, rr = 0.1 + hash(k, z) * 0.42, sz = 0.3 + hash(x + k, z) * 0.16; blob(x + Math.cos(a) * rr, z + Math.sin(a) * rr, WALK_H + 1.1 + (0.5 - rr) * 0.45 + hash(k, x) * 0.1, sz, sz * 0.8, sz, ['#c9789a', '#d98aa8', '#b96a8c'][k % 3]!) } // inflorescences roses
    }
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

// Détails de la rue Saint-Jean : voitures le long du bord est (Street View juin 2025, trois points de vue), potelets devant le coin crème
// du 2 rue Saint-Jean et lanternes à bras sur les façades de pierre de l'ouest. Présence CONFIRMÉE, positions exactes ESTIMÉES.
export function saintJeanDetails(sector: Sector) {
  const cars: Array<{ x: number; y: number; z: number; angle: number; color: string }> = []
  const obstacles: Array<[number, number, number]> = []
  const boxes: Array<[number, number, number, number, number, number, number, string]> = []
  const [ax, az] = SJ[1]!, [bx, bz] = SJ[0]!, len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len
  const nx = -dz, nz = dx // vers l'est (côté des voitures sur les photos)
  const sgn = nx > 0 ? 1 : -1
  const on = (t: number, off: number): P => [ax + dx * t + nx * sgn * off, az + dz * t + nz * sgn * off]
  const palette = ['#2c2f33', '#b9bcc0', '#2f5d9c', '#e8e9ea', '#8a1f2b', '#5b6168']
  ;[6, 13.5, 21, 30, 38.5, 46].forEach((t, k) => {
    let [x, z] = on(t, 1.2)
    for (let u = 0; u < 30 && Math.abs(Math.round(x * 7 + z * 3)) % 12 === 4; u++) { x += dx * 0.1; z += dz * 0.1 } // le modèle 4 est un utilitaire : trop large pour le bord de la rue
    cars.push({ x, y: surfaceAt(sector, x, z), z, angle: Math.atan2(dz, dx) + Math.PI / 2, color: palette[k % palette.length]! })
    obstacles.push([x, z, 1.2])
  })
  // potelets (hauteur 0,9 m) au bord du trottoir devant le coin crème
  for (const [x, z] of [[607.2, 24.6], [606.4, 27.1], [608.0, 22.0]] as P[]) {
    boxes.push([x, surfaceAt(sector, x, z) + 0.5, z, 0.14, 0.9, 0.14, 0, '#1d1f22'])
    obstacles.push([x, z, 0.12])
  }
  // lanternes à bras : bras de fer et lanterne sombre, à 4,6 m, perpendiculaires à la façade ouest
  for (const t of [18, 36]) {
    const [x, z] = on(t, -2.9), y0 = surfaceAt(sector, x, z) + 4.6, turn = Math.atan2(dx, dz)
    boxes.push([x - nx * sgn * 0.3, y0, z - nz * sgn * 0.3, 0.05, 0.05, 0.7, turn + Math.PI / 2, '#222426'])
    boxes.push([x + nx * sgn * 0.05, y0 - 0.2, z + nz * sgn * 0.05, 0.3, 0.45, 0.3, turn, '#26282b'])
  }
  return { cars, obstacles, boxes }
}
