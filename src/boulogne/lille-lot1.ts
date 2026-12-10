// Rue de la photo 22 (rue de Lille) : façades reconstruites à la main d'après les photos 9 (2010) et 22 (2013),
// voir docs/facades-lille. Disposition relevée sur photo, dimensions estimées. &lot1=non : sans ce lot ; &lille=non : sans tout le pilote.
import * as THREE from 'three'
import { heightAt, surfaceAt } from './data.ts'
import { emptyMesh, surfaceOf, type Box, type Context, type Mesh } from './batiments.ts'
import { drape } from './sol.ts'
import { parvis196 } from './facades-rendu.ts'

const SECTOR = '1204_14141'
// Lumière d'ombre de la rue : le ciel du jeu teinte tout en bleu. Pour ces matières seulement, la lumière
// ambiante est ramenée vers un gris légèrement chaud (couleur des matériaux et soleil inchangés).
const shades = new WeakMap<THREE.Material, THREE.Material>()
export function shade<T extends THREE.Material>(material: T): T {
  if (typeof location !== 'undefined' && location.search.includes('lumiere=non')) return material
  let m = shades.get(material) as T | undefined
  if (!m) {
    shades.set(material, m = material.clone() as T)
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `
        irradiance = mix(irradiance, vec3(dot(irradiance, vec3(0.2126, 0.7152, 0.0722))) * vec3(1.09, 1.0, 0.88), 0.92) * 1.3;
        iblIrradiance = mix(iblIrradiance, vec3(dot(iblIrradiance, vec3(0.2126, 0.7152, 0.0722))) * vec3(1.09, 1.0, 0.88), 0.92) * 1.3;
        #include <lights_fragment_end>`)
    }
    m.customProgramCacheKey = () => 'ombre22'
  }
  return m
}

export const LOT1 = [161, 184, 194, 196, 521]
export const lot1On = (sector: string, index: number) => sector === SECTOR && LOT1.includes(index) && !(typeof location !== 'undefined' && /(lille|lot1)=non/.test(location.search))

type P = { x: number; y: number }
const colour = new THREE.Color()
// quadrilatère (a, b en bas, c, d en haut) ; uv en mètres
function face(mesh: Mesh, name: string, corners: Array<[P, number, number]>, tint: string, light = 1) {
  const s = surfaceOf(mesh, name)
  colour.set(tint).multiplyScalar(light)
  for (const i of [0, 1, 2, 0, 2, 3]) {
    const [q, y, u] = corners[i]!
    s.positions.push(q.x, y, q.y)
    s.uvs.push(u, y)
    s.colors.push(colour.r, colour.g, colour.b)
  }
}

// repère d'une arête : u depuis son début, `out` vers l'extérieur
export function edge(from: P, to: P) {
  const length = Math.hypot(to.x - from.x, to.y - from.y), dx = (to.x - from.x) / length, dz = (to.y - from.y) / length
  return { from, to, length, angle: Math.atan2(-dz, dx), at: (u: number, out: number) => ({ x: from.x + dx * u + dz * out, y: from.y + dz * u - dx * out }) }
}
type Edge = ReturnType<typeof edge>
export const putter = (e: Edge) => (list: Box[], u: number, y: number, out: number, w: number, h: number, d: number, tone: string) => { const q = e.at(u, out); list.push([q.x, y, q.y, w, h, d, e.angle, tone]) }

type Win = { w: number; low: number; high: number; arch?: boolean; surround?: string; panes?: number }
// fenêtre blanche à petits carreaux, rideaux, encadrement de pierre et appui
export function window_(mesh: Mesh, e: Edge, u: number, ground: number, o: Win) {
  const add = putter(e), h = o.high - o.low, y = ground + o.low + h / 2, stone = o.surround ?? '#c2b394'
  add(mesh.glass, u, y, 0.02, o.w, h, 0.02, '#ffffff')
  for (const s of [-1, 1]) add(mesh.boxes, u + s * o.w * 0.34, y, 0.035, o.w * 0.2, h * 0.94, 0.01, '#bdb9ad') // rideaux
  for (const s of [-o.w / 2, 0, o.w / 2]) add(mesh.boxes, u + s, y, 0.04, s ? 0.035 : 0.045, h, 0.03, '#d6d4ca')
  for (let k = 0; k <= (o.panes ?? 4); k++) add(mesh.boxes, u, y - h / 2 + h * k / (o.panes ?? 4), 0.037, o.w, k && k < (o.panes ?? 4) ? 0.018 : 0.035, 0.025, '#d6d4ca')
  for (const s of [-1, 1]) add(mesh.boxes, u + s * (o.w / 2 + 0.05), y, 0.025, 0.09, h + 0.06, 0.05, stone)
  add(mesh.boxes, u, y - h / 2 - 0.05, 0.06, o.w + 0.22, 0.08, 0.12, stone)
  if (!o.arch) add(mesh.boxes, u, y + h / 2 + 0.07, 0.03, o.w + 0.19, 0.13, 0.06, stone)
  else { // arc surbaissé lisse : claveaux de pierre et imposte vitrée
    const R = o.w / 2, top = ground + o.high, arc = (r: number, k: number): [number, number] => { const a = Math.PI * (1 - k / 10); return [u + Math.cos(a) * r, top + Math.sin(a) * 0.22 * r / R] }
    for (let k = 0; k < 10; k++) {
      panel(mesh, e, 'enduit_vieux', [arc(R + 0.14, k), arc(R + 0.14, k + 1), arc(R, k + 1), arc(R, k)], 0.07, stone)
      panel(mesh, e, 'plat', [[u, top], arc(R, k), arc(R, k + 1), [u, top]], 0.03, '#39434f')
    }
  }
}

// quadrilatère (u, altitude) posé devant une façade ; `outs` permet de l'incliner
export function panel(mesh: Mesh, e: Edge, name: string, pts: Array<[number, number]>, out: number | number[], tint: string, light = 1) {
  const s = surfaceOf(mesh, name)
  colour.set(tint).multiplyScalar(light)
  for (const i of [0, 1, 2, 0, 2, 3]) {
    const [u, y] = pts[i]!, q = e.at(u, typeof out === 'number' ? out : out[i]!)
    s.positions.push(q.x, y, q.y)
    s.uvs.push(u, y)
    s.colors.push(colour.r, colour.g, colour.b)
  }
}

