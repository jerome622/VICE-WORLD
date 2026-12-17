// Herbe en volume autour du joueur : des touffes (3 lames croisées) posées seulement là où le sol photo est vert.
// shortcut: lecture du vert sur une image de 256 px par secteur (2 m par pixel), les pelouses de moins de 4 m n'ont pas de touffes.
import { HERBE_HAUTE } from './rues-fiches/le-portel.ts'
import * as THREE from 'three'

type Ground = { x: number; z: number; image: CanvasImageSource & { width: number; height: number }; size: number; surface: (x: number, z: number) => number }
const RADIUS = 18, STEP = 0.42, MOVE = 4

import { inGiratoire } from './giratoires.ts'
import { CENTRE as GAMBETTA } from './gambetta.ts'

// cases de 0,5 m couvertes par la chaussée d'une rue à fiche : pas de touffes dessus (la photo aérienne est décalée)
export const SANS_TOUFFES = new Set<string>()
export const caseTouffe = (x: number, z: number) => `${Math.round(x * 2)},${Math.round(z * 2)}`

export function createGrass(scene: THREE.Scene, find: (x: number, z: number) => Ground | null) {
  // une touffe : cinq fines lames qui s'écartent en éventail, pointes courbées vers l'extérieur (y de 0 à 1)
  const blade = new THREE.BufferGeometry()
  const pts: number[] = []
  for (let k = 0; k < 5; k++) {
    const a = k * 1.2566 + 0.3, c = Math.cos(a), s = Math.sin(a), lean = 0.22 + (k % 2) * 0.1, w = 0.028
    const base = (side: number) => [c * 0.04 - s * w * side, 0, s * 0.04 + c * w * side]
    const mid = (side: number) => [c * (0.07 + lean * 0.3) - s * w * 0.6 * side, 0.55, s * (0.07 + lean * 0.3) + c * w * 0.6 * side]
    pts.push(...base(-1), ...base(1), ...mid(-1), ...base(1), ...mid(1), ...mid(-1), ...mid(-1), ...mid(1), c * (0.1 + lean), 1, s * (0.1 + lean))
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  blade.computeVertexNormals()
  const time = { value: 0 }
  const material = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grassTime = time
    shader.vertexShader = 'uniform float grassTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 gw = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float sway = sin(grassTime * 1.7 + gw.x * 0.9 + gw.z * 0.6) * 0.5 + sin(grassTime * 2.9 + gw.z * 1.3) * 0.25;
      transformed.x += sway * position.y * position.y * 0.35;
      transformed.z += sway * 0.5 * position.y * position.y * 0.35;`)
  }
  material.customProgramCacheKey = () => 'vice-grass'
  const MAX = 14000
  const mesh = new THREE.InstancedMesh(blade, material, MAX)
  mesh.frustumCulled = false
  mesh.count = 0
  mesh.castShadow = false
  scene.add(mesh)

  const greens = new WeakMap<object, Uint8ClampedArray>()
  const N = 256
  const greenAt = (g: Ground, x: number, z: number) => {
    let data = greens.get(g.image)
    if (!data) {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = N
      const c = canvas.getContext('2d', { willReadFrequently: true })!
      c.drawImage(g.image, 0, 0, N, N)
      data = c.getImageData(0, 0, N, N).data
      greens.set(g.image, data)
    }
    const i = Math.floor((x - g.x) / g.size * N), j = Math.floor((z - g.z) / g.size * N)
    if (i < 0 || j < 0 || i >= N || j >= N) return false
    const o = (j * N + i) * 4, r = data[o]!, gr = data[o + 1]!, b = data[o + 2]!
    return gr > 35 && gr >= r * 0.98 && gr > b * 1.1
  }
  let retry = 0, connues = 0
  const at = new THREE.Vector2(1e9, 1e9), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), color = new THREE.Color()
  const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
  return {
    count: () => mesh.count,
    update(camera: THREE.Camera, now: number, wanted: boolean) {
      time.value = now
      mesh.visible = wanted
      if (!wanted) return
      const { x, z } = camera.position
      if ((Math.hypot(x - at.x, z - at.y) < MOVE && SANS_TOUFFES.size === connues) || now < retry) return
      connues = SANS_TOUFFES.size // une chaussée vient d'être dessinée : on repose l'herbe
      let n = 0
      for (let gx = Math.floor((x - RADIUS) / STEP); gx <= Math.floor((x + RADIUS) / STEP) && n < MAX; gx++) for (let gz = Math.floor((z - RADIUS) / STEP); gz <= Math.floor((z + RADIUS) / STEP) && n < MAX; gz++) {
        const px = (gx + hash(gx, gz)) * STEP, pz = (gz + hash(gz, gx + 9)) * STEP
        const d = Math.hypot(px - x, pz - z)
        if (d > RADIUS) continue
        const g = find(px, pz)
        if (!g || SANS_TOUFFES.has(caseTouffe(px, pz)) || inGiratoire(px, pz) || Math.hypot(px - GAMBETTA[0], pz - GAMBETTA[1]) < 13 || !greenAt(g, px, pz)) continue
        const fade = Math.min(1, (RADIUS - d) / 6), h = (0.2 + hash(gx + 3, gz) * 0.3) * fade
        const haute = HERBE_HAUTE.some(([x0, z0]) => Math.hypot(px - x0, pz - z0) < 26) ? 1.35 : 1 // accotements non fauchés (relevé)
        q.setFromEuler(e.set(0, hash(gx, gz + 5) * 6.28, 0))
        m.compose(new THREE.Vector3(px, g.surface(px, pz), pz), q, new THREE.Vector3(1, h * haute, 1))
        mesh.setMatrixAt(n, m)
        mesh.setColorAt(n, color.setHSL(0.2 + hash(gz, gx) * 0.07, 0.65 + hash(gx, gx + gz) * 0.2, 0.08 + hash(gx + gz, gz) * 0.08))
        n++
      }
      mesh.count = n
      if (n) at.set(x, z)
      else retry = now + 0.5 // secteur pas encore chargé : on réessaie sans attendre 5 m de marche
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    },
  }
}
