import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// Voiture procédurale partagée : l'avant regarde -Z, le sol est à y = 0.
export type BaseStyle = 'sport' | 'sedan' | 'compact' | 'suv' | 'wagon' | 'van' | 'scooter' | 'truck' | 'bus'
// variantes : autres modèles (autre couleur d'origine) de la même carrosserie ; mêmes cotes, même physique, même son
export const VARIANTS = { sedan2: 'sedan', sedan3: 'sedan', compact2: 'compact', compact3: 'compact', mobilite: 'compact', suv2: 'suv', suv3: 'suv', suv4: 'suv', drafter: 'sport', iota: 'van', caddy: 'compact', towtruck: 'van', scooter2: 'scooter', scooter3: 'scooter', scooter4: 'scooter', scooter5: 'scooter', scooter6: 'scooter', scooter7: 'scooter', scooter8: 'scooter', scooter9: 'scooter', van2: 'van' } as const satisfies Record<string, BaseStyle>
export type CarStyle = BaseStyle | keyof typeof VARIANTS
export const baseStyle = (style: CarStyle): BaseStyle => (VARIANTS as Record<string, BaseStyle>)[style] ?? (style as BaseStyle)
export type Part = 'paint' | 'glass' | 'dark' | 'chrome' | 'tire' | 'head' | 'tail' | `model:${CarStyle}`

type Spec = {
  width: number; length: number; wheel: number; axle: number
  nose: number; hood: number; belt: number; roof: number; deck: number
  // z de la base du pare-brise, début et fin du toit, base de la lunette
  cabin: [number, number, number, number]
}

// Cotes de véhicules courants d'aujourd'hui (longueur, largeur sans rétros, empattement = 2 × axle), carrosseries génériques sans marque :
// citadine 4,05 m · berline 4,70 m · break 4,65 m · SUV compact 4,50 m · coupé 4,50 m · fourgon 5,40 m
const BASE_SPECS: Record<BaseStyle, Spec> = {
  sport: { width: 1.88, length: 4.5, wheel: 0.35, axle: 1.35, nose: 0.66, hood: 0.88, belt: 0.98, roof: 1.28, deck: 0.98, cabin: [-0.7, 0.1, 0.7, 1.6] },
  sedan: { width: 1.84, length: 4.7, wheel: 0.35, axle: 1.4, nose: 0.74, hood: 0.92, belt: 1.02, roof: 1.46, deck: 1.0, cabin: [-0.95, -0.3, 0.9, 1.6] },
  compact: { width: 1.76, length: 4.05, wheel: 0.32, axle: 1.28, nose: 0.72, hood: 0.88, belt: 0.98, roof: 1.46, deck: 1.0, cabin: [-0.85, -0.1, 0.95, 1.7] },
  wagon: { width: 1.84, length: 4.65, wheel: 0.35, axle: 1.4, nose: 0.74, hood: 0.92, belt: 1.02, roof: 1.5, deck: 1.3, cabin: [-0.95, -0.25, 1.55, 2.2] },
  suv: { width: 1.86, length: 4.5, wheel: 0.37, axle: 1.35, nose: 0.9, hood: 1.08, belt: 1.12, roof: 1.65, deck: 1.15, cabin: [-0.9, -0.35, 1.4, 2.1] },
  // trottinette électrique debout (Dualtron Aminia) : cotes du modèle 3D, 1,17 m de long, guidon 0,66 m
  // autobus urbain (modèle fourni, taille réelle) : 12,74 m de long, 2,6 m de large sans rétros, 3,33 m de haut, roues de 1,04 m ; empattement 7,45 m
  bus: { width: 2.6, length: 12.74, wheel: 0.52, axle: 3.725, nose: 1.2, hood: 1.5, belt: 1.5, roof: 3.33, deck: 2.5, cabin: [-5.5, -5, 5.5, 6] },
  scooter: { width: 0.66, length: 1.17, wheel: 0.108, axle: 0.42, nose: 0.5, hood: 0.5, belt: 0.5, roof: 1.15, deck: 0.2, cabin: [0, 0, 0, 0] },
  van: { width: 2.05, length: 5.4, wheel: 0.36, axle: 1.7, nose: 0.9, hood: 1.05, belt: 1.3, roof: 2.3, deck: 2.25, cabin: [-1.6, -1.1, -0.2, 0.0] },
  // poids lourd plateau (Scania, modèle fourni) : 6,4 m de long, 2,55 m de large, 3,6 m de haut, roues de 0,99 m ; empattement avant → milieu des essieux arrière 3,25 m
  truck: { width: 2.55, length: 6.4, wheel: 0.495, axle: 1.62, nose: 0.9, hood: 1.05, belt: 1.3, roof: 3.6, deck: 2.25, cabin: [-1.6, -1.1, -0.2, 0.0] },
}
export const CAR_SPECS = { ...BASE_SPECS, ...Object.fromEntries(Object.entries(VARIANTS).map(([name, base]) => [name, BASE_SPECS[base]])), scooter2: { ...BASE_SPECS.scooter, width: 0.7, length: 1.16, wheel: 0.116, axle: 0.46, roof: 1.12, deck: 0.27 }, scooter6: { ...BASE_SPECS.scooter, width: 0.66, length: 1.45, wheel: 0.29, axle: 0.555, roof: 1.18, deck: 0.3 }, scooter5: { ...BASE_SPECS.scooter, width: 0.58, length: 0.6, wheel: 0.21, axle: 0.21, roof: 0.61, deck: 0.15 }, scooter4: { ...BASE_SPECS.scooter, width: 0.56, length: 1.1, wheel: 0.14, axle: 0.395, roof: 1.15, deck: 0.28 }, scooter3: { ...BASE_SPECS.scooter, width: 0.64, length: 1.18, wheel: 0.11, axle: 0.482, roof: 1.12, deck: 0.254 },
  // scooter de mobilité (modèle fourni) : 0,57 m de large, 1,36 m de long, 0,95 m de haut, roues de 0,28 m ; empattement 1,03 m
  mobilite: { ...BASE_SPECS.compact, width: 0.57, length: 1.36, wheel: 0.14, axle: 0.51, roof: 0.95, deck: 0.5 },
  // vélo « Crusher » (modèle fourni) : 0,78 m de large (guidon), 1,25 m de long, roues de 0,27 m ; empattement 0,99 m
  scooter7: { ...BASE_SPECS.scooter, width: 0.78, length: 1.3, wheel: 0.27, axle: 0.4933, roof: 1.12, deck: 0.3 },
  // fauteuil roulant (modèle fourni) : 0,62 m de large, 1,12 m de long, grandes roues de 0,311 m, roulettes de 0,101 m ; empattement 0,41 m
  scooter8: { ...BASE_SPECS.scooter, width: 0.62, length: 1.12, wheel: 0.311, axle: 0.2063, roof: 0.92, deck: 0.42 },
  // scooter Nimbe (modèle fourni, avec ses pièces en option) : 0,75 m de large (rétros compris), 1,75 m de long, roues de 0,23 m ; empattement 1,28 m
  scooter9: { ...BASE_SPECS.scooter, width: 0.75, length: 1.75, wheel: 0.23, axle: 0.638, roof: 1.24, deck: 0.3 },
  // navette (modèle fourni, avec ses roues et son antenne) : 2,37 m de large rétros compris, 5,27 m de long, 2,02 m de haut, roues de 0,335 m ; empattement 3,3 m
  van2: { ...BASE_SPECS.van, width: 2.2, length: 5.27, wheel: 0.335, axle: 1.6612, roof: 2.02, deck: 1.0 },
  // coupé Drafter (modèle fourni, export ExtraireModele) : 2,05 m de large rétros compris, 4,69 m de long, 1,37 m de haut, pneus de 0,338 m ; empattement 2,77 m
  // camion Iota (châssis-cabine, modèle fourni, export ExtraireModele) : 2,2 m de large rétros compris, 5,33 m de long, 2,19 m de haut, pneus de 0,42 m, roues arrière jumelées ; empattement 3,3 m
  iota: { ...BASE_SPECS.van, width: 2.2, length: 5.33, wheel: 0.42, axle: 1.6498, roof: 2.19, deck: 1.0 },
  // voiturette de golf Caddy (modèle fourni, export ExtraireModele) : 1,38 m de large, 2,44 m de long, 1,94 m de haut avec le toit, roues de 0,25 m (estimées) ; empattement 1,86 m
  caddy: { ...BASE_SPECS.compact, width: 1.38, length: 2.44, wheel: 0.25, axle: 0.93, roof: 1.94, deck: 1.0 },
  // camion dépanneuse (châssis-cabine à 3 essieux, modèle fourni, export ExtraireModele) : 2,5 m de large, 6,4 m de long, 3,07 m de haut avec le plateau, pneus de 0,45 m (données du jeu), roues arrière jumelées ; empattement 4,33 m
  towtruck: { ...BASE_SPECS.van, width: 2.5, length: 7.4, wheel: 0.45, axle: 2.163, roof: 3.07, deck: 1.0 },
  drafter: { ...BASE_SPECS.sport, width: 2.05, length: 4.69, wheel: 0.338, axle: 1.3849, roof: 1.37, deck: 1.0 } } as Record<CarStyle, Spec>

export const carMaterials = {
  glass: new THREE.MeshPhysicalMaterial({ color: '#0b151b', roughness: 0.03, metalness: 0.55, clearcoat: 1, transparent: true, opacity: 0.9, envMapIntensity: 1.6, side: THREE.DoubleSide }),
  dark: new THREE.MeshStandardMaterial({ color: '#0c0e10', roughness: 0.55, metalness: 0.2 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d9dde0', roughness: 0.16, metalness: 1 }),
  tire: new THREE.MeshStandardMaterial({ color: '#111213', roughness: 0.88 }),
  head: new THREE.MeshStandardMaterial({ color: '#eef4ff', emissive: '#dce9ff', emissiveIntensity: 2.2, roughness: 0.1 }),
  tail: new THREE.MeshStandardMaterial({ color: '#7a0b08', emissive: '#ff2416', emissiveIntensity: 1.8, roughness: 0.15 }),
}

// Garde les reflets du ciel mais atténue la tache du soleil, qui saturait l'image en blanc.
export function tameSpecular<T extends THREE.Material>(material: T, strength: number): T {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular *= ${strength.toFixed(3)};
      #ifdef USE_CLEARCOAT
        clearcoatSpecularDirect *= ${strength.toFixed(3)};
      #endif`)
  }
  material.customProgramCacheKey = () => `vice-tame-${strength}`
  return material
}

export const carPaint = (color: string) =>
  tameSpecular(new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03 }), 0.3)

type Bucket = Partial<Record<Part, THREE.BufferGeometry[]>>

function put(bucket: Bucket, part: Part, geometry: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone()
  flat.deleteAttribute('uv')
  flat.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
  ;(bucket[part] ??= []).push(flat)
}

const merge = (bucket: Bucket) =>
  Object.entries(bucket).map(([part, list]) => [part as Part, mergeGeometries(list)!] as const)

// Interpolation douce d'une courbe [z, valeur] (z croissants).
function curve(points: Array<[number, number]>, z: number) {
  let i = 0
  while (i < points.length - 2 && z > points[i + 1]![0]) i++
  const [az, av] = points[i]!, [bz, bv] = points[i + 1]!
  const t = THREE.MathUtils.clamp((z - az) / (bz - az), 0, 1)
  return av + (bv - av) * t * t * (3 - 2 * t)
}

