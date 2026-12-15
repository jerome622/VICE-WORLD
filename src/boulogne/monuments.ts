// Monuments et port de Boulogne : un modèle particulier par lieu. Formes et emplacements : monuments.json
// (OpenStreetMap + IGN). Les proportions en hauteur viennent de photos Wikimedia Commons : ce sont des estimations.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { litWindows, night } from './graphismes'
import { rempartsOff } from './remparts.ts'
const AUVENTS: Record<string, number[]> = { '1203_14139': [8, 9], '1203_14141': [828], '1204_14150': [18] }
import { escalierBoites, escalierCercles, escalierOuvertures, rondeCoudes, rondeDist, rondeDuSegment, rondeOff, rondeRaccord, rondeBouchons, tourDegres, ESCALIERS, TOUR_R } from './ronde.ts'

type V3 = [number, number, number]
type Shape = { ring: number[]; base: number; h: number }
export type Monuments = {
  masks: Record<string, number[]>
  walls: number[][]
  gates: Array<{ name: string; x: number; y: number; z: number; ux: number; uz: number; half: number }>
  hotel: Shape[]; palais: Shape; chateau: Shape & { outline: number[][] }; nausicaa: Shape[]
  colonne: V3; alprech: V3; beffroi: V3; basilique: V3
  port: {
    piers: Array<{ floating: boolean; area: boolean; pts: number[][] }>
    breakwaters: Array<{ name: string; pts: number[][] }>
    bollards: number[][]; fenders: number[][]; lamps: number[][]; boats: number[][]; lights: number[][]; hoist: V3
  }
}
export type Obstacle = [x: number, z: number, radius: number]

// textures dessinées une fois, partagées par tous les modèles
function texture(base: string, kind: 'moellon' | 'rempart' | 'taille' | 'brique' | 'ardoise' | 'uni') {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')!
  c.fillStyle = base
  c.fillRect(0, 0, 256, 256)
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const [w, h] = kind === 'rempart' ? [18, 11] : kind === 'moellon' ? [34, 22] : kind === 'taille' ? [64, 32] : kind === 'brique' ? [24, 10] : [20, 16]
  if (kind === 'rempart' && !rempartsOff()) {
    // moellons irréguliers : assises de hauteur variable, pierres de largeurs différentes, teintes ocre, grise ou claire, joints sombres
    c.fillStyle = 'rgba(55,48,38,0.85)'
    c.fillRect(0, 0, 256, 256)
    const teintes = ['#b8a37a', '#a8956f', '#c6b085', '#9a8c72', '#b09a74', '#bba98a', '#8e8573', '#cdbd97', '#a39070']
    for (let y = 0; y < 256;) {
      const hauteur = 20 + Math.floor(random() * 18), yy = Math.min(hauteur, 256 - y)
      for (let x = -Math.floor(random() * 20); x < 256;) {
        const largeur = 32 + Math.floor(random() * 50)
        c.fillStyle = teintes[Math.floor(random() * teintes.length)]!
        c.fillRect(x + 1, y + 1, largeur - 2, yy - 2)
        c.fillStyle = `rgba(${random() < 0.5 ? '0,0,0' : '255,250,235'},${random() * 0.18})`
        c.fillRect(x + 1, y + 1 + random() * 3, largeur - 2, yy - 3)
        x += largeur
      }
      y += hauteur
    }
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(40,48,30,${0.05 + random() * 0.12})`; c.fillRect(random() * 256, random() * 256, 6 + random() * 18, 3 + random() * 10) } // salissures et mousses
  } else if (kind !== 'uni') for (let row = 0; row * h < 256; row++) for (let x = -(row % 2) * w / 2; x < 256; x += w) {
    c.fillStyle = `rgba(${random() < 0.5 ? '0,0,0' : '255,250,235'},${random() * (kind === 'moellon' || kind === 'rempart' ? 0.26 : 0.13)})`
    const wobble = kind === 'moellon' ? random() * 6 : kind === 'rempart' ? random() * 4 : 0
    c.fillRect(x + 1, row * h + 1 + wobble / 2, w - 2, h - 2 - wobble / 2)
  }
  for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(30,25,20,${random() * 0.12})`; c.fillRect(random() * 256, random() * 256, 2, 2) }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  return t
}
const TILE = 4 // mètres couverts par une texture

