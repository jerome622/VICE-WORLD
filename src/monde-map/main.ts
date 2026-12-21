// Visite de la carte Map (essai) : page séparée du jeu.
// Orbite : souris + ZQSD + Maj, +/- distance. Entrée : poser le personnage (et 8 voitures classiques) là où on regarde.
// À pied : ZQSD, souris (clic pour la capturer), Maj court, Espace saute, F monte dans la voiture proche, O revient en orbite.
// En voiture : Z/S accélère/recule, Q/D tourne, Espace freine, Maj turbo, I inverse le sens du modèle, F descend.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const infos = document.getElementById('infos')!
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const CIEL = 0xa9d3e6
const scene = new THREE.Scene()
scene.background = new THREE.Color(CIEL)
scene.add(new THREE.HemisphereLight(0xffffff, 0x556655, 0.9))
const soleil = new THREE.DirectionalLight(0xfff2dd, 1.3)
soleil.position.set(200, 400, 150)
scene.add(soleil)

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 60000)
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

let distance = 30000 // mètres : au-delà, les objets ne sont pas dessinés
const unites: { groupe: THREE.Object3D; boite: THREE.Box3; masque?: boolean }[] = []
let messageCarte = ''
// écran de chargement : carte de loin 45 %, zone de départ 45 %, personnage 5 %, apparition 5 %
const prog = { carte: 0, zone: 0 }
const ecran = document.getElementById('chargement')
const ecranTexte = document.getElementById('ch-texte')
const ecranBarre = document.getElementById('ch-barre')
let ecranFini = false
const tDebutEcran = performance.now()
function majEcran() {
  if (ecranFini) return
  const pct = Math.min(1, prog.carte * 0.45 + prog.zone * 0.45 + (persoPret ? 0.05 : 0) + (mode === 'pied' ? 0.05 : 0))
  if (ecranBarre) ecranBarre.style.width = `${(pct * 100) | 0}%`
  if (ecranTexte) ecranTexte.textContent = prog.carte < 1 ? 'Chargement de la carte…' : prog.zone < 1 ? 'Chargement du quartier de départ…' : mode !== 'pied' ? 'Préparation du personnage…' : 'Prêt'
  if ((mode === 'pied' && persoPret) || performance.now() - tDebutEcran > 180000) { ecranFini = true; ecran?.classList.add('fini'); setTimeout(() => ecran?.remove(), 1000) }
}
let hautMax = 2000

function reglerBrouillard() {
  scene.fog = new THREE.Fog(CIEL, distance * 0.6, distance)
}

// ---------- sol : les dalles de terrain de la carte (n01_w06…, s13_w13…), la plus fine d'abord ----------
const RE_TERRAIN = /^[ns]\d{2}_w\d{2}/
const dalles: { mesh: THREE.Mesh; boite: THREE.Box3; aire: number }[] = []
const rc = new THREE.Raycaster()
const bas = new THREE.Vector3(0, -1, 0)
const origine = new THREE.Vector3()
const candidats: THREE.Mesh[] = []
const autres: { mesh: THREE.Mesh; boite: THREE.Box3 }[] = [] // petits objets (routes, trottoirs, rebords) posés sur le terrain
const normale = new THREE.Vector3()
const hdPieces: { mesh: THREE.Mesh; boite: THREE.Box3 }[] = [] // terrain détaillé des zones chargées
function solDetaille(x: number, z: number): number | null {
  let h0: number | null = null
  origine.set(x, hautMax, z); rc.set(origine, bas); rc.far = hautMax * 3
  for (const p of hdPieces) {
    if (x < p.boite.min.x || x > p.boite.max.x || z < p.boite.min.z || z > p.boite.max.z) continue
    const h = rc.intersectObject(p.mesh, false)
    if (h.length && (h0 === null || h[0].point.y > h0)) h0 = h[0].point.y
  }
  return h0
}
function visibleChaine(o: THREE.Object3D | null): boolean { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true }
function sol(x: number, z: number): number | null {
  const d = solDetaille(x, z)
  if (d !== null) return d
  candidats.length = 0
  for (const d of dalles) if (x >= d.boite.min.x && x <= d.boite.max.x && z >= d.boite.min.z && z <= d.boite.max.z) candidats.push(d.mesh)
  origine.set(x, hautMax, z)
  rc.set(origine, bas)
  rc.far = hautMax * 3
  let h0: number | null = null
  for (const m of candidats) { // la surface visible est la plus haute des couches de terrain
    const h = rc.intersectObject(m, false)
    if (h.length && (h0 === null || h[0].point.y > h0)) h0 = h[0].point.y
  }
  if (h0 === null) return null
  let meilleur = h0
  for (const o of autres) {
    const bx = o.boite
    if (x < bx.min.x || x > bx.max.x || z < bx.min.z || z > bx.max.z || bx.min.y > h0 + 1.5 || bx.max.y < h0 - 1) continue
    if (!visibleChaine(o.mesh)) continue // objets de la vue de loin masqués par une zone détaillée : ne comptent plus
    const h = rc.intersectObject(o.mesh, false)
    for (const imp of h) {
      if (!imp.face) continue
      normale.copy(imp.face.normal).transformDirection(o.mesh.matrixWorld)
      if (normale.y > 0.85 && imp.point.y > meilleur && imp.point.y < h0 + 1.5) { meilleur = imp.point.y; break }
    }
  }
  return solZones(x, z, meilleur)
}
// dans les zones urbaines le sol (routes, trottoirs) n'est pas du « terrain » : on affine avec les objets des zones chargées,
// seulement les surfaces tournées vers le haut, entre 5,5 m sous et 2,5 m au-dessus du sol de la vue de loin (évite toits et auvents)
const cacheSol = new Map<number, number>()
function solZones(x: number, z: number, base: number): number {
  if (!sceneZones.length) return base
  const cle = Math.round(x * 2) * 100003 + Math.round(z * 2)
  const c = cacheSol.get(cle)
  if (c !== undefined) return c
  origine.set(x, base + 2.5, z); rc.set(origine, bas); rc.far = 5.5
  let r = base
  for (const imp of rc.intersectObjects(sceneZones, true)) {
    if (!imp.face) continue
    normale.copy(imp.face.normal).transformDirection((imp.object as THREE.Mesh).matrixWorld)
    if (normale.y > 0.6) { r = imp.point.y; break }
  }
  if (cacheSol.size > 20000) cacheSol.clear()
  cacheSol.set(cle, r)
  return r
}

