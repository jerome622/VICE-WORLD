// Prototype technique Boulogne-sur-Mer : page séparée, désactivée sans ?boulogne=1. Ne touche pas au jeu.
import * as THREE from 'three'
import { createGrass } from './herbe'
import * as carModel from '../car-model'
const { loadCarModels } = carModel
import { buildGraph, heightAt, surfaceAt, largestComponent, route, type Ground, type Manifest, type Sector } from './data'
import { createDistrict, createMaterials, warmUp, MID_FAR } from './hd'
import { createWeather } from './meteo'
import type { Attributes } from './batiments'
import type { Decor } from './amenagements'
import { createGame, SPAWN } from './jeu'
import { installerEcranBus } from './ecran-bus'
import { installerReglageConducteur } from './poste-conduite'
import { installerReglageRetros } from './reglage-retros'
import { createWorld } from './monde'
import { createMonuments, type Monuments } from './monuments'
import { createHorizon, quayEdges, type Horizon } from './bords'
import { createEnceinte } from '../enceinte/mur'
import type { Osm } from './urbain'
import { rempartsOff, REMPARTS_SECTORS } from './remparts'
import { ASSOMBRIR_SOL, ZONES_PAVES } from './releves-routes'
import { chargerMesObjets, constructions, correctionsMonuments, editeurOn, inclines } from './mes-objets'
import { batir, batirInclines } from './constructions'
import { chargerFacade } from './facade-modele'
import { chargerTrain } from './train'
import { chargerRails } from './rails'
import { chargerRailsHistoriques } from './rails-historique'
import { createEditeur } from './editeur'
import { createGraphics, night, water, ground, soilDetail, QUALITIES, type QualityName } from './graphismes'

const PILOT = ['1203_14141'] // secteur pilote du centre-ville ; les autres gardent le rendu simple

const hud = document.querySelector<HTMLDivElement>('#hud')!
if (new URLSearchParams(location.search).get('boulogne') !== '1') {
  hud.textContent = 'Prototype Boulogne désactivé. Ajouter ?boulogne=1 à l’adresse pour l’activer.'
} else void start().catch((error: unknown) => { hud.textContent = `Erreur : ${String(error)}`; console.error(error) })

