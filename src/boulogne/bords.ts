// Bords de la carte (relief IGN grossier des alentours) et bords de quai continus.
import * as THREE from 'three'
import type { Ground, Sector } from './data'
import { heightAt } from './data'

export type Horizon = { x: number; z: number; step: number; cols: number; rows: number; heights: number[] }

// une case de 500 m par maillage, alignée sur les secteurs : cachée dès que le vrai secteur est chargé
export function createHorizon(h: Horizon, size: number, tiles: Array<{ id: string; x: number; z: number }>) {
  const root = new THREE.Group(); root.name = 'horizon'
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
// blocs de pierre ou de béton gris appareillés en assises décalées, joints sombres, salissures : texture générique de mur de quai (aucune photo copiée)
function texQuai() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#4a4843'; g.fillRect(0, 0, 256, 256)
  const rows = 4, hh = 256 / rows
  for (let r = 0; r < rows; r++) {
    const n = 3, w = 256 / n, off = (r % 2) * w / 2
    for (let k = -1; k <= n; k++) {
      const v = 128 + Math.random() * 40
      g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(k * w + off + 3, r * hh + 3, w - 6, hh - 6)
      for (let i = 0; i < 40; i++) { const a = (Math.random() - 0.5) * 30; g.fillStyle = `rgba(${a > 0 ? 255 : 0},${a > 0 ? 255 : 0},${a > 0 ? 255 : 0},0.05)`; g.fillRect(k * w + off + 3 + Math.random() * (w - 6), r * hh + 3 + Math.random() * (hh - 6), 3 + Math.random() * 12, 2 + Math.random() * 8) }
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}
const quayMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', map: texQuai(), roughness: 0.92, side: THREE.DoubleSide })

// Le relief (un point tous les 5 m) dessine des dents au bord de l'eau : un massif droit suit le tracé IGN du quai.
// FACE avance dans l'eau et BACK recouvre la terre, assez pour cacher les dents. Coordonnées IGN en décimètres.
export function quayEdges(s: Sector, g: Ground) {
  const FACE = 2.5, BACK = 4
  const wet = (x: number, z: number) => g.water.some((rings) => rings.reduce((odd, ring) => inside(ring, x * 10, z * 10) ? !odd : odd, false))
  const sandy = (x: number, z: number) => g.sand.some((rings) => rings.reduce((odd, ring) => inside(ring, x * 10, z * 10) ? !odd : odd, false))
  const positions: number[] = [], uvs: number[] = []
  let sCum = 0 // abscisse le long du quai (m) : les joints de la texture se suivent d'un tronçon à l'autre
  // uv : (u0, v0) au coin a, (u1, v1) au coin c ; un bloc fait 1,5 m de large et 0,6 m de haut (la texture a 3 blocs sur 4 assises)
  const quad = (a: number[], b: number[], c: number[], d: number[], u0 = 0, v0 = 0, u1 = 1, v1 = 1) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d)
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1)
  }
  for (const line of g.quays) for (let i = 2; i < line.length; i += 2) {
    const ax = line[i - 2]! / 10, az = line[i - 1]! / 10, bx = line[i]! / 10, bz = line[i + 1]! / 10
    const length = Math.hypot(bx - ax, bz - az)
    if (length < 0.5) continue
    let nx = -(bz - az) / length, nz = (bx - ax) / length // vers l'eau
    const mx = (ax + bx) / 2, mz = (az + bz) / 2
    const left = wet(mx + nx * 4, mz + nz * 4), right = wet(mx - nx * 4, mz - nz * 4)
    if (left === right) {
      // digue-promenade : trait IGN entre la plage de sable (côté mer) et la terre, sans polygone d'eau. Mur de béton vertical face à la plage, hauteur = différence promenade / plage (déduite du relief, rien d'autre n'est inventé)
      const sl = sandy(mx + nx * 5, mz + nz * 5), sr = sandy(mx - nx * 5, mz - nz * 5)
      if (left || sl === sr) continue
      if (sr) { nx = -nx; nz = -nz }
      const beach = (x: number, z: number) => heightAt(s, x + nx * 3, z + nz * 3), land = (x: number, z: number) => heightAt(s, x - nx * 3, z - nz * 3)
      const ya = Math.max(land(ax, az), beach(ax, az) + 0.8), yb = Math.max(land(bx, bz), beach(bx, bz) + 0.8)
      const af = [ax, ya, az], bf = [bx, yb, bz], lo = (p: number[]) => [p[0]! + nx * 0.25, Math.min(beach(p[0]!, p[2]!), p[1]!) - 1.5, p[2]! + nz * 0.25]
      // profil d'après Street View (août 2017, depuis la plage) : mur bas en béton gris lisse, en deux gradins, cabines de plage au sommet. UV dans un seul bloc de la texture : face lisse, sans joints
      const af2 = [af[0]! + nx * 0.25, ya, af[2]! + nz * 0.25], bf2 = [bf[0]! + nx * 0.25, yb, bf[2]! + nz * 0.25]
      const mid = (p: number[], q: number[]) => [(p[0]! + q[0]!) / 2, (p[1]! + q[1]!) / 2, (p[2]! + q[2]!) / 2]
      const ma = mid(af2, lo(af)), mb = mid(bf2, lo(bf)), STEP = 0.9
      const out = (p: number[]) => [p[0]! + nx * STEP, p[1]!, p[2]! + nz * STEP]
      const U = [0.06, 0.26], V = [0.06, 0.2]
      quad(af2, bf2, mb, ma, U[0], V[0], U[1], V[1]) // gradin haut
      quad(ma, mb, out(mb), out(ma), U[0], V[0], U[1], V[1]) // marche
      quad(out(ma), out(mb), out(lo(bf)), out(lo(af)), U[0], V[0], U[1], V[1]) // gradin bas
      quad([ax - nx * 0.35, ya, az - nz * 0.35], [bx - nx * 0.35, yb, bz - nz * 0.35], bf2, af2, U[0], V[0], U[1], V[1]) // couronnement
      continue
    }
    // (bord d'eau : massif de pierre ci-dessous)
    if (right) { nx = -nx; nz = -nz }
    const top = (x: number, z: number) => Math.max(1, heightAt(s, x - nx * 7, z - nz * 7)) + 0.3
    const ya = top(ax, az), yb = top(bx, bz)
    const af = [ax + nx * FACE, ya, az + nz * FACE], bf = [bx + nx * FACE, yb, bz + nz * FACE]
    const ab = [ax - nx * BACK, ya, az - nz * BACK], bb = [bx - nx * BACK, yb, bz - nz * BACK]
    const u0 = sCum / 4.5, u1 = (sCum + length) / 4.5; sCum += length
    quad(ab, bb, bf, af, u0, 0, u1, (FACE + BACK) / 4.5) // dessus
    quad(af, bf, [bf[0]!, -2, bf[2]!], [af[0]!, -2, af[2]!], u0, (ya + 2) / 2.4, u1, 0) // paroi : hauteur en assises
    quad(ab, af, [af[0]!, -2, af[2]!], [ab[0]!, -2, ab[2]!], 0, 0, 1, 1) // bouts
    quad(bf, bb, [bb[0]!, -2, bb[2]!], [bf[0]!, -2, bf[2]!], 0, 0, 1, 1)
  }
  if (!positions.length) return null
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, quayMaterial)
  mesh.receiveShadow = true
  return mesh
}