function walls(mesh: Mesh, ring: P[], bottom: number, eave: number, ground: number, name: string, tint: string, light = 1.35, hole?: { e: Edge; top: number }) {
  const s = surfaceOf(mesh, name)
  let u = 0
  ring.forEach((from, i) => {
    const to = ring[(i + 1) % ring.length]!, length = Math.hypot(to.x - from.x, to.y - from.y), first = s.positions.length
    // façade percée : soubassement et mur au-dessus de la vitrine, rien entre les deux
    const open = hole && Math.hypot(from.x - hole.e.from.x, from.y - hole.e.from.y) < 0.6 && Math.hypot(to.x - hole.e.to.x, to.y - hole.e.to.y) < 0.6
    for (const [y0, y1] of open ? [[bottom, ground + 0.05], [ground + hole.top, eave]] : [[bottom, eave]]) face(mesh, name, [[from, y0!, u], [to, y0!, u + length], [to, y1!, u + length], [from, y1!, u]], tint, light)
    for (let k = 1; k < s.uvs.length - first / 3 * 2; k += 2) s.uvs[first / 3 * 2 + k]! -= ground // texture calée sur le pied du mur
    u += length
  })
}

// contour rentré de d mètres (emprise convexe ou presque) : pour les pans de toit
function inset(ring: P[], d: number): P[] {
  const c = ring.reduce((s, q) => ({ x: s.x + q.x / ring.length, y: s.y + q.y / ring.length }), { x: 0, y: 0 })
  return ring.map((q) => { const l = Math.hypot(q.x - c.x, q.y - c.y) || 1, k = Math.max(0.2, 1 - d / l); return { x: c.x + (q.x - c.x) * k, y: c.y + (q.y - c.y) * k } })
}

function roof(mesh: Mesh, ring: P[], low: number, high: number, run: number, tint: string) {
  const top = inset(ring, run)
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length
    face(mesh, 'ardoise', [[a, low, 0], [ring[j]!, low, 4], [top[j]!, high, 4], [top[i]!, high, 0]], tint)
  })
  const c = top.reduce((s, q) => ({ x: s.x + q.x / top.length, y: s.y + q.y / top.length }), { x: 0, y: 0 })
  top.forEach((a, i) => face(mesh, 'ardoise', [[a, high, 0], [top[(i + 1) % top.length]!, high, 3], [c, high + 0.8, 3], [c, high + 0.8, 0]], tint))
}

export function dormer(mesh: Mesh, e: Edge, u: number, y: number, stone: string) {
  const add = putter(e)
  add(mesh.boxes, u, y + 1.15, -0.55, 1.45, 2.3, 0.9, '#8f877a')
  add(mesh.boxes, u, y + 2.4, -0.5, 1.7, 0.2, 1.1, '#3f454e')
  add(mesh.glass, u, y + 1.15, -0.08, 0.85, 1.6, 0.02, '#ffffff')
  for (const s of [-0.45, 0, 0.45]) add(mesh.boxes, u + s, y + 1.15, -0.06, 0.07, 1.65, 0.04, '#ecebe4')
  for (const k of [0.35, 0.9, 1.45, 1.95]) add(mesh.boxes, u, y + k, -0.065, 0.9, 0.045, 0.03, '#ecebe4')
  for (const s of [-0.6, 0.6]) add(mesh.boxes, u + s, y + 1.15, -0.07, 0.2, 2.15, 0.08, stone)
}

export function chimney(mesh: Mesh, x: number, y: number, z: number, angle: number) {
  mesh.boxes.push([x, y + 0.9, z, 1.3, 1.8, 0.6, angle, '#8d7a5e'], [x, y + 1.85, z, 1.45, 0.14, 0.75, angle, '#6f675a'])
  for (const s of [-0.4, 0, 0.4]) mesh.boxes.push([x + Math.cos(angle) * s, y + 2.15, z - Math.sin(angle) * s, 0.22, 0.45, 0.22, angle, '#a05c40'])
}

// immeuble d'angle : arêtes de l'emprise IGN. 4 = grande face (5 travées, porte au milieu), 3 = pan coupé, 2 = face droite (3 travées)
function corner(mesh: Mesh, ring: P[], base: number, ground: number, near: boolean) {
  const eave = base + 14.2, mansard = base + 17.8, stone = '#bfb298', white = '#d9d8d2'
  walls(mesh, ring, ground - 1.2, eave, ground, 'moellon', '#ada38c')
  roof(mesh, ring, eave, mansard, 1.3, '#aab0bd')
  if (!near) return
  const bays: Record<number, number> = { 0: 2, 1: 4, 2: 3, 3: 1, 4: 5, 5: 3 } // 0, 1 et 5 : faces non photographiées (estimées)
  ring.forEach((from, i) => {
    const e = edge(from, ring[(i + 1) % ring.length]!), add = putter(e), n = bays[i]!
    // corniche, bandeaux entre étages, soubassement
    add(mesh.boxes, e.length / 2, eave - 0.05, 0.18, e.length + 0.3, 0.35, 0.36, stone)
    add(mesh.boxes, e.length / 2, eave - 0.35, 0.09, e.length + 0.15, 0.2, 0.18, '#a8987a')
    for (const y of [5.2, 9.8]) add(mesh.boxes, e.length / 2, base + y, 0.08, e.length + 0.12, 0.24, 0.16, stone)
    add(mesh.boxes, e.length / 2, ground + 0.3, 0.06, e.length + 0.1, 0.9, 0.12, '#9d9076')
    // chaînages d'angle en pierre claire, en harpe
    if (i === 3 || i === 2 || i === 4) for (const end of i === 3 ? [0, 1] : [i === 4 ? 0 : 1]) for (let y = ground + 0.9, k = 0; y < eave - 0.6; y += 0.44, k++) {
      const w = k % 2 ? 0.45 : 0.75
      add(mesh.boxes, end ? e.length - w / 2 : w / 2, y, 0.05, w, 0.4, 0.1, stone)
    }
    for (let bay = 0; bay < n; bay++) {
      const u = e.length * (bay + 0.5) / n, w = i === 3 ? 1.55 : 1.2
      window_(mesh, e, u, base, { w, low: 5.9, high: 9, surround: stone })
      window_(mesh, e, u, base, { w, low: 10.4, high: 13.2, surround: stone })
      dormer(mesh, e, u, base + 14.45, stone)
      if (i === 4 && bay === 2) { // porte verte à fronton
        add(mesh.boxes, u, ground + 1.75, 0.04, 1.4, 3.5, 0.08, '#23463a')
        for (const s of [-0.95, 0.95]) add(mesh.boxes, u + s, ground + 1.85, 0.1, 0.4, 3.7, 0.2, stone)
        add(mesh.boxes, u, ground + 3.85, 0.14, 2.4, 0.3, 0.28, stone)
        for (const [k, wide] of [[0, 2.1], [1, 1.4], [2, 0.7]] as const) add(mesh.boxes, u, ground + 4.1 + k * 0.2, 0.12, wide, 0.2, 0.22, stone)
        continue
      }
      window_(mesh, e, u, base, { w, low: 1.2, high: 4.4, surround: stone, panes: 5 })
      // volets blancs du rez-de-chaussée : fermés sur la première travée de la face droite (photo 9)
      const closed = i === 2 && bay === 2
      for (const s of [-1, 1]) {
        const su = closed ? u + s * w / 4 : u + s * (w / 2 + 0.27 + w / 4)
        add(mesh.boxes, su, base + 2.8, 0.13, w / 2 - 0.02, 3.25, 0.05, white)
        for (const k of [-1.3, 1.3]) add(mesh.boxes, su, base + 2.8 + k, 0.165, w / 2 - 0.08, 0.1, 0.02, '#b9b8b2')
      }
    }
    // descentes d'eau
    if (i === 2 || i === 4) add(mesh.boxes, i === 2 ? e.length - 0.9 : e.length * 0.8, (ground + eave) / 2, 0.2, 0.12, eave - ground, 0.12, '#59616a')
  })
  const along = edge(ring[4]!, ring[5]!)
  for (const t of [0.15, 0.55, 0.92]) { const q = along.at(along.length * t, -3); chimney(mesh, q.x, mansard - 0.2, q.y, along.angle) }
}

