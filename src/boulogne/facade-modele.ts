// Bâtiments modélisés à part (GLB) posés à la place d'anciennes maisons du jeu (les anciennes sont masquées dans mes-objets.json).
// Chaque modèle (boîte centrée sur l'origine) est étiré sur un parallélogramme proche de l'emprise de l'ancien bâtiment :
// coin avant (x, z), vecteur du devant (u) et vecteur de profondeur (v), en mètres du jeu. Facultatif : coupes sur les limites du terrain,
// pour ne jamais entrer dans les maisons voisines. rot = quarts de tour du modèle (0 à 3) ; h = échelle verticale (hauteur = h × hauteur du modèle).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

type Limite = [[number, number], [number, number]]
type Modele = { nom: string; fichier: string; x: number; z: number; ux: number; uz: number; vx: number; vz: number; h: number; rot: number; coupes: Limite[]; coins?: [number, number][] }
// coins : quatre coins de l'emprise (avant-gauche, avant-droit, arrière-droit, arrière-gauche) ; le modèle est alors déformé pour les épouser exactement

const q = () => new URLSearchParams(location.search)
const num = (cle: string, defaut: number) => Number(q().get(cle) ?? defaut)

export const MODELES = (): Modele[] => [
  // 18 boulevard de Clocheville (angle de la rue de Belterre) : vitrine « FIX MY TROTT », coupée sur le terrain de Le Flint et de la maison en brique
  { nom: 'clocheville', fichier: 'facade-clocheville.glb', x: 256.23, z: -215.94, ux: 5.62, uz: -3.91, vx: 5.85, vz: 4.64, h: num('fh', 5), rot: 0,
    coupes: [[[256.6, -216.2], [262.4, -211.6]], [[266.7, -215.7], [262.4, -211.6]]] },
  // immeuble de bureaux à la place de l'ancien grand bâtiment gris (n° 821 du secteur 1203_14141)
  { nom: 'bureaux', fichier: 'immeuble-bureaux.glb', x: 0, z: 0, ux: 0, uz: 0, vx: 0, vz: 0, h: num('bh', 11.7), rot: num('br', 0), coupes: [],
    coins: [[269.75, -225.45], [290.7, -240.5], [303.6, -222.2], [288.1, -211.1]] },
]

let anisotropie = 1

export async function chargerFacade(scene: THREE.Scene, renderer: THREE.WebGLRenderer, groundAt: (x: number, z: number) => number | null) {
  const draco = new DRACOLoader().setDecoderPath('/draco/')
  const loader = new GLTFLoader().setDRACOLoader(draco)
  renderer.localClippingEnabled = true
  anisotropie = renderer.capabilities.getMaxAnisotropy()
  if (q().get('modeles') === 'non') return // &modeles=non : aucun bâtiment modélisé ; &cache=clocheville,bureaux : ceux-là seulement
  const caches = (q().get('cache') ?? '').split(',')
  for (const m of MODELES()) if (!caches.includes(m.nom)) poserModele(scene, loader, groundAt, m).catch((e) => console.error('modèle', m.nom, e))
}

async function poserModele(scene: THREE.Scene, loader: GLTFLoader, groundAt: (x: number, z: number) => number | null, m: Modele) {
  const gltf = await loader.loadAsync(`/models/boulogne/${m.fichier}`)
  const box = new THREE.Box3().setFromObject(gltf.scene), L = box.max.x - box.min.x, P = box.max.z - box.min.z
  if (m.coins) return deformer(scene, gltf, m, L, P, box.min.y, groundAt)
  const { x, z, ux, uz, vx, vz, h } = m
  const cx = x + (ux + vx) / 2, cz = z + (uz + vz) / 2
  const centre = new THREE.Vector3(cx, 0, cz)
  const coupe = ([[ax, az], [bx, bz]]: Limite) => { // plan vertical par les deux points, côté bâtiment gardé
    const a = new THREE.Vector3(ax, 0, az), n = new THREE.Vector3(bz - az, 0, -(bx - ax)).normalize()
    if (n.dot(centre) - n.dot(a) < 0) n.negate()
    return new THREE.Plane(n, -n.dot(a))
  }
  const plans = m.coupes.map(coupe)
  gltf.scene.traverse((o) => {
    const me = o as THREE.Mesh
    if (!me.isMesh) return
    me.castShadow = true; me.receiveShadow = true // ombres comme les maisons voisines
    if (plans.length) for (const mat of Array.isArray(me.material) ? me.material : [me.material]) mat.clippingPlanes = plans
  })
  gltf.scene.matrixAutoUpdate = false
  // axes du modèle dans le plan : +x local et +z local vont vers (ex) et (ez) selon le quart de tour (même orientation à chaque fois)
  const axes = [[[-ux, -uz], [-vx, -vz]], [[-vx, -vz], [ux, uz]], [[ux, uz], [vx, vz]], [[vx, vz], [-ux, -uz]]][((m.rot % 4) + 4) % 4]!
  const [ex, ez] = axes as [[number, number], [number, number]]
  const det = ux * vz - uz * vx
  // fractions s (le long de u) et t (le long de v) d'un déplacement (dx, dz) : (dx, dz) = s·u + t·v
  const st = (dx: number, dz: number) => [(dx * vz - dz * vx) / det, (ux * dz - uz * dx) / det] as const
  const poser = () => { // attend que le secteur du sol soit chargé
    const g = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => groundAt(x + ux * a + vx * b, z + uz * a + vz * b))
    if (g.some((v) => v === null)) return setTimeout(poser, 500)
    const [g00, g10, g01, g11] = g as number[]
    // le plancher suit la pente du sol : y = base + pente devant × s + pente côtés × t
    const y0 = g00 - 0.05, pa = g10 - g00, pb = (g01 - g00 + g11 - g10) / 2
    const [sx, tx] = st(ex[0] / L, ex[1] / L), [sz, tz] = st(ez[0] / P, ez[1] / P), [s0, t0] = st(cx - x, cz - z)
    gltf.scene.matrix.set(
      ex[0] / L, 0, ez[0] / P, cx,
      pa * sx + pb * tx, h, pa * sz + pb * tz, y0 - box.min.y * h + pa * s0 + pb * t0,
      ex[1] / L, 0, ez[1] / P, cz,
      0, 0, 0, 1)
    scene.add(gltf.scene)
  }
  poser()
}