// Surface tendue entre des sections de même nombre de points.
function loft(sections: THREE.Vector3[][], capEnds: boolean) {
  const positions: number[] = []
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i]!, b = sections[i + 1]!
    for (let j = 0; j < a.length - 1; j++) {
      tri(a[j]!, a[j + 1]!, b[j]!)
      tri(a[j + 1]!, b[j + 1]!, b[j]!)
    }
  }
  if (capEnds) for (const [section, front] of [[sections[0]!, true], [sections[sections.length - 1]!, false]] as const) {
    const centre = section.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(section.length)
    for (let j = 0; j < section.length - 1; j++) {
      if (front) tri(centre, section[j + 1]!, section[j]!)
      else tri(centre, section[j]!, section[j + 1]!)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return toCreasedNormals(geometry, THREE.MathUtils.degToRad(42))
}

function beam(bucket: Bucket, part: Part, from: THREE.Vector3, to: THREE.Vector3, radius: number) {
  const direction = to.clone().sub(from)
  const length = direction.length()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  const e = new THREE.Euler().setFromQuaternion(q)
  const mid = from.clone().add(to).multiplyScalar(0.5)
  put(bucket, part, new THREE.CylinderGeometry(radius, radius, length, 6), mid.x, mid.y, mid.z, e.x, e.y, e.z)
}

const bodies = new Map<CarStyle, ReturnType<typeof merge>>()

export function carBody(style: CarStyle, withoutWheels = false) {
  const real = models.get(style)
  if (real) return [[`model:${style}` as Part, withoutWheels && real.wheels.length ? real.body : real.geometry]] as ReturnType<typeof merge>
  const cached = bodies.get(style)
  if (cached) return cached
  const s = CAR_SPECS[style]
  const half = s.length / 2, w = s.width / 2
  const [c0, c1, c2, c3] = s.cabin
  const b: Bucket = {}

  const halfWidth = (z: number) => curve([[-half, w * 0.74], [-half + 0.28, w * 0.94], [-s.axle, w], [0, w * 0.95], [s.axle, w * 1.01], [half - 0.28, w * 0.95], [half, w * 0.8]], z)
  const top = (z: number) => curve([[-half, s.nose - 0.03], [-half + 0.22, s.nose + 0.05], [-s.axle, s.hood], [c0, s.belt], [c3, s.deck], [half - 0.12, s.deck - 0.02], [half, s.deck - 0.16]], z)
  const arch = s.wheel + 0.05
  const sill = (z: number) => curve([[-half, 0.4], [-half + 0.3, 0.26], [half - 0.35, 0.28], [half, 0.46]], z)
  const bottom = (z: number) => {
    let y = sill(z)
    for (const axle of [-s.axle, s.axle]) {
      const d = Math.abs(z - axle)
      if (d < arch) y = Math.max(y, s.wheel + Math.sqrt(arch * arch - d * d))
    }
    return y
  }

  const sections: THREE.Vector3[][] = []
  const stations = 96
  for (let i = 0; i <= stations; i++) {
    const z = -half + (i / stations) * s.length
    const hw = halfWidth(z), t = top(z), y0 = Math.min(bottom(z), t - 0.07), h = t - sill(z)
    // les flancs gardent leur galbe ; l'arche de roue ne fait que les rogner
    const side = (f: number) => Math.max(y0, sill(z) + h * f)
    const right: Array<[number, number]> = [
      [hw * 0.9, y0], [hw * 0.985, side(0.14)], [hw, side(0.45)], [hw * 0.965, side(0.6)],
      [hw * 0.995, side(0.74)], [hw * 0.94, t - 0.045], [hw * 0.8, t - 0.004], [hw * 0.42, t + 0.028],
    ]
    const ring = [...right, [0, t + 0.036] as [number, number], ...[...right].reverse().map(([x, y]) => [-x, y] as [number, number]), right[0]!]
    sections.push(ring.map(([x, y]) => new THREE.Vector3(x, y, z)))
  }
  put(b, 'paint', loft(sections, true))

  // Habitacle : pare-brise, vitres, lunette en verre ; toit et montants peints.
  const baseW = w * 0.86, roofW = w * 0.64
  const station = (z: number, y: number, topW: number) => {
    const base = top(z) - 0.02
    return [
      new THREE.Vector3(baseW, base, z), new THREE.Vector3(topW, y - 0.05, z), new THREE.Vector3(topW * 0.62, y, z),
      new THREE.Vector3(-topW * 0.62, y, z), new THREE.Vector3(-topW, y - 0.05, z), new THREE.Vector3(-baseW, base, z),
    ]
  }
  const front = station(c0, top(c0) + 0.02, baseW * 0.96)
  const roofFront = station(c1, s.roof, roofW)
  const roofMid = station((c1 + c2) / 2, s.roof + 0.045, roofW)
  const roofBack = station(c2, s.roof, roofW)
  const back = station(c3, top(c3) + 0.02, baseW * 0.96)
  put(b, 'glass', loft([front, roofFront, roofMid, roofBack, back], false))
  const lift = (p: THREE.Vector3) => p.clone().setY(p.y + 0.014)
  put(b, 'paint', loft([roofFront, roofMid, roofBack].map((r) => r.slice(1, 5).map(lift)), false))
  for (const side of [0, 1]) {
    const edge = side ? 4 : 1, low = side ? 5 : 0
    for (const [from, to] of [[front[low]!, roofFront[edge]!], [roofFront[edge]!, roofMid[edge]!], [roofMid[edge]!, roofBack[edge]!], [roofBack[edge]!, back[low]!]]) beam(b, 'paint', from!, to!, 0.042)
    beam(b, 'dark', roofMid[low]!, roofMid[edge]!, 0.045)
    beam(b, 'chrome', front[low]!, back[low]!, 0.016)
  }

  for (const side of [-1, 1]) {
    // passages de roues
    for (const axle of [-s.axle, s.axle]) {
      put(b, 'dark', new THREE.TorusGeometry(arch, 0.035, 6, 24, Math.PI), side * (halfWidth(axle) - 0.015), s.wheel, axle, 0, Math.PI / 2, 0)
      put(b, 'dark', new THREE.BoxGeometry(0.06, arch - 0.08, arch * 1.9), side * (w - 0.52), s.wheel + (arch - 0.08) / 2, axle)
    }
    // phares, feux, prises d'air
    put(b, 'dark', new THREE.BoxGeometry(0.52, 0.16, 0.1), side * w * 0.46, s.nose - 0.13, -half - 0.005)
    put(b, 'head', new THREE.BoxGeometry(0.44, 0.065, 0.06), side * w * 0.47, s.nose - 0.11, -half - 0.05)
    put(b, 'tail', new THREE.BoxGeometry(w * 0.52, 0.075, 0.07), side * w * 0.45, s.deck - 0.25, half + 0.015)
    put(b, 'dark', new THREE.BoxGeometry(0.4, 0.15, 0.1), side * w * 0.52, 0.47, -half + 0.01)
    put(b, 'chrome', new THREE.CylinderGeometry(0.085, 0.085, 0.12, 14), side * w * 0.44, 0.45, half, Math.PI / 2)
    // bas de caisse, rétroviseurs, poignées
    put(b, 'dark', new THREE.BoxGeometry(0.1, 0.14, (s.axle - arch) * 2), side * (w * 0.93), 0.31, 0)
    put(b, 'dark', new THREE.BoxGeometry(0.2, 0.05, 0.08), side * (baseW + 0.08), s.belt + 0.05, c0 + 0.12)
    put(b, 'paint', new THREE.SphereGeometry(0.13, 14, 10).scale(0.95, 0.65, 1.15), side * (baseW + 0.2), s.belt + 0.1, c0 + 0.14)
    put(b, 'chrome', new THREE.BoxGeometry(0.025, 0.035, 0.2), side * (halfWidth(0.45) * 0.995), s.belt - 0.16, 0.45)
  }
  put(b, 'dark', new THREE.BoxGeometry(w * 0.7, 0.2, 0.1), 0, 0.5, -half + 0.005)
  for (let i = 0; i < 3; i++) put(b, 'chrome', new THREE.BoxGeometry(w * 0.64, 0.012, 0.03), 0, 0.44 + i * 0.06, -half - 0.048)
  put(b, 'dark', new THREE.BoxGeometry(w * 1.5, 0.16, 0.18), 0, 0.4, half - 0.07)
  put(b, 'tail', new THREE.BoxGeometry(w * 0.42, 0.022, 0.04), 0, s.deck - 0.25, half + 0.02)
  put(b, 'chrome', new THREE.BoxGeometry(0.46, 0.13, 0.02), 0, s.deck - 0.42, half + 0.012)
  put(b, 'dark', new THREE.BoxGeometry(w * 1.55, 0.12, s.length - 1.1), 0, 0.33, 0)
  if (style === 'sport') put(b, 'paint', new THREE.BoxGeometry(w * 1.6, 0.045, 0.24), 0, s.deck + 0.05, half - 0.2, -0.12)

  const result = merge(b)
  bodies.set(style, result)
  return result
}

const wheels = new Map<string, ReturnType<typeof merge>>()

// Roue d'axe +Y, face extérieure vers +Y.
export function carWheel(radius: number, width = 0.3) {
  const key = `${radius}:${width}`
  const cached = wheels.get(key)
  if (cached) return cached
  const b: Bucket = {}
  const h = width / 2
  const profile = [[radius * 0.68, -h * 0.9], [radius * 0.9, -h], [radius * 0.985, -h * 0.72], [radius, -h * 0.4], [radius, h * 0.4], [radius * 0.985, h * 0.72], [radius * 0.9, h], [radius * 0.68, h * 0.9]]
  put(b, 'tire', new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 32))
  for (const y of [-h * 0.2, h * 0.2]) put(b, 'dark', new THREE.TorusGeometry(radius * 1.001, 0.006, 4, 32), 0, y, 0, Math.PI / 2)
  put(b, 'dark', new THREE.CylinderGeometry(radius * 0.67, radius * 0.67, width * 0.5, 28), 0, -h * 0.2, 0)
  put(b, 'chrome', new THREE.TorusGeometry(radius * 0.66, radius * 0.04, 8, 36), 0, h * 0.9, 0, Math.PI / 2)
  put(b, 'chrome', new THREE.CylinderGeometry(radius * 0.17, radius * 0.19, 0.07, 18), 0, h * 0.85, 0)
  for (let i = 0; i < 5; i++) for (const spread of [-0.17, 0.17]) {
    const a = i * Math.PI * 2 / 5 + spread
    put(b, 'chrome', new THREE.BoxGeometry(radius * 0.52, 0.035, radius * 0.09), Math.cos(a) * radius * 0.4, h * 0.82, -Math.sin(a) * radius * 0.4, 0, a, 0)
  }
  const result = merge(b)
  wheels.set(key, result)
  return result
}

export function partMeshes(parts: ReturnType<typeof merge>, paint: THREE.Material) {
  return parts.map(([part, geometry]) => {
    const model = part.startsWith('model:')
    const mesh = new THREE.Mesh(geometry, model ? modelMaterial(part.slice(6) as CarStyle, paint) : part === 'paint' ? paint : carMaterials[part as keyof typeof carMaterials])
    mesh.castShadow = part !== 'glass' && part !== 'head' && part !== 'tail'
    mesh.receiveShadow = true
    return mesh
  })
}

// Voiture complète à roues fixes (trafic) : une géométrie par matériau.
const parked = new Map<CarStyle, ReturnType<typeof merge>>()
export function staticCar(style: CarStyle) {
  if (models.has(style)) return carBody(style) // les roues sont dans le modèle
  const cached = parked.get(style)
  if (cached) return cached
  const s = CAR_SPECS[style]
  const b: Bucket = {}
  for (const [part, geometry] of carBody(style)) put(b, part, geometry)
  for (const z of [-s.axle, s.axle]) for (const side of [-1, 1]) {
    for (const [part, geometry] of carWheel(s.wheel)) put(b, part, geometry, side * (s.width / 2 - 0.15), s.wheel, z, 0, 0, -side * Math.PI / 2)
  }
  const result = merge(b)
  parked.set(style, result)
  return result
}

tameSpecular(carMaterials.glass, 0.08)
tameSpecular(carMaterials.chrome, 0.3)

// Vrais modèles de véhicules (CC0, voir public/models/cars/LICENCES.md) : carrosserie et roues dans un seul maillage.
// Les styles sans modèle gardent la carrosserie générée plus haut. yaw : le modèle regarde +Z, la voiture du jeu -Z.
const FILES: Partial<Record<CarStyle, string>> = { sedan: 'silver-sedan-car', compact: 'blue-hatchback-car', wagon: 'gray-station-wagon', suv: 'gray-crossover-suv', van: 'white-delivery-van', scooter: 'electric-stand-up-scooter-unfolded',  sport: 'white-compact-coupe', sedan2: 'red-sedan-car', sedan3: 'navy-blue-sedan-car', compact2: 'burgundy-hatchback-car', compact3: 'beige-hatchback-car', suv2: 'red-crossover-suv', suv3: 'blue-crossover-suv', suv4: 'silver-crossover-suv' }
type ModelWheel = { geometry: THREE.BufferGeometry; x: number; y: number; z: number; material?: THREE.MeshStandardMaterial; radius?: number }
const models = new Map<CarStyle, { materials?: THREE.Material[]; geometry: THREE.BufferGeometry; body: THREE.BufferGeometry; wheels: ModelWheel[]; stand?: THREE.BufferGeometry; material: THREE.MeshStandardMaterial; wheelMaterial?: THREE.MeshStandardMaterial; steer?: SteerPart; gauges?: Gauge[] }>()
// pièces qui tournent avec la direction (guidon, volant) : maillages par matière, point de pivot et axe de rotation dans le repère de la voiture
export type SteerPart = { parts: [THREE.Material | null, THREE.BufferGeometry][]; pivot: THREE.Vector3; axis: THREE.Vector3; ratio: number }
// aiguille d'un cadran : centre et repère (x vers la droite, y vers le haut du cadran, z vers le conducteur), longueur, angle à zéro et sur toute l'échelle (degrés depuis le haut, sens horaire)
export type Gauge = { kind: 'speed' | 'rpm' | 'screen'; position: THREE.Vector3; quaternion: THREE.Quaternion; length: number; from: number; to: number }
export const carGauges = (style: CarStyle) => models.get(style)?.gauges
export const carSteer = (style: CarStyle) => models.get(style)?.steer
export const carModelWheels = (style: CarStyle) => models.get(style)?.wheels ?? []
// béquille séparée du modèle (trottinette à béquille), cachée quand on conduit
export const carModelStand = (style: CarStyle) => models.get(style)?.stand
// matière de la roue quand elle a sa propre texture (Angwatt)
export const carWheelMaterial = (style: CarStyle) => models.get(style)?.wheelMaterial

// copie de g (sans index) limitée aux triangles retenus, recentrée sur shift
function pickTriangles(g: THREE.BufferGeometry, pick: (t: number) => boolean, shift?: { x: number; y: number; z: number }) {
  const count = g.attributes.position!.count / 3, out = new THREE.BufferGeometry()
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name]! as THREE.BufferAttribute, size = a.itemSize, list: number[] = []
    for (let t = 0; t < count; t++) if (pick(t)) for (let k = 0; k < 3; k++) for (let c = 0; c < size; c++) list.push(a.array[(t * 3 + k) * size + c]!)
    out.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), size))
  }
  if (shift) out.translate(-shift.x, -shift.y, -shift.z)
  out.computeBoundingSphere()
  return out
}

// trottinette : les triangles marqués « wheel » (pneus, jantes, moyeux) sont séparés en roue avant (z < 0) et roue arrière
function splitScooter(source: THREE.BufferGeometry) {
  const g = source.index ? source.toNonIndexed() : source.clone()
  const pos = g.attributes.position!, flag = g.attributes.wheel!, count = pos.count / 3
  const owner = new Int8Array(count).fill(-1)
  for (let t = 0; t < count; t++) if (flag.getX(t * 3) > 0.5) owner[t] = (pos.getZ(t * 3) + pos.getZ(t * 3 + 1) + pos.getZ(t * 3 + 2)) / 3 < 0 ? 0 : 1
  const wheels = [0, 1].map((id) => {
    const box = new THREE.Box3()
    for (let t = 0; t < count; t++) if (owner[t] === id) for (let k = 0; k < 3; k++) box.expandByPoint(new THREE.Vector3().fromBufferAttribute(pos, t * 3 + k))
    const c = box.getCenter(new THREE.Vector3())
    return { geometry: pickTriangles(g, (t) => owner[t] === id, c), x: c.x, y: c.y, z: c.z }
  })
  return { body: pickTriangles(g, (t) => owner[t] === -1), wheels }
}

// le modèle est un seul maillage : on en détache les roues pour qu'elles tournent et braquent.
// Centre de chaque roue : milieu des points qui touchent le sol ; un triangle est une roue s'il est dans le disque de la roue, côté flanc
function splitWheels(source: THREE.BufferGeometry, radius: number) {
  const g = source.index ? source.toNonIndexed() : source.clone()
  const pos = g.attributes.position!, count = pos.count / 3
  const centres = new Map<number, { x: number; z: number; n: number }>()
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.07) continue
    const side = pos.getX(i) > 0 ? 1 : 0, end = pos.getZ(i) < 0 ? 0 : 1, c = centres.get(side * 2 + end) ?? { x: 0, z: 0, n: 0 }
    c.x += pos.getX(i); c.z += pos.getZ(i); c.n++
    centres.set(side * 2 + end, c)
  }
  if (centres.size !== 4) return null
  const wheels = [...centres.entries()].map(([key, c]) => ({ key, x: c.x / c.n, y: radius, z: c.z / c.n }))
  const reach = radius * 1.1, owner = new Int8Array(count).fill(-1)
  for (let t = 0; t < count; t++) {
    let cx = 0, cy = 0, cz = 0
    for (let k = 0; k < 3; k++) { cx += pos.getX(t * 3 + k) / 3; cy += pos.getY(t * 3 + k) / 3; cz += pos.getZ(t * 3 + k) / 3 }
    wheels.forEach((w, i) => { if (Math.sign(cx) === Math.sign(w.x) && Math.abs(cx) > Math.abs(w.x) - 0.32 && Math.hypot(cy - w.y, cz - w.z) < reach) owner[t] = i })
  }
  const build = (pick: (t: number) => boolean, shift?: { x: number; y: number; z: number }) => pickTriangles(g, pick, shift)
  return { body: build((t) => owner[t] === -1), wheels: wheels.map((w, i) => ({ geometry: build((t) => owner[t] === i, w), x: w.x, y: w.y, z: w.z })) }
}

// le modèle de la trottinette est couché sur X (avant vers +X) : on le tourne pour que l'avant regarde +Z
const TURN: Partial<Record<CarStyle, number>> = { scooter: -Math.PI / 2 }
// modèle en plusieurs pièces : une seule géométrie, la couleur moyenne de chaque texture devient la couleur des sommets
function mergeColoured(meshes: THREE.Mesh[]) {
  const average = (m: THREE.MeshStandardMaterial) => {
    const img = m.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined
    if (!img) return m.color.clone()
    const c = document.createElement('canvas'); c.width = c.height = 1
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0, img.width, img.height, 0, 0, 1, 1)
    const [r, gr, b] = g.getImageData(0, 0, 1, 1).data
    return new THREE.Color().setRGB(r! / 255, gr! / 255, b! / 255, THREE.SRGBColorSpace)
  }
  const parts = meshes.map((mesh) => {
    const g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld); g.deleteAttribute('uv')
    const c = average(mesh.material as THREE.MeshStandardMaterial), n = g.attributes.position!.count, colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.setAttribute('wheel', new THREE.BufferAttribute(new Float32Array(n).fill(/^(Tyres|Rims|Rear hub)/.test(mesh.name) ? 1 : 0), 1))
    return g
  })
  return mergeGeometries(parts, false)!
}