async function start() {
  const asked = new URLSearchParams(location.search).get('q') ?? localStorage.getItem('boulogne-qualite') ?? 'moyen'
  const quality: QualityName = asked in QUALITIES ? asked as QualityName : 'moyen'
  let { near: NEAR, far: FAR }: { near: number; far: number } = QUALITIES[quality] // détail complet sous NEAR, relief seul jusqu'à FAR
  // journal du chargement : chaque étape est datée et gardée ; si la page se fige, la suivante dit où
  const steps: Array<[string, number]> = []
  const stuck = localStorage.getItem('boulogne-etape')
  if (stuck) console.warn(`Le chargement précédent ne s'est pas terminé. Dernière étape : ${stuck}`)
  const step = (name: string) => {
    steps.push([name, Math.round(performance.now())])
    localStorage.setItem('boulogne-etape', name)
    console.log(`Chargement ${(performance.now() / 1000).toFixed(1)} s : ${name}`)
    if (!ready) hud.textContent = `Chargement… ${name} (${(performance.now() / 1000).toFixed(1)} s)${stuck ? ` — la dernière fois, arrêt à : ${stuck}` : ''}`
  }
  let ready = false
  addEventListener('pagehide', () => localStorage.removeItem('boulogne-etape'))
  addEventListener('error', (e) => { hud.textContent = `ERREUR : ${e.message}` })
  addEventListener('unhandledrejection', (e) => { hud.textContent = `ERREUR : ${String(e.reason)}` })
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.duration > 1000) console.warn(`Image bloquée ${Math.round(e.duration)} ms après l'étape : ${steps.at(-1)?.[0]}`) }).observe({ type: 'longtask', buffered: true })
  Object.assign(window, { __chargement: steps })
  step('liste des secteurs')
  const manifest = await (await fetch('/data/boulogne/manifest.json')).json() as Manifest
  const WATER = '#2d6b82'
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  document.body.prepend(renderer.domElement)
  const scene = new THREE.Scene()
  const query = new URLSearchParams(location.search)
  let hd = query.get('hd') !== '0' // &hd=0 ou touche H : ancien rendu, pour comparer
  const camera = new THREE.PerspectiveCamera(Number(new URLSearchParams(location.search).get('fov')) || 60, innerWidth / innerHeight, 0.5, 2500)
  step('ciel et rendu')
  const graphics = createGraphics(renderer, scene, camera, quality)
  const shadowAt = new THREE.Vector3(1e9, 0, 0)
  let shadowVersion = -1
  renderer.debug.checkShaderErrors = false // la lecture du journal de compilation bloquait 110 ms
  step('matériaux')
  await loadCarModels(renderer)
  const materials = await createMaterials(renderer)
  step('envoi des textures')
  // textures envoyées à la carte graphique une par image, au lieu de toutes à la première apparition
  const textures = new Set([...materials.near.values(), ...materials.far.values()].flatMap((m) => { const { map, normalMap } = m as THREE.MeshStandardMaterial; return [map, normalMap].filter((t) => t !== null) }))
  for (const texture of textures) { renderer.initTexture(texture); await new Promise((done) => requestAnimationFrame(done)) }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.12, metalness: 0.2 }))
  water(sea.material)
  sea.position.y = 0.2 // la mer sans relief IGN vaut 0 ; niveau fixe, pas de marée
  scene.add(sea)

  const horizon = createHorizon(await (await fetch('/data/boulogne/horizon.json')).json() as Horizon, manifest.size, manifest.tiles)
  scene.add(horizon.root)
  createEnceinte(scene, camera)

  step('monuments et port')
  // &monuments=0 : sans les monuments ni le port, pour comparer
  const monuments = new URLSearchParams(location.search).get('monuments') === '0'
    ? { root: new THREE.Group(), obstacles: [], hidden: () => new Set<number>(), update: () => {}, edition: { appliquer: (_: unknown[]) => {}, murs: [] as number[][], matieres: {} as Record<string, THREE.Material>, centre: (_: THREE.Object3D) => null as THREE.Vector3 | null } }
    : createMonuments(await (await fetch('/data/boulogne/monuments.json')).json() as Monuments)
  scene.add(monuments.root)
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, flatShading: true })
  const mesh = (positions: number[], colors: number[]) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return new THREE.Mesh(g, material)
  }
  const push = (positions: number[], colors: number[], color: THREE.Color, ...points: number[][]) => {
    for (const p of points) { positions.push(...p); colors.push(color.r, color.g, color.b) }
  }

  // Sol peint d'après les contours réels (environ 1 m par pixel) : le relief n'est pas modifié.
  function paint(s: Sector, g: Ground, urban = false, lots: Decor['parkings'] = [], sol: ImageBitmap | null = null) {
    const canvas = document.createElement('canvas')
    const size = urban ? 2048 : 512
    canvas.width = canvas.height = size
    const c = canvas.getContext('2d')!
    c.fillStyle = '#7d8f5a'
    c.fillRect(0, 0, size, size)
    // taches d'herbe, de terre et de foin : le vert uniforme disparaît (graine propre au secteur)
    let grain = ((s.x * 31 + s.z * 17) % 2147483646 + 2147483646) % 2147483646 + 1 // toujours > 0 : les secteurs à l'ouest et au nord ont des coordonnées négatives
    const rand = () => (grain = (grain * 16807) % 2147483647) / 2147483647
    const patches = ['#9aab5a', '#5f7745', '#a69b62', '#7d6f4f', '#8fa65f', '#b3a874', '#4f6a3e', '#8a7a58']
    for (let i = 0; i < (urban ? 320 : 90); i++) {
      c.fillStyle = patches[i % patches.length]!
      c.globalAlpha = 0.45 + rand() * 0.4
      c.beginPath()
      c.ellipse(rand() * size, rand() * size, size * (0.02 + rand() * 0.07), size * (0.015 + rand() * 0.05), rand() * 3.14, 0, 6.29)
      c.fill()
    }
    c.globalAlpha = 1
    c.scale(size / s.size, size / s.size)
    c.translate(-s.x, -s.z)
    const path = (points: number[]) => { points.forEach((v, i) => { if (i % 2 === 0) c[i ? 'lineTo' : 'moveTo'](v, points[i + 1]!) }) }
    const fill = (polygons: number[][][], color: string) => {
      c.fillStyle = color
      for (const rings of polygons) {
        c.beginPath()
        for (const ring of rings) { path(ring); c.closePath() }
        c.fill('evenodd') // les anneaux intérieurs sont des îles
      }
    }
    // secteur pilote : matières relevées (tools/boulogne/sols.py) à la place du vert et des teintes au hasard
    if (sol) { c.drawImage(sol, s.x, s.z, s.size, s.size); lots = [] }
    if (urban && !sol) {
      // cours, parvis et pieds d'immeubles : minéral jusqu'à 5 m des murs ; au-delà, l'herbe reste
      c.lineJoin = 'round'
      // teinte différente d'une parcelle à l'autre : béton, gravier, pavés, terre, pelouse tondue
      const tones = ['#8c8a82', '#99917f', '#85776b', '#8f8b86', '#7a8458', '#a39a8a', '#77756f']
      c.lineWidth = 100
      s.buildings.forEach((b, i) => { c.strokeStyle = c.fillStyle = tones[(b.ring[0]! + b.ring[1]! * 3 + i) % tones.length | 0] ?? tones[Math.abs(i) % tones.length]!; c.beginPath(); path(b.ring); c.closePath(); c.stroke(); c.fill() })
      c.strokeStyle = 'rgba(50,46,40,0.22)'
      c.lineWidth = 3
      s.buildings.forEach((b, i) => { if (i % 3) return; for (let k = -60; k <= 60; k += 15) { c.beginPath(); c.moveTo(b.ring[0]! - 60, b.ring[1]! + k); c.lineTo(b.ring[0]! + 60, b.ring[1]! + k); c.stroke() } })
      let seed = 3
      for (let i = 0; i < 60000; i++) {
        seed = (seed * 16807) % 2147483647
        const x = s.x + seed % s.size
        seed = (seed * 16807) % 2147483647
        c.fillStyle = i % 2 ? 'rgba(40,36,30,0.12)' : 'rgba(235,230,215,0.1)'
        c.fillRect(x, s.z + seed % s.size, 6, 6)
      }
    }
    // parkings IGN : enrobé, pas d'herbe sous les voitures
    fill(lots.map((zone) => [zone.ring]), '#5c5d61')
    fill(g.sand, '#d8c690')
    fill(g.rock, '#8a8174')
    c.strokeStyle = '#b4b1a8'
    c.lineWidth = 80 // quai : bande de 8 m, l'eau repeinte ensuite n'en garde que la partie à terre
    for (const quay of sol ? [] : g.quays) { c.beginPath(); path(quay); c.stroke() }
    fill(g.water, WATER)
    if (urban && !sol) {
      c.lineCap = 'round'
      c.lineJoin = 'round'
      // chemins et sentiers : gravier clair, comme les allées des jardins
      c.strokeStyle = '#cfc19b'
      for (const r of s.roads) {
        if (r.level > 0 || (r.kind !== 'Sentier' && r.kind !== 'Chemin')) continue
        c.lineWidth = Math.max(r.w, 2.2) * 10
        c.beginPath()
        for (let i = 0; i < r.pts.length; i += 3) c[i ? 'lineTo' : 'moveTo'](r.pts[i]!, r.pts[i + 2]!)
        c.stroke()
      }
      c.strokeStyle = '#55565a'
      for (const r of s.roads) {
        if (r.level > 0 || r.kind === 'Sentier' || r.kind === 'Escalier') continue
        c.lineWidth = r.w * 10
        c.beginPath()
        for (let i = 0; i < r.pts.length; i += 3) c[i ? 'lineTo' : 'moveTo'](r.pts[i]!, r.pts[i + 2]!)
        c.stroke()
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.92, side: THREE.DoubleSide, flatShading: true })
    if (g.water.length) {
      // carte de rugosité : l'eau (port, Liane) est lisse et reflète le ciel, la terre reste mate
      const gloss = document.createElement('canvas')
      gloss.width = gloss.height = 512
      const k = gloss.getContext('2d')!
      k.fillStyle = '#ffffff'
      k.fillRect(0, 0, 512, 512)
      k.scale(512 / s.size, 512 / s.size)
      k.translate(-s.x, -s.z)
      k.fillStyle = '#202020'
      for (const rings of g.water) { k.beginPath(); for (const ring of rings) { ring.forEach((v, i) => { if (i % 2 === 0) k[i ? 'lineTo' : 'moveTo'](v, ring[i + 1]!) }); k.closePath() } k.fill('evenodd') }
      material.roughnessMap = new THREE.CanvasTexture(gloss)
    }
    ground(material)
    return material
  }

  function terrain(s: Sector, stride: number, ground: THREE.Material) {
    const positions: number[] = [], uvs: number[] = []
    const n = s.size / s.step + 1
    const p = (c: number, r: number) => [(s.x + c * s.step) / 10, s.heights[r * n + c]! / 10, (s.z + r * s.step) / 10]
    const add = (...points: number[][]) => {
      for (const q of points) { positions.push(...q); uvs.push((q[0]! * 10 - s.x) / s.size, 1 - (q[2]! * 10 - s.z) / s.size) }
    }
    for (let r = 0; r + stride < n; r += stride) for (let c = 0; c + stride < n; c += stride) {
      const a = p(c, r), b = p(c + stride, r), d = p(c, r + stride), e = p(c + stride, r + stride)
      add(a, d, b, b, d, e)
    }
    // jupe : bande verticale au bord, elle bouche les fentes entre détail fin et détail simplifié
    for (let k = 0; k + stride < n; k += stride) for (const [a, b] of [[p(k, 0), p(k + stride, 0)], [p(k, n - 1), p(k + stride, n - 1)], [p(0, k), p(0, k + stride)], [p(n - 1, k), p(n - 1, k + stride)]] as const) {
      const low = (q: number[]) => [q[0]!, q[1]! - 10, q[2]!]
      add(a, b, low(b), a, low(b), low(a))
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return new THREE.Mesh(g, ground)
  }

  function details(s: Sector, withBuildings = true, withRoads = true) {
    const positions: number[] = [], colors: number[] = []
    const walls = ['#d8cbb4', '#c9a489', '#e4ded0', '#b98a74', '#bfc3c2'].map((c) => new THREE.Color(c))
    const roof = new THREE.Color('#6f5a55'), road = new THREE.Color('#4a4d52')
    const outline = (ring: number[]) => Array.from({ length: ring.length / 2 }, (_, i) => new THREE.Vector2(ring[i * 2]! / 10, ring[i * 2 + 1]! / 10))
    const hidden = monuments.hidden(s.id)
    if (withBuildings) s.buildings.forEach((building, index) => {
      if (hidden.has(index)) return
      const points = outline(building.ring)
      const ground = building.base ?? Math.min(...points.map((q) => heightAt(s, q.x, q.y)))
      const top = ground + (building.h ?? 6)
      const color = walls[index % walls.length]!
      points.forEach((a, i) => {
        const b = points[(i + 1) % points.length]!
        // le mur descend sous la base pour ne pas flotter sur les pentes
        push(positions, colors, color, [a.x, ground - 3, a.y], [b.x, ground - 3, b.y], [b.x, top, b.y], [a.x, ground - 3, a.y], [b.x, top, b.y], [a.x, top, a.y])
      })
      for (const face of THREE.ShapeUtils.triangulateShape(points, [])) push(positions, colors, roof, ...face.map((i) => [points[i]!.x, top, points[i]!.y]))
    })
    if (withRoads) for (const r of s.roads) {
      if (r.level < 0) continue // tunnels non représentés
      for (let i = 3; i < r.pts.length; i += 3) {
        const [ax, ay, az, bx, by, bz] = r.pts.slice(i - 3, i + 3).map((v) => v / 10) as [number, number, number, number, number, number]
        const length = Math.hypot(bx - ax, bz - az)
        if (!length) continue
        const half = Math.max(1.5, r.w / 2), px = -(bz - az) / length * half, pz = (bx - ax) / length * half
        const steps = Math.ceil(length / 5)
        const at = (t: number, side: number) => {
          const x = ax + (bx - ax) * t + px * side, z = az + (bz - az) * t + pz * side
          // hors de la case (ou sur un pont) la grille ne vaut plus rien : altitude fournie avec la route
          const outside = x * 10 < s.x || x * 10 > s.x + s.size || z * 10 < s.z || z * 10 > s.z + s.size
          const y = r.level > 0 || outside ? ay + (by - ay) * t : heightAt(s, x, z)
          return [x, y + 0.25, z]
        }
        for (let k = 0; k < steps; k++) push(positions, colors, road, at(k / steps, -1), at(k / steps, 1), at((k + 1) / steps, 1), at(k / steps, -1), at((k + 1) / steps, 1), at((k + 1) / steps, -1))
      }
    }
    return mesh(positions, colors)
  }

  // streaming : un seul chargement à la fois, libération des secteurs lointains
  type Loaded = { data: Sector; low: THREE.Mesh; full: THREE.Group; soil: THREE.Mesh; boxes: THREE.Mesh | null; ground: THREE.MeshStandardMaterial; paved: THREE.MeshStandardMaterial | null; plain: THREE.Mesh | null; roads: THREE.Mesh | null; district: Awaited<ReturnType<typeof createDistrict>> | null }
  const loaded = new Map<string, Loaded>()
  // secteur détaillé déjà préparé : réutilisé au retour (une seule texture et un seul plan en mémoire)
  const kept = new Map<string, { paved: THREE.MeshStandardMaterial; district: Awaited<ReturnType<typeof createDistrict>> }>()
  let loading = false
  let speedNow = 0
  const previous = new THREE.Vector3()
  const built: number[] = [] // durée de fabrication de chaque secteur (ms)
  const size = manifest.size
  const distanceTo = (t: { x: number; z: number }) => Math.hypot(Math.max(t.x - camera.position.x, 0, camera.position.x - t.x - size), Math.max(t.z - camera.position.z, 0, camera.position.z - t.z - size))
  const world = createWorld()
  await chargerMesObjets() // objets posés à la main (éditeur) : lus avant la construction des secteurs
  monuments.edition.appliquer(correctionsMonuments())
  if (!editeurOn()) scene.add(batir(constructions(), (n) => monuments.edition.matieres[n], (n) => materials.near.get(n))) // blocs, tours et sols posés avec l'éditeur
  if (!editeurOn()) scene.add(batirInclines(inclines(), materials)) // objets, pièces inclinés avec les trois anneaux
  let level: QualityName = quality
  const DETAIL = () => QUALITIES[level].detail
  // quartiers détaillés : tout secteur à moins de DETAIL m ; les derniers visités restent prêts
  const KEPT = 8
  const optional = async <T,>(url: string, empty: T) => { const r = await fetch(url); return r.ok && r.headers.get('content-type')?.includes('json') ? await r.json() as T : empty }
  // &sols=ancien : revoir le sol d'avant
  const sols = new URLSearchParams(location.search).get('sols') === 'ancien' ? {} : await optional<Record<string, { paves: number[] } & NonNullable<Sector['releves']>>>('/data/boulogne/sols4.json', {})
  const groundImage = async (id: string) => createImageBitmap(await (await fetch(`/data/boulogne/${id}.sol4.jpg`)).blob())
  // photo aérienne IGN du secteur (tools/boulogne/ortho.mjs) : le sol tel qu'on le voit ; absente → sol peint d'après les contours
  const orthoImage = async (id: string) => {
    if (new URLSearchParams(location.search).get('ortho') === 'non') return null
    const r = await fetch(`/data/boulogne/ortho/${id}.jpg`)
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) return null
    const bitmap = await createImageBitmap(await r.blob())
    const dark = ASSOMBRIR_SOL[id]
    if (!dark) return bitmap
    // assombrit l'enrobé (gris peu saturé) dans des disques relevés sur Street View, bord adouci
    const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height
    const c = canvas.getContext('2d')!; c.drawImage(bitmap, 0, 0); bitmap.close()
    const k = canvas.width / dark.size
    for (const [zx, zz, rad, f, mode] of dark.zones) {
      const px = (zx! - dark.x) * k, py = (zz! - dark.z) * k, r = rad! * k, x0 = Math.max(0, Math.floor(px - r)), y0 = Math.max(0, Math.floor(py - r))
      const w = Math.min(canvas.width, Math.ceil(px + r)) - x0, h = Math.min(canvas.height, Math.ceil(py + r)) - y0
      if (w <= 0 || h <= 0) continue
      const img = c.getImageData(x0, y0, w, h), d = img.data
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const o = (j * w + i) * 4, R = d[o]!, G = d[o + 1]!, B = d[o + 2]!, hi = Math.max(R, G, B), lo = Math.min(R, G, B)
        const t = Math.hypot(x0 + i - px, y0 + j - py) / r
        if (t >= 1) continue
        const edge = Math.min(1, (1 - t) * 3)
        if (mode) { // mode 1 : végétation à l'ombre (bleu-noir sur la photo aérienne) → herbe verte
          if (hi >= 100) continue
          const g = 0.55 + hi / 160, k2 = edge * Math.min(1, (100 - hi) / 40 + 0.4)
          d[o] = R + (110 * g - R) * k2; d[o + 1] = G + (132 * g - G) * k2; d[o + 2] = B + (68 * g - B) * k2
          continue
        }
        if (hi - lo > 40 || hi < 70) continue
        const m = 1 - (1 - f!) * edge
        d[o] = R * m; d[o + 1] = G * m; d[o + 2] = B * m
      }
      c.putImageData(img, x0, y0)
    }
    return createImageBitmap(canvas)
  }
  const materialMap = async (id: string) => {
    const bitmap = await createImageBitmap(await (await fetch(`/data/boulogne/${id}.mat4.png`)).blob(), { colorSpaceConversion: 'none' })
    const t = new THREE.Texture(bitmap)
    t.flipY = false
    t.magFilter = t.minFilter = THREE.NearestFilter
    t.generateMipmaps = false
    t.needsUpdate = true
    return t
  }
  async function detail(tile: Manifest['tiles'][number], entry: Loaded) {
    const known = kept.get(tile.id)
    const data = entry.data
    let paved = known?.paved, district = known?.district
    if (!known) {
      const attributes = await optional<Attributes[]>(`/data/boulogne/${tile.id}.bati.json`, [])
      const decor = await optional<Decor>(`/data/boulogne/${tile.id}.decor.json`, { vegetation: [], parkings: [] })
      const osm = await optional<Osm>(`/data/boulogne/${tile.id}.osm.json`, { points: [], lines: [] })
      const shapes = await (await fetch(`/data/boulogne/${tile.id}.eau.json`)).json() as Ground
      const paves = sols[tile.id]
      let sol: ImageBitmap | null = null
      const photo = !paves ? await orthoImage(tile.id) : null
      sol = photo
      if (paves) {
        sol = await groundImage(tile.id)
        data.sol = true
        data.releves = paves
        for (const i of paves.paves) data.roads[i]!.sol = 'paves'
      }
      await pause()
      paved = paint(data, shapes, true, decor.parkings, sol)
      sol?.close()
      if (paves) {
        const mat = await materialMap(tile.id)
        paved.addEventListener('dispose', () => { mat.dispose(); (mat.image as ImageBitmap).close() })
        soilDetail(paved, mat, data.x / 10, data.z / 10, data.size / 10, /^120[34]_/.test(tile.id), ZONES_PAVES[tile.id])
      }
      await pause()
      renderer.initTexture(paved.map!)
      await pause()
      if (!ready) step(`quartier détaillé ${tile.id}`)
      // les rues des remparts dépassent sur les secteurs voisins ; &remparts=non : seul le prêt du pilote (rue de Lille) reste
      const lent = !REMPARTS_SECTORS.includes(tile.id) ? [] : rempartsOff() ? (tile.id === '1203_14141' ? ['1204_14141'] : []) : REMPARTS_SECTORS.filter((id) => id !== tile.id)
      data.beside ??= await Promise.all(lent.map(async (id) => await (await fetch(`/data/boulogne/${id}.json`)).json() as Sector))
        district = await createDistrict(data, shapes, attributes, materials, decor, playing && tile.id === PILOT[0] ? { ...SPAWN, count: 7 } : undefined, osm, pause, { hidden: monuments.hidden(tile.id), obstacles: monuments.obstacles.filter(([x, z]) => x * 10 >= data.x && x * 10 < data.x + data.size && z * 10 >= data.z && z * 10 < data.z + data.size) })
    }
    kept.delete(tile.id)
    kept.set(tile.id, { paved: paved!, district: district! })
    entry.paved = paved!
    entry.district = district!
    entry.soil.material = paved!
    entry.roads = details(data, false, true)
    entry.plain = details(data, true, false)
    entry.full.remove(entry.boxes!)
    entry.boxes!.geometry.dispose()
    entry.boxes = null
    entry.full.add(entry.roads, entry.plain)
    scene.add(district!.root)
    world.set(data, district!)
    // on oublie les quartiers visités il y a longtemps
    for (const [id, old] of kept) {
      if (kept.size <= KEPT) break
      if (loaded.get(id)?.district) continue
      old.paved.map?.dispose()
      old.paved.roughnessMap?.dispose()
      old.paved.dispose()
      old.district.free()
      kept.delete(id)
    }
  }
  function simplify(entry: Loaded) {
    world.delete(entry.data)
    entry.district!.dispose()
    for (const m of [entry.plain!, entry.roads!]) { entry.full.remove(m); m.geometry.dispose() }
    entry.soil.material = entry.ground
    entry.boxes = details(entry.data)
    entry.full.add(entry.boxes)
    entry.district = entry.plain = entry.roads = entry.paved = null
  }
  const pause = () => new Promise((done) => requestAnimationFrame(done))

  // herbe en volume : lue sur le sol du secteur sous chaque touffe (verte seulement)
  const grass = createGrass(scene, (x, z) => {
    for (const { data, soil } of loaded.values()) {
      if (x * 10 < data.x || x * 10 >= data.x + data.size || z * 10 < data.z || z * 10 >= data.z + data.size) continue
      const image = (soil.material as THREE.MeshStandardMaterial).map?.image as HTMLCanvasElement | undefined
      return image ? { x: data.x / 10, z: data.z / 10, size: data.size / 10, image, surface: (px: number, pz: number) => surfaceAt(data, px, pz) } : null
    }
    return null
  })

  // Une route longue dépasse parfois les limites de son secteur (chemin de Cuverville : 330 m dans le secteur voisin) : le détail du secteur se construit aussi quand la caméra est près d'une de ses routes, sinon elle reste un aplat bleu sans relevé.
  const roadsDistance = (entry: Loaded, d: number) => {
    if (d > DETAIL() + 600) return d
    const cx = camera.position.x, cz = camera.position.z
    let best = d
    for (const r of entry.data.roads) for (let i = 3; i < r.pts.length; i += 3) {
      const ax = r.pts[i - 3]! / 10, az = r.pts[i - 1]! / 10, bx = r.pts[i]! / 10, bz = r.pts[i + 2]! / 10, dx = bx - ax, dz = bz - az
      const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / (dx * dx + dz * dz || 1)))
      best = Math.min(best, Math.hypot(ax + dx * t - cx, az + dz * t - cz))
    }
    return best
  }

  async function stream() {
    for (const tile of manifest.tiles) {
      const d = distanceTo(tile), entry = loaded.get(tile.id)
      if (entry) {
        const de = d >= DETAIL() ? roadsDistance(entry, d) : d // de : distance au secteur ou à l'une de ses routes, pour construire et garder le détail
        if (hd && de < DETAIL() && !entry.district && !loading) {
          loading = true
          try { await detail(tile, entry) } finally { loading = false }
          continue
        }
        if (entry.district && de > DETAIL() + 150) simplify(entry)
        if (entry.district && entry.plain) {
          const on = hd && de < MID_FAR
          if (on) entry.district.update(camera.position, speedNow, QUALITIES[level].hd)
          entry.district.root.visible = on && entry.district.ready()
          entry.plain.visible = !entry.district.root.visible
          if (entry.roads) entry.roads.visible = !entry.district.root.visible
        }
        entry.full.visible = d < NEAR
        entry.low.visible = d >= NEAR && d < FAR
        if (d > FAR + 200) {
          for (const m of [entry.low, entry.soil]) m.geometry.dispose()
          for (const o of entry.full.children) if (o !== entry.soil && o.type === 'Mesh') (o as THREE.Mesh).geometry.dispose()
          if (entry.district) simplify(entry)
          entry.boxes?.geometry.dispose()
          entry.ground.map?.dispose()
          entry.ground.roughnessMap?.dispose()
          entry.ground.dispose()
          scene.remove(entry.low, entry.full)
          loaded.delete(tile.id)
        }
      } else if (d < FAR && !loading) {
        loading = true
        try {
          if (!ready) step(`secteur ${tile.id}`)
          const data = await (await fetch(`/data/boulogne/${tile.id}.json`)).json() as Sector
          const shapes = await (await fetch(`/data/boulogne/${tile.id}.eau.json`)).json() as Ground
          const start = performance.now()
          const full = new THREE.Group()
          // secteur pilote : même sol au loin que de près, sinon l'ancien vert réapparaît
          const far = sols[tile.id] ? await groundImage(tile.id) : await orthoImage(tile.id)
          const ground = paint(data, shapes, false, [], far)
          far?.close()
          await pause()
          const soil = terrain(data, 1, ground)
          soil.receiveShadow = true
          const boxes = details(data)
          full.add(soil, boxes)
          const quays = quayEdges(data, shapes)
          if (quays) full.add(quays)
          await pause()
          const low = terrain(data, 4, ground)
          full.visible = d < NEAR
          low.visible = !full.visible
          scene.add(full, low)
          loaded.set(tile.id, { data, low, full, soil, boxes, ground, paved: null, plain: null, roads: null, district: null })
          built.push(performance.now() - start)
        } finally { loading = false }
      }
    }
  }

  // GPS de démonstration : G trace un trajet depuis la position vers un point éloigné
  let line: THREE.Line | null = null
  let gps = ''
  function guide() {
    const nodes = buildGraph([...loaded.values()].map((l) => l.data))
    const part = largestComponent(nodes)
    const distance = (i: number) => Math.hypot(nodes[i]!.x - camera.position.x, nodes[i]!.z - camera.position.z)
    // les départs les plus proches d'abord : on saute les poches à sens unique sans sortie dans l'échantillon
    let result: ReturnType<typeof route> = null
    for (const from of [...part].sort((a, b) => distance(a) - distance(b)).filter((_, i) => i % 5 === 0).slice(0, 60)) {
      const reached = [from], seen = new Set(reached)
      for (let i = 0; i < reached.length; i++) for (const edge of nodes[reached[i]!]!.out) if (!seen.has(edge.to)) { seen.add(edge.to); reached.push(edge.to) }
      const to = reached.reduce((a, b) => distance(b) > distance(a) ? b : a)
      if (distance(to) > 500) { result = route(nodes, from, to); break }
    }
    if (line) { scene.remove(line); line.geometry.dispose(); line = null }
    if (!result) { gps = 'GPS : aucun trajet'; return }
    line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(result.path.map((i) => new THREE.Vector3(nodes[i]!.x, nodes[i]!.y + 4, nodes[i]!.z))), new THREE.LineBasicMaterial({ color: '#ffd400' }))
    scene.add(line)
    gps = `GPS : trajet de ${Math.round(result.length)} m`
  }

  const keys = new Set<string>()
  // heure du jour : fixe par défaut ; N la change, &heure=20 la choisit, &cycle=1 la fait avancer (1 h toutes les 20 s)
  const HOURS = [11, 17, 19.5, 22, 7]
  let hour = 11, ticked = 0
  if (query.has('heure')) graphics.setHour(hour = Number(query.get('heure')) || 0)
  const playing = query.get('jeu') === '1' // &jeu=1 : à la troisième personne ; sinon visite libre
  let yaw = Number(query.get('cap') ?? -0.6), pitch = Number(query.get('pente') ?? -0.35), walking = false
  addEventListener('keydown', (e) => {
    keys.add(e.code)
    if (e.code === 'KeyG' && !e.repeat) guide()
    if (e.code === 'KeyN' && !e.repeat) { hour = HOURS[(HOURS.indexOf(hour) + 1) % HOURS.length] ?? 11; graphics.setHour(hour) }
    if (e.code === 'KeyH' && !e.repeat) { hd = !hd; renderer.shadowMap.enabled = hd && graphics.quality.shadow > 0; scene.traverse((o) => { const m = (o as THREE.Mesh).material; if (m) for (const one of [m].flat()) one.needsUpdate = true }) }
    if (e.code === 'KeyV' && !e.repeat && !playing) { walking = !walking; if (!walking) camera.position.y += 120 }
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  addEventListener('pointermove', (e) => {
    if (playing || !(e.buttons & (editeurOn() ? 2 : 1))) return // éditeur : le clic gauche sert à poser, la vue tourne avec le clic droit
    yaw -= e.movementX * 0.004
    pitch = Math.max(-1.45, Math.min(1.2, pitch - e.movementY * 0.004))
  })
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); graphics.resize() })
  // lecture seule, pour les mesures
  Object.assign(window, { __carModel: carModel, __herbe: () => grass, __monde: world, __pos: () => [camera.position.x, camera.position.y, camera.position.z], __world: () => [...loaded.values()].find((l) => l.district)?.district?.world })
  Object.assign(window, { __boulogne: () => ({ info: { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures }, hd: [...loaded.values()].flatMap((l) => l.district ? [{ ...l.district.stats, built: l.district.built, obstacles: l.district.obstacles().length }] : []), built, loaded: loaded.size, geometries: renderer.info.memory.geometries, gpuBytes: [...loaded.values()].flatMap((l) => [l.low, ...l.full.children as THREE.Mesh[]]).reduce((sum, m) => sum + Object.values(m.geometry.attributes).reduce((s, a) => s + a.array.byteLength, 0), 0) }) })
  // contrôle visuel (visite libre) : placer la caméra, puis savoir si les secteurs proches sont dessinés
  Object.assign(window, {
    __cam: (x: number, y: number, z: number, cap: number, pente: number) => { camera.position.set(x, y, z); yaw = cap; pitch = pente },
    __etat: () => ({ charge: !loading, secteurs: manifest.tiles.filter((t) => distanceTo(t) < DETAIL()).map((t) => { const l = loaded.get(t.id); return { id: t.id, pret: Boolean(l?.district?.ready() && l.district.root.visible) } }) }),
  })
  const params = new URLSearchParams(location.search) // &x=…&z=… : point de départ en mètres
  camera.position.set(Number(params.get('x') ?? -260), Number(params.get('y') ?? 190), Number(params.get('z') ?? 330))

  step('programmes graphiques')
  await warmUp(renderer, scene, camera, materials, [material, sea.material])
  const weather = createWeather(scene, camera, renderer, [materials.near, materials.far], (level) => graphics.setRain(level))
  const solSiCharge = (x: number, z: number) => { // hauteur du sol, ou null tant que le secteur n'est pas chargé
    const here = [...loaded.values()].find(({ data }) => x * 10 >= data.x && x * 10 < data.x + data.size && z * 10 >= data.z && z * 10 < data.z + data.size)
    return here ? (here.district?.world ? here.district.world.height(x, z) : heightAt(here.data, x, z)) : null
  }
  if (!editeurOn() && !query.has('facade')) chargerFacade(scene, renderer, solSiCharge).catch((e) => console.error('façade', e)) // bâtiments modélisés ; &facade=non pour les cacher
  if (!editeurOn()) chargerTrain(scene, solSiCharge).catch((e) => console.error('train', e)) // train à la gare de Tintelleries ; &train=non pour le cacher
  if (!editeurOn() && query.get('rails') !== 'non') chargerRails(scene, solSiCharge).catch((e) => console.error('rails', e)) // réseau ferroviaire ; &rails=non pour le cacher
  // anciennes voies ferrées (couche historique, indépendante du réseau actuel) : cachées par défaut ; &histo=oui, ou le réglage « Anciennes voies » en jeu
  const railsHisto = chargerRailsHistoriques(scene, solSiCharge)
  if (!editeurOn() && (query.get('histo') === 'oui' || (!query.has('histo') && localStorage.getItem('boulogne-rails-historiques') === 'oui'))) railsHisto.activer(true)
  const railsIncertain = chargerRailsHistoriques(scene, solSiCharge, { incertain: true }) // complexe de l'Ave-Maria : statut non confirmé, &incertain=oui
  if (!editeurOn() && (query.get('incertain') === 'oui' || (!query.has('incertain') && localStorage.getItem('boulogne-rails-incertains') === 'oui'))) railsIncertain.activer(true)
  Object.assign(window, { __histo: (on: boolean) => railsHisto.activer(on), __incertain: (on: boolean) => railsIncertain.activer(on) })
  if (editeurOn() && !playing) {
    // hauteur du sol : relief réel du secteur chargé (rues et trottoirs compris quand le quartier détaillé est prêt)
    const groundAt = (x: number, z: number) => {
      const here = [...loaded.values()].find(({ data }) => x * 10 >= data.x && x * 10 < data.x + data.size && z * 10 >= data.z && z * 10 < data.z + data.size)
      return here ? (here.district?.world ? here.district.world.height(x, z) : heightAt(here.data, x, z)) : 0
    }
    const districts = () => [...loaded.values()].flatMap((l) => l.district ? [l.district] : [])
    createEditeur({ scene, camera, canvas: renderer.domElement, materials, groundAt, districts, monuments })
    // lecture seule, pour les mesures : éléments du jeu cliquables
    Object.assign(window, { __elements: () => districts().flatMap((d) => d.edition.registre.filter((e) => !d.edition.absent(e.item)).map((e) => ({ cle: e.cle, type: e.type, x: e.item.x, y: e.item.y, z: e.item.z }))), __groundAt: groundAt })
  }
  step('premiers secteurs')
  const game = playing ? createGame(scene, camera, renderer.domElement, () => graphics.quality.live, world, [Math.min(...manifest.tiles.map((t) => t.x)) + 2, Math.max(...manifest.tiles.map((t) => t.x)) + 498, Math.min(...manifest.tiles.map((t) => t.z)) + 2, Math.max(...manifest.tiles.map((t) => t.z)) + 498]) : null
  if (game) {
    const back = document.createElement('a')
    back.href = '/'
    back.addEventListener('click', (e) => { e.preventDefault(); location.replace('/') })
    back.textContent = '← RETOUR À PALM BAY'
    back.style.cssText = 'position:fixed;right:12px;top:12px;padding:10px 14px;border-radius:8px;background:rgba(10,25,35,.85);color:#fff;text-decoration:none;font-weight:700'
    document.body.append(back)
    const choice = document.createElement('select')
    choice.title = 'Qualité graphique'
    choice.style.cssText = 'position:fixed;right:12px;top:58px;padding:8px;border-radius:8px;background:rgba(10,25,35,.85);color:#fff;border:0;font-weight:700'
    for (const [name, q] of Object.entries(QUALITIES)) choice.add(new Option(`Graphismes : ${q.label}`, name, false, name === quality))
    choice.addEventListener('change', () => {
      const name = choice.value as QualityName
      localStorage.setItem('boulogne-qualite', name)
      graphics.apply(name)
      level = name
      ;({ near: NEAR, far: FAR } = QUALITIES[name])
      shadowVersion = -1
      choice.blur() // sinon les touches changent la liste au lieu de conduire
    })
    document.body.append(choice)
    const histo = document.createElement('select')
    histo.title = 'Anciennes voies ferrées (couche historique)'
    histo.style.cssText = 'position:fixed;right:12px;top:104px;padding:8px;border-radius:8px;background:rgba(10,25,35,.85);color:#fff;border:0;font-weight:700'
    histo.add(new Option('Anciennes voies : cachées', 'non', false, !railsHisto.actif()))
    histo.add(new Option('Anciennes voies : affichées', 'oui', false, railsHisto.actif()))
    histo.addEventListener('change', () => {
      localStorage.setItem('boulogne-rails-historiques', histo.value)
      railsHisto.activer(histo.value === 'oui')
      histo.blur() // sinon les touches changent la liste au lieu de conduire
    })
    document.body.append(histo)
    const incertain = document.createElement('select')
    incertain.title = 'Voies au statut ferroviaire non confirmé (complexe de l\'Ave-Maria, Le Portel)'
    incertain.style.cssText = 'position:fixed;right:12px;top:150px;padding:8px;border-radius:8px;background:rgba(10,25,35,.85);color:#fff;border:0;font-weight:700'
    incertain.add(new Option('Statut non confirmé : caché', 'non', false, !railsIncertain.actif()))
    incertain.add(new Option('Statut non confirmé : affiché', 'oui', false, railsIncertain.actif()))
    incertain.addEventListener('change', () => {
      localStorage.setItem('boulogne-rails-incertains', incertain.value)
      railsIncertain.activer(incertain.value === 'oui')
      incertain.blur()
    })
    document.body.append(incertain)
    installerEcranBus(() => game.driven)
  installerReglageConducteur(() => game.driven)
  installerReglageRetros(() => game.driven)
    Object.assign(window, { __son: () => game.sounds.probe(), __cap: (v: number, p?: number) => game.look(v, p), __zoom: (v: number) => game.zoom(v), __auto: (x: number, z: number, h: number) => game.cars[0]?.place(x, z, h), __tp: (x: number, z: number, heading: number) => game.player.setPose(new THREE.Vector3(x, 0, z), heading), __voitures: () => game.cars.map((car) => ({ x: car.position.x, y: car.position.y, z: car.position.z, heading: car.heading, kmh: car.speedKmh, box: car.box() })), __jeu: () => ({ driving: game.driven ? game.cars.indexOf(game.driven) : -1,  pos: game.player.position.toArray(), visible: game.player.root.visible, camera: camera.position.toArray(), arm: game.arm }) })
  }

  let last = performance.now(), frames = 0, since = last, fps = 0
  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    // event.code suit la place des touches : KeyW = Z et KeyA = Q sur un clavier français
    const forward = playing ? 0 : Number(keys.has('KeyW')) - Number(keys.has('KeyS')), side = playing ? 0 : Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
    const speed = (walking ? 6 : 80) * (keys.has('ShiftLeft') ? 3 : 1) * dt
    const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * speed, dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * speed
    const walkOn = walking ? [...loaded.values()].find(({ data, district }) => district && camera.position.x * 10 >= data.x && camera.position.x * 10 < data.x + data.size && camera.position.z * 10 >= data.z && camera.position.z * 10 < data.z + data.size)?.district?.world : undefined
    if (walkOn) {
      const to = walkOn.move(camera.position, dx, dz, 0.3)
      camera.position.x = to.x
      camera.position.z = to.z
    } else {
      camera.position.x += dx
      camera.position.z += dz
    }
    if (!playing) camera.position.y += (Number(keys.has('KeyR')) - Number(keys.has('KeyF'))) * speed
    if (walking) {
      const { x, z } = camera.position
      const here = [...loaded.values()].find(({ data }) => x * 10 >= data.x && x * 10 < data.x + data.size && z * 10 >= data.z && z * 10 < data.z + data.size)
      if (here) camera.position.y = Math.max(1, walkOn ? walkOn.height(x, z) : heightAt(here.data, x, z)) + 1.7
    }
    if (game) {
      game.update(dt, loaded.get(PILOT[0]!)?.district ?? undefined)
    } else camera.rotation.set(pitch, yaw, 0, 'YXZ')
    speedNow = dt ? Math.hypot(camera.position.x - previous.x, camera.position.z - previous.z) / dt : 0
    previous.copy(camera.position)
    weather.update(Math.min(dt, 0.1))
    if ((query.get('cycle') ?? (playing && !query.has('heure') ? '1' : '0')) === '1' && now - ticked > 2000) { ticked = now; graphics.setHour(hour = (hour + 0.1) % 24) }
    if (!ready && (playing ? game?.player.root.visible && loaded.get(PILOT[0]!)?.district?.ready() : loaded.size > 0)) {
      step('jeu prêt')
      // &jeu=1&x=…&z=… : le personnage est déposé à cet endroit
      if (game) { const [dx, dz, dc] = query.has('x') ? [query.get('x'), query.get('z'), query.get('cap') ?? 0] : [62.8, 542.2, -2.1]; game.player.setPose(new THREE.Vector3(Number(dx), 0, Number(dz)), Number(dc)); game.look(Number(dc)) } // sans adresse précise, on démarre à la Station Liane // la caméra regarde dans le même sens que le personnage
      ready = true
      localStorage.removeItem('boulogne-etape')
    }
    graphics.follow(game?.player.position ?? camera.position)
    monuments.update(camera.position, FAR, DETAIL())
    for (const { district } of loaded.values()) district?.root.traverseVisible((o) => { for (const c of o.children) if (c.userData.pool) c.visible = night.value > 0.05 })
    if (!graphics.quality.live) {
      // ombres figées : recalculées seulement quand le décor change ou qu'on s'est éloigné
      const version = [...loaded.values()].reduce((n, l) => n + (l.district?.changed ?? 0), 0)
      if (version !== shadowVersion || shadowAt.distanceTo(camera.position) > 12) {
        shadowVersion = version
        shadowAt.copy(camera.position)
        renderer.shadowMap.needsUpdate = speedNow < 60
      }
    }
    horizon.update((id) => loaded.has(id))
    sea.position.x = camera.position.x
    sea.position.z = camera.position.z
    void stream().catch((error: unknown) => console.error(error))
    grass.update(camera, now / 1000, level !== 'faible')
    graphics.render(now / 1000)
    frames++
    if (now - since >= 500 && ready) {
      fps = frames * 1000 / (now - since)
      frames = 0
      since = now
      hud.innerHTML = `<b>BOULOGNE-SUR-MER · ${playing ? 'EN JEU' : 'PROTOTYPE'}</b><br>Secteurs ${loaded.size}/${manifest.tiles.length} · ${fps.toFixed(0)} i/s · ${renderer.info.render.calls} appels · ${(renderer.info.render.triangles / 1000).toFixed(0)} k triangles<br>${playing ? 'ZQSD marcher ou conduire · Maj courir · Espace sauter · E voiture · N heure · cliquer puis bouger la souris · Échap libère' : 'ZQSD voler · Maj vite · R/F monter, descendre · glisser la souris · V à pied · G GPS · H détails'}<br>${gps}<br><small>© IGN — BD TOPO® (2026), RGE ALTI® (2021) — Licence Ouverte 2.0 · © IGN — BD ORTHO® (photo aérienne du sol) · © contributeurs OpenStreetMap (ODbL)</small>`
    }
  })
}
