// Train (GLB fourni par l'utilisateur) posé à l'arrêt sur une voie de la gare de Boulogne-Tintelleries.
// Réglages dans l'adresse : &train=non (cacher) ; &trainL=longueur en m ; &trainS=position le long de la voie en m ; &trainY=hauteur ajoutée ; &trainR=1 (retourner de bout en bout).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const VOIE = 291944845 // voie OSM côté ouest de la gare ; dessus des rails ≈ sol + 0,3 m (traverse 0,14 + rail 0,17)
const q = () => new URLSearchParams(location.search)
const num = (cle: string, defaut: number) => Number(q().get(cle) ?? defaut)

export async function chargerTrain(scene: THREE.Scene, groundAt: (x: number, z: number) => number | null) {
  if (q().get('train') === 'non') return
  const rails = await (await fetch('/data/boulogne/rails-actuel.json')).json() as { voies: { id: number; pts: number[] }[] }
  const voie = rails.voies.find((v) => v.id === VOIE)
  if (!voie) { console.error('train : voie introuvable'); return }
  const pts: [number, number][] = []
  for (let i = 0; i < voie.pts.length; i += 2) pts.push([voie.pts[i]!, voie.pts[i + 1]!])
  // abscisse curviligne : distance le long de la voie ; le point (376.6, -191) est l'arrêt OSM de Tintelleries
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]))
  const at = (s: number): [number, number] => {
    s = Math.max(0, Math.min(cum[cum.length - 1]!, s))
    let i = 1; while (i < cum.length - 1 && cum[i]! < s) i++
    const f = (s - cum[i - 1]!) / ((cum[i]! - cum[i - 1]!) || 1)
    return [pts[i - 1]![0] + (pts[i]![0] - pts[i - 1]![0]) * f, pts[i - 1]![1] + (pts[i]![1] - pts[i - 1]![1]) * f]
  }
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'))
  const arret = pts.reduce((m, p, i) => Math.hypot(p[0] - 376.6, p[1] + 191) < Math.hypot(pts[m]![0] - 376.6, pts[m]![1] + 191) ? i : m, 0)
  const s0 = cum[arret]! + num('trainS', 0)
  const W = num('trainW', 2.9), H = num('trainH', 4.3) // largeur et hauteur totales en mètres (communes aux deux wagons : une voisine à 3,5 m d'entraxe ne les touche pas, le fil de contact est à 5,5 m)
  const L1 = num('trainL', 20)
  // wagon 1 (validé) : longueur imposée ; wagon 2 : longueur naturelle du modèle à la même largeur (&arrL pour l'imposer)
  const sens = num('arrSens', -1) // -1 : wagon arrière côté nord-est (le nez du wagon 1 pointe vers le sud-ouest), 1 : de l'autre côté
  const charges = new Map<string, Promise<{ scene: THREE.Group }>>()
  const poser = async (fichier: string, centreDe: (lm: number) => number, L: number | null, retourner: boolean) => {
    const gltf = { scene: SkeletonUtils.clone((await (charges.get(fichier) ?? charges.set(fichier, loader.loadAsync(`/models/boulogne/${fichier}`)).get(fichier)!)).scene) as THREE.Group } // un chargement par fichier, un clone par wagon (l'original reste intact)
    const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3())
    const long = size.z >= size.x // longueur du modèle sur son axe le plus long (z ou x)
    const lon = long ? size.z : size.x, lar = long ? size.x : size.z
    const lm = L ?? lon * W / lar, sc = centreDe(lm)
    const [ax, az] = at(sc - lm / 2), [bx, bz] = at(sc + lm / 2)
    let ya = groundAt(ax, az), yb = groundAt(bx, bz) // null tant que le secteur n'est pas chargé : on attend
    for (let i = 0; (ya === null || yb === null) && i < 120; i++) { await new Promise((r) => setTimeout(r, 1000)); ya = groundAt(ax, az); yb = groundAt(bx, bz) }
    if (ya === null || yb === null) { console.error('train : sol absent'); return lm }
    const dir = new THREE.Vector3(bx - ax, 0, bz - az).normalize()
    const pivot = new THREE.Group(), centre = new THREE.Group()
    gltf.scene.position.set(-ctr.x, -box.min.y, -ctr.z) // roues au sol, modèle centré
    gltf.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    centre.add(gltf.scene)
    centre.scale.set(long ? W / lar : lm / lon, H / size.y, long ? lm / lon : W / lar)
    centre.rotation.y = (long ? 0 : Math.PI / 2) + (retourner ? Math.PI : 0) // l'axe long du modèle suit la voie
    pivot.add(centre)
    pivot.position.set((ax + bx) / 2, (ya + yb) / 2 + 0.3 + num('trainY', 0), (az + bz) / 2)
    pivot.rotation.order = 'YXZ'
    pivot.rotation.y = Math.atan2(dir.x, dir.z)
    pivot.rotation.x = -Math.atan2(yb - ya, Math.hypot(bx - ax, bz - az))
    scene.add(pivot)
    return lm
  }
  await poser('train.glb', () => s0, L1, q().get('trainR') === '1')
  // wagons 2 à 4 (le même modèle) collés à la suite, côté nord-est ; &arrN = nombre de wagons du milieu (2), &arrEcart = écart d'attelage (0,5 m)
  const ecart = num('arrEcart', 0.5)
  const barre = (sm: number) => { // barre d'attelage : fût sombre à 0,85 m au-dessus des rails, avec une tête à chaque bout (hauteur et diamètre ESTIMÉS)
    const lb = ecart + 0.5, [ba, bb] = [at(sm - lb / 2), at(sm + lb / 2)], yb0 = groundAt(ba[0], ba[1]), yb1 = groundAt(bb[0], bb[1])
    if (yb0 === null || yb1 === null) return
    const mat = new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.6, metalness: 0.5 })
    const g = new THREE.Group()
    const fut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, lb, 12), mat); fut.rotation.x = Math.PI / 2 // axe le long de z
    g.add(fut)
    for (const sg of [-1, 1]) { const tete = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.2), mat); tete.position.z = sg * (lb / 2 - 0.1); g.add(tete) }
    g.traverse((o) => { o.castShadow = true })
    g.position.set((ba[0] + bb[0]) / 2, (yb0 + yb1) / 2 + 0.3 + 0.85 + num('trainY', 0), (ba[1] + bb[1]) / 2)
    g.rotation.order = 'YXZ'
    g.rotation.y = Math.atan2(bb[0] - ba[0], bb[1] - ba[1])
    g.rotation.x = -Math.atan2(yb1 - yb0, Math.hypot(bb[0] - ba[0], bb[1] - ba[1]))
    scene.add(g)
  }
  let fin = s0 + sens * L1 / 2 // abscisse du bout du dernier wagon posé
  for (let n = 0; n < num('arrN', 2); n++) {
    barre(fin + sens * ecart / 2)
    const lm = await poser('train-arriere.glb', (l) => fin + sens * (ecart + l / 2), num('arrL', 12), q().get('arrR') === '1')
    fin += sens * (ecart + lm)
  }
  // dernier wagon : le même modèle que le premier (avec son nez de cabine), retourné pour que le nez pointe vers le nord-est (&finR=1 pour le remettre dans l'autre sens)
  barre(fin + sens * ecart / 2)
  await poser('train.glb', (l) => fin + sens * (ecart + l / 2), L1, q().get('finR') !== '1')
  ;(window as unknown as { __train: boolean }).__train = true // pour les essais
}
