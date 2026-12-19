// Enceinte énergétique autour de la carte : piliers instanciés à 3 niveaux de détail, panneau hexagonal en rubans, faisceaux.
// Appelée une seule fois par main.ts : createEnceinte(scene, camera). Le module a sa propre boucle d'animation et ne touche à rien d'autre.
// Adresse : &enceinte=0 (aucune enceinte), &enceinte=portion (défaut : deux petits tronçons d'essai), &enceinte=tout (les 59 km).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { night } from '../boulogne/graphismes'
import { rognerExterieur } from './rogner'
import { clarte, emissif, HAUTEUR, materielFaisceau, materielHalo, materielLueur, materielPanneau, materielVerre, preparerPilier, ruban, type PointMur } from './enceinte'

type Donnees = { espacement: number; hauteur: number; n: number; pts: Array<[number, number, number]> } // pts : x, altitude du sol, z
const PAR_MORCEAU = 48 // piliers par morceau de ruban (affichage et masquage par morceau)
const PORTIONS: Array<[number, number]> = [[3640, 116], [1560, 100]] // [premier pilier, nombre] : pointe sud (mer, terre, virage) et nord-est (relief, 122 m)
const NIVEAUX = [
  { fichier: 'pylone3-a80k', portee: 60, ombre: true },
  { fichier: 'pylone2-10k', portee: 220, ombre: true },
  { fichier: 'pylone2-1500', portee: 1600, ombre: false },
  // piliers marins (patins) : utilisés là où le tracé est au niveau de la mer
  { fichier: 'pylone-mer-50k', portee: 60, ombre: true },
  { fichier: 'pylone-mer-12k', portee: 220, ombre: true },
  { fichier: 'pylone-mer-1500', portee: 1600, ombre: false },
]
const NIVEAU_MER = 0.21 // altitude du tracé en dessous de laquelle le pilier est marin

export function createEnceinte(scene: THREE.Scene, camera: THREE.Camera) {
  const mode = new URLSearchParams(location.search).get('enceinte') ?? 'portion'
  if (mode === '0') return
  void demarrer(scene, camera, mode).catch((e) => console.warn('Enceinte : échec', e)) // une erreur ici ne doit jamais casser le jeu
}