// façade sur rue : début et fin vus de la rue (emprise IGN), calés sur la photo 22
const FRONT: Record<number, [number, number, number, number]> = {
  196: [765.5, 6.1, 761.4, 11.4], 194: [761.4, 11.4, 758.5, 15.2], 161: [760.6, 22.9, 766.1, 15.4],
}
const front = (index: number) => { const [ax, ay, bx, by] = FRONT[index]!; return edge({ x: ax, y: ay }, { x: bx, y: by }) }
const groundAt = (context: Context, e: Edge) => { const q = e.at(e.length / 2, 0.5); return heightAt(context.sector, q.x, q.y) }

// stores en toile : [façade, de, à (null = bout de façade), haut, avancée, teinte]
const AWNINGS: Array<[number, number, number | null, number, number, string]> = [
  [196, 0.2, null, 3.2, 1.45, '#d99a24'], [194, 0.05, null, 3.45, 1.55, '#d99a24'], [161, 2.1, null, 3.4, 0.85, '#7a5a44'],
]
// pan incliné et lambrequin festonné, un peu lumineux : la toile laisse passer le jour par-dessous
function awning(e: Edge, ground: number, from: number, to: number, top: number, depth: number, tint: string) {
  const pts: number[] = [], low = ground + top - 0.55
  const quad = (q: Array<[number, number, number]>) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [u, y, out] = q[i]!, v = e.at(u, out); pts.push(v.x, y, v.y) } }
  quad([[from, ground + top, 0.08], [to, ground + top, 0.08], [to, low, depth], [from, low, depth]])
  quad([[from, low, depth], [to, low, depth], [to, low - 0.24, depth], [from, low - 0.24, depth]])
  for (let u = from; u < to - 0.05; u += 0.22) quad([[u, low - 0.24, depth], [u + 0.22, low - 0.24, depth], [u + 0.15, low - 0.31, depth], [u + 0.07, low - 0.31, depth]])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  g.computeVertexNormals()
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: tint, roughness: 0.9, side: THREE.DoubleSide, emissive: tint, emissiveIntensity: 0.22 }))
}

// devanture en bois : allège, imposte, montants et porte (intérieur et vitre : voir lot1Signs)
function shopfront(mesh: Mesh, e: Edge, ground: number, wood: string, height: number, door: number) {
  const add = putter(e), mid = e.length / 2, w = e.length - 0.16
  for (const [a, b] of [[0.08, door - 0.55], [door + 0.55, e.length - 0.08]]) if (b! - a! > 0.1) add(mesh.boxes, (a! + b!) / 2, ground + 0.3, 0.04, b! - a!, 0.6, 0.1, wood)
  add(mesh.boxes, mid, ground + (2.5 + height) / 2, 0.04, w, height - 2.5, 0.1, wood)
  add(mesh.boxes, mid, ground + 2.12, 0.04, w, 0.06, 0.07, wood)
  for (let u = 0.1; u <= e.length - 0.05; u += w / 4) if (Math.abs(u - door) > 0.5) add(mesh.boxes, u, ground + height / 2, 0.05, 0.09, height, 0.11, wood)
  for (const k of [-0.52, 0.52]) add(mesh.boxes, door + k, ground + 1.25, 0.06, 0.1, 2.5, 0.12, wood)
  for (const y of [0.1, 0.85]) add(mesh.boxes, door, ground + y, 0, 0.95, 0.12, 0.05, wood)
  add(mesh.boxes, door + 0.34, ground + 1.1, 0.05, 0.04, 0.22, 0.04, '#c9a84a')
  add(mesh.boxes, door, ground + 0.04, 0.2, 1.1, 0.1, 0.35, '#8d8678') // seuil
}

// terrasse de la photo 22 : [u, avancée, façade] ; sert aussi aux collisions
export const TERRACE: Array<[number, number, number]> = []
for (const [index, list] of [[194, [0.8]], [196, [0.9, 2.4, 3.9, 5.4]]] as const) for (const u of list) TERRACE.push([u, 0.65, index])

// lanterne ancienne sur console en fer
export function lantern(mesh: Mesh, e: Edge, u: number, y: number) {
  const add = putter(e)
  add(mesh.boxes, u, y, 0.3, 0.05, 0.05, 0.6, '#1d2022')
  add(mesh.boxes, u, y - 0.18, 0.18, 0.04, 0.04, 0.34, '#1d2022')
  add(mesh.boxes, u, y + 0.2, 0.62, 0.26, 0.34, 0.26, '#d9cda4')
  panel(mesh, e, 'interieur', [[u - 0.12, y + 0.05], [u + 0.12, y + 0.05], [u + 0.12, y + 0.35], [u - 0.12, y + 0.35]], 0.757, '#ffe2a0') // verre : s'allume la nuit comme les devantures
  for (const s of [-0.13, 0.13]) add(mesh.boxes, u + s, y + 0.2, 0.75, 0.035, 0.36, 0.035, '#1d2022')
  add(mesh.boxes, u, y + 0.4, 0.62, 0.36, 0.07, 0.36, '#1d2022')
  add(mesh.boxes, u, y + 0.49, 0.62, 0.16, 0.12, 0.16, '#1d2022')
}

