import * as THREE from 'three'
import { Sky } from 'three/addons/objects/Sky.js'
import { ROAD_X, ROAD_Z } from './road-network'
import { decorate } from './urban-decor'
import { createVegetation } from './vegetation'
import { bench, bin, furnitureMaterial, streetLamp } from './furniture'
import { SolidGrid } from './collision'
import { tameSpecular } from './car-model'

const UP = new THREE.Vector3(0, 1, 0)
const unitBox = new THREE.BoxGeometry(1, 1, 1)

class Batch {
  private entries: Array<{ p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; c: THREE.Color }> = []
  private readonly geometry: THREE.BufferGeometry
  private readonly material: THREE.Material
  private readonly shadows: boolean
  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, shadows = true) { this.geometry = geometry; this.material = material; this.shadows = shadows }
  add(x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color = '#ffffff') {
    this.entries.push({
      p: new THREE.Vector3(x, y, z),
      q: new THREE.Quaternion().setFromAxisAngle(UP, yaw),
      s: new THREE.Vector3(sx, sy, sz),
      c: new THREE.Color(color),
    })
  }
  addQuaternion(x: number, y: number, z: number, q: THREE.Quaternion, sx: number, sy: number, sz: number, color: string) {
    this.entries.push({ p: new THREE.Vector3(x, y, z), q: q.clone(), s: new THREE.Vector3(sx, sy, sz), c: new THREE.Color(color) })
  }
  flush(scene: THREE.Scene) {
    if (!this.entries.length) return
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, this.entries.length)
    const matrix = new THREE.Matrix4()
    this.entries.forEach((e, i) => {
      matrix.compose(e.p, e.q, e.s)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, e.c)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.castShadow = this.shadows
    mesh.receiveShadow = this.shadows
    mesh.computeBoundingSphere()
    scene.add(mesh)
  }
}

const makeBatch = (geometry: THREE.BufferGeometry, roughness = 0.8, metalness = 0, shadows = true) =>
  new Batch(geometry, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness, metalness }), shadows)
const PALM_BEND = 0.8
function makePalmTrunkGeometry() {
  const geometry = new THREE.CylinderGeometry(0.2, 0.34, 7, 10, 28)
  const p = geometry.attributes.position!
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 7 + 0.5
    const ring = Math.round(t * 28) % 2 ? 1.16 : 0.92
    p.setXYZ(i, p.getX(i) * ring + PALM_BEND * t * t, p.getY(i), p.getZ(i) * ring)
  }
  geometry.computeVertexNormals()
  return geometry
}
const at = (origin: THREE.Vector3, x: number, y: number, z: number, yaw: number) =>
  new THREE.Vector3(x, y, z).applyAxisAngle(UP, yaw).add(origin)
const placed = (batch: Batch, origin: THREE.Vector3, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color: string) => {
  const p = at(origin, x, y, z, yaw)
  batch.add(p.x, p.y, p.z, yaw, sx, sy, sz, color)
}
const rng = { n: 48561 }
const random = () => {
  rng.n = (rng.n * 1664525 + 1013904223) >>> 0
  return rng.n / 4294967296
}

function makeGrainTexture(base: number, spread: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')!
  const image = context.createImageData(256, 256)
  let seed = (base * 65537 + spread * 97) >>> 0
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const value = Math.max(0, Math.min(255, base + (seed / 4294967296 - 0.5) * spread))
    image.data[i] = image.data[i + 1] = image.data[i + 2] = value
    image.data[i + 3] = 255
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

// Texture de sol : grain, taches, fissures, plus la carte de relief qui en découle.
function makeSurface(base: number, spread: number, cracks: number) {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = `rgb(${base},${base},${base})`
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 26000; i++) {
    const v = Math.round(base + (random() - 0.5) * spread)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2.5, 1 + random() * 2.5)
  }
  for (let i = 0; i < 40; i++) {
    const x = random() * size, y = random() * size, r = 18 + random() * 60
    const stain = ctx.createRadialGradient(x, y, 0, x, y, r)
    stain.addColorStop(0, 'rgba(0,0,0,0.07)')
    stain.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = stain
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  ctx.strokeStyle = 'rgba(15,15,15,0.4)'
  for (let i = 0; i < cracks; i++) {
    let x = random() * size, y = random() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let n = 0; n < 9; n++) ctx.lineTo(x += (random() - 0.5) * 26, y += random() * 18)
    ctx.stroke()
  }
  const height = ctx.getImageData(0, 0, size, size).data
  const normals = ctx.createImageData(size, size)
  const sample = (x: number, y: number) => height[(((y + size) % size) * size + ((x + size) % size)) * 4]!
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (sample(x - 1, y) - sample(x + 1, y)) / 90, ny = (sample(x, y + 1) - sample(x, y - 1)) / 90
    const length = Math.hypot(nx, ny, 1), i = (y * size + x) * 4
    normals.data[i] = (nx / length * 0.5 + 0.5) * 255
    normals.data[i + 1] = (ny / length * 0.5 + 0.5) * 255
    normals.data[i + 2] = (1 / length * 0.5 + 0.5) * 255
    normals.data[i + 3] = 255
  }
  const normalCanvas = document.createElement('canvas')
  normalCanvas.width = normalCanvas.height = size
  normalCanvas.getContext('2d')!.putImageData(normals, 0, 0)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const normalMap = new THREE.CanvasTexture(normalCanvas)
  for (const texture of [map, normalMap]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.anisotropy = 8
  }
  return (x: number, y: number) => {
    const a = map.clone(), b = normalMap.clone()
    a.repeat.set(x, y)
    b.repeat.set(x, y)
    return { map: a, normalMap: b }
  }
}