async function demarrer(scene: THREE.Scene, camera: THREE.Camera, mode: string) {
  const d = await (await fetch('/data/boulogne/enceinte.json')).json() as Donnees
  const N = d.n, P = d.pts
  // glissements (m, le long du mur) de quelques piliers dont les patins recouvraient une route ; absent = aucun glissement
  const decal = new URLSearchParams(location.search).get('decalages') === '0' ? {} : await fetch('/data/boulogne/enceinte-decalages.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Record<string, number>
  const idx: number[][] = []
  if (mode === 'tout') idx.push(Array.from({ length: N + 1 }, (_, i) => i % N)) // N + 1 : le dernier panneau (pilier N-1 vers pilier 0) referme la boucle
  else if (/^\d+:\d+$/.test(mode)) { const [debut, nb] = mode.split(':').map(Number) as [number, number]; idx.push(Array.from({ length: Math.min(nb, 300) }, (_, i) => (debut + i) % N)) } // &enceinte=<premier>:<nombre> (300 max) : essai d'un tronçon précis
  else for (const [debut, nb] of PORTIONS) idx.push(Array.from({ length: nb }, (_, i) => (debut + i) % N))
  const tous = [...new Set(idx.flat())] // sans doublon : le pilier 0 est cité au début et à la fin de la boucle

  // posture de chaque pilier : le mur suit la tangente (voisins de la boucle complète), le pied s'enfonce un peu sur les pentes
  const mat4 = (i: number) => {
    const a = P[(i + N - 1) % N]!, b = P[(i + 1) % N]!, p = P[i]!
    const cap = Math.atan2(b[0] - a[0], b[2] - a[2])
    const pente = Math.abs(b[1] - a[1]) / (2 * d.espacement)
    const g = decal[i] ?? 0
    return new THREE.Matrix4().compose(new THREE.Vector3(p[0] + Math.sin(cap) * g, p[1] - 0.3 - 1.5 * pente, p[2] + Math.cos(cap) * g), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, cap - Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1))
  }
  const matrices = new Map<number, THREE.Matrix4>(tous.map((i) => [i, mat4(i)]))

  if (mode === 'tout') rognerExterieur(scene, P) // mur complet : on retire ce qui est derrière (terrain lointain, mer)
  const racine = new THREE.Group(); racine.name = 'enceinte'
  scene.add(racine)
  const temps = { value: 0 }

  // panneau : un ruban par morceau de PAR_MORCEAU piliers (un pilier commun entre deux morceaux, aucun espace)
  // mur complet avec l'extérieur retiré : le panneau descend jusqu'au niveau de la mer (sinon on voit la mer sous la terre en passant sous son bord)
  const profond = mode === 'tout' && new URLSearchParams(location.search).get('exterieur') !== '1'
  const bas = profond ? (p: PointMur) => -(Math.max(p.y, 0) + 4) : -10
  const panneau = materielPanneau(temps), verre = materielVerre(), lueurHaut = materielLueur(0.9), lueurSol = materielLueur(0.22)
  const morceaux: Array<{ centre: THREE.Vector3; meshes: THREE.Mesh[] }> = []
  const solGeo = (pts: PointMur[], cote: number) => {
    const pos: number[] = [], uv: number[] = [], ix: number[] = []
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1
      pos.push(p.x, p.y + 0.06, p.z, p.x - dz / l * cote * 3.2, p.y + 0.06, p.z + dx / l * cote * 3.2)
      uv.push(0, 0, 0, 1)
      if (i) { const k = (i - 1) * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    return g
  }
  for (const run of idx) {
    for (let a = 0; a < run.length - 1; a += PAR_MORCEAU) {
      const part = run.slice(a, Math.min(run.length, a + PAR_MORCEAU + 1))
      if (part.length < 2) continue
      const pts: PointMur[] = part.map((i) => ({ x: P[i]![0], y: P[i]![1], z: P[i]![2] }))
      const m1 = new THREE.Mesh(ruban(pts, HAUTEUR, bas), panneau); m1.renderOrder = 5
      const m2 = new THREE.Mesh(ruban(pts, HAUTEUR + 2.2, HAUTEUR), lueurHaut); m2.renderOrder = 6
      const m3 = new THREE.Mesh(solGeo(pts, 1), lueurSol), m4 = new THREE.Mesh(solGeo(pts, -1), lueurSol); m3.renderOrder = m4.renderOrder = 4
      const m0 = new THREE.Mesh(m1.geometry, verre); m0.renderOrder = 4 // verre teinté sous le panneau lumineux
      const meshes = [m0, m1, m2, m3, m4]
      for (const m of meshes) { m.frustumCulled = true; racine.add(m) }
      const c = new THREE.Vector3(); for (const p of pts) c.add(new THREE.Vector3(p.x, p.y, p.z)); c.divideScalar(pts.length)
      morceaux.push({ centre: c, meshes })
    }
  }

  // piliers : un InstancedMesh par niveau de détail, rempli selon la distance à la caméra
  const loader = new GLTFLoader()
  const niveaux = await Promise.all(NIVEAUX.map(async (n) => {
    const g = await loader.loadAsync(`/models/enceinte/${n.fichier}.glb`)
    const cadre = preparerPilier(g.scene, 5.8)
    cadre.updateMatrixWorld(true)
    let m: THREE.Mesh | undefined
    cadre.traverse((o) => { if (!m && (o as THREE.Mesh).isMesh) m = o as THREE.Mesh })
    if (!m) throw new Error('pylône sans maillage : ' + n.fichier)
    const geo = m.geometry.clone().applyMatrix4(m.matrixWorld)
    const im = new THREE.InstancedMesh(geo, m.material, tous.length)
    im.count = 0; im.frustumCulled = false; im.castShadow = n.ombre; im.receiveShadow = true
    racine.add(im)
    return { ...n, im }
  }))
  // faisceaux : deux plans croisés au-dessus de chaque pilier (additif)
  const plan = new THREE.PlaneGeometry(1.7, HAUTEUR - 5).translate(0, (HAUTEUR - 5) / 2 + 5.3, 0)
  const croix = mergeGeometries([plan, plan.clone().rotateY(Math.PI / 2)])
  const faisceaux = new THREE.InstancedMesh(croix, materielFaisceau(temps), tous.length)
  faisceaux.count = 0; faisceaux.frustumCulled = false; faisceaux.renderOrder = 7
  racine.add(faisceaux)
  // halos de sol : même matrices que les faisceaux, un disque à plat de 9 m par pilier
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2).translate(0, 0.38, 0), materielHalo(), tous.length)
  halos.count = 0; halos.frustumCulled = false; halos.renderOrder = 3
  racine.add(halos)

  const dernier = new THREE.Vector3(1e9, 0, 0), cam = new THREE.Vector3(), horloge = performance.now()
  let derniereMaj = 0
  const stats = { piliers: tous.length, proches: 0, moyens: 0, lointains: 0, marins: 0, morceauxVisibles: 0 }
  Object.assign(window, { __enceinteStats: stats })
  function boucle(maintenant: number) {
    requestAnimationFrame(boucle)
    temps.value = (maintenant - horloge) / 1000
    emissif.value = 0.6 + 2.4 * night.value; clarte.value = 0.35 + 0.55 * night.value
    camera.getWorldPosition(cam)
    if (cam.distanceToSquared(dernier) < 64 && maintenant - derniereMaj < 600) return
    dernier.copy(cam); derniereMaj = maintenant
    const n = [0, 0, 0, 0, 0, 0]; let nf = 0
    for (const i of tous) {
      const m = matrices.get(i)!, e = m.elements
      const dist = Math.hypot(e[12]! - cam.x, e[13]! - cam.y, e[14]! - cam.z)
      if (dist > NIVEAUX[2]!.portee) continue
      const k = (dist < NIVEAUX[0]!.portee ? 0 : dist < NIVEAUX[1]!.portee ? 1 : 2) + (P[i]![1] <= NIVEAU_MER ? 3 : 0)
      niveaux[k]!.im.setMatrixAt(n[k]!++, m)
      halos.setMatrixAt(nf, m); faisceaux.setMatrixAt(nf++, m)
    }
    niveaux.forEach((v, k) => { v.im.count = n[k]!; v.im.instanceMatrix.needsUpdate = true })
    faisceaux.count = halos.count = nf; faisceaux.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true
    let visibles = 0
    for (const mo of morceaux) { const v = mo.centre.distanceTo(cam) < 2700; if (v) visibles++; for (const m of mo.meshes) m.visible = v }
    Object.assign(stats, { proches: n[0]! + n[3]!, moyens: n[1]! + n[4]!, lointains: n[2]! + n[5]!, marins: n[3]! + n[4]! + n[5]!, morceauxVisibles: visibles })
  }
  requestAnimationFrame(boucle)
}
