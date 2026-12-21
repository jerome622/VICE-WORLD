// Rendu des bâtiments détaillés : matériaux partagés, détail près du joueur, volumes texturés plus loin.
import { SANS_TOUFFES, caseTouffe } from './herbe.ts'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DEGAGE } from './rues-fiches/le-portel.ts'
import { RELEVES, ROUTES_OFF as FICHES_OFF } from './releves-routes.ts'
import { surfaceAt, type Ground, type Sector } from './data.ts'
import { terrainOf } from './sol.ts'
import { detailed, emptyMesh, footprint, inside, occupancy, simple, type Attributes, type Box, type Context, type Mesh } from './batiments.ts'
import { drivable, furnish, solids, world, HAIES_AUTO, type Decor } from './amenagements.ts'
import { createNature } from './nature.ts'
import { dayGlow, glow, litWindows, neutralRoad, night, weather } from './graphismes.ts'
import { realCrossings, urbanise, type Lamp, type Osm, type Sign } from './urbain.ts'
import { details, gambetta, inZone, manualOn } from './gambetta.ts'
import { dessiner, giratoiresDu, inGiratoire } from './giratoires.ts'
import { liane } from './parking-liane.ts'
import { station, surChaussee } from './station-liane.ts'
import { marques, rangees } from './marques.ts'
import { inPlace, placeDetails, placeMesh, placeNear, placeOn, saintJeanDetails } from './place.ts'
import { LOT1, lot1Obstacles, lot1On, lot1Signs, shade } from './lille-lot1.ts'
import { commerceObstacles, commerceSigns } from './commerces.ts'
import { espaces, espacesObstacles } from './espaces.ts'
import { appliquer, batimentsMasques, capturer, deplaces, editeurOn, enseignes, maillage, obstaclesLampadaires, pieces, pourSecteur, routesMasquees } from './mes-objets.ts'
import { ROAD, frame, street, streetNetwork, walkWidth, type Obstacle, type Road } from './rues.ts'

const CHUNK = 80 // m : taille d'un îlot de chargement
export const HD_NEAR = 130, MID_FAR = 420 // détail sous 130 m, volumes texturés jusqu'à 420 m, silhouettes au-delà