function materials() {
  const m = (color: string, kind: Parameters<typeof texture>[1], extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map: texture(color, kind), roughness: 0.9, ...extra })
  // éclairage nocturne des façades mises en valeur (beffroi, basilique)
  const lit = (material: THREE.MeshStandardMaterial) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.viceNight = night
      shader.fragmentShader = `uniform float viceNight;\n${shader.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += viceNight * diffuseColor.rgb * vec3(0.55, 0.5, 0.4);')
    }
    material.customProgramCacheKey = () => 'vice-flood'
    return material
  }
  const glass = new THREE.MeshStandardMaterial({ color: '#7a8f9d', roughness: 0.15, metalness: 0.2 })
  litWindows(glass)
  return {
    // moellons beiges des courtines et des portes (photos P. Poschadel, Commons)
    rempart: m('#c2b18c', 'rempart'),
    moellon: m('#b4ab96', 'moellon'), beffroi: lit(m('#aaa18c', 'moellon')), taille: m('#e0d2ae', 'taille'), palais: m('#c8b994', 'taille'), palme: m('#3f5f2a', 'uni'), palaisSombre: m('#a39878', 'taille'), basilique: lit(m('#c9b894', 'taille')),
    brique: m('#a8563b', 'brique'), ardoise: m('#4b525c', 'ardoise', { roughness: 0.6 }), plomb: lit(m('#9aa0a4', 'ardoise', { roughness: 0.45, metalness: 0.35 })),
    coupole: lit(m('#c8d2dc', 'uni', { roughness: 0.55, metalness: 0.15 })), // zinc bleu-gris lisse d'après la photo 4
    blanc: m('#e9e8e2', 'uni', { roughness: 0.6 }), metal: m('#2a2e33', 'uni', { roughness: 0.5, metalness: 0.5 }), rouge: m('#a8362c', 'uni'), bleu: m('#2c6393', 'uni'),
    bois: m('#7d684e', 'brique'), roche: m('#6d685f', 'moellon'), beton: m('#a5a39b', 'taille'), or: m('#b8952f', 'uni', { metalness: 0.6, roughness: 0.35 }), verre: glass,
  }
}
type Name = keyof ReturnType<typeof materials>

// Un lot = un lieu : toutes ses pièces sont fusionnées par matériau. « fin » disparaît de loin.
function lot() {
  const parts = new Map<string, THREE.BufferGeometry[]>()
  const matrix = new THREE.Matrix4()
  const add = (material: Name, geometry: THREE.BufferGeometry, fine = false) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    if (g !== geometry) geometry.dispose()
    g.applyMatrix4(matrix)
    const p = g.attributes.position!, n = g.attributes.normal!, uv = new Float32Array(p.count * 2)
    for (let i = 0; i < p.count; i++) {
      const flat = Math.abs(n.getY(i)) > 0.7
      // projection selon l'axe dominant : reste régulière sur les tours rondes
      uv[i * 2] = (flat || Math.abs(n.getZ(i)) > Math.abs(n.getX(i)) ? p.getX(i) : p.getZ(i)) / TILE
      uv[i * 2 + 1] = (flat ? p.getZ(i) : p.getY(i)) / TILE
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.clearGroups()
    const key = `${material}|${fine ? 1 : 0}`
    if (!parts.has(key)) parts.set(key, [])
    parts.get(key)!.push(g)
  }
  return {
    add,
    // repère local du lieu : +x le long de l'axe, +z vers la droite
    place(x: number, y: number, z: number, angle = 0) { matrix.makeRotationY(angle).setPosition(x, y, z) },
    // boîte posée : y est la base
    box(material: Name, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0, fine = false) {
      add(material, new THREE.BoxGeometry(w, h, d).rotateY(angle).translate(x, y + h / 2, z), fine)
    },
    cyl(material: Name, x: number, y: number, z: number, bottom: number, top: number, h: number, sides = 16, fine = false) {
      add(material, new THREE.CylinderGeometry(top, bottom, h, sides).translate(x, y + h / 2, z), fine)
    },
    dome(material: Name, x: number, y: number, z: number, radius: number, h: number, sides = 24) {
      add(material, new THREE.SphereGeometry(radius, sides, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, h / radius, 1).translate(x, y, z))
    },
    // fenêtre cintrée plaquée sur un mur dont la normale fait l'angle `angle`
    arch(material: Name, x: number, y: number, z: number, w: number, h: number, angle: number, depth = 0.15, fine = true) {
      add(material, new THREE.BoxGeometry(w, h - w / 2, depth).translate(0, (h - w / 2) / 2, 0).rotateY(angle).translate(x, y, z), fine)
      add(material, new THREE.CylinderGeometry(w / 2, w / 2, depth, 10, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, h - w / 2, 0).rotateY(angle).translate(x, y, z), fine)
    },
    // prisme d'un contour [x,z] entre deux altitudes
    prism(material: Name, points: number[][], y0: number, y1: number, fine = false) {
      const shape = new THREE.Shape(points.map((p) => new THREE.Vector2(p[0]!, -p[1]!)))
      add(material, new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), fine)
    },
    // toit à deux pans le long de x
    gable(material: Name, x: number, y: number, z: number, length: number, width: number, h: number) {
      const shape = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, h)])
      add(material, new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x, y, z))
    },
    build(all: ReturnType<typeof materials>) {
      const root = new THREE.Group(), fine = new THREE.Group()
      for (const [key, list] of parts) {
        const [name, small] = key.split('|') as [Name, string]
        const mesh = new THREE.Mesh(mergeGeometries(list), all[name])
        for (const g of list) g.dispose()
        mesh.castShadow = small === '0'
        mesh.receiveShadow = true
        ;(small === '1' ? fine : root).add(mesh)
      }
      root.add(fine)
      const box = new THREE.Box3().setFromObject(root)
      return { root, fine, box }
    },
  }
}
type Lot = ReturnType<typeof lot>

// contour IGN en mètres, toujours dans le sens qui met la normale extérieure en (dz, -dx)
const outline = (ring: number[]) => {
  const p = Array.from({ length: ring.length / 2 }, (_, i) => [ring[i * 2]!, ring[i * 2 + 1]!])
  if (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0]! * b[1]! - b[0]! * a[1]! }, 0) < 0) p.reverse()
  return p
}
// parcourt les façades d'au moins `min` mètres : milieu des travées, direction, normale extérieure
function facades(points: number[][], min: number, bay: number, visit: (x: number, z: number, angle: number, nx: number, nz: number, index: number, count: number, length: number) => void) {
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]!, dx = b[0]! - a[0]!, dz = b[1]! - a[1]!, length = Math.hypot(dx, dz)
    if (length < min) return
    const nx = dz / length, nz = -dx / length, count = Math.max(1, Math.floor(length / bay))
    for (let k = 0; k < count; k++) visit(a[0]! + dx * (k + 0.5) / count, a[1]! + dz * (k + 0.5) / count, Math.atan2(nx, nz), nx, nz, k, count, length)
  })
}
// toit à pente raide (ardoise) rentrant de `inset` mètres, puis plat
function mansard(l: Lot, points: number[][], y: number, h: number, inset: number) {
  const n = points.length
  const inner = points.map((p, i) => {
    const a = points[(i + n - 1) % n]!, b = points[(i + 1) % n]!
    const normal = (from: number[], to: number[]) => { const d = Math.hypot(to[0]! - from[0]!, to[1]! - from[1]!) || 1; return [(to[1]! - from[1]!) / d, -(to[0]! - from[0]!) / d] }
    const m = normal(a, p), o = normal(p, b), k = inset / Math.max(0.5, 1 + m[0]! * o[0]! + m[1]! * o[1]!)
    return [p[0]! - (m[0]! + o[0]!) * k, p[1]! - (m[1]! + o[1]!) * k]
  })
  const positions: number[] = []
  points.forEach((a, i) => {
    const j = (i + 1) % n, b = points[j]!, c = inner[j]!, d = inner[i]!
    positions.push(a[0]!, y, a[1]!, c[0]!, y + h, c[1]!, b[0]!, y, b[1]!, a[0]!, y, a[1]!, d[0]!, y + h, d[1]!, c[0]!, y + h, c[1]!)
  })
  for (const face of THREE.ShapeUtils.triangulateShape(inner.map((p) => new THREE.Vector2(p[0]!, p[1]!)), [])) for (const i of [face[0]!, face[2]!, face[1]!]) positions.push(inner[i]![0]!, y + h, inner[i]![1]!)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.computeVertexNormals()
  l.add('ardoise', g)
}

function beffroi(l: Lot, [x, y, z]: V3) {
  l.place(x, y - 0.5, z, 0.468)
  l.box('beffroi', 0, 0, 0, 9, 25, 9)
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    l.box('beffroi', dx * 4.4, 0, dz * 4.4, 1.6, 17, 1.6)
    l.cyl('beffroi', dx * 4, 25, dz * 4, 0.55, 0.55, 2.2, 8)
    l.cyl('taille', dx * 4, 27.2, dz * 4, 0.7, 0, 1.8, 8)
  }
  for (const h of [8, 17, 24.6]) l.box('taille', 0, h, 0, 9.7, 0.5, 9.7)
  l.cyl('beffroi', 0, 25, 0, 4, 3.9, 11, 8)
  l.cyl('taille', 0, 36, 0, 4.5, 4.5, 0.7, 8)
  l.cyl('ardoise', 0, 36.7, 0, 3.6, 0.4, 2.2, 8)
  l.cyl('metal', 0, 38.5, 0, 0.09, 0.09, 5, 6)
  l.box('or', 0.9, 42, 0, 1.8, 1.1, 0.06)
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a)
    // horloge sur l'étage octogonal, baies jumelles sur la tour carrée
    l.add('blanc', new THREE.CylinderGeometry(1.35, 1.35, 0.15, 24).rotateX(Math.PI / 2).rotateY(a).translate(nx * 3.72, 33, nz * 3.72))
    l.box('metal', nx * 3.82, 33, nz * 3.82, 0.1, 0.9, 0.06, a, true)
    l.box('metal', nx * 3.82 + nz * 0.3, 32.95, nz * 3.82 - nx * 0.3, 0.65, 0.1, 0.06, a, true)
    l.arch('verre', nx * 3.7, 27.2, nz * 3.7, 1.5, 3.6, a)
    for (const side of [-1.1, 1.1]) {
      l.arch('taille', nx * 4.52 + nz * side, 18.4, nz * 4.52 - nx * side, 1.6, 4.4, a, 0.1)
      l.arch('verre', nx * 4.58 + nz * side, 18.7, nz * 4.58 - nx * side, 1.1, 3.8, a)
    }
    l.box('verre', nx * 4.5, 11, nz * 4.5, 0.7, 1.6, 0.12, a, true)
  }
}

function basilique(l: Lot, [x, y, z]: V3) {
  // axe relevé sur l'emprise OpenStreetMap : façade au sud-ouest, chevet contre les remparts
  l.place(x, y - 0.5, z, Math.atan2(0.6, 0.8))
  // nef, bas-côtés, transept, chœur, abside
  l.box('basilique', 31, 0, 0, 54, 20, 18)
  l.gable('ardoise', 4, 20, 0, 54, 19, 6)
  l.box('basilique', 31, 0, 0, 52, 12, 30)
  l.box('basilique', 67, 0, 0, 22, 22, 40)
  for (const side of [-1, 1]) l.gable('ardoise', 56, 22, side * 15, 22, 10, 4)
  l.box('basilique', 86, 0, 0, 16, 19, 20)
  l.gable('ardoise', 78, 19, 0, 16, 21, 5)
  l.cyl('basilique', 94, 0, 0, 10, 10, 17, 20)
  l.cyl('ardoise', 94, 17, 0, 10.4, 0.5, 5, 20)
  l.box('basilique', 101, 0, 0, 10, 10, 11)
  for (let u = 8; u <= 52; u += 7) for (const side of [-1, 1]) {
    l.arch('verre', u, 4, side * 15.05, 2.4, 6, side > 0 ? 0 : Math.PI)
    l.arch('verre', u, 13.5, side * 9.05, 2.2, 5, side > 0 ? 0 : Math.PI)
    l.box('taille', u + 3.5, 0, side * 15.3, 1, 12.6, 0.8, 0, true)
  }
  // façade à fronton et colonnes
  l.box('basilique', 3, 0, 0, 7, 22, 30)
  for (const h of [11.5, 21.5]) l.box('taille', 2.8, h, 0, 8, 0.9, 31)
  l.gable('basilique', -0.6, 22.4, 0, 3, 17, 6)
  for (let v = -13.5; v <= 13.5; v += 4.5) {
    l.cyl('taille', -0.9, 0, v, 0.65, 0.55, 11.5, 10)
    l.cyl('taille', -0.8, 12.4, v, 0.5, 0.42, 9, 10, true)
  }
  const west = -Math.PI / 2
  for (const v of [-9, 0, 9]) { l.arch('verre', -0.55, 0.2, v, v ? 3 : 4, v ? 6 : 8, west); l.arch('verre', -0.55, 14, v, 2.4, 5.5, west) }
  l.cyl('blanc', 1, 28.4, 0, 0.5, 0.3, 2.8, 8)
  // les deux tourelles à coupole
  for (const v of [-11.5, 11.5]) {
    l.box('basilique', 4, 22, v, 7.4, 8, 7.4)
    l.box('taille', 4, 30, v, 8.2, 0.8, 8.2)
    l.cyl('basilique', 4, 30.8, v, 2.2, 2.2, 8, 8)
    for (let k = 0; k < 8; k++) l.cyl('taille', 4 + Math.cos(k * Math.PI / 4) * 3, 30.8, v + Math.sin(k * Math.PI / 4) * 3, 0.32, 0.28, 8, 8, true)
    for (let k = 0; k < 4; k++) l.arch('verre', 4 + Math.sin(k * Math.PI / 2) * 2.2, 31.8, v + Math.cos(k * Math.PI / 2) * 2.2, 1.5, 5, k * Math.PI / 2)
    l.cyl('taille', 4, 38.8, v, 3.5, 3.5, 1, 16)
    l.dome(typeof location !== 'undefined' && location.search.includes('lille=non') ? 'plomb' : 'coupole', 4, 39.8, v, 3, 5)
    l.cyl('basilique', 4, 44.6, v, 0.8, 0.8, 2.6, 8)
    l.dome(typeof location !== 'undefined' && location.search.includes('lille=non') ? 'plomb' : 'coupole', 4, 47.2, v, 0.95, 1.8, 12)
    l.cyl('or', 4, 48.8, v, 0.08, 0.08, 1.6, 6)
  }
  // le grand dôme : socle, tambour à colonnade, attique, coupole, lanternon (101 m)
  const c = 67
  l.cyl('basilique', c, 20, 0, 14, 14, 12, 8)
  l.cyl('taille', c, 32, 0, 14.5, 14.5, 1.2, 32)
  l.cyl('basilique', c, 33.2, 0, 9.5, 9.5, 18, 32)
  const at = (r: number, a: number) => [c + Math.cos(a) * r, Math.sin(a) * r] as const, step = Math.PI / 8
  const a0 = 0.135 // une travée face à la rue de Lille, comme sur la photo 4
  const ring = (r: number, y: number, count: number, w: number, h: number, d: number) => { // denticules d'une corniche
    for (let k = 0; k < count; k++) { const a = k * Math.PI * 2 / count, [x, z] = at(r, a); l.box('taille', x, y, z, d, h, w, -a, true) }
  }
  // tambour : 16 colonnes à chapiteau évasé, arcades entre elles, baie cintrée encadrée à petits bois
  for (let k = 0; k < 16; k++) {
    const a = a0 + k * step, b = a + step / 2, [x, z] = at(12, a)
    l.cyl('taille', x, 33.2, z, 0.56, 0.46, 12.6, 10)
    l.cyl('taille', x, 45.8, z, 0.46, 0.82, 1.1, 10, true)
    l.box('taille', x, 46.9, z, 1.55, 0.3, 1.55, -a, true)
    const half = 12 * Math.sin(step / 2), [mx, mz] = at(12 * Math.cos(step / 2), b)
    l.add('taille', new THREE.TorusGeometry(half - 0.2, 0.3, 5, 12, Math.PI).rotateY(-b - Math.PI / 2).translate(mx, 47, mz), true)
    const [fx, fz] = at(9.5, b), [gx, gz] = at(9.64, b), [px, pz] = at(9.72, b), turn = Math.PI / 2 - b
    l.arch('taille', fx, 37, fz, 2.6, 9, turn, 0.2)
    l.arch('verre', gx, 37.6, gz, 1.7, 7.8, turn)
    l.box('taille', px, 37.6, pz, 0.1, 6.9, 0.08, turn, true)
    for (const y of [40, 42.4, 44.6]) l.box('taille', px, y, pz, 1.7, 0.1, 0.08, turn, true)
  }
  ring(12.5, 48.9, 72, 0.34, 0.3, 0.7)
  l.cyl('taille', c, 49.2, 0, 12.3, 12.6, 0.8, 48)
  l.cyl('basilique', c, 50, 0, 12.2, 12.2, 0.8, 48)
  l.cyl('taille', c, 50.8, 0, 12.9, 13.1, 0.6, 48)
  // balustrade de l'attique
  for (let k = 0; k < 64; k++) { const [x, z] = at(12.3, k * Math.PI / 32); l.box('taille', x, 51.4, z, 0.1, 1.1, 0.1, 0, true) }
  l.add('taille', new THREE.TorusGeometry(12.3, 0.1, 4, 64).rotateX(Math.PI / 2).translate(c, 52.55, 0), true)
  l.cyl('basilique', c, 51.4, 0, 10.2, 10.2, 8, 48)
  // attique : 16 paires de colonnettes fines, niches cintrées et petite baie
  for (let k = 0; k < 16; k++) {
    const a = a0 + k * step, b = a + step / 2, turn = Math.PI / 2 - b
    for (const s of [-0.033, 0.033]) {
      const [x, z] = at(10.9, a + s)
      l.cyl('taille', x, 51.4, z, 0.23, 0.19, 7.1, 8, true)
      l.box('taille', x, 58.5, z, 0.52, 0.42, 0.52, -a, true)
    }
    l.box('taille', ...[at(10.5, a)[0], 58.9, at(10.5, a)[1]] as const, 1.1, 0.5, 1.25, -a, true)
    const [fx, fz] = at(10.2, b), [gx, gz] = at(10.34, b), [px, pz] = at(10.42, b)
    l.arch('taille', fx, 52.4, fz, 2.5, 6, turn, 0.18)
    l.arch('verre', gx, 53, gz, 1.3, 4.4, turn)
    l.box('taille', px, 53, pz, 0.09, 4.1, 0.07, turn, true)
    l.box('taille', px, 55.6, pz, 1.3, 0.09, 0.07, turn, true)
  }
  l.cyl('taille', c, 59.4, 0, 11.1, 11.3, 0.5, 48)
  ring(11.25, 59.9, 64, 0.3, 0.25, 0.5)
  l.cyl('taille', c, 60.15, 0, 11.55, 11.55, 0.45, 48)
  const old = typeof location !== 'undefined' && location.search.includes('lille=non'), roof = old ? 'plomb' : 'coupole'
  // coupole : hauteur / largeur relevée sur la photo 4, nervures par paires
  l.dome(roof, c, 60.6, 0, 10.6, 15, 48)
  for (let k = 0; k < 16; k++) for (const s of [-0.036, 0.036]) l.add('blanc', new THREE.TorusGeometry(10.62, 0.09, 4, 18, Math.PI / 2 - 0.22).scale(1, 15 / 10.6, 1).rotateY(-(a0 + k * step + s)).translate(c, 60.6, 0), true)
  // croix, étoile et œil-de-bœuf de la face vue depuis la rue (photo 4)
  const on = (b: number, e: number, out = 0.12) => [c + Math.cos(e) * (10.6 + out) * Math.cos(b), 60.6 + Math.sin(e) * (15 + out), Math.cos(e) * (10.6 + out) * Math.sin(b)] as const
  {
    const cross = a0 + 7.5 * step, eye = a0 + 6.5 * step // au milieu de deux travées
    const [x, y, z] = on(cross, 0.62), t = Math.PI / 2 - cross
    l.box('metal', x, y - 1, z, 0.3, 2.1, 0.3, t, true)
    l.box('metal', x, y + 0.15, z, 1.6, 0.3, 0.3, t, true)
    const [ex, ey, ez] = on(eye, 0.42)
    for (const [mat, r, d] of [['taille', 1, 0.5], ['verre', 0.72, 0.62]] as const) l.add(mat, new THREE.CylinderGeometry(r, r, d, 14).rotateX(Math.PI / 2).rotateY(Math.PI / 2 - eye).translate(ex, ey, ez), true)
    l.box('taille', ...on(eye, 0.376, 0.45), 0.1, 1.45, 0.1, Math.PI / 2 - eye, true)
    const [sx, sy, sz] = on(eye, 0.66)
    for (const r of [0, Math.PI / 3, -Math.PI / 3]) l.add('metal', new THREE.BoxGeometry(0.95, 0.17, 0.2).rotateZ(r).rotateY(Math.PI / 2 - eye).translate(sx, sy, sz), true)
  }
  // lanterneau : socle à corniche, 8 piliers et arcs ouverts, chapeau bombé, flèche
  l.cyl('basilique', c, 75, 0, 3.4, 3.1, 2.2, 24)
  l.cyl('taille', c, 77.2, 0, 4, 4, 0.5, 24)
  ring(3.75, 76.8, 24, 0.3, 0.4, 0.5)
  for (let k = 0; k < 8; k++) {
    const a = a0 + k * Math.PI / 4, b = a + Math.PI / 8, [x, z] = at(2.7, a), [mx, mz] = at(2.7 * Math.cos(Math.PI / 8), b)
    l.box('basilique', x, 77.7, z, 0.75, 6.3, 0.8, -a)
    const [ox, oz] = at(3.15, a)
    l.cyl('taille', ox, 77.7, oz, 0.19, 0.16, 5.8, 8, true)
    l.add('taille', new THREE.TorusGeometry(2.7 * Math.sin(Math.PI / 8) - 0.2, 0.3, 5, 10, Math.PI).rotateY(-b - Math.PI / 2).translate(mx, 83, mz), true)
    const [rx, rz] = at(3.1, b)
    l.box('taille', rx, 79, rz, 0.1, 0.1, 2.2, -b, true) // garde-corps
  }
  l.cyl('basilique', c, 77.7, 0, 0.9, 0.9, 6.3, 8)
  l.cyl('taille', c, 84, 0, 3.2, 3.2, 0.9, 24)
  l.cyl('taille', c, 84.9, 0, 3.6, 3.6, 0.5, 24)
  l.dome(roof, c, 85.4, 0, 2.7, 3.2, 24)
  l.cyl('taille', c, 88.4, 0, 0.9, 0.7, 1, 10)
  l.cyl('basilique', c, 89.4, 0, 0.55, 0.16, 7, 8)
  l.cyl('taille', c, 96.4, 0, 0.34, 0.34, 0.5, 8)
  l.cyl('or', c, 96.9, 0, 0.09, 0.09, 4.1, 6) // sommet à 101 m conservé
  l.box('or', c, 99.4, 0, 0.14, 0.14, 1.4)
}

// Porte Neuve : deux bastions à pans, arc central, arc piéton à gauche, arc muré à droite, niche à statue au-dessus
// (photos Dguendel CC BY 4.0 et P. Poschadel CC BY-SA 4.0). Contour : photo aérienne IGN (PROBABLE) ; hauteur : laser IGN ;
// place des détails ESTIMÉE. s = le long de la muraille, d = vers l'extérieur, en mètres depuis la porte.
function porteNeuve(l: Lot, g: Monuments['gates'][number], obstacles: Obstacle[]) {
  const nx = -g.uz, nz = g.ux, along = Math.atan2(-g.uz, g.ux), front = Math.atan2(nx, nz), H = 10.3
  const at = (s: number, d: number) => [g.x + g.ux * s + nx * d, g.z + g.uz * s + nz * d] as const
  const PLAN = [[2.2, -0.4], [4.5, 2.4], [8, -0.6], [7.7, -6], [2.2, -6]] as const
  for (const side of [-1, 1]) {
    const ring = PLAN.map(([s, d]) => [...at(s * side, d)])
    l.prism('rempart', ring, g.y - 1.5, g.y + H)
    // parapet et bourrelet de pierre au niveau des arcs
    for (let i = 0; i < 3; i++) {
      const [a, b] = [ring[i]!, ring[i + 1]!], [c, d] = [ring[4]!, ring[0]!], dx = b[0]! - a[0]!, dz = b[1]! - a[1]!, length = Math.hypot(dx, dz)
      const mx = (a[0]! + b[0]!) / 2, mz = (a[1]! + b[1]!) / 2, cx = (c[0]! + d[0]!) / 2, cz = (c[1]! + d[1]!) / 2
      const k = (dz * (mx - cx) - dx * (mz - cz)) > 0 ? 1 : -1, ox = k * dz / length, oz = -k * dx / length, turn = Math.atan2(ox, oz)
      l.box('taille', mx, g.y + H, mz, length, 0.25, 0.4, Math.atan2(-dz, dx), true)
      l.box('rempart', mx + ox * 0.15, g.y - 0.5, mz + oz * 0.15, length, 4.9, 0.3, Math.atan2(-dz, dx))
      // arc piéton (à gauche, vu de dehors) et arc muré (à droite)
      if (i === 0) {
        l.arch('taille', mx + ox * 0.34, g.y, mz + oz * 0.34, 2.8, 3.9, turn, 0.15, false)
        l.arch(side < 0 ? 'metal' : 'rempart', mx + ox * 0.4, g.y, mz + oz * 0.4, 2.1, 3.5, turn, 0.15, false)
      }
      if (i === 1) l.box('metal', mx + ox * 0.03, g.y + 5.6, mz + oz * 0.03, 0.18, 1.1, 0.08, turn, true) // meurtrière
    }
    for (const [s, d, r] of [[3.7, -4.6, 1.4], [3.7, -2, 1.4], [6.3, -4.6, 1.4], [6.3, -2, 1.4], [4.5, 0.7, 1.2]] as const) obstacles.push([...at(s * side, d), r])
  }
  // courtine au-dessus du passage, arc encadré de pierre sur les deux faces
  const [mx, mz] = at(0, -3.2)
  l.box('rempart', mx, g.y + 5, mz, 4.5, H - 5, 5.6, along)
  l.box('taille', mx, g.y + H, mz, 4.5, 0.25, 5.8, along, true)
  for (const [d, turn] of [[-0.4, front], [-6, front + Math.PI]] as const) {
    const [x, z] = at(0, d)
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (k + 0.5) / 7, [px, pz] = at(Math.cos(a) * 2.1, d)
      l.add('taille', new THREE.BoxGeometry(1.05, 0.4, 0.2).rotateZ(a + Math.PI / 2).rotateY(along).translate(px, g.y + 3 + Math.sin(a) * 2.05, pz))
    }
    l.box('taille', x, g.y + 5.3, z, 2.2, 0.8, 0.2, turn, true) // armoiries
  }
  const [x, z] = at(0, -0.32)
  l.arch('taille', x, g.y + 6.4, z, 1.9, 3.2, front, 0.2, false)
  l.arch('beton', x + nx * 0.08, g.y + 6.6, z + nz * 0.08, 1.35, 2.7, front, 0.15, false)
  const [sx, sz] = at(0, -0.05)
  l.box('taille', sx, g.y + 6.5, sz, 0.9, 0.3, 0.5, along)
  l.cyl('metal', sx, g.y + 6.8, sz, 0.3, 0.14, 1.2, 8)
  l.add('metal', new THREE.SphereGeometry(0.17, 8, 6).translate(sx, g.y + 8.15, sz))
}

// RECONSTITUÉ : terrasse de la tour ouest de la porte des Degrés au niveau du chemin de ronde, avec un parapet fermé (sauf côté chemin) ; dimensions estimées
function tourPraticable(l: Lot, obstacles: Obstacle[]) {
  const t = tourDegres(), R = 1.7, N = 24, ouvert = Math.atan2(t.fin[1] - t.z, t.fin[0] - t.x), surface = t.y + 0.08
  l.cyl('taille', t.x, surface - 0.16, t.z, 2.05, 2.05, 0.16, 20)
  const ecart = (a: number) => Math.abs(Math.atan2(Math.sin(a - ouvert), Math.cos(a - ouvert)))
  for (let k = 0; k < N; k++) {
    const a = 2 * Math.PI * k / N
    if (ecart(a) < 0.84) continue // ouverture côté chemin (≈ 48°)
    const x = t.x + Math.cos(a) * R, z = t.z + Math.sin(a) * R, ang = Math.atan2(-Math.cos(a), -Math.sin(a)), len = 2 * R * Math.tan(Math.PI / N) + 0.06
    l.box('rempart', x, surface, z, len, 0.95, 0.45, ang)
    l.box('taille', x, surface + 0.95, z, len, 0.12, 0.6, ang, true)
  }
  for (let s = 0; s < 2 * Math.PI * R; s += 0.35) { const a = s / R; if (ecart(a) >= 0.84) obstacles.push([t.x + Math.cos(a) * R, t.z + Math.sin(a) * R, 0.2]) }
}

// RECONSTITUÉ : garde-corps en fer de l'escalier (montants et lisse), posés sur les points de collision déjà en place ; hauteur 0,95 m, forme estimée
function gardeCorpsEscalier(l: Lot) {
  for (const e of ESCALIERS) gardeCorps1(l, e)
}
function gardeCorps1(l: Lot, e: (typeof ESCALIERS)[number]) {
  const [A, B] = e.routes[0]!.pts as [[number, number, number], [number, number, number]], pts = e.cercles
  const dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L
  const niveau = (x: number, z: number) => { const t = ((x - A[0]) * ux + (z - A[2]) * uz) / L, lat = Math.abs(-(x - A[0]) * uz + (z - A[2]) * ux); return t > -0.02 && t < 1.02 && lat < 1.2 ? { y: A[1] + 0.05 + (B[1] - A[1]) * Math.max(0, Math.min(1, t)), k: Math.round(t * L / 0.35) } : { y: B[1] + 0.03, k: -1 } }
  pts.forEach(([x, z], i) => {
    const n = niveau(x!, z!)
    if (n.k >= 0 ? n.k % 3 === 0 : i % 2 === 0) l.box('metal', x!, n.y, z!, 0.06, 0.98, 0.06, 0, true)
    for (let j = i + 1; j < pts.length; j++) {
      const [x2, z2] = pts[j]!, d = Math.hypot(x2! - x!, z2! - z!)
      if (d > 0.42) continue
      const m = niveau((x! + x2!) / 2, (z! + z2!) / 2)
      l.box('metal', (x! + x2!) / 2, m.y + 0.9, (z! + z2!) / 2, d + 0.03, 0.05, 0.05, Math.atan2(-(z2! - z!), x2! - x!), true)
    }
  })
}

const GARDE_R = 0.2 // rayon d'un cercle de garde-fou (valeur d'origine, validée aux essais de chute)
let murs = new Map<number, { supprime?: boolean; x?: number; z?: number; y?: number; angle?: number }>()
function ramparts(l: Lot, data: Monuments, obstacles: Obstacle[]) {
  l.place(0, 0, 0)
  const old = rempartsOff(), stone: Name = old ? 'moellon' : 'rempart'
  // porte des Degrés : des murs OSM posés dans le passage (photo : passage ouvert) sont retirés. shortcut: relevé OSM imprécis, à reprendre avec un relevé du tracé réel
  const degres = old ? undefined : data.gates.find((g) => g.name === 'Porte des Degrés')
  const dansPassage = (x: number, z: number) => {
    if (!degres) return false
    const dx = x - degres.x, dz = z - degres.z
    return Math.abs(dx * degres.ux + dz * degres.uz) < degres.half + 0.6 && Math.abs(-dx * degres.uz + dz * degres.ux) < 10
  }
  const ouvertures = old ? [] : escalierOuvertures()
  const coudes = old ? undefined : rondeCoudes(data.walls as number[][])
  for (const [index, w] of (data.walls as Array<[number, number, number, number, number, number]>).entries()) {
    // éditeur : « mur:<n°> » retire, décale ou rehausse ce morceau
    const mc = murs.get(index)
    if (mc?.supprime) continue
    let x0 = w[0] + (mc?.x ?? 0), z0 = w[1] + (mc?.z ?? 0), x1 = w[2] + (mc?.x ?? 0), z1 = w[3] + (mc?.z ?? 0)
    const ground = w[4], top0 = w[5] + (mc?.y ?? 0)
    if (mc?.angle) { // tourné autour de son milieu
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, co = Math.cos(mc.angle), si = Math.sin(mc.angle)
      const tourne = (x: number, z: number) => [mx + (x - mx) * co + (z - mz) * si, mz - (x - mx) * si + (z - mz) * co] as const
      ;[x0, z0] = tourne(x0, z0); [x1, z1] = tourne(x1, z1)
    }
    if (dansPassage((x0 + x1) / 2, (z0 + z1) / 2)) continue
    const ronde = old ? undefined : rondeDuSegment(index), top = ronde?.sommet ?? top0
    const length = Math.hypot(x1 - x0, z1 - z0), angle = Math.atan2(-(z1 - z0), x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2
    const high = top - ground > 2, thick = high ? 1.8 : 0.6
    l.box(stone, x, ground - 1.5, z, length + 0.2, top - ground + 1.5, thick, angle)
    if (ronde) {
      // RECONSTITUÉ : chemin de ronde de 3 m sur encorbellement, parapets de 0,95 m de chaque côté (profil réel non relevé)
      const nx = -(z1 - z0) / length, nz = (x1 - x0) / length
      l.box('taille', x, top - 0.42, z, length + 0.25, 0.5, 3, angle, true)
      for (const side of [-1, 1]) {
        const ox = x + nx * side * 1.3, oz = z + nz * side * 1.3
        if (ouvertures.some(([qx, qz]) => Math.hypot(qx - ox, qz - oz) < 2)) continue // accès par escalier : pas de parapet ici
        l.box(stone, ox, top + 0.08, oz, length + 0.1, 0.95, 0.45, angle)
        l.box('taille', ox, top + 1.03, oz, length + 0.1, 0.12, 0.6, angle, true)
      }
        // garde-fou : une rangée de petits cercles sur chaque parapet, les coudes sont fermés par rondeArcs()
      for (const side of [-1, 1]) for (let t = coudes?.trims.get(index)?.a[side === 1 ? 1 : 0] ?? 0; t <= length - (coudes?.trims.get(index)?.b[side === 1 ? 1 : 0] ?? 0); t += 0.35) { const gx = x0 + (x1 - x0) * t / length + nx * side * 1.3, gz = z0 + (z1 - z0) * t / length + nz * side * 1.3; if (rondeDist(gx, gz) > 0.6 && !ouvertures.some(([qx, qz]) => Math.hypot(qx - gx, qz - gz) < 1.7)) obstacles.push([gx, gz, GARDE_R]) }
    } else l.box('taille', x, top, z, length + 0.25, 0.22, thick + 0.25, angle, true)
    if (high && !old) {
      // RECONSTITUÉ : talus de pied (formes courantes des courtines ; non relevés sur place)
      l.box(stone, x, ground - 1.5, z, length + 0.3, 2.4, thick + 0.5, angle)
    }
    for (let t = 0; t <= 1; t += 1 / Math.ceil(length / 0.8)) obstacles.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, thick / 2])
  }
  if (!old) {
    for (const [x, y, z, w, h, d, angle, mat] of escalierBoites().map(([m, ...r]) => [...(r as number[]), m] as [number, number, number, number, number, number, number, string])) l.box(mat as Name, x, y, z, w, h, d, angle)
    for (const [x, z] of escalierCercles()) obstacles.push([x, z, 0.2])
    if (!rondeOff()) gardeCorpsEscalier(l)
  }
  if (!old) for (const [x, z] of [...rondeRaccord(), ...rondeBouchons()]) obstacles.push([x, z, GARDE_R])
  if (coudes) for (const [x, z] of coudes.arcs) if (rondeDist(x, z) > 0.6) obstacles.push([x, z, GARDE_R])
  // portes : deux tours rondes et un passage voûté
  for (const g of data.gates) {
    const small = g.half < 3, r = small ? 2 : 3.6, h = small ? 8 : 12, angle = Math.atan2(-g.uz, g.ux)
    const nx = -g.uz, nz = g.ux
    if (!old && g.name === 'Porte Neuve') { porteNeuve(l, g, obstacles); continue }
    for (const side of [-1, 1]) {
      const x = g.x + g.ux * side * (g.half + r - 0.6), z = g.z + g.uz * side * (g.half + r - 0.6)
      l.cyl(stone, x, g.y - 1.5, z, r * 1.08, r, h + 1.5, 20)
      if (!old && !rondeOff() && g.name === 'Porte des Degrés' && side === -1) { tourPraticable(l, obstacles) } else {
      l.cyl('taille', x, g.y + h, z, r + 0.3, r + 0.3, 0.5, 20)
      l.cyl(stone, x, g.y + h + 0.5, z, r, r, 0.9, 20)
      }
      for (const face of [-1, 1]) l.box('metal', x + nx * face * r, g.y + h * 0.55, z + nz * face * r, 0.35, 1.3, 0.25, angle, true)
      obstacles.push([x, z, !old && !rondeOff() && g.name === 'Porte des Degrés' && side === -1 ? TOUR_R : r])
      // porte des Dunes (photos) : une petite porte en arc dans chaque tour, deux baies au-dessus
      if (g.name === 'Porte des Dunes') for (const face of [-1, 1]) {
        const out = Math.atan2(nx * face, nz * face), at = (w: number, d: number) => [x + nx * face * d + g.ux * w, z + nz * face * d + g.uz * w] as const
        const [dx, dz] = at(0, r * 1.07)
        l.arch('taille', dx, g.y, dz, 2, 3.4, out, 0.2)
        l.arch('metal', dx + nx * face * 0.08, g.y, dz + nz * face * 0.08, 1.4, 2.9, out, 0.2)
        for (const w of [-0.5, 0.5]) { const [wx, wz] = at(w, r * 1.04); l.arch('metal', wx, g.y + 5, wz, 0.6, 1.4, out, 0.25) }
      }
    }
    const spring = small ? 2.8 : 4
    l.box(stone, g.x, g.y + spring + g.half * 0.5, g.z, g.half * 2, h - spring - g.half * 0.5 - 0.8, 3.4, angle)
    // arc brisé : écoinçons de part et d'autre
    for (let k = 0; k < 4; k++) for (const side of [-1, 1]) {
      const w = g.half * (k + 1) / 8
      l.box(stone, g.x + g.ux * side * (g.half - w / 2), g.y + spring + k * g.half * 0.125, g.z + g.uz * side * (g.half - w / 2), w, g.half * 0.125, 3.4, angle)
    }
    l.box('taille', g.x, g.y + spring + g.half * 0.5, g.z, g.half * 1.2, 0.3, 3.7, angle, true)
    if (!small) l.box('taille', g.x, g.y + spring + g.half * 0.5 + 1.2, g.z, 1.6, 1.4, 3.6, angle, true)
    // porte Gayole : petite fenêtre à encadrement au-dessus de l'arc (photo)
    if (!old && g.name === 'Porte Gayole') for (const face of [-1, 1]) {
      const wx = g.x + nx * face * 1.72, wz = g.z + nz * face * 1.72
      l.box('taille', wx, g.y + 8.5, wz, 1.2, 1.5, 0.12, angle, true)
      l.box('metal', wx + nx * face * 0.06, g.y + 8.7, wz + nz * face * 0.06, 0.7, 1.05, 0.08, angle, true)
    }
  }
}

function chateau(l: Lot, data: Monuments['chateau']) {
  const points = outline(data.ring), y = data.base
  l.place(0, 0, 0)
  l.prism('moellon', points, y - 3, y + 11)
  mansard(l, points, y + 11, 4, 2.6)
  facades(points, 8, 5, (x, z, angle, nx, nz) => {
    l.arch('taille', x + nx * 0.05, y + 6, z + nz * 0.05, 1.5, 2.6, angle, 0.1)
    l.arch('verre', x + nx * 0.12, y + 6.2, z + nz * 0.12, 1, 2.1, angle)
  })
  // tours rondes relevées sur l'emprise OpenStreetMap du château
  for (const [x, z] of [[926, -13], [917, 23], [932, 41], [944, -32], [977, -17], [990, 3], [990, 30], [965, 54]] as const) {
    l.cyl('moellon', x, y - 3, z, 6.6, 6, 18, 20)
    l.cyl('taille', x, y + 15, z, 6.5, 6.5, 0.6, 20)
    l.cyl('ardoise', x, y + 15.6, z, 6.3, 0.3, 7, 20)
    l.cyl('metal', x, y + 22.4, z, 0.1, 0.1, 2, 6, true)
    const out = Math.atan2(x - 953, z - 10)
    for (const h of [5, 10]) for (const turn of [-0.5, 0.5]) l.box('verre', x + Math.sin(out + turn) * 6.25, y + h, z + Math.cos(out + turn) * 6.25, 0.9, 1.5, 0.3, out + turn, true)
  }
}

// Fontaine Louis XVI : pavillon de pierre à pilastres, relief et fronton (photo Leroypy, Commons CC BY-SA 4.0).
// Emprise et hauteur IGN (bâtiment 145 de 1204_14141, remplacé ; ses collisions restent) ; décor ESTIMÉ.
function louis16(l: Lot) {
  const y = 52.9 // +x : de la façade vers le fond
  l.place((764.3 + 766.6) / 2, y, (238.2 + 235) / 2, Math.atan2(-6.3, 6.9))
  l.box('taille', 4.65, -1.5, 0, 9.3, 6.6, 3.9)
  l.box('beton', 4.65, 5.1, 0, 9.7, 0.35, 4.3)
  l.box('taille', 0.1, 5.45, 0, 0.5, 0.45, 2.4)
  l.box('taille', 0.1, 5.9, 0, 0.5, 0.35, 1.1)
  for (const v of [-1.6, -1.05, 1.05, 1.6]) l.box('taille', -0.12, 0.35, v, 0.24, 4.5, 0.36, 0, true)
  l.box('beton', -0.25, -0.2, 0, 0.8, 0.55, 4.3)
  l.box('blanc', -0.08, 3.9, 0, 0.1, 0.6, 1.5, 0, true) // table d'inscription
  l.box('beton', -0.06, 0.35, 0, 0.1, 3.2, 1.4) // niche
  // relief sculpté : petites masses groupées
  for (const [v, h, r] of [[0, 2.75, 0.3], [-0.3, 2.45, 0.22], [0.3, 2.45, 0.22], [0, 3.15, 0.16], [-0.14, 2.15, 0.17], [0.18, 2.1, 0.15]] as const) l.add('beton', new THREE.IcosahedronGeometry(r * 0.8, 1).scale(0.35, 1.25, 1).translate(-0.13, h - 0.1, v), true)
  l.box('metal', -0.25, 1.05, 0, 0.3, 0.07, 0.07, 0, true) // bec
}

// façades d'apparat : brique et pierre (hôtel de ville) ou pierre de taille à fronton (palais de justice)
function townHouse(l: Lot, shape: Shape, wall: Name, floors: number[], flags: boolean) {
  const points = outline(shape.ring), y = shape.base, top = floors.at(-1)!
  l.place(0, 0, 0)
  l.prism(wall, points, y - 3, y + top)
  l.prism('taille', points, y - 3, y + 1)
  mansard(l, points, y + top, 3.2, 1.8)
  let front = 0, door: [number, number, number, number, number] | null = null
  facades(points, 2.6, 3, (x, z, angle, nx, nz, k, count, length) => {
    for (let f = 0; f < floors.length - 1; f++) {
      const low = y + floors[f]! + 0.8, h = floors[f + 1]! - floors[f]! - 1.5
      l.arch('taille', x + nx * 0.06, low - 0.2, z + nz * 0.06, 1.75, h + 0.45, angle, 0.12)
      l.arch('verre', x + nx * 0.14, low, z + nz * 0.14, 1.3, h, angle)
      l.box('metal', x + nx * 0.25, low, z + nz * 0.25, 0.08, h - 0.6, 0.06, angle, true)
    }
    // chaînes de pierre, bandeaux et lucarnes
    const half = length / count / 2, ux = -nz, uz = nx
    if (k % 3 === 0) l.box('taille', x - ux * half, y, z - uz * half, 0.55, top, 0.25, angle, true)
    for (const h of floors.slice(1)) l.box('taille', x + nx * 0.1, y + h - 0.35, z + nz * 0.1, half * 2 + 0.1, 0.35, 0.35, angle, true)
    if (k % 2 === 0) { l.box('taille', x - nx * 0.5, y + top + 0.2, z - nz * 0.5, 1.4, 1.8, 0.8, angle, true); l.box('verre', x - nx * 0.06, y + top + 0.5, z - nz * 0.06, 0.8, 1.1, 0.1, angle, true) }
    if (length > front && k === Math.floor(count / 2)) { front = length; door = [x, z, angle, nx, nz] }
  })
  if (!door) return
  const [x, z, angle, nx, nz] = door as [number, number, number, number, number]
  l.arch('metal', x + nx * 0.3, y, z + nz * 0.3, 2.2, 3.8, angle, 0.2, false)
  l.box('taille', x + nx * 0.8, y + floors[1]! - 0.2, z + nz * 0.8, 5, 0.35, 1.5, angle)
  for (const side of [-1.9, 1.9]) l.cyl('taille', x + nx * 1.2 - nz * side, y, z + nz * 1.2 + nx * side, 0.28, 0.24, floors[1]! - 0.2, 10)
  const gableShape = new THREE.Shape([new THREE.Vector2(-5.5, 0), new THREE.Vector2(5.5, 0), new THREE.Vector2(0, 2.6)])
  l.add('taille', new THREE.ExtrudeGeometry(gableShape, { depth: 0.8, bevelEnabled: false }).rotateY(angle).translate(x - nx * 0.5, y + top, z - nz * 0.5))
  if (flags) for (const [k, colour] of [[-1, 'bleu'], [0, 'blanc'], [1, 'rouge']] as const) {
    const px = x + nx * 1.5 - nz * k * 1.1, pz = z + nz * 1.5 + nx * k * 1.1
    l.cyl('metal', px, y + floors[1]!, pz, 0.05, 0.05, 3.4, 6, true)
    l.box(colour, px - nz * 0.45, y + floors[1]! + 2.2, pz + nx * 0.45, 0.9, 1.1, 0.06, angle, true)
  }
}

// palais de justice (1852) : façade classique reconstituée d'après les photos de Wikimedia Commons (2011-2025).
// CONFIRMÉ par les photos : trois grandes baies cintrées à l'étage et au rez-de-chaussée, pilastres cannelés, fronton sculpté, niches à statues
// dans les travées de côté, deux candélabres sur le perron, toit d'ardoise bas. ESTIMÉ : largeur (limitée à l'emprise OSM de 19 m), hauteurs, nombre de marches.
function palaisJustice(l: Lot, shape: Shape, obstacles: Obstacle[]) {
  const r = shape.ring, n = r.length / 2, y = shape.base
  // la façade suit la ligne du coin est (594,7 ; 28,6) au coin ouest (578,9 ; 48,5) : 25 m, les petits décrochements du plan IGN sont alignés
  const near = (qx: number, qz: number) => { let k = 0, m = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(r[2 * i]! - qx, r[2 * i + 1]! - qz); if (d < m) { m = d; k = i } } return k }
  const at = near(594.7, 28.6), j = near(578.9, 48.5), ax = r[2 * at]!, az = r[2 * at + 1]!, bx = r[2 * j]!, bz = r[2 * j + 1]!
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L
  let nx = uz, nz = -ux
  const cx = r.filter((_, k) => k % 2 === 0).reduce((a, b) => a + b, 0) / n, cz = r.filter((_, k) => k % 2 === 1).reduce((a, b) => a + b, 0) / n
  if (((ax + bx) / 2 - cx) * nx + ((az + bz) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
  const W = L + 0.3, hw = L / 2
  const mx = (ax + bx) / 2, mz = (az + bz) / 2, a = Math.atan2(-uz, ux)
  const P = (s: number, d: number): [number, number] => [mx + ux * s + nx * d, mz + uz * s + nz * d]
  const points = outline(shape.ring), top = 15.8
  l.place(0, 0, 0)
  l.prism('palais', points, y - 3, y + top)
  mansard(l, points, y + top, 2.4, 1.6)
  const box = (m: Name, s: number, d: number, h0: number, w: number, h: number, depth: number) => { const [x, z] = P(s, d); l.box(m, x, y + h0, z, w, h, depth, a, true) }
  const arch = (m: Name, s: number, d: number, h0: number, w: number, h: number, depth: number) => { const [x, z] = P(s, d); l.arch(m, x, y + h0, z, w, h, a, depth, true) }
  const GF = 4.4, G2 = 9.0 // niveaux du rez-de-chaussée et de l'étage noble ; le sol de la place est à y + 3,2 m devant la façade (mesuré)
  // soubassement, terrasse et perron (marches ESTIMÉES : trois)
  box('palais', 0, 0.35, 0, W, GF, 0.7)
  box('palais', 0, 1.1, 0, W, GF - 0.05, 1.5)
  for (const [k, d, h] of [[0, 2.15, 3.5], [1, 2.55, 3.8], [2, 2.95, 4.1]] as const) { box('palais', 0, d, 0, 7.2 - k * 0.0, h, 0.42); box('palaisSombre', 0, d + 0.2, h - 0.04, 7.2, 0.04, 0.06) }
  for (const side of [-1, 1]) { box('palais', side * 3.8, 2.55, 0, 0.5, 4.2, 1.5); box('palaisSombre', side * 3.8, 2.55, 4.2, 0.62, 0.1, 1.62) }
  // parapet bas de la terrasse, interrompu devant le perron (CONFIRMÉ : photo de 2023)
  for (const side of [-1, 1]) { box('palais', side * ((4.1 + hw - 0.3) / 2), 1.8, GF - 0.05, hw - 4.4, 0.75, 0.4); box('palaisSombre', side * ((4.1 + hw - 0.3) / 2), 1.8, GF + 0.7, hw - 4.2, 0.1, 0.5) }
  // assises du rez-de-chaussée : joints horizontaux en léger relief, plus sombres que la pierre
  for (let h = GF; h < G2 - 0.6; h += 0.62) box('palaisSombre', 0, 0.02, h, W - 0.1, 0.04, 0.03)
  box('palaisSombre', 0, 0.4, 0, W + 0.1, 1.0, 0.06) // socle plus sombre
  // bandeaux et corniches
  box('palais', 0, 0.2, G2 - 0.45, W + 0.1, 0.6, 0.4)
  box('palais', 0, 0.2, top - 1.1, W + 0.1, 1.0, 0.5)
  box('palais', 0, 0.45, top - 0.15, W + 0.3, 0.5, 1.0)
  box('palais', 0, 0.25, top + 0.35, W, 0.6, 0.5)
  // pilastres (rez-de-chaussée puis étage) avec chapiteaux
  for (const s of [-hw + 0.35, -10.25, -6.95, -2.3, 2.3, 6.95, 10.25, hw - 0.35]) for (const [h0, h1] of [[GF, G2 - 0.5], [G2 + 0.2, top - 1.2]] as const) {
    box('palais', s, 0.18, h0, 0.7, h1 - h0, 0.36)
    box('palais', s, 0.25, h1 - 0.35, 0.95, 0.35, 0.5)
    for (const k of [-0.2, 0, 0.2]) box('metal', s + k, 0.38, h0 + 0.3, 0.04, h1 - h0 - 0.8, 0.04) // cannelures
  }
  // trois grandes baies cintrées, rez-de-chaussée (portes vitrées) et étage (fenêtres à petits bois)
  for (const s of [-4.6, 0, 4.6]) {
    arch('palais', s, 0.1, GF, 3.5, 3.8, 0.3)
    arch('verre', s, 0.33, GF + 0.1, 2.9, 3.5, 0.1)
    box('metal', s, 0.4, GF + 0.1, 0.07, 2.6, 0.05); box('metal', s - 0.9, 0.4, GF + 0.1, 0.05, 2.6, 0.05); box('metal', s + 0.9, 0.4, GF + 0.1, 0.05, 2.6, 0.05)
    arch('palais', s, 0.1, G2 + 0.4, 3.5, 5.1, 0.3)
    arch('verre', s, 0.33, G2 + 0.5, 2.9, 4.8, 0.1)
    for (const k of [-0.95, -0.32, 0.32, 0.95]) box('metal', s + k, 0.4, G2 + 0.5, 0.05, 3.7, 0.05)
    for (const h of [1.3, 2.3, 3.3]) box('metal', s, 0.4, G2 + 0.5 + h, 2.9, 0.05, 0.05)
    box('palais', s, 0.05, G2 - 0.1, 3.9, 0.3, 0.5) // appui de la baie d'étage
  }
  // travées de côté (CONFIRMÉ : photo d'avril 2025) : à côté des trois grandes baies, une travée à niche à statue (petite baie cintrée en bas),
  // puis une travée à fenêtre rectangulaire surmontée d'un fronton triangulaire, à l'étage comme au rez-de-chaussée
  const fronton = (s: number, d: number, h0: number, w: number) => {
    const [x, z] = P(s, d)
    l.add('palais', new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, w * 0.28)]), { depth: 0.3, bevelEnabled: false }).rotateY(a).translate(x, y + h0, z))
  }
  for (const side of [-1, 1]) {
    const s = side * 8.6
    arch('palais', s, 0.1, GF + 0.5, 1.5, 2.9, 0.3); arch('verre', s, 0.33, GF + 0.6, 1.1, 2.6, 0.1); box('metal', s, 0.4, GF + 0.6, 0.05, 1.9, 0.05)
    box('palais', s, 0.3, G2 + 1.0, 1.9, 0.5, 0.5)
    arch('palais', s, 0.1, G2 + 1.1, 1.7, 3.4, 0.3); arch('palaisSombre', s, 0.3, G2 + 1.3, 1.25, 3.0, 0.1)
    const [x, z] = P(s, 0.4)
    l.box('palais', x, y + G2 + 1.2, z, 0.9, 0.6, 0.6, a, true)
    l.cyl('palaisSombre', x, y + G2 + 1.8, z, 0.3, 0.2, 1.5, 10, true); l.cyl('palaisSombre', x, y + G2 + 3.3, z, 0.17, 0.17, 0.3, 8, true)
    const w = side * 11.3
    for (const [h0, h] of [[GF + 0.7, 2.3], [G2 + 1.2, 2.6]] as const) {
      box('palais', w, 0.1, h0 - 0.15, 1.7, h + 0.3, 0.3) // encadrement
      box('verre', w, 0.33, h0, 1.2, h, 0.1); box('metal', w, 0.4, h0, 0.05, h, 0.05); box('metal', w, 0.4, h0 + h * 0.62, 1.2, 0.05, 0.05)
      box('palais', w, 0.25, h0 + h + 0.15, 2.0, 0.22, 0.45) // corniche de la fenêtre
      fronton(w, 0.6, h0 + h + 0.35, 1.9)
    }
  }
  // fronton triangulaire : cadre moulé en relief, tympan en retrait, figures groupées (ESTIMÉES : sept personnages)
  const tri = (hw: number, hh: number) => new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, hh)])
  const frame = tri(8.3, 3.1); frame.holes.push(new THREE.Path([new THREE.Vector2(-7.0, 0), new THREE.Vector2(7.0, 0), new THREE.Vector2(0, 2.4)].reverse()))
  const [gx, gz] = P(0, 1.1), [tx, tz] = P(0, 0.6)
  l.add('palaisSombre', new THREE.ExtrudeGeometry(tri(7.0, 2.4), { depth: 0.4, bevelEnabled: false }).rotateY(a).translate(tx, y + top + 0.95, tz)) // tympan en retrait
  l.add('palais', new THREE.ExtrudeGeometry(frame, { depth: 1.3, bevelEnabled: false }).rotateY(a).translate(gx, y + top + 0.8, gz)) // cadre en relief
  box('palais', 0, 0.55, top + 0.7, 17.0, 0.35, 1.6) // corniche horizontale du fronton
  // figures : trois personnages debout au centre, deux allongés de chaque côté
  for (const [s, h] of [[-1.7, 1.5], [0, 1.9], [1.7, 1.5]] as const) {
    const [x, z] = P(s, 0.75)
    l.cyl('palais', x, y + top + 1.35, z, 0.38, 0.22, h, 8, true); l.cyl('palais', x, y + top + 1.35 + h, z, 0.2, 0.2, 0.34, 8, true)
  }
  for (const s of [-5.4, -3.6, 3.6, 5.4]) { box('palais', s, 0.75, top + 1.35, 1.5, 0.4, 0.5); box('palais', s + (s < 0 ? -0.5 : 0.5), 0.75, top + 1.75, 0.4, 0.3, 0.3) }
  // candélabres du perron et drapeaux
  for (const s of [-3.4, 3.4]) {
    const [x, z] = P(s, 1.2)
    l.cyl('metal', x, y + GF, z, 0.14, 0.09, 3.4, 8, true); l.cyl('metal', x, y + GF + 3.2, z, 0.1, 0.1, 0.3, 8, true)
    for (const k of [-0.5, 0.5]) { const [lx, lz] = P(s + k, 1.2); l.box('verre', lx, y + GF + 3.1, lz, 0.28, 0.4, 0.28, a, true) }
    box('metal', s, 1.2, GF + 3.2, 1.0, 0.05, 0.05)
  }
  for (const [k, colour] of [[-1, 'bleu'], [0, 'blanc'], [1, 'rouge']] as const) {
    const [px, pz] = P(-1.4 + k * 0.5, 0.45)
    l.cyl('metal', px, y + G2 + 0.6, pz, 0.04, 0.04, 2.6, 6, true)
    l.box(colour, px, y + G2 + 2.0, pz, 0.06, 0.9, 0.7, a + Math.PI / 2, true)
  }
  // trois bacs gris à palmiers devant la travée de gauche (CONFIRMÉ : photo de 2023 ; positions ESTIMÉES)
  for (const s of [-hw + 3.0, -hw + 4.6, -hw + 6.2]) {
    const [x, z] = P(s, 3.4)
    l.box('metal', x, y + 3.2, z, 1.0, 0.9, 1.0, a, true)
    l.cyl('bois', x, y + 4.1, z, 0.14, 0.1, 2.4, 6, true)
    // palmes : dix feuilles larges qui rayonnent et retombent (le cône plein ressemblait à une ombrelle verte)
    for (let k = 0; k < 10; k++) {
      const th = k * Math.PI / 5 + 0.2, len = k % 2 ? 1.2 : 1.5, up = k % 2 ? 0.0 : 0.12
      l.box('palme', x + Math.cos(th) * len / 2, y + 6.42 + up, z + Math.sin(th) * len / 2, len, 0.05, 0.42, -th, true)
      l.box('palme', x + Math.cos(th) * (len + 0.3), y + 6.1 + up, z + Math.sin(th) * (len + 0.3), 0.7, 0.05, 0.34, -th, true)
      l.box('palme', x + Math.cos(th) * (len + 0.65), y + 5.7 + up, z + Math.sin(th) * (len + 0.65), 0.45, 0.05, 0.22, -th, true)
    }
    l.cyl('palme', x, y + 6.3, z, 0.18, 0.28, 0.3, 8, true)
    obstacles.push([x, z, 0.55])
  }
  // collisions : terrasse, parapet et marches ne se traversent pas
  for (let s = -hw + 0.4; s <= hw - 0.4; s += 1.2) for (const d of [0.9, 1.7]) obstacles.push([...P(s, d), 0.8] as [number, number, number])
  for (let s = -3.5; s <= 3.5; s += 1.1) obstacles.push([...P(s, 2.6), 0.8] as [number, number, number])
}

function colonne(l: Lot, [x, y, z]: V3) {
  l.place(x, y - 0.3, z)
  for (const [w, base, h] of [[19, 0, 1], [16, 1, 1], [9.5, 2, 8], [10.5, 10, 1]] as const) l.box('taille', 0, base, 0, w, h, w)
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; l.box('metal', Math.sin(a) * 4.8, 4, Math.cos(a) * 4.8, 3.4, 4, 0.1, a, true) }
  l.cyl('taille', 0, 11, 0, 2.9, 2.9, 1.5, 24)
  l.cyl('taille', 0, 12.5, 0, 2.25, 1.85, 33, 32)
  l.cyl('taille', 0, 45.5, 0, 1.9, 3, 1.6, 24)
  l.box('taille', 0, 47.1, 0, 6.4, 0.6, 6.4)
  for (let k = 0; k < 32; k++) l.cyl('metal', Math.cos(k * Math.PI / 16) * 3, 47.7, Math.sin(k * Math.PI / 16) * 3, 0.05, 0.05, 1.1, 5, true)
  l.cyl('taille', 0, 47.7, 0, 1.6, 1.4, 2.4, 20)
  l.dome('plomb', 0, 50.1, 0, 1.4, 0.9, 20)
  // statue en bronze
  l.cyl('metal', 0, 50.9, 0, 0.7, 0.45, 2.2, 10)
  l.add('metal', new THREE.SphereGeometry(0.42, 10, 8).translate(0, 53.5, 0))
}

function alprech(l: Lot, [x, y, z]: V3) {
  l.place(x, y - 0.3, z)
  for (let k = 0; k < 4; k++) l.cyl('beton', 0, k * 0.25, 0, 4.4 - k * 0.5, 4.4 - k * 0.5, 0.25, 24)
  l.cyl('blanc', 0, 1, 0, 1.1, 1, 13.5, 20)
  // escalier extérieur en hélice, signature du phare
  for (let k = 0; k < 90; k++) {
    const a = k * 0.21, h = 1 + k * 0.148
    l.box('blanc', Math.cos(a) * 1.7, h, Math.sin(a) * 1.7, 1.2, 0.12, 0.45, -a)
    l.box('blanc', Math.cos(a) * 2.3, h, Math.sin(a) * 2.3, 0.07, 1, 0.45, -a, true)
  }
  l.cyl('blanc', 0, 14.5, 0, 2.3, 2.3, 0.35, 24)
  l.cyl('metal', 0, 14.85, 0, 1.5, 1.5, 1, 20)
  l.cyl('verre', 0, 15.85, 0, 1.2, 1.2, 1.4, 12)
  l.dome('metal', 0, 17.25, 0, 1.35, 0.9, 16)
}

function nausicaa(l: Lot, shapes: Shape[]) {
  l.place(0, 0, 0)
  for (const shape of shapes) {
    const points = outline(shape.ring), y = shape.base
    l.prism('blanc', points, y - 3, y + shape.h)
    l.prism('plomb', points, y + shape.h, y + shape.h + 0.5)
    facades(points, 3, 3, (x, z, angle, nx, nz) => {
      l.box('verre', x + nx * 0.1, y + 0.3, z + nz * 0.1, 2.7, 3.4, 0.15, angle)
      l.box('bleu', x + nx * 0.2, y + shape.h - 2.4, z + nz * 0.2, 3.1, 1.5, 0.3, angle)
      l.box('metal', x + nx * 0.2, y + 3.9, z + nz * 0.2, 3.1, 0.2, 1.2, angle, true)
      // relief générique de la façade (aucun plan consulté) : ailette verticale blanche entre les travées, seconde bande bleue fine, corniche
      l.box('blanc', x + nx * 0.3, y + 4.1, z + nz * 0.3, 0.45, Math.max(1, shape.h - 7), 0.5, angle, true)
      l.box('bleu', x + nx * 0.15, y + shape.h - 5.4, z + nz * 0.15, 3.1, 0.45, 0.2, angle, true)
      l.box('blanc', x + nx * 0.35, y + shape.h - 0.5, z + nz * 0.35, 3.1, 0.5, 0.8, angle, true)
    })
  }
}
function sign(shapes: Shape[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 512; canvas.height = 96
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ffffff'
  c.font = 'bold 76px Arial'
  c.textAlign = 'center'
  c.fillText('NAUSICAÁ', 256, 76)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({ map, transparent: true })
  const group = new THREE.Group()
  const shape = [...shapes].sort((a, b) => b.h - a.h)[0]
  if (!shape) return group
  const points = outline(shape.ring)
  let best = 0, plate: THREE.Mesh | null = null
  facades(points, 12, 1e9, (x, z, angle, nx, nz, _k, _count, length) => {
    if (length <= best) return
    best = length
    plate ??= new THREE.Mesh(new THREE.PlaneGeometry(16, 3), material)
    plate.position.set(x + nx * 0.5, shape.base + shape.h - 4.5, z + nz * 0.5)
    plate.rotation.y = angle
    group.add(plate)
  })
  return group
}

// coque profilée, pointe vers +x : fond en V arrondi (quille relevée vers l'étrave), étrave pointue et relevée, tableau arrière plat, pont plat. Ligne de flottaison à y = 0,
// pont à y = h (relevé de 25 % à l'étrave). Formes génériques (aucune coque réelle n'est documentée).
function hull(length: number, beam: number, h: number) {
  const N = 14, J = 8, pos: number[] = [], P: number[][][] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = -length / 2 + length * t, u = Math.max(0, (t - 0.55) / 0.45)
    const b = (beam / 2) * (t < 0.55 ? 0.82 + 0.18 * Math.sin((t / 0.55) * Math.PI / 2) : Math.pow(1 - u * u, 0.65))
    const yd = h * (1 + 0.25 * t * t * t), yk = h * (0.08 + 0.55 * u * u)
    const row: number[][] = []
    for (let j = 0; j <= J; j++) { const th = (j / J) * Math.PI / 2; row.push([x, yk + (yd - yk) * (1 - Math.pow(Math.cos(th), 1.7)), b * Math.pow(Math.sin(th), 0.85)]) }
    P.push(row)
  }
  const tri = (a: number[], c: number[], d: number[]) => pos.push(...a, ...c, ...d)
  const m = (q: number[]) => [q[0]!, q[1]!, -q[2]!]
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < J; j++) {
      const a = P[i]![j]!, b = P[i + 1]![j]!, c = P[i + 1]![j + 1]!, d = P[i]![j + 1]!
      tri(a, b, c); tri(a, c, d); tri(m(a), m(c), m(b)); tri(m(a), m(d), m(c))
    }
    const a = P[i]![J]!, b = P[i + 1]![J]! // pont
    tri(a, b, m(b)); tri(a, m(b), m(a))
  }
  const T = P[0]! // tableau arrière
  for (let j = 0; j < J; j++) { tri(T[j]!, T[j + 1]!, m(T[j + 1]!)); tri(T[j]!, m(T[j + 1]!), m(T[j]!)) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}
type Model = Array<{ geometry: THREE.BufferGeometry; material: Name | 'coque'; fine: boolean }>
function model(build: (l: Lot) => void, all: ReturnType<typeof materials>, paint: THREE.Material): Model {
  const l = lot()
  build(l)
  const { root, fine } = l.build(all)
  const name = (m: THREE.Material) => m === paint ? 'coque' : (Object.keys(all) as Name[]).find((k) => all[k] === m)!
  return [root, fine].flatMap((group) => group.children.filter((c): c is THREE.Mesh => c instanceof THREE.Mesh).map((c) => ({ geometry: c.geometry, material: name(c.material as THREE.Material), fine: group === fine })))
}

export function createMonuments(data: Monuments) {
  const all = materials()
  const obstacles: Obstacle[] = []
  const root = new THREE.Group()
  const sites: Array<{ root: THREE.Object3D; fine: THREE.Object3D; box: THREE.Box3; boats: boolean }> = []
  const site = (name: string, build: (l: Lot) => void) => {
    const l = lot()
    build(l)
    const made = l.build(all)
    made.root.name = name
    root.add(made.root)
    sites.push({ ...made, boats: false })
    return made
  }
  site('beffroi', (l) => beffroi(l, data.beffroi))
  site('basilique', (l) => basilique(l, data.basilique))
  site('remparts', (l) => ramparts(l, data, obstacles))
  site('château', (l) => chateau(l, data.chateau))
  if (!rempartsOff()) site('fontaine Louis XVI', louis16)
  site('hôtel de ville', (l) => { for (const s of data.hotel) townHouse(l, s, 'brique', [0, 4.4, 8.8, 12], true) })
  site('palais de justice', (l) => palaisJustice(l, data.palais, obstacles))
  site('colonne', (l) => colonne(l, data.colonne))
  site('phare d’Alprech', (l) => alprech(l, data.alprech))
  site('Nausicaá', (l) => nausicaa(l, data.nausicaa)).root.add(sign(data.nausicaa))

  // --- port : ouvrages
  const port = data.port
  site('pontons', (l) => {
    l.place(0, 0, 0)
    for (const pier of port.piers) {
      const y = Math.max(0.2, pier.pts[0]![2]!), deck = pier.floating ? 0.5 : 1.6, material: Name = pier.floating ? 'bois' : 'beton'
      if (pier.area) l.prism(material, pier.pts, y - 1, y + deck)
      else for (let i = 1; i < pier.pts.length; i++) {
        const [ax, az] = pier.pts[i - 1]!, [bx, bz] = pier.pts[i]!, length = Math.hypot(bx! - ax!, bz! - az!), angle = Math.atan2(-(bz! - az!), bx! - ax!)
        l.box(material, (ax! + bx!) / 2, y + deck - 0.4, (az! + bz!) / 2, length + 0.4, 0.4, pier.floating ? 2.2 : 3, angle)
        for (let t = 3; t < length; t += 7) l.cyl('metal', ax! + (bx! - ax!) * t / length, y - 2, az! + (bz! - az!) * t / length, 0.22, 0.22, deck + (pier.floating ? 2.6 : 2), 8, true)
      }
    }
  })
  site('digues', (l) => {
    l.place(0, 0, 0)
    for (const b of port.breakwaters) l.prism('roche', b.pts, -4, 5.5)
  })
  site('portique à bateaux et feux', (l) => {
    const [x, y, z] = port.hoist
    l.place(x, y, z, 0.6)
    for (const dx of [-5, 5]) for (const dz of [-4, 4]) { l.box('bleu', dx, 0.9, dz, 0.7, 9, 0.7); l.add('metal', new THREE.CylinderGeometry(0.8, 0.8, 0.6, 14).rotateX(Math.PI / 2).translate(dx, 0.8, dz)); obstacles.push([x + Math.cos(0.6) * dx + Math.sin(0.6) * dz, z - Math.sin(0.6) * dx + Math.cos(0.6) * dz, 0.7]) }
    for (const dz of [-4, 4]) l.box('bleu', 0, 9.9, dz, 11, 0.9, 0.8)
    l.box('bleu', -5, 9.9, 0, 0.8, 0.9, 8)
    for (const dx of [-2.5, 2.5]) for (const dz of [-1.8, 1.8]) l.box('metal', dx, 3.5, dz, 0.1, 6.4, 0.1, 0, true)
    for (const [px, py, pz, h] of port.lights as Array<[number, number, number, number]>) {
      l.place(px, Math.max(py, 5.5), pz)
      l.cyl('blanc', 0, 0, 0, 1.6, 1.1, h * 0.8, 16)
      l.cyl('rouge', 0, h * 0.8, 0, 1.6, 1.6, 0.4, 16)
      l.cyl('verre', 0, h * 0.8 + 0.4, 0, 0.9, 0.9, h * 0.12, 10)
      l.dome('rouge', 0, h * 0.92 + 0.4, 0, 1, h * 0.08, 14)
    }
  })

  // --- bateaux et mobilier de quai : modèles répétés (instances), par cases de 250 m
  const paint = new THREE.MeshStandardMaterial({ roughness: 0.45, side: THREE.DoubleSide })
  const withPaint = { ...all, coque: paint }
  const make = (build: (l: Lot) => void) => model(build, withPaint as never, paint)
  const coque = 'coque' as Name
  const models: Model[] = [
    // voilier : rouf bas avec pare-brise incliné, hublots, capot, mât, bôme, haubans
    make((l) => {
      l.add(coque, hull(8.4, 2.8, 1).translate(0, -0.15, 0))
      l.box('blanc', -0.8, 0.85, 0, 2.8, 0.42, 1.7)
      l.add('blanc', new THREE.BoxGeometry(1.1, 0.1, 1.7).rotateZ(0.3).translate(0.85, 1.22, 0))
      l.box('bois', -2.1, 1.27, 0, 0.8, 0.12, 0.9, 0, true)
      for (const sz of [-0.86, 0.86]) for (const hx of [-1.5, -0.7, 0.1]) l.box('verre', hx, 0.98, sz, 0.5, 0.16, 0.03, 0, true)
      l.box('bois', -3.2, 0.85, 0, 1.8, 0.05, 1.3, 0, true)
      l.cyl('blanc', 0.5, 0.85, 0, 0.07, 0.05, 10.5, 6)
      l.box('blanc', -1.4, 2, 0, 3.8, 0.12, 0.12, 0, true)
      l.box('bleu', -1.4, 2.12, 0, 3.4, 0.22, 0.24, 0, true)
      l.add('metal', new THREE.CylinderGeometry(0.012, 0.012, 11.4, 4).rotateZ(-0.404).translate(-1.75, 6.1, 0), true)
      l.add('metal', new THREE.CylinderGeometry(0.012, 0.012, 10.8, 4).rotateZ(0.35).translate(2.35, 6.3, 0), true)
      for (const sz of [-1.2, 1.2]) l.add('metal', new THREE.CylinderGeometry(0.01, 0.01, 8.2, 4).rotateX(sz > 0 ? -0.15 : 0.15).translate(0.5, 5.2, sz / 2), true)
      for (const sz of [-1.2, 1.2]) l.box('metal', 0.3, 1.2, sz, 7, 0.03, 0.03, 0, true)
    }),
    // vedette : pare-brise incliné, montants, vitres latérales, rambarde, toit débordant
    make((l) => {
      l.add(coque, hull(7, 2.7, 1.15).translate(0, -0.2, 0))
      l.box('blanc', -0.4, 0.95, 0, 2.6, 1.0, 2)
      l.box('verre', -0.4, 1.5, 0, 2.7, 0.45, 2.05, 0, true)
      for (const px of [-1.7, -0.4, 0.9]) for (const sz of [-1.03, 1.03]) l.box('blanc', px, 1.45, sz, 0.12, 0.55, 0.05, 0, true)
      l.add('verre', new THREE.BoxGeometry(0.06, 0.6, 2).rotateZ(0.45).translate(1.1, 1.75, 0), true)
      l.box('blanc', -0.5, 2.05, 0, 3.2, 0.12, 2.3, 0, true)
      l.box('metal', -3.2, 0.9, 0, 0.5, 0.8, 0.7, 0, true)
      for (const sz of [-1, 1]) { l.box('metal', 1.6, 1.15, sz * 1.05, 2.4, 0.03, 0.03, 0, true); for (const rx of [0.5, 1.3, 2.1]) l.cyl('metal', rx + 0.3, 0.95, sz * 1.05, 0.015, 0.015, 0.25, 4, true) }
      l.cyl('metal', -0.4, 2.17, 0, 0.015, 0.015, 1.4, 4, true)
      l.box('rouge', -0.4, 2.17, 0.45, 0.1, 0.1, 0.1, 0, true)
    }),
    make((l) => {
      l.add(coque, hull(17, 5.6, 2.3).translate(0, -0.5, 0))
      l.add('metal', hull(17.15, 5.75, 0.2).translate(0, 1.75, 0))
      // chalutier : timonerie à l'avant, pont de travail à l'arrière avec portique, tambour et mât
      l.box('blanc', 2.6, 1.8, 0, 4.2, 2.6, 3.7)
      l.box('verre', 3.2, 3.45, 0, 3.0, 0.75, 3.8)
      l.box('blanc', 2.9, 4.0, 0, 3.6, 0.15, 4.0)
      l.box('bleu', 2.6, 2.75, 0, 4.25, 0.22, 3.75)
      l.box('bleu', 3.6, 4.45, 0, 0.5, 0.4, 0.9, 0, true)
      l.box('blanc', 1.2, 4.3, 0, 1.6, 0.8, 2.2)
      l.cyl('metal', 1.6, 4.7, 0, 0.07, 0.05, 3.2, 6)
      l.box('metal', 1.6, 7.6, 0, 0.1, 0.1, 1.4, 0, true)
      l.cyl('metal', 6.2, 1.8, 0, 0.12, 0.08, 1.6, 8)
      for (const side of [-2.3, 2.3]) l.box('rouge', -6.6, 1.8, side, 0.3, 3.6, 0.3)
      l.box('rouge', -6.6, 5.3, 0, 0.3, 0.3, 4.9)
      l.add('metal', new THREE.CylinderGeometry(0.9, 0.9, 2.8, 12).rotateX(Math.PI / 2).translate(-3.6, 2.6, 0), true)
      l.box('bois', -1.2, 1.85, 1.4, 2.2, 0.6, 1.2, 0, true)
      l.box('bois', -1.2, 1.85, -1.4, 2.2, 0.6, 1.2, 0, true)
      for (const side of [-2.65, 2.65]) l.box('blanc', 0, 2.2, side, 14, 0.6, 0.1, 0, true)
      l.add('rouge', new THREE.SphereGeometry(0.4, 8, 6).translate(-0.4, 2.5, 0.2), true)
    }),
    make((l) => { l.cyl('metal', 0, 0, 0, 0.2, 0.16, 0.45, 10); l.cyl('metal', 0, 0.45, 0, 0.28, 0.24, 0.16, 10) }), // borne d'amarrage
    make((l) => { l.add('metal', new THREE.TorusGeometry(0.55, 0.22, 6, 12).translate(0, -0.8, 0)) }), // défense : pneu contre le quai
    make((l) => { l.cyl('metal', 0, 0, 0, 0.14, 0.09, 8, 8); l.box('metal', 0.5, 7.9, 0, 1.2, 0.12, 0.16); l.box('verre', 1, 7.75, 0, 0.6, 0.18, 0.36) }), // lampadaire de quai
    // petit chalutier côtier (~11 m) : timonerie à l'avant, portique en A à l'arrière, tambour de filet, caisses
    make((l) => {
      l.add(coque, hull(11, 3.6, 1.6).translate(0, -0.3, 0))
      l.add('metal', hull(11.1, 3.7, 0.15).translate(0, 1.2, 0))
      l.box('blanc', 1.6, 2.1, 0, 2.2, 1.6, 2.4)
      l.box('verre', 2.2, 2.35, 0, 1.2, 0.5, 2.45)
      l.box('blanc', 1.7, 3.0, 0, 2.6, 0.1, 2.7)
      l.cyl('metal', 1.2, 3.1, 0, 0.05, 0.04, 2.6, 6)
      l.box('bleu', 1.6, 1.45, 0, 2.25, 0.18, 2.45)
      for (const side of [-1.35, 1.35]) l.box('rouge', -3.9, 2.2, side, 0.2, 2.1, 0.2)
      l.box('rouge', -3.9, 3.3, 0, 0.2, 0.2, 2.9)
      l.add('metal', new THREE.CylinderGeometry(0.6, 0.6, 1.9, 10).rotateX(Math.PI / 2).translate(-2.2, 1.9, 0), true)
      l.box('bois', -0.6, 1.55, 0.9, 1.4, 0.45, 0.9, 0, true)
      l.box('bois', -0.6, 1.55, -0.9, 1.4, 0.45, 0.9, 0, true)
    }),
    // bateau d'excursion (~14 m) : cabine vitrée sur toute la longueur, étage de timonerie, pont arrière ouvert
    make((l) => {
      l.add(coque, hull(14, 4.2, 1.8).translate(0, -0.35, 0))
      l.add('metal', hull(14.1, 4.3, 0.15).translate(0, 1.4, 0))
      l.box('blanc', 0.8, 2.05, 0, 8.6, 1.2, 3.6)
      for (const sz of [-1.82, 1.82]) l.box('verre', 0.8, 2.2, sz, 8.0, 0.5, 0.03, 0, true)
      l.box('blanc', 0.8, 2.75, 0, 8.9, 0.12, 3.9)
      l.box('blanc', 2.8, 3.3, 0, 2.6, 0.9, 2.6)
      l.box('verre', 3.5, 3.4, 0, 1.2, 0.5, 2.65, 0, true)
      l.box('blanc', 2.9, 3.8, 0, 3.0, 0.1, 3.0, 0, true)
      l.cyl('metal', 1.5, 3.9, 0, 0.04, 0.04, 2.2, 6, true)
      for (const sz of [-1.9, 1.9]) l.box('metal', -4.2, 1.9, sz, 2.2, 0.04, 0.04, 0, true)
      l.box('bleu', 0.8, 1.45, 0, 8.65, 0.18, 3.65)
    }),
  ]
  // 2 chalutiers sur 4 gardent le grand modèle, 1 est côtier, 1 est un bateau d'excursion (tirage fixé par la position)
  const silhouette = (b: number[]) => Math.abs(Math.floor(b[0]! * 0.37 + b[2]! * 0.73)) % 4
  type Item = { x: number; y: number; z: number; angle: number; color: string }
  const COLORS = [['#f2f2ee', '#f2f2ee', '#f2f2ee', '#1f4d7a', '#8c2f2a'], ['#f2f2ee', '#f2f2ee', '#dfe6ea', '#27466b', '#f2f2ee'], ['#f2f2ee', '#f2f2ee', '#f2f2ee', '#1d4f8c', '#2a7fb8']]
  const groups: Item[][] = [
    ...[0, 1, 2].map((type) => port.boats.filter((b) => b[4] === type && (type !== 2 || silhouette(b) < 2)).map((b) => ({ x: b[0]!, y: Math.max(0.2, b[1]!), z: b[2]!, angle: b[3]!, color: COLORS[type]![b[5]!]! }))),
    port.bollards.map((b) => ({ x: b[0]!, y: b[1]!, z: b[2]!, angle: 0, color: '#fff' })),
    port.fenders.map((b) => ({ x: b[0]!, y: b[1]!, z: b[2]!, angle: b[3]!, color: '#fff' })),
    port.lamps.map((b) => ({ x: b[0]!, y: b[1]!, z: b[2]!, angle: 0, color: '#fff' })),
    ...[2, 3].map((v) => port.boats.filter((b) => b[4] === 2 && silhouette(b) === v).map((b) => ({ x: b[0]!, y: Math.max(0.2, b[1]!), z: b[2]!, angle: b[3]!, color: v === 3 ? '#27466b' : COLORS[2]![b[5]!]! }))),
  ]
  for (const p of [...port.bollards, ...port.lamps]) obstacles.push([p[0]!, p[2]!, 0.22])
  const cells = new Map<string, Array<{ kind: number; items: Item[] }>>()
  groups.forEach((items, kind) => {
    const byCell = new Map<string, Item[]>()
    for (const item of items) {
      const key = `${Math.floor(item.x / 250)},${Math.floor(item.z / 250)}`
      if (!byCell.has(key)) byCell.set(key, [])
      byCell.get(key)!.push(item)
    }
    for (const [key, list] of byCell) { if (!cells.has(key)) cells.set(key, []); cells.get(key)!.push({ kind, items: list }) }
  })
  const dummy = new THREE.Object3D()
  for (const [cell, entries] of cells) {
    const group = new THREE.Group(), fine = new THREE.Group()
    group.name = `bateaux et mobilier de quai ${cell}`
    for (const { kind, items } of entries) for (const part of models[kind]!) {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material === 'coque' ? paint : all[part.material], items.length)
      items.forEach((item, i) => {
        dummy.position.set(item.x, item.y, item.z)
        dummy.rotation.set(0, item.angle, 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        if (part.material === 'coque') mesh.setColorAt(i, new THREE.Color(item.color))
      })
      mesh.computeBoundingSphere()
      mesh.castShadow = (kind < 3 || kind > 5) && !part.fine
      // pneus et bornes : trop petits pour être vus de loin
      ;(part.fine || kind === 3 || kind === 4 ? fine : group).add(mesh)
    }
    group.add(fine)
    root.add(group)
    sites.push({ root: group, fine, box: new THREE.Box3().setFromObject(group), boats: true })
  }

  const flat = new THREE.Vector3()
  // éditeur : un monument entier peut être masqué, déplacé, tourné ou agrandi (corrections « monument:<nom> » : x, z = décalage en m)
  const masques = new Set<THREE.Object3D>(), bases = sites.map((s) => s.box.clone())
  type Correction = { cle: string; supprime?: boolean; x?: number; y?: number; z?: number; angle?: number; echelle?: number; q?: number[] }
  // morceaux de mur modifiés : le rempart est rebâti seulement si ces corrections ont changé (les collisions d'origine restent)
  let dernierMurs = ''
  const appliquer = (list: Correction[]) => {
    const mc = list.filter((k) => k.cle.startsWith('mur:')), cle = JSON.stringify(mc)
    const r = sites.findIndex((s) => s.root.name === 'remparts')
    if (cle !== dernierMurs && r >= 0) {
      dernierMurs = cle
      murs = new Map(mc.map((k) => [Number(k.cle.slice(4)), k]))
      const l = lot()
      ramparts(l, data, [])
      const made = l.build(all)
      made.root.name = 'remparts'
      const vieux = sites[r]!.root
      masques.delete(vieux); root.remove(vieux)
      vieux.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose() })
      root.add(made.root)
      sites[r] = { ...made, boats: false }; bases[r] = made.box.clone()
    }
    sites.forEach((s, i) => {
      const c = list.find((k) => k.cle === `monument:${s.root.name}`), base = bases[i]!
      masques.delete(s.root)
      s.root.position.set(0, 0, 0); s.root.quaternion.identity(); s.root.scale.setScalar(1); s.box.copy(base)
      if (!c) return
      if (c.supprime) { masques.add(s.root); return }
      const centre = base.getCenter(new THREE.Vector3()), k = c.echelle ?? 1
      const q = c.q ? new THREE.Quaternion(...(c.q as [number, number, number, number])) : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.angle ?? 0)
      s.root.quaternion.copy(q); s.root.scale.setScalar(k)
      // le pivot est le centre du monument (pied du monument pour la hauteur) ; q = rotation complète des trois anneaux
      const P = new THREE.Vector3(centre.x, base.min.y, centre.z), RP = P.clone().applyQuaternion(q)
      s.root.position.set(P.x - k * RP.x + (c.x ?? 0), P.y - k * RP.y, P.z - k * RP.z + (c.z ?? 0))
      s.root.updateMatrix(); s.box.copy(base).applyMatrix4(s.root.matrix)
    })
  }
  return {
    root, obstacles,
    edition: { appliquer, murs: data.walls as number[][], matieres: all as Record<string, THREE.Material>, centre: (root: THREE.Object3D) => { const i = sites.findIndex((s) => s.root === root); return i < 0 ? null : sites[i]!.box.getCenter(new THREE.Vector3()) } },
    // auvents de quai (rails.ts les redessine ouverts sur poteaux ; liste calculée par tools/boulogne/rails-auvents.py) ; &rails=non = blocs d'origine
    hidden: (tile: string) => new Set([...data.masks[tile] ?? [], ...tile === '1204_14141' && !rempartsOff() ? [145] : [], ...new URLSearchParams(location.search).get('rails') === 'non' ? [] : AUVENTS[tile] ?? []]),
    names: () => root.children.map((c) => c.name).filter(Boolean),
    // de loin : volumes seuls ; au-delà de la portée d'affichage : rien (le sol n'y est pas)
    update(camera: THREE.Vector3, far: number, detail: number) {
      for (const s of sites) {
        const d = s.box.distanceToPoint(flat.set(camera.x, Math.max(s.box.min.y, Math.min(camera.y, s.box.max.y)), camera.z))
        // la silhouette des monuments se voit de loin ; bateaux et petits détails seulement plus près, selon la qualité
        s.root.visible = !masques.has(s.root) && d < (s.boats ? Math.min(far, detail * 4) : far)
        s.fine.visible = d < detail * (s.boats ? 0.8 : 1.4)
      }
    },
  }
}