// 196, façade blanche : 2 fenêtres par étage (1er plus hautes, cintrées), lucarne, bandeau, store. u = 0 côté basilique.
function white(mesh: Mesh, context: Context, ring: P[], near: boolean) {
  const e = front(196), g = groundAt(context, e), add = putter(e), eave = g + 11, stone = '#d3cab2'
  walls(mesh, ring, g - 1.2, eave, g, 'enduit_vieux', '#f4f1e8', 1.3, near ? { e, top: 3.5 } : undefined)
  roof(mesh, ring, eave, eave + 2.4, 2.4, '#b4b8c2')
  parvis196(mesh, ring, g, eave, near)
  if (!near) return
  add(mesh.boxes, e.length / 2, eave - 0.1, 0.14, e.length, 0.22, 0.28, '#e7e2d4')
  add(mesh.boxes, e.length / 2, eave + 0.08, 0.31, e.length, 0.1, 0.1, '#3f464d')
  add(mesh.boxes, e.length - 0.1, g + 5.5, 0.1, 0.09, 11, 0.09, '#2f353b') // descente à la limite de 194
  window_(mesh, e, 0.95, g, { w: 1.05, low: 4.7, high: 6.75, arch: true, surround: stone, panes: 4 })
  window_(mesh, e, 3.1, g, { w: 1.1, low: 4.7, high: 6.75, arch: true, surround: stone, panes: 4 })
  window_(mesh, e, 0.95, g, { w: 0.95, low: 8.2, high: 10.15, surround: stone, panes: 3 })
  window_(mesh, e, 3.1, g, { w: 0.95, low: 8.2, high: 10.15, surround: stone, panes: 3 })
  dormer(mesh, e, 2.2, eave - 0.05, '#ddd8c8')
  shopfront(mesh, e, g, '#9a5230', 3.5, 4.6)
  lantern(mesh, e, 0.25, g + 5.1)
}

// 194, façade en pierre : fenêtres cintrées, jardinières au 1er, garde-corps au 2e, store. u = 0 côté façade blanche.
function stoneHouse(mesh: Mesh, context: Context, ring: P[], near: boolean) {
  const e = front(194), g = groundAt(context, e), add = putter(e), eave = g + 10.6, stone = '#b9ae92'
  walls(mesh, ring, g - 1.2, eave, g, 'moellon', '#b3ac94', 1.4, near ? { e, top: 3.55 } : undefined)
  roof(mesh, ring, eave, eave + 2.6, 2.2, '#9ea3ad') // toit non visible : estimé
  if (!near) return
  add(mesh.boxes, e.length / 2, eave - 0.08, 0.15, e.length, 0.2, 0.3, '#8f8876')
  add(mesh.boxes, e.length / 2, eave + 0.09, 0.32, e.length, 0.1, 0.1, '#3f464d')
  for (const [i, u] of [0.62, 2.45, 4.2].entries()) { // 3e travée hors photo : estimée
    window_(mesh, e, u, g, { w: 0.9, low: 4.6, high: 6.15, arch: true, surround: stone, panes: 3 })
    window_(mesh, e, u, g, { w: 0.85, low: 7.55, high: 9.2, arch: true, surround: stone, panes: 3 })
    // jardinière claire, feuillage et fleurs
    add(mesh.boxes, u, g + 4.38, 0.24, 1.1, 0.24, 0.24, '#bcb29c')
    for (let k = -0.48, n = 0; k <= 0.5; k += 0.08, n++) add(mesh.boxes, u + k, g + 4.54 + ((n * 7) % 3) * 0.035, 0.24 + ((n * 5) % 3) * 0.03, 0.07, 0.09, 0.09, n % 4 === 1 ? '#b8323a' : n % 3 ? '#4f6b34' : '#668044')
    for (const y of [7.55, 7.98]) add(mesh.boxes, u, g + y, 0.17, 1.02, 0.035, 0.03, '#1f2225')
    for (let k = -0.48; k <= 0.5; k += 0.12) add(mesh.boxes, u + k, g + 7.75, 0.17, 0.018, 0.46, 0.018, '#1f2225')
    if (i < 2) add(mesh.boxes, u, g + 7.77, 0.18, 0.22, 0.22, 0.015, '#1f2225') // volute simplifiée
  }
  shopfront(mesh, e, g, '#a4503a', 3.55, 1.1)
}

// baies du rez-de-chaussée : [de, à, bas, haut]
const BAYS: Array<[number, number, number, number]> = [[1.6, 3.0, 0.7, 2.5], [4, 4.95, 0, 2.4], [5.4, 7.2, 0.7, 2.5], [7.7, 8.9, 0.7, 2.5]]

// 161 : immeuble de pierre de la boulangerie (Le Délice du Palais)
function bakery(mesh: Mesh, context: Context, ring: P[], height: number, near: boolean) {
  const e = front(161), g = groundAt(context, e), add = putter(e), eave = g + height, stone = '#a9a08a'
  // la façade est posée à la main (percée au rez-de-chaussée)
  ring.forEach((from, i) => {
    const f = edge(from, ring[(i + 1) % ring.length]!), mid = f.at(f.length / 2, 0)
    const onFront = Math.abs((mid.x - e.from.x) * (e.to.y - e.from.y) - (mid.y - e.from.y) * (e.to.x - e.from.x)) / e.length < 0.7
    const foot = near && onFront ? g + 3 : g - 1.4
    panel(mesh, f, 'moellon', [[0, foot], [f.length, foot], [f.length, eave], [0, eave]], 0, '#a49d8a', 1.3)
  })
  roof(mesh, ring, eave, eave + 2.6, 2.4, '#8d929c')
  if (!near) return
  // rez-de-chaussée clair autour des baies
  const wall = (a: number, b: number, y0: number, y1: number) => panel(mesh, e, 'enduit_vieux', [[a, g + y0], [b, g + y0], [b, g + y1], [a, g + y1]], 0.012, '#d8caa8', 1.2)
  let at = 0
  for (const [a, b, y0, y1] of BAYS) {
    wall(at, a, -0.3, 3)
    wall(a, b, y1, 3)
    if (y0) wall(a, b, -0.3, y0)
    for (const u of [a, b]) add(mesh.boxes, u, g + (y0 + y1) / 2, 0.04, 0.09, y1 - y0, 0.1, '#8a2f26')
    for (const y of y0 ? [y0, y1] : [y1]) add(mesh.boxes, (a + b) / 2, g + y, 0.04, b - a + 0.09, 0.09, 0.1, '#8a2f26')
    at = b
  }
  wall(at, e.length, -0.3, 3)
  add(mesh.boxes, 3.45, g + 1.5, 0.12, 0.34, 3, 0.24, '#bdb8aa') // pilier clair
  // pierre : hautes fenêtres ; seules les deux premières travées se voient sur la photo 22, le reste est répété
  add(mesh.boxes, e.length / 2, eave - 0.1, 0.14, e.length, 0.24, 0.28, stone)
  for (const u of [0.9, 2.45, 4, 5.55, 7.1, 8.55]) {
    window_(mesh, e, u, g, { w: 0.85, low: 4.2, high: 6.5, surround: stone, panes: 3 })
    window_(mesh, e, u, g, { w: 0.85, low: 7.4, high: 9.4, surround: stone, panes: 3 })
  }
  // potence de la baguette (dessin : voir lot1Signs), position mesurée sur la photo 22
  add(mesh.boxes, 6.9, g + 4.05, 0.55, 0.04, 0.04, 1.1, '#1d2022')
}

