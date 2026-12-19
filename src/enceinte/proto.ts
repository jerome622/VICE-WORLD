// Prototype de l'enceinte : deux piliers, un panneau de 16 m, rendu du jeu (ciel, brume, tone mapping, ombres). Page séparée : ne touche pas au jeu.
// Adresse : /enceinte-proto.html?heure=12&cam=x,y,z&cible=x,y,z&q=moyen&echelle=1
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createGraphics, night, QUALITIES, type QualityName } from '../boulogne/graphismes'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clarte, creerTroncon, emissif, ESPACEMENT, preparerPilier } from './enceinte'

const query = new URLSearchParams(location.search)
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
document.body.appendChild(renderer.domElement)
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(Number(query.get('fov')) || 50, innerWidth / innerHeight, 0.3, 4000)
const nom = (query.get('q') ?? 'moyen') as QualityName
const graphics = createGraphics(renderer, scene, camera, nom in QUALITIES ? nom : 'moyen')
let heure = Number(query.get('heure') ?? 12)
graphics.setHour(heure)

// sol : terre sèche claire comme sur la référence, assez grand pour l'horizon
const sol = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a7f6e', roughness: 1 }))
sol.receiveShadow = true
scene.add(sol)

const temps = { value: 0 }
// &pilier=glb : pylône du fichier energy_pylon (allégé) ; &lod=1500 pour la version légère ; &rot=degrés pour l'orientation
let modele: THREE.Object3D | undefined
if (query.get('pilier') === 'glb') {
  const loader = new GLTFLoader(); const draco = new DRACOLoader(); draco.setDecoderPath('/draco/'); loader.setDRACOLoader(draco)
  const g = await loader.loadAsync(query.has('fichier') ? `/models/enceinte/${query.get('fichier')}.glb` : query.get('lod') === 'orig' ? '/models/enceinte/pylone-orig.glb' : query.has('lod') ? `/models/enceinte/pylone2-${query.get('lod')}.glb` : '/models/enceinte/pylone3-a80k.glb')
  modele = preparerPilier(g.scene, Number(query.get('hp')) || 5.8)
}
const tronçon = creerTroncon([{ x: 0, y: 0, z: 0 }, { x: ESPACEMENT, y: 0, z: 0 }], temps, modele, THREE.MathUtils.degToRad(Number(query.get('rot')) || 0))
scene.add(tronçon)

// repère d'échelle : silhouette de 1,8 m à 3 m du mur (&echelle=1)
if (query.get('echelle') === '1') {
  const homme = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.24, 4, 10).translate(0, 0.9, 0), new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: 0.8 }))
  homme.position.set(5, 0, 3.5); homme.castShadow = true
  scene.add(homme)
}

const pos = (query.get('cam') ?? '-13,4,22').split(',').map(Number)
const cible = (query.get('cible') ?? '9,5.5,0').split(',').map(Number)
camera.position.set(pos[0]!, pos[1]!, pos[2]!)
const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(cible[0]!, cible[1]!, cible[2]!)
controls.enableDamping = true
controls.update()

const hud = document.getElementById('hud')!
const texte = () => { hud.textContent = `Enceinte : prototype · heure ${heure.toFixed(0)} h · touche N : jour/nuit · glisser : tourner · molette : zoom · clic droit : déplacer` }
texte()
addEventListener('keydown', (e) => { if (e.code === 'KeyN') { heure = heure < 6 || heure > 20 ? 12 : 23; graphics.setHour(heure); texte() } })
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); graphics.resize() })

const depart = performance.now()
function boucle() {
  temps.value = (performance.now() - depart) / 1000
  controls.update()
  const m = tronçon.userData.mats as ReturnType<typeof import('./enceinte').materiauxPilier>
  emissif.value = 0.6 + 2.4 * night.value; clarte.value = 0.35 + 0.55 * night.value
  m.metal.emissiveIntensity = 0.5 + 2.6 * night.value; m.bleu.emissiveIntensity = 0.5 + 2.2 * night.value
  graphics.follow(controls.target)
  graphics.render(temps.value)
  requestAnimationFrame(boucle)
}
boucle()
;(window as unknown as Record<string, unknown>).__enceinte = {
  camera, controls, scene, renderer,
  heure: (h: number) => { heure = h; graphics.setHour(h); texte() },
  fige: (t: number) => { temps.value = t },
}
