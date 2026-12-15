// Rendu des arbres, haies, mobilier de place et voitures garées : tout est instancié.
import * as THREE from 'three'
import { CAR, type Car, type Prop, type Tree } from './amenagements.ts'
import { carPaint, staticCar, carMaterials, isCarModelPart, carModelMaterial, softTint, type CarStyle } from '../car-model.ts'

function leaves(color: string) {
  const e = document.createElement('canvas')
  e.width = e.height = 256
  const c = e.getContext('2d')!
  let s = 11
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647
  // rameaux puis feuilles, des plus sombres (au fond) aux plus claires
  c.strokeStyle = '#4a3a2a'
  c.lineWidth = 2
  for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + (random() - 0.5) * 220, 128 + (random() - 0.5) * 220); c.stroke() }
  for (let i = 0; i < 900; i++) {
    const a = random() * 6.3, d = Math.pow(random(), 0.6) * 116
    c.fillStyle = new THREE.Color(color).offsetHSL((random() - 0.5) * 0.05, 0, (i / 900) * 0.2 - 0.12 + (random() - 0.5) * 0.06).getStyle()
    c.beginPath()
    c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 4 + random() * 6, 2 + random() * 3, random() * 3.14, 0, 7)
    c.fill()
  }
  const map = new THREE.CanvasTexture(e)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.85 })
}

// houppier : cartes de feuilles réparties dans un ellipsoïde (3 silhouettes différentes)
function crown(seed: number, rx: number, ry: number, y: number, cards: number, card_ = 1.15) {
  let s = seed
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647
  const positions: number[] = [], uvs: number[] = [], normals: number[] = []
  const quad = new THREE.PlaneGeometry(card_, card_)
  const p = new THREE.Vector3(), turn = new THREE.Euler(), m = new THREE.Matrix4()
  for (let i = 0; i < cards; i++) {
    const a = random() * 6.3, h = random() * 2 - 1, d = Math.sqrt(1 - h * h) * (0.45 + random() * 0.55)
    // six masses de feuillage : la silhouette devient irrégulière
    const k = i % 6, lobe = k ? 0.55 : 0, turnLobe = k * 1.26 + seed
    p.set(Math.cos(turnLobe) * rx * lobe + Math.cos(a) * d * rx * 0.62, y + (k % 3 - 1) * ry * 0.35 + h * ry * 0.65, Math.sin(turnLobe) * rx * lobe + Math.sin(a) * d * rx * 0.62)
    turn.set((random() - 0.5) * 2, random() * 3, (random() - 0.5) * 2)
    m.makeRotationFromEuler(turn).setPosition(p)
    const card = quad.clone().applyMatrix4(m).toNonIndexed()
    positions.push(...card.getAttribute('position').array)
    uvs.push(...card.getAttribute('uv').array)
    // normales tournées vers l'extérieur : l'arbre reste éclairé comme un volume
    const n = new THREE.Vector3(p.x, (p.y - y) * 0.7 + 1, p.z).normalize()
    for (let k = 0; k < 6; k++) normals.push(n.x, n.y, n.z)
    card.dispose()
  }
  quad.dispose()
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  return g
}

// carrosserie : profil de berline extrudé
function profile(points: Array<[number, number]>, width: number) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 2 })
  g.translate(0, 0, -(width - 0.16) / 2)
  return g
}

export function createNature() {
  const trunk = new THREE.CylinderGeometry(0.11, 0.19, 3, 7).translate(0, 1.5, 0)
  const crowns = [crown(5, 2, 1.8, 4.2, 120), crown(23, 1.5, 2.5, 4.6, 110), crown(57, 2.4, 1.5, 3.9, 130), crown(91, 1.7, 2.1, 4.4, 100), crown(137, 2.2, 1.9, 4.1, 120), crown(211, 1.2, 2.8, 4.8, 100)]
  crowns.push(crown(301, 1.15, 3.3, 3.8, 110, 1), crown(333, 0.85, 3.8, 5.2, 100, 1), crown(353, 1.1, 0.8, 0.9, 70, 0.8))
  const bark = new THREE.MeshStandardMaterial({ color: '#5a4637', roughness: 1 })
  const foliage = [leaves('#4f7a36'), leaves('#5f8240'), leaves('#456b3a'), leaves('#2d5236'), leaves('#78993f'), leaves('#5c7b3d')]
  // haies : trois touffes de feuilles (40 cartes = 80 triangles, comme l'ancienne boule)
  const hedges = [crown(7, 0.75, 0.6, 0.65, 40, 0.6), crown(31, 0.65, 0.75, 0.75, 40, 0.55), crown(67, 0.85, 0.5, 0.55, 40, 0.6)]
  const box = new THREE.BoxGeometry(1, 1, 1)
  const paint = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 })
  const solid = new THREE.MeshStandardMaterial({ roughness: 0.8 })
  const dark = new THREE.MeshStandardMaterial({ color: '#141a20', roughness: 0.12, metalness: 0.6 })
  const half = CAR.length / 2
  const body = profile([[-half, 0.35], [half, 0.35], [half, 0.78], [half - 0.9, 0.93], [-half + 0.5, 0.96], [-half, 0.85]], CAR.width)
  const cabin = profile([[-1.55, 0.94], [1.05, 0.92], [0.35, 1.45], [-1.0, 1.47]], CAR.width - 0.12)

  const distant = [crown(5, 2, 1.8, 4.2, 24, 2.2), crown(23, 1.5, 2.5, 4.6, 22, 2.2), crown(57, 2.4, 1.5, 3.9, 26, 2.2), crown(91, 1.7, 2.1, 4.4, 20, 2.2), crown(137, 2.2, 1.9, 4.1, 24, 2.2), crown(211, 1.2, 2.8, 4.8, 20, 2.2), crown(301, 1.15, 3.3, 3.8, 22, 2.2), crown(333, 0.85, 3.8, 5.2, 20, 2.2), crown(353, 1.1, 0.8, 0.9, 16, 1.6)]
  const styles: CarStyle[] = ['sedan', 'compact', 'wagon', 'suv', 'van', 'sedan2', 'sedan3', 'compact2', 'compact3', 'suv2', 'suv3', 'suv4']
  const body2 = carPaint('#ffffff')
  function build(trees: Tree[], props: Prop[], cars: Car[], fine = true) {
    const group = new THREE.Group()
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), color = new THREE.Color()
    const instances = (geometry: THREE.BufferGeometry, material: THREE.Material, list: Array<[number, number, number, number, number, number, number, string?]>, shadow: boolean) => {
      if (!list.length) return null
      const mesh = new THREE.InstancedMesh(geometry, material, list.length)
      list.forEach(([x, y, z, angle, sx, sy, sz, tone], i) => {
        mesh.setMatrixAt(i, m.compose(v.set(x, y, z), q.setFromAxisAngle(up, angle), s.set(sx, sy, sz)))
        if (tone) mesh.setColorAt(i, color.set(tone))
      })
      mesh.computeBoundingSphere()
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      group.add(mesh)
      return mesh
    }
    instances(trunk, bark, trees.filter((t) => t.kind !== 8).map((t) => [t.x, t.y, t.z, t.turn, t.size, t.size, t.size]), true)
    // chaque arbre a sa teinte
    const tints = ['#ffffff', '#d9e6c4', '#fff2c9', '#c4dccb', '#e8e0b8']
    // au loin : cinq fois moins de feuilles, plus grandes
    ;(fine ? crowns : distant).forEach((geometry, k) => {
      const mesh = instances(geometry, foliage[k < 6 ? k % 3 : k - 3]!, trees.filter((t) => (t.kind >= 6 ? t.kind : t.kind + (Math.floor(t.turn * 13) % 2) * 3) === k).map((t) => [t.x, t.y, t.z, t.turn, t.size, t.size * (0.9 + (t.turn % 1) * 0.25), t.size, tints[Math.floor(t.turn * 7) % tints.length]!]), true)
      if (mesh) mesh.userData.noAO = true
    })
    hedges.forEach((geometry, k) => {
      const mine = props.filter((p) => p.kind === 'haie' && Math.floor(p.angle * 11) % 3 === k)
      const mesh = instances(geometry, foliage[2]!, mine.map((p) => [p.x, p.y, p.z, p.angle, 1, 0.75 + (p.angle % 1) * 0.55, 1, ['#ffffff', '#d9e6c4', '#c4dccb'][Math.floor(p.angle * 5) % 3]]), false)
      if (mesh) mesh.userData.noAO = true
    })
    const boxes: Array<[number, number, number, number, number, number, number, string]> = []
    for (const p of props) {
      const part = (dy: number, w: number, h: number, d: number, tone: string, back = 0) => boxes.push([p.x + Math.sin(p.angle) * back, p.y + dy, p.z + Math.cos(p.angle) * back, p.angle, w, h, d, tone])
      if (p.kind === 'jardiniere') { part(0.28, 1.3, 0.56, 1.3, '#8c857a'); part(0.6, 1.1, 0.1, 1.1, '#4a3b2c'); part(0.82, 0.7, 0.4, 0.7, '#547a3c') }
      if (p.kind === 'banc') { part(0.25, 1.5, 0.5, 0.35, '#2b2f33'); part(0.52, 1.7, 0.07, 0.5, '#8a5a33'); part(0.85, 1.7, 0.35, 0.06, '#8a5a33', -0.24) }
      if (p.kind === 'poubelle') { part(0.5, 0.45, 0.95, 0.45, '#41464c'); part(1.01, 0.52, 0.08, 0.52, '#25282c') }
    }
    instances(box, solid, boxes, false)
    const at = (c: Car): [number, number, number, number, number, number, number] => [c.x, c.y, c.z, c.angle, 1, 1, 1]
    if (fine) {
      // de près : les mêmes carrosseries que les voitures de Palm Bay, une géométrie instanciée par matériau
      styles.forEach((style, k) => {
        const mine = cars.filter((c) => Math.abs(Math.round(c.x * 7 + c.z * 3)) % styles.length === k)
        for (const [part, geometry] of staticCar(style)) instances(geometry, part === 'paint' ? body2 : isCarModelPart(part) ? carModelMaterial(style) : carMaterials[part as keyof typeof carMaterials], mine.map((c) => [c.x, c.y, c.z, c.angle - Math.PI / 2, 1, 1, 1, part === 'paint' ? c.color : isCarModelPart(part) ? softTint(c.color) : undefined]), part === 'paint' || part === 'tire' || isCarModelPart(part))
      })
    } else {
      instances(body, paint, cars.map((c) => [...at(c), c.color]), false)
      instances(cabin, dark, cars.map(at), false)
    }
    return group
  }
  return { build }
}