// Mur en ruine au-dessus de la maison jaune. Crête relevée sur la photo 22 dans un plan 1 m derrière la façade du 521 :
// la profondeur est estimée ; le laser IGN confirme 8 à 9 m côté boulangerie, pas le reste (docs/rue-photo22/coupole-ruine).
function ruin(mesh: Mesh, face_: Edge, g: number) {
  const crest: Array<[number, number]> = [[-1.5, 7.9], [-1.1, 8.15], [-0.5, 8.2], [0.2, 8.05], [0.8, 8.5], [1.45, 8.55], [2, 8.35], [2.65, 8.5], [3.4, 8.95], [4.3, 8.9], [5, 9.2], [5.6, 8.7], [5.9, 7.4]]
  for (let k = 0; k + 1 < crest.length; k++) {
    const [a, ha] = crest[k]!, [b, hb] = crest[k + 1]!
    for (const out of [-1, -1.45]) panel(mesh, face_, 'moellon', [[a, g + 6.3], [b, g + 6.3], [b, g + hb], [a, g + ha]], out, '#aaa493', 1.35)
    panel(mesh, face_, 'moellon', [[a, g + ha], [b, g + hb], [b, g + hb], [a, g + ha]], [-1, -1, -1.45, -1.45], '#857f70')
  }
}

// derrière l'immeuble d'angle : mur d'enclos entre le 184 et le 697 (photos 22 et 4), arbre mesuré au laser IGN
// (centre, hauteur 12 m, rayon 4 m) et potelets du trottoir (photo 4)
export const BOLLARDS: Array<[number, number]> = [[771, -3.6], [772.4, -3.85], [773.8, -4.1], [775.2, -4.35], [776.6, -4.6]]
const ENCLOS = [{ x: 783.6, y: -15.4 }, { x: 797.4, y: -27.3 }] as const
function enclosure(mesh: Mesh, context: Context, near: boolean) {
  const e = edge(ENCLOS[0], ENCLOS[1]), ground = (u: number) => { const q = e.at(u, 0); return heightAt(context.sector, q.x, q.y) }
  for (let u = 0; u < e.length - 0.1; u += 2) {
    const w = Math.min(2, e.length - u), g = ground(u + w / 2), add = putter(e)
    for (const out of [0.23, -0.23]) panel(mesh, e, 'enduit_vieux', [[u, g - 0.2], [u + w, g - 0.2], [u + w, g + 3], [u, g + 3]], out, '#9fa3a6', 1.2)
    add(mesh.boxes, u + w / 2, g + 3.05, 0, w + 0.04, 0.16, 0.6, '#c3bca8')
  }
  const gt = heightAt(context.sector, 789.8, -26)
  mesh.boxes.push([789.8, gt + 3, -26, 0.5, 6, 0.5, 0, '#4a3a2a'])
  // feuillage : petits cubes tournés, répartis dans une boule de 4 m de rayon (suite fixe)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < (near ? 520 : 90); i++) {
    const a = rnd() * Math.PI * 2, up = rnd() * 2 - 1, r = Math.cbrt(rnd()) * 4, flat = Math.sqrt(1 - up * up), size = (near ? 0.55 : 1.3) + rnd() * 0.5
    mesh.boxes.push([789.8 + Math.cos(a) * flat * r, gt + 7.8 + up * r * 1.05, -26 + Math.sin(a) * flat * r, size, size * 0.6, size, rnd() * 3, ['#33482a', '#3d5531', '#2c3f24', '#47603a'][i % 4]!])
  }
  if (!near) return
  for (const [x, z] of BOLLARDS) {
    const g = heightAt(context.sector, x, z)
    mesh.boxes.push([x, g + 0.5, z, 0.12, 1, 0.12, 0, '#23262a'], [x, g + 1.03, z, 0.18, 0.1, 0.18, 0, '#23262a'])
  }
}

// 521 : maison jaune à bow-window, sur ses deux faces sur rue (relevé photo 22 : docs/rue-photo22/geometrie)
function yellowHouse(mesh: Mesh, context: Context, ring: P[], near: boolean) {
  const faces = [edge({ x: 769.7, y: 13.1 }, { x: 769.9, y: 11 }), edge({ x: 769.9, y: 11 }, { x: 773.4, y: 6.3 })]
  const g = groundAt(context, faces[0]!), eave = g + 6.3 // mesuré au laser IGN derrière la façade (6,2 m)
  walls(mesh, ring, g - 1.2, eave, g, 'enduit_vieux', '#e6d9a4', 1.2)
  roof(mesh, ring, eave, eave + 0.2, 2, '#7f848c')
  ruin(mesh, faces[1]!, g)
  for (const [i, e] of faces.entries()) {
    const add = putter(e), mid = e.length / 2
    add(mesh.boxes, mid, g + 6.15, 0.14, e.length, 0.3, 0.28, '#d8cc98')
    add(mesh.boxes, mid, g + 6.37, 0.3, e.length, 0.12, 0.12, '#6c747a')
    if (!near) continue
    add(mesh.boxes, mid, g + 4.6, 0.09, e.length - 0.1, 1.95, 0.18, '#d9d3bd')
    const n = Math.floor((e.length - 0.2) / 0.62), step = (e.length - 0.2) / n
    for (let k = 0; k < n; k++) {
      const u = 0.1 + step * (k + 0.5)
      add(mesh.boxes, u, g + 4.6, 0.19, step - 0.12, 1.7, 0.02, '#46525c')
      for (const s of [-0.5, 0, 0.5]) add(mesh.boxes, u + s * (step - 0.08), g + 4.6, 0.21, s ? 0.07 : 0.035, 1.75, 0.03, '#e4e6e6')
      for (const y of [3.75, 4.9, 5.45]) add(mesh.boxes, u, g + y, 0.21, step - 0.07, 0.05, 0.03, '#e4e6e6')
    }
    add(mesh.boxes, mid, g + 3.5, 0.14, e.length, 0.16, 0.28, '#e3d9b4')
    if (i) continue
    // rez-de-chaussée : baie à cadre rouge, gouttière
    add(mesh.boxes, 1.05, g + 1.5, 0.03, 1.15, 1.6, 0.04, '#2b2622')
    for (const u of [0.48, 1.62]) add(mesh.boxes, u, g + 1.5, 0.06, 0.09, 1.7, 0.1, '#8a2f26')
    for (const y of [0.7, 2.3]) add(mesh.boxes, 1.05, g + y, 0.06, 1.23, 0.09, 0.1, '#8a2f26')
    add(mesh.boxes, e.length - 0.05, g + 3.1, 0.2, 0.1, 6.2, 0.1, '#5c656b')
  }
}

