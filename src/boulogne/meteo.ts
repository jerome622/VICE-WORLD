// Météo : pluie qui tombe autour de la caméra, chaussée et pavés mouillés (plus sombres et brillants), brume plus proche.
// Alternance automatique de temps sec et de pluie ; touche P pour forcer ; &pluie=1 (ou 0) fixe le temps.
import * as THREE from 'three'

const WET = ['asphalte', 'trottoir', 'paves', 'pave_gres', 'pave_lille', 'pave_rouge', 'dalle_sombre', 'caniveau', 'bande_brique', 'velo_rouge', 'velo_vert', 'velo_bleu', 'piste_enrobe', 'piste_beton', 'terre_battue', 'enrobe_rouge', 'trottoir_enrobe']
const DROPS = 3500, BOX = 34, HEIGHT = 22

export function createWeather(scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer, maps: Array<Map<string, THREE.Material>>, onLevel: (level: number) => void) {
  const wet = maps.flatMap((m) => WET.map((n) => m.get(n)).filter((x): x is THREE.MeshStandardMaterial => x instanceof THREE.MeshStandardMaterial))
    .map((material) => ({ material, roughness: material.roughness, color: material.color.clone() }))
  const positions = new Float32Array(DROPS * 6), speeds = new Float32Array(DROPS)
  for (let i = 0; i < DROPS; i++) {
    const x = (Math.random() - 0.5) * BOX, y = Math.random() * HEIGHT, z = (Math.random() - 0.5) * BOX
    positions.set([x, y, z, x, y - 0.7, z], i * 6)
    speeds[i] = 14 + Math.random() * 6
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = new THREE.LineBasicMaterial({ color: '#c3cdd8', transparent: true, opacity: 0, depthWrite: false, fog: false })
  const rain = new THREE.LineSegments(geometry, material)
  rain.frustumCulled = false
  rain.userData.noAO = true
  scene.add(rain)

  const fog = scene.fog as THREE.Fog | null
  const baseFar = fog?.far ?? 0, baseExposure = renderer.toneMappingExposure
  const fixed = new URLSearchParams(location.search).get('pluie')
  let level = fixed === '1' ? 1 : 0, target = level, next = 60 + Math.random() * 60
  addEventListener('keydown', (e) => { if (e.code === 'KeyP' && !e.repeat) target = target > 0 ? 0 : 1 })

  // Bruit de pluie : bruit blanc filtré, créé au premier geste (le navigateur interdit l'audio avant).
  let rainGain: GainNode | null = null
  const startSound = () => {
    if (rainGain) return
    const ctx = new AudioContext(), buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buffer.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
    source.buffer = buffer; source.loop = true
    filter.type = 'bandpass'; filter.frequency.value = 3200; filter.Q.value = 0.4
    rainGain = ctx.createGain(); rainGain.gain.value = 0
    source.connect(filter).connect(rainGain).connect(ctx.destination)
    source.start()
  }
  for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, startSound, { once: true })

  return {
    get level() { return level },
    update(dt: number) {
      if (fixed === null && (next -= dt) < 0) { target = target > 0 ? 0 : 0.4 + Math.random() * 0.6; next = 90 + Math.random() * 120 }
      if (fixed !== null) target = fixed === '1' ? 1 : 0
      level += Math.max(-dt * 0.12, Math.min(dt * 0.12, target - level)) // la pluie monte et retombe en une dizaine de secondes
      rain.visible = level > 0.01
      if (rainGain) rainGain.gain.value = 0.12 * level
      onLevel(level)
      for (const w of wet) {
        w.material.roughness = w.roughness * (1 - 0.7 * level)
        w.material.color.copy(w.color).multiplyScalar(1 - 0.3 * level)
      }
      if (fog) fog.far = baseFar * (1 - 0.45 * level)
      renderer.toneMappingExposure = baseExposure * (1 - 0.18 * level)
      if (!rain.visible) return
      material.opacity = 0.8 * level
      geometry.setDrawRange(0, Math.ceil(DROPS * level) * 2)
      rain.position.set(camera.position.x, camera.position.y - 3, camera.position.z)
      const p = geometry.attributes.position!.array as Float32Array
      for (let i = 0; i < DROPS; i++) {
        const fall = speeds[i]! * dt
        p[i * 6 + 1]! -= fall; p[i * 6 + 4]! -= fall
        if (p[i * 6 + 4]! < 0) { p[i * 6 + 1] = HEIGHT; p[i * 6 + 4] = HEIGHT - 0.7 }
      }
      geometry.attributes.position!.needsUpdate = true
    },
  }
}