// ---------- chargement de la carte ----------
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
loader.load(
  '/models/monde-map/Map-openrage.glb',
  (gltf) => {
    scene.add(gltf.scene)
    gltf.scene.updateMatrixWorld(true)
    const lot = gltf.scene.children.length === 1 ? gltf.scene.children[0].children : gltf.scene.children
    for (const g of lot) unites.push({ groupe: g, boite: new THREE.Box3().setFromObject(g) })
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && (RE_TERRAIN.test(m.name) || RE_TERRAIN.test(m.parent?.name ?? ''))) {
        const boite = new THREE.Box3().setFromObject(m)
        dalles.push({ mesh: m, boite, aire: (boite.max.x - boite.min.x) * (boite.max.z - boite.min.z) })
      }
    })
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || RE_TERRAIN.test(m.name) || RE_TERRAIN.test(m.parent?.name ?? '')) return
      const tri = (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3
      if (tri > 20000) return // trop lourd pour un tir de rayon à chaque image
      autres.push({ mesh: m, boite: new THREE.Box3().setFromObject(m) })
    })
    dalles.sort((a, b) => a.aire - b.aire)
    const tout = new THREE.Box3()
    for (const t of unites) tout.union(t.boite)
    hautMax = tout.max.y + 50
    const taille = tout.getSize(new THREE.Vector3())
    const centre = tout.getCenter(new THREE.Vector3())

    const bases = unites.map((t) => t.boite.min.y).sort((a, b) => a - b)
    const y0 = bases[Math.floor(bases.length * 0.1)]
    const mer = new THREE.Mesh(new THREE.PlaneGeometry(400000, 400000), new THREE.MeshLambertMaterial({ color: 0x2f6f8f }))
    mer.rotation.x = -Math.PI / 2
    mer.position.set(centre.x, y0 - 1, centre.z)
    scene.add(mer)

    camera.position.set(centre.x, y0 + 400, centre.z + Math.max(taille.x, taille.z, 50) * 0.1)
    controls.target.set(centre.x, y0, centre.z)
    controls.update()
    messageCarte = `Carte ${taille.x.toFixed(0)} × ${taille.z.toFixed(0)} m, ${unites.length} objets, ${dalles.length} dalles de sol`
    prog.carte = 1
    reglerBrouillard()
    apparaitreAuSol(centre)
  },
  (e) => { if (e.total) { prog.carte = e.loaded / e.total; infos.textContent = `Chargement… ${(prog.carte * 100) | 0} %` } },
  (err) => { infos.textContent = `Erreur de chargement : ${(err as Error).message ?? err}` },
)



// marche : bras le long du corps (le modèle est en T), cuisses et genoux qui bougent selon la vitesse (axes trouvés par essais sur captures)
let phaseMarche = 0
function poserOs(nom: string, axe: 'x' | 'y' | 'z', v: number) { for (const b of osParNom.get(nom) ?? []) { b.rotation.set(0, 0, 0); b.rotation[axe] = v } }
function animerPerso(dt: number, vitesse: number, enAir: boolean) {
  if (!persoPret) return
  phaseMarche += dt * (3 + vitesse * 1.1)
  const k = enAir ? 0 : Math.min(1, vitesse / 4)
  const a = (vitesse > 6 ? 0.8 : 0.5) * k, sn = Math.sin(phaseMarche)
  poserOs('SKEL_L_UpperArm', 'y', -1.4); poserOs('SKEL_R_UpperArm', 'y', 1.4)
  poserOs('SKEL_L_Thigh', 'z', a * sn); poserOs('SKEL_R_Thigh', 'z', -a * sn)
  poserOs('SKEL_L_Calf', 'z', -0.9 * k * Math.max(0, Math.cos(phaseMarche)))
  poserOs('SKEL_R_Calf', 'z', -0.9 * k * Math.max(0, -Math.cos(phaseMarche)))
}

