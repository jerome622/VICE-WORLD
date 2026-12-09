import './style.css'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { createCoastalDistrict } from './coastal-district'
import { MovementInput } from './controls'
import { Player } from './player'
import { CollisionWorld, SolidGrid } from './collision'
import { Vehicle } from './vehicle'
import { loadCarModels } from './car-model'
import { TrafficSimulation } from './traffic'
import { PedestrianSimulation } from './pedestrians'
import { Minimap } from './minimap'
import { OsmDistrict } from './osm-district'
import './diagnostics.css'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `<canvas id="world" aria-label="Scène 3D de Vice World"></canvas><div class="hud"><div class="brand"><span class="brand-mark">V</span><div><strong>VICE WORLD</strong><small>COASTLINE / PROTOTYPE 01</small></div></div><div class="location"><span class="live-dot"></span>PALM BAY / ATLANTIC COAST</div><div class="controls"><div class="controls-title" id="controls-title">COMMANDES <span>LIBRES</span></div><div class="keys"><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd><span>ou</span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div><small id="controls-hint">À pied : Shift courir · E entrer dans la voiture</small><small id="controls-view">Vue : cliquer dans la scène puis bouger la souris · Échap libère</small><small id="controls-gamepad">Manette : stick gauche bouger · stick droit vue · A courir · Y voiture · X sauter</small><small>F3 · DIAGNOSTIC</small></div><div class="vehicle-hud" id="vehicle-hud" aria-label="Vitesse du véhicule"><div class="speed"><strong id="vehicle-speed">000</strong><small>KM/H</small></div><span id="vehicle-help">E · ENTRER</span></div><div class="reticle"><span></span></div><div class="bottom-note"><span>EXPLORATION LIBRE</span><span id="mode-note">ZQSD / WASD</span></div></div><section class="diagnostics" id="diagnostics" aria-label="Mesures de performance" aria-live="off" hidden><strong>DIAGNOSTIC · F3</strong><div id="diagnostics-values"></div><small>Pas de mesure de mémoire GPU/RAM dans le navigateur.</small></section>`