// Texture de mur en mètres réels (sans étirement) : enduit taché de coulures, ou briques.
function makeWallMaterial(brick: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = brick ? '#d9d0c4' : '#f4f2ee'
  ctx.fillRect(0, 0, 512, 512)
  let n = brick ? 77 : 1234
  const rand = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296
  if (brick) for (let row = 0; row < 32; row++) for (let col = -1; col < 12; col++) {
    const v = Math.round(190 + rand() * 65)
    ctx.fillStyle = `rgb(${v},${v - 8},${v - 14})`
    ctx.fillRect(col * 46 + (row % 2) * 23 + 2, row * 16 + 2, 42, 12)
  }
  for (let i = 0; i < 14000; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(90,75,60,0.12)' : 'rgba(255,255,255,0.18)'
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 3, 1 + rand() * 3)
  }
  for (let i = 0; i < 38; i++) {
    const x = rand() * 512, y = rand() * 400, length = 40 + rand() * 110
    const streak = ctx.createLinearGradient(0, y, 0, y + length)
    streak.addColorStop(0, 'rgba(80,65,50,0.16)')
    streak.addColorStop(1, 'rgba(80,65,50,0)')
    ctx.fillStyle = streak
    ctx.fillRect(x, y, 2 + rand() * 9, length)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.anisotropy = 8
  // relief séparé : joints de briques en creux, enduit granuleux
  const relief = document.createElement('canvas')
  relief.width = relief.height = 512
  const r = relief.getContext('2d')!
  r.fillStyle = brick ? '#303030' : '#808080'
  r.fillRect(0, 0, 512, 512)
  if (brick) {
    r.fillStyle = '#c8c8c8'
    for (let row = 0; row < 32; row++) for (let col = -1; col < 12; col++) r.fillRect(col * 46 + (row % 2) * 23 + 2, row * 16 + 2, 42, 12)
  }
  for (let i = 0; i < 9000; i++) {
    const v = Math.round(60 + rand() * 140)
    r.fillStyle = `rgba(${v},${v},${v},0.5)`
    r.beginPath(); r.arc(rand() * 512, rand() * 512, 1 + rand() * (brick ? 2 : 3.5), 0, 7); r.fill()
  }
  const bumpMap = new THREE.CanvasTexture(relief)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.anisotropy = 8
  const material = new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: brick ? 2.2 : 1.1, roughness: 0.9 })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vec3 wallSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec2 wallScale = vec2(abs(normal.x) > 0.5 ? wallSize.z : wallSize.x, abs(normal.y) > 0.5 ? wallSize.z : wallSize.y) / ${brick ? '4.0' : '7.0'};
      vMapUv *= wallScale;
      vBumpMapUv *= wallScale;`)
  }
  material.customProgramCacheKey = () => `vice-wall-${brick}`
  return material
}

// Intérieur de boutique peint : lumière chaude, étagères, silhouettes d'articles.
function makeShopInterior() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const light = ctx.createLinearGradient(0, 0, 0, 256)
  light.addColorStop(0, '#f6d9a4')
  light.addColorStop(0.35, '#8d7258')
  light.addColorStop(1, '#2b2724')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 256, 256)
  const colors = ['#c9564a', '#3d8c86', '#e0b04c', '#e9e1d0', '#5c6fa8', '#8fae6a']
  for (let row = 0; row < 3; row++) {
    ctx.fillStyle = '#4a3426'
    ctx.fillRect(10, 96 + row * 46, 236, 5)
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = colors[(i * 5 + row * 2) % colors.length]!
      const h = 12 + ((i * 7 + row * 3) % 5) * 5
      ctx.fillRect(16 + i * 18, 96 + row * 46 - h, 11, h)
    }
  }
  ctx.fillStyle = '#fff3d6'
  for (const x of [50, 128, 206]) ctx.fillRect(x - 16, 14, 32, 7)
  ctx.fillStyle = 'rgba(190,225,255,0.14)'
  ctx.beginPath()
  ctx.moveTo(40, 0); ctx.lineTo(120, 0); ctx.lineTo(40, 256); ctx.lineTo(0, 256); ctx.lineTo(0, 100)
  ctx.fill()
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return tameSpecular(new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.2 }), 0.05)
}

// Vitre : dégradé de reflet, stores et rideaux dans le haut.
function makeWindowMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const sky = ctx.createLinearGradient(0, 0, 128, 128)
  sky.addColorStop(0, '#dceaf2'); sky.addColorStop(0.45, '#7d97a5'); sky.addColorStop(0.55, '#a9c0c9'); sky.addColorStop(1, '#33434c')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = 'rgba(238,228,205,0.75)'
  for (let y = 4; y < 42; y += 6) ctx.fillRect(0, y, 128, 3)
  ctx.fillStyle = 'rgba(225,205,180,0.45)'
  ctx.fillRect(0, 42, 26, 86); ctx.fillRect(104, 42, 24, 86)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return tameSpecular(new THREE.MeshStandardMaterial({ map, roughness: 0.08, metalness: 0.45, envMapIntensity: 1.3 }), 0.05)
}

// Dalles de trottoir : teintes variées, joints creux, éclats et taches (tuile de 5 m).
function makeSlabs() {
  let n = 4242
  const rand = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#77736b'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = Math.round(205 + rand() * 45)
    ctx.fillStyle = `rgb(${v},${v - 3},${v - 9})`
    ctx.fillRect(i * 128 + 2, j * 128 + 2, 124, 124)
  }
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = rand() < 0.6 ? 'rgba(70,60,50,0.22)' : 'rgba(255,255,255,0.3)'
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 2.5, 1 + rand() * 2.5)
  }
  for (let i = 0; i < 22; i++) {
    const x = rand() * 512, y = rand() * 512, radius = 6 + rand() * 40
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius)
    stain.addColorStop(0, 'rgba(60,50,40,0.22)'); stain.addColorStop(1, 'rgba(60,50,40,0)')
    ctx.fillStyle = stain
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.anisotropy = 8
  return (x: number, y: number) => {
    const a = map.clone()
    a.repeat.set(x, y)
    return { map: a, bumpMap: a }
  }
}

export function createCoastalDistrict(scene: THREE.Scene) {
  const solids = new SolidGrid()
  const veg = createVegetation()
  const existing = new Set(scene.children)
  const sky = new Sky()
  sky.scale.setScalar(950)
  sky.material.uniforms.turbidity.value = 6
  sky.material.uniforms.rayleigh.value = 1.6
  sky.material.uniforms.mieCoefficient.value = 0.004
  sky.material.uniforms.mieDirectionalG.value = 0.82
  const sunVector = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(73), THREE.MathUtils.degToRad(-55))
  sky.material.uniforms.sunPosition.value.copy(sunVector)
  scene.add(sky)
  scene.fog = new THREE.FogExp2('#cfc4bd', 0.0023)
  scene.add(new THREE.HemisphereLight('#bcd4ff', '#8a6a4c', 0.36))
  const sun = new THREE.DirectionalLight('#ffbd7d', 4.2)
  sun.position.copy(sunVector).multiplyScalar(120)
  sun.castShadow = true
  sun.shadow.mapSize.set(3072, 3072)
  Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, near: 1, far: 280 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.0002
  sun.shadow.normalBias = 0.025
  scene.add(sun, sun.target)

  const sandTexture = makeGrainTexture(228, 22)
  sandTexture.repeat.set(28, 26)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(850, 820), new THREE.MeshStandardMaterial({ color: '#c7b58f', map: sandTexture, bumpMap: sandTexture, bumpScale: 0.035, roughness: 0.98 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.18, 68)
  ground.receiveShadow = true
  scene.add(ground)
  const oceanMaterial = new THREE.MeshPhysicalMaterial({ color: '#0f6f86', roughness: 0.09, metalness: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.3 })
  const waterTime = { value: 0 }
  oceanMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTime
    shader.vertexShader = `uniform float uWaterTime;\n${shader.vertexShader}`
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.z += sin(position.x * 0.075 + uWaterTime * 0.55) * 0.22 + sin(position.y * 0.13 - uWaterTime * 0.38) * 0.11;',
    )
  }
  oceanMaterial.customProgramCacheKey = () => 'vice-coastal-water-v1'
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(1000, 430, 96, 48), oceanMaterial)
  ocean.name = 'coastal-ocean'
  ocean.rotation.x = -Math.PI / 2
  ocean.position.set(0, -0.14, -365)
  scene.add(ocean)
  const shallow = new THREE.Mesh(new THREE.PlaneGeometry(880, 46), new THREE.MeshStandardMaterial({ color: '#62aaa1', roughness: 0.48 }))
  shallow.rotation.x = -Math.PI / 2
  shallow.position.set(0, -0.12, -149)
  scene.add(shallow)
  const beachTexture = sandTexture.clone()
  beachTexture.repeat.set(30, 3)
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(880, 72), new THREE.MeshStandardMaterial({ color: '#d8c398', map: beachTexture, roughness: 0.98 }))
  beach.rotation.x = -Math.PI / 2
  beach.position.set(0, -0.07, -90)
  beach.receiveShadow = true
  scene.add(beach)

  const xs = ROAD_X
  const zs = ROAD_Z
  const roadSize = 14
  const walkSize = 5
  const roadLength = 400
  const asphaltSurface = makeSurface(205, 70, 9)
  const asphaltLook = { color: '#66676d', roughness: 0.78, normalScale: new THREE.Vector2(0.3, 0.3) }
  const asphalt = new THREE.MeshStandardMaterial({ ...asphaltLook, ...asphaltSurface(2, 46) })
  const asphaltHorizontal = new THREE.MeshStandardMaterial({ ...asphaltLook, ...asphaltSurface(46, 2) })
  const concreteSurface = makeSlabs()
  const concreteLook = { color: '#b3aca0', roughness: 0.86, bumpScale: 1.2 }
  const concrete = new THREE.MeshStandardMaterial({ ...concreteLook, ...concreteSurface(1, 80) })
  const concreteHorizontal = new THREE.MeshStandardMaterial({ ...concreteLook, ...concreteSurface(80, 1) })
  const curbMat = new THREE.MeshStandardMaterial({ color: '#eee4cd', roughness: 0.9 })
  const laneBatch = makeBatch(unitBox, 0.78, 0, false)
  const zebra = makeBatch(unitBox, 0.85, 0, false)
  const tactile = makeBatch(unitBox, 0.92, 0, false)

  for (const x of xs) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(roadSize, roadLength), asphalt)
    road.rotation.x = -Math.PI / 2
    road.position.set(x, 0.005, 30)
    road.receiveShadow = true
    scene.add(road)
    for (const side of [-1, 1]) {
      const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(walkSize, roadLength), concrete)
      sidewalk.rotation.x = -Math.PI / 2
      sidewalk.position.set(x + side * (roadSize / 2 + walkSize / 2), 0.055, 30)
      sidewalk.receiveShadow = true
      scene.add(sidewalk)
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, roadLength), curbMat)
      curb.position.set(x + side * roadSize / 2, 0.105, 30)
      curb.castShadow = true
      scene.add(curb)
    }
    for (let z = -160; z <= 220; z += 13) {
      if (!zs.some((cross) => Math.abs(z - cross) < 11)) laneBatch.add(x, 0.018, z, 0, 0.16, 0.02, 5.2, '#dfbd73')
    }
  }
  for (const z of zs) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(roadLength, roadSize), asphaltHorizontal)
    road.rotation.x = -Math.PI / 2
    road.position.set(0, 0.006, z)
    road.receiveShadow = true
    scene.add(road)
    for (const side of [-1, 1]) {
      const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(roadLength, walkSize), concreteHorizontal)
      sidewalk.rotation.x = -Math.PI / 2
      sidewalk.position.set(0, 0.056, z + side * (roadSize / 2 + walkSize / 2))
      sidewalk.receiveShadow = true
      scene.add(sidewalk)
      const curb = new THREE.Mesh(new THREE.BoxGeometry(roadLength, 0.18, 0.32), curbMat)
      curb.position.set(0, 0.106, z + side * roadSize / 2)
      curb.castShadow = true
      scene.add(curb)
    }
    for (let x = -195; x <= 195; x += 13) {
      if (!xs.some((cross) => Math.abs(x - cross) < 11)) laneBatch.add(x, 0.019, z, 0, 5.2, 0.02, 0.16, '#dfbd73')
    }
  }
  const bollards = makeBatch(new THREE.CylinderGeometry(0.12, 0.17, 0.9, 8), 0.7)
  const bollardBands = makeBatch(new THREE.CylinderGeometry(0.125, 0.17, 0.28, 8), 0.4, 0.1)
  for (const x of xs) for (const z of zs) {
    for (const side of [-1, 1]) {
      for (let i = -3; i <= 3; i++) zebra.add(x, 0.028, z + side * 10 + i * 1.12, 0, roadSize - 1.4, 0.025, 0.62, '#f2ead7')
      for (let i = -3; i <= 3; i++) zebra.add(x + side * 10 + i * 1.12, 0.029, z, 0, 0.62, 0.025, roadSize - 1.4, '#f2ead7')
      tactile.add(x + side * 15, 0.064, z + side * 10, 0, 2.7, 0.02, 0.85, '#c98d53')
      tactile.add(x + side * 10, 0.064, z - side * 15, 0, 0.85, 0.02, 2.7, '#c98d53')
      for (let i = 0; i < 2; i++) {
        const a = side * (7.5 + i)
        solids.circle(x + side * 15, z + a, 0.15)
        solids.circle(x + a, z - side * 15, 0.15)
        bollards.add(x + side * 15, 0.48, z + a, 0, 1, 1, 1, '#e8e1d0')
        bollards.add(x + a, 0.48, z - side * 15, 0, 1, 1, 1, '#e8e1d0')
        bollardBands.add(x + side * 15, 0.63, z + a, 0, 1, 1, 1, '#d49b50')
        bollardBands.add(x + a, 0.63, z - side * 15, 0, 1, 1, 1, '#d49b50')
      }
    }
  }

  const body = new Batch(unitBox, makeWallMaterial(false))
  const brickBody = new Batch(unitBox, makeWallMaterial(true))
  const ledges = makeBatch(unitBox, 0.82)
  const trims = makeBatch(unitBox, 0.72)
  const recesses = makeBatch(unitBox, 0.95)
  const panes = new Batch(unitBox, makeWindowMaterial())
  const shopPanes = new Batch(unitBox, makeShopInterior())
  const frames = makeBatch(unitBox, 0.72)
  const sills = makeBatch(unitBox, 0.84)
  const doors = makeBatch(unitBox, 0.6)
  const awnings = makeBatch(unitBox, 0.78)
  const awningStripes = makeBatch(unitBox, 0.78)
  const balconyDecks = makeBatch(unitBox, 0.72)
  const balconyRails = makeBatch(unitBox, 0.62, 0.12)
  const roofUnits = makeBatch(unitBox, 0.84)
  const roofPitched = makeBatch(new THREE.ConeGeometry(0.5, 1, 4), 0.88)
  const tanks = makeBatch(new THREE.CylinderGeometry(0.45, 0.5, 1, 10), 0.83)
  const shutters = makeBatch(unitBox, 0.76)
  const flowerBoxes = makeBatch(unitBox, 0.84)
  const flowers = makeBatch(new THREE.SphereGeometry(1, 7, 5), 0.88)
  const thresholds = makeBatch(unitBox, 0.85)
  const coolingUnits = makeBatch(unitBox, 0.7, 0.22)
  const facadeColors = ['#f2ddc0', '#f0a890', '#bfe0d2', '#f3d38a', '#9fd0cf', '#f6c1bd', '#ece7da', '#b9cfe6', '#d9b8d8', '#e8b27c', '#cfe3b4']
  const brickColors = ['#b8664a', '#c98a62', '#9c5a4c', '#d0b08c']
  const frameColors = ['#f1e7d6', '#e7d7bd', '#e4e6d9', '#f4e3c9']
  const shadeColors = ['#c76550', '#d69d55', '#32766f', '#ede0c5', '#bd5d48']
  const shopNames = ['CAFE CUBANO', 'HOTEL SOL', 'MARKET', 'DELI 24', 'LIDO SURF', 'PASTRY', 'PHARMACY', 'VINYL', 'TACOS', 'BARBER', 'FLORIST', 'BOOKS', 'GELATO', 'CAMERA', 'PAWN', 'SUSHI']
  const signColors = ['#1e555b', '#a84838', '#b27b32', '#304b62', '#654b42', '#286a65']
  const signCache = new Map<string, THREE.MeshBasicMaterial>()
  const signGeo = new THREE.PlaneGeometry(1, 1)
  function signMaterial(label: string, color: string) {
    const key = label + color
    const old = signCache.get(key)
    if (old) return old
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 72
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 320, 72)
      ctx.fillStyle = '#fff0d4'
      ctx.font = 'bold 38px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, 160, 37)
      ctx.fillStyle = '#d7bc82'
      ctx.fillRect(0, 4, 320, 3)
      ctx.fillRect(0, 65, 320, 3)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 2
    const result = new THREE.MeshBasicMaterial({ map: texture, color: '#ffffff' })
    result.color.multiplyScalar(1.2) // enseigne éclairée
    signCache.set(key, result)
    return result
  }

  const buildingColliders: THREE.Box3[] = []
  function building(x: number, z: number, w: number, h: number, d: number, yaw: number, id: number) {
    const origin = new THREE.Vector3(x, 0, z)
    const style = id % 6
    const color = facadeColors[id % facadeColors.length]!
    const frame = frameColors[(id * 3 + Math.floor(id / 6)) % frameColors.length]!
    const shop = id % 3 !== 2
    const brick = style === 5 || id % 11 === 3
    const walls = brick ? brickBody : body
    const wallColor = brick ? brickColors[id % brickColors.length]! : color
    const hasSetback = style === 1 || style === 4
    const setbackHeight = hasSetback ? 2.6 : 0
    const mainHeight = h - setbackHeight
    walls.add(x, mainHeight / 2, z, yaw, w, mainHeight, d, wallColor)
    if (hasSetback) walls.add(x, mainHeight + setbackHeight / 2, z, yaw, w * 0.78, setbackHeight, d * 0.78, wallColor)
    placed(ledges, origin, 0, 0.35, 0, yaw, w + 0.16, 0.7, d + 0.16, '#8d8579') // soubassement
    buildingColliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, h / 2, z), new THREE.Vector3(w, h, d)))
    placed(ledges, origin, 0, style % 2 ? 3.35 : 3.65, 0, yaw, w + 0.4, 0.24, d + 0.4, '#c4ad88')
    placed(ledges, origin, 0, h - 0.35, 0, yaw, hasSetback ? w * 0.82 + 0.42 : w + 0.65, 0.46, hasSetback ? d * 0.82 + 0.42 : d + 0.65, '#f0dfc1')
    placed(ledges, origin, 0, h + 0.04, 0, yaw, hasSetback ? w * 0.82 + 0.68 : w + 0.9, 0.2, hasSetback ? d * 0.82 + 0.68 : d + 0.9, style % 2 ? '#d9c39d' : '#b7634c')
    const floors = Math.floor((h - 4) / 3.2)
    for (let floor = 1; floor < floors; floor++) placed(ledges, origin, 0, 3.55 + floor * 3.2, 0, yaw, w + 0.12, 0.1, d + 0.12, frame)

    const columns = Math.max(3, Math.floor(w / (style % 3 === 0 ? 3.4 : style % 3 === 1 ? 4.2 : 3.8)))
    const gap = w / (columns + 1)
    for (let floor = 0; floor < floors; floor++) {
      const wy = 5.75 + floor * 3.1
      if (wy + 1.1 >= h - 0.65 || (hasSetback && wy + 1.1 >= mainHeight - 0.25)) continue
      for (let col = 0; col < columns; col++) {
        const lx = -w / 2 + gap * (col + 1)
        const ww = Math.min(style % 3 === 0 ? 1.3 : style % 3 === 1 ? 1.8 : 1.55, gap * (style % 3 === 2 ? 0.72 : 0.64))
        const wh = (floor === 0 ? 1.8 : 1.78) * (style % 2 === 0 ? 0.9 : 1.08)
        const zf = d / 2
        placed(recesses, origin, lx, wy, zf + 0.035, yaw, ww + 0.4, wh + 0.38, 0.12, '#5b5e58')
        placed(panes, origin, lx, wy, zf + 0.11, yaw, ww, wh, 0.045, (id + col + floor) % 4 === 0 ? '#718b8a' : (id + col) % 3 === 0 ? '#8da5a2' : '#a6b9b0')
        placed(frames, origin, lx, wy + wh / 2 + 0.08, zf + 0.14, yaw, ww + 0.2, 0.12, 0.13, frame)
        placed(frames, origin, lx, wy - wh / 2 - 0.08, zf + 0.14, yaw, ww + 0.2, 0.12, 0.13, frame)
        placed(frames, origin, lx - ww / 2 - 0.06, wy, zf + 0.14, yaw, 0.12, wh + 0.2, 0.13, frame)
        placed(frames, origin, lx + ww / 2 + 0.06, wy, zf + 0.14, yaw, 0.12, wh + 0.2, 0.13, frame)
        placed(frames, origin, lx, wy, zf + 0.17, yaw, 0.05, wh, 0.06, '#d7d0bc')
        placed(frames, origin, lx, wy + wh * 0.18, zf + 0.165, yaw, ww, 0.04, 0.05, '#d7d0bc')
        placed(frames, origin, lx, wy + wh / 2 + 0.2, zf + 0.2, yaw, ww + 0.42, 0.1, 0.28, frame)
        placed(sills, origin, lx, wy - wh / 2 - 0.18, zf + 0.25, yaw, ww + 0.4, 0.14, 0.4, '#e6d5b9')
        if ((id + col) % 3 === 0) {
          for (const side of [-1, 1]) {
            const shutterX = lx + side * (ww / 2 + 0.2)
            for (let slat = 0; slat < 5; slat++) placed(shutters, origin, shutterX, wy - wh * 0.42 + slat * wh * 0.21, zf + 0.22, yaw, 0.34, 0.075, 0.14, id % 2 ? '#9a654d' : '#668176')
            placed(shutters, origin, shutterX, wy, zf + 0.23, yaw, 0.07, wh + 0.12, 0.16, frame)
          }
        }
        if (floor > 0 && style % 3 === 2 && (col + floor) % 3 === 0) {
          placed(flowerBoxes, origin, lx, wy - wh / 2 - 0.37, zf + 0.36, yaw, ww + 0.2, 0.22, 0.42, '#876c4d')
          const flowerPos = at(origin, lx, wy - wh / 2 - 0.2, zf + 0.38, yaw)
          flowers.add(flowerPos.x - 0.28, flowerPos.y, flowerPos.z, 0, 0.11, 0.1, 0.11, '#d58a70')
          flowers.add(flowerPos.x, flowerPos.y + 0.04, flowerPos.z, 0, 0.12, 0.12, 0.12, '#e2c06f')
          flowers.add(flowerPos.x + 0.28, flowerPos.y, flowerPos.z, 0, 0.11, 0.1, 0.11, '#c27461')
        }
        if (floor > 0 && (style === 1 || style === 3) && (col + floor + style) % 3 !== 0) {
          placed(balconyDecks, origin, lx, wy - wh / 2 - 0.3, zf + 0.58, yaw, ww + 0.75, 0.14, 1.05, '#e5d7c1')
          placed(balconyRails, origin, lx, wy - wh / 2 + 0.04, zf + 1.05, yaw, ww + 0.75, 0.07, 0.08, '#f3e8d5')
          for (let post = 0; post < 5; post++) {
            const px = lx - (ww + 0.65) / 2 + post * (ww + 0.65) / 4
            placed(balconyRails, origin, px, wy - wh / 2 - 0.29, zf + 1.05, yaw, 0.05, 0.64, 0.07, '#eaddc7')
          }
        }
      }
    }


    const detailFace = (frontage: number, depth: number, faceYaw: number) => {
      const faceColumns = Math.max(2, Math.floor(frontage / 4.2))
      const faceGap = frontage / (faceColumns + 1)
      for (let col = 0; col < faceColumns; col++) {
        const lx = -frontage / 2 + faceGap * (col + 1)
        const entrance = col === (id % faceColumns)
        const gw = Math.min(entrance ? 1.2 : 1.9, faceGap * 0.7), gh = entrance ? 2.7 : 1.7, gy = entrance ? 1.4 : 2
        placed(entrance ? doors : panes, origin, lx, gy, depth / 2 + 0.1, faceYaw, gw, gh, 0.08, entrance ? ['#35585b', '#6b3f34', '#2f3f5c'][id % 3]! : '#8da5a2')
        placed(frames, origin, lx, gy + gh / 2 + 0.07, depth / 2 + 0.13, faceYaw, gw + 0.2, 0.14, 0.14, frame)
        for (const side of [-1, 1]) placed(frames, origin, lx + side * (gw / 2 + 0.05), gy, depth / 2 + 0.13, faceYaw, 0.1, gh, 0.12, frame)
        if (entrance) placed(awnings, origin, lx, gy + gh / 2 + 0.35, depth / 2 + 0.45, faceYaw, gw + 0.9, 0.12, 0.9, shadeColors[(id + 2) % shadeColors.length]!)
      }
      for (let floor = 0; floor < floors; floor++) {
        const wy = 5.75 + floor * 3.1
        if (wy + 1.1 >= h - 0.65 || (hasSetback && wy + 1.1 >= mainHeight - 0.25)) continue
        for (let col = 0; col < faceColumns; col++) {
          const lx = -frontage / 2 + faceGap * (col + 1)
          const ww = Math.min(1.5, faceGap * 0.62)
          const wh = 1.72
          const wallZ = depth / 2
          placed(recesses, origin, lx, wy, wallZ + 0.035, faceYaw, ww + 0.34, wh + 0.32, 0.1, '#5b5e58')
          placed(panes, origin, lx, wy, wallZ + 0.1, faceYaw, ww, wh, 0.045, col % 2 ? '#819a91' : '#a1b9ad')
          placed(frames, origin, lx, wy + wh / 2 + 0.07, wallZ + 0.13, faceYaw, ww + 0.16, 0.1, 0.12, frame)
          placed(frames, origin, lx, wy - wh / 2 - 0.07, wallZ + 0.13, faceYaw, ww + 0.16, 0.1, 0.12, frame)
          placed(frames, origin, lx - ww / 2 - 0.05, wy, wallZ + 0.13, faceYaw, 0.1, wh + 0.18, 0.12, frame)
          placed(frames, origin, lx + ww / 2 + 0.05, wy, wallZ + 0.13, faceYaw, 0.1, wh + 0.18, 0.12, frame)
          if (floor > 0 && (id + col + floor) % 5 === 0) placed(coolingUnits, origin, lx + ww / 2 + 0.5, wy - wh / 2 - 0.22, wallZ + 0.27, faceYaw, 0.68, 0.42, 0.36, '#b8b2a1')
          if ((id + col + floor) % 4 === 0) {
            placed(shutters, origin, lx - ww / 2 - 0.16, wy, wallZ + 0.19, faceYaw, 0.24, wh, 0.13, '#8a634c')
            placed(shutters, origin, lx + ww / 2 + 0.16, wy, wallZ + 0.19, faceYaw, 0.24, wh, 0.13, '#8a634c')
          }
        }
      }
    }
    detailFace(w, d, yaw + Math.PI)
    detailFace(d, w, yaw + Math.PI / 2)
    detailFace(d, w, yaw - Math.PI / 2)
    if (shop) placed(thresholds, origin, 0, 0.13, d / 2 + 0.22, yaw, w * 0.72, 0.16, 0.68, '#b9aa91')
    if (shop) {
      const count = Math.max(2, Math.floor(w / 4))
      const spacing = w / (count + 1)
      for (let col = 0; col < count; col++) {
        const lx = -w / 2 + spacing * (col + 1)
        if (col === Math.floor(count / 2)) {
          placed(doors, origin, lx, 1.65, d / 2 + 0.13, yaw, 1.05, 3.25, 0.12, '#35585b')
          placed(trims, origin, lx + 0.33, 1.6, d / 2 + 0.22, yaw, 0.05, 0.32, 0.04, '#d8b979')
          placed(panes, origin, lx, 2.1, d / 2 + 0.2, yaw, 0.72, 1.5, 0.03, '#c8d8d8')
          placed(trims, origin, lx, 0.42, d / 2 + 0.2, yaw, 0.95, 0.5, 0.04, '#c2a668')
          for (const side of [-1, 1]) placed(frames, origin, lx + side * 0.6, 1.7, d / 2 + 0.17, yaw, 0.13, 3.45, 0.16, frame)
        } else {
          placed(shopPanes, origin, lx, 1.9, d / 2 + 0.12, yaw, Math.min(2.5, spacing * 0.8), 2.75, 0.08, '#628682')
          const sw = Math.min(2.5, spacing * 0.8)
          for (const side of [-1, 0, 1]) placed(frames, origin, lx + side * sw / 2, 1.9, d / 2 + 0.18, yaw, 0.08, 2.8, 0.1, '#33393b')
          for (const y of [0.52, 2.72, 3.28]) placed(frames, origin, lx, y, d / 2 + 0.18, yaw, sw + 0.08, 0.08, 0.1, '#33393b')
          placed(trims, origin, lx, 0.26, d / 2 + 0.14, yaw, sw + 0.1, 0.5, 0.14, '#6f675c')
        }
      }
      const aw = w * (id % 2 === 0 ? 0.84 : 0.68)
      placed(awnings, origin, 0, 3.45, d / 2 + 0.62, yaw, aw, 0.18, 1.2, shadeColors[id % shadeColors.length]!)
      const stripes = id % 2 === 0 ? Math.max(5, Math.floor(aw / 0.9)) : 0
      for (let n = 0; n < stripes; n++) {
        placed(awningStripes, origin, -aw / 2 + (n + 0.5) * aw / stripes, 3.48, d / 2 + 0.64, yaw, aw / stripes * 0.3, 0.2, 1.2, n % 2 ? '#f0dfc4' : shadeColors[id % shadeColors.length]!)
      }
      const sign = new THREE.Mesh(signGeo, signMaterial(shopNames[(id * 5) % shopNames.length]!, signColors[id % signColors.length]!))
      sign.position.copy(at(origin, 0, 4.08, d / 2 + 0.2, yaw))
      sign.rotation.y = yaw
      sign.scale.set(Math.min(w * 0.64, 7.2), 0.58, 1)
      scene.add(sign)
      for (const side of [-1, 1]) placed(trims, origin, side * (w / 2 - 0.22), 2, d / 2 + 0.12, yaw, 0.42, 4, 0.34, frame)
    }

    if (!shop) {
      placed(doors, origin, 0, 1.55, d / 2 + 0.13, yaw, 2, 3, 0.12, '#2f4a52')
      placed(frames, origin, 0, 1.55, d / 2 + 0.2, yaw, 0.08, 3, 0.06, '#d8b979')
      placed(awnings, origin, 0, 3.3, d / 2 + 0.75, yaw, 3.4, 0.2, 1.5, frame)
      for (const side of [-1, 1]) placed(panes, origin, side * Math.min(w * 0.3, 4), 1.95, d / 2 + 0.1, yaw, 2.2, 1.9, 0.08, '#8da5a2')
    }

    if (style === 2 || style === 5) {
      const finCount = Math.max(2, Math.floor(w / 5))
      for (let i = 0; i < finCount; i++) placed(trims, origin, -w / 2 + (i + 0.5) * w / finCount, h * 0.55, d / 2 + 0.08, yaw, 0.18, h * 0.72, 0.2, frame)
    }
    if (id % 6 === 1) roofPitched.add(x, h + 0.68, z, yaw + Math.PI / 4, w * 1.28, 1.55, d * 1.24, '#b9654d')
    else roofUnits.add(x, h + 0.38, z, yaw, w * (hasSetback ? 0.26 : 0.34), 0.72, d * (hasSetback ? 0.28 : 0.36), style % 2 ? '#b6ad98' : '#a99d87')
    const tank = at(origin, w * 0.28, h + 1.05, -d * 0.2, yaw)
    tanks.add(tank.x, tank.y, tank.z, yaw, 1.1, 1.7, 1.1, '#8b8677')
  }

  let id = 0
  for (const cx of [-135, -45, 45, 135]) for (const cz of [-5.5, 75.5, 156.5]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = cx + sx * (18 + random() * 2)
      const z = cz + sz * (18 + random() * 2)
      building(x, z, 14 + random() * 7, 12 + random() * 17, 14 + random() * 7, sz > 0 ? 0 : Math.PI, id)
      id++
    }
  }

  const skyline = makeBatch(unitBox, 0.94)
  const skylineWindows = makeBatch(unitBox, 0.42, 0.06, false)
  for (let i = 0; i < 54; i++) {
    const x = -330 + Math.floor(i / 2) * 25
    const z = i % 2 === 0 ? 270 + random() * 110 : 330 + random() * 130
    const w = 13 + random() * 13
    const h = 14 + random() * 42
    const d = 12 + random() * 12
    skyline.add(x, h / 2, z, 0, w, h, d, ['#b2c2bd', '#b9c9c5', '#c3c4b8', '#aebfbd'][i % 4]!)
    if (i % 3 === 0) for (let f = 0; f < Math.floor(h / 4); f++) skylineWindows.add(x, 2.5 + f * 4, z - d / 2 - 0.08, 0, w * 0.56, 0.42, 0.06, '#93aaa6')
  }

  const palmTrunks = makeBatch(makePalmTrunkGeometry(), 0.9)
  const palmLeaves = new Batch(veg.palm.geometry, veg.palm.material)
  const coconuts = makeBatch(new THREE.SphereGeometry(0.17, 8, 6), 0.8)
  const treeTrunks = makeBatch(new THREE.CylinderGeometry(0.28, 0.42, 4.2, 8), 0.92)
  const treeCanopy = new Batch(veg.canopy.geometry, veg.canopy.material)
  const treeCanopyBroad = new Batch(veg.canopyBroad.geometry, veg.canopyBroad.material)
  const palms: Array<[number, number, number]> = []
  for (let x = -350; x <= 350; x += 34) palms.push([x, -100, 0.9 + random() * 0.3])
  for (let z = -40; z <= 190; z += 48) if (!zs.some((cross) => Math.abs(z - cross) < 14)) for (const x of [-14, 14]) palms.push([x, z, 0.82 + random() * 0.25])
  for (const cx of [-135, -45, 45, 135]) for (const cz of [-5.5, 75.5, 156.5]) for (const [dx, dz] of [[-3.4, -23], [3.4, -14], [-3.4, 15], [3.4, 24]] as const) palms.push([cx + dx, cz + dz, 0.7 + random() * 0.35])
  for (const [x, z, s] of palms) {
    const yaw = random() * Math.PI * 2
    const tall = random() < 0.35 ? 1.4 : 0.85 + random() * 0.3 // silhouettes variées
    palmTrunks.add(x, 3.5 * s * tall, z, yaw, s, s * tall, s, tall > 1.2 ? '#b3a48c' : '#8a6a4e')
    solids.circle(x, z, 0.36 * s)
    const crown = new THREE.Vector3(x + Math.cos(yaw) * PALM_BEND * s, 7 * s * tall, z - Math.sin(yaw) * PALM_BEND * s)
    for (let i = 0; i < 17; i++) {
      const tilt = [0.8, 0.35, -0.1, -0.45][i % 4]! + (random() - 0.5) * 0.25
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + tilt, yaw + i * 2.39996, (random() - 0.5) * 0.4, 'YXZ'))
      const size = s * (0.65 + random() * 0.25)
      palmLeaves.addQuaternion(crown.x, crown.y, crown.z, q, size, size, size, i % 4 === 3 ? '#c9b46a' : ['#d8f0c0', '#ffffff', '#c4dca0'][i % 3]!)
    }
    for (let i = 0; i < 4; i++) coconuts.add(crown.x + Math.cos(i * 1.6) * 0.22, crown.y - 0.25, crown.z + Math.sin(i * 1.6) * 0.22, 0, s, s * 1.2, s, i % 2 ? '#7a6a2e' : '#8f7f38')
  }

  const treeSites: Array<[number, number]> = []
  for (const x of [-14, 14]) for (let z = -25; z <= 185; z += 34) if (!zs.some((cross) => Math.abs(z - cross) < 12)) treeSites.push([x, z])
  for (const z of zs) for (const side of [-1, 1]) for (let x = -190; x <= 190; x += 48) if (!xs.some((cross) => Math.abs(x - cross) < 14)) treeSites.push([x, z + side * 15])
  for (const [x, z] of treeSites) {
    const s = 0.8 + random() * 0.38
    treeTrunks.add(x, 2.1 * s, z, 0, s * 0.85, s, s * 0.85, '#6b5038')
    solids.circle(x, z, 0.38 * s)
    const species = Math.floor(random() * 3)
    const crown = species === 1 ? treeCanopyBroad : treeCanopy
    const tints = [['#e6f2d2', '#c8dcae'], ['#d2e8c8', '#b4cfa0'], ['#f4f0bc', '#dcd494']][species]!
    const spread = species === 2 ? 1.25 : 1, lift = species === 1 ? 0.5 : 0
    for (let i = 0; i < 3; i++) { // branches maîtresses
      const angle = i * 2.1 + random()
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.65, angle, 0, 'YXZ'))
      treeTrunks.addQuaternion(x + Math.sin(angle) * 0.55 * s, 4 * s, z + Math.cos(angle) * 0.55 * s, q, 0.3 * s, 0.45 * s, 0.3 * s, '#6b5038')
    }
    crown.add(x, (4.9 + lift) * s, z, random() * 6, 1.9 * s * spread, 1.7 * s, 1.9 * s * spread, tints[0]!)
    for (let i = 0; i < 4; i++) {
      const angle = i * 1.57 + random(), reach = (1.05 + random() * 0.5) * s * spread, size = (1.05 + random() * 0.4) * s
      crown.add(x + Math.sin(angle) * reach, (4.2 + random() * 0.9 + lift) * s, z + Math.cos(angle) * reach, random() * 6, size, size * 0.85, size, tints[i % 2]!)
    }
  }

  const lampPosts = new Batch(streetLamp(), furnitureMaterial())
  const lamp = (x: number, z: number, yaw: number) => {
    lampPosts.add(x, 0, z, yaw, 1, 1, 1)
    solids.circle(x, z, 0.22)
  }
  // la crosse pointe vers la chaussée ; côtés alternés
  for (const x of xs) for (let z = -31, i = 0; z <= 190; z += 27) if (!zs.some((cross) => Math.abs(z - cross) < 13)) { const side = i++ % 2 ? 1 : -1; lamp(x + side * 12.4, z, side > 0 ? Math.PI : 0) }
  for (const z of zs.slice(0, 3)) for (let x = -197, i = 0; x <= 200; x += 31) if (!xs.some((cross) => Math.abs(x - cross) < 13)) { const side = i++ % 2 ? 1 : -1; lamp(x, z + side * 12.4, side > 0 ? Math.PI / 2 : -Math.PI / 2) }
  for (const x of xs) for (const z of zs) solids.circle(x + 9.5, z + 9.5, 0.14) // feux tricolores

  const furniture = furnitureMaterial()
  const benches = new Batch(bench(), furniture)
  const bins = new Batch(bin(), furniture)
  const planters = makeBatch(unitBox, 0.88)
  const shrubs = new Batch(veg.bush.geometry, veg.bush.material)
  for (let x = -225; x <= 225; x += 50) {
    benches.add(x, 0, -68, Math.PI, 1, 1, 1)
    solids.box(x, -68, 1, 0.35)
    bins.add(x, 0, -65, 0, 1, 1, 1)
    solids.circle(x, -65, 0.32)
    for (const side of [-1, 1]) {
      planters.add(x + side * 22, 0.42, -61, 0, 2.1, 0.82, 1.3, '#b8a98c')
      shrubs.add(x + side * 22, 1.25, -61, side, 1.1, 0.85, 0.75, '#d4ecc0')
      solids.box(x + side * 22, -61, 1.05, 0.65)
    }
  }

  const signPosts = makeBatch(new THREE.CylinderGeometry(0.055, 0.08, 3.3, 7), 0.56, 0.42)
  const streetSigns = makeBatch(unitBox, 0.52, 0.18)
  for (const x of xs) {
    solids.circle(x + 13, 48, 0.1)
    signPosts.add(x + 13, 1.65, 48, 0, 1, 1, 1, '#344a4c')
    streetSigns.add(x + 13, 3, 48, 0, 2.2, 0.38, 0.1, '#276c69')
      const signCanvas = document.createElement('canvas')
      signCanvas.width = 256
      signCanvas.height = 64
      const signContext = signCanvas.getContext('2d')
      if (signContext) {
        signContext.fillStyle = '#276c69'
        signContext.fillRect(0, 0, 256, 64)
        signContext.strokeStyle = '#e8d8b7'
        signContext.lineWidth = 3
        signContext.strokeRect(4, 4, 248, 56)
        signContext.fillStyle = '#fff0d4'
        signContext.font = 'bold 25px Georgia, serif'
        signContext.textAlign = 'center'
        signContext.textBaseline = 'middle'
        signContext.fillText(['PALM AVE', 'OCEAN DR', 'LIDO WAY', 'SUNSET ST', 'HARBOR RD'][xs.indexOf(x)]!, 128, 33)
      }
      const signTexture = new THREE.CanvasTexture(signCanvas)
      signTexture.colorSpace = THREE.SRGBColorSpace
      const signFace = new THREE.Mesh(signGeo, new THREE.MeshBasicMaterial({ map: signTexture, toneMapped: false }))
      signFace.position.set(x + 13, 3, 48.06)
      signFace.scale.set(2.18, 0.36, 1)
      scene.add(signFace)
  }


  const fencePosts = makeBatch(unitBox, 0.58, 0.48)
  const fenceRails = makeBatch(unitBox, 0.58, 0.48)
  const parkGrass = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshStandardMaterial({ color: '#78906a', roughness: 0.98 }))
  parkGrass.rotation.x = -Math.PI / 2
  parkGrass.position.set(45, -0.01, 75.5)
  parkGrass.receiveShadow = true
  scene.add(parkGrass)
  const parkPath = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 13), new THREE.MeshStandardMaterial({ color: '#c7b99b', roughness: 0.96 }))
  parkPath.rotation.x = -Math.PI / 2
  parkPath.position.set(45, 0.005, 75.5)
  scene.add(parkPath)
  for (let i = 0; i <= 8; i++) {
    fencePosts.add(37 + i * 2, 0.65, 67.5, 0, 0.12, 1.3, 0.12, '#40534e')
    fencePosts.add(37 + i * 2, 0.65, 83.5, 0, 0.12, 1.3, 0.12, '#40534e')
    fencePosts.add(37, 0.65, 67.5 + i * 2, 0, 0.12, 1.3, 0.12, '#40534e')
    fencePosts.add(53, 0.65, 67.5 + i * 2, 0, 0.12, 1.3, 0.12, '#40534e')
    if (i < 8) {
      fenceRails.add(38 + i * 2, 0.4, 83.5, 0, 2, 0.08, 0.08, '#40534e')
      if (i < 3 || i > 4) fenceRails.add(38 + i * 2, 0.4, 67.5, 0, 2, 0.08, 0.08, '#40534e')
      fenceRails.add(37, 0.4, 68.5 + i * 2, 0, 0.08, 0.08, 2, '#40534e')
      fenceRails.add(53, 0.4, 68.5 + i * 2, 0, 0.08, 0.08, 2, '#40534e')
    }
  }
  for (const y of [0.4, 0.93]) {
    fenceRails.add(45, y, 83.5, 0, 16, 0.08, 0.08, '#40534e')
    fenceRails.add(40, y, 67.5, 0, 6, 0.08, 0.08, '#40534e')
    fenceRails.add(50, y, 67.5, 0, 6, 0.08, 0.08, '#40534e')
    fenceRails.add(37, y, 75.5, 0, 0.08, 0.08, 16, '#40534e')
    fenceRails.add(53, y, 75.5, 0, 0.08, 0.08, 16, '#40534e')
  }
  treeTrunks.add(45, 2.2, 77.8, 0, 0.72, 0.72, 0.72, '#76573b')
  treeCanopy.add(45, 4.5, 77.8, 0, 2.5, 2.3, 2.5, '#d8ecc4')
  solids.circle(45, 77.8, 0.35)
  benches.add(41.5, 0, 73.5, Math.PI, 1, 1, 1)
  solids.box(41.5, 73.5, 1, 0.35)
  for (const [x, z, hx, hz] of [[45, 83.5, 8, 0.1], [40, 67.5, 3, 0.1], [50, 67.5, 3, 0.1], [37, 75.5, 0.1, 8], [53, 75.5, 0.1, 8]] as const) solids.box(x, z, hx, hz)
  const shelterSteel = new THREE.MeshStandardMaterial({ color: '#3e5a5a', roughness: 0.5, metalness: 0.42 })
  const shelterGlass = new THREE.MeshStandardMaterial({ color: '#9fc7c4', roughness: 0.18, transparent: true, opacity: 0.48 })
  function shelter(x: number, z: number) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 2.4), shelterSteel)
    roof.position.y = 3.1
    group.add(roof)
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3, 0.12), shelterSteel)
      post.position.set(side * 2.55, 1.5, -0.8)
      group.add(post)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.45, 1.85), shelterGlass)
      panel.position.set(side * 2.48, 1.55, 0.2)
      group.add(panel)
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.48), new THREE.MeshStandardMaterial({ color: '#956e4c', roughness: 0.8 }))
    bench.position.set(0, 0.7, -0.1)
    group.add(bench)
    const glassBack = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.45, 0.05), shelterGlass)
    glassBack.position.set(0, 1.55, -0.82)
    const poster = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.08), signMaterial('BUS 7', '#1d4f96'))
    poster.position.set(1.6, 1.6, -0.75)
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.07), shelterSteel)
    backrest.position.set(0, 1.12, -0.36)
    group.add(glassBack, poster, backrest)
    solids.box(x, z - 0.8, 2.6, 0.12)
    solids.box(x, z - 0.1, 1.6, 0.3)
    for (const side of [-1, 1]) solids.box(x + side * 2.5, z + 0.2, 0.1, 0.95)
    group.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true } })
    scene.add(group)
  }
  shelter(-110, -22)
  shelter(110, -22)

  const rocks = makeBatch(new THREE.DodecahedronGeometry(1, 0), 0.98)
  for (let i = 0; i < 72; i++) {
    const size = 0.6 + random() * 1.1
    solids.circle(-390 + i * 11, -128 + Math.sin(i * 1.31) * 3.8, size * 0.85)
    rocks.add(-390 + i * 11, 0.04, -128 + Math.sin(i * 1.31) * 3.8, 0, size, size * 0.45, size, '#ae9a79')
  }

  const batches = [
    laneBatch, zebra, tactile, bollards, bollardBands, body, brickBody, ledges, trims, recesses, panes, shopPanes, frames, sills, doors,
    awnings, awningStripes, balconyDecks, balconyRails, roofUnits, roofPitched, tanks, skyline, skylineWindows,
    coolingUnits,
    palmTrunks, palmLeaves, coconuts, treeTrunks, treeCanopy, treeCanopyBroad, lampPosts, benches, bins,
    planters, shrubs, signPosts, streetSigns, rocks, shutters, flowerBoxes, flowers, thresholds, fencePosts, fenceRails,
  ]
  batches.forEach((batch) => batch.flush(scene))
  const updateDecor = decorate(scene, buildingColliders, veg, solids)
  for (const b of buildingColliders) solids.box((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, (b.max.x - b.min.x) / 2, (b.max.z - b.min.z) / 2)
  const root = new THREE.Group()
  root.name = 'procedural-coastal-district'
  // ciel, lumières et sol de fond restent affichés quand le quartier est masqué (mode OSM)
  for (const child of [...scene.children]) if (!existing.has(child) && child !== sky && child !== ground && child !== sun.target && !(child instanceof THREE.Light)) {
    scene.remove(child)
    root.add(child)
  }
  scene.add(root)
  // Les ombres suivent le joueur (pas de 4 m pour éviter le scintillement).
  const follow = (position: THREE.Vector3) => {
    updateDecor(position)
    sun.target.position.set(Math.round(position.x / 4) * 4, 0, Math.round(position.z / 4) * 4)
    sun.position.copy(sun.target.position).addScaledVector(sunVector, 120)
  }
  return { root, sky, colliders: buildingColliders, solids, follow, update: (dt: number) => { waterTime.value += dt } }
}