// ---------- zones détaillées (une dalle de 512 m exportée du jeu), posées à la place de la vue de loin ----------
// repère de la carte de loin : x' = x + 3328, y' = z + 308, z' = -(y - 768) (x, y, z du jeu ; y = nord)
type Zone = { nom: string; fichier: string; centre: [number, number, number]; demi: number; mo: number; etat: 'absent' | 'chargement' | 'charge' | 'echec'; pct?: number; erreur?: string; scene?: THREE.Object3D; pieces: { mesh: THREE.Mesh; boite: THREE.Box3 }[] }
let ZONES: Zone[] = []
let etatListeZones = 'liste des zones : en attente'
const zx = (z: Zone) => z.centre[0] + 3328
const zz = (z: Zone) => -(z.centre[1] - 768)
const nbZones = () => ZONES.filter((z) => z.etat === 'charge').length
let zonesChargees = 0
function majZones() {
  hdPieces.length = 0
  sceneZones.length = 0
  for (const z of ZONES) if (z.etat === 'charge') { hdPieces.push(...z.pieces); if (z.scene) sceneZones.push(z.scene) }
  // la vue de loin ne s'affiche plus là où une zone détaillée est chargée
  const c = new THREE.Vector3(), t = new THREE.Vector3()
  for (const u of unites) {
    u.boite.getCenter(c); u.boite.getSize(t)
    u.masque = t.x < 700 && t.z < 700 && ZONES.some((z) => z.etat === 'charge' && Math.abs(c.x - zx(z)) < z.demi && Math.abs(c.z - zz(z)) < z.demi)
  }
  zonesChargees = nbZones()
  cacheSol.clear()
}
function chargerZone(z: Zone, apres: () => void, suivi?: (f: number) => void) {
  if (z.etat !== 'absent') { apres(); return }
  z.etat = 'chargement'
  loader.load(z.fichier, (g) => {
    g.scene.position.set(zx(z), z.centre[2] + 308, zz(z))
    scene.add(g.scene)
    g.scene.updateMatrixWorld(true)
    z.scene = g.scene
    z.pieces = []
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && (/^s\d\d_w\d\d_\d{3}/.test(m.name) || /^s\d\d_w\d\d_\d{3}/.test(m.parent?.name ?? ''))) z.pieces.push({ mesh: m, boite: new THREE.Box3().setFromObject(m) })
    })
    z.etat = 'charge'
    majZones()
    apres()
  }, (e) => { if (e.total) z.pct = e.loaded / e.total; if (suivi && e.total) suivi(e.loaded / e.total) }, (err) => { z.etat = 'echec'; z.erreur = String((err as Error).message ?? err); messageInfo = `Zone ${z.nom} : ${(err as Error).message ?? err}`; apres() })
}
function dechargerZone(z: Zone) {
  if (z.etat !== 'charge' || !z.scene) return
  scene.remove(z.scene)
  const vus = new Set<THREE.Texture>()
  z.scene.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    m.geometry.dispose()
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture && !vus.has(v)) { vus.add(v); v.dispose() }
      mat.dispose()
    }
  })
  z.scene = undefined; z.pieces = []; z.etat = 'absent'
  majZones()
}
function diagZones(): string {
  const ref = mode === 'voiture' && voitureCourante ? voitureCourante.racine.position : mode === 'pied' ? joueur.pos : camera.position
  const dist = (z: Zone) => Math.round(Math.hypot(Math.max(Math.abs(ref.x - zx(z)) - z.demi, 0), Math.max(Math.abs(ref.z - zz(z)) - z.demi, 0)))
  const ch = ZONES.filter((z) => z.etat === 'charge'), en = ZONES.filter((z) => z.etat === 'chargement'), ec = ZONES.filter((z) => z.etat === 'echec')
  const proche = ZONES.slice().sort((p, q) => dist(p) - dist(q))[0]
  let t = `Zones détaillées : ${ch.length} chargées, ${en.length} en cours${en.length ? ' (' + en.map((z) => z.nom + ' ' + (((z.pct ?? 0) * 100) | 0) + ' %').join(', ') + ')' : ''}, ${ec.length} en échec — ${etatListeZones}`
  if (ec.length) t += `\nERREUR zone ${ec[0].nom} : ${ec[0].erreur}`
  if (proche) t += `\nZone la plus proche : ${proche.nom} à ${dist(proche)} m (${proche.mo} Mo)`
  return t
}
// charge les zones proches, décharge les lointaines (une seule à la fois pour ne pas figer l'image)
let zonesEnCours = false
let tZones = 0
function gererZones(ref: THREE.Vector3, tSec: number) {
  if (zonesEnCours || tSec - tZones < 0.8 || !ZONES.length) return
  tZones = tSec
  const dist = (z: Zone) => Math.hypot(Math.max(Math.abs(ref.x - zx(z)) - z.demi, 0), Math.max(Math.abs(ref.z - zz(z)) - z.demi, 0))
  for (const z of ZONES) if (z.etat === 'charge' && dist(z) > 800) { dechargerZone(z); return }
  // budget mémoire : au-delà de 1800 Mo de fichiers chargés, on décharge la plus lointaine (sauf celle où l'on se trouve)
  const chargees = ZONES.filter((z) => z.etat === 'charge')
  if (chargees.reduce((a, z) => a + z.mo, 0) > 1800) {
    const loin = chargees.filter((z) => dist(z) > 100).sort((p, q) => dist(q) - dist(p))[0]
    if (loin) { dechargerZone(loin); return }
  }
  if (mode === 'orbite' && ref.y - 308 > 900) return // vue très haute : la vue de loin suffit
  const utilise = ZONES.reduce((a, z) => a + (z.etat === 'charge' ? z.mo : 0), 0)
  const proche = ZONES.filter((z) => z.etat === 'absent' && dist(z) < 450 && (dist(z) < 5 || utilise + z.mo <= 1800)).sort((p, q) => dist(p) - dist(q))[0]
  if (proche) { zonesEnCours = true; chargerZone(proche, () => { zonesEnCours = false }) }
}