// guidon d'une trottinette ou d'une mobylette (partie haute de l'avant) : pièces qui tournent, pivot, et le reste du corps
function splitBars(body: THREE.BufferGeometry, roof: number): { steer: SteerPart; rest: THREE.BufferGeometry } | null {
  const [bars, rest] = splitTris(body, (c) => c.y > roof * 0.86 && c.z < 0.05, 0.5)
  if (!bars.index!.count) return null
  const pos = bars.attributes.position as THREE.BufferAttribute, pivot = new THREE.Vector3(0, 1e9, 0)
  for (let i = 0; i < pos.count; i++) { pivot.y = Math.min(pivot.y, pos.getY(i)); pivot.z += pos.getZ(i) / pos.count }
  bars.translate(0, -pivot.y, -pivot.z); bars.computeBoundingSphere(); rest.computeBoundingSphere()
  return { steer: { parts: [[null, bars]], pivot, axis: new THREE.Vector3(0, 1, 0), ratio: 1 }, rest }
}
// Trottinettes en deux fichiers (cadre + roue), la roue sert autant de fois qu'il y a de roues.
// Mesures (en mètres) dans le repère du fichier du cadre : avant vers -x, sol à y = 0 pour le bas du cadre, largeur sur z, axes aux bouts des bras.
// wheel : rayon voulu pour la roue (la roue du fichier fait 0,085 de rayon, wheelFile) ; top : haut du guidon ; at : [x, z] de chaque roue dans le fichier du cadre.
type StandBox = { x0: number; x1: number; y1: number; zmin: number } // zone (repère du fichier) où se trouve la béquille
const SCOOTERS: Record<string, { files: readonly string[]; axleY: number; front: number; rear: number; side: number; wheel: number; top: number; wheelFile: number; at: readonly (readonly [number, number, number?])[]; stand?: StandBox; turn?: number; inward?: boolean; frontWheel?: number; wheelTurn?: number; frontMaterial?: boolean }> = {
  scooter2: { files: ['angwatt-cadre', 'angwatt-roue'], axleY: 0.018, front: -0.48, rear: 0.333, side: 0, wheel: 0.102, top: 0.9, wheelFile: 0.085, at: [[-0.48, 0, 1.3], [0.333, 0, 2.4]] },
  // Begode Future 14 (monoroue) : une seule roue au milieu du corps, qui dépasse sous la coque (repose-pieds à 12 cm du sol) ; fichiers à l'échelle libre, avant sur +z
  scooter5: { files: ['begode-future14-corps', 'begode-future14-roue'], turn: -Math.PI / 2, axleY: -0.62, front: 0.07, rear: 0.07, side: 0, wheel: 0.8, top: 0.916, wheelFile: 1, at: [[0.07, 0, 0.55]] },
  // Motobécane AV88 (cyclomoteur) : trois fichiers (cadre, roue arrière, roue avant), les roues n'ont pas la même taille ; mesures en unités du fichier,
  // avant sur +z (d'où turn), roues à axe x (d'où wheelTurn) ; at : l'entrée à x = front prend le fichier de la roue avant
  scooter6: { files: ['motobecane-av88-cadre', 'motobecane-av88-roue-arriere', 'motobecane-av88-roue-avant'], turn: -Math.PI / 2, axleY: -0.405, front: -0.83, rear: 0.7, side: 0, wheel: 0.43, frontWheel: 0.4, top: 0.795, wheelFile: 1, wheelTurn: Math.PI, at: [[-0.83, 0], [0.7, 0]], stand: { x0: 0.08, x1: 0.21, y1: -0.47, zmin: 0.1 } },
  // Langfeite GT3 : trois roues (deux devant sous les ailes, une seule derrière entre les bras) ; le fichier a l'avant sur +z, d'où turn
  scooter4: { files: ['langfeite-gt3-cadre', 'langfeite-gt3-roue'], turn: -Math.PI / 2, axleY: -0.945, front: -0.78, rear: 0.74, side: 0, wheel: 0.27, top: 0.999, wheelFile: 0.951, at: [[-0.78, -0.335], [-0.78, 0.335], [0.74, 0, 0.9]], inward: true },
  scooter3: { files: ['ootd-t30-cadre', 'angwatt-roue'], axleY: 0.072, front: -0.412, rear: 0.379, side: 0, wheel: 0.09, top: 0.9, wheelFile: 0.085, at: [[-0.412, 0, 2.1], [0.379, 0.147], [0.379, -0.147]], stand: { x0: -0.02, x1: 0.045, y1: 0.13, zmin: 0.075 } },
}
async function loadScooter(style: CarStyle, loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const a = SCOOTERS[style]!
  const [frame, wheel, wheelFront] = await Promise.all(a.files.map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!frame || !wheel) return
  const first = (scene: THREE.Object3D) => { const list: THREE.Mesh[] = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o instanceof THREE.Mesh) list.push(o) }); return list[0]! }
  const frameMesh = first(frame.scene), wheelMesh = first(wheel.scene), wheelFrontMesh = wheelFront && first(wheelFront.scene)
  const ground = a.axleY - a.wheel, centre = (a.front + a.rear) / 2, k = CAR_SPECS[style].roof / (a.top - ground)
  const place = (g: THREE.BufferGeometry) => {
    g.translate(-centre, -ground, -a.side)
    g.rotateY(-Math.PI / 2) // le cadre regarde -x dans son fichier, la trottinette du jeu regarde -z
    g.scale(k, k, k)
    g.computeBoundingSphere()
    return g
  }
  let frameGeometry = frameMesh.geometry.clone()
  frameGeometry.applyMatrix4(frameMesh.matrixWorld)
  if (a.turn) frameGeometry.rotateY(a.turn)
  for (const name of ['color', 'color_1']) frameGeometry.deleteAttribute(name) // couleurs de sommets de l'export (blanches) : pickTriangles les recopierait en octets non normalisés, le cadre sortirait blanc
  let stand: THREE.BufferGeometry | undefined
  if (a.stand) { // la béquille est dans le même maillage : on la sépare pour pouvoir la cacher quand on monte
    const loose = frameGeometry.toNonIndexed(), p = loose.attributes.position!, s = a.stand, isStand: boolean[] = []
    for (let t = 0; t < p.count / 3; t++) {
      const cx = (p.getX(3 * t) + p.getX(3 * t + 1) + p.getX(3 * t + 2)) / 3, cy = (p.getY(3 * t) + p.getY(3 * t + 1) + p.getY(3 * t + 2)) / 3, cz = (p.getZ(3 * t) + p.getZ(3 * t + 1) + p.getZ(3 * t + 2)) / 3
      isStand.push(cx > s.x0 && cx < s.x1 && cy < s.y1 && Math.abs(cz) > s.zmin)
    }
    stand = place(pickTriangles(loose, (t) => isStand[t]!))
    frameGeometry = pickTriangles(loose, (t) => !isStand[t]!)
  }
  const body = place(frameGeometry)
  const tyreOf = (mesh: THREE.Mesh, radius: number) => {
    const t = mesh.geometry.clone()
    t.applyMatrix4(mesh.matrixWorld)
    t.center() // dans son fichier la roue pose sur le sol : on la centre sur son axe
    t.rotateY(a.wheelTurn ?? -Math.PI / 2) // l'axe de la roue (z dans son fichier) passe sur x ; la face propre (+z) regarde à gauche
    const size = radius / a.wheelFile * k
    t.scale(size, size, size)
    t.computeBoundingSphere()
    return t
  }
  const tyre = tyreOf(wheelMesh, a.wheel), tyreFront = wheelFrontMesh && tyreOf(wheelFrontMesh, a.frontWheel!)
  const tyreRight = tyre.clone().rotateY(Math.PI) // la roue de droite montre sa belle face vers l'extérieur
  const paint = (m: THREE.Material) => { const s = m as THREE.MeshStandardMaterial; s.side = THREE.FrontSide; s.vertexColors = false; s.envMap = environment; s.envMapIntensity = 0.35; return s }
  const frontMaterial = a.frontMaterial && wheelFrontMesh ? paint(Array.isArray(wheelFrontMesh.material) ? wheelFrontMesh.material[0]! : wheelFrontMesh.material) : undefined
  const wheels = a.at.map(([x, z, wide = 1]) => { const front = !!tyreFront && x === a.front, t = front ? tyreFront : tyre; return { geometry: wide === 1 ? ((z < 0) !== !!a.inward ? (front ? tyreFront : tyreRight) : t) : t.clone().scale(wide, 1, 1), x: -(z - a.side) * k, y: (front ? a.frontWheel! : a.wheel) * k, z: (x - centre) * k, ...(front && frontMaterial ? { material: frontMaterial } : {}) } })
  // barre de direction (guidon et haut de la colonne) : tourne avec la roue avant ; le monoroue n'a pas de guidon
  const bars = style === 'scooter5' ? null : splitBars(body, CAR_SPECS[style].roof)
  const steer = bars?.steer, fixed = bars?.rest ?? body
  models.set(style as CarStyle, { geometry: body, body: fixed, steer, stand, wheels, material: paint(Array.isArray(frameMesh.material) ? frameMesh.material[0]! : frameMesh.material), wheelMaterial: paint(Array.isArray(wheelMesh.material) ? wheelMesh.material[0]! : wheelMesh.material) })
}