// 518 : pignon gris à horloge, sur la seule face de 1,3 m tournée vers la photo. Le reste du 518 garde ses murs.
export function pignon518(mesh: Mesh, context: Context, index: number, near: boolean) {
  if (index !== 518 || !lot1On(context.sector.id, 521)) return
  const own = mesh.own ??= emptyMesh()
  const e = edge({ x: 773.4, y: 6.3 }, { x: 772.4, y: 5.5 }), g = groundAt(context, e), L = e.length, grey = '#9c9a92'
  panel(own, e, 'enduit_vieux', [[0, g - 1.2], [L, g - 1.2], [L, g + 6.2], [0, g + 6.2]], 0.04, grey, 1.15)
  // le haut avance devant le débord du toit automatique du 518
  panel(own, e, 'enduit_vieux', [[0, g + 6.2], [L, g + 6.2], [L, g + 6.6], [0, g + 8.1]], 0.45, grey, 1.15)
  panel(own, e, 'enduit_vieux', [[0, g + 8.1], [0.2, g + 8.5], [0.35, g + 8.1], [0.35, g + 8.1]], 0.45, grey, 1.15)
  if (!near) return
  const add = putter(e)
  add(own.boxes, 0.62, g + 1.3, 0.06, 0.42, 0.28, 0.03, '#cfccc2') // plaque
  add(own.boxes, L - 0.1, g + 2.9, 0.12, 0.11, 5.8, 0.11, '#5c656b') // descente d'eau
  for (let k = 0; k < 6; k++) add(own.boxes, L - 0.1 - k * 0.17, g + 5.85 + k * 0.07, 0.52, 0.2, 0.11, 0.11, '#5c656b') // coude
  lantern(own, edge({ x: 772.4, y: 5.5 }, { x: 775.4, y: 2 }), 0.15, g + 4)
}

// pavé sous les rues du carrefour : cache le terrain lisse et clair entre les bandes de chaussée
function paving(target: Mesh, context: Context, index: number) {
  const mesh: Mesh = { ...target, surfaces: new Map() }
  const s = context.sector, at = (x: number, z: number): [P, number, number] => [{ x, y: z }, surfaceAt(s, x, z) + 0.035, 0]
  for (let x = 750; x < 790; x++) for (let z = -14; z < 32; z++) {
    if (Math.hypot(x + 0.5 - 768, z + 0.5 - 9) > 19 || LOT1.find((i) => { const [a, b, c, d] = context.prints[i]!.box; return x > a - 12 && x < c + 11 && z > b - 12 && z < d + 11 }) !== index) continue // chaque carreau est dessiné par un bâtiment voisin
    const q = [at(x, z), at(x + 1, z), at(x + 1, z + 1), at(x, z + 1)]
    const g = surfaceOf(mesh, 'pave_lille')
    for (const i of [0, 2, 1, 0, 3, 2]) { const [p, y] = q[i]!; g.positions.push(p.x, y, p.y); g.uvs.push(p.x, p.y); g.colors.push(1, 1, 1) }
  }
  drape(target, mesh.surfaces, context.sector)
}

// fanions bleus et jaunes tendus en biais, caniveau-grille au milieu de la rue (photo 22)
function street22(mesh: Mesh, context: Context) {
  const a = front(196).at(0.2, 0.15), b = front(161).at(2.5, 0.15), g = groundAt(context, front(196))
  const from = new THREE.Vector3(a.x, g + 6.3, a.y), to = new THREE.Vector3(b.x, g + 7.6, b.y)
  const at = (t: number) => from.clone().lerp(to, t).setY(from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * 0.35)
  const count = Math.floor(from.distanceTo(to) / 0.55), angle = Math.atan2(-(to.z - from.z), to.x - from.x)
  for (let k = 0; k < count; k++) {
    const p = at(k / count), q = at((k + 0.55) / count), tip = at((k + 0.27) / count), n = at((k + 1) / count)
    const P2 = (v: THREE.Vector3, drop = 0): [P, number, number] => [{ x: v.x, y: v.z }, v.y - drop, 0]
    face(mesh, 'enduit_vieux', [P2(p), P2(q), P2(tip, 0.45), P2(tip, 0.45)], k % 2 ? '#e8c531' : '#1d55b4', 1.2)
    mesh.boxes.push([(p.x + n.x) / 2, (p.y + n.y) / 2, (p.z + n.z) / 2, p.distanceTo(n) + 0.02, 0.012, 0.012, angle, '#2b2d30'])
  }
}

export function lot1(target: Mesh, context: Context, index: number, near: boolean) {
  const mesh = target.own ??= emptyMesh()
  const { sector } = context, b = sector.buildings[index]!, ring = context.prints[index]!.points
  const soil = Math.min(...ring.map((q) => heightAt(sector, q.x, q.y)))
  paving(mesh, context, index)
  if (index === 184) {
    corner(mesh, ring, b.base ?? soil, soil, near)
    enclosure(mesh, context, near)
    if (near) { const e = edge(ring[4]!, ring[5]!); lantern(mesh, e, 0.6, (b.base ?? soil) + 4.9) }
  } else if (index === 196) { white(mesh, context, ring, near); if (near) street22(mesh, context) }
  else if (index === 194) stoneHouse(mesh, context, ring, near)
  else if (index === 161) bakery(mesh, context, ring, b.h ?? 11, near)
  else yellowHouse(mesh, context, ring, near)
}

export const lot1Obstacles = (sector: string): Array<[number, number, number]> => !lot1On(sector, 196) ? [] : [
  ...BOLLARDS.map(([x, z]) => [x, z, 0.12] as [number, number, number]),
  ...Array.from({ length: 37 }, (_, k) => [ENCLOS[0].x + (ENCLOS[1].x - ENCLOS[0].x) * k / 36, ENCLOS[0].y + (ENCLOS[1].y - ENCLOS[0].y) * k / 36, 0.3] as [number, number, number]),
  ...TERRACE.map(([u, out, at]) => { const q = front(at).at(u, out); return [q.x, q.y, 0.45] as [number, number, number] }),
  ...[-0.5, 0, 0.5].map((k) => { const q = front(194).at(2.9 + k, 0.75); return [q.x, q.y, 0.2] as [number, number, number] }),
]