const canvas = document.querySelector<HTMLCanvasElement>('#world')!
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
// Keep native resolution on common 1080p displays without allowing 4K DPR to
// multiply the render cost on 8 GB GPUs.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.52
renderer.info.autoReset = false

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 1000)
const district = createCoastalDistrict(scene)
// bâtiments des secteurs OSM chargés
const osmGrid = (boxes: THREE.Box3[]) => {
  const grid = new SolidGrid()
  for (const b of boxes) grid.box((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, (b.max.x - b.min.x) / 2, (b.max.z - b.min.z) / 2)
  return grid
}
// Reflets : le ciel (avec un sol sombre) sert de carte d'environnement à tous les matériaux.
const pmrem = new THREE.PMREMGenerator(renderer)
const skyScene = new THREE.Scene()
const skyCopy = district.sky.clone()
const horizonGround = new THREE.Mesh(new THREE.CircleGeometry(400, 32), new THREE.MeshBasicMaterial({ color: '#4a3d33' }))
horizonGround.rotation.x = -Math.PI / 2
horizonGround.position.y = -3
skyScene.add(skyCopy, horizonGround)
// sans le disque solaire, sinon chaque vitre renvoie un éclat blanc
district.sky.material.uniforms.showSunDisc!.value = 0
scene.environment = pmrem.fromScene(skyScene, 0.02, 0.1, 1200).texture
district.sky.material.uniforms.showSunDisc!.value = 1
scene.environmentIntensity = 0.75
pmrem.dispose()
horizonGround.geometry.dispose()
horizonGround.material.dispose()
// Halo lumineux sur les phares, le soleil et les reflets ; MSAA conservé.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }))
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.18, 0.4, 9))
composer.addPass(new OutputPass())
composer.setPixelRatio(renderer.getPixelRatio())
composer.setSize(window.innerWidth, window.innerHeight)
const player = new Player(scene)
const world = new CollisionWorld(district.solids, () => traffic.boxes())
await loadCarModels(renderer) // vrais modèles de véhicules avant de poser la première voiture
const vehicle = new Vehicle(scene, world)
const input = new MovementInput(canvas)
const traffic = new TrafficSimulation(scene)
const pedestrians = new PedestrianSimulation(scene, world)
const minimap = new Minimap(app)
const cityModeButton = document.createElement('button')
cityModeButton.className = 'city-mode'
cityModeButton.type = 'button'
cityModeButton.textContent = 'CHARGER SECTEUR OSM'
cityModeButton.setAttribute('aria-label', 'Charger le quartier pilote OpenStreetMap')
app.append(cityModeButton)
// Boulogne-sur-Mer est un monde séparé, sur sa propre page : rien d'ici ne change
const boulogneButton = document.createElement('button')
boulogneButton.className = 'city-mode boulogne'
boulogneButton.type = 'button'
boulogneButton.textContent = 'JOUER À BOULOGNE-SUR-MER'
boulogneButton.addEventListener('click', () => { location.replace('/boulogne.html?boulogne=1&jeu=1') }) // sans historique : chaque monde est libéré en le quittant
app.append(boulogneButton)
let osmMode = false
let changingCity = false
let loadedSectors = 0
let totalSectors = 4
let osmLoadError = false
const osmDistrict = new OsmDistrict(scene, (loaded, total) => {
  world.extra = osmMode ? osmGrid(osmDistrict.getColliders()) : null
  if (loaded >= 0) loadedSectors = loaded
  else osmLoadError = true
  totalSectors = total
  if (!osmMode) return
  cityModeButton.textContent = osmLoadError ? `ERREUR SECTEUR OSM · ${loadedSectors}/${totalSectors}` : `SECTEURS OSM ${loadedSectors}/${totalSectors}`
})
const toggleCityMode = async () => {
  if (changingCity) return
  changingCity = true
  cityModeButton.disabled = true
  try {
    if (!osmMode) {
      loadedSectors = 0
      osmLoadError = false
      cityModeButton.textContent = 'CHARGEMENT DES DONNEES OSM…'
      await osmDistrict.activate(driving ? vehicle.position : player.position)
      osmMode = true
      district.root.visible = false
      world.baseActive = false
      minimap.setOsmMode(true, osmDistrict.getNetwork())
      traffic.setVisible(false)
      pedestrians.setVisible(false)
      world.extra = osmGrid(osmDistrict.getColliders())
      vehicle.setRoadNetwork(osmDistrict.getNetwork())
      cityModeButton.textContent = `SECTEURS OSM ${loadedSectors}/${totalSectors}`
      cityModeButton.setAttribute('aria-label', 'Revenir au quartier procédural')
    } else {
      osmMode = false
      minimap.setOsmMode(false, null)
      osmDistrict.setVisible(false)
      district.root.visible = true
      world.baseActive = true
      traffic.setVisible(true)
      pedestrians.setVisible(true)
      world.extra = null
      vehicle.setRoadNetwork(null)
      cityModeButton.textContent = 'CHARGER SECTEUR OSM'
      cityModeButton.setAttribute('aria-label', 'Charger le quartier pilote OpenStreetMap')
    }
  } catch (error) {
    console.error(error)
    cityModeButton.textContent = 'OSM INDISPONIBLE · REESSAYER'
  } finally {
    changingCity = false
    cityModeButton.disabled = false
  }
}
cityModeButton.addEventListener('click', () => { void toggleCityMode() })
const drive = { throttle: 0, steer: 0 }
const cameraTarget = new THREE.Vector3()
const cameraDesired = new THREE.Vector3()
const lookPoint = new THREE.Vector3()
const direction = new THREE.Vector3()
const lookDelta = new THREE.Vector2()
const clock = new THREE.Timer()
clock.connect(document)
const vehicleHud = document.querySelector<HTMLDivElement>('#vehicle-hud')!
const vehicleSpeed = document.querySelector<HTMLElement>('#vehicle-speed')!
const vehicleHelp = document.querySelector<HTMLElement>('#vehicle-help')!
const controlsHint = document.querySelector<HTMLElement>('#controls-hint')!
const modeNote = document.querySelector<HTMLElement>('#mode-note')!
const gamepadHint = document.querySelector<HTMLElement>('#controls-gamepad')!
let driving = false
let cameraYaw = 0
let cameraPitch = 0.54
let disposed = false
const diagnostics = document.querySelector<HTMLElement>('#diagnostics')!
const diagnosticsValues = document.querySelector<HTMLElement>('#diagnostics-values')!
const frameTimes: number[] = []
let frameDurationTotal = 0
let lastFrameAt = 0
let lastDiagnosticsAt = 0
const toggleDiagnostics = (event: KeyboardEvent) => {
  if (event.code !== 'F3' || event.repeat || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
  event.preventDefault()
  if (diagnostics.hidden) {
    frameTimes.length = 0
    frameDurationTotal = 0
    lastFrameAt = 0
  }
  diagnostics.hidden = !diagnostics.hidden
}
window.addEventListener('keydown', toggleDiagnostics)
const resetFrameWindow = () => { lastFrameAt = 0 }
document.addEventListener('visibilitychange', resetFrameWindow)

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.setSize(window.innerWidth, window.innerHeight)
  composer.setPixelRatio(renderer.getPixelRatio())
  composer.setSize(window.innerWidth, window.innerHeight)
}
window.addEventListener('resize', resize)