// ---------- personnage (mannequin simple, devant = -Z) ----------
function creerMannequin(): THREE.Group {
  const g = new THREE.Group()
  const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })
  const boite = (w: number, h: number, p: number, c: number, x: number, y: number, z = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), mat(c)); m.position.set(x, y, z); g.add(m)
  }
  boite(0.18, 0.85, 0.22, 0x2f4a7a, -0.11, 0.425) // jambes
  boite(0.18, 0.85, 0.22, 0x2f4a7a, 0.11, 0.425)
  boite(0.5, 0.6, 0.28, 0xd9792b, 0, 1.15) // torse
  boite(0.12, 0.55, 0.14, 0xd9792b, -0.32, 1.15) // bras
  boite(0.12, 0.55, 0.14, 0xd9792b, 0.32, 1.15)
  const tete = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), mat(0xe0b08a)); tete.position.set(0, 1.62, 0); g.add(tete)
  boite(0.05, 0.05, 0.08, 0xe0b08a, 0, 1.6, -0.16) // nez : indique l'avant
  return g
}
const mannequin = creerMannequin()
mannequin.visible = false
scene.add(mannequin)

// vrai personnage du jeu : pièces (tête, capuche, jean, bottes, mains) du même squelette, assemblées côte à côte ; sans les os de peau complète
// (le jeu n'a pas de corps entier), le mannequin sert de secours tant que ça charge ou si ça échoue
const PIECES: [string, number | null][] = [['tete', null], ['hoodie', 0x3a5878], ['jean', 0x222b3d], ['bottes', 0x3c2b22], ['mains', 0xc59a7c]]
const perso = new THREE.Group()
perso.visible = false
scene.add(perso)
const osParNom = new Map<string, THREE.Object3D[]>()
let persoPret = false
{
  let restant = PIECES.length
  for (const [fichier, couleur] of PIECES) {
    loader.load(`/models/monde-map/perso/${fichier}.glb`, (g) => {
      g.scene.traverse((o) => {
        if (o.name.startsWith('SKEL_') || o.name === 'SKEL_ROOT') { const l = osParNom.get(o.name) ?? []; l.push(o); osParNom.set(o.name, l) }
        const m = o as THREE.SkinnedMesh
        if (!m.isMesh) return
        m.frustumCulled = false
        if (couleur !== null) { const mat = (m.material as THREE.MeshStandardMaterial).clone(); if (!mat.map) mat.color.setHex(couleur); mat.alphaTest = 0; mat.vertexColors = false; mat.metalness = 0; mat.roughness = 0.9; m.material = mat }
      })
      perso.add(g.scene)
      if (--restant === 0) { persoPret = true; messageInfo = '' }
    }, undefined, () => { if (--restant === 0) persoPret = perso.children.length > 0 })
  }
}