// intérieurs de commerce, vitres et mobilier de terrasse. Aucun n'est lisible sur la photo : disposition estimée.
type Item = { m: THREE.Matrix4; c: string }
function interiors(group: THREE.Group, context: Context, envMap: THREE.Texture | null) {
  const rooms: Item[] = [], panes: Item[] = [], tubes: Item[] = [], discs: Item[] = []
  const up = new THREE.Vector3(0, 1, 0)
  const box = (list: Item[], e: Edge, u: number, y: number, out: number, w: number, h: number, d: number, c: string) => {
    const q = e.at(u, out)
    list.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(q.x, y, q.y), new THREE.Quaternion().setFromAxisAngle(up, e.angle), new THREE.Vector3(w, h, d)), c })
  }
  const room = (e: Edge, g: number, from: number, to: number, kind: 'salle' | 'boulangerie') => {
    const w = to - from, mid = (from + to) / 2, put = (u: number, y: number, out: number, sx: number, sy: number, sz: number, c: string) => box(rooms, e, u, g + y, out, sx, sy, sz, c)
    put(mid, 1.5, -1.35, w, 3.1, 0.04, kind === 'salle' ? '#4a2f22' : '#8a6a45') // fond
    put(mid, 0.02, -0.68, w, 0.04, 1.35, '#2e221a')
    put(mid, 2.98, -0.68, w, 0.04, 1.35, '#3a2c22')
    for (const u of [from, to]) put(u, 1.5, -0.68, 0.04, 3.1, 1.35, '#3d2a1f')
    if (kind === 'salle') {
      for (const y of [1.55, 1.95]) { // étagères de bar et bouteilles
        put(mid, y, -1.24, w * 0.7, 0.05, 0.18, '#7a5232')
        for (let u = from + w * 0.18, n = 0; u < to - w * 0.18; u += 0.14, n++) { const c = ['#3f6b4a', '#7a4a24', '#9a9c8c', '#5a2630'][(n * 7) % 4]!; put(u, y + 0.14, -1.24, 0.07, 0.22, 0.07, c); put(u, y + 0.29, -1.24, 0.03, 0.09, 0.03, c) }
      }
      for (let u = from + 0.7; u < to - 0.4; u += 1.5) { // tables nappées, dossiers, suspensions
        put(u, 0.76, -0.6, 0.7, 0.06, 0.55, '#d9d0bd'); put(u, 0.55, -0.6, 0.64, 0.36, 0.5, '#8c3b2e'); put(u, 0.28, -0.6, 0.08, 0.55, 0.08, '#2a1d15')
        for (const k of [-0.52, 0.52]) { put(u + k, 0.46, -0.6, 0.34, 0.05, 0.36, '#6b4528'); put(u + k * 1.3, 0.75, -0.6, 0.05, 0.6, 0.34, '#6b4528') }
        for (const k of [-0.14, 0.14]) put(u + k, 0.86, -0.6, 0.06, 0.13, 0.06, '#b8c2c4')
        put(u, 2.55, -0.6, 0.01, 0.85, 0.01, '#20180f'); put(u, 2.1, -0.6, 0.26, 0.16, 0.26, '#ffd28a')
      }
    } else {
      for (const y of [0.95, 1.4, 1.85]) { // rayonnages de pains
        put(mid, y, -1.2, w - 0.15, 0.04, 0.28, '#b08a5a')
        for (let u = from + 0.2, n = 0; u < to - 0.2; u += 0.19, n++) put(u, y + 0.09, -1.18, 0.13, 0.12 + (n % 3) * 0.02, 0.18, ['#c98a3e', '#b5742f', '#d9a85c'][n % 3]!)
      }
      put(mid, 0.45, -0.4, w - 0.2, 0.9, 0.45, '#6e4a30'); put(mid, 0.93, -0.4, w - 0.2, 0.05, 0.55, '#cdb996') // comptoir de vitrine
      for (let u = from + 0.25, n = 0; u < to - 0.2; u += 0.24, n++) put(u, 1.0, -0.34, 0.17, 0.09, 0.2, n % 2 ? '#d99a48' : '#c2703a')
      put(mid, 2.6, -0.8, w * 0.5, 0.06, 0.12, '#ffe0a8')
    }
  }
  const shop = (index: number, from: number, to: number, kind: 'salle' | 'boulangerie', y0: number, y1: number) => {
    const e = front(index), g = groundAt(context, e)
    room(e, g, from, to, kind)
    box(panes, e, (from + to) / 2, g + (y0 + y1) / 2, -0.01, to - from, y1 - y0, 0.01, '#ffffff')
  }
  shop(196, 0.04, front(196).length - 0.04, 'salle', 0.6, 2.5)
  shop(194, 0.04, front(194).length - 0.04, 'salle', 0.6, 2.5)
  for (const [a, b, y0, y1] of BAYS) shop(161, a, b, 'boulangerie', y0, y1)

  // chaises de bistrot en rotin et petites tables rondes
  const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, c: string) => {
    const d = b.clone().sub(a)
    tubes.push({ m: new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()), new THREE.Vector3(r, d.length(), r)), c })
  }
  const disc = (p: THREE.Vector3, r: number, h: number, c: string) => discs.push({ m: new THREE.Matrix4().compose(p, new THREE.Quaternion(), new THREE.Vector3(r, h, r)), c })
  for (const [u, out, index] of TERRACE) {
    const e = front(index), here = e.at(u, out), g = heightAt(context.sector, here.x, here.y) + 0.05, v = (a: number, y: number, o: number) => { const q = e.at(a, o); return new THREE.Vector3(q.x, g + y, q.y) } // rue en pente : sol sous chaque table
    disc(v(u, 0.74, out), 0.31, 0.035, '#a58b66'); disc(v(u, 0.715, out), 0.325, 0.02, '#8f9496')
    tube(v(u, 0, out), v(u, 0.73, out), 0.028, '#3c3a36'); disc(v(u, 0.015, out), 0.22, 0.03, '#3c3a36')
    for (const side of [-1, 1]) {
      const c = u + side * 0.55, at = (f: number, y: number, o: number) => v(c + side * f, y, out + o) // f > 0 : vers l'arrière
      disc(at(0, 0.45, 0), 0.215, 0.045, '#e4dcc4'); disc(at(0, 0.425, 0), 0.23, 0.02, '#9c7a46')
      for (const f of [-1, 1]) for (const o of [-1, 1]) tube(at(f * 0.2, 0, o * 0.2), at(f * 0.15, 0.43, o * 0.15), 0.017, '#a8844c')
      for (const o of [-1, 1]) tube(at(-0.17, 0.18, o * 0.17), at(0.17, 0.18, o * 0.17), 0.01, '#a8844c')
      // dossier arrondi et accoudoirs
      const arc: THREE.Vector3[] = []
      for (let k = 0; k <= 10; k++) { const a = (k / 10 - 0.5) * 2.4, lift = Math.cos(a * 1.15); arc.push(at(0.06 + Math.cos(a) * 0.19, 0.64 + 0.25 * Math.max(0, lift), Math.sin(a) * 0.24)) }
      for (let k = 0; k < 10; k++) tube(arc[k]!, arc[k + 1]!, 0.019, '#a8844c')
      for (const k of [0, 2, 8, 10]) tube(at(k === 0 || k === 10 ? -0.02 : 0.14, 0.45, (k < 5 ? -1 : 1) * 0.17), arc[k]!, 0.015, '#a8844c')
      for (let k = 2; k <= 8; k++) tube(arc[k]!.clone().setY(g + 0.56), arc[k]!, 0.024, k % 2 ? '#e4dcc4' : '#c9bd9c') // cannage
    }
  }
  const add = (list: Item[], geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length), colour = new THREE.Color()
    list.forEach((item, i) => { mesh.setMatrixAt(i, item.m); mesh.setColorAt(i, colour.set(item.c)) })
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  add(rooms, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#b4b4b4' })) // éclairage intérieur constant
  add(tubes, new THREE.CylinderGeometry(1, 1, 1, 6), shade(new THREE.MeshStandardMaterial({ roughness: 0.6 })))
  add(discs, new THREE.CylinderGeometry(1, 1, 1, 18), shade(new THREE.MeshStandardMaterial({ roughness: 0.55 })))
  add(panes, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#8fa3b0', transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.9, envMap, envMapIntensity: 1.6, depthWrite: false }))
}

// enseignes et menus lisibles (état 2013 de la photo 22), dessinés une fois ; navigateur seulement
export function lot1Signs(context: { sector: Context['sector'] }, envMap: THREE.Texture | null = null) {
  if (!lot1On(context.sector.id, 196)) return null
  const group = new THREE.Group()
  interiors(group, context as Context, envMap)
  const board = (index: number, u: number, y: number, out: number, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
    const e = front(index), q = e.at(u, out), g = groundAt(context as Context, e)
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = Math.round(1024 * h / w)
    const c = canvas.getContext('2d')!
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    draw(c, canvas.width, canvas.height)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 }))
    m.position.set(q.x, g + y, q.y)
    m.rotation.y = e.angle + Math.PI // la face écrite regarde la rue
    group.add(m)
  }
  for (const [index, from, to, top, depth, tint] of AWNINGS) { const e = front(index); group.add(awning(e, groundAt(context as Context, e), from, to ?? e.length - 0.05, top, depth, tint)) }
  board(196, 3.35, 3.98, 0.12, 6.4, 0.8, (c, W, H) => {
    c.fillStyle = '#1e4a38'; c.fillRect(0, 0, W, H)
    c.strokeStyle = '#d6c27a'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16)
    c.fillStyle = '#e3cf7e'; c.font = 'italic 46px Georgia'; c.fillText('restaurant', W * 0.17, H / 2)
    c.fillStyle = '#f4efdc'; c.font = 'bold 76px "Old English Text MT", Georgia'; c.fillText('La Petite Auberge', W * 0.62, H / 2 + 4)
  })
  // chevalet et porte-menus devant la façade en pierre
  board(194, 2.9, 1.25, 0.74, 1.55, 0.55, (c, W, H) => {
    c.fillStyle = '#2c2f31'; c.fillRect(0, 0, W, H)
    for (let k = 0; k < 4; k++) { const x = 24 + k * 250; c.fillStyle = '#ece8da'; c.fillRect(x, 22, 220, H - 44); c.fillStyle = '#5a564c'; for (let l = 0; l < 11; l++) c.fillRect(x + 20, 50 + l * (H - 100) / 11, 120 + ((l * 37 + k * 13) % 60), 7) }
  })
  board(194, 2.9, 0.55, 0.75, 1.55, 0.82, (c, W, H) => {
    c.fillStyle = '#ded6bd'; c.fillRect(0, 0, W, H)
    c.fillStyle = '#26231d'; c.font = 'italic 112px Georgia'; c.fillText('La Petite Auberge', W / 2, H * 0.3)
    c.font = '600 84px Georgia'; c.fillText('BRASSERIE', W / 2, H * 0.76)
  })
  board(161, 5.4, 2.74, 0.89, 4.6, 0.3, (c, W, H) => {
    c.fillStyle = '#4c372a'; c.fillRect(0, 0, W, H)
    c.fillStyle = '#e8dcc0'; c.font = 'italic 54px Georgia'; c.fillText('Le Délice du Palais', W / 2, H / 2)
  })
  { // horloge ronde « The Vole Hole » et baguette
    const sign = (e: Edge, u: number, y: number, out: number, w: number, h: number, turn: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
      const canvas = document.createElement('canvas')
      canvas.width = 256
      canvas.height = Math.round(256 * h / w)
      const c = canvas.getContext('2d')!
      c.textAlign = 'center'; c.textBaseline = 'middle'
      draw(c, canvas.width, canvas.height)
      const map = new THREE.CanvasTexture(canvas)
      map.colorSpace = THREE.SRGBColorSpace
      const q = e.at(u, out), g = groundAt(context as Context, e)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide }))
      m.position.set(q.x, g + y, q.y)
      m.rotation.y = e.angle + turn
      group.add(m)
    }
    sign(edge({ x: 773.4, y: 6.3 }, { x: 772.4, y: 5.5 }), 0.62, 2.4, 0.09, 0.62, 0.62, Math.PI, (c, W) => {
      const mid = W / 2
      c.fillStyle = '#3a342c'; c.beginPath(); c.arc(mid, mid, mid, 0, 7); c.fill()
      c.fillStyle = '#e8e0c8'; c.beginPath(); c.arc(mid, mid, mid - 14, 0, 7); c.fill()
      c.fillStyle = '#2a2620'; c.font = 'bold 30px Georgia'; c.fillText('The Vole Hole', mid, mid - 52); c.font = '24px Georgia'; c.fillText('World Shop', mid, mid + 62)
      c.strokeStyle = '#2a2620'; c.lineWidth = 7; c.beginPath(); c.moveTo(mid, mid - 30); c.lineTo(mid, mid); c.lineTo(mid + 34, mid + 6); c.stroke()
    })
    sign(front(161), 6.9, 3.35, 0.9, 0.4, 1.3, -Math.PI / 2, (c, W, H) => {
      c.fillStyle = '#e9e4d6'; c.beginPath(); c.roundRect(20, 10, W - 40, H - 20, 30); c.fill()
      c.fillStyle = '#c4823a'; c.beginPath(); c.roundRect(70, 30, W - 140, H - 60, 60); c.fill()
      c.strokeStyle = '#8a5424'; c.lineWidth = 12
      for (let y = 90; y < H - 80; y += 120) { c.beginPath(); c.moveTo(85, y + 40); c.lineTo(W - 85, y); c.stroke() }
      c.fillStyle = '#8c2f25'; c.fillRect(30, H * 0.36, W - 60, H * 0.2)
      c.fillStyle = '#f0d9a0'; c.font = 'bold 90px Georgia'; c.fillText('B', W / 2, H * 0.44); c.font = 'bold 28px Georgia'; c.fillText('BAGUETTE', W / 2, H * 0.525)
    })
  }
  return group
}