// Autobus : carrosserie du fichier (13 matières, avant sur -z, sol à y = -0,978) + une seule roue (pneu + jante) copiée sur les quatre.
// Mesures dans le fichier : essieux à z = -4,05 et 3,40, moyeux à y = -0,458, arche de 1,12 m ; la roue du fichier (pneu de 0,865 de rayon) est réduite à 0,52.
// Dans le fichier de roue la face extérieure (goujons) regarde -x : roue gauche telle quelle, roue droite retournée.
const BUS = { radius: 0.52, tyreFile: 0.865, axle: 3.725, track: 0.98 }
// Compteurs du poste de conduite (pièce geom_034) : l'export n'a pas de coordonnées de texture pour elle. On repère ses deux plus grands disques
// (îlots de triangles reliés), vus du conducteur (qui regarde vers -z), et on y projette le compteur de vitesse et le compte-tours de la planche color19.
// [u0, v0, largeur, hauteur] de chaque cadran dans la planche (1024 x 512), gauche = vitesse, droite = tours
const GAUGES: [number, number, number, number][] = [[0.005, 0.02, 0.3, 0.55], [0.305, 0, 0.31, 0.57]]
function gaugeUv(g: THREE.BufferGeometry) {
  const pos = g.attributes.position!, normal = g.attributes.normal!, uv = g.attributes.uv as THREE.BufferAttribute, index = g.index
  if (!index) return
  const parent = Int32Array.from({ length: pos.count }, (_, i) => i)
  const find = (a: number): number => { while (parent[a] !== a) { parent[a] = parent[parent[a]!]!; a = parent[a]! } return a }
  for (let t = 0; t < index.count; t += 3) { const a = find(index.getX(t)); parent[find(index.getX(t + 1))] = a; parent[find(index.getX(t + 2))] = a }
  const islands = new Map<number, number[]>()
  for (let i = 0; i < pos.count; i++) { const r = find(i); islands.set(r, [...(islands.get(r) ?? []), i]) }
  const round = [...islands.values()].filter((list) => list.length >= 12).map((list) => {
    const box = new THREE.Box3()
    for (const i of list) box.expandByPoint(new THREE.Vector3().fromBufferAttribute(pos, i))
    return { list, box, size: box.getSize(new THREE.Vector3()).length() }
  })
  // l'îlot le plus à droite est l'écran de bord (rectangle), pas un cadran
  const screen = round.reduce((best, d) => (d.box.max.x > best.box.max.x ? d : best), round[0]!)
  const discs = round.filter((d) => d !== screen).sort((a, b) => b.size - a.size).slice(0, 2).sort((a, b) => a.box.min.x - b.box.min.x)
  discs.forEach(({ list, box }, k) => {
    const n = new THREE.Vector3()
    for (const i of list) n.add(new THREE.Vector3().fromBufferAttribute(normal, i))
    n.normalize(); if (n.z < 0) n.negate() // face tournée vers le conducteur
    const right = new THREE.Vector3(0, 1, 0).cross(n).normalize(), up = n.clone().cross(right), c = box.getCenter(new THREE.Vector3()), p = new THREE.Vector3()
    let ext = 1e-6
    for (const i of list) { p.fromBufferAttribute(pos, i).sub(c); ext = Math.max(ext, Math.abs(p.dot(right)), Math.abs(p.dot(up))) }
    const [u0, v0, du, dv] = GAUGES[k]!
    for (const i of list) { p.fromBufferAttribute(pos, i).sub(c); uv.setXY(i, u0 + (p.dot(right) / (2 * ext) + 0.5) * du, v0 + (1 - (p.dot(up) / (2 * ext) + 0.5)) * dv) }
  })
}
// parquet gris-brun du plancher (photo de référence) : lames le long de l'axe x de la texture, dessinées ici car l'export n'a que du cyan uni
function plankTexture() {
  const size = 512, planks = 8, canvas = document.createElement('canvas'); canvas.width = canvas.height = size
  const g = canvas.getContext('2d')!, h = size / planks
  for (let k = 0; k < planks; k++) {
    const t = 0.5 + 0.5 * Math.sin(k * 12.9898), shade = 92 + Math.round(t * 22)
    g.fillStyle = `rgb(${shade + 8},${shade},${shade - 6})`; g.fillRect(0, k * h, size, h)
    for (let i = 0; i < 26; i++) { const y = k * h + ((i * 37 + k * 11) % h), len = 80 + ((i * 53 + k * 29) % 260), x = (i * 97 + k * 61) % size; g.fillStyle = `rgba(40,30,28,${0.05 + (i % 4) * 0.02})`; g.fillRect(x, y, len, 1) }
    g.fillStyle = 'rgba(20,16,14,0.55)'; g.fillRect(0, k * h, size, 1.5)
    const cut = (k * 173) % size; g.fillRect(cut, k * h, 1.5, h)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4
  return texture
}
// Sépare une pièce en îlots (triangles reliés par des sommets communs) et les range par classe selon leur taille et leur hauteur.
function splitIslands(g: THREE.BufferGeometry, classify: (size: THREE.Vector3, box: THREE.Box3) => string | null) {
  const index = g.index, pos = g.attributes.position as THREE.BufferAttribute
  if (!index) return new Map<string, THREE.BufferGeometry>()
  const parent = new Int32Array(pos.count).map((_, i) => i)
  const find = (a: number): number => { while (parent[a] !== a) { parent[a] = parent[parent[a]!]!; a = parent[a]! } return a }
  for (let t = 0; t < index.count; t += 3) { const r = find(index.getX(t)); parent[find(index.getX(t + 1))] = r; parent[find(index.getX(t + 2))] = r }
  const boxes = new Map<number, THREE.Box3>(), v = new THREE.Vector3()
  for (let t = 0; t < index.count; t++) { const i = index.getX(t), r = find(i); let b = boxes.get(r); if (!b) boxes.set(r, b = new THREE.Box3()); b.expandByPoint(v.fromBufferAttribute(pos, i)) }
  const kind = new Map<number, string | null>(), lists = new Map<string, number[]>()
  for (const [r, b] of boxes) kind.set(r, classify(b.getSize(new THREE.Vector3()), b))
  for (let t = 0; t < index.count; t += 3) { const k = kind.get(find(index.getX(t))); if (!k) continue; const l = lists.get(k) ?? []; l.push(index.getX(t), index.getX(t + 1), index.getX(t + 2)); lists.set(k, l) }
  const parts = new Map<string, THREE.BufferGeometry>()
  const rest: number[] = []
  for (let t = 0; t < index.count; t += 3) if (!kind.get(find(index.getX(t)))) rest.push(index.getX(t), index.getX(t + 1), index.getX(t + 2))
  for (const [k, l] of lists) { const c = g.clone(); c.setIndex(l); parts.set(k, c) }
  const c = g.clone(); c.setIndex(rest); parts.set('', c)
  return parts
}
// enseignes d'origine du bus (pièce geom_028 : face avant et deux flancs, derrière les vitres) : elles reçoivent le texte de l'écran
// glaces des rétroviseurs (pièce geom_000_peinture, deux petites plaques de 64 triangles aux angles avant du bus)
const MIRROR = (size: THREE.Vector3, box: THREE.Box3) => size.x > 0.18 && size.x < 0.26 && size.y > 0.22 && size.y < 0.3 && size.z > 0.02 && size.z < 0.08 && box.min.z < -5.3 && Math.abs(box.min.x + box.max.x) > 2.6 ? (box.min.x > 0 ? 'retro_d' : 'retro_g') : null
// rétroviseur intérieur (pièce geom_023_peinture, 16 triangles de 0,32 m × 0,14 m en haut du pare-brise)
const MIRROR_INT = (size: THREE.Vector3, box: THREE.Box3) => size.x > 0.28 && size.x < 0.36 && size.y > 0.1 && size.y < 0.2 && box.min.z < -5.4 && box.min.y > 1.9 ? 'retro_int' : null
// écran du tableau de bord (pièce geom_034, 12 triangles de 0,15 m × 0,1 m à droite du volant) : il affichera la caméra de recul
const TABLET = (size: THREE.Vector3, box: THREE.Box3) => size.x > 0.12 && size.x < 0.2 && size.y > 0.07 && size.y < 0.14 && box.min.z < -5.3 && box.min.y > 1.4 && box.min.y < 1.7 ? 'tablette' : null
export const busDashScreen: typeof busMirrorFaces = []
// face arrière de chaque glace, remise à plat dans son propre repère : le miroir de retroviseurs-bus.ts épouse exactement la glace d'origine
export const busMirrorFaces: { geometry: THREE.BufferGeometry; position: THREE.Vector3; quaternion: THREE.Quaternion }[] = []
function mirrorFace(part: THREE.BufferGeometry, target = busMirrorFaces, minZ = 0.7, withUv = false) {
  const pos = part.attributes.position as THREE.BufferAttribute, index = part.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3()
  const keep: number[] = [], normal = new THREE.Vector3(), centre = new THREE.Vector3(); let area = 0
  for (let t = 0; t < index.count; t += 3) {
    a.fromBufferAttribute(pos, index.getX(t)); b.fromBufferAttribute(pos, index.getX(t + 1)); c.fromBufferAttribute(pos, index.getX(t + 2))
    n.crossVectors(b.clone().sub(a), c.clone().sub(a)); const size = n.length() / 2; n.normalize()
    if (n.z < minZ) continue // seulement la face qui regarde vers l'arrière
    keep.push(index.getX(t), index.getX(t + 1), index.getX(t + 2)); normal.addScaledVector(n, size); centre.addScaledVector(a.clone().add(b).add(c).divideScalar(3), size); area += size
  }
  if (!area) return
  normal.normalize(); centre.divideScalar(area)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal), inverse = quaternion.clone().invert()
  const map = new Map<number, number>(), points: number[] = [], faces: number[] = []
  for (const i of keep) {
    let k = map.get(i)
    if (k === undefined) { k = map.size; map.set(i, k); const v = new THREE.Vector3().fromBufferAttribute(pos, i).sub(centre).applyQuaternion(inverse); points.push(v.x, v.y, v.z) }
    faces.push(k)
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setIndex(faces); geometry.computeVertexNormals()
  if (withUv) { // coordonnées de texture à plat sur la face (x à droite, y en haut, vus de face)
    geometry.computeBoundingBox(); const box = geometry.boundingBox!, uv: number[] = []
    for (let i = 0; i < points.length; i += 3) uv.push((points[i]! - box.min.x) / (box.max.x - box.min.x), (points[i + 1]! - box.min.y) / (box.max.y - box.min.y))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  }
  target.push({ geometry, position: centre.addScaledVector(normal, 0.004), quaternion })
}
const SCREEN = (_size: THREE.Vector3, box: THREE.Box3) => box.min.z < -5.3 ? 'ecran' : box.min.z > -2.5 && box.max.z < 0 && box.max.y > 2 ? (box.min.x > 0 ? 'cote_d' : 'cote_g') : null
// petit écran de l'arrière (pièce geom_020, seul îlot posé à z > 6,3) : numéro de ligne
const REAR_SCREEN = (_size: THREE.Vector3, box: THREE.Box3) => box.min.z > 6.3 ? 'arriere' : null
// classes d'intérieur : assises et dossiers (parois basses et petites), cadres de fenêtres (grands dans deux sens)
const SEAT = (size: THREE.Vector3, box: THREE.Box3) => size.x <= 0.75 && size.z <= 0.75 && size.y <= 0.85 && box.min.y >= 0.25 && box.max.y <= 1.8 && box.min.z > -3.6 ? 'assise' : null
// coussins : petits plateaux plats à hauteur d'assise (les barres, de la même matière, sont longues et fines)
// volant (pièce geom_025, cinq morceaux inclinés devant le conducteur) : mis à part pour pouvoir le descendre (F4)
const VOLANT = (size: THREE.Vector3, box: THREE.Box3) => size.x < 0.6 && box.min.x > -1.05 && box.max.x < -0.5 && box.min.y > 1.35 && box.max.y < 1.75 && box.min.z > -5.35 && box.max.z < -4.85 ? 'volant' : null
export const busVolant: { geometry: THREE.BufferGeometry; material: THREE.Material }[] = []
// le haut de la colonne (capot crème autour du moyeu) est collé au volant dans les pièces geom_027_peinture et geom_030 : on le prend triangle par triangle
const COLONNE = new THREE.Box3(new THREE.Vector3(-0.9, 1.4, -5.32), new THREE.Vector3(-0.65, 1.75, -5.0))
function carve(g: THREE.BufferGeometry, zone: THREE.Box3): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const p = g.attributes.position as THREE.BufferAttribute, ix = g.index!, c = new THREE.Vector3(), v = new THREE.Vector3(), dedans: number[] = [], reste: number[] = []
  for (let t = 0; t < ix.count; t += 3) {
    c.set(0, 0, 0); let haut = -1e9; for (let k = 0; k < 3; k++) { c.add(v.fromBufferAttribute(p, ix.getX(t + k))); haut = Math.max(haut, v.y) }; c.multiplyScalar(1 / 3); c.y = haut // hauteur du point le plus haut : pas de pointes laissées en haut de la colonne
    ;(zone.containsPoint(c) ? dedans : reste).push(ix.getX(t), ix.getX(t + 1), ix.getX(t + 2))
  }
  const faire = (liste: number[]) => { const h = g.clone(); h.setIndex(liste); return h }
  return [faire(dedans), faire(reste)]
}
const CUSHION = (size: THREE.Vector3, box: THREE.Box3) => size.x >= 0.25 && size.x <= 0.65 && size.z >= 0.25 && size.z <= 0.65 && size.y <= 0.3 && box.min.y >= 0.3 && box.min.y <= 1.2 && box.min.z > -3.6 ? 'assise' : null
// dossiers des banquettes du fond (plaques verticales minces)
const BACK = (size: THREE.Vector3, box: THREE.Box3) => box.min.y >= 0.6 && box.min.y <= 1.3 && box.min.z > -3.6 && ((size.x >= 0.3 && size.x <= 0.65 && size.z <= 0.2) || (size.z >= 0.3 && size.z <= 0.65 && size.x <= 0.2)) && size.y >= 0.3 && size.y <= 0.75 ? 'assise' : null
// bandeaux lumineux du plafond (en hauteur) ; les petites pièces de la même matière sont sur la carrosserie et restent rouges
const STRIP = (size: THREE.Vector3, box: THREE.Box3) => box.min.y >= 2 && box.max.y <= 3.05 && Math.abs(box.min.x + box.max.x) / 2 < 1.15 && Math.max(size.x, size.y, size.z) >= 0.1 ? 'bandeau' : null
const REAR = (size: THREE.Vector3, box: THREE.Box3) => (SEAT(size, box) ?? (box.min.z >= 5.7 && size.x >= 1.5 ? 'fond' : null))
// Livrée extérieure (bus Marinéo, photos de référence) : blanc, toit blanc, bande sombre au niveau des vitres, vagues jaune et grises en bas des vitres, bas de face noir.
// La carrosserie n'a pas de coordonnées de texture : la peinture est calculée dans le fragment selon la position dans le bus (y = hauteur, z = longueur, l'avant est en z négatif).
function liveryPaint(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vObj;
float band(float y, float c, float h) { return 1.0 - smoothstep(h - 0.012, h + 0.012, abs(y - c)); }
vec3 livery(vec3 p) {
  vec3 white = vec3(0.9, 0.91, 0.92), dark = vec3(0.02, 0.025, 0.035);
  vec3 c = white;
  bool front = p.z < -5.9, rear = p.z > 6.3;
  float t = (front || rear) ? p.x * 2.6 : p.z * 0.55;
  float w = 0.09 * sin(t) + ((front || rear) ? 0.0 : 0.22 * smoothstep(-5.0, 5.5, p.z));
  float base = (front || rear) ? -0.3 : 0.0;
  c = mix(c, vec3(0.35, 0.37, 0.4), band(p.y, 1.2 + base + w, 0.02));
  c = mix(c, dark, band(p.y, 1.09 + base + w, 0.075));
  c = mix(c, vec3(0.93, 0.6, 0.02), band(p.y, 0.93 + base + w * 1.2, 0.07));
  c = mix(c, dark, smoothstep(2.28, 2.3, p.y) * (1.0 - smoothstep(2.6, 2.62, p.y)) * step(0.9, abs(p.x)));
  c = mix(c, dark, (front ? 1.0 - smoothstep(0.4, 0.42, p.y) : 0.0));
  c = mix(c, dark, rear ? (1.0 - smoothstep(0.6, 0.62, p.y)) + smoothstep(1.6, 1.62, p.y) * (1.0 - smoothstep(3.05, 3.08, p.y)) : 0.0);
  return c;
}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = livery(vObj);')
  }
  material.customProgramCacheKey = () => 'bus-livery'
}
// Autocollants des flancs (nom de la ligne sur le haut noir, texte du bas de caisse) : la carrosserie n'a pas de coordonnées de texture, on pose des plaques dessinées ici.
function decalTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
  draw(canvas.getContext('2d')!, w, h)
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map: texture, transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4, name: 'autocollant' })
}
// Écrans du bus (avant et intérieur) : même texte, modifiable en jeu (touche M). Les textures sont partagées avec les matières du bus.
const SCREEN_KEY = 'boulogne-bus-ecran'
const REAR_KEY = 'boulogne-bus-ecran-arriere'
const screens: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; rear: boolean; front: boolean; scrolling: boolean }[] = []
const paint = (screen: (typeof screens)[number]) => { screen.scrolling = drawLed(screen.canvas, screen.rear ? busScreen.rear : busScreen.text, screen.front ? busScreen.rear : '', !screen.rear); screen.texture.needsUpdate = true }
let scrollTimer = 0
// texte long : il défile ; on redessine seulement les écrans qui défilent, une vingtaine de fois par seconde
const startScroll = () => { if (!scrollTimer) scrollTimer = window.setInterval(() => { for (const screen of screens) if (screen.scrolling) paint(screen) }, 50) }
export const busScreen = {
  text: (typeof localStorage !== 'undefined' && localStorage.getItem(SCREEN_KEY)) || 'A  STATION LIANE',
  // écran de l'arrière : le numéro de ligne, 4 lettres ou chiffres au plus
  rear: (typeof localStorage !== 'undefined' && localStorage.getItem(REAR_KEY)) || '12',
  set(text: string) {
    this.text = text.trim().toUpperCase().slice(0, 120) || ' '
    try { localStorage.setItem(SCREEN_KEY, this.text) } catch { /* stockage refusé : le texte reste pour cette session */ }
    for (const screen of screens) if (!screen.rear) paint(screen)
  },
  setRear(text: string) {
    this.rear = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || ' '
    try { localStorage.setItem(REAR_KEY, this.rear) } catch { /* stockage refusé : le texte reste pour cette session */ }
    for (const screen of screens) if (screen.rear || screen.front) paint(screen) // le numéro s'affiche aussi à gauche de l'écran avant
  },
}
// texte orange à points lumineux sur fond noir, réduit pour tenir en largeur
function drawLed(canvas: HTMLCanvasElement, text: string, tag = '', scroll = false) {
  const g = canvas.getContext('2d')!, w = canvas.width, h = canvas.height
  g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, w, h)
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.shadowColor = '#ff8a00'; g.shadowBlur = h * 0.09; g.fillStyle = '#ffa326'
  // texte centré dans la zone donnée, réduit pour tenir en largeur
  let scrolling = false
  const put = (t: string, centre: number, room: number, mayScroll = false) => {
    let size = h * 0.66; g.font = `700 ${size}px "Courier New", monospace`
    let width = g.measureText(t).width
    if (width > room) { size *= Math.max(room / width, mayScroll ? 0.7 : 0); g.font = `700 ${size}px "Courier New", monospace`; width = g.measureText(t).width }
    if (mayScroll && width > room) { // encore trop long : le texte entre par la droite et sort par la gauche, puis recommence
      scrolling = true
      const gap = room * 0.5, offset = (performance.now() * w * 0.12 / 1000) % (width + gap)
      g.save(); g.beginPath(); g.rect(centre - room / 2, 0, room, h); g.clip(); g.textAlign = 'left'
      g.fillText(t, centre - room / 2 + room * 0.05 - offset, h * 0.54); g.fillText(t, centre - room / 2 + room * 0.05 - offset + width + gap, h * 0.54)
      g.restore()
      return
    }
    g.fillText(t, centre, h * 0.54)
  }
  const tagged = tag.trim() !== '' // numéro de ligne à gauche (celui de l'écran arrière), texte dans le reste
  if (tagged) put(tag, w * 0.1, w * 0.17)
  put(text, tagged ? w * 0.6 : w / 2, tagged ? w * 0.72 : w * 0.92, scroll)
  g.shadowBlur = 0
  g.fillStyle = 'rgba(0,0,0,0.35)' // trame de points : lignes fines claires et sombres
  for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1.5, h)
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1.5)
  return scrolling
}
function ledScreen(w: number, h: number, rear = false, front = false) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4
  const screen = { canvas, texture, rear, front, scrolling: false }; screens.push(screen); paint(screen); startScroll()
  return new THREE.MeshStandardMaterial({ map: texture, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.9, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4, name: 'ecran-bus' })
}
// Autocollants du bus Marinéo : nom de la ligne, plaques, écran de destination. Le bus est décalé de 4 cm : flanc droit à x = 1,34, flanc gauche à x = -1,26 ;
// chaque plaque est posée 3 cm devant la tôle mesurée (trop près, elle disparaît selon l'angle).
function busDecals() {
  const logo = (colour: string) => decalTexture((g, w, h) => {
    g.font = '800 130px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = colour; g.fillText('marinéo', 20, h * 0.4)
    g.lineCap = 'round'; g.strokeStyle = '#2aa6c9'; g.lineWidth = 14; g.beginPath(); g.moveTo(w * 0.1, h * 0.85); g.bezierCurveTo(w * 0.35, h * 0.98, w * 0.65, h * 0.8, w * 0.95, h * 0.55); g.stroke()
    g.strokeStyle = '#e9a50c'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * 0.3, h * 0.93); g.bezierCurveTo(w * 0.5, h * 1.0, w * 0.75, h * 0.86, w * 0.95, h * 0.68); g.stroke()
  }, 1024, 256)
  const logoBlue = logo('#1c5f95')
  const plate = decalTexture((g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b3f9b'; g.fillRect(0, 0, w * 0.09, h); g.fillStyle = '#16181c'; g.font = '700 ' + h * 0.72 + 'px Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('AB-123-CD', w * 0.55, h * 0.54) }, 520, 110)
  const inside = ledScreen(512, 128)
  const agglo = decalTexture((g) => { g.fillStyle = '#1c5f95'; g.font = '700 38px Arial, sans-serif'; g.textBaseline = 'top'; g.fillText("Communauté d'Agglomération", 4, 6); g.fillText('du Boulonnais', 4, 52) }, 600, 100)
  const out: [THREE.Material, THREE.BufferGeometry[]][] = []
  const flank = (material: THREE.Material, width: number, height: number, y: number, z: number) => out.push([material, [
    new THREE.PlaneGeometry(width, height).rotateY(Math.PI / 2).translate(1.37, y, z), new THREE.PlaneGeometry(width, height).rotateY(-Math.PI / 2).translate(-1.29, y, z)]])
  const face = (material: THREE.Material, width: number, height: number, x: number, y: number, z: number, tilt = 0) =>
    out.push([material, [new THREE.PlaneGeometry(width, height).rotateY(Math.PI).rotateX(tilt).translate(x, y, z)]])
  const back = (material: THREE.Material, width: number, height: number, x: number, y: number) => out.push([material, [new THREE.PlaneGeometry(width, height).translate(x, y, 6.5)]])
  flank(logoBlue, 1.5, 0.375, 0.7, -5.0)
  flank(logoBlue, 1.5, 0.375, 0.75, 5.0)
  face(logoBlue, 0.7, 0.175, -0.4, 0.72, -5.84)
  face(plate, 0.52, 0.11, 0.04, 0.6, -6.08)
  back(logoBlue, 1.1, 0.275, -0.55, 1.15)
  back(agglo, 0.9, 0.15, 0.5, 1.15)
  back(plate, 0.52, 0.11, 0.04, 0.72)
  // écran suspendu côté passagers, face à l'arrière : boîtier gris et dalle
  const box = new THREE.MeshStandardMaterial({ color: '#3a3d42', roughness: 0.5, metalness: 0.3, name: 'ecran-boitier' })
  out.push([box, [new THREE.BoxGeometry(1.0, 0.3, 0.08).translate(0.04, 2.15, -3.7)]])
  out.push([inside, [new THREE.PlaneGeometry(0.92, 0.23).translate(0.04, 2.15, -3.66)]])
  return out
}
const INTERIOR: Record<string, { color: string; rough?: number; metal?: number; emissive?: string }> = {
  geom_025: { color: '#8e919d', rough: 0.45, metal: 0.2 }, 'geom_025#assise': { color: '#cdb58a', rough: 0.8 }, 'geom_027_peinture#assise': { color: '#cdb58a', rough: 0.8 }, 'geom_027_peinture#fond': { color: '#6e4d3a', rough: 0.6 }, 'geom_003_peinture#bandeau': { color: '#3d6bff', emissive: '#2a50d8' }, geom_029: { color: '#ffffff', rough: 0.8 }, geom_001_peinture: { color: '#272a30', rough: 0.9 }, // siège et pédales du conducteur : tissu sombre (sinon rouge de carrosserie)
  geom_023_peinture: { color: '#35415c', rough: 0.85 }, geom_027_peinture: { color: '#e4e1dc', rough: 0.7 },
  'geom_000_peinture#retro_g': { color: '#8d969d', rough: 0.2, metal: 0.6 }, 'geom_000_peinture#retro_d': { color: '#8d969d', rough: 0.2, metal: 0.6 },
  'geom_023_peinture#retro_int': { color: '#2a2d32', rough: 0.2, metal: 0.6 }, 'geom_034#tablette': { color: '#0b0c10', rough: 0.3 },
  geom_020: { color: '#8e949a' }, geom_028: { color: '#8e949a' }, geom_021: { color: '#3b3e43' }, geom_030: { color: '#3b3e43' }, geom_032: { color: '#d3aa1c', rough: 0.4, metal: 0.3 }, geom_033: { color: '#d3aa1c', rough: 0.4, metal: 0.3 },
}
async function loadBus(loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const [body, tyre, rim] = await Promise.all(['bus-carrosserie', 'bus-pneu', 'bus-jante'].map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!body || !tyre || !rim) return
  const meshesOf = (scene: THREE.Object3D) => { const list: THREE.Mesh[] = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o instanceof THREE.Mesh) list.push(o) }); return list }
  // bus2_sans_roues2.glb : fichier déjà complet (peinture, vitres transparentes, cartes de relief, textures) ; on fusionne seulement les pièces par matière
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>(), variants = new Map<string, THREE.Material>(), uvSpan = new Map<string, THREE.Vector2>()
  const volantParts: { name: string; material: THREE.Material; part: THREE.BufferGeometry }[] = []
  for (const mesh of meshesOf(body.scene)) {
    let g = mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    if (mesh.matrixWorld.determinant() < 0 && g.index) { const i = g.index.array as Uint16Array | Uint32Array; for (let t = 0; t < i.length; t += 3) { const x = i[t + 1]!; i[t + 1] = i[t + 2]!; i[t + 2] = x } }
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
    // pas de décalage ici : le fichier a déjà son nœud « bus » (sol à y = 0, centré sur l'empattement)
    const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
    if (material.name === 'geom_034') gaugeUv(g)
    if (material.name === 'geom_027_peinture' || material.name === 'geom_030') {
      const [dedans, reste] = carve(g, COLONNE)
      if (dedans.index!.count) volantParts.push({ name: material.name, material, part: dedans })
      g = reste
    }
    const rule = material.name === 'geom_000_peinture' ? MIRROR : material.name === 'geom_023_peinture' ? MIRROR_INT : material.name === 'geom_034' ? TABLET : material.name === 'geom_028' ? SCREEN : material.name === 'geom_020' ? REAR_SCREEN : material.name === 'geom_003_peinture' ? STRIP : material.name === 'geom_027_peinture' ? REAR : material.name === 'geom_025' ? (size: THREE.Vector3, box: THREE.Box3) => CUSHION(size, box) ?? BACK(size, box) ?? VOLANT(size, box) : null
    for (const [kind, part] of rule ? splitIslands(g, rule) : [['', g] as const]) {
      let m = material
      if (kind === 'volant') { volantParts.push({ name: material.name, material, part }); continue }
      if (kind === 'retro_g' || kind === 'retro_d' || kind === 'retro_int') mirrorFace(part)
      if (kind === 'tablette') mirrorFace(part, busDashScreen, 0.5, true)
      if (kind === 'ecran' || kind === 'arriere' || kind === 'cote_d' || kind === 'cote_g') { // coordonnées de texture à plat sur la dalle ; vu de l'avant le côté droit est vers -x, vu de l'arrière vers +x
        const pos = part.attributes.position as THREE.BufferAttribute, uv = part.attributes.uv as THREE.BufferAttribute, box = new THREE.Box3(), v = new THREE.Vector3(), lo = new THREE.Vector2(1e9, 1e9), hi = new THREE.Vector2(-1e9, -1e9)
        for (let t = 0; t < part.index!.count; t++) { const k = part.index!.getX(t); box.expandByPoint(v.fromBufferAttribute(pos, k)); lo.min(new THREE.Vector2(uv.getX(k), uv.getY(k))); hi.max(new THREE.Vector2(uv.getX(k), uv.getY(k))) }
        uvSpan.set(material.name + '#' + kind, hi.sub(lo))
        const alongZ = kind === 'cote_d' || kind === 'cote_g' // flancs : le texte court le long de z (côté droit : l'avant du bus est à droite du texte vu de dehors, côté gauche : à gauche)
        for (let i = 0; i < pos.count; i++) {
          const u = alongZ ? (pos.getZ(i) - box.min.z) / (box.max.z - box.min.z) : (pos.getX(i) - box.min.x) / (box.max.x - box.min.x)
          uv.setXY(i, kind === 'ecran' || kind === 'cote_d' ? 1 - u : u, (pos.getY(i) - box.min.y) / (box.max.y - box.min.y))
        }
      }
      if (kind) { m = variants.get(material.name + '#' + kind) ?? material.clone(); m.name = material.name + '#' + kind; variants.set(m.name, m) }
      groups.set(m, [...(groups.get(m) ?? []), part])
    }
  }
  for (const [material, list] of busDecals()) groups.set(material, [...(groups.get(material) ?? []), ...list])
  // matières opaques d'abord, vitres (transparentes) à la fin pour que le mélange se fasse bien
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  // les compteurs (pièce geom_034) sortent sans texture de l'export ; la planche de cadrans est celle de la pièce geom_031 (color19)
  const gauges = (ordered.find(([m]) => m.name === 'geom_031')?.[0] as THREE.MeshStandardMaterial | undefined)?.map ?? null
  const materials = ordered.map(([m]) => {
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = 0.35
    if (c.transparent) c.depthWrite = false
    // intérieur : les textures exportées 13, 15, 18 et 20 sont des cartes de données (cyan uni, motifs jaune-vert), pas des couleurs ; le jeu y met sa couleur d'habitacle,
    // absente de l'export. Couleurs choisies ici : plancher gris sombre, sièges bleu-gris, parois gris clair, panneaux perforés gris, barres jaunes.
    if (m.name === 'geom_034' && gauges) { c.map = gauges; c.color.set('#ffffff') }
    const inside = INTERIOR[m.name]
    if (inside) { c.map = null; c.color.set(inside.color); if (inside.rough !== undefined) { c.roughness = inside.rough; c.metalness = inside.metal ?? 0 } }
    if (inside?.emissive) { c.emissive.set(inside.emissive); c.emissiveIntensity = 0.9 }
    if (m.name === 'geom_029') c.map = plankTexture()
    if (/^geom_028#(ecran|cote_[dg])$/.test(m.name) || m.name === 'geom_020#arriere') { // fond d'origine (gris et relief) ; seul le texte est lumineux
      const led = m.name.startsWith('geom_028#') ? ledScreen(1024, 140, false, true) : ledScreen(256, 110, true), span = uvSpan.get(m.name)
      c.map = null; c.color.set(INTERIOR[m.name.split('#')[0]!]!.color); c.emissive.set('#ffffff'); c.emissiveMap = led.map; c.emissiveIntensity = 2.2
      if (c.normalMap && span) { c.normalMap = c.normalMap.clone(); c.normalMap.wrapS = c.normalMap.wrapT = THREE.RepeatWrapping; c.normalMap.repeat.set(span.x, span.y); c.normalMap.needsUpdate = true } // le relief garde son pas d'origine
    }
    if (!inside && /_peinture$/.test(m.name)) liveryPaint(c)
    if (m.name === 'geom_013') c.opacity = Math.min(c.opacity, 0.72) // vitres teintées sombres (photo) : l'intérieur se devine sans être à nu
    return c
  })
  // volant et haut de colonne : un morceau par matière, avec la matière finale du modèle
  for (const name of new Set(volantParts.map((v) => v.name))) {
    const liste = volantParts.filter((v) => v.name === name)
    busVolant.push({ geometry: mergeGeometries(liste.map((v) => v.part), false)!, material: materials.find((m) => m.name === name) ?? liste[0]!.material })
  }
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  // roue : pneu sombre + jante claire, couleurs cuites dans les sommets (une seule matière)
  const wheelGeometry = (flip: boolean) => {
    const parts = ([[tyre, 0.04], [rim, 0.55]] as const).map(([gltf, shade]) => {
      const mesh = meshesOf(gltf.scene)[0]!, g = mesh.geometry.clone()
      g.applyMatrix4(mesh.matrixWorld)
      for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 3).fill(shade), 3))
      return g
    })
    const g = mergeGeometries(parts, false)!, k = BUS.radius / BUS.tyreFile
    g.scale(k, k, k)
    if (flip) g.rotateY(Math.PI)
    g.computeBoundingSphere()
    return g
  }
  const wheelMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.25, envMap: environment, envMapIntensity: 0.35, side: THREE.DoubleSide })
  const left = wheelGeometry(false), right = wheelGeometry(true)
  const wheels = ([-1, 1] as const).flatMap((side) => [-BUS.axle, BUS.axle].map((z) => ({ geometry: side < 0 ? left : right, x: side * BUS.track, y: BUS.radius, z })))
  models.set('bus', { geometry, body: geometry, materials, wheels, material: materials[0] as THREE.MeshStandardMaterial, wheelMaterial })
}