// ---------- voitures classiques ----------
type Voiture = { nom: string; racine: THREE.Group; modele: THREE.Object3D; cap: number; v: number; pitch: number; roll: number; roues: THREE.Object3D[] }
// la couleur de peinture n'est pas dans le modèle (le jeu la choisit au lancement, données illisibles) : couleurs classiques choisies à la main
const PEINTURES = [0xa8201a, 0x1f3f7a, 0xe0b020, 0x2f6b3c, 0xd8d2bc, 0x6a2a52, 0x20252b, 0xc8641c]
const NOMS = ['manana', 'sentinelclassic2', 'sungrazer', 'woodland', 'parkland', 'devanity', 'stanier55', 'impaler6']
const voitures: Voiture[] = []
let voituresChargees = false
// roue = pneu + jante du jeu, mis à l'échelle (le gabarit fait 1,5 m de diamètre : réel environ 0,68 m)
const RAYON_ROUE = 0.34
const GARDE = 0.17
let gabaritRoue: THREE.Group | null = null
function chargerRoue(apres: () => void) {
  if (gabaritRoue) return apres()
  const g = new THREE.Group()
  let reste = 2
  for (const f of ['tyre_vintage_001_hi', 'rim_uni_90_classic_004_hi']) {
    loader.load(`/models/monde-map/roues/${f}.glb`, (gl) => {
      // les roues du jeu sont des maillages à squelette : on les refait en maillages simples (même forme au repos)
      gl.scene.updateMatrixWorld(true)
      const lot = new THREE.Group()
      gl.scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        const m2 = new THREE.Mesh(m.geometry, m.material)
        m2.applyMatrix4(m.matrixWorld)
        lot.add(m2)
      })
      lot.scale.setScalar((RAYON_ROUE * 2) / 1.512); g.add(lot)
      if (--reste === 0) { gabaritRoue = g; apres() } },
      undefined, () => { if (--reste === 0) { gabaritRoue = g; apres() } })
  }
}
function ajouterRoues(v: Voiture, b: THREE.Box3) {
  if (!gabaritRoue) return
  const L = b.max.z - b.min.z, larg = b.max.x - b.min.x
  const zAv = b.min.z + 0.19 * L, zAr = b.max.z - 0.265 * L // l'avant est vers -Z
  const x = larg / 2 - 0.22, y = b.min.y - GARDE + RAYON_ROUE // garde au sol sous le plancher
  for (const [px, pz] of [[-x, zAv], [x, zAv], [-x, zAr], [x, zAr]]) {
    const pivot = new THREE.Group(); pivot.position.set(px, y, pz)
    const flip = new THREE.Group(); if (px > 0) flip.rotation.y = Math.PI
    flip.add(gabaritRoue.clone(true)); pivot.add(flip)
    v.modele.children[0]?.add(pivot); v.roues.push(pivot)
  }
}
function chargerVoitures(apres: () => void) {
  if (voituresChargees) return apres()
  voituresChargees = true
  chargerRoue(() => chargerCorps(apres))
}
function chargerCorps(apres: () => void) {
  let restant = NOMS.length
  for (const nom of NOMS) {
    loader.load(`/models/monde-map/voitures/${nom}.glb`, (gltf) => {
      const modele = gltf.scene
      const peinture = new THREE.Color(PEINTURES[NOMS.indexOf(nom) % PEINTURES.length])
      const deja = new Map<THREE.Material, THREE.Material>()
      modele.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        const mat = m.material as THREE.MeshStandardMaterial
        if (mat.map || !/^[0-9a-f]{16}$/.test(mat.name)) return // seule la peinture (grise, sans texture, nom en hexadécimal)
        if (!deja.has(mat)) { const n = mat.clone(); n.color.copy(peinture); n.metalness = 0.5; n.roughness = 0.35; deja.set(mat, n) }
        m.material = deja.get(mat)!
      })
      modele.updateMatrixWorld(true)
      const b = new THREE.Box3().setFromObject(modele)
      const c = b.getCenter(new THREE.Vector3())
      modele.position.set(-c.x, -(b.min.y - GARDE), -c.z) // centre au sol : le bas des roues touche le sol
      const pivot = new THREE.Group() // vérifié sur capture : l'avant natif des modèles du jeu est vers -Z (pas de demi-tour)
      pivot.add(modele)
      const racine = new THREE.Group()
      racine.add(pivot)
      scene.add(racine)
      const voit: Voiture = { nom, racine, modele: pivot, cap: 0, v: 0, pitch: 0, roll: 0, roues: [] }
      voitures.push(voit)
      ajouterRoues(voit, b)
      if (--restant === 0) apres()
    }, undefined, () => { if (--restant === 0) apres() })
  }
}