// déformation exacte : chaque point du modèle (lx, lz) → (s, t) dans le quadrilatère des quatre coins (interpolation bilinéaire), sol suivi aux quatre coins
function deformer(scene: THREE.Scene, gltf: { scene: THREE.Group }, m: Modele, L: number, P: number, minY: number, groundAt: (x: number, z: number) => number | null) {
  const [A, B, C, D] = m.coins! as [number, number][] as [[number, number], [number, number], [number, number], [number, number]]
  const rot = ((m.rot % 4) + 4) % 4
  const st = (lx: number, lz: number): [number, number] => rot === 0 ? [(L / 2 - lx) / L, (P / 2 - lz) / P] : rot === 1 ? [(P / 2 - lz) / P, (L / 2 + lx) / L] : rot === 2 ? [(L / 2 + lx) / L, (P / 2 + lz) / P] : [(P / 2 + lz) / P, (L / 2 - lx) / L]
  const bil = (s: number, t: number, a: number, b: number, c: number, d: number) => (1 - s) * (1 - t) * a + s * (1 - t) * b + s * t * c + (1 - s) * t * d
  const poser = () => {
    const g = [A, B, C, D].map(([x, z]) => groundAt(x, z))
    if (g.some((v) => v === null)) return setTimeout(poser, 500)
    const [gA, gB, gC, gD] = g as number[]
    // dérivées au centre, pour corriger les normales de l'étirement (approximation : même correction partout)
    const w = (lx: number, lz: number) => { const [s, t] = st(lx, lz); return [bil(s, t, A[0], B[0], C[0], D[0]), bil(s, t, A[1], B[1], C[1], D[1])] as const }
    const e = 0.01, [x1, z1] = w(e, 0), [x0, z0] = w(-e, 0), [x3, z3] = w(0, e), [x2, z2] = w(0, -e)
    const J = new THREE.Matrix3().set((x1 - x0) / (2 * e), 0, (x3 - x2) / (2 * e), 0, m.h, 0, (z1 - z0) / (2 * e), 0, (z3 - z2) / (2 * e))
    const N = J.clone().invert().transpose()
    const n = new THREE.Vector3()
    gltf.scene.traverse((o) => {
      const me = o as THREE.Mesh
      if (!me.isMesh) return
      const geo = me.geometry, pos = geo.getAttribute('position'), nor = geo.getAttribute('normal')
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i), [s, t] = st(lx, lz)
        pos.setXYZ(i, bil(s, t, A[0], B[0], C[0], D[0]), bil(s, t, gA, gB, gC, gD) - 0.05 + (ly - minY) * m.h, bil(s, t, A[1], B[1], C[1], D[1]))
        if (nor) { n.set(nor.getX(i), nor.getY(i), nor.getZ(i)).applyMatrix3(N).normalize(); nor.setXYZ(i, n.x, n.y, n.z) }
      }
      pos.needsUpdate = true; nor && (nor.needsUpdate = true)
      geo.computeBoundingBox(); geo.computeBoundingSphere()
      me.castShadow = true; me.receiveShadow = true
      me.frustumCulled = false
      // la carte métal / rugosité du fichier donne des reflets bleus et un aspect de plastique : matière mate, filtrage de la texture au maximum
      for (const mat of (Array.isArray(me.material) ? me.material : [me.material]) as THREE.MeshStandardMaterial[]) {
        mat.metalness = 0; mat.metalnessMap = null; mat.roughness = 0.92; mat.roughnessMap = null; mat.envMapIntensity = 0.35
        if (mat.map) { mat.map.anisotropy = anisotropie; mat.map.needsUpdate = true }
        mat.needsUpdate = true
      }
    })
    scene.add(gltf.scene)
  }
  poser()
}