// Textures dessinées : couleur + relief (carte de normales calculée depuis les hauteurs). Aucune image externe.
function texture(size: number, draw: (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, random: () => number) => void, strength: number) {
  const canvas = () => { const e = document.createElement('canvas'); e.width = e.height = size; return e.getContext('2d', { willReadFrequently: true })! }
  const c = canvas(), h = canvas()
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  h.fillStyle = '#808080'
  h.fillRect(0, 0, size, size)
  draw(c, h, random)
  // grain et salissures : rien n'est parfaitement uni
  for (let i = 0; i < size * 14; i++) { const x = random() * size, y = random() * size; c.fillStyle = random() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.07)'; c.fillRect(x, y, 2, 2) }
  for (let i = 0; i < 26; i++) {
    const x = random() * size, y = random() * size, r = 10 + random() * size / 7, g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(40,32,22,${0.04 + random() * 0.07})`)
    g.addColorStop(1, 'rgba(40,32,22,0)')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const src = h.getImageData(0, 0, size, size).data, normal = canvas(), image = normal.createImageData(size, size)
  const at = (x: number, y: number) => src[(((y + size) % size) * size + ((x + size) % size)) * 4]! / 255
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (at(x - 1, y) - at(x + 1, y)) * strength, ny = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(nx, ny, 1), i = (y * size + x) * 4
    image.data[i] = (nx / l * 0.5 + 0.5) * 255
    image.data[i + 1] = (ny / l * 0.5 + 0.5) * 255
    image.data[i + 2] = (1 / l * 0.5 + 0.5) * 255
    image.data[i + 3] = 255
  }
  normal.putImageData(image, 0, 0)
  const make = (e: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(e)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  return { map: make(c.canvas, true), normalMap: make(normal.canvas, false) }
}

// lignes de blocs décalés (brique, pierre, tuile, ardoise)
function courses(c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, random: () => number, o: { rows: number; cols: number; joint: string; gap: number; colors: string[]; slope?: boolean }) {
  const size = c.canvas.width, rh = size / o.rows, cw = size / o.cols
  c.fillStyle = o.joint
  c.fillRect(0, 0, size, size)
  h.fillStyle = '#404040'
  h.fillRect(0, 0, size, size)
  for (let r = 0; r < o.rows; r++) for (let k = -1; k < o.cols; k++) {
    const x = (k + (r % 2) / 2) * cw, y = r * rh, color = o.colors[Math.floor(random() * o.colors.length)]!
    for (const dx of [0, size]) {
      c.fillStyle = color
      c.fillRect(x + dx + o.gap, y + o.gap, cw - o.gap, rh - o.gap)
      if (o.slope) {
        // recouvrement : chaque rang remonte sous le suivant
        const g = h.createLinearGradient(0, y, 0, y + rh)
        g.addColorStop(0, '#505050')
        g.addColorStop(1, '#e0e0e0')
        h.fillStyle = g
      } else { const v = 190 + random() * 40 | 0; h.fillStyle = `rgb(${v},${v},${v})` }
      h.fillRect(x + dx + o.gap, y + o.gap, cw - o.gap, rh - o.gap)
    }
  }
}

// rangs de pavés bombés de largeurs inégales (le motif se raccorde d'un bord à l'autre)
function setts(c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, random: () => number, joint: string, colors: string[], rows: number, min: number, max: number) {
  const size = c.canvas.width, rh = size / rows
  c.fillStyle = joint
  c.fillRect(0, 0, size, size)
  h.fillStyle = '#303030'
  h.fillRect(0, 0, size, size)
  for (let row = 0; row < rows; row++) {
    for (let x = random() * min, end = x + size; x < end - 8;) {
      let w = min + random() * (max - min)
      if (end - x - w < min) w = end - x
      const y = row * rh + (random() - 0.5) * 4, tall = rh - 4 - random() * 3, color = colors[Math.floor(random() * colors.length)]!, v = 170 + random() * 70 | 0
      for (const dx of [0, -size]) {
        c.fillStyle = color
        c.beginPath(); c.roundRect(x + dx + 2, y + 2, w - 4, tall, 7); c.fill()
        h.fillStyle = `rgb(${v - 60},${v - 60},${v - 60})`
        h.beginPath(); h.roundRect(x + dx + 2, y + 2, w - 4, tall, 7); h.fill()
        h.fillStyle = `rgb(${v},${v},${v})`
        h.beginPath(); h.roundRect(x + dx + 6, y + 6, w - 12, tall - 8, 6); h.fill()
      }
      x += w
    }
  }
}

// teinte moins saturée de 40 % : les moellons du jeu étaient plus orangés/dorés que les photos (Street View)
function calme(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), l = 0.3 * r! + 0.59 * g! + 0.11 * b!
  return '#' + [r, g, b].map((v) => Math.round(l + (v! - l) * 0.6).toString(16).padStart(2, '0')).join('')
}
// moellons : rangs de hauteurs inégales, pierres aux angles irréguliers, joints de mortier clair
function rubble(c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, random: () => number) {
  const size = c.canvas.width, rows: number[] = []
  for (let sum = 0; sum < size;) { const v = 48 + random() * 105; rows.push(v); sum += v }
  const scale = size / rows.reduce((a, b) => a + b)
  c.fillStyle = '#a79f8b'
  c.fillRect(0, 0, size, size)
  h.fillStyle = '#383838'
  h.fillRect(0, 0, size, size)
  let y = 0
  for (const row of rows) {
    const tall = row * scale
    for (let x = random() * 90, end = x + size; x < end - 8;) {
      let w = 45 + random() * random() * 280
      if (end - x - w < 90) w = end - x
      const colour = calme(['#b9aa86', '#8d816a', '#cbbd9a', '#746c58', '#ada28a', '#a38a68', '#9c9a8c', '#c0a578'][Math.floor(random() * 8)]!), v = 150 + random() * 100 | 0
      const j = () => random() * 16, q = [[4 + j(), 4 + j()], [w * 0.5, 3 + j() * 0.5], [w - 4 - j(), 4 + j()], [w - 4 - j() * 0.5, tall * 0.5], [w - 4 - j(), tall - 4 - j()], [w * 0.5, tall - 3 - j() * 0.5], [4 + j(), tall - 4 - j()], [4 + j() * 0.5, tall * 0.5]]
      const speckles = Array.from({ length: 14 }, () => [random() * w * 0.8 + w * 0.1, random() * tall * 0.7 + tall * 0.15, 2 + random() * 6, random()])
      for (const dx of [0, -size]) {
        for (const [ctx, fill] of [[c, colour], [h, `rgb(${v},${v},${v})`]] as const) {
          ctx.fillStyle = fill
          ctx.beginPath()
          q.forEach(([a, b], i) => i ? ctx.lineTo(x + dx + a!, y + b!) : ctx.moveTo(x + dx + a!, y + b!))
          ctx.fill()
        }
        for (const [a, b, s, tone] of speckles) { c.fillStyle = tone! < 0.5 ? 'rgba(60,52,38,0.22)' : 'rgba(235,225,200,0.2)'; c.fillRect(x + dx + a!, y + b!, s!, s!) }
      }
      x += w
    }
    y += tall
  }
  patina(c, random, 46)
}

// salissures : taches larges et coulures verticales, répétées sans raccord
function patina(c: CanvasRenderingContext2D, random: () => number, count: number, strength = 1) {
  const size = c.canvas.width
  for (let i = 0; i < count; i++) {
    const x = random() * size, y = random() * size, r = size * (0.03 + random() * 0.1), dark = random() < 0.7
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r)
      g.addColorStop(0, dark ? `rgba(52,45,34,${0.2 * strength})` : `rgba(232,222,198,${0.14 * strength})`); g.addColorStop(1, 'rgba(52,45,34,0)')
      c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2)
    }
    if (i % 3 === 0) { c.fillStyle = `rgba(55,48,36,${0.1 * strength})`; c.fillRect(x, y, size * (0.004 + random() * 0.01), r * 2.5) }
  }
}

// matière photographique CC0 (ambientCG, voir public/textures/pbr/LICENCES.md) : couleur, relief et rugosité réels
async function photo(name: string) {
  const loader = new THREE.TextureLoader()
  const load = async (kind: string, srgb: boolean) => {
    const t = await loader.loadAsync(`/textures/pbr/${name}-${kind}.jpg`)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const [map, normalMap, roughnessMap] = await Promise.all([load('Color', true), load('NormalGL', false), load('Roughness', false)])
  return { map, normalMap, roughnessMap }
}

export async function createMaterials(renderer: THREE.WebGLRenderer) {
  const flat = (color: string, bump: number) => (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, random: () => number) => {
    c.fillStyle = color
    c.fillRect(0, 0, c.canvas.width, c.canvas.height)
    for (let i = 0; i < 2600; i++) { const v = 128 + (random() - 0.5) * bump | 0; h.fillStyle = `rgb(${v},${v},${v})`; h.fillRect(random() * c.canvas.width, random() * c.canvas.width, 4, 4) }
  }
  // chaque entrée : texture, taille réelle couverte (m), force du relief, rugosité
  const specs = {
    brique: [() => photo('Bricks105'), 2, 1],
    pierre: [() => photo('PavingStones153'), 2.4, 1],
    enduit: [() => photo('Plaster001'), 2.5, 1],
    beton: [() => texture(512, (c, h, r) => { courses(c, h, r, { rows: 3, cols: 2, joint: '#8f8d87', gap: 3, colors: ['#bdbbb4', '#b6b4ad', '#c3c1ba'] }) }, 1.4), 6, 0.88],
    metal: [() => texture(256, (c, h) => { for (let x = 0; x < 256; x += 16) { c.fillStyle = '#d4d6d8'; c.fillRect(x, 0, 9, 256); c.fillStyle = '#b4b8bc'; c.fillRect(x + 9, 0, 7, 256); h.fillStyle = '#e0e0e0'; h.fillRect(x, 0, 9, 256); h.fillStyle = '#505050'; h.fillRect(x + 9, 0, 7, 256) } }, 2), 3, 0.55],
    tuile: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 14, cols: 18, joint: '#5c2e22', gap: 3, colors: ['#a4503a', '#95462f', '#b35c42', '#83402f'], slope: true }), 3), 4, 0.8],
    ardoise: [() => photo('RoofingTiles013A'), 2, 1],
    zinc: [() => texture(256, (c, h) => { c.fillStyle = '#8e969c'; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 42) { c.fillStyle = '#a9b0b5'; c.fillRect(x, 0, 4, 256); h.fillStyle = '#f0f0f0'; h.fillRect(x, 0, 4, 256) } }, 2), 3, 0.45],
    plat: [() => texture(256, flat('#6f6d68', 160), 2), 4, 0.98],
    asphalte: [() => photo('Asphalt033'), 3, 1],
    trottoir: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 5, cols: 5, joint: '#77746d', gap: 3, colors: ['#a9a69e', '#9f9c94', '#b2afa6', '#97948d'] }), 1.8), 2.5, 0.9],
    // dalles gris-rose du trottoir de la place (Street View 2025)
    // rue Saint-Jean : dalles rectangulaires rose-brun (Street View juin 2025), joints sombres
    trottoir_brique: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 8, cols: 4, joint: '#6a5a52', gap: 3, colors: ['#8f5d50', '#86564a', '#97665a', '#7f5247', '#8b5b4f'] }), 1.8), 2.5, 0.9],
    trottoir_chaud: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 5, cols: 5, joint: '#857f7a', gap: 3, colors: ['#aba59f', '#a39d97', '#b4aea8', '#9c9690'] }), 1.8), 2.5, 0.9],
    enduit_vieux: [() => texture(1024, (c, h, r) => { flat('#e6e2d8', 90)(c, h, r); patina(c, r, 60, 0.28) }, 1.1), 3.2, 0.95],
    moellon: [() => texture(1024, (c, h, r) => { rubble(c, h, r) }, 3.4), 2.4, 0.93],
    // pavés usés : tailles, teintes et alignement irréguliers, joints sombres
    pave_lille: [() => texture(1024, (c, h, r) => { setts(c, h, r, '#3f3b35', ['#77736a', '#66635c', '#8f897f', '#524f49', '#7a6f60', '#848079', '#6b6a66', '#5f574c'], 26, 24, 58); patina(c, r, 55, 0.9) }, 3), 2.6, 0.84],
    // matières de rue absentes jusqu'ici (sortaient blanches hors des remparts) : pavés de grès gris-ocre, pavés de trottoir plus clairs, enrobé de trottoir gris foncé
    pave_gres: [() => texture(1024, (c, h, r) => { setts(c, h, r, '#4a4640', ['#8a8478', '#7c776c', '#6f6b62', '#928a7a', '#837a69', '#76736b'], 28, 22, 40); patina(c, r, 45, 0.7) }, 3), 2.6, 0.84],
    paves: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 14, cols: 10, joint: '#6d6a64', gap: 3, colors: ['#9a968d', '#8f8b83', '#a39f96', '#88847c'] }), 1.8), 2.2, 0.88],
    trottoir_enrobe: [() => texture(256, flat('#7b7a77', 120), 1.4), 2.5, 0.88],
    bande_brique: [() => texture(1024, (c, h, r) => { setts(c, h, r, '#37302b', ['#6e463a', '#5f3d34', '#7a5043', '#56392f', '#68493d'], 30, 52, 78) }, 3), 2.6, 0.86],
    dalle_sombre: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 6, cols: 4, joint: '#3f3d3a', gap: 3, colors: ['#7d7870', '#726e67', '#88837a'] }), 1.6), 2.4, 0.86],
    velo_rouge: [() => texture(256, flat('#8a4a42', 60), 1.2), 2, 0.92],
    // pistes cyclables relevées (releves-routes.ts, option `piste`) : peintes en vert ou bleu, ou enrobé et béton non colorés
    velo_vert: [() => texture(256, flat('#4d7d4f', 60), 1.2), 2, 0.92],
    velo_bleu: [() => texture(256, flat('#3f5f8f', 60), 1.2), 2, 0.92],
    piste_enrobe: [() => texture(256, flat('#6e6c69', 90), 1.4), 2.5, 0.9],
    piste_beton: [() => texture(256, flat('#a6a39b', 90), 1.4), 2.5, 0.88],
    // chemins de terre relevés (releves-routes.ts, `chaussee.matiere: 'terre'`) : terre battue beige-brun
    // enrobé rouge-brun délavé (chaussée de la rue d'Outreau à Boulogne, `chaussee.matiere: 'rouge'`)
    enrobe_rouge: [() => texture(256, flat('#7a5651', 110), 1.6), 2.5, 0.9],
    terre_battue: [() => texture(256, flat('#9a8362', 160), 2.2), 3, 1],
    pave_rouge: [() => texture(512, (c, h, r) => courses(c, h, r, { rows: 14, cols: 10, joint: '#8a7a72', gap: 3, colors: ['#a97a70', '#9d7066', '#b3857a', '#97716a'] }), 1.8), 2, 0.9],
    herbe: [() => texture(256, (c, h, r) => { c.fillStyle = '#6f8446'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { c.fillStyle = ['#5f7539', '#7c9150', '#8a9a5c', '#667c40'][r() * 4 | 0]!; c.fillRect(r() * 256, r() * 256, 2, 4); h.fillStyle = '#c0c0c0'; h.fillRect(r() * 256, r() * 256, 2, 3) } }, 1), 2, 0.98],
    bordure: [() => texture(256, (c, h, r) => courses(c, h, r, { rows: 4, cols: 2, joint: '#6f6c66', gap: 3, colors: ['#c1beb5', '#b3b0a8', '#cac7bd'] }), 1.6), 2, 0.85],
    caniveau: [() => texture(256, flat('#6a6862', 90), 1.4), 2, 0.8],
    allee: [() => texture(256, flat('#9b8f7a', 190), 2.4), 3, 1],
    gravillon: [() => texture(256, flat('#6a6865', 230), 1.6), 2, 1], // bande de gravillons gris foncé (mission 37, route de Calais)
    peinture: [() => texture(256, (c, _h, r) => { c.fillStyle = '#e6e4da'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(70,70,70,${r() * 0.5})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 6, 1 + r() * 3) } }, 0.4), 2, 0.7],
    peinture_jaune: [() => texture(256, (c, _h, r) => { c.fillStyle = '#d8b32a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(70,70,70,${r() * 0.5})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 6, 1 + r() * 3) } }, 0.4), 2, 0.7],
  } as const
  const near = new Map<string, THREE.Material>(), far = new Map<string, THREE.Material>()
  for (const [name, [make, metres, roughness]] of Object.entries(specs)) {
    await new Promise((done) => requestAnimationFrame(done)) // une texture par image : plus de blocage à l'ouverture
    const t = await make()
    for (const map of [t.map, t.normalMap, (t as { roughnessMap?: THREE.Texture }).roughnessMap]) map?.repeat.set(1 / metres, 1 / metres)
    const material = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: (t as { roughnessMap?: THREE.Texture }).roughnessMap, roughness, metalness: name === 'zinc' || name === 'metal' ? 0.35 : 0, vertexColors: true, side: THREE.DoubleSide })
    if (name === 'pierre') { material.color.set('#fff8ee'); material.emissive.set('#e0d6bd'); material.emissiveMap = t.map; material.emissiveIntensity = 0.32 * (1 - night.value); dayGlow.push(material) } // la pierre de Boulogne est crème : la photo est trop sombre et verte
    near.set(name, material)
    // à moyenne distance, les fenêtres sont peintes dans la façade (une travée 2,4 m × 2,9 m)
    if (name === 'brique' || name === 'pierre' || name === 'enduit' || name === 'beton') { // moellon : lot 1, volume nu au loin
      const e = document.createElement('canvas')
      e.width = e.height = 256
      const c = e.getContext('2d')!
      const source = t.map.image as HTMLCanvasElement
      c.drawImage(source, 0, 0, source.width * Math.min(1, 2.4 / metres), source.height * Math.min(1, 2.9 / metres), 0, 0, 256, 256)
      c.fillStyle = '#efece4'
      c.fillRect(75, 60, 106, 128)
      c.fillStyle = '#2b3946'
      c.fillRect(82, 67, 92, 114)
      c.fillStyle = '#efece4'
      c.fillRect(126, 67, 5, 114)
      c.fillStyle = '#d9d3c4'
      c.fillRect(70, 188, 116, 9)
      const map = new THREE.CanvasTexture(e)
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      map.colorSpace = THREE.SRGBColorSpace
      map.anisotropy = 8
      map.repeat.set(1 / 2.4, 1 / 2.9)
      far.set(name, new THREE.MeshStandardMaterial({ map, roughness: 0.9, vertexColors: true, side: THREE.DoubleSide }))
    } else far.set(name, material)
  }
  // ciel simple pour les reflets des vitres, sans soleil (pas d'éblouissement)
  const sky = new THREE.Scene()
  sky.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying float h; void main(){ vec3 c = h > 0. ? mix(vec3(.75,.82,.88), vec3(.28,.46,.72), pow(h,.6)) : vec3(.16,.15,.13); gl_FragColor = vec4(c,1.); }' })))
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(sky).texture
  pmrem.dispose()
  const glass = new THREE.MeshStandardMaterial({ color: '#7f98a8', roughness: 0.1, metalness: 0.2, envMap: environment, envMapIntensity: 1.1 })
  const trim = new THREE.MeshStandardMaterial({ roughness: 0.75 })
  // plaque d'égout
  const e = document.createElement('canvas')
  e.width = e.height = 128
  const c = e.getContext('2d')!
  c.fillStyle = '#3a3b3c'
  c.fillRect(0, 0, 128, 128)
  c.strokeStyle = '#6f7072'
  c.lineWidth = 5
  for (const r of [58, 42, 22]) { c.beginPath(); c.arc(64, 64, r, 0, 7); c.stroke() }
  for (let a = 0; a < 6.3; a += 0.52) { c.beginPath(); c.moveTo(64 + 22 * Math.cos(a), 64 + 22 * Math.sin(a)); c.lineTo(64 + 42 * Math.cos(a), 64 + 42 * Math.sin(a)); c.stroke() }
  const lid = new THREE.CanvasTexture(e)
  lid.colorSpace = THREE.SRGBColorSpace
  const manhole = new THREE.MeshStandardMaterial({ map: lid, roughness: 0.6, metalness: 0.5 })
  // relief plus marqué, textures nettes de biais, salissures ; le soleil et le ciel font le reste
  for (const material of new Set([...near.values(), ...far.values()]) as Set<THREE.MeshStandardMaterial>) {
    material.normalScale.setScalar(1.6)
    if (material.map) material.map.anisotropy = renderer.capabilities.getMaxAnisotropy()
    weather(material)
  }
  glass.envMap = null // les vitres reflètent le vrai ciel avec ses nuages
  glass.envMapIntensity = 1.6
  for (const set of [near, far]) (set.get('asphalte') as THREE.MeshStandardMaterial).color.multiply(new THREE.Color('#ffefdc')) // compense le bleu du ciel reflété
  // routes : trottoirs, bordures, caniveaux et pavés recevaient le même bleu du ciel reflété, sans la compensation de l'asphalte (trottoirs et pavés bleutés) ; &routes=non : sans
  if (!(typeof location !== 'undefined' && location.search.includes('routes=non'))) {
    for (const [name, amount] of Object.entries({ asphalte: 0.7, trottoir: 0.3, trottoir_chaud: 0.3, bordure: 0.3, caniveau: 0.3, pave_gres: 0.3, paves: 0.3, trottoir_enrobe: 0.7, trottoir_brique: 0.35 })) for (const m of new Set([near.get(name)!, far.get(name)!])) neutralRoad(m, amount)
    // lot 5 : Street View (Outreau, Le Portel, Saint-Martin, Wimille, Wimereux, Boulogne, juin 2025) montre un enrobé gris moyen (~115-135 sur 255) ; le jeu était à ~70 (brun, R>G>B), même au soleil : éclairci ~×2 après éclairage, teinte rendue neutre
    for (const m of new Set([near.get('asphalte')!, far.get('asphalte')!])) (m as THREE.MeshStandardMaterial).color.multiply(new THREE.Color(1.85, 1.98, 2.08))
    for (const m of new Set([near.get('trottoir_enrobe')!, far.get('trottoir_enrobe')!])) (m as THREE.MeshStandardMaterial).color.multiply(new THREE.Color(0.72, 0.72, 0.72)) // lot 6 : trottoir d'enrobé rendu à ~185 sur 255 au soleil, Street View ~110-130 (rue du Docteur Degand, juin 2025)
    for (const [name, tint] of Object.entries({ trottoir: '#ffeedb', trottoir_chaud: '#fff0de', bordure: '#fff1df', caniveau: '#ffefdc' })) for (const m of new Set([near.get(name)!, far.get(name)!])) (m as THREE.MeshStandardMaterial).color.multiply(new THREE.Color(tint))
  }
  // verre de devanture : transparent, reflet discret (le verre opaque des fenêtres cacherait l'intérieur des commerces)
  const vitrage = new THREE.MeshStandardMaterial({ color: '#b4c6d0', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })
  near.set('vitrage', vitrage); far.set('vitrage', vitrage)
  // fond des devantures : s'allume la nuit comme les enseignes (intérieur de commerce éclairé, lisible derrière le verre)
  const interieur = new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true, side: THREE.DoubleSide })
  glow(interieur, 'vice-interieur', 'diffuseColor.rgb * 2.2')
  near.set('interieur', interieur); far.set('interieur', interieur)
  litWindows(glass)
  for (const name of ['peinture', 'peinture_jaune']) { const paint = near.get(name) as THREE.MeshStandardMaterial; paint.polygonOffset = true; paint.polygonOffsetFactor = -2 }
  // parking sur le toit du Centre Liane : sol d'après la photo aérienne, béton des blocs et de la rampe
  const quais = new THREE.TextureLoader().load('/textures/boulogne/liane-station.jpg'); quais.colorSpace = THREE.SRGBColorSpace; quais.anisotropy = 8
  const plaque = document.createElement('canvas'); plaque.width = 256; plaque.height = 64
  const trait = plaque.getContext('2d')!; trait.fillStyle = '#123f73'; trait.fillRect(0, 0, 256, 64); trait.fillStyle = '#fff'; trait.font = 'bold 30px sans-serif'; trait.textAlign = 'center'; trait.fillText('Station Liane', 128, 42)
  const nom = new THREE.CanvasTexture(plaque); nom.colorSpace = THREE.SRGBColorSpace
  const dalle = new THREE.TextureLoader().load('/textures/boulogne/liane-toit.jpg'); dalle.colorSpace = THREE.SRGBColorSpace; dalle.anisotropy = 8
  for (const table of [near, far]) {
    table.set('liane_toit', new THREE.MeshStandardMaterial({ map: dalle, roughness: 0.92, vertexColors: true }))
    table.set('liane_station', new THREE.MeshStandardMaterial({ map: quais, roughness: 0.93, vertexColors: true, side: THREE.DoubleSide }))
    table.set('liane_verre', new THREE.MeshStandardMaterial({ color: '#a9c6d4', transparent: true, opacity: 0.32, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide, vertexColors: true }))
    table.set('liane_nom', new THREE.MeshStandardMaterial({ map: nom, roughness: 0.6, vertexColors: true }))
    table.set('liane_panneau', new THREE.MeshStandardMaterial({ color: '#d8d6cf', roughness: 0.9, vertexColors: true, flatShading: true }))
    table.set('liane_vitrine', new THREE.MeshStandardMaterial({ color: '#252c33', roughness: 0.25, metalness: 0.3, vertexColors: true }))
    table.set('liane_beton', new THREE.MeshStandardMaterial({ color: '#b9b5aa', roughness: 0.95, vertexColors: true, side: THREE.DoubleSide }))
  }
  return { near, far, glass, trim, manhole, nature: createNature(), lights: await createLights() }
}
export type Materials = Awaited<ReturnType<typeof createMaterials>>

// prépare les programmes graphiques avant leur première apparition, sans bloquer
export async function warmUp(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, materials: Materials, others: THREE.Material[]) {
  const group = new THREE.Group()
  const quad = new THREE.PlaneGeometry(1, 1)
  quad.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12).fill(1), 3))
  for (const material of new Set([...materials.near.values(), ...materials.far.values(), ...others])) { const m = new THREE.Mesh(quad, material); m.receiveShadow = true; group.add(m) }
  for (const material of [materials.trim, materials.glass, materials.manhole]) {
    const m = new THREE.InstancedMesh(quad, material, 1)
    m.setColorAt(0, new THREE.Color())
    m.receiveShadow = true
    group.add(m)
  }
  const at = { x: 0, y: 0, z: 0 }
  group.add(materials.nature.build([0, 1, 2].map((kind) => ({ ...at, size: 1, kind, turn: 0 })), (['haie', 'banc'] as const).map((kind) => ({ ...at, angle: 0, kind })), [{ ...at, angle: 0, color: '#ffffff' }]))
  await renderer.compileAsync(group, camera, scene)
  group.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose() })
  quad.dispose()
}

// lampadaires : mât, tête qui luit la nuit et flaque de lumière au sol (aucune vraie lampe : coût constant)
async function createLights() {
  // de loin : silhouette simple aux mêmes mesures que le lampadaire du jeu (8,7 m, bras de 2,7 m), tout noir
  const pole = new THREE.CylinderGeometry(0.1, 0.16, 8.4, 6).translate(0, 4.2, 0)
  const arm = new THREE.BoxGeometry(0.1, 0.1, 2.7).translate(0, 8.4, 1.35)
  const head = new THREE.BoxGeometry(0.34, 0.16, 0.7).translate(0, 8.38, 2.7)
  const metal = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6, metalness: 0.2 })
  const lamp = new THREE.MeshStandardMaterial({ color: '#d8d4c4', roughness: 0.3 })
  glow(lamp, 'vice-lamp', 'vec3(3.4, 2.4, 1.2)')
  const e = document.createElement('canvas')
  e.width = e.height = 64
  const c = e.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,196,120,0.75)')
  g.addColorStop(0.6, 'rgba(255,180,100,0.22)')
  g.addColorStop(1, 'rgba(255,170,90,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const pool = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(e), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 })
  const disc = new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2).translate(0, 0.22, 2.7)
  // de près : le vrai lampadaire du jeu (public/models/boulogne/lampadaire.glb, tout noir), vitre de la lampe qui luit la nuit ; sinon la silhouette simple
  const parts: { geometry: THREE.BufferGeometry; material: THREE.Material }[] = []
  try {
    const gltf = await new GLTFLoader().loadAsync('/models/boulogne/lampadaire.glb')
    gltf.scene.updateMatrixWorld(true)
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const material = o.material as THREE.MeshStandardMaterial
      material.metalness = Math.min(material.metalness, 0.2); material.roughness = Math.max(material.roughness, 0.6)
      if (/glass/i.test(material.name)) glow(material, 'vice-lamp-vitre', 'vec3(3.4, 2.4, 1.2)')
      parts.push({ geometry: o.geometry.clone().applyMatrix4(o.matrixWorld), material })
    })
  } catch (e) { console.warn('lampadaire du jeu introuvable, silhouette simple', e) }
  function build(lamps: Lamp[], dark: boolean) {
    const out: THREE.InstancedMesh[] = []
    if (!lamps.length) return out
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3()
    const simples: (readonly [THREE.BufferGeometry, THREE.Material])[] = dark && parts.length ? parts.map((x) => [x.geometry, x.material] as const) : [[pole, metal], [arm, metal], [head, lamp]]
    for (const [geometry, material] of [...simples, ...(dark ? [[disc, pool] as const] : [])]) {
      const mesh = new THREE.InstancedMesh(geometry, material, lamps.length)
      lamps.forEach((l, i) => mesh.setMatrixAt(i, m.compose(v.set(l.x, l.y, l.z), q.setFromAxisAngle(up, l.angle), one)))
      mesh.computeBoundingSphere()
      mesh.userData = { shared: true, pool: material === pool, noAO: material === pool }
      if (material === pool) mesh.visible = false
      out.push(mesh)
    }
    return out
  }
  return { build }
}

// toutes les enseignes et plaques d'un secteur : une seule image et un seul appel de dessin
function signBoards(signs: Sign[]) {
  const list = signs.slice(0, 128)
  if (!list.length) return null
  const e = document.createElement('canvas')
  e.width = 2048
  e.height = Math.ceil(list.length / 4) * 64
  const c = e.getContext('2d')!
  const positions: number[] = [], uvs: number[] = []
  list.forEach((s, i) => {
    const u = (i % 4) * 512, v = Math.floor(i / 4) * 64
    const colour = s.kind === 'rue' ? '#1b3f7a' : s.kind === 'public' ? '#e8e4d8' : ['#203b57', '#6b2430', '#2e4b3b', '#2d2f33', '#7a4a1e'][s.text.length % 5]!
    c.fillStyle = colour
    c.fillRect(u, v, 512, 64)
    c.strokeStyle = '#d9d4c6'
    c.lineWidth = 3
    c.strokeRect(u + 4, v + 4, 504, 56)
    c.fillStyle = s.kind === 'public' ? '#22262b' : '#f4f1e8'
    c.font = '600 34px system-ui'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(s.text, u + 256, v + 34, 480)
    const w = s.width / 2, h = s.width / 16, cos = Math.cos(s.angle), sin = Math.sin(s.angle)
    // plaques de rue visibles des deux côtés
    for (const side of s.kind === 'rue' ? [1, -1] : [1]) {
      const corner = (a: number, b: number) => { positions.push(s.x + cos * a * w * side + sin * 0.05 * side, s.y + b * h, s.z - sin * a * w * side + cos * 0.05 * side); uvs.push((u + (a + 1) * 256) / 2048, 1 - (v + (1 - b) * 32) / e.height) }
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) corner(a, b)
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  const map = new THREE.CanvasTexture(e)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.5 })
  glow(material, 'vice-sign', 'diffuseColor.rgb * 1.3')
  return new THREE.Mesh(geometry, material)
}

const unit = new THREE.BoxGeometry(1, 1, 1)
const disc = new THREE.CylinderGeometry(0.5, 0.5, 1, 16)
const ball = new THREE.SphereGeometry(0.5, 10, 7)
const STREET = ['asphalte', 'trottoir', 'trottoir_chaud', 'trottoir_brique', 'paves', 'pave_gres', 'trottoir_enrobe', 'velo_rouge', 'velo_vert', 'velo_bleu', 'piste_enrobe', 'piste_beton', 'terre_battue', 'enrobe_rouge', 'pave_rouge', 'herbe', 'caniveau', 'allee', 'gravillon', 'peinture', 'peinture_jaune', 'bande_brique', 'dalle_sombre', 'pave_lille', 'vitrage', 'interieur']
function toGroup(mesh: Mesh, materials: Materials, level: 'near' | 'far') {
  const group = new THREE.Group()
  for (const [name, s] of mesh.surfaces) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(s.positions, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(s.uvs, 2))
    g.setAttribute('color', new THREE.Float32BufferAttribute(s.colors, 3))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const base = materials[level].get(name)!
    const m = new THREE.Mesh(g, name === 'pave_lille' || name === 'bande_brique' || name === 'dalle_sombre' ? shade(base) : base) // sol de la rue : même lumière d'ombre
    m.castShadow = level === 'near' && !STREET.includes(name)
    m.receiveShadow = true
    group.add(m)
  }
  // fenêtres, cadres, volets, cheminées… : une seule boîte instanciée par îlot
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), color = new THREE.Color()
  const big = (b: Mesh['boxes'][number]) => Math.max(b[3], b[4]) > 0.8 && b[5] > 0.1 || b[4] > 2
  for (const [list, material, shape, shadow] of [[mesh.boxes.filter(big), materials.trim, unit, true], [mesh.boxes.filter((b) => !big(b)), materials.trim, unit, false], [mesh.glass, materials.glass, unit, false], [mesh.discs, materials.manhole, disc, false], [mesh.rounds ?? [], materials.trim, disc, false], [mesh.blobs ?? [], materials.trim, ball, false]] as const) {
    if (!list.length) continue
    const instances = new THREE.InstancedMesh(shape, material, list.length)
    list.forEach(([x, y, z, w, h, d, angle, tone], i) => {
      matrix.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, angle), new THREE.Vector3(w, h, d))
      instances.setMatrixAt(i, matrix)
      instances.setColorAt(i, color.set(tone))
    })
    instances.computeBoundingSphere()
    instances.castShadow = shadow && level === 'near'
    instances.receiveShadow = true
    group.add(instances)
  }
  if (mesh.own) { // façades reconstruites : mêmes matières, lumière d'ombre neutre
    const local = (map: Map<string, THREE.Material>) => new Map([...map].map(([k, m]) => [k, shade(m)]))
    group.add(toGroup(mesh.own, { ...materials, near: local(materials.near), far: local(materials.far), trim: shade(materials.trim) } as Materials, level))
  }
  return group
}

const release = (group: THREE.Group) => {
  group.traverse((child) => { // aussi les sous-groupes (enseignes, espaces des remparts)
    if (child === group || !(child as THREE.Mesh).geometry) return
    if (child.userData.shared && !(child instanceof THREE.InstancedMesh)) return
    if (child instanceof THREE.InstancedMesh) child.dispose() // la géométrie « boîte » est partagée
    else (child as THREE.Mesh).geometry.dispose()
  })
  group.removeFromParent()
}

// relief d'un secteur voisin, lu une seule fois pour tous (hors de la zone couverte : null)
const relief = new Map<string, Promise<Sector | null>>()
const voisin = (id: string) => relief.get(id) ?? relief.set(id, fetch(`/data/boulogne/${id}.json`).then((r) => (r.ok ? r.json() as Promise<Sector> : null)).catch(() => null)).get(id)!

export async function createDistrict(sector: Sector, ground: Ground, attributes: Attributes[], materials: Materials, decor: Decor, reserve?: { x: number; z: number; count: number }, osm: Osm = { points: [], lines: [] }, pause: () => Promise<unknown> = async () => {}, site: { hidden: Set<number>; obstacles: Obstacle[] } = { hidden: new Set(), obstacles: [] }) {
  const root = new THREE.Group()
  // maillages dessinés une seule fois (place, rond-point, espaces) : gardés pour pouvoir les redessiner après une correction
  const fixes: Array<{ mesh: Mesh; group: THREE.Group }> = []
  const fixe = (mesh: Mesh) => { const group = toGroup(maillage(mesh, sector.id), materials, 'near'); fixes.push({ mesh, group }); root.add(group) }
  const prints = sector.buildings.map((b) => footprint(b.ring))
  const water = ground.water.map((rings) => rings[0]!).map((r) => Array.from({ length: r.length / 2 }, (_, i) => ({ x: r[i * 2]! / 10, y: r[i * 2 + 1]! / 10 })))
  const context: Context = {
    sector, attributes, prints, neighbours: occupancy(prints),
    // « portuaire » : de l'eau à moins de 80 m
    nearWater: (x, y) => water.some((w) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => inside(w, x + 80 * Math.cos(k * Math.PI / 4), y + 80 * Math.sin(k * Math.PI / 4)))),
    streets: sector.roads.filter((r) => r.kind !== 'Sentier' && r.kind !== 'Escalier').flatMap((r) => Array.from({ length: r.pts.length / 3 - 1 }, (_, i) => [r.pts[i * 3]! / 10, r.pts[i * 3 + 2]! / 10, r.pts[i * 3 + 3]! / 10, r.pts[i * 3 + 5]! / 10])),
  }
  // rues au sol qui sortent du secteur : sans le relief du voisin, elles passeraient sous son sol (486 voies sur 8 792 à plus de 30 cm) ; &bords=non : revoir avant
  if (!(typeof location !== 'undefined' && location.search.includes('bords=non'))) {
    const lent = new Set<string>()
    for (const [i, r] of sector.roads.entries()) if (!r.level) { // champs larges des fiches compris : ils débordent plus loin que la chaussée
      const large = Math.max(0, ...(RELEVES[sector.id]?.[i]?.fiche?.herbe ?? []).map((h) => h[3] + (h[4] ?? 0)))
      for (let k = 0; k < r.pts.length; k += 3) for (const [dx, dz] of large > 4 ? [[-large, 0], [large, 0], [0, -large], [0, large]] as const : [[0, 0]] as const) lent.add(`${Math.floor((r.pts[k]! / 10 + dx + 601250) / 500)}_${Math.floor((7070750 - r.pts[k + 2]! / 10 - dz) / 500)}`)
    }
    lent.delete(sector.id)
    for (const v of sector.beside ?? []) lent.delete(v.id)
    const voisins = (await Promise.all([...lent].map(voisin))).filter((v) => v !== null)
    if (voisins.length) { sector.beside = [...(sector.beside ?? []), ...voisins]; sector.emprunte = true }
  }
  if (!FICHES_OFF && Object.values(RELEVES[sector.id] ?? {}).some((r) => r.fiche)) sector.recoupe = true
  const net = streetNetwork(sector, context)
  type Slice = [Road, number, number]
  type Chunk = { x: number; z: number; ids: number[]; slices: Slice[]; far: THREE.Group | null; near: THREE.Group | null; obstacles: Obstacle[]; mesh: { near?: Mesh; far?: Mesh } }
  await pause() // préparation étalée sur plusieurs images : pas d'à-coup en roulant
  const crossingsRead = realCrossings(net, osm)
  const city = urbanise(sector, net, prints, osm, (x, z) => water.some((w) => inside(w, x, z)))
  await pause()
  const items = furnish(sector, net, decor)
  await pause()
  items.trees.push(...city.trees)
  items.trees = items.trees.filter((t) => !water.some((w) => inside(w, t.x, t.z))) // pas d'arbre dans l'eau
  if (manualOn(sector.id)) {
    // rien d'automatique sur la chaussée du rond-point (voitures garées, poteaux, panneaux)
    const free = (x: number, z: number) => !inZone(sector.id, x, z)
    const added = details(sector)
    items.cars = items.cars.filter((c) => free(c.x, c.z))
    items.trees = items.trees.filter((c) => free(c.x, c.z))
    items.props = items.props.filter((c) => free(c.x, c.z))
    city.boxes.splice(0, city.boxes.length, ...city.boxes.filter((b) => free(b[0], b[2])))
    city.obstacles.splice(0, city.obstacles.length, ...city.obstacles.filter((o) => free(o[0], o[1])))
    items.cars.push(...added.cars)
    items.props.push(...added.hedges)
    items.trees.push(...added.trees)
    city.lamps.splice(0, city.lamps.length, ...city.lamps.filter((l) => free(l.x, l.z)), ...added.lamps)
    city.obstacles.push(...added.obstacles)
    const shape = emptyMesh()
    gambetta(shape, sector, ROAD)
    fixe(shape)
  }
  // giratoires tracés : rien d'automatique dans leur emprise (elle peut déborder sur le secteur voisin)
  const hors = (x: number, z: number) => !inGiratoire(x, z)
  items.cars = items.cars.filter((c) => hors(c.x, c.z))
  items.trees = items.trees.filter((c) => hors(c.x, c.z))
  items.props = items.props.filter((c) => hors(c.x, c.z))
  city.boxes.splice(0, city.boxes.length, ...city.boxes.filter((b) => hors(b[0], b[2])))
  city.obstacles.splice(0, city.obstacles.length, ...city.obstacles.filter((o) => hors(o[0], o[1])))
  city.lamps.splice(0, city.lamps.length, ...city.lamps.filter((l) => hors(l.x, l.z)))
  for (const g of giratoiresDu(sector.id)) {
    const added = g.equipements(sector)
    items.trees.push(...added.trees)
    city.lamps.push(...added.lamps)
    city.obstacles.push(...added.obstacles)
    const shape = emptyMesh()
    dessiner(g, shape, sector, ROAD)
    fixe(shape)
  }
  const parkingToit = liane(sector)
  if (parkingToit) fixe(parkingToit.mesh())
  const gare = station(sector, (x, z) => net.inBuilding(x, z))
  if (gare) fixe(gare.mesh)
  items.trees.push(...rangees(net, sector))
  items.trees = items.trees.filter((t) => !surChaussee(sector.id, t.x, t.z)) // quais de la Station Liane
  const peint = emptyMesh()
  marques(peint, sector)
  if (peint.surfaces.size) fixe(peint)
  const placeCars = new Set<unknown>(), rueCars = new Set<unknown>() // rueCars : voitures fixes de la rue Saint-Jean, jamais rendues conduisibles
  if (placeOn(sector.id)) {
    // place de la Résistance tracée à la main : plus rien d'automatique à l'intérieur (voitures, arbres, mobilier, passants)
    const free = (x: number, z: number) => !inPlace(sector.id, x, z)
    const keep = (x: number, z: number) => free(x, z) || z < 30 // panneaux et lampadaires réels du couloir nord (Street View) : gardés
    const added = placeDetails(sector)
    items.cars = items.cars.filter((c) => free(c.x, c.z))
    items.trees = items.trees.filter((c) => free(c.x, c.z))
    items.props = items.props.filter((c) => keep(c.x, c.z))
    city.boxes.splice(0, city.boxes.length, ...city.boxes.filter((b) => keep(b[0], b[2])))
    city.obstacles.splice(0, city.obstacles.length, ...city.obstacles.filter((o) => keep(o[0], o[1])))
    city.lamps.splice(0, city.lamps.length, ...city.lamps.filter((l) => keep(l.x, l.z)))
    items.cars.push(...added.cars)
    added.cars.forEach((c) => placeCars.add(c))
    city.obstacles.push(...added.obstacles)
    const shape = emptyMesh()
    placeMesh(shape, sector, ROAD)
    const rue = saintJeanDetails(sector)
    items.cars.push(...rue.cars)
    rue.cars.forEach((c) => rueCars.add(c))
    city.obstacles.push(...rue.obstacles)
    shape.boxes.push(...rue.boxes)
    fixe(shape)
  }
  // plus aucune voiture dans le monde (demande du 20/12) : trottinettes, monoroue, Motobécane et Scania restent
  items.cars = []
  // places laissées aux voitures conduisibles : retirées du décor fixe
  const reserved: typeof items.cars = []
  // près de la place seules les voitures rangées dans une place tracée sont retenues (pas de voiture de rue posée au milieu des pavés)
  if (reserve) for (const car of [...items.cars].filter((c) => !rueCars.has(c) && (placeCars.has(c) || !placeNear(sector.id, c.x, c.z))).sort((a, b) => Math.hypot(a.x - reserve.x, a.z - reserve.z) - Math.hypot(b.x - reserve.x, b.z - reserve.z))) {
    if (reserved.length < reserve.count && reserved.every((other) => Math.hypot(other.x - car.x, other.z - car.z) > 11)) reserved.push(car)
  }
  // et de la place pour sortir : pas de voiture fixe devant, derrière ni à côté
  items.cars = items.cars.filter((car) => reserved.every((other) => Math.hypot(other.x - car.x, other.z - car.z) > 7.5))
  // objets posés à la main avec l'éditeur (après les filtres : rien n'est retiré)
  const miens = pourSecteur(sector, net)
  // éléments du jeu : photographiés tels quels, puis corrigés (déplacés, tournés, retirés) d'après mes-objets.json
  // rues à fiche : les lampadaires sont ceux observés (poteaux à lampe PL, lampes de façade M), pas ceux de la règle
  // d'abord tout retirer, puis poser : un tronçon ne doit pas effacer les lampes de son voisin
  const fiches = FICHES_OFF ? [] : net.roads.flatMap((road) => { const fiche = RELEVES[sector.id]?.[road.index]?.fiche; return fiche ? [{ road, fiche }] : [] })
  for (const { road } of fiches) {
    const axe = Array.from({ length: Math.ceil(road.length / 4) + 1 }, (_, i) => frame(road, Math.min(road.length, i * 4)))
    city.lamps.splice(0, city.lamps.length, ...city.lamps.filter((l) => axe.every((f) => Math.hypot(l.x - f.x, l.z - f.z) > road.w / 2 + 3)))
  }
  for (const { road, fiche } of fiches) {
    const axe = Array.from({ length: Math.ceil(road.length / 4) + 1 }, (_, i) => frame(road, Math.min(road.length, i * 4)))
    items.trees = items.trees.filter((t) => axe.every((f) => Math.hypot(t.x - f.x, t.z - f.z) > road.w / 2 + 1.8))
    items.props = items.props.filter((t) => axe.every((f, i) => { const side = (t.x - f.x) * f.nx + (t.z - f.z) * f.nz > 0 ? 1 : -1; return Math.hypot(t.x - f.x, t.z - f.z) > road.w / 2 + Math.max(1.3, walkWidth(net, road, i * 4, side)) + 0.6 }))
    if (fiche.passage) { const f = frame(road, fiche.passage.s); items.trees = items.trees.filter((t) => Math.hypot(t.x - f.x, t.z - f.z) > 11) } // la cime traversait le mur du pont
    // hors de la carte du secteur (voie qui dépasse sur le voisin), la hauteur de la voie remplace celle d'un relief qui n'existe pas là
    const hauteurRue = (x: number, z: number, y: number) => { const t = terrainOf(sector, x, z); return t ? surfaceAt(t, x, z) : y }
    for (const [side, type, de, a, ecart = 0] of fiche.clotures ?? []) if (type === 'H' && HAIES_AUTO) for (let s = de; s < Math.min(a, road.length); s += 0.6) {
      const f = frame(road, s), o = side * (road.w / 2 + Math.max(1.3, walkWidth(net, road, s, side)) + 0.6 + ecart), x = f.x + f.nx * o, z = f.z + f.nz * o
      if (!net.inBuilding(x, z) && !net.onRoad(x, z, road.id, 2)) items.props.push({ x, y: hauteurRue(x, z, f.y), z, angle: Math.abs(Math.sin(s * 12.9898) * 43758.5453) % 6.28, kind: 'haie' })
    }
    for (const [type, s, side] of fiche.objets) if (type === 'PL' || type === 'M' || type === 'L') {
      const f = frame(road, s), o = side * (road.w / 2 + (type === 'L' ? 1 : 0.3)), x = f.x + f.nx * o, z = f.z + f.nz * o
      city.lamps.push({ x, y: hauteurRue(x, z, f.y), z, angle: Math.atan2(-side * f.nx, -side * f.nz), real: true, haut: type === 'L' ? 3.5 : type === 'PL' ? 1.9 : 0.2 })
    }
  }
  if (!FICHES_OFF) { const libre = (o: { x: number; z: number }) => DEGAGE.every(([x, z, r]) => Math.hypot(o.x - x, o.z - z) > r); items.trees = items.trees.filter(libre); items.props = items.props.filter(libre) }
  for (const { road, fiche } of fiches) for (const [s, side, textes] of fiche.panneaux ?? []) {
    const f = frame(road, s), o = side * (road.w / 2 + Math.max(1.3, walkWidth(net, road, s, side)) + 0.1), x = f.x + f.nx * o, z = f.z + f.nz * o
    textes.forEach((text, i) => { for (const retour of [0, Math.PI]) city.signs.push({ x, y: surfaceAt(sector, x, z) + 2.55 - i * 0.28, z, angle: Math.atan2(f.dx, f.dz) + retour, text, kind: 'public', width: 1.8 }) })
  }
  for (const { road } of fiches) for (let s = 0; s < road.length; s += 0.4) {
    const f = frame(road, s)
    for (let o = -road.w / 2 - 0.3; o <= road.w / 2 + 0.3; o += 0.4) SANS_TOUFFES.add(caseTouffe(f.x + f.nx * o, f.z + f.nz * o))
  }
  // rien de l'habillage automatique ne reste planté sur la chaussée de la Station Liane
  city.boxes.splice(0, city.boxes.length, ...city.boxes.filter((b) => !surChaussee(sector.id, b[0], b[2])))
  city.obstacles.splice(0, city.obstacles.length, ...city.obstacles.filter((o) => !surChaussee(sector.id, o[0], o[1])))
  items.props = items.props.filter((p) => !surChaussee(sector.id, p.x, p.z))
  const registre = capturer(items.trees, items.props, items.cars, city.lamps)
  const origine = { trees: [...items.trees], props: [...items.props], cars: [...items.cars], lamps: [...city.lamps] }
  const yAt = (x: number, z: number) => surfaceAt(sector, x, z) + (net.onRoad(x, z) ? ROAD : net.onWalk(x, z))
  const refaire = () => {
    const absents = appliquer(registre, yAt), reste = <T,>(l: T[]) => l.filter((q) => !absents.has(q as never))
    items.trees = [...reste(origine.trees), ...miens.trees]; items.props = [...reste(origine.props), ...miens.props]; items.cars = [] // voitures retirées (les objets de mes-objets.json ne sont pas touchés)
    city.lamps.splice(0, city.lamps.length, ...reste(origine.lamps), ...miens.lamps)
  }
  refaire()
  // contours d'eau IGN : les anneaux intérieurs sont des îles
  const lakes = ground.water.map((rings) => rings.map((r) => footprint(r).points))
  const ground3 = world(sector, context, net, [...solids(items), ...(gare?.obstacles ?? []), ...city.obstacles, ...site.obstacles, ...lot1Obstacles(sector.id), ...commerceObstacles(sector.id), ...espacesObstacles(sector.id), ...obstaclesLampadaires(sector)], (x, z) => lakes.some((rings) => rings.reduce((wet, ring) => inside(ring, x, z) ? !wet : wet, false)), parkingToit)
  const chunks = new Map<string, Chunk>()
  const chunkAt = (x: number, z: number) => {
    const i = Math.floor(x / CHUNK), j = Math.floor(z / CHUNK)
    let c = chunks.get(`${i},${j}`)
    if (!c) chunks.set(`${i},${j}`, c = { x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK, ids: [], slices: [], far: null, near: null, obstacles: [], mesh: {} })
    return c
  }
  // les bâtiments remplacés par un monument ne sont pas redessinés (leurs collisions restent)
  let masques = batimentsMasques(sector.id) // bâtiments masqués avec l'éditeur (leurs collisions restent)
  const centre = (id: number) => [(prints[id]!.box[0] + prints[id]!.box[2]) / 2, (prints[id]!.box[1] + prints[id]!.box[3]) / 2] as const
  prints.forEach((_, id) => site.hidden.has(id) || masques.has(id) || chunkAt(...centre(id)).ids.push(id))
  // rues coupées en tranches de 20 m au plus
  let voiesMasquees = routesMasquees(sector.id)
  const tranches = (road: Road) => Array.from({ length: Math.max(0, Math.ceil((road.length - 0.1) / 20)) }, (_, k) => { const from = k * 20, to = Math.min(road.length, from + 20), middle = frame(road, (from + to) / 2); return { from, to, chunk: chunkAt(middle.x, middle.z) } })
  for (const road of net.roads) if (!voiesMasquees.has(road.index)) for (const t of tranches(road)) t.chunk.slices.push([road, t.from, t.to])
  // bâtiments et voies déplacés ou tournés (éditeur et jeu) : la copie est dessinée seule, puis posée avec une translation et une rotation complète (pivot au centre, au niveau du sol)
  const groupeDeplaces = new THREE.Group()
  root.add(groupeDeplaces)
  const rebatirDeplaces = () => {
    for (const g of [...groupeDeplaces.children] as THREE.Group[]) release(g)
    const poser = (mesh: Mesh, cx: number, cz: number, c: { x?: number; y?: number; z?: number; angle?: number; q?: number[] }, tag: Record<string, number | string>) => {
      const y0 = ground3.height(cx, cz), inner = toGroup(mesh, materials, 'near'), wrap = new THREE.Group()
      inner.position.set(-cx, -y0, -cz); wrap.add(inner)
      wrap.position.set(cx + (c.x ?? 0), y0 + (c.y ?? 0), cz + (c.z ?? 0))
      if (c.q) wrap.quaternion.set(c.q[0]!, c.q[1]!, c.q[2]!, c.q[3]!); else wrap.rotation.y = c.angle ?? 0
      wrap.traverse((o) => Object.assign(o.userData, tag))
      groupeDeplaces.add(wrap)
    }
    for (const { n, c } of deplaces(sector.id, 'bat')) {
      if (!prints[n]) continue
      const mesh = emptyMesh()
      detailed(mesh, context, n)
      poser(mesh, ...centre(n), c, { bat: n, secteur: sector.id })
    }
    for (const { n, c } of deplaces(sector.id, 'route')) {
      const road = net.roads.find((r) => r.index === n)
      if (!road) continue
      const mesh = emptyMesh(), m = road.pts[Math.floor(road.pts.length / 2)]!
      for (const t of tranches(road)) street(mesh, [], net, road, t.from, t.to, true)
      poser(mesh, m[0], m[2], c, { route: n, secteur: sector.id })
    }
  }
  rebatirDeplaces()
  for (const q of [...items.trees, ...items.cars, ...items.props, ...city.lamps]) chunkAt(q.x, q.z)
  for (const b of city.boxes) chunkAt(b[0], b[2])
  await pause()
  // lot 1 de la rue de Lille : pas de panneau automatique plaqué sur les façades reconstruites
  const rebuilt = LOT1.filter((i) => lot1On(sector.id, i)).map((i) => footprint(sector.buildings[i]!.ring).points)
  const enseignesAffichees = () => enseignes(sector.id, city.signs.filter((s) => !inGiratoire(s.x, s.z)).filter((s) => s.kind === 'rue' || !rebuilt.some((r) => r.some((q, i) => { const n = r[(i + 1) % r.length]!, dx = n.x - q.x, dz = n.y - q.y, t = Math.max(0, Math.min(1, ((s.x - q.x) * dx + (s.z - q.y) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(s.x - q.x - dx * t, s.z - q.y - dz * t) < 0.6 }))))
  const enseignesVisibles = () => enseignesAffichees().map((e) => e.s)
  let boards = signBoards(enseignesVisibles())
  if (boards) root.add(boards)
  const public_ = emptyMesh()
  espaces(public_, sector)
  if (public_.boxes.length || public_.surfaces.size) fixe(public_)
  for (const sign of commerceSigns(sector, materials.glass.envMap)) root.add(sign)
  const shopSigns = lot1Signs({ sector }, materials.glass.envMap)
  if (shopSigns) root.add(shopSigns)
  type Job = { chunk: Chunk; level: 'near' | 'far'; mesh: Mesh; obstacles: Obstacle[]; next: number }
  let job: Job | null = null
  // travaille environ 4 ms puis rend la main ; vrai quand l'îlot est prêt à être envoyé à la carte graphique
  const work = (j: Job) => {
    const start = performance.now(), { chunk, level, mesh } = j, total = chunk.ids.length + chunk.slices.length
    while (j.next < total && performance.now() - start < 4) {
      if (j.next < chunk.ids.length) (level === 'near' ? detailed : simple)(mesh, context, chunk.ids[j.next]!)
      else { const [road, from, to] = chunk.slices[j.next - chunk.ids.length]!; street(mesh, j.obstacles, net, road, from, to, level === 'near') }
      j.next++
    }
    return j.next >= total
  }
  // arbres et voitures à tous les niveaux ; haies et petit mobilier de près seulement ; lampadaires
  const extras = (group: THREE.Group, chunk: Chunk, level: 'near' | 'far') => {
    const here = (q: { x: number; z: number }) => Math.floor(q.x / CHUNK) === Math.floor(chunk.x / CHUNK) && Math.floor(q.z / CHUNK) === Math.floor(chunk.z / CHUNK)
    const extra = materials.nature.build(items.trees.filter(here), level === 'near' ? items.props.filter(here) : [], items.cars.filter(here), level === 'near')
    for (const child of [...extra.children]) { if (level !== 'near') child.castShadow = false; child.userData.shared = true; child.userData.extra = true; group.add(child) }
    for (const mesh of materials.lights.build(city.lamps.filter(here), level === 'near')) { mesh.userData.extra = true; group.add(mesh) }
  }
  // éditeur : redessine seulement les arbres, voitures et lampadaires d'un îlot (le reste de l'îlot ne bouge pas)
  const rafraichir = (chunk: Chunk) => {
    for (const level of ['near', 'far'] as const) {
      const group = chunk[level]
      if (!group) continue
      for (const child of [...group.children]) if (child.userData.extra) { if (child instanceof THREE.InstancedMesh) child.dispose(); group.remove(child) }
      extras(group, chunk, level)
    }
  }
  // éditeur : refait un îlot entier (pièces corrigées) ; les groupes fixes et les enseignes aussi
  const rebuildChunk = (c: Chunk) => {
    for (const level of ['near', 'far'] as const) {
      const mesh = c.mesh[level], old = c[level]
      if (!mesh || !old) continue
      const group = toGroup(maillage(mesh, sector.id), materials, level)
      extras(group, c, level)
      group.visible = old.visible
      root.add(group); release(old); c[level] = group
    }
  }
  const redessiner = (f: { mesh: Mesh; group: THREE.Group }) => { const group = toGroup(maillage(f.mesh, sector.id), materials, 'near'); root.add(group); release(f.group); f.group = group }
  const rebuildBoards = () => {
    if (boards) { boards.removeFromParent(); boards.geometry.dispose(); boards.material.map?.dispose(); boards.material.dispose() }
    boards = signBoards(enseignesVisibles())
    if (boards) root.add(boards)
  }
  // l'îlot sera reconstruit en entier au prochain passage de update()
  const videChunk = (c: Chunk) => { for (const level of ['near', 'far'] as const) { const g = c[level]; if (g) { release(g); c[level] = null } } c.mesh = {} }
  const built: number[] = []
  const district = {
    root, built, world: ground3, items, net, reserved, drivable: ((roule) => (x: number, z: number) => roule(x, z) || Boolean(parkingToit?.on(x, z)) || Boolean(gare?.on(x, z)))(drivable(net, decor.parkings)),
    // ---- éditeur d'objets
    edition: {
      registre,
      absent: (item: object) => !items.trees.includes(item as never) && !items.props.includes(item as never) && !items.cars.includes(item as never) && !city.lamps.includes(item as never),
      // à rappeler après un changement de mes-objets.json ; points = endroits touchés (null : tout le secteur) ;
      // quoi : 'objets' (arbres, voitures, lampadaires), 'pieces' (boîtes, vitres…), 'enseignes'
      corriger(points: Array<[number, number]> | null, quoi: 'objets' | 'pieces' | 'enseignes' = 'objets') {
        refaire()
        const tout = points === null
        const touches = new Set(tout ? [...chunks.values()] : points.map(([x, z]) => chunkAt(x, z)))
        if (tout || quoi === 'pieces') { for (const chunk of touches) rebuildChunk(chunk); for (const f of fixes) redessiner(f) }
        else for (const chunk of touches) rafraichir(chunk)
        if (tout || quoi === 'enseignes') rebuildBoards()
        // bâtiments masqués ou réaffichés : l'îlot du bâtiment est refait en entier
        const maintenant = batimentsMasques(sector.id), avant = masques
        masques = maintenant
        for (const id of new Set([...maintenant, ...avant])) {
          if (maintenant.has(id) === avant.has(id)) continue
          const chunk = chunkAt(...centre(id))
          if (maintenant.has(id)) chunk.ids = chunk.ids.filter((i) => i !== id); else if (!chunk.ids.includes(id)) chunk.ids.push(id)
          videChunk(chunk)
        }
        // voies masquées ou réaffichées
        const apres = routesMasquees(sector.id)
        for (const road of net.roads) {
          if (apres.has(road.index) === voiesMasquees.has(road.index)) continue
          for (const t of tranches(road)) {
            if (apres.has(road.index)) t.chunk.slices = t.chunk.slices.filter(([r, f]) => !(r === road && f === t.from)); else t.chunk.slices.push([road, t.from, t.to])
            videChunk(t.chunk)
          }
        }
        voiesMasquees = apres
        rebatirDeplaces()
        district.changed++
      },
      batimentEn: (x: number, z: number) => prints.findIndex((p, id) => !masques.has(id) && !site.hidden.has(id) && x >= p.box[0] && x <= p.box[2] && z >= p.box[1] && z <= p.box[3] && inside(p.points, x, z)),
      emprise: (id: number) => prints[id]?.points ?? [],
      secteur: sector.id,
      // la plus petite pièce (boîte, vitre, disque…) dont la surface passe par ce point
      pieceEn(x: number, y: number, z: number, tol = 0.08) {
        const ci = Math.floor(x / CHUNK), cj = Math.floor(z / CHUNK), meshes: Mesh[] = []
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const c = chunks.get(`${i},${j}`), m = c && (c.near ? c.mesh.near : c.mesh.far); if (m) meshes.push(m) }
        for (const f of fixes) meshes.push(f.mesh)
        let best: { cle: string; genre: string; b: Box; base: Box; vol: number } | null = null
        for (const m of meshes) for (const p of pieces(m, sector.id)) {
          const [bx, by, bz, w, h, d] = p.b, a = p.b[6] || 0, dx = x - bx, dz = z - bz, c = Math.cos(a), sn = Math.sin(a)
          // test écrit « positif » : une valeur invalide (NaN) n'est jamais retenue
          if (!(Math.abs(dx * c - dz * sn) <= w / 2 + tol && Math.abs(y - by) <= h / 2 + tol && Math.abs(dx * sn + dz * c) <= d / 2 + tol)) continue
          const vol = w * h * d
          if (!best || vol < best.vol) best = { cle: p.cle, genre: p.genre, b: p.b, base: p.base, vol }
        }
        return best
      },
      enseigneEn(x: number, y: number, z: number) {
        let best: { cle: string; s: Sign; d: number } | null = null
        for (const e of enseignesAffichees()) {
          const d = Math.hypot(e.s.x - x, e.s.z - z)
          if (d < Math.max(e.s.width / 2, 0.5) + 0.4 && Math.abs(e.s.y - y) < 1.5 && (!best || d < best.d)) best = { cle: e.cle, s: e.s, d }
        }
        return best
      },
      enseigne: (cle: string) => enseignesAffichees().find((e) => e.cle === cle),
      routeEn(x: number, z: number) {
        let best: { index: number; kind: string; w: number; d: number } | null = null
        for (const r of net.roads) {
          if (voiesMasquees.has(r.index)) continue
          for (let i = 0; i + 1 < r.pts.length; i++) {
            const a = r.pts[i]!, b = r.pts[i + 1]!, dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
            const d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t)
            if (d < r.w / 2 + 0.4 && (!best || d < best.d)) best = { index: r.index, kind: r.kind, w: r.w, d }
          }
        }
        return best
      },
      route: (index: number) => net.roads.find((r) => r.index === index),
    },
    changed: 0,
    counts: { ...city.counts, 'passages piétons relevés': crossingsRead }, lamps: city.lamps,
    get stats() { return { chunks: chunks.size, near: [...chunks.values()].filter((c) => c.near).length } },
    // un seul îlot en cours à la fois, le plus proche d'abord ; en vol rapide, pas de détail fin
    update(camera: THREE.Vector3, speed: number, close = HD_NEAR) {
      let todo: [Chunk, 'near' | 'far'] | null = null, best = Infinity
      for (const c of chunks.values()) {
        const d = Math.hypot(Math.max(0, Math.abs(camera.x - c.x) - CHUNK / 2), Math.max(0, camera.y - 40), Math.max(0, Math.abs(camera.z - c.z) - CHUNK / 2))
        const wanted = d < close && speed < 60 ? 'near' : 'far'
        if (!c[wanted] && !(wanted === 'far' && c.near) && d < best) { best = d; todo = [c, wanted] }
        if (c.near && d > close + 60) { release(c.near); c.near = null }
        if (c.near) c.near.visible = true
        if (c.far) c.far.visible = !c.near
      }
      if (!job && todo) job = { chunk: todo[0], level: todo[1], mesh: emptyMesh(), obstacles: [], next: 0 }
      if (!job) return
      const start = performance.now()
      if (work(job)) {
        const { chunk, level } = job
        const here = (q: { x: number; z: number }) => Math.floor(q.x / CHUNK) === Math.floor(chunk.x / CHUNK) && Math.floor(q.z / CHUNK) === Math.floor(chunk.z / CHUNK)
        // mobilier, murets et clôtures réels : de près seulement
        if (level === 'near') for (const b of city.boxes) if (here({ x: b[0], z: b[2] })) job.mesh.boxes.push(b)
        if (editeurOn()) chunk.mesh[level] = job.mesh // l'éditeur retrouve ainsi chaque pièce
        const group = toGroup(maillage(job.mesh, sector.id), materials, level)
        extras(group, chunk, level)
        root.add(group)
        chunk[level] = group
        if (level === 'near') { if (!chunk.obstacles.length) job.obstacles.forEach(ground3.add); chunk.obstacles = job.obstacles; if (chunk.far) chunk.far.visible = false }
        job = null
        this.changed++
      }
      built.push(performance.now() - start)
    },
    // obstacles du mobilier proche, pour les futures collisions
    obstacles: () => [...chunks.values()].filter((c) => c.near).flatMap((c) => c.obstacles),
    // vrai quand tous les îlots ont au moins leur volume : on peut alors cacher les anciennes boîtes
    ready: () => [...chunks.values()].every((c) => c.far || c.near),
    // définitif : l'image et la géométrie des enseignes
    free() {
      shopSigns?.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose() } })
      if (!boards) return
      boards.geometry.dispose()
      boards.material.map?.dispose()
      boards.material.dispose()
    },
    dispose() {
      // les maillages sont libérés ; le plan du quartier reste prêt pour un retour
      for (const c of chunks.values()) { if (c.near) release(c.near); if (c.far) release(c.far); c.near = c.far = null }
      job = null
      root.removeFromParent()
    },
  }
  return district
}

export type District = Awaited<ReturnType<typeof createDistrict>>
