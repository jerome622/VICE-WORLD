import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Mobilier : chaque objet est une seule géométrie à couleurs de sommets (un appel de dessin par type).
type Piece = [THREE.BufferGeometry, string]

function merge(pieces: Piece[]) {
  return mergeGeometries(pieces.map(([geometry, hex]) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const color = new THREE.Color(hex), data = new Float32Array(g.attributes.position!.count * 3)
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i)
    g.setAttribute('color', new THREE.BufferAttribute(data, 3))
    g.deleteAttribute('uv')
    return g
  }))!
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, tilt = 0): Piece =>
  [new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z), color]
const tube = (top: number, bottom: number, h: number, x: number, y: number, z: number, color: string, sides = 10): Piece =>
  [new THREE.CylinderGeometry(top, bottom, h, sides).translate(x, y, z), color]
const ring = (radius: number, thickness: number, y: number, color: string): Piece =>
  [new THREE.TorusGeometry(radius, thickness, 5, 18).rotateX(Math.PI / 2).translate(0, y, 0), color]

const iron = '#2c3336', wood = '#a8754a', woodDark = '#8d5f3b', steel = '#b9bec0'

// Les meubles assis regardent vers +Z.
export function chair() {
  const pieces: Piece[] = []
  for (const x of [-0.21, 0.21]) pieces.push(tube(0.018, 0.022, 0.46, x, 0.23, 0.2, steel, 6), tube(0.018, 0.022, 0.92, x, 0.46, -0.21, steel, 6), box(0.035, 0.03, 0.44, x, 0.66, 0, steel))
  for (let i = 0; i < 5; i++) pieces.push(box(0.46, 0.025, 0.075, 0, 0.47, -0.18 + i * 0.092, wood))
  for (let i = 0; i < 3; i++) pieces.push(box(0.43, 0.07, 0.022, 0, 0.64 + i * 0.11, -0.22, woodDark))
  return merge(pieces)
}

export const table = () => merge([
  tube(0.52, 0.52, 0.035, 0, 0.76, 0, '#e9e4d8', 24), ring(0.52, 0.018, 0.76, steel),
  tube(0.035, 0.045, 0.72, 0, 0.39, 0, steel), tube(0.07, 0.3, 0.06, 0, 0.03, 0, iron, 16),
  tube(0.045, 0.04, 0.09, 0.18, 0.825, 0.08, '#f4f1ea'), tube(0.03, 0.025, 0.13, -0.14, 0.845, -0.1, '#7fb2a8'),
])

export function umbrella() {
  const pieces: Piece[] = [tube(0.022, 0.022, 1.75, 0, 1.65, 0, steel, 8), tube(0.015, 0.05, 0.12, 0, 2.58, 0, steel, 8)]
  for (let i = 0; i < 8; i++) { // pans alternés blanc / teinte de l'instance
    const panel = new THREE.ConeGeometry(1.4, 0.45, 2, 1, true, i * Math.PI / 4, Math.PI / 4).translate(0, 2.32, 0)
    pieces.push([panel, i % 2 ? '#ffffff' : '#c9c2b4'])
    pieces.push([new THREE.CylinderGeometry(1.4, 1.4, 0.12, 2, 1, true, i * Math.PI / 4, Math.PI / 4).translate(0, 2.04, 0), i % 2 ? '#c9c2b4' : '#ffffff'])
  }
  return merge(pieces)
}

export function bench() {
  const pieces: Piece[] = []
  for (let i = 0; i < 4; i++) pieces.push(box(1.9, 0.04, 0.105, 0, 0.46, -0.18 + i * 0.125, wood))
  for (let i = 0; i < 3; i++) pieces.push(box(1.9, 0.1, 0.035, 0, 0.64 + i * 0.13, -0.27 - i * 0.025, woodDark, -0.18))
  for (const x of [-0.86, 0, 0.86]) {
    pieces.push(box(0.055, 0.46, 0.06, x, 0.22, 0.2, iron), box(0.055, 0.95, 0.06, x, 0.47, -0.26, iron, -0.1), box(0.055, 0.05, 0.5, x, 0.42, -0.02, iron))
    if (x) pieces.push(box(0.07, 0.04, 0.48, x, 0.67, 0, iron), box(0.05, 0.22, 0.05, x, 0.56, 0.21, iron))
  }
  return merge(pieces)
}

export function bin() {
  const pieces: Piece[] = [tube(0.27, 0.24, 0.8, 0, 0.45, 0, '#2f4a42', 14), ring(0.28, 0.03, 0.86, iron), ring(0.26, 0.022, 0.12, iron)]
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2
    pieces.push(tube(0.016, 0.016, 0.76, Math.cos(a) * 0.29, 0.48, Math.sin(a) * 0.29, iron, 5))
  }
  pieces.push(tube(0.1, 0.31, 0.14, 0, 0.99, 0, '#26302e', 14), tube(0.1, 0.1, 0.03, 0, 1.06, 0, '#0d1110', 14))
  return merge(pieces)
}

// Boîte aux lettres américaine à dessus arrondi.
export const mailbox = () => merge([
  box(0.55, 0.72, 0.5, 0, 0.62, 0, '#1d4f96'),
  [new THREE.CylinderGeometry(0.275, 0.275, 0.5, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.98, 0), '#1d4f96'],
  box(0.36, 0.05, 0.03, 0, 0.98, 0.255, '#0c1a30'), box(0.4, 0.16, 0.02, 0, 0.7, 0.256, '#e8e6df'),
  ...[-0.22, 0.22].flatMap((x) => [-0.2, 0.2].map((z) => box(0.06, 0.28, 0.06, x, 0.14, z, iron))),
])

export const bollardLight = () => merge([
  tube(0.055, 0.075, 0.8, 0, 0.4, 0, iron), tube(0.1, 0.1, 0.03, 0, 0.8, 0, iron),
  tube(0.08, 0.08, 0.13, 0, 0.88, 0, '#fff0c8'), tube(0.03, 0.12, 0.07, 0, 0.98, 0, iron),
])

// Lampadaire : fût évasé, crosse courbée vers +X, lanterne.
export function streetLamp() {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 6, 0), new THREE.Vector3(0, 6.9, 0), new THREE.Vector3(1.5, 6.55, 0))
  return merge([
    tube(0.16, 0.22, 0.5, 0, 0.25, 0, iron), tube(0.07, 0.12, 5.6, 0, 3.2, 0, '#3b484c'),
    ring(0.12, 0.025, 0.52, steel), [new THREE.TubeGeometry(curve, 14, 0.05, 6), '#3b484c'],
    tube(0.1, 0.24, 0.16, 1.5, 6.48, 0, iron), tube(0.15, 0.1, 0.12, 1.5, 6.34, 0, '#ffedbe'),
  ])
}

export const furnitureMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide })
