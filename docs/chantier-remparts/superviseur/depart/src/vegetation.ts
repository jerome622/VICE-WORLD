import * as THREE from 'three'

// Végétation en « cartes » découpées : feuilles peintes sur une texture transparente. Peu de triangles.
let seed = 5521
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, width: number, light: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  for (const side of [-1, 1]) { // deux moitiés de tons différents : nervure et pli
    const v = light + side * 14
    ctx.fillStyle = `rgb(${v - 18},${v + 12},${v - 45})`
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(length * 0.4, side * width, length, 0)
    ctx.closePath()
    ctx.fill()
  }
  ctx.strokeStyle = 'rgba(235,245,170,0.45)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(length * 0.85, 0); ctx.stroke()
  ctx.restore()
}

// Rameau : tige et feuilles, éventuellement des fleurs blanches (teintées par l'instance).
const sprig = (leaves: number, size: number, flowers: boolean) => canvasTexture(256, 256, (ctx) => {
  ctx.strokeStyle = '#5a4a30'
  ctx.lineWidth = 3
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(i * 0.9) * 80, 128 + Math.sin(i * 0.9) * 80); ctx.stroke()
  }
  for (let i = 0; i < leaves; i++) {
    const a = random() * Math.PI * 2, d = Math.sqrt(random()) * (118 - size)
    leaf(ctx, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, a + random() - 0.5, size * (0.7 + random() * 0.6), size * 0.42, 100 + random() * 90)
  }
  if (flowers) for (let i = 0; i < 38; i++) {
    const a = random() * Math.PI * 2, d = Math.sqrt(random()) * 100, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d
    ctx.fillStyle = '#fff4f6'
    for (let p = 0; p < 5; p++) { ctx.beginPath(); ctx.arc(x + Math.cos(p * 1.26) * 6, y + Math.sin(p * 1.26) * 6, 5.5, 0, 7); ctx.fill() }
    ctx.fillStyle = '#f2c53d'
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill()
  }
})

// Matériau découpé, éclairé pareil des deux côtés pour éviter les faces noires.
function cutout(map: THREE.Texture, color = '#ffffff') {
  const material = new THREE.MeshStandardMaterial({ map, color, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.75 })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  material.customProgramCacheKey = () => 'vice-foliage'
  return material
}

function build(positions: number[], normals: number[], uvs: number[]) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geometry
}

// Cartes réparties dans une boule de rayon 1, normales vers l'extérieur et le haut.
function cluster(cards: number, size: number) {
  const positions: number[] = [], normals: number[] = [], uvs: number[] = []
  const up = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < cards; i++) {
    const y = 1 - 2 * (i + 0.5) / cards, ring = Math.sqrt(1 - y * y), angle = i * 2.39996
    const centre = new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(0.45 + random() * 0.45)
    const facing = centre.clone().normalize().add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5)).normalize()
    const a = new THREE.Vector3().crossVectors(facing, up).normalize().applyAxisAngle(facing, random() * 6.28).multiplyScalar(size * (0.75 + random() * 0.5))
    const b = new THREE.Vector3().crossVectors(facing, a)
    const normal = centre.clone().normalize().add(up).normalize()
    const corner = (u: number, v: number) => {
      positions.push(...centre.clone().addScaledVector(a, u * 2 - 1).addScaledVector(b, v * 2 - 1).toArray())
      normals.push(normal.x, normal.y, normal.z)
      uvs.push(u, v)
    }
    corner(0, 0); corner(1, 0); corner(1, 1); corner(0, 0); corner(1, 1); corner(0, 1)
  }
  return build(positions, normals, uvs)
}

// Ruban arqué texturé (palme ou grande feuille) : part de l'origine vers +Y puis retombe vers -Z.
function arched(length: number, width: number, droop: number, fold: number) {
  const positions: number[] = [], normals: number[] = [], uvs: number[] = []
  const point = (t: number, side: number) => new THREE.Vector3(side * width / 2, t * length - Math.abs(side) * 0.04, -droop * t * t - Math.abs(side) * fold * width)
  const push = (t: number, side: number) => {
    positions.push(...point(t, side).toArray())
    normals.push(side * 0.35, 0.35, 0.87)
    uvs.push((side + 1) / 2, t)
  }
  for (let i = 0; i < 8; i++) for (const [s0, s1] of [[-1, 0], [0, 1]] as const) {
    const t0 = i / 8, t1 = (i + 1) / 8
    push(t0, s0); push(t0, s1); push(t1, s1); push(t0, s0); push(t1, s1); push(t1, s0)
  }
  return build(positions, normals, uvs)
}

const frondTexture = () => canvasTexture(256, 512, (ctx) => {
  for (let i = 0; i < 46; i++) {
    const t = i / 46, y = 506 - t * 495, reach = 30 + Math.sin(Math.PI * (t * 0.85 + 0.08)) * 100
    for (const side of [-1, 1]) leaf(ctx, 128, y, side > 0 ? -0.75 - t * 0.5 : -2.39 + t * 0.5, reach * (0.85 + random() * 0.3), 9, 108 + random() * 70)
  }
  ctx.strokeStyle = '#8f9440'
  ctx.lineWidth = 5
  ctx.beginPath(); ctx.moveTo(128, 512); ctx.lineTo(128, 12); ctx.stroke()
})

const broadTexture = () => canvasTexture(128, 256, (ctx) => {
  ctx.translate(64, 252)
  ctx.rotate(-Math.PI / 2)
  leaf(ctx, 0, 0, 0, 246, 112, 120)
  ctx.strokeStyle = 'rgba(30,60,20,0.45)'
  ctx.lineWidth = 2
  for (let i = 1; i < 11; i++) for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(i * 20, 0); ctx.quadraticCurveTo(i * 20 + 14, side * 20, i * 20 + 30, side * 40 * Math.sin(i / 11 * Math.PI)); ctx.stroke()
  }
})

// Touffe d'herbe : brins courbés de hauteurs variées (≈ 25 à 45 cm).
function tuft() {
  const positions: number[] = [], normals: number[] = []
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, r = 0.03 + random() * 0.18, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.14 + random() * 0.3
    const lean = 0.5 + random(), mx = x * (1 + lean * 0.4), mz = z * (1 + lean * 0.4), w = 0.018
    positions.push(x - w, 0, z, x + w, 0, z, mx, h * 0.7, mz, x - w, 0, z, mx, h * 0.7, mz, x * (1 + lean * 1.4), h, z * (1 + lean * 1.4))
    for (let n = 0; n < 6; n++) normals.push(0, 1, 0)
  }
  return build(positions, normals, new Array(positions.length / 3 * 2).fill(0))
}

export function createVegetation() {
  const small = sprig(150, 24, false)
  const large = sprig(60, 44, false)
  return {
    canopy: { geometry: cluster(90, 0.3), material: cutout(small) },
    canopyBroad: { geometry: cluster(60, 0.38), material: cutout(large) },
    bush: { geometry: cluster(42, 0.42), material: cutout(small) },
    hedge: { geometry: cluster(36, 0.45), material: cutout(large) },
    bloom: { geometry: cluster(18, 0.4), material: cutout(sprig(40, 26, true)) },
    palm: { geometry: arched(5.4, 2.5, 2.2, 0.16), material: cutout(frondTexture()) },
    banana: { geometry: arched(1.7, 0.7, 0.9, 0.12), material: cutout(broadTexture()) },
    grass: { geometry: tuft(), material: cutout(small) , blade: new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }) },
  }
}
export type Vegetation = ReturnType<typeof createVegetation>
