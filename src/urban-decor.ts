import * as THREE from 'three'
import { CAR_SPECS, carMaterials, carModelMaterial, carPaint, isCarModelPart, softTint, staticCar, type CarStyle } from './car-model'
import { ROAD_X, ROAD_Z } from './road-network'
import type { Vegetation } from './vegetation'
import type { SolidGrid } from './collision'
import { bench, bin, bollardLight, chair, furnitureMaterial, mailbox, table, umbrella } from './furniture'

// Décor des îlots : sols peints, végétation, parkings, terrasses, détails de chaussée. Tout est instancié.
const UP = new THREE.Vector3(0, 1, 0)
const BLOCK_X = [-135, -45, 45, 135]
const BLOCK_Z = [-5.5, 75.5, 156.5]
const HALF_W = 33
const HALF_D = 28.5

let seed = 9127
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!

type Item = { x: number; y: number; z: number; yaw: number; sx: number; sy: number; sz: number; color: string }
function instances(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, items: Item[], shadows = true) {
  const sectors = new Map<string, Item[]>()
  for (const e of items) {
    const key = parent.type === 'Scene' ? `${Math.floor((e.x + 180) / 180)},${Math.floor((e.z + 46) / 122)}` : ''
    const list = sectors.get(key)
    if (list) list.push(e)
    else sectors.set(key, [e])
  }
  for (const list of sectors.values()) instanceSector(parent, geometry, material, list, shadows)
}
function instanceSector(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, items: Item[], shadows: boolean) {
  const mesh = new THREE.InstancedMesh(geometry, material, items.length)
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), color = new THREE.Color()
  items.forEach((e, i) => {
    q.setFromAxisAngle(UP, e.yaw)
    mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(e.x, e.y, e.z), q, new THREE.Vector3(e.sx, e.sy, e.sz)))
    mesh.setColorAt(i, color.set(e.color))
  })
  mesh.castShadow = shadows
  mesh.receiveShadow = true
  mesh.computeBoundingSphere()
  parent.add(mesh)
}
const item = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, yaw = 0): Item => ({ x, y, z, sx, sy, sz, color, yaw })

type Rect = { x0: number; x1: number; z0: number; z1: number }
const inside = (rects: Rect[], x: number, z: number, r: number) => rects.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r)

// Sol d'un îlot : pelouse tachetée, allées en dalles, parking marqué, accès aux immeubles.
function paintBlock(cx: number, cz: number, buildings: Rect[], parkingSide: number) {
  const scale = 14
  const canvas = document.createElement('canvas')
  canvas.width = HALF_W * 2 * scale
  canvas.height = HALF_D * 2 * scale
  const ctx = canvas.getContext('2d')!
  const px = (x: number) => (x - cx + HALF_W) * scale
  const pz = (z: number) => (z - cz + HALF_D) * scale
  const rect = (x0: number, z0: number, x1: number, z1: number, color: string) => { ctx.fillStyle = color; ctx.fillRect(px(x0), pz(z0), (x1 - x0) * scale, (z1 - z0) * scale) }
  const speckle = (x0: number, z0: number, x1: number, z1: number, count: number, colors: string[], size: number) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = pick(colors)
      ctx.fillRect(px(x0 + random() * (x1 - x0)), pz(z0 + random() * (z1 - z0)), 1 + random() * size, 1 + random() * size)
    }
  }
  const pavers = (x0: number, z0: number, x1: number, z1: number) => {
    rect(x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15, '#8f877a')
    for (let x = x0; x < x1 - 0.01; x += 0.9) for (let z = z0; z < z1 - 0.01; z += 0.9) rect(x + 0.03, z + 0.03, Math.min(x + 0.9, x1) - 0.03, Math.min(z + 0.9, z1) - 0.03, pick(['#b9ad9a', '#c4b8a4', '#ada18f', '#bfae98']))
    speckle(x0, z0, x1, z1, (x1 - x0) * (z1 - z0) * 6, ['rgba(60,50,40,0.25)', 'rgba(255,245,225,0.2)'], 3)
  }

  const x0 = cx - HALF_W, x1 = cx + HALF_W, z0 = cz - HALF_D, z1 = cz + HALF_D
  rect(x0, z0, x1, z1, '#66793f')
  for (let i = 0; i < 260; i++) {
    const x = px(x0 + random() * HALF_W * 2), z = pz(z0 + random() * HALF_D * 2), r = 10 + random() * 55
    const tone = pick(['120,140,60', '60,95,40', '150,135,80', '85,115,48'])
    const patch = ctx.createRadialGradient(x, z, 0, x, z, r)
    patch.addColorStop(0, `rgba(${tone},0.55)`)
    patch.addColorStop(1, `rgba(${tone},0)`)
    ctx.fillStyle = patch
    ctx.fillRect(x - r, z - r, r * 2, r * 2)
  }
  speckle(x0, z0, x1, z1, 30000, ['#55702f', '#7c9148', '#8d9a55', '#4c632b'], 2.5)

  // liseré de terre entre herbe et béton
  const soil = (x: number, z: number) => {
    ctx.fillStyle = `rgba(${pick(['112,84,52', '128,102,68', '94,72,46'])},${0.3 + random() * 0.45})`
    ctx.beginPath(); ctx.arc(px(x), pz(z), 4 + random() * 9, 0, 7); ctx.fill()
  }
  for (let t = x0; t < x1; t += 0.45) for (const z of [z0 + 0.3, z1 - 0.3, cz - 1.7, cz + 1.7]) soil(t, z + (random() - 0.5) * 0.4)
  for (let t = z0; t < z1; t += 0.45) for (const x of [x0 + 0.3, x1 - 0.3, cx - 1.9, cx + 1.9]) soil(x + (random() - 0.5) * 0.4, t)
  pavers(cx - 1.6, z0, cx + 1.6, z1)
  pavers(x0, cz - 1.4, x1, cz + 1.4)
  for (const b of buildings) {
    rect(b.x0 - 1, b.z0 - 1, b.x1 + 1, b.z1 + 1, '#9d9484')
    const bx = (b.x0 + b.x1) / 2
    pavers(bx - 1.1, b.z0 > cz ? cz : b.z1, bx + 1.1, b.z0 > cz ? b.z0 : cz)
  }

  // parking sur une branche de l'allée
  const a = cx + parkingSide * 8.5, c = cx + parkingSide * 32.5
  const left = Math.min(a, c), right = Math.max(a, c)
  rect(left, cz - 6.6, right, cz + 6.6, '#4a4b4f')
  speckle(left, cz - 6.6, right, cz + 6.6, 7000, ['#3c3d41', '#5a5b5f', '#6a6a6c'], 2)
  for (let x = left + 1; x <= right - 0.9; x += 3) {
    rect(x, cz - 6.4, x + 0.12, cz - 1.8, '#e8e2d0')
    rect(x, cz + 1.8, x + 0.12, cz + 6.4, '#e8e2d0')
  }
  for (let i = 0; i < 12; i++) {
    const x = px(left + random() * (right - left)), z = pz(cz + (random() < 0.5 ? -4 : 4) + random() - 0.5)
    const stain = ctx.createRadialGradient(x, z, 0, x, z, 10)
    stain.addColorStop(0, 'rgba(10,10,10,0.45)')
    stain.addColorStop(1, 'rgba(10,10,10,0)')
    ctx.fillStyle = stain
    ctx.fillRect(x - 10, z - 10, 20, 20)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { texture, parking: { x0: left, x1: right, z0: cz - 6.6, z1: cz + 6.6 } }
}