const DEMI_LONG = 2.2, DEMI_LARG = 0.85
const av = new THREE.Vector3()
function devantDe(cap: number, out: THREE.Vector3) { return out.set(-Math.sin(cap), 0, -Math.cos(cap)) }
function poserSurSol(v: Voiture, x: number, z: number, lisser: boolean) {
  const s = Math.sin(v.cap), c = Math.cos(v.cap)
  const pt = (lx: number, lz: number) => sol(x + lx * c + lz * s, z - lx * s + lz * c) // lx : droite, lz : arrière
  const hFG = pt(-DEMI_LARG, -DEMI_LONG), hFD = pt(DEMI_LARG, -DEMI_LONG), hAG = pt(-DEMI_LARG, DEMI_LONG), hAD = pt(DEMI_LARG, DEMI_LONG)
  const hs = [hFG, hFD, hAG, hAD].filter((h): h is number => h !== null)
  const y = hs.length ? hs.reduce((a, b) => a + b, 0) / hs.length : v.racine.position.y
  if (hFG !== null && hFD !== null && hAG !== null && hAD !== null) {
    const tp = Math.atan2((hFG + hFD) / 2 - (hAG + hAD) / 2, DEMI_LONG * 2)
    const tr = Math.atan2((hFD + hAD) / 2 - (hFG + hAG) / 2, DEMI_LARG * 2)
    const k = lisser ? 0.2 : 1
    v.pitch += (tp - v.pitch) * k; v.roll += (tr - v.roll) * k
  }
  v.racine.position.set(x, y, z)
  v.racine.rotation.set(v.pitch, v.cap, v.roll, 'YXZ')
}

// ---------- modes ----------
type Mode = 'orbite' | 'pied' | 'voiture'
let mode: Mode = 'orbite'
const joueur = { pos: new THREE.Vector3(), vy: 0, cap: 0, tangage: 0.35 }
let voitureCourante: Voiture | null = null

function poserPersonnage() {
  const x = controls.target.x, z = controls.target.z
  const y = sol(x, z)
  if (y === null) { messageInfo = "Pas de sol trouvé à cet endroit : déplace la vue au-dessus de la terre (pas la mer) puis Entrée."; return }
  camera.getWorldDirection(av); av.y = 0
  joueur.cap = Math.atan2(-av.x, -av.z)
  joueur.pos.set(x, y, z); joueur.vy = 0
  const fx = -Math.sin(joueur.cap), fz = -Math.cos(joueur.cap)
  const rx = -fz, rz = fx // droite du joueur
  chargerVoitures(() => {
    voitures.forEach((v, i) => {
      v.cap = joueur.cap; v.v = 0; v.pitch = 0; v.roll = 0
      const ligne = Math.floor(i / 4), col = i % 4
      poserSurSol(v, x + fx * (8 + ligne * 7) + rx * (col * 4.5 - 7), z + fz * (8 + ligne * 7) + rz * (col * 4.5 - 7), false)
    })
  })
  mode = 'pied'; controls.enabled = false; mannequin.visible = true; voitureCourante = null
  messageInfo = ''
}

function voitureProche(): Voiture | null {
  let best: Voiture | null = null, d = 5
  for (const v of voitures) {
    const dd = v.racine.position.distanceTo(joueur.pos)
    if (dd < d) { d = dd; best = v }
  }
  return best
}