function animate() {
  if (disposed) return
  requestAnimationFrame(animate)
  const frameNow = performance.now()
  if (!diagnostics.hidden && lastFrameAt && document.visibilityState === 'visible') {
    const frameTime = frameNow - lastFrameAt
    frameTimes.push(frameTime)
    frameDurationTotal += frameTime
  }
  lastFrameAt = frameNow
  clock.update()
  const dt = Math.min(clock.getDelta(), 0.05)
  district.update(dt)

  input.consumeLook(lookDelta, dt)
  cameraYaw -= lookDelta.x
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + lookDelta.y, 0.12, 1.15)

  if (input.consumeInteract()) {
    if (driving) {
      const exit = vehicle.getExitPosition()
      if (exit) {
        player.setPose(exit, vehicle.heading)
        player.root.visible = true
        driving = false
      }
    } else if (vehicle.canEnter(player.position)) {
      driving = true
      player.root.visible = false
    }
  }

  const walker = driving ? null : player.position
  const playerCar = vehicle.box()
  traffic.update(dt, [...pedestrians.positions().map((p) => ({ x: p.x, z: p.z, r: 0.4 })), ...(walker ? [{ x: walker.x, z: walker.z, r: 0.45 }] : [])], playerCar)
  pedestrians.update(dt, camera.position, [playerCar], walker)

  const jumping = input.consumeJump()
  if (driving) {
    input.getDriveInput(drive)
    vehicle.update(drive, dt)
  } else {
    input.getDirection(direction, cameraYaw)
    const before = player.position.clone()
    player.update(direction, dt, input.isSprinting(), jumping)
    world.walk(before, player.position, 0.38, [vehicle.box()])
  }

  const followPosition = driving ? vehicle.position : player.position
  if (osmMode) osmDistrict.update(followPosition)
  minimap.update(followPosition, driving ? vehicle.heading : player.root.rotation.y)
  const orbitRadius = driving ? 13.2 : 6.4
  const horizontalDistance = orbitRadius * Math.cos(cameraPitch)
  cameraDesired.set(
    followPosition.x + Math.sin(cameraYaw) * horizontalDistance,
    followPosition.y + orbitRadius * Math.sin(cameraPitch),
    followPosition.z + Math.cos(cameraYaw) * horizontalDistance,
  )
  cameraTarget.lerp(cameraDesired, 1 - Math.exp(-dt * (driving ? 6 : 8)))
  camera.position.copy(cameraTarget)
  lookPoint.copy(followPosition)
  lookPoint.y += driving ? 1.05 : 1.35
  camera.lookAt(lookPoint)
  district.follow(followPosition)
  renderer.info.reset()
  composer.render()

  if (!diagnostics.hidden && frameNow - lastDiagnosticsAt >= 500) {
    lastDiagnosticsAt = frameNow
    while (frameTimes.length && frameDurationTotal > 30_000) frameDurationTotal -= frameTimes.shift()!
    const sortedFrameTimes = [...frameTimes].sort((a, b) => a - b)
    const slowFrame = sortedFrameTimes[Math.min(sortedFrameTimes.length - 1, Math.floor(sortedFrameTimes.length * 0.99))]
    const fps = frameDurationTotal > 0 ? frameTimes.length * 1000 / frameDurationTotal : 0
    const lowFps = slowFrame ? 1000 / slowFrame : 0
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory
    const sectors = osmDistrict.getStats()
    const jsHeap = memory ? `${(memory.usedJSHeapSize / 1048576).toFixed(0)} Mo / ${(memory.jsHeapSizeLimit / 1048576).toFixed(0)} Mo max` : 'indisponible dans ce navigateur'
    diagnosticsValues.innerHTML = `<span>FPS moyen (30 s) <b>${fps ? fps.toFixed(1) : '…'}</b></span><span>FPS bas 1 % (30 s) <b>${lowFps ? lowFps.toFixed(1) : '…'}</b></span><span>Draw calls <b>${renderer.info.render.calls}</b></span><span>Triangles <b>${renderer.info.render.triangles.toLocaleString('fr-FR')}</b></span><span>Géométries Three.js <b>${renderer.info.memory.geometries}</b></span><span>Textures Three.js <b>${renderer.info.memory.textures}</b></span><span>Secteurs OSM chargés <b>${sectors.loaded}/${sectors.total || totalSectors} · ${sectors.desired} proches</b></span><span>Tas JS <b>${jsHeap}</b></span>`
  }

  const nearby = vehicle.canEnter(player.position)
  vehicleHud.classList.toggle('visible', driving || nearby)
  vehicleHud.classList.toggle('driving', driving)
  vehicleSpeed.textContent = String(Math.round(Math.abs(vehicle.speedKmh))).padStart(3, '0')
  vehicleHelp.textContent = driving
    ? (Math.abs(vehicle.speedKmh) > 5.4 ? 'RALENTIR POUR SORTIR' : 'E · SORTIR')
    : 'E · ENTRER'
  controlsHint.textContent = driving
    ? 'Voiture : W/Z accélérer · S freiner/reculer · Q/A/D tourner · E sortir'
    : 'À pied : ZQSD / WASD · Maj courir · E voiture · Espace sauter'
  gamepadHint.textContent = driving
    ? 'Manette : stick gauche diriger · RT accélérer · LT freiner · Y sortir · stick droit vue'
    : 'Manette : stick gauche bouger · stick droit vue · A courir · Y voiture · X sauter'
  modeNote.textContent = driving ? 'E: SORTIR · W/S: CONDUIRE' : 'ZQSD / WASD · E: VOITURE'
}
animate()

function cleanup() {
  disposed = true
  clock.dispose()
  input.dispose()
  traffic.dispose()
  pedestrians.dispose()
  osmDistrict.dispose()
  cityModeButton.remove()
  boulogneButton.remove()
  minimap.dispose()
  window.removeEventListener('resize', resize)
  window.removeEventListener('keydown', toggleDiagnostics)
  document.removeEventListener('visibilitychange', resetFrameWindow)
  const textures = new Set<THREE.Texture>()
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => {
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value)
        material.dispose()
      })
    }
  })
  textures.forEach((texture) => texture.dispose())
  scene.environment?.dispose()
  composer.dispose()
  renderer.dispose()
}
window.addEventListener('pagehide', cleanup, { once: true })