const p0 = (g: THREE.BufferGeometry) => g.attributes.position!.count
// copie de g limitée aux triangles dont le centre vérifie pick (dedans) ou non (reste) ; un objet de petite taille (panier, poignée…) part tout entier du même côté, pour ne pas se déchirer
function splitTris(g: THREE.BufferGeometry, pick: (c: THREE.Vector3) => boolean, whole = 0): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const p = g.attributes.position as THREE.BufferAttribute, ix = g.index ?? { count: p0(g), getX: (i: number) => i }, c = new THREE.Vector3(), v = new THREE.Vector3(), yes: number[] = [], no: number[] = []
  const triangles = ix.count / 3, passes: boolean[] = [], root: number[] = []
  // objets = triangles reliés par des sommets au même endroit (au dixième de millimètre)
  const parent = new Map<string, string>(), find = (a: string): string => { let r = a; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(a, r); return r }
  const key = (i: number) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`
  const keys: string[] = []
  for (let t = 0; t < triangles; t++) {
    c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(p, ix.getX(3 * t + k))); c.multiplyScalar(1 / 3); passes.push(pick(c))
    if (whole) { const a = key(ix.getX(3 * t)); keys.push(a); for (let k = 0; k < 3; k++) { const q = key(ix.getX(3 * t + k)); if (!parent.has(q)) parent.set(q, q); parent.set(find(q), find(a)) } }
  }
  if (whole) {
    const stats = new Map<string, { yes: number; all: number; box: THREE.Box3 }>()
    for (let t = 0; t < triangles; t++) {
      const r = find(keys[t]!); root.push(0)
      let st = stats.get(r); if (!st) stats.set(r, st = { yes: 0, all: 0, box: new THREE.Box3() })
      st.all++; if (passes[t]) st.yes++
      for (let k = 0; k < 3; k++) st.box.expandByPoint(v.fromBufferAttribute(p, ix.getX(3 * t + k)))
    }
    for (let t = 0; t < triangles; t++) { const st = stats.get(find(keys[t]!))!; if (st.box.getSize(c).length() < whole) passes[t] = st.yes * 2 > st.all }
  }
  for (let t = 0; t < triangles; t++) (passes[t] ? yes : no).push(ix.getX(3 * t), ix.getX(3 * t + 1), ix.getX(3 * t + 2))
  const make = (list: number[]) => { const h = g.clone(); h.setIndex(list); return h }
  return [make(yes), make(no)]
}
// Place des yeux pour les autres véhicules (vue volant, touche V) : calculée d'après les cotes de la carrosserie, côté conducteur à gauche
const YEUX: Partial<Record<string, { x: number; y: number; z: number }>> = { mobilite: { x: 0, y: 1.2, z: 0.3 }, scooter8: { x: 0, y: 1.2, z: 0.1 }, scooter9: { x: 0, y: 1.55, z: 0.35 }, van2: { x: -0.42, y: 1.62, z: -0.6 }, drafter: { x: -0.38, y: 1.12, z: 0.5 }, iota: { x: -0.567, y: 2.0, z: -1.5 }, caddy: { x: -0.26, y: 1.38, z: 0.12 }, towtruck: { x: -0.55, y: 2.1, z: -0.55 } } // fauteuil : yeux d'une personne assise
export function posteDe(style: CarStyle) {
  const set = YEUX[style]; if (set) return set
  const spec = CAR_SPECS[style]
  if (baseStyle(style) === 'scooter') return { x: 0, y: spec.deck + 1.5, z: 0.2 } // debout sur le plateau
  const [, devant, derriere] = spec.cabin
  return { x: -spec.width * 0.22, y: spec.roof - 0.22, z: Math.min(devant + 0.45, (devant + derriere) / 2) }
}
// Scooter de mobilité : 3 roues (une devant, deux derrière), pneu et jante du jeu d'origine (pneu de 1,468 de diamètre dans le fichier)
const COLONNE_MOB = new THREE.Vector3(0, -0.021, -0.529), COLONNE_AXE = new THREE.Vector3(0, 0.9, 0.43).normalize() // pivot de la direction (os wheel_turn_lf) et axe de la colonne
const MOBILITE = { radius: 0.14, scale: 0.14 * 2 / 1.468, lift: 0.14 + 0.222, shift: 0.0635, front: 0.5125, rear: 0.5125, track: 0.233 }
async function loadMobilite(loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const K = MOBILITE
  const [body, tyre, rim, arms] = await Promise.all(['mobilite-carrosserie', 'mobilite-pneu', 'mobilite-jante', 'mobilite-accoudoirs'].map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!body || !tyre || !rim || !arms) return
  const meshesOf = (scene: THREE.Object3D) => { const list: THREE.Mesh[] = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o instanceof THREE.Mesh) list.push(o) }); return list }
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>(), tillers = new Map<THREE.Material, THREE.BufferGeometry[]>(), rests = new Map<THREE.Material, THREE.BufferGeometry[]>()
  // carrosserie colorée + accoudoirs du siège (pièce en option, même repère)
  for (const mesh of [...meshesOf(body.scene), ...meshesOf(arms.scene)]) {
    const g = mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    if (mesh.matrixWorld.determinant() < 0 && g.index) { const i = g.index.array as Uint16Array | Uint32Array; for (let t = 0; t < i.length; t += 3) { const x = i[t + 1]!; i[t + 1] = i[t + 2]!; i[t + 2] = x } }
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
    const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
    if (material.name === 'geom_004') { // plaque du compteur : ses UV du fichier tombent dans une zone vide de la planche de cadrans ; mise à plat (largeur du guidon, pente du tableau) pour y poser le cadran de vitesse
      const pos = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute, along = (i: number) => -0.55 * pos.getY(i) + 0.84 * pos.getZ(i)
      let x0 = 1e9, x1 = -1e9, s0 = 1e9, s1 = -1e9
      for (let i = 0; i < pos.count; i++) { x0 = Math.min(x0, pos.getX(i)); x1 = Math.max(x1, pos.getX(i)); s0 = Math.min(s0, along(i)); s1 = Math.max(s1, along(i)) }
      for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i), pos.getY(i) + 0.012 * 0.84, pos.getZ(i) + 0.012 * 0.55) // soulevée de 1,2 cm : elle est sous la vitre noire du tableau
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), 1 - (along(i) - s0) / (s1 - s0))
    }
    // barre de direction : tourne autour de l'axe de la colonne, incliné vers l'arrière
    const [tiller, rest] = splitTris(g, (c) => {
      const dy = c.y - COLONNE_MOB.y, dz = c.z - COLONNE_MOB.z, along = dy * COLONNE_AXE.y + dz * COLONNE_AXE.z
      const side = Math.hypot(dy - along * COLONNE_AXE.y, dz - along * COLONNE_AXE.z)
      return along > 0.12 && side < 0.27 && c.z < -0.12 // partie entourée par l'utilisateur : guidon, haut de la colonne et panier, à partir de la bague noire ; le bas de la colonne et la fourche restent fixes
    }, 0.5)
    for (const h of [g, tiller, rest]) h.translate(0, K.lift, K.shift) // moyeux à y = -0,222 dans le fichier : roues posées au sol, essieux centrés
    tiller.translate(0, -(COLONNE_MOB.y + K.lift), -(COLONNE_MOB.z + K.shift)) // recentrée sur le pivot
    groups.set(material, [...(groups.get(material) ?? []), g])
    if (tiller.index!.count) tillers.set(material, [...(tillers.get(material) ?? []), tiller])
    if (rest.index!.count) rests.set(material, [...(rests.get(material) ?? []), rest])
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  const materials = ordered.map(([m]) => {
    if (/_paint$/.test(m.name)) { const p = m as THREE.MeshStandardMaterial; return new THREE.MeshPhysicalMaterial({ color: p.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: p.normalMap, envMap: environment, envMapIntensity: 0.8 }) }
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = c.metalness >= 0.7 ? 1.0 : 0.6 // acier : il reflète davantage, sinon il paraît gris mat
    // pièces sans texture de couleur dans le fichier (siège, panier, pièces noires) : gris trop clair, dans le jeu elles sont noires
    if (m.name === 'geom_000' || m.name === 'geom_007') { c.color.set('#15161a'); c.metalness = 0.3; c.roughness = 0.55 }
    if (m.name === 'geom_004' && c.map?.image) { // cadran de vitesse (en bas à gauche de la planche de cadrans du fichier) centré sur fond sombre, éclairé comme un compteur allumé
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 300
      const ctx = canvas.getContext('2d')!, atlas = c.map.image as ImageBitmap, half = atlas.width / 2
      ctx.fillStyle = '#171717'; ctx.fillRect(0, 0, 512, 300)
      ctx.drawImage(atlas, 0, half, half, half, 106, 0, 300, 300)
      const dial = new THREE.CanvasTexture(canvas); dial.colorSpace = THREE.SRGBColorSpace
      c.map = dial; c.emissiveMap = dial; c.emissive = new THREE.Color('#ffffff'); c.emissiveIntensity = 0.7
    }
    if (c.transparent) c.depthWrite = false
    return c
  })
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  // carrosserie fixe : mêmes matières dans le même ordre (un triangle vide si une matière n'est que sur le guidon)
  const bodyOnly = mergeGeometries(ordered.map(([m, list]) => { const r = rests.get(m); if (r?.length) return mergeGeometries(r, false)!; const d = list[0]!.clone(); d.setIndex([0, 0, 0]); return d }), true)!
  bodyOnly.computeBoundingSphere()
  const steer: SteerPart = { parts: ordered.flatMap(([m], i) => tillers.get(m)?.length ? [[materials[i]!, mergeGeometries(tillers.get(m)!, false)!] as [THREE.Material, THREE.BufferGeometry]] : []), pivot: new THREE.Vector3(0, COLONNE_MOB.y + K.lift, COLONNE_MOB.z + K.shift), axis: COLONNE_AXE.clone(), ratio: 1 }
  // pneu (relief du fichier, caoutchouc noir) et jante (acier) : deux pièces par roue, les textures de couleur des roues sont des masques de teinte
  const wheelPart = (gltf: GLTF, flip: boolean, narrow = false) => {
    const mesh = meshesOf(gltf.scene)[0]!, g = mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    if (narrow) { // la jante du fichier dépasse largement du pneu (moyeu long) : centrée et réduite à la largeur du pneu
      g.computeBoundingBox()
      const box = g.boundingBox!, width = box.max.x - box.min.x
      g.translate(-(box.max.x + box.min.x) / 2, 0, 0)
      g.scale(Math.min(1, 0.45 / width), 1, 1)
    }
    g.scale(K.scale, K.scale, K.scale)
    if (flip) g.rotateY(Math.PI)
    g.computeBoundingSphere()
    return g
  }
  const tyreSource = meshesOf(tyre.scene)[0]!.material as THREE.MeshStandardMaterial
  const tyreMaterial = new THREE.MeshStandardMaterial({ color: '#4a4a4d', map: grayTexture(tyreSource.map), roughness: 0.9, metalness: 0, normalMap: tyreSource.normalMap, envMap: environment, envMapIntensity: 0.3 })
  const rimMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', map: grayTexture((meshesOf(rim.scene)[0]!.material as THREE.MeshStandardMaterial).map), roughness: 0.35, metalness: 0.8, envMap: environment, envMapIntensity: 0.9, side: THREE.DoubleSide })
  const at = [[0, -K.front, false], [-K.track, K.rear, false], [K.track, K.rear, true]] as const
  const wheels = at.flatMap(([x, z, flip]) => [{ geometry: wheelPart(tyre, flip), x, y: K.radius, z, material: tyreMaterial }, { geometry: wheelPart(rim, flip, true), x, y: K.radius, z, material: rimMaterial }])
  models.set('mobilite', { geometry, body: bodyOnly, materials, wheels, material: materials[0] as THREE.MeshStandardMaterial, steer })
}

// les textures de couleur des roues sont des masques de teinte (violet / jaune) : seul le dessin (bande de roulement, moyeu, rayons) est gardé, en gris
function grayTexture(t: THREE.Texture | null) {
  if (!t?.image) return null
  const image = t.image as ImageBitmap
  const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
  const ctx = canvas.getContext('2d')!; ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
  for (let k = 0; k < data.data.length; k += 4) { const y = data.data[k]! * 0.3 + data.data[k + 1]! * 0.59 + data.data[k + 2]! * 0.11; data.data[k] = data.data[k + 1] = data.data[k + 2] = y }
  ctx.putImageData(data, 0, 0)
  const out = new THREE.CanvasTexture(canvas); out.flipY = t.flipY; out.wrapS = t.wrapS; out.wrapT = t.wrapT; out.colorSpace = THREE.SRGBColorSpace
  return out
}
const meshList = (scene: THREE.Object3D) => { const list: THREE.Mesh[] = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o instanceof THREE.Mesh) list.push(o) }); return list }
// Vélo « Crusher » : cadre peint (dossier couleur\), jante avant, jante arrière et pneu du jeu, réglés comme dans le logiciel d'extraction (pneu fin : largeur 0,12 x diamètre).
// Mesures du fichier (en m, avant sur -z) : moyeux avant (0 ; -0,163 ; -0,523), arrière (0 ; -0,104 ; 0,464) ; rayon arrière 0,27, avant 0,2355 (distance des freins au moyeu) ; sol à y = -0,386 ; tête de fourche en (0 ; 0,204 ; -0,375), fourche inclinée de 22°
const CRUSHER = { ground: -0.386, front: { y: -0.1629, z: -0.5231, r: 0.2355 }, rear: { y: -0.1037, z: 0.4636, r: 0.27 }, head: new THREE.Vector3(0, 0.2044, -0.3746), axis: new THREE.Vector3(0, 0.927, 0.374).normalize() }
async function loadCrusher(loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const K = CRUSHER, shiftZ = -(K.front.z + K.rear.z) / 2, lift = -K.ground
  const [body, rimF, rimR, tyre] = await Promise.all(['crusher-carrosserie', 'crusher-jante-avant', 'crusher-jante-arriere', 'crusher-pneu'].map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!body || !rimF || !rimR || !tyre) return
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>(), tillers = new Map<THREE.Material, THREE.BufferGeometry[]>(), rests = new Map<THREE.Material, THREE.BufferGeometry[]>()
  const pivot = new THREE.Vector3(0, K.head.y + lift, K.head.z + shiftZ)
  for (const mesh of meshList(body.scene)) {
    const g = mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
    const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
    // direction : les pièces à l'avant (guidon, fourche, phare, freins) tournent avec la roue ; le cadre (pièce de plus de 0,5 m) reste fixe
    const parts = splitIslands(g, (size, box) => (size.z > 0.5 || size.y > 1 ? null : box.getCenter(new THREE.Vector3()).z < -0.28 ? 'steer' : null))
    const tiller = parts.get('steer') ?? g.clone().setIndex([]), rest = parts.get('') ?? g.clone().setIndex([])
    for (const h of [g, tiller, rest]) h.translate(0, lift, shiftZ)
    tiller.translate(-pivot.x, -pivot.y, -pivot.z)
    groups.set(material, [...(groups.get(material) ?? []), g])
    if (tiller.index!.count) tillers.set(material, [...(tillers.get(material) ?? []), tiller])
    if (rest.index!.count) rests.set(material, [...(rests.get(material) ?? []), rest])
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  const materials = ordered.map(([m]) => {
    if (/_paint$/.test(m.name)) { const p = m as THREE.MeshStandardMaterial; return new THREE.MeshPhysicalMaterial({ color: p.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: p.normalMap, envMap: environment, envMapIntensity: 0.8 }) }
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = c.metalness >= 0.7 ? 1.0 : 0.6 // acier : il reflète davantage, sinon il paraît gris mat
    if (c.transparent) c.depthWrite = false
    return c
  })
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  const bodyOnly = mergeGeometries(ordered.map(([m, list]) => { const r = rests.get(m); if (r?.length) return mergeGeometries(r, false)!; const d = list[0]!.clone(); d.setIndex([0, 0, 0]); return d }), true)!
  bodyOnly.computeBoundingSphere()
  const steer: SteerPart = { parts: ordered.flatMap(([m], i) => tillers.get(m)?.length ? [[materials[i]!, mergeGeometries(tillers.get(m)!, false)!] as [THREE.Material, THREE.BufferGeometry]] : []), pivot, axis: K.axis.clone(), ratio: 1 }
  // pneu et jante : le pneu du jeu est un pneu large, réduit à une largeur de vélo (0,12 x diamètre) ; la jante ne dépasse pas le pneu
  const raw = (gltf: GLTF) => { const mesh = meshList(gltf.scene)[0]!, g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld); for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name); g.computeBoundingBox(); const pos = g.attributes.position!; let rt = 0; for (let i = 0; i < pos.count; i++) rt = Math.max(rt, Math.hypot(pos.getY(i), pos.getZ(i))); return { g, rt, w: g.boundingBox!.max.x - g.boundingBox!.min.x } }
  const t = raw(tyre), tyreSource = meshList(tyre.scene)[0]!.material as THREE.MeshStandardMaterial
  const tyreMaterial = new THREE.MeshStandardMaterial({ color: '#4a4a4d', map: grayTexture(tyreSource.map), roughness: 0.9, metalness: 0, normalMap: tyreSource.normalMap, envMap: environment, envMapIntensity: 0.3 })
  const rimMaterial = (gltf: GLTF) => new THREE.MeshStandardMaterial({ color: '#ffffff', map: grayTexture((meshList(gltf.scene)[0]!.material as THREE.MeshStandardMaterial).map), roughness: 0.35, metalness: 0.8, envMap: environment, envMapIntensity: 0.9, side: THREE.DoubleSide })
  const wheelSet = (w: { y: number; z: number; r: number }, rimFile: GLTF) => {
    const s = w.r / t.rt, sat = Math.min(s, 0.12 * 2 * w.r / t.w), r = raw(rimFile), sar = Math.min(s, 0.9 * t.w * sat / r.w)
    const tg = t.g.clone().scale(sat, s, s), rg = r.g.clone().scale(sar, s, s)
    tg.computeBoundingSphere(); rg.computeBoundingSphere()
    const x = 0, y = w.y + lift, z = w.z + shiftZ
    return [{ geometry: tg, x, y, z, material: tyreMaterial }, { geometry: rg, x, y, z, material: rimMaterial(rimFile) }]
  }
  const wheels = [...wheelSet(K.front, rimF), ...wheelSet(K.rear, rimR)]
  models.set('scooter7', { geometry, body: bodyOnly, materials, wheels, material: materials[0] as THREE.MeshStandardMaterial, steer })
}

// Roues d'après les données du jeu (liste : moyeu, rayon de pneu, rayon de jante, largeur) : même calcul que le logiciel d'extraction
type RealWheel = { x: number; y: number; z: number; tyre: number; rim: number; width: number; flip: boolean }
function realWheels(environment: THREE.Texture, tyreFile: GLTF, rimFile: GLTF, list: readonly RealWheel[], lift: number, shiftZ: number) {
  const raw = (gltf: GLTF) => { const mesh = meshList(gltf.scene)[0]!, g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld); for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name); g.computeBoundingBox(); const pos = g.attributes.position!; let rmax = 0, rmin = 1e9; for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getY(i), pos.getZ(i)); rmax = Math.max(rmax, r); rmin = Math.min(rmin, r) } return { g, rmax, rmin, w: g.boundingBox!.max.x - g.boundingBox!.min.x } }
  const t = raw(tyreFile), r = raw(rimFile), tyreSource = meshList(tyreFile.scene)[0]!.material as THREE.MeshStandardMaterial
  const tyreMaterial = new THREE.MeshStandardMaterial({ color: '#4a4a4d', map: grayTexture(tyreSource.map), roughness: 0.9, metalness: 0, normalMap: tyreSource.normalMap, envMap: environment, envMapIntensity: 0.3 })
  const rimMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', map: grayTexture((meshList(rimFile.scene)[0]!.material as THREE.MeshStandardMaterial).map), roughness: 0.35, metalness: 0.8, envMap: environment, envMapIntensity: 0.9, side: THREE.DoubleSide })
  // même calcul que le logiciel d'extraction : jante à son vrai rayon, pneu étiré entre rayon de jante et rayon de pneu, largeur du jeu
  const radial = (g: THREE.BufferGeometry, f: (rho: number) => number, sx: number) => { const pos = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), z = pos.getZ(i), rho = Math.hypot(y, z), k = rho > 1e-6 ? f(rho) / rho : 1; pos.setXYZ(i, pos.getX(i) * sx, y * k, z * k) } g.computeBoundingSphere(); return g }
  return list.flatMap((w) => {
    const sat = Math.min(w.tyre / t.rmax, Math.min(w.width, 0.32 * 2 * w.tyre) / t.w), sar = Math.min(w.rim / r.rmax, 0.9 * t.w * sat / r.w)
    const tg = radial(t.g.clone(), (rho) => (rho < t.rmin ? rho * w.rim / t.rmin : w.rim + (rho - t.rmin) / (t.rmax - t.rmin) * (w.tyre - w.rim)), sat), rg = radial(r.g.clone(), (rho) => rho * w.rim / r.rmax, sar)
    if (w.flip) { tg.rotateY(Math.PI); rg.rotateY(Math.PI) }
    const at = { x: w.x, y: w.y + lift, z: w.z + shiftZ, radius: w.tyre }
    return [{ geometry: tg, ...at, material: tyreMaterial }, { geometry: rg, ...at, material: rimMaterial }]
  })
}
// Fauteuil roulant : carrosserie peinte + autocollant (dossiers couleur\), jante et pneu du jeu. Mesures du fichier (fichier .os.json, m, avant sur -z) :
// moyeux des roulettes (±0,264 ; -0,132 ; -0,135), des grandes roues (±0,292 ; 0,075 ; 0,278). Tailles lues dans les données du jeu : roulette pneu 0,101 / jante 0,085 / largeur 0,04 ; grande roue 0,311 / 0,288 / 0,03.
// La face de la jante est du côté -X dans le fichier : telle quelle à gauche, retournée à droite. Le pneu est étiré entre le rayon de jante et le rayon de pneu.
const FAUTEUIL = { ground: -0.2363, shiftZ: -0.0717, wheels: [
  { x: -0.26435, y: -0.13215, z: -0.13457, tyre: 0.101, rim: 0.085, width: 0.04, flip: false }, { x: 0.26453, y: -0.13215, z: -0.13457, tyre: 0.101, rim: 0.085, width: 0.04, flip: true },
  { x: -0.29086, y: 0.07466, z: 0.27795, tyre: 0.311, rim: 0.288, width: 0.03, flip: false }, { x: 0.29296, y: 0.07466, z: 0.27795, tyre: 0.311, rim: 0.288, width: 0.03, flip: true },
] }
async function loadFauteuil(loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const K = FAUTEUIL, lift = -K.ground
  const [body, sticker, rimFile, tyreFile] = await Promise.all(['fauteuil-carrosserie', 'fauteuil-autocollant', 'fauteuil-jante', 'fauteuil-pneu'].map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!body || !sticker || !rimFile || !tyreFile) return
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>()
  for (const mesh of [...meshList(body.scene), ...meshList(sticker.scene)]) {
    const g = mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
    g.translate(0, lift, K.shiftZ)
    const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
    groups.set(material, [...(groups.get(material) ?? []), g])
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  const materials = ordered.map(([m]) => {
    if (/_paint$/.test(m.name)) { const p = m as THREE.MeshStandardMaterial; return new THREE.MeshPhysicalMaterial({ color: p.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: p.normalMap, envMap: environment, envMapIntensity: 0.8 }) }
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = c.metalness >= 0.7 ? 1.0 : 0.6 // acier : il reflète davantage, sinon il paraît gris mat
    if (c.transparent) c.depthWrite = false
    return c
  })
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  const wheels = realWheels(environment, tyreFile, rimFile, K.wheels, lift, K.shiftZ)
  models.set('scooter8', { geometry, body: geometry, materials, wheels, material: materials[0] as THREE.MeshStandardMaterial })
}

// Scooter Nimbe : carrosserie peinte + pièces en option (rétros, protège-mains, pare-brise, garde-boue, échappement, carénage et coffre arrière), jante et pneu du jeu.
// Mesures du fichier (fichier .os.json, m, avant sur -z) : moyeu avant (0 ; -0,0695 ; -0,7177), arrière (0 ; -0,069 ; 0,5583) ; pneu 0,23 / jante 0,162 / largeur 0,098 (données du jeu) ;
// direction autour de l'axe de la fourche, du moyeu avant à l'attache du guidon (0 ; 0,7008 ; -0,3733), incliné de 24° ; les pièces « guidon » (rétros, protège-mains, pare-brise, garde-boue) sont décalées de ce point.
const NIMBE = { ground: -0.2995, shiftZ: 0.0797, bars: new THREE.Vector3(0, 0.70076, -0.37331), axis: new THREE.Vector3(0, 0.912, 0.408).normalize(), wheels: [
  { x: 0, y: -0.06951, z: -0.71766, tyre: 0.23, rim: 0.162, width: 0.098, flip: false }, { x: 0, y: -0.069, z: 0.55828, tyre: 0.23, rim: 0.162, width: 0.098, flip: false },
] }
async function loadNimbe(loader: GLTFLoader, base: string, environment: THREE.Texture) {
  const K = NIMBE, lift = -K.ground, pivot = new THREE.Vector3(K.bars.x, K.bars.y + lift, K.bars.z + K.shiftZ)
  const barParts = ['mirror_l_scootbk_01', 'mirror_r_scootbk_01', 'handguard_l_scootbk_01', 'handguard_r_scootbk_01', 'windshield_scootbk_01', 'mudguard_f_scootbk_01'], frameParts = ['exhaust_allbk_02', 'fairing_r_scootbk_01', 'rear_extras_scootbk_01']
  const [body, rimFile, tyreFile, ...extras] = await Promise.all(['nimbe-carrosserie', 'nimbe-jante', 'nimbe-pneu', ...[...barParts, ...frameParts].map((n) => `nimbe-${n}`)].map((name) => loader.loadAsync(`${base}${name}.glb`)))
  if (!body || !rimFile || !tyreFile) return
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>(), tillers = new Map<THREE.Material, THREE.BufferGeometry[]>(), rests = new Map<THREE.Material, THREE.BufferGeometry[]>()
  const add = (gltf: GLTF, mode: 'auto' | 'bars' | 'frame') => {
    for (const mesh of meshList(gltf.scene)) {
      const g = mesh.geometry.clone()
      g.applyMatrix4(mesh.matrixWorld)
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
      if (mode === 'bars') g.translate(K.bars.x, K.bars.y, K.bars.z) // pièce dessinée autour de son point d'attache
      const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
      // direction : fourche, guidon, phare et compteur (îlots de moins de 0,6 m, devant) tournent avec la roue ; la caisse reste fixe
      const empty = () => g.clone().setIndex([])
      const parts = mode === 'bars' ? new Map([['steer', g.clone()]]) : mode === 'frame' ? new Map<string, THREE.BufferGeometry>() : splitIslands(g, (size, box) => (size.z > 0.6 || size.y > 1.2 ? null : box.getCenter(new THREE.Vector3()).z < -0.3 ? 'steer' : null))
      const tiller = parts.get('steer') ?? empty(), rest = mode === 'frame' ? g.clone() : parts.get('') ?? empty()
      for (const h of [g, tiller, rest]) h.translate(0, lift, K.shiftZ)
      tiller.translate(-pivot.x, -pivot.y, -pivot.z)
      groups.set(material, [...(groups.get(material) ?? []), g])
      if (tiller.index!.count) tillers.set(material, [...(tillers.get(material) ?? []), tiller])
      if (rest.index!.count) rests.set(material, [...(rests.get(material) ?? []), rest])
    }
  }
  add(body, 'auto')
  extras.forEach((gltf, i) => { if (gltf) add(gltf, i < barParts.length ? 'bars' : 'frame') })
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  const materials = ordered.map(([m]) => {
    if (/_paint$/.test(m.name)) { const p = m as THREE.MeshStandardMaterial; return new THREE.MeshPhysicalMaterial({ color: p.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: p.normalMap, envMap: environment, envMapIntensity: 0.8 }) }
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = c.metalness >= 0.7 ? 1.0 : 0.6 // acier : il reflète davantage, sinon il paraît gris mat
    if (c.transparent) c.depthWrite = false
    return c
  })
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  const bodyOnly = mergeGeometries(ordered.map(([m, list]) => { const r = rests.get(m); if (r?.length) return mergeGeometries(r, false)!; const d = list[0]!.clone(); d.setIndex([0, 0, 0]); return d }), true)!
  bodyOnly.computeBoundingSphere()
  const steer: SteerPart = { parts: ordered.flatMap(([m], i) => tillers.get(m)?.length ? [[materials[i]!, mergeGeometries(tillers.get(m)!, false)!] as [THREE.Material, THREE.BufferGeometry]] : []), pivot, axis: K.axis.clone(), ratio: 1 }
  models.set('scooter9', { geometry, body: bodyOnly, materials, wheels: realWheels(environment, tyreFile, rimFile, K.wheels, lift, K.shiftZ), material: materials[0] as THREE.MeshStandardMaterial, steer })
}

// Navette : carrosserie peinte complète (dossier couleur\, avec intérieur, volant et compteurs), antenne de toit, jante et pneu du jeu.
// Mesures du fichier (fichier .os.json, m, avant sur -z) : moyeux avant (±0,819 ; 0,0387 ; -1,8107), arrière (±0,847 ; 0,0345 ; 1,4884) ; pneu 0,335 / jante 0,235 / largeur 0,235 (données du jeu, groupe « bus ») ;
// volant (-0,42 ; 1,0193 ; -1,3324) sur une colonne inclinée vers le conducteur : il tourne avec la direction. Face de jante du côté -X : telle quelle à gauche, retournée à droite.
type Fiche = { offset?: THREE.Vector3; pieces?: number; file: string; style: CarStyle; antenna: boolean; glass: string | null; ground: number; shiftZ: number; wheel: THREE.Vector3; axis: THREE.Vector3; up: THREE.Vector3; needle: number; wheels: readonly RealWheel[]; gauges: readonly { kind: 'speed' | 'rpm' | 'screen'; x: number; y: number; z: number; from: number; to: number }[] }
const NAVETTE: Fiche = { file: 'shuttle', style: 'van2', antenna: true, glass: 'geom_033', up: new THREE.Vector3(0, 0.926, -0.378), needle: 0.044, ground: -0.2985, shiftZ: 0.1612, wheel: new THREE.Vector3(-0.42005, 1.01925, -1.33237), axis: new THREE.Vector3(0, 0.148, 0.262).normalize(), wheels: [
  { x: -0.81905, y: 0.03867, z: -1.81067, tyre: 0.335, rim: 0.235, width: 0.235, flip: false }, { x: 0.81889, y: 0.03886, z: -1.81066, tyre: 0.335, rim: 0.235, width: 0.235, flip: true },
  { x: -0.84727, y: 0.03447, z: 1.48837, tyre: 0.335, rim: 0.235, width: 0.235, flip: false }, { x: 0.84727, y: 0.03447, z: 1.48837, tyre: 0.335, rim: 0.235, width: 0.235, flip: true },
],
  // cadrans de la texture geom_030 (centres calés sur les coordonnées de texture, écart 0,2 mm) : le modèle n'a pas d'aiguilles, on les ajoute. Haut du cadran = (0 ; 0,926 ; -0,378).
  gauges: [{ kind: 'speed', x: -0.5136, y: 1.0292, z: -1.5938, from: -141, to: 141 }, { kind: 'rpm', x: -0.3262, y: 1.0278, z: -1.5934, from: -139, to: 139 }] }
// Camion Iota (fichier .os.json : moyeux avant (±0,8443 ; -0,4356 ; -1,8438), arrière (±0,894 ; -0,4356 ; 1,4557) avec la roue intérieure des jumelées à ±0,642, volant (-0,5667 ; 0,6777 ; -2,2840) sur une colonne inclinée).
// Aucune donnée de roues dans le jeu pour ce camion : rayon du pneu 0,42 m (estimation du logiciel d'extraction), jante 0,25, largeur 0,26 devant et 0,24 en jumelées ; sol = moyeu - pneu. Cadran de vitesse de la texture geom_022 (centre calé sur les coordonnées de texture), compte-tours placé à l'œil.
const IOTA: Fiche = { file: 'iota', style: 'iota', antenna: false, glass: 'geom_026', up: new THREE.Vector3(0, 0.9139, -0.4033), needle: 0.045, ground: -0.8556, shiftZ: 0.1941, wheel: new THREE.Vector3(-0.5667, 0.67772, -2.28395), axis: new THREE.Vector3(0, 0.3405, 0.1855).normalize(), wheels: [
  { x: -0.84434, y: -0.43556, z: -1.84383, tyre: 0.42, rim: 0.25, width: 0.26, flip: false }, { x: 0.84434, y: -0.43556, z: -1.84383, tyre: 0.42, rim: 0.25, width: 0.26, flip: true },
  { x: -0.89399, y: -0.43555, z: 1.45571, tyre: 0.42, rim: 0.25, width: 0.24, flip: false }, { x: 0.89399, y: -0.43555, z: 1.45571, tyre: 0.42, rim: 0.25, width: 0.24, flip: true },
  { x: -0.64204, y: -0.43555, z: 1.45571, tyre: 0.42, rim: 0.25, width: 0.24, flip: false }, { x: 0.64204, y: -0.43555, z: 1.45571, tyre: 0.42, rim: 0.25, width: 0.24, flip: true },
], gauges: [{ kind: 'speed', x: -0.5135, y: 0.5353, z: -2.5917, from: -141, to: 141 }, { kind: 'rpm', x: -0.6448, y: 0.5319, z: -2.5899, from: -140, to: 90 }] }
// Coupé Drafter (fichier .os.json : moyeux avant (±0,81 ; -0,1694 ; -1,4437), arrière (±0,81 ; -0,1748 ; 1,3249), volant (-0,3815 ; 0,4058 ; -0,3246) sur une colonne inclinée). Taille des roues : le tableau du groupe « coupé » ne colle pas à la fiche (écart > 2 cm),
// on prend le pneu le plus fréquent du groupe (0,338 / jante 0,237 / largeur 0,225), le sol est à moyeu - pneu. Tableau numérique : cadrans de la texture geom_028 (centres calés sur les coordonnées de texture, écart 1,5 mm), sans chiffres : échelles estimées.
const DRAFTER: Fiche = { file: 'drafter2', style: 'drafter', antenna: false, glass: 'geom_031', up: new THREE.Vector3(0, 0.9958, -0.0913), needle: 0.032, ground: -0.5074, shiftZ: 0.0594, wheel: new THREE.Vector3(-0.38151, 0.4058, -0.32457), axis: new THREE.Vector3(0, 0.2068, 0.3637).normalize(), wheels: [
  { x: -0.81, y: -0.16936, z: -1.44374, tyre: 0.338, rim: 0.237, width: 0.225, flip: false }, { x: 0.81, y: -0.16936, z: -1.44374, tyre: 0.338, rim: 0.237, width: 0.225, flip: true },
  { x: -0.81, y: -0.17477, z: 1.32487, tyre: 0.338, rim: 0.237, width: 0.225, flip: false }, { x: 0.81, y: -0.17477, z: 1.32487, tyre: 0.338, rim: 0.237, width: 0.225, flip: true },
], gauges: [{ kind: 'speed', x: -0.4543, y: 0.3981, z: -0.59, from: -140, to: 140 }, { kind: 'rpm', x: -0.3053, y: 0.3975, z: -0.59, from: -140, to: 140 }] }
// Voiturette Caddy (fichier .os.json : moyeux avant (±0,5466 ; -0,164 ; -0,9105), arrière (±0,5525 ; -0,164 ; 0,95), volant (-0,2593 ; 0,7297 ; -0,2041) sur une colonne inclinée vers le conducteur).
// Aucune donnée de roues dans le jeu : pneu 0,25 m (estimation du logiciel), jante 0,15, largeur 0,17 ; sol = moyeu - pneu. Le petit tableau n'a pas de cadran gradué (zone vide dans la texture) : on y dessine un écran numérique (vitesse + batterie), 0,054 x 0,027 m.
const CADDY: Fiche = { file: 'caddy', style: 'caddy', antenna: false, glass: null, up: new THREE.Vector3(0, 0.794, -0.607), needle: 0.02, ground: -0.414, shiftZ: -0.01975, wheel: new THREE.Vector3(-0.25925, 0.72966, -0.20411), axis: new THREE.Vector3(0, 0.2875, 0.3656).normalize(), wheels: [
  { x: -0.5466, y: -0.16402, z: -0.9105, tyre: 0.25, rim: 0.15, width: 0.17, flip: false }, { x: 0.5466, y: -0.16402, z: -0.9105, tyre: 0.25, rim: 0.15, width: 0.17, flip: true },
  { x: -0.55252, y: -0.16407, z: 0.95004, tyre: 0.25, rim: 0.15, width: 0.17, flip: false }, { x: 0.55252, y: -0.16407, z: 0.95004, tyre: 0.25, rim: 0.15, width: 0.17, flip: true },
], gauges: [{ kind: 'screen', x: -0.2574, y: 0.7426, z: -0.3888, from: 0, to: 0 }] }
// Plateau de dépannage (truckbeds_tow_01, fichier towtruck-antenne.glb) posé au point d'attache « cmnb_truckbed_attach » (0 ; -0,0388 ; 3,326) : il couvre z de -0,56 à 4,23 et monte à 2,1 m.
// Camion dépanneuse (fichier .os.json : essieu avant (±1,0808 ; -0,485 ; -2,517), essieux arrière à z 1,2155 et 2,4027 avec la roue intérieure des jumelées à ±0,82, volant (-0,5537 ; 0,8578 ; -1,4605) sur une colonne inclinée).
// Données du jeu pour les roues : pneu 0,45 / jante 0,315 / largeur 0,23 ; sol = moyeu - pneu. Compteur de vitesse (0-120 mph) de la texture geom_029 : centre calé sur les coordonnées de texture ; le compte-tours n'a pas de sommets propres.
const TOWTRUCK: Fiche = { pieces: 1, file: 'towtruck', style: 'towtruck', antenna: true, offset: new THREE.Vector3(0, -0.03879, 3.32595), glass: 'geom_031', up: new THREE.Vector3(0, 0.948, -0.319), needle: 0.042, ground: -0.9322, shiftZ: 0.354, wheel: new THREE.Vector3(-0.55371, 0.85776, -1.46048), axis: new THREE.Vector3(0.0034, 0.2468, 0.1631).normalize(), wheels: [
  { x: -1.08081, y: -0.48523, z: -2.51707, tyre: 0.45, rim: 0.315, width: 0.23, flip: false }, { x: 1.08081, y: -0.48287, z: -2.51696, tyre: 0.45, rim: 0.315, width: 0.23, flip: true },
  ...[1.21545, 2.40266].flatMap((z) => [-1.08012, -0.82008].map((x) => ({ x, y: -0.48217, z, tyre: 0.45, rim: 0.315, width: 0.23, flip: false })).concat([1.08012, 0.82008].map((x) => ({ x, y: -0.48217, z, tyre: 0.45, rim: 0.315, width: 0.23, flip: true })))),
], gauges: [{ kind: 'speed', x: -0.3771, y: 0.69, z: -1.7304, from: -138, to: 184 }] }
async function loadVehiculeFiche(loader: GLTFLoader, base: string, environment: THREE.Texture, K: Fiche) {
  const lift = -K.ground, pivot = new THREE.Vector3(K.wheel.x, K.wheel.y + lift, K.wheel.z + K.shiftZ)
  const [body, antenna, rimFile, tyreFile] = await Promise.all([`${K.file}-carrosserie`, K.antenna ? `${K.file}-antenne` : null, `${K.file}-jante`, `${K.file}-pneu`].map((name) => name ? loader.loadAsync(`${base}${name}.glb`) : Promise.resolve(undefined)))
  if (!body || !rimFile || !tyreFile) return
  const extra = await Promise.all(Array.from({ length: K.pieces ?? 0 }, (_, i) => loader.loadAsync(`${base}${K.file}-piece-${i + 1}.glb`))) // pièces du plateau (pare-chocs arrière...)
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>(), rims = new Map<THREE.Material, THREE.BufferGeometry[]>(), rests = new Map<THREE.Material, THREE.BufferGeometry[]>()
  for (const gltf of [body, antenna, ...extra]) {
    if (!gltf) continue
    for (const mesh of meshList(gltf.scene)) {
      const g = mesh.geometry.clone()
      g.applyMatrix4(mesh.matrixWorld)
      if (gltf !== body && K.offset) g.translate(K.offset.x, K.offset.y, K.offset.z) // pièce à poser sur la carrosserie (antenne, plateau)
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2))
      // volant : îlot de moins de 0,5 m à moins de 0,27 m du point du volant et pas plus de 0,125 m devant son plan (le tableau de bord, 0,15 m devant, reste fixe)
      const parts = gltf === body ? splitIslands(g, (size, box) => (Math.max(size.x, size.y, size.z) < 0.5 && box.getCenter(new THREE.Vector3()).distanceTo(K.wheel) < 0.27 && box.getCenter(new THREE.Vector3()).sub(K.wheel).dot(K.axis) > -0.125 ? 'volant' : null)) : new Map<string, THREE.BufferGeometry>()
      const wheel = parts.get('volant') ?? g.clone().setIndex([]), rest = gltf === body ? parts.get('') ?? g.clone().setIndex([]) : g.clone()
      for (const h of [g, wheel, rest]) h.translate(0, lift, K.shiftZ)
      wheel.translate(-pivot.x, -pivot.y, -pivot.z)
      const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
      // vitre du bloc de compteurs (navette : geom_033), sans texture dans l'export donc opaque : elle cachait les cadrans
      if (K.glass && material.name === K.glass) { material.transparent = true; material.opacity = 0.12 }
      groups.set(material, [...(groups.get(material) ?? []), g])
      if (wheel.index!.count) rims.set(material, [...(rims.get(material) ?? []), wheel])
      if (rest.index!.count) rests.set(material, [...(rests.get(material) ?? []), rest])
    }
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => Number(a.transparent) - Number(b.transparent))
  const materials = ordered.map(([m]) => {
    if (/_paint$/.test(m.name)) { const p = m as THREE.MeshStandardMaterial; return new THREE.MeshPhysicalMaterial({ color: p.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: p.normalMap, envMap: environment, envMapIntensity: 0.8 }) }
    const c = m.clone() as THREE.MeshStandardMaterial
    c.envMap = environment; c.envMapIntensity = c.metalness >= 0.7 ? 1.0 : 0.6 // acier : il reflète davantage, sinon il paraît gris mat
    if (c.transparent) c.depthWrite = false
    return c
  })
  const geometry = mergeGeometries(ordered.map(([, list]) => mergeGeometries(list, false)!), true)!
  geometry.computeBoundingSphere()
  const bodyOnly = mergeGeometries(ordered.map(([m, list]) => { const r = rests.get(m); if (r?.length) return mergeGeometries(r, false)!; const d = list[0]!.clone(); d.setIndex([0, 0, 0]); return d }), true)!
  bodyOnly.computeBoundingSphere()
  const parts = ordered.flatMap(([m], i) => rims.get(m)?.length ? [[materials[i]!, mergeGeometries(rims.get(m)!, false)!] as [THREE.Material, THREE.BufferGeometry]] : [])
  const steer: SteerPart | undefined = parts.length ? { parts, pivot, axis: K.axis.clone(), ratio: 3 } : undefined
  const up = K.up, face = new THREE.Vector3(1, 0, 0).cross(up), quaternion = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), up, face))
  const gauges: Gauge[] = K.gauges.map((q) => ({ kind: q.kind, position: new THREE.Vector3(q.x, q.y + lift, q.z + K.shiftZ).addScaledVector(face, 0.002), quaternion, length: K.needle, from: q.from, to: q.to }))
  models.set(K.style, { geometry, body: steer ? bodyOnly : geometry, materials, wheels: realWheels(environment, tyreFile, rimFile, K.wheels, lift, K.shiftZ), material: materials[0] as THREE.MeshStandardMaterial, steer, gauges })
}

export const hasCarModel = (style: CarStyle) => models.has(style)

export async function loadCarModels(renderer: THREE.WebGLRenderer, base = '/models/cars/') {
  const loader = new GLTFLoader()
  // les modèles sont en rendu physique (métal + cartes de rugosité) : sans environnement à refléter, la carrosserie reste terne
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  await Promise.all([...(Object.keys(SCOOTERS) as CarStyle[]).map((style) => loadScooter(style, loader, base, environment).catch((error: unknown) => console.warn(style, 'indisponible, carrosserie générée conservée :', error))), loadBus(loader, base, environment).catch((error: unknown) => console.warn('bus indisponible, carrosserie générée conservée :', error)), loadMobilite(loader, base, environment).catch((error: unknown) => console.warn('scooter de mobilité indisponible :', error)), loadCrusher(loader, base, environment).catch((error: unknown) => console.warn('vélo indisponible :', error)), loadFauteuil(loader, base, environment).catch((error: unknown) => console.warn('fauteuil indisponible :', error)), loadNimbe(loader, base, environment).catch((error: unknown) => console.warn('Nimbe indisponible :', error)), loadVehiculeFiche(loader, base, environment, NAVETTE).catch((error: unknown) => console.warn('navette indisponible :', error)), loadVehiculeFiche(loader, base, environment, DRAFTER).catch((error: unknown) => console.warn('Drafter indisponible :', error)), loadVehiculeFiche(loader, base, environment, IOTA).catch((error: unknown) => console.warn('camion indisponible :', error)), loadVehiculeFiche(loader, base, environment, CADDY).catch((error: unknown) => console.warn('caddy indisponible :', error)), loadVehiculeFiche(loader, base, environment, TOWTRUCK).catch((error: unknown) => console.warn('dépanneuse indisponible :', error)), ...Object.entries(FILES).map(async ([style, file]) => {
    try {
      const gltf = await loader.loadAsync(`${base}${file}.glb`)
      const meshes: THREE.Mesh[] = []
      gltf.scene.updateMatrixWorld(true)
      gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
      const mesh = meshes[0]
      if (!mesh) return
      const many = meshes.length > 1 // modèle en plusieurs pièces (trottinette)
      let geometry: THREE.BufferGeometry
      if (many) geometry = mergeColoured(meshes)
      else { geometry = mesh.geometry.clone(); geometry.applyMatrix4(mesh.matrixWorld) }
      geometry.rotateY(TURN[style as CarStyle] ?? 0)
      geometry.computeBoundingBox()
      const box = geometry.boundingBox!, spec = CAR_SPECS[style as CarStyle]
      const sz = spec.length / (box.max.z - box.min.z), sx = spec.width / (box.max.x - box.min.x)
      // pieds au sol, centré, mis à l'échelle des cotes de la fiche ; l'avant du modèle (+Z) tourne vers -Z
      geometry.translate(-(box.max.x + box.min.x) / 2, -box.min.y, -(box.max.z + box.min.z) / 2)
      geometry.scale(sx, sz * 0.97, sz)
      geometry.rotateY(Math.PI)
      geometry.computeBoundingSphere()
      const material = many ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }) : (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial
      material.side = THREE.FrontSide
      material.envMap = environment
      material.envMapIntensity = 1
      const split = many ? splitScooter(geometry) : splitWheels(geometry, spec.wheel)
      const bars = style === 'scooter' && split ? splitBars(split.body, spec.roof) : null // guidon de la trottinette de base
      models.set(style as CarStyle, { geometry, body: bars?.rest ?? split?.body ?? geometry, steer: bars?.steer, wheels: split?.wheels ?? [], material })
    } catch (error) { console.warn('modèle de véhicule indisponible, carrosserie générée conservée :', file, error) }
  })])
}

// couleurs d'origine du modèle : aucune teinte (une teinte par-dessus la texture donnait des bruns boueux)
// exception : une peinture presque noire donne un noir mat (texture assombrie, sans les cartes de brillance du modèle)
const mattes = new Map<CarStyle, THREE.MeshStandardMaterial>()
function modelMaterial(style: CarStyle, paint: THREE.Material): THREE.Material | THREE.Material[] {
  const multi = models.get(style)!.materials
  if (multi) return multi // plusieurs matières du fichier : la peinture du jeu ne s'applique pas
  const base = models.get(style)!.material, color = (paint as THREE.MeshStandardMaterial).color
  if (!color || color.r + color.g + color.b > 0.18) return base
  let matte = mattes.get(style)
  if (!matte) {
    matte = base.clone()
    matte.color.setScalar(0.07)
    matte.roughnessMap = null
    matte.metalnessMap = null
    matte.roughness = 0.82
    matte.metalness = 0.05
    matte.envMapIntensity = 0.35
    mattes.set(style, matte)
  }
  return matte
}

export const isCarModelPart = (part: string) => part.startsWith('model:')
// matière du modèle pour les voitures instanciées (la teinte par instance passe par softTint)
export const carModelMaterial = (style: CarStyle) => models.get(style)!.material
export const softTint = (_hex: string) => '#ffffff'