export function decorate(scene: THREE.Scene, colliders: THREE.Box3[], veg: Vegetation, solids: SolidGrid) {
  const footprints: Rect[] = colliders.map((b) => ({ x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }))
  const matte = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 })
  const metal = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.55 })
  const box = new THREE.BoxGeometry(1, 1, 1)
  const pole = new THREE.CylinderGeometry(0.5, 0.5, 1, 8)
  const plane = new THREE.PlaneGeometry(HALF_W * 2, HALF_D * 2).rotateX(-Math.PI / 2)

  const hedges: Item[] = [], shrubs: Item[] = [], blooms: Item[] = [], bananas: Item[] = []
  const chairs: Item[] = [], tables: Item[] = [], umbrellas: Item[] = [], benches: Item[] = [], bins: Item[] = [], mailboxes: Item[] = [], pathLights: Item[] = []
  const carSpots: Array<{ x: number; z: number; yaw: number; style: CarStyle; color: string }> = []
  const details: THREE.Group[] = []
  let block = 0

  for (const cx of BLOCK_X) for (const cz of BLOCK_Z) {
    const park = cx === 45 && cz === 75.5 // le square clôturé existant reste dégagé
    const own = footprints.filter((b) => Math.abs((b.x0 + b.x1) / 2 - cx) < HALF_W && Math.abs((b.z0 + b.z1) / 2 - cz) < HALF_D)
    const parkingSide = park ? -1 : block++ % 2 ? 1 : -1
    const { texture, parking } = paintBlock(cx, cz, own, parkingSide)
    const ground = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ map: texture, bumpMap: texture, bumpScale: 0.6, roughness: 0.95 }))
    ground.position.set(cx, -0.03, cz)
    ground.receiveShadow = true
    scene.add(ground)

    const keepOut: Rect[] = [...own, parking,
      { x0: cx - 2.4, x1: cx + 2.4, z0: cz - HALF_D, z1: cz + HALF_D }, { x0: cx - HALF_W, x1: cx + HALF_W, z0: cz - 2.2, z1: cz + 2.2 },
      ...own.map((b) => ({ x0: (b.x0 + b.x1) / 2 - 1.4, x1: (b.x0 + b.x1) / 2 + 1.4, z0: Math.min(cz, b.z0), z1: Math.max(cz, b.z1) })),
    ]
    for (const x of [-110, 110]) keepOut.push({ x0: x - 3.5, x1: x + 3.5, z0: -24, z1: -20 }) // abribus
    if (park) keepOut.push({ x0: 36, x1: 54, z0: 66.5, z1: 84.5 })

    // haies en bordure, avec les ouvertures des allées et du parking
    for (let t = -HALF_W + 0.8; t < HALF_W; t += 1.15) for (const side of [-1, 1]) {
      const x = cx + t, z = cz + side * (HALF_D - 0.8)
      if (Math.abs(t) > 3 && !inside(own, x, z, 0.8)) hedges.push(item(x, 0.42, z, 0.72, 0.55, 0.6, pick(['#b8d4a0', '#c6dcae', '#a8c890']), random() * 6))
    }
    for (let t = -HALF_D + 1.9; t < HALF_D - 1; t += 1.15) for (const side of [-1, 1]) {
      const x = cx + side * (HALF_W - 0.8), z = cz + t
      if (Math.abs(t) > 7.6 && !inside(own, x, z, 0.8)) hedges.push(item(x, 0.42, z, 0.6, 0.55, 0.72, pick(['#b8d4a0', '#c6dcae', '#a8c890']), random() * 6))
    }

    // massifs tropicaux fleuris
    for (let n = 0, placed = 0; n < 200 && placed < 22; n++) {
      const x = cx + (random() * 2 - 1) * (HALF_W - 2.5), z = cz + (random() * 2 - 1) * (HALF_D - 2.5)
      if (inside(keepOut, x, z, 1.1)) continue
      placed++
      const s = 0.55 + random() * 0.65
      if (placed % 4 === 1) { // bananiers et plantes à grandes feuilles
        for (let i = 0; i < 9; i++) bananas.push(item(x, 0.05, z, s * 1.1, s * (0.8 + (i % 3) * 0.25), s * 1.1, pick(['#ffffff', '#d8ecb8', '#c0e0b0']), i * 0.72 + random()))
      } else if (placed % 4 === 2) {
        shrubs.push(item(x, s * 0.55, z, s * 0.9, s * 0.75, s * 0.9, '#a8cc98', random() * 6))
        blooms.push(item(x, s * 0.7, z, s, s * 0.7, s, pick(['#ff7aa8', '#ffab5c', '#f060c0', '#ffe070', '#ffffff']), random() * 6))
      } else {
        shrubs.push(item(x, s * 0.65, z, s * 1.1, s * 0.85, s * 1.1, pick(['#e0f4c4', '#b4d8b0', '#f0ecb0', '#cce4a8']), random() * 6))
      }
    }

    const near = new THREE.Group()
    near.position.set(cx, 0, cz)
    const grass: Item[] = []
    for (let n = 0; n < 1500; n++) {
      const x = cx + (random() * 2 - 1) * (HALF_W - 0.5), z = cz + (random() * 2 - 1) * (HALF_D - 0.5)
      const s = 0.55 + random() * 0.8
      if (!inside(keepOut, x, z, 0.4)) grass.push(item(x - cx, -0.03, z - cz, s, s, s, pick(['#6b8c35', '#7f9a40', '#58792d', '#a8a558']), random() * 6))
    }
    instances(near, veg.grass.geometry, veg.grass.blade, grass, false)
    scene.add(near)
    details.push(near)

    // voitures garées
    for (let x = parking.x0 + 2.5, n = 0; x <= parking.x1 - 1.4; x += 3, n++) for (const row of [-1, 1]) {
      if (random() < 0.45) continue
      carSpots.push({ x, z: cz + row * 4.1, yaw: row > 0 ? 0 : Math.PI, style: pick<CarStyle>(['sedan', 'compact', 'wagon', 'suv', 'van', 'sport', 'sedan2', 'sedan3', 'compact2', 'compact3', 'suv2', 'suv3', 'suv4']), color: pick(['#b8bcc0', '#17191c', '#e9e9e4', '#7d1f1c', '#1d3d6b', '#c6a24a']) })
    }

    // terrasse de café du côté opposé au parking
    const away = -parkingSide
    if (!park) for (const dx of [4.6, 8.4]) for (const dz of [-4, 4]) {
      const x = cx + away * dx, z = cz + dz
      if (inside(own, x, z, 1.4)) continue
      tables.push(item(x, 0, z, 1, 1, 1, '#ffffff'))
      umbrellas.push(item(x, 0, z, 1, 1, 1, pick(['#e8604c', '#2fa0a0', '#fff2d6', '#f0aa44']), random()))
      solids.circle(x, z, 0.55)
      for (const side of [-1, 1]) {
        chairs.push(item(x + side * 0.9, 0, z, 1, 1, 1, '#ffffff', -side * Math.PI / 2 + (random() - 0.5) * 0.5))
        solids.circle(x + side * 0.9, z, 0.28)
      }
    }

    // bornes lumineuses le long des allées, bancs, poubelles, boîte aux lettres
    for (let t = -24; t <= 24; t += 8) {
      if (Math.abs(t) < 4 || inside(own, cx + 2.1, cz + t, 0.3)) continue
      pathLights.push(item(cx + 2.1, 0, cz + t, 1, 1, 1, '#ffffff'))
      solids.circle(cx + 2.1, cz + t, 0.11)
    }
    for (const dz of [-11, 11]) {
      const x = cx - 2.3, z = cz + dz
      if (inside(own, x, z, 1)) continue
      benches.push(item(x, 0, z, 1, 1, 1, '#ffffff', Math.PI / 2))
      solids.box(x, z, 0.35, 1)
      bins.push(item(x, 0, z + 1.55, 1, 1, 1, '#ffffff'))
      solids.circle(x, z + 1.55, 0.32)
    }
    mailboxes.push(item(cx - 2.4, 0, cz + HALF_D - 1.6, 1, 1, 1, '#ffffff'))
    solids.box(cx - 2.4, cz + HALF_D - 1.6, 0.28, 0.26)
  }

  for (const [kind, list, shadows] of [[veg.hedge, hedges, true], [veg.bush, shrubs, true], [veg.bloom, blooms, false], [veg.banana, bananas, true]] as const) instances(scene, kind.geometry, kind.material, list, shadows)
  const furniture = furnitureMaterial()
  for (const [geometry, list] of [[chair(), chairs], [table(), tables], [umbrella(), umbrellas], [bench(), benches], [bin(), bins], [mailbox(), mailboxes], [bollardLight(), pathLights]] as const) instances(scene, geometry, furniture, list)

  for (const style of ['sedan', 'compact', 'wagon', 'suv', 'van', 'sport'] as const) {
    const spots = carSpots.filter((spot) => spot.style === style)
    for (const [part, geometry] of staticCar(style)) {
      const paint = part === 'paint' ? carPaint('#ffffff') : null
      // voitures à l'arrêt : feux éteints
      const real = isCarModelPart(part)
      const material = real ? carModelMaterial(style) : paint ?? (part === 'tail' ? matte : part === 'head' || part === 'paint' ? carMaterials.chrome : carMaterials[part as keyof typeof carMaterials])
      instances(scene, geometry, material, spots.map((s) => item(s.x, 0, s.z, 1, 1, 1, real ? softTint(s.color) : paint ? s.color : part === 'tail' ? '#6a1210' : '#ffffff', s.yaw)), part !== 'glass')
    }
  }
  for (const s of carSpots) colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(s.x, 0.8, s.z), new THREE.Vector3(CAR_SPECS[s.style].width, 1.6, CAR_SPECS[s.style].length)))

  // chaussée : caniveaux, plaques d'égout, rustines, lignes d'arrêt
  const decals: Item[] = [], lids: Item[] = []
  const flat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -2 })
  for (const along of ['z', 'x'] as const) {
    const lines: readonly number[] = along === 'z' ? ROAD_X : ROAD_Z
    const crosses: readonly number[] = along === 'z' ? ROAD_Z : ROAD_X
    const [from, to] = along === 'z' ? [-160, 220] : [-198, 198]
    const place = (list: Item[], across: number, t: number, w: number, len: number, color: string, y: number) =>
      list.push(along === 'z' ? item(across, y, t, w, 0.004, len, color) : item(t, y, across, len, 0.004, w, color))
    for (const line of lines) {
      for (let t = from; t < to; t += 6) if (!crosses.some((c) => Math.abs(t + 3 - c) < 14)) for (const side of [-1, 1]) place(decals, line + side * 6.5, t + 3, 0.5, 5.9, '#33353a', 0.012)
      for (let t = from + 9; t < to; t += 23) {
        if (crosses.some((c) => Math.abs(t - c) < 15)) continue
        place(decals, line + (random() < 0.5 ? -1 : 1) * (1.5 + random() * 3), t + random() * 8, 1 + random() * 2.2, 1.5 + random() * 4, pick(['#46484d', '#52545a', '#4b4a4c']), 0.01)
        lids.push(along === 'z' ? item(line + 3.4, 0.014, t - 6, 0.8, 0.01, 0.8, '#3a3733') : item(t - 6, 0.015, line + 3.4, 0.8, 0.01, 0.8, '#3a3733'))
      }
      for (const c of crosses) for (const side of [-1, 1]) place(decals, line + (along === 'z' ? -side : side) * 3.25, c + side * 14.6, 6, 0.4, '#e6e0ce', 0.022)
    }
  }
  instances(scene, box, flat, decals, false)
  const decal = (paint: (ctx: CanvasRenderingContext2D) => void, options: THREE.MeshStandardMaterialParameters) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    paint(canvas.getContext('2d')!)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    return new THREE.MeshStandardMaterial({ map, roughness: 0.6, ...options })
  }
  const onRoad = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }
  const flatPlane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const manhole = decal((ctx) => {
    const disc = (r: number, color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(128, 128, r, 0, 7); ctx.fill() }
    disc(126, '#26241f'); disc(116, '#6d675c'); disc(104, '#46423a')
    ctx.fillStyle = '#6d675c'
    for (let x = 48; x < 210; x += 26) for (let y = 48; y < 210; y += 26) if (Math.hypot(x - 122, y - 122) < 84) ctx.fillRect(x, y, 14, 14)
    disc(26, '#7a7366'); ctx.fillStyle = '#26241f'; ctx.fillRect(108, 124, 40, 9)
  }, onRoad)
  instances(scene, flatPlane, manhole, lids.map((l) => ({ ...l, y: l.y + 0.004, sx: 0.95, sy: 1, sz: 0.95, color: '#ffffff' })), false)
  const crack = decal((ctx) => {
    ctx.strokeStyle = 'rgba(8,8,9,0.8)'
    const branch = (x: number, y: number, angle: number, width: number, steps: number) => {
      for (let i = 0; i < steps; i++) {
        ctx.lineWidth = width * (1 - i / steps) + 0.5
        ctx.beginPath(); ctx.moveTo(x, y)
        angle += (random() - 0.5) * 0.9
        x += Math.cos(angle) * 11; y += Math.sin(angle) * 11
        ctx.lineTo(x, y); ctx.stroke()
        if (width > 2 && i % 5 === 3) branch(x, y, angle + (random() < 0.5 ? 1 : -1), width * 0.5, 6)
      }
    }
    branch(20, 128, 0, 4.5, 20)
  }, onRoad)
  const cracks: Item[] = []
  for (const x of ROAD_X) for (let z = -150; z < 215; z += 11) cracks.push(item(x + (random() - 0.5) * 9, 0.016, z, 3 + random() * 3, 1, 3 + random() * 3, '#ffffff', random() * 6))
  for (const z of ROAD_Z) for (let x = -190; x < 195; x += 11) cracks.push(item(x, 0.017, z + (random() - 0.5) * 9, 3 + random() * 3, 1, 3 + random() * 3, '#ffffff', random() * 6))
  instances(scene, flatPlane, crack, cracks, false)

  // panneaux de signalisation à l'approche des carrefours
  const octagon = (ctx: CanvasRenderingContext2D, r: number, color: string) => {
    ctx.fillStyle = color; ctx.beginPath()
    for (let i = 0; i < 8; i++) ctx.lineTo(128 + Math.cos((i + 0.5) * Math.PI / 4) * r, 128 + Math.sin((i + 0.5) * Math.PI / 4) * r)
    ctx.fill()
  }
  const text = (ctx: CanvasRenderingContext2D, value: string, y: number, size: number, color: string) => {
    ctx.fillStyle = color; ctx.font = `bold ${size}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(value, 128, y)
  }
  const panel = { alphaTest: 0.5 }
  const signs = [
    decal((ctx) => { octagon(ctx, 128, '#ffffff'); octagon(ctx, 117, '#b8161c'); text(ctx, 'STOP', 130, 76, '#ffffff') }, panel),
    decal((ctx) => { ctx.fillStyle = '#111'; ctx.fillRect(38, 8, 180, 240); ctx.fillStyle = '#fff'; ctx.fillRect(46, 16, 164, 224); text(ctx, 'SPEED', 50, 40, '#111'); text(ctx, 'LIMIT', 90, 40, '#111'); text(ctx, '30', 170, 116, '#111') }, panel),
    decal((ctx) => {
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(128, 2); ctx.lineTo(254, 128); ctx.lineTo(128, 254); ctx.lineTo(2, 128); ctx.fill()
      ctx.fillStyle = '#f4c20d'; ctx.beginPath(); ctx.moveTo(128, 14); ctx.lineTo(242, 128); ctx.lineTo(128, 242); ctx.lineTo(14, 128); ctx.fill()
      text(ctx, 'SLOW', 128, 54, '#111')
    }, panel),
    decal((ctx) => { ctx.fillStyle = '#fff'; ctx.fillRect(48, 8, 160, 240); text(ctx, 'NO', 52, 52, '#b8161c'); text(ctx, 'PARKING', 108, 36, '#b8161c'); text(ctx, 'ANY TIME', 170, 30, '#111') }, panel),
  ]
  const faces: Item[][] = signs.map(() => []), posts: Item[] = [], backs: Item[] = []
  let n = 0
  for (const x of ROAD_X) for (const z of ROAD_Z.slice(0, 3)) for (const side of [-1, 1]) {
    const px = x - side * 12.6, pz = z + side * 17, yaw = side > 0 ? 0 : Math.PI
    posts.push(item(px, 1.2, pz, 0.09, 2.4, 0.09, '#9aa0a2'))
    solids.circle(px, pz, 0.1)
    faces[n++ % signs.length]!.push(item(px, 2.55, pz + side * 0.07, 0.85, 0.85, 0.85, '#ffffff', yaw))
    backs.push(item(px, 2.55, pz + side * 0.03, 0.42, 0.42, 0.03, '#8d9294'))
  }
  instances(scene, pole, metal, posts)
  instances(scene, box, metal, backs)
  const upright = new THREE.PlaneGeometry(1, 1)
  signs.forEach((material, i) => instances(scene, upright, material, faces[i]!, false))

  // les herbes ne sont dessinées que près du joueur
  return (position: THREE.Vector3) => {
    for (const group of details) group.visible = Math.hypot(group.position.x - position.x, group.position.z - position.z) < 105
  }
}