// cherche, près du centre de la zone, un endroit bien plat (pour apparaître sur la piste ou le parking)
const sceneZones: THREE.Object3D[] = []
// vrai si rien (hangar, remorque, caisse…) ne dépasse du sol à moins de 4 m
function degage(x: number, y: number, z: number): boolean {
  for (let dx = -4; dx <= 4; dx += 2) for (let dz = -4; dz <= 4; dz += 2) {
    origine.set(x + dx, y + 40, z + dz); rc.set(origine, bas); rc.far = 80
    const h = rc.intersectObjects(sceneZones, true)
    const sol0 = solDetaille(x + dx, z + dz)
    if (h.length && sol0 !== null && h[0].point.y > sol0 + 0.4) return false
  }
  return true
}
function pointPlat(cx: number, cz: number, rayon: number): { x: number; y: number; z: number } | null {
  const bons: { x: number; y: number; z: number; d: number }[] = []
  for (let dx = -rayon; dx <= rayon; dx += 10) for (let dz = -rayon; dz <= rayon; dz += 10) {
    const x = cx + dx, z = cz + dz, y = solDetaille(x, z)
    if (y === null) continue
    let pente = 0, ok = true
    for (const [ex, ez] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) { const e = solDetaille(x + ex, z + ez); if (e === null) { ok = false; break } pente = Math.max(pente, Math.abs(e - y)) }
    if (ok && pente <= 0.25) bons.push({ x, y, z, d: Math.hypot(dx, dz) })
  }
  bons.sort((p, q) => p.d - q.d)
  for (const c of bons) if (degage(c.x, c.y, c.z)) return c
  return bons[0] ?? null
}
function apparaitreAuSol(centre: THREE.Vector3) {
  // on charge la zone de l'aéroport (liste des zones dans zones.json) et on y apparaît ; sinon le plus loin possible au sol
  fetch('/models/monde-map/zones/zones.json').then((r) => r.json()).then((liste: Omit<Zone, 'etat' | 'pieces'>[]) => {
    etatListeZones = `${liste.length} zones dans la liste`
    ZONES = liste.map((z) => ({ ...z, etat: 'absent' as const, pieces: [] }))
    const apt = ZONES.find((z) => z.centre[0] === -6912 && z.centre[1] === -6912) ?? ZONES[0]
    zonesEnCours = true
    chargerZone(apt, () => {
      prog.zone = 1
      zonesEnCours = false
      const p = pointPlat(zx(apt), zz(apt), 200)
      if (p) { controls.target.set(p.x, p.y, p.z); camera.position.set(p.x, p.y + 5, p.z + 10); poserPersonnage() } else apparaitreAuSolLoin(centre)
    }, (f) => { prog.zone = f })
  }).catch((e) => { etatListeZones = `liste des zones : ERREUR ${e?.message ?? e}`; apparaitreAuSolLoin(centre) })
}
function apparaitreAuSolLoin(centre: THREE.Vector3) {
  for (let r = 0; r < 9000; r += 300) for (let k = 0; k < 12; k++) {
    const x = centre.x + r * Math.cos(k * 0.52), z = centre.z + r * Math.sin(k * 0.52)
    if (sol(x, z) !== null) { controls.target.set(x, sol(x, z)!, z); camera.position.set(x, sol(x, z)! + 5, z + 10); poserPersonnage(); return }
  }
}
let messageInfo = ''
const touches = new Set<string>()
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (touches.has(k) && ['f', 'i', 'o', 'enter'].includes(k)) return // pas de répétition sur ces touches
  touches.add(k)
  if (k === '+' || k === '=') { distance = Math.min(distance * 1.25, 60000); reglerBrouillard() }
  if (k === '-') { distance = Math.max(distance / 1.25, 300); reglerBrouillard() }
  if (k === 'enter' && dalles.length) poserPersonnage()
  if (k === 'o' && mode !== 'orbite') {
    mode = 'orbite'; controls.enabled = true; mannequin.visible = false; voitureCourante = null
    controls.target.copy(joueur.pos); camera.position.set(joueur.pos.x, joueur.pos.y + 120, joueur.pos.z + 60); controls.update()
    if (document.pointerLockElement) document.exitPointerLock()
  }
  if (k === 'f') {
    if (mode === 'pied') {
      const v = voitureProche()
      if (v) { voitureCourante = v; mode = 'voiture'; mannequin.visible = false } else messageInfo = 'Aucune voiture à moins de 5 m.'
    } else if (mode === 'voiture' && voitureCourante) {
      const v = voitureCourante, c = Math.cos(v.cap), s = Math.sin(v.cap)
      joueur.pos.set(v.racine.position.x - c * 2.5, v.racine.position.y, v.racine.position.z + s * 2.5)
      joueur.cap = v.cap; joueur.vy = 0; v.v = 0; mode = 'pied'; mannequin.visible = true; voitureCourante = null
    }
  }
  if (k === 'i' && mode === 'voiture' && voitureCourante) voitureCourante.modele.rotation.y += Math.PI
})
addEventListener('keyup', (e) => touches.delete(e.key.toLowerCase()))
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})
renderer.domElement.addEventListener('click', () => { if (mode !== 'orbite') renderer.domElement.requestPointerLock() })
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== renderer.domElement || mode === 'orbite') return
  if (mode === 'pied') joueur.cap -= e.movementX * 0.0025
  joueur.tangage = Math.min(1.2, Math.max(-0.2, joueur.tangage + e.movementY * 0.002))
})

// ---------- boucle ----------
const dirAv = new THREE.Vector3(), droite = new THREE.Vector3(), pas = new THREE.Vector3(), tete = new THREE.Vector3()
let derniereInfo = 0, tPrec = 0
function suivre(cible: THREE.Vector3, cap: number, dist: number, haut: number, lisse: number) {
  tete.set(cible.x, cible.y + haut, cible.z)
  const t = joueur.tangage
  const cx = tete.x + Math.sin(cap) * Math.cos(t) * dist, cy = tete.y + Math.sin(t) * dist, cz = tete.z + Math.cos(cap) * Math.cos(t) * dist
  const sY = sol(cx, cz)
  if (lisse >= 1) camera.position.set(cx, cy, cz); else camera.position.lerp(pas.set(cx, cy, cz), lisse)
  if (sY !== null && camera.position.y < sY + 0.5) camera.position.y = sY + 0.5
  camera.lookAt(tete)
}

