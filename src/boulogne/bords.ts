// Bords de la carte (relief IGN grossier des alentours) et bords de quai continus.
import * as THREE from 'three'
import type { Ground, Sector } from './data'
import { heightAt } from './data'

export type Horizon = { x: number; z: number; step: number; cols: number; rows: number; heights: number[] }

// une case de 500 m par maillage, alignée sur les secteurs : cachée dès que le vrai secteur est chargé
export function createHorizon(h: Horizon, size: number, tiles: Array<{ id: string; x: number; z: number }>) {
  const root = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color: '#7d8f5a', roughness: 0.95, side: THREE.DoubleSide, flatShading: true })
  const ids = new Map(tiles.map((t) => [`${t.x},${t.z}`, t.id]))
  const cells = size / h.step
  const chunks: Array<{ mesh: THREE.Mesh; id: string | undefined }> = []
  const at = (c: number, r: number) => {
    const y = h.heights[r * h.cols + c]! / 10
    return [h.x + c * h.step, y > 0.5 ? y : -3, h.z + r * h.step] // la mer passe au-dessus
  }
  for (let r0 = 0; r0 + cells < h.rows; r0 += cells) for (let c0 = 0; c0 + cells < h.cols; c0 += cells) {
    const positions: number[] = []
    for (let r = r0; r < r0 + cells; r++) for (let c = c0; c < c0 + cells; c++) {
      const a = at(c, r), b = at(c + 1, r), d = at(c, r + 1), e = at(c + 1, r + 1)
      if (Math.max(a[1]!, b[1]!, d[1]!, e[1]!) > 0) positions.push(...a, ...d, ...b, ...b, ...d, ...e)
    }
    if (!positions.length) continue
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.computeVertexNormals()
    const mesh = new THREE.Mesh(g, material)
    root.add(mesh)
    chunks.push({ mesh, id: ids.get(`${h.x + c0 * h.step},${h.z + r0 * h.step}`) })
  }
  return { root, update(shown: (id: string) => boolean) { for (const c of chunks) c.mesh.visible = !c.id || !shown(c.id) } }
}

const inside = (ring: number[], x: number, z: number) => {
  let odd = false
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const ax = ring[i]!, az = ring[i + 1]!, bx = ring[j]!, bz = ring[j + 1]!
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) odd = !odd
  }
  return odd
}
const quayMaterial = new THREE.MeshStandardMaterial({ color: '#9d9a92', roughness: 0.9, side: THREE.DoubleSide, flatShading: true })

// Le relief (un point tous les 5 m) dessine des dents au bord de l'eau : un massif droit suit le tracé IGN du quai.
// FACE avance dans l'eau et BACK recouvre la terre, assez pour cacher les dents. Coordonnées IGN en décimètres.
export function quayEdges(s: Sector, g: Ground) {
  const FACE = 2.5, BACK = 4
  const wet = (x: number, z: number) => g.water.some((rings) => rings.reduce((odd, ring) => inside(ring, x * 10, z * 10) ? !odd : odd, false))
  const positions: number[] = []
  const quad = (a: number[], b: number[], c: number[], d: number[]) => positions.push(...a, ...b, ...c, ...a, ...c, ...d)
  for (const line of g.quays) for (let i = 2; i < line.length; i += 2) {
    const ax = line[i - 2]! / 10, az = line[i - 1]! / 10, bx = line[i]! / 10, bz = line[i + 1]! / 10
    const length = Math.hypot(bx - ax, bz - az)
    if (length < 0.5) continue
    let nx = -(bz - az) / length, nz = (bx - ax) / length // vers l'eau
    const mx = (ax + bx) / 2, mz = (az + bz) / 2
    const left = wet(mx + nx * 4, mz + nz * 4), right = wet(mx - nx * 4, mz - nz * 4)
    if (left === right) continue // pas un bord d'eau (ou jetée étroite) : on n'invente rien
    if (right) { nx = -nx; nz = -nz }
    const top = (x: number, z: number) => Math.max(1, heightAt(s, x - nx * 7, z - nz * 7)) + 0.3
    const ya = top(ax, az), yb = top(bx, bz)
    const af = [ax + nx * FACE, ya, az + nz * FACE], bf = [bx + nx * FACE, yb, bz + nz * FACE]
    const ab = [ax - nx * BACK, ya, az - nz * BACK], bb = [bx - nx * BACK, yb, bz - nz * BACK]
    quad(ab, bb, bf, af) // dessus
    quad(af, bf, [bf[0]!, -2, bf[2]!], [af[0]!, -2, af[2]!]) // paroi
    quad(ab, af, [af[0]!, -2, af[2]!], [ab[0]!, -2, ab[2]!]) // bouts
    quad(bf, bb, [bb[0]!, -2, bb[2]!], [bf[0]!, -2, bf[2]!])
  }
  if (!positions.length) return null
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, quayMaterial)
  mesh.receiveShadow = true
  return mesh
}