function boucle(t: number) {
  const dt = Math.min((t - tPrec) / 1000, 0.05); tPrec = t
  majEcran()
  gererZones(mode === 'voiture' && voitureCourante ? voitureCourante.racine.position : mode === 'pied' ? joueur.pos : camera.position, t / 1000)
  if (mode === 'orbite') {
    const vitesse = Math.max(camera.position.y * 0.02, 0.5) * (touches.has('shift') ? 4 : 1)
    camera.getWorldDirection(dirAv); dirAv.y = 0; dirAv.normalize()
    droite.crossVectors(dirAv, camera.up).normalize()
    pas.set(0, 0, 0)
    if (touches.has('z') || touches.has('w')) pas.add(dirAv)
    if (touches.has('s')) pas.sub(dirAv)
    if (touches.has('d')) pas.add(droite)
    if (touches.has('q') || touches.has('a')) pas.sub(droite)
    pas.multiplyScalar(vitesse)
    camera.position.add(pas); controls.target.add(pas)
    controls.update()
  } else if (mode === 'pied') {
    const vit = touches.has('shift') ? 9 : 4.2
    devantDe(joueur.cap, dirAv)
    droite.set(-dirAv.z, 0, dirAv.x)
    pas.set(0, 0, 0)
    if (touches.has('z') || touches.has('w')) pas.add(dirAv)
    if (touches.has('s')) pas.sub(dirAv)
    if (touches.has('d')) pas.add(droite)
    if (touches.has('q') || touches.has('a')) pas.sub(droite)
    if (pas.lengthSq() > 0) pas.normalize().multiplyScalar(vit * dt)
    joueur.pos.add(pas)
    const g = sol(joueur.pos.x, joueur.pos.z)
    if (g !== null) {
      if (touches.has(' ') && joueur.pos.y <= g + 0.05) joueur.vy = 7
      joueur.vy -= 22 * dt
      joueur.pos.y += joueur.vy * dt
      if (joueur.pos.y <= g) { joueur.pos.y = g; joueur.vy = 0 }
    }
    animerPerso(dt, pas.length() / Math.max(dt, 1e-4), joueur.pos.y > (g ?? joueur.pos.y) + 0.1)
    const corps = persoPret ? perso : mannequin; mannequin.visible = !persoPret; perso.visible = persoPret
    corps.position.copy(joueur.pos); if (persoPret) corps.position.y += 1.02; corps.rotation.y = joueur.cap + (persoPret ? Math.PI : 0)
    suivre(joueur.pos, joueur.cap, 4.5, 1.6, 1)
  } else if (voitureCourante) {
    const v = voitureCourante
    const turbo = touches.has('shift') ? 1.8 : 1
    if (touches.has('z') || touches.has('w')) v.v += 11 * turbo * dt
    else if (touches.has('s')) v.v -= 14 * dt
    else v.v -= v.v * Math.min(1, 0.6 * dt)
    if (touches.has(' ')) v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), 30 * dt)
    v.v = Math.max(-9, Math.min(v.v, 45 * turbo))
    const braq = ((touches.has('q') || touches.has('a')) ? 1 : 0) - (touches.has('d') ? 1 : 0)
    v.cap += braq * 1.5 * dt * Math.max(-1, Math.min(1, v.v / 6))
    devantDe(v.cap, dirAv)
    for (const r of v.roues) r.rotation.x -= (v.v * dt) / RAYON_ROUE
    poserSurSol(v, v.racine.position.x + dirAv.x * v.v * dt, v.racine.position.z + dirAv.z * v.v * dt, true)
    joueur.pos.copy(v.racine.position)
    suivre(v.racine.position, v.cap, 9, 2.2, 0.15)
  }

  let visibles = 0
  for (const x of unites) {
    const ok = !x.masque && x.boite.distanceToPoint(camera.position) < distance
    x.groupe.visible = ok
    if (ok) visibles++
  }
  renderer.render(scene, camera)
  if (unites.length && t - derniereInfo > 400) {
    derniereInfo = t
    const aide = mode === 'orbite'
      ? 'Souris : tourner / zoomer   ZQSD : avancer   Maj : vite   + / - : distance\nEntrée : poser le personnage et 8 voitures là où tu regardes (sur la terre)'
      : mode === 'pied'
        ? 'ZQSD : marcher   Maj : courir   Espace : sauter   Clic : souris   F : monter (voiture à moins de 5 m)   O : retour en orbite'
        : `Voiture : ${voitureCourante?.nom}  ${Math.round(Math.abs(voitureCourante?.v ?? 0) * 3.6)} km/h\nZ / S : accélérer / reculer   Q / D : tourner   Espace : frein   Maj : turbo   I : inverser le sens   F : descendre`
    infos.textContent = `${messageCarte}\nObjets dessinés : ${visibles} / ${unites.length}   Triangles : ${renderer.info.render.triangles}\n${aide}\n${diagZones()}${messageInfo ? '\n' + messageInfo : ''}`
  }
  requestAnimationFrame(boucle)
}
requestAnimationFrame(boucle)

// accès de test (captures automatiques) ; sans effet pour la visite
;(window as unknown as Record<string, unknown>).__monde = {
  camera, controls, sol, dalles, unites, perso, osParNom, voitures, joueur, poserPersonnage,
  etat: () => ({ mode, voiture: voitureCourante?.nom, vitesse: voitureCourante?.v, cap: voitureCourante?.cap, pos: voitureCourante ? voitureCourante.racine.position.toArray() : joueur.pos.toArray(), nbVoitures: voitures.length, zones: zonesChargees, hd: hdPieces.length, zoneNoms: ZONES.filter((z) => z.etat === 'charge').map((z) => z.nom), message: messageInfo }),
}
