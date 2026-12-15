// Générateur des bâtiments détaillés (sans rendu, testable avec node). L'emprise et la hauteur IGN ne changent jamais.
// Les matériaux et le toit suivent les attributs IGN ; les couleurs et le décor sont une interprétation.
import * as THREE from 'three'
import { heightAt, type Sector } from './data.ts'
import { lilleFacade } from './lille.ts'
import { lot1, lot1On, pignon518 } from './lille-lot1.ts'
import { facade, fiche } from './facades-rendu.ts'
import { inRemparts } from './remparts.ts'

export type Attributes = { usage: string; nature: string; murs: string | null; toit: string | null; etages: number | null; logements: number | null; annee: number | null; leger: boolean; faitage: number | null } | null
export type Family = 'boulonnaise' | 'brique' | 'ancien' | 'contemporain' | 'commerce' | 'industriel' | 'portuaire' | 'public' | 'annexe'
export type WallMaterial = 'brique' | 'pierre' | 'enduit' | 'beton' | 'metal'
export type RoofMaterial = 'tuile' | 'ardoise' | 'zinc' | 'plat'
export type Surface = { positions: number[]; uvs: number[]; colors: number[] }
// boîte orientée : centre, taille (largeur le long du mur, hauteur, épaisseur), angle, couleur
export type Box = [x: number, y: number, z: number, w: number, h: number, d: number, angle: number, color: string]
export type Mesh = { surfaces: Map<string, Surface>; boxes: Box[]; glass: Box[]; discs: Box[]; rounds?: Box[]; blobs?: Box[]; own?: Mesh } // own : matières à lumière d'ombre neutre (rue de la photo 22)
type P = { x: number; y: number }

export const emptyMesh = (): Mesh => ({ surfaces: new Map(), boxes: [], glass: [], discs: [] })

// hasard reproductible : le même bâtiment a toujours la même allure
export const seeded = (a: number, b: number) => {
  let s = Math.imul(a ^ 0x5bd1e995, 2654435761) ^ Math.imul(b + 0x1b873593, 1597334677)
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) ^ (s >>> 13); return ((s >>> 0) % 100000) / 100000 }
}
const pick = <T>(random: () => number, list: readonly T[]) => list[Math.floor(random() * list.length)]!

export function area(points: P[]) {
  return points.reduce((sum, a, i) => { const b = points[(i + 1) % points.length]!; return sum + a.x * b.y - b.x * a.y }, 0) / 2
}

export function family(a: Attributes, height: number, surface: number, nearWater: boolean, random: () => number, inside = false): Family {
  const nature = a?.nature ?? '', usage = a?.usage ?? ''
  if (/Eglise|Chapelle|Monument|Tour|Château|Fort|Arc/.test(nature) || usage === 'Religieux' || usage === 'Sportif') return 'public'
  // nature générique « Industriel, agricole ou commercial » : un petit volume bas est une remise, pas un hangar en tôle
  // dans la Haute-Ville, cette nature générique sans usage industriel n'est jamais un hangar (tôle bleue des cours et îlots)
  const petit = (height < 5.5 && surface < 60) || (inside && height < 9)
  if ((/Industriel|Silo|Serre/.test(nature) || usage === 'Industriel' || usage === 'Agricole') && !(petit && usage !== 'Industriel' && !/Silo|Serre/.test(nature))) return nearWater ? 'portuaire' : 'industriel'
  if (usage === 'Annexe' || a?.leger || height < 3.2 || surface < 22) return 'annexe'
  if (usage === 'Commercial et services') return surface > 700 && height < 9 ? (nearWater ? 'portuaire' : 'industriel') : 'commerce'
  if ((a?.logements ?? 0) >= 8 && ((a?.annee ?? 0) >= 1950 || /^3|^0?3/.test(a?.murs ?? ''))) return 'contemporain'
  if (height >= 17) return 'contemporain'
  if (height >= 10.5) return 'ancien'
  if (a?.murs?.includes('4')) return 'brique'
  return random() < 0.5 ? 'boulonnaise' : 'brique'
}

// codes des fichiers fonciers : murs 1 pierre, 2 meulière, 3 béton, 4 brique, 5 aggloméré ; toit 1 tuile, 2 ardoise, 3 zinc, 4 béton
export function materials(f: Family, a: Attributes, random: () => number): { wall: WallMaterial; roof: RoofMaterial } {
  const walls = (a?.murs ?? '').replace(/0/g, ''), roofs = (a?.toit ?? '').replace(/0/g, '')
  const wall: WallMaterial = f === 'industriel' || f === 'portuaire' ? 'metal'
    : walls.includes('4') || f === 'brique' ? 'brique'
    : walls.startsWith('3') || walls.startsWith('5') || f === 'contemporain' ? (random() < 0.5 ? 'beton' : 'enduit')
    : walls.startsWith('1') || walls.startsWith('2') || f === 'public' ? (f === 'public' || random() < 0.45 ? 'pierre' : 'enduit')
    // matière inconnue (35 % des bâtiments) : le centre ancien est en pierre claire, les commerces en enduit, le reste mêle brique et enduit
    : f === 'ancien' ? pick(random, ['pierre', 'pierre', 'enduit'] as const)
    : f === 'commerce' ? pick(random, ['pierre', 'enduit', 'enduit'] as const)
    : pick(random, ['brique', 'enduit', 'brique', 'enduit'] as const)
  const flat = f === 'contemporain' || ((f === 'commerce' || f === 'industriel' || f === 'portuaire') && (a?.faitage ?? 0) < 1.2)
  const roof: RoofMaterial = flat || roofs.startsWith('4') ? 'plat'
    : roofs.startsWith('2') ? 'ardoise' : roofs.startsWith('1') ? 'tuile' : roofs.startsWith('3') ? 'zinc'
    : f === 'industriel' || f === 'portuaire' || f === 'annexe' ? 'zinc' : f === 'ancien' || f === 'commerce' ? 'ardoise' : random() < 0.55 ? 'tuile' : 'ardoise'
  return { wall, roof }
}

const TINTS: Record<WallMaterial, readonly string[]> = {
  brique: ['#ffffff', '#e8d4cc', '#d9b8a8', '#f4e2d2', '#c9a597'],
  pierre: ['#fff6e0', '#f4e9cf', '#ece0c6', '#f7efdc'], // calcaire crème des immeubles de Boulogne
  enduit: ['#f3efe6', '#e8ddc6', '#d8d6cf', '#e9d3bd', '#cfd8da', '#f1e3b8', '#dfc4b4'],
  beton: ['#ffffff', '#e6e2d8', '#d5dade', '#eee7da'],
  metal: ['#c9ccd0', '#9fb0bd', '#b9b4a4', '#a7bcae'],
}
const SHUTTERS = ['#f4f2ec', '#3f5f6f', '#6d2f2b', '#35523f', '#8a8f94', '#2f4a73']
const DOORS = ['#4a2f22', '#26425c', '#5e2420', '#2f4936', '#d9d5cb', '#33353a']

export function surfaceOf(mesh: Mesh, name: string) {
  let s = mesh.surfaces.get(name)
  if (!s) mesh.surfaces.set(name, s = { positions: [], uvs: [], colors: [] })
  return s
}
const color = new THREE.Color()
function vertex(s: Surface, x: number, y: number, z: number, u: number, v: number, tint: string, shade = 1) {
  s.positions.push(x, y, z)
  s.uvs.push(u, v)
  color.set(tint).multiplyScalar(shade)
  s.colors.push(color.r, color.g, color.b)
}

export function inside(points: P[], x: number, y: number) {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i]!, b = points[j]!
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}

export type Footprint = { points: P[]; box: [number, number, number, number] }
export function footprint(ring: number[]): Footprint {
  const points = Array.from({ length: ring.length / 2 }, (_, i) => ({ x: ring[i * 2]! / 10, y: ring[i * 2 + 1]! / 10 }))
  if (area(points) < 0) points.reverse() // toujours le même sens : la normale extérieure d'une arête est (dy, -dx)
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y)
  return { points, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
}

// Index des emprises : savoir si un point est chez un voisin (mur mitoyen : ni fenêtre ni balcon).
export function occupancy(prints: Footprint[]) {
  const cells = new Map<string, number[]>()
  prints.forEach((p, id) => {
    for (let i = Math.floor(p.box[0] / 25); i <= Math.floor(p.box[2] / 25); i++) for (let j = Math.floor(p.box[1] / 25); j <= Math.floor(p.box[3] / 25); j++) {
      const key = `${i},${j}`
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(id)
    }
  })
  return (x: number, y: number, self: number) => (cells.get(`${Math.floor(x / 25)},${Math.floor(y / 25)}`) ?? []).filter((id) => id !== self && inside(prints[id]!.points, x, y))
}

export type Context = {
  sector: Sector; attributes: Attributes[]; prints: Footprint[]
  neighbours: ReturnType<typeof occupancy>
  nearWater: (x: number, y: number) => boolean
  streets: number[][] // segments de rue [ax, az, bx, bz] en mètres
}

// halles dont le toit a été relevé sur la vue satellite
import { TOITS_PORT } from './halles-releves.ts'
// façades relevées sur Street View (juin 2025, rue Albert Lavocat, Capécure), UN bâtiment à la fois ; style 0 = soubassement + bande de fenêtres, 1 = portes multiples, 3 = soubassement + bandeau + fenêtres
// attention : bâtiment identifié par sa position face au point de vue (±5 m), pas par adresse
type FacadePort = { shutters?: string | null; doorColor?: string; doorBay?: number; balcony?: [number, number] | null; plinth?: string; roof?: string; panel?: { x: number; z: number; y: number; w: number; h: number; tone: string }; floors?: number; frame?: string; bay?: number; win?: [number, number]; wall: string; exact?: boolean; mat?: WallMaterial; style?: number; base?: string; door?: string; stripe?: string; doorW?: number; doorH?: number }
const FACADES_PORT: Record<string, FacadePort> = {
  '1200_14140:62': { wall: '#2f4666', style: 3, base: '#2c63b8', door: '#7a5a46', stripe: '#d9dde0', doorW: 5, doorH: 4.2 }, // Alprech Filets : bardage bleu marine, bande de fenêtres à l'étage, rideaux rouille, soubassement bleu
  '1200_14140:58': { wall: '#4f78ad', style: 1, base: '#8e9193', door: '#8d8f90', doorW: 6.5, doorH: 5 }, // grande halle à bardage bleu, deux grands rideaux gris/rouille
  '1201_14140:73': { wall: '#a2a29b', style: 0, base: '#8d8d88' }, // bâtiment de béton usé à deux niveaux, bande de fenêtres
  '1201_14140:80': { wall: '#d9d2b4', style: 3, base: '#c9c2a4', door: '#7a4a35', stripe: '#2b5fb0' }, // Régal Marée : bardage crème, haut bleu, rideau rouille
  '1200_14140:70': { wall: '#8f949a', style: 0, base: '#6f7378', door: '#3d4144' }, // bâtiment gris peint, portail sombre
  // rue Nationale (Boulogne), Street View juillet 2021 depuis le pano exact 50,7198752 ; 1,61471 (jeu 749,7 ; 650,7) : bâtiments identifiés par cap, distance et hauteur (écart <= 5 deg, 3 étages ~10 m) ; seuls les trois immeubles du sud sont retenus, ceux du nord (639, 1204:19, 1204:56) n'ont pas pu être confirmés sur capture et ont été retirés
  '1203_14140:731': { floors: 3, wall: '#ffac87', exact: true, mat: 'enduit', frame: '#2f3338', bay: 4.6, win: [2.4, 1.3] }, // immeuble rose saumon poussiéreux, trois garages au rez-de-chaussée ; teinte = valeur de jeu calée sur la mesure photo (150,123,112)
  '1203_14140:726': { floors: 3, wall: '#ffcd73', exact: true, mat: 'enduit', bay: 6, win: [2.2, 1.4] }, // immeuble jaune pâle, magasin au rez-de-chaussée
  '1204_14140:55': { wall: '#fed3b7', exact: true, mat: 'enduit', roof: '#ffffff', panel: { x: 772.2, z: 645.7, y: 3.9, w: 2.4, h: 2.8, tone: '#b886cf' } },
  // rue de la Porte Gayole (Street View juin 2025, pano 50,7200175 ; 1,6152068) : maisons de ville de la face ouest
  '1204_14140:54': { floors: 3, wall: '#ffb257', exact: true, mat: 'enduit', bay: 1.4, win: [1.0, 1.5], shutters: null, balcony: null, doorColor: '#6b2f1f', plinth: '#6e4a2a', doorBay: 1 },
  '1204_14140:58': { floors: 3, wall: '#a8906c', exact: true, mat: 'enduit', bay: 1.4, win: [1.0, 1.5], shutters: null, balcony: null, doorColor: '#f2efe8', doorBay: 1 },
  '1204_14140:59': { floors: 3, wall: '#d88458', mat: 'enduit', exact: true, bay: 2.6, win: [1.1, 1.5], shutters: null, doorColor: '#2f4a3c', doorBay: 1, balcony: [1, 0] },
  '1203_14140:725': { floors: 3, wall: '#d8ab77', exact: true, mat: 'enduit', bay: 4.6, win: [2.0, 1.4] }, // immeuble gris-brun, restauration rapide
  '1200_14140:49': { wall: '#d6d3cb', style: 0, base: '#b9b6ad' }, // béton blanc peint
  '1200_14140:52': { wall: '#d6d3cb', style: 0, base: '#b9b6ad' },
}
// à l'ombre, le jeu rend le rouge à ~0,6, le vert à ~0,7 et le bleu à ~0,88 (mesuré), mais au soleil la dominante est chaude : on divise par la moitié de l'écart (compromis) puis on normalise à 255 pour retrouver la teinte relevée (la luminosité reste ~0,6)
const lightComp = (hex: string) => {
  const v = [0.78, 0.84, 0.94].map((f, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / f), k = 255 / Math.max(...v)
  return '#' + v.map((c) => Math.round(c * k).toString(16).padStart(2, '0')).join('')
}
const facadePort = (key: string) => (typeof location !== 'undefined' && location.search.includes('releves=non')) ? undefined : FACADES_PORT[key]
const TOITS_RELEVES: Record<string, number[]> = { '1201_14141': [3] } // halle du quai Thurot (ActiROUTE / L'Embarcadère)

export function plan(context: Context, index: number) {
  const { sector } = context, building = sector.buildings[index]!, a = context.attributes[index] ?? null
  const { points } = context.prints[index]!
  const random = seeded(building.ring[0]!, building.ring[1]!)
  const ground = building.base ?? Math.min(...points.map((p) => heightAt(sector, p.x, p.y)))
  const height = building.h ?? 6, surface = Math.abs(area(points))
  const f = family(a, height, surface, context.nearWater(points[0]!.x, points[0]!.y), random, inRemparts(points[0]!.x, points[0]!.y))
  const fp = facadePort(`${sector.id}:${index}`), m0 = materials(f, a, random), m = fp?.mat ? { ...m0, wall: fp.mat } : m0
  // faîtage : hauteur IGN quand elle existe
  const rise = m.roof === 'plat' ? 0 : Math.min(6, a?.faitage ?? (f === 'annexe' ? 0.8 : 2.2))
  // axe du faîtage : direction du plus long côté, au milieu de la largeur
  let ux = 1, uy = 0, longest = 0
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]!, d = Math.hypot(q.x - p.x, q.y - p.y)
    if (d > longest) { longest = d; ux = (q.x - p.x) / d; uy = (q.y - p.y) / d }
  })
  const across = points.map((p) => -uy * p.x + ux * p.y)
  const middle = (Math.min(...across) + Math.max(...across)) / 2, half = Math.max(0.5, (Math.max(...across) - Math.min(...across)) / 2)
  const side = (p: P) => -uy * p.x + ux * p.y - middle
  const eave = ground + height
  const top = (p: P) => eave + rise * Math.max(0, 1 - Math.abs(side(p)) / half)
  const tint = (fp?.mat && !fp.exact ? lightComp(fp.wall) : fp?.wall) ?? pick(random, TINTS[m.wall]), seen = lilleFacade(sector.id, index) // matière relevée sur photo
  const dressed = seen && (f === 'brique' || f === 'boulonnaise') ? 'ancien' : f // ni chaînages ni bandeaux rouges inventés
  return { key: `${sector.id}:${index}`, building, a, points, random, ground, height, eave, rise, ux, uy, middle, half, side, top, ...m, tint, ...seen, f: dressed as Family, seen: Boolean(seen) }
}
type Plan = ReturnType<typeof plan>

export function walls(mesh: Mesh, p: Plan, sector: Sector) {
  const s = surfaceOf(mesh, p.wall)
  const bottom = Math.min(p.ground, ...p.points.map((q) => heightAt(sector, q.x, q.y))) - 1 // jamais flottant sur une pente
  let travelled = 0
  p.points.forEach((from, i) => {
    const to = p.points[(i + 1) % p.points.length]!
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    // un mur pignon est coupé au faîtage pour suivre la pente du toit
    const a = p.side(from), b = p.side(to)
    const cuts = p.rise && a * b < 0 ? [0, a / (a - b), 1] : [0, 1]
    for (let k = 1; k < cuts.length; k++) {
      const at = (t: number) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t })
      const q = at(cuts[k - 1]!), r = at(cuts[k]!)
      const u0 = travelled + length * cuts[k - 1]!, u1 = travelled + length * cuts[k]!
      const quad: Array<[P, number, number, number]> = [[q, bottom, u0, 0.7], [r, bottom, u1, 0.7], [r, p.top(r), u1, 1], [q, bottom, u0, 0.7], [r, p.top(r), u1, 1], [q, p.top(q), u0, 1]]
      for (const [c, y, u, shade] of quad) vertex(s, c.x, y, c.y, u, y - p.ground, p.tint, shade) // pied du mur plus sombre
    }
    travelled += length
  })
}

export function roof(mesh: Mesh, p: Plan) {
  const s = surfaceOf(mesh, p.roof)
  const tint = facadePort(p.key)?.roof ?? ((p.roof !== 'tuile' && TOITS_PORT[p.key] && !(typeof location !== 'undefined' && location.search.includes('releves=non'))) ? TOITS_PORT[p.key]! : pick(p.random, p.roof === 'tuile' ? ['#ffffff', '#c9a290', '#e0b9a0', '#a8887c'] : ['#ffffff', '#d8dbe0', '#c4c0bb']))
  const halves = p.rise ? [1, -1] : [0]
  for (const half of halves) {
    // moitié du contour d'un côté du faîtage : un pan plan, exactement sur l'emprise
    let outline = p.points
    if (half) {
      const out: P[] = []
      outline.forEach((a, i) => {
        const b = outline[(i + 1) % outline.length]!, da = p.side(a) * half, db = p.side(b) * half
        if (da >= 0) out.push(a)
        if ((da >= 0) !== (db >= 0)) out.push({ x: a.x + (b.x - a.x) * da / (da - db), y: a.y + (b.y - a.y) * da / (da - db) })
      })
      outline = out
    }
    if (outline.length < 3) continue
    const faces = THREE.ShapeUtils.triangulateShape(outline.map((q) => new THREE.Vector2(q.x, q.y)), [])
    for (const face of faces) for (const i of [face[0]!, face[2]!, face[1]!]) {
      const q = outline[i]!
      vertex(s, q.x, p.top(q), q.y, q.x * p.ux + q.y * p.uy, p.side(q) * 1.2, tint)
    }
  }
}

// Bâtiment à moyenne distance : volume, vrai toit, matériaux (les fenêtres viennent de la texture de façade).
export function simple(mesh: Mesh, context: Context, index: number) {
  if (lot1On(context.sector.id, index)) return lot1(mesh, context, index, false)
  if (fiche(context.sector.id, index)) return facade(mesh, context, index, false)
  pignon518(mesh, context, index, false)
  const p = plan(context, index)
  walls(mesh, p, context.sector)
  roof(mesh, p)
}

export function detailed(mesh: Mesh, context: Context, index: number) {
  if (lot1On(context.sector.id, index)) return lot1(mesh, context, index, true)
  if (fiche(context.sector.id, index)) return facade(mesh, context, index, true)
  pignon518(mesh, context, index, true)
  const p = plan(context, index), { sector } = context, { random } = p
  walls(mesh, p, sector)
  roof(mesh, p)
  const { points, f } = p
  const house = f === 'boulonnaise' || f === 'brique'
  const industrial = f === 'industriel' || f === 'portuaire'
  const trim = f === 'contemporain' ? '#c8ccce' : p.wall === 'brique' ? pick(random, ['#e9e2d0', '#d8d0bc', '#f2efe8']) : '#f1ede2'
  const fpo = facadePort(p.key)
  const frame = fpo?.frame ?? (f === 'contemporain' || industrial ? '#4a4f55' : '#f4f3ee')
  const shutters = fpo?.shutters !== undefined ? fpo.shutters : ((f === 'boulonnaise' && random() < 0.75) || (f === 'brique' && random() < 0.3) ? pick(random, SHUTTERS) : null)
  const balconies = !p.seen && ((f === 'contemporain' && random() < 0.7) || (f === 'ancien' && random() < 0.35))
  const hall0 = { style: Math.floor(random() * 4), base: pick(random, ['#7b8186', '#5f6a70', '#9a948a']), door: pick(random, ['#5d6b73', '#8a3c30', '#cfcdc6', '#2f5d3a', '#c9a227']), stripe: pick(random, ['#b5382c', '#1f5aa6', '#d8a90c', '#2f7d5a']) }
  const hall = { ...hall0, ...facadePort(p.key), style: facadePort(p.key)?.style ?? hall0.style }
  const door = fpo?.doorColor ?? pick(random, DOORS), gutter = pick(random, ['#6d7377', '#8b8f8e', '#4f4a45'])
  const floors = Math.max(1, facadePort(p.key)?.floors ?? (p.a?.etages || Math.round(p.height / 2.9))), storey = p.height / floors

  const edges = points.map((from, i) => {
    const to = points[(i + 1) % points.length]!, length = Math.hypot(to.x - from.x, to.y - from.y)
    const dx = (to.x - from.x) / (length || 1), dz = (to.y - from.y) / (length || 1)
    const nx = dz, nz = -dx // vers l'extérieur
    const at = (u: number, out: number) => ({ x: from.x + dx * u + nx * out, z: from.y + dz * u + nz * out })
    // libre à la hauteur y : un voisin plus bas ne bouche pas les étages au-dessus de lui
    const higher = (id: number, y: number) => (sector.buildings[id]!.base ?? p.ground) + (sector.buildings[id]!.h ?? 6) > y
    const free = (u: number, out = 0.5, y = p.ground + 1.5) => {
      const q = at(u, out), r = at(u, -0.15)
      return !inside(points, q.x, q.z) && !context.neighbours(q.x, q.z, index).some((id) => higher(id, y))
        && !context.neighbours(r.x, r.z, index).some((id) => id < index && higher(id, y)) // emprises superposées : un seul décore
    }
    const middle = at(length / 2, 0)
    const street = context.streets.reduce((best, [ax, az, bx, bz]) => {
      const vx = bx! - ax!, vz = bz! - az!, t = Math.max(0, Math.min(1, ((middle.x - ax!) * vx + (middle.z - az!) * vz) / (vx * vx + vz * vz || 1)))
      const px = ax! + vx * t - middle.x, pz = az! + vz * t - middle.z
      return px * nx + pz * nz > 0 ? Math.min(best, Math.hypot(px, pz)) : best
    }, Infinity)
    return { from, length, at, free, angle: Math.atan2(-dz, dx), street: length > 2 && free(length / 2) ? street : Infinity, open: (y: number) => [0.2, 0.5, 0.8].some((t) => free(length * t, 0.5, y)) }
  })
  const front = edges.reduce((best, e, i) => e.street < edges[best]!.street ? i : best, 0)

  edges.forEach((e, edge) => {
    const { length, at, free, angle } = e
    const add = (list: Box[], u: number, y: number, out: number, w: number, h: number, d: number, tone: string) => { const q = at(u, out); list.push([q.x, y, q.z, w, h, d, angle, tone]) }
    if (length <= 0.6 || !e.open(p.eave - 0.3)) return
    const pn = fpo?.panel, onPanel = !!pn && Math.hypot(at(length / 2, 0).x - pn.x, at(length / 2, 0).z - pn.z) < 1.5
    if (pn && onPanel) {
      // panneau publicitaire peint sur le pignon (visible sur Street View) : cadre sombre, fond, bandeaux haut et bas
      const y = p.ground + pn.y
      add(mesh.boxes, length / 2, y, 0.07, pn.w + 0.2, pn.h + 0.2, 0.06, '#2f3338')
      add(mesh.boxes, length / 2, y, 0.11, pn.w, pn.h, 0.06, pn.tone)
      add(mesh.boxes, length / 2, y + pn.h * 0.38, 0.15, pn.w * 0.9, pn.h * 0.1, 0.03, '#efe9f4')
      add(mesh.boxes, length / 2, y - pn.h * 0.4, 0.15, pn.w * 0.9, pn.h * 0.08, 0.03, '#efe9f4')
    }
    // corniche et gouttière sous l'égout du toit, soubassement en pierre au pied
    if (f !== 'annexe' && !industrial) add(mesh.boxes, length / 2, p.eave - 0.22, 0.08, length, 0.22, 0.16, trim)
    if (p.rise) add(mesh.boxes, length / 2, p.eave - 0.02, 0.19, length, 0.12, 0.14, gutter)
    else add(mesh.boxes, length / 2, p.eave + 0.2, -0.06, length, 0.45, 0.22, f === 'contemporain' ? '#b9bcbc' : '#8d8a84')
    const soil = (u: number) => { const q = at(u, 0.3); return heightAt(sector, q.x, q.z) }
    if (house || f === 'ancien' || f === 'public') add(mesh.boxes, length / 2, Math.max(p.ground, soil(length / 2)) + 0.25, 0.04, length, 0.6, 0.08, p.wall === 'brique' ? '#6e655c' : '#a49d8f')
    if (p.rise && length > 3) { const u = 0.12; add(mesh.boxes, u, (Math.max(p.ground, soil(u)) + p.eave) / 2, 0.09, 0.09, p.eave - Math.max(p.ground, soil(u)), 0.09, gutter) }
    if (f === 'public') {
      // édifices publics et religieux : hautes baies sobres, aucun décor inventé
      for (let u = 2.5; u < length - 1.5; u += 4) if (free(u) && p.height > 5) {
        const h = Math.min(4.5, p.height * 0.5), y = Math.max(p.ground, soil(u)) + 1.6 + h / 2
        add(mesh.glass, u, y, 0.03, 1.1, h, 0.04, '#ffffff')
        add(mesh.boxes, u, y + h / 2 + 0.1, 0.07, 1.4, 0.2, 0.14, trim)
        add(mesh.boxes, u, y - h / 2 - 0.08, 0.1, 1.4, 0.16, 0.2, trim)
      }
      return
    }
    if (industrial || f === 'annexe') {
      const soilAt = (u: number) => Math.max(p.ground, soil(u))
      if (industrial && length > 6) {
        // quatre types de halle : soubassement béton, bandeau de couleur, portes sectionnelles, auvent de quai
        if (hall.style !== 2) add(mesh.boxes, length / 2, p.ground + 0.55, 0.05, length, 1.1, 0.1, hall.base)
        if (hall.style === 3 && p.height > 4.5) add(mesh.boxes, length / 2, p.eave - 0.45, 0.06, length, 0.5, 0.1, hall.stripe)
        const n = Math.min(4, Math.floor(length / (hall.doorW ? hall.doorW * 2 : hall.style === 1 ? 9 : 14)))
        const doors = edge === front ? Math.max(1, n) : hall.style === 1 || hall.style === 2 ? n : 0
        for (let k = 0; k < doors; k++) {
          const u = length * (k + 0.5) / doors, w = hall.doorW ?? (hall.style === 1 ? 3.2 : hall.style === 2 ? 5.2 : 4)
          const h = Math.min(hall.doorH ?? (hall.style === 2 ? 4.6 : 3.6), p.height - 0.5)
          if (u < w / 2 + 0.3 || u > length - w / 2 - 0.3 || !free(u, 0.5, p.ground + 1)) continue
          const y = soilAt(u) + h / 2
          add(mesh.boxes, u, y, 0.07, w, h, 0.08, hall.door)
          for (let q = 1; q < 6; q++) add(mesh.boxes, u, y - h / 2 + h * q / 6, 0.12, w, 0.035, 0.02, '#3d4144')
          if (hall.style === 2) { add(mesh.boxes, u, y + h / 2 + 0.35, 1.1, w + 1.2, 0.14, 2.4, '#4a4f55'); add(mesh.boxes, u, soilAt(u) + 0.6, 0.35, w + 0.4, 1.2, 0.7, '#8d8a84') }
        }
        if (edge === front && hall.style !== 2 && free(length * 0.12, 0.5, p.ground + 1)) add(mesh.boxes, length * 0.12, soilAt(length * 0.12) + 1.05, 0.07, 1, 2.1, 0.08, '#5d6b73')
      } else if (edge === front && length > 3.5) {
        const w = Math.min(industrial ? 4 : 2.6, length - 1), h = Math.min(industrial ? 4 : 2.2, p.height - 0.4), y = soilAt(length / 2) + h / 2
        add(mesh.boxes, length / 2, y, 0.04, w, h, 0.08, pick(random, ['#5d6b73', '#8a3c30', '#cfcdc6']))
        for (let k = 1; k < 5; k++) add(mesh.boxes, length / 2, y - h / 2 + h * k / 5, 0.09, w, 0.04, 0.02, '#3d4144')
      }
      if (industrial && p.height > 4.5) {
        if (hall.style === 1) { for (let u = 3; u < length - 3; u += 6) if (free(u)) add(mesh.glass, u, p.ground + 2.7, 0.03, 1.8, 1, 0.04, '#ffffff') }
        else if (hall.style !== 2) for (let u = 2; u < length - 2; u += hall.style === 3 ? 5 : 3.2) add(mesh.glass, u, p.eave - 1.3, 0.03, hall.style === 3 ? 3 : 2.2, 0.8, 0.04, '#ffffff')
      }
      return
    }
    if (fpo?.plinth && edge === front) add(mesh.boxes, length / 2, Math.max(p.ground, soil(length / 2)) + 0.45, 0.07, length, 0.9, 0.14, fpo.plinth) // soubassement de brique relevé
    const bays = Math.floor((length - 0.5) / (fpo?.bay ?? (f === 'contemporain' ? 2.9 : 2.2)))
    if (bays < 1) return
    const spacing = length / bays
    const shop = f === 'commerce' && e.street < 25
    const doorBay = edge === front ? (fpo?.doorBay !== undefined ? Math.min(fpo.doorBay, bays - 1) : Math.floor(random() * bays)) : -1
    const taken = new Map<number, number>() // haut de la porte ou vitrine de chaque travée
    for (let floor = 0; floor < floors; floor++) for (let bay = 0; bay < bays; bay++) {
      if (onPanel && floor > 0) continue
      const u = spacing * (bay + 0.5)
      if (!free(u, 0.4, p.ground + floor * storey + 1.2)) continue
      const base = soil(u), level = p.ground + floor * storey // le rez-de-chaussée part du trottoir, même en pente
      if (floor === 0 && bay === doorBay) {
        const h = Math.min(2.25, p.eave - base - 0.3)
        if (h < 1.8) continue
        taken.set(bay, base + h + 0.18)
        add(mesh.boxes, u, base + h / 2, 0.03, 1.0, h, 0.06, door)
        add(mesh.boxes, u, base + h + 0.09, 0.09, 1.35, 0.18, 0.18, trim)
        for (const s of [-0.58, 0.58]) add(mesh.boxes, u + s, base + h / 2, 0.06, 0.14, h, 0.12, trim)
        add(mesh.boxes, u, base + 0.07, 0.2, 1.4, 0.3, 0.4, '#8f8a80') // seuil : rattrape la pente
        add(mesh.boxes, u + 0.33, base + 1.05, 0.08, 0.07, 0.07, 0.04, '#c9a84a')
        if (h > 2) add(mesh.glass, u, base + h - 0.3, 0.07, 0.7, 0.3, 0.03, '#ffffff')
        continue
      }
      if (floor === 0 && shop) {
        const w = spacing - 0.35, h = Math.min(2.4, p.eave - base - 0.8)
        if (h < 1.6) continue
        taken.set(bay, base + h + 0.75)
        add(mesh.glass, u, base + 0.35 + h / 2, 0.03, w, h, 0.04, '#ffffff')
        add(mesh.boxes, u, base + 0.18, 0.07, w + 0.1, 0.36, 0.12, '#3a3d42')
        for (const s of [-w / 2, 0, w / 2]) add(mesh.boxes, u + s, base + 0.35 + h / 2, 0.08, 0.07, h, 0.08, '#2f3338')
        add(mesh.boxes, u, base + h + 0.55, 0.1, spacing, 0.38, 0.18, pick(seeded(index, 7), ['#203b57', '#6b2430', '#2e4b3b', '#d8d3c6']))
        continue
      }
      const w = Math.min(fpo?.win?.[0] ?? (f === 'contemporain' ? 1.6 : f === 'ancien' ? 1.15 : 1.05), spacing - (shutters ? 1.15 : 0.55))
      const h = Math.min(fpo?.win?.[1] ?? (f === 'ancien' ? 1.85 : 1.45), storey - 1.05)
      if (w < 0.5 || h < 0.7) continue
      const y = level + 0.9 + h / 2
      if (y - h / 2 < Math.max(base + 0.25, (taken.get(bay) ?? -Infinity) + 0.1) || y + h / 2 > p.eave - 0.25) continue // enterrée par la pente ou plus haute que le mur
      add(mesh.glass, u, y, 0.025, w, h, 0.03, '#ffffff')
      for (const s of [-w / 2 - 0.04, w / 2 + 0.04]) add(mesh.boxes, u + s, y, 0.05, 0.08, h + 0.16, 0.1, frame)
      add(mesh.boxes, u, y + h / 2 + 0.04, 0.05, w, 0.08, 0.1, frame)
      add(mesh.boxes, u, y, 0.055, 0.05, h, 0.04, frame)
      add(mesh.boxes, u, y + h * 0.2, 0.055, w, 0.04, 0.04, frame)
      add(mesh.boxes, u, y - h / 2 - 0.07, 0.1, w + 0.28, 0.1, 0.2, trim)
      if (f !== 'contemporain') add(mesh.boxes, u, y + h / 2 + 0.17, 0.06, w + 0.24, 0.17, 0.12, p.wall === 'brique' && random() < 0.5 ? '#8c4a38' : trim)
      if (house) add(mesh.boxes, u, y + h / 2 + 0.2, 0.09, 0.16, 0.26, 0.12, '#d9d2c0') // clé de linteau
      if (shutters) for (const s of [-1, 1]) {
        const sw = w / 2, su = u + s * (w / 2 + 0.1 + sw / 2)
        add(mesh.boxes, su, y, 0.07, sw, h, 0.05, shutters)
        for (const k of [-0.3, 0.3]) add(mesh.boxes, su, y + h * k, 0.1, sw * 0.85, 0.06, 0.02, shutters)
      }
      if ((fpo?.balcony !== undefined ? !!fpo.balcony && edge === front && floor === fpo.balcony[0] && bay === fpo.balcony[1] : balconies && floor > 0 && bay % 2 === 0) && free(u, 1.1, level + 1)) {
        add(mesh.boxes, u, level + 0.82, 0.45, w + 0.9, 0.12, 0.9, '#bdb8ad')
        add(mesh.boxes, u, level + 1.8, 0.87, w + 0.9, 0.06, 0.05, '#34373a')
        for (let k = -(w + 0.9) / 2; k <= (w + 0.9) / 2 + 0.01; k += (w + 0.9) / 8) add(mesh.boxes, u + k, level + 1.34, 0.87, 0.03, 0.92, 0.03, '#34373a')
      }
    }
    if (house && length > 2.5) {
      // maisons du littoral : chaînage d'angle en pierre claire et bandeau à chaque étage
      const foot = Math.max(p.ground, soil(0.2))
      if (index % 3 !== 0) for (let y = foot + 0.75, k = 0; y < p.eave - 0.5; y += 0.42, k++) add(mesh.boxes, k % 2 ? 0.19 : 0.27, y, 0.035, k % 2 ? 0.34 : 0.5, 0.3, 0.07, trim)
      if (index % 2 === 0) for (let floor = 1; floor < floors; floor++) add(mesh.boxes, length / 2, p.ground + floor * storey + 0.3, 0.035, length, 0.12, 0.07, p.wall === 'brique' ? trim : '#8c4a38')
    }
    if (floors > 1 && f === 'ancien') add(mesh.boxes, length / 2, p.ground + storey + 0.05, 0.06, length, 0.14, 0.12, trim)
  })

  // cheminées sur le faîtage, lucarnes sur les pans : seulement à l'intérieur de l'emprise
  if (p.rise > 0.9 && (house || f === 'ancien' || f === 'commerce')) {
    const along = points.map((q) => q.x * p.ux + q.y * p.uy), a = Math.min(...along), b = Math.max(...along)
    const angle = Math.atan2(-p.uy, p.ux)
    const world = (u: number, v: number) => ({ x: p.ux * u - p.uy * (p.middle + v), y: p.uy * u + p.ux * (p.middle + v) })
    for (const t of random() < 0.5 ? [0.1] : [0.1, 0.9]) {
      const q = world(a + (b - a) * t, 0)
      if (!inside(points, q.x, q.y)) continue
      const y = p.top(q)
      mesh.boxes.push([q.x, y + 0.4, q.y, 0.85, 1.4, 0.45, angle, p.wall === 'brique' ? '#8a4636' : '#a89a86'])
      mesh.boxes.push([q.x, y + 1.15, q.y, 0.97, 0.12, 0.57, angle, '#6f6a63'])
      for (const s of [-0.22, 0.22]) mesh.boxes.push([q.x + p.ux * s, y + 1.36, q.y + p.uy * s, 0.18, 0.32, 0.18, angle, '#b0603c'])
    }
    if (p.rise > 1.8 && b - a > 6 && random() < 0.45) {
      const v = (random() < 0.5 ? 1 : -1) * p.half * 0.55, q = world((a + b) / 2, v)
      if (inside(points, q.x, q.y)) {
        const y = p.top(q), out = Math.sign(v)
        mesh.boxes.push([q.x, y + 0.45, q.y, 1.3, 1.1, 0.9, angle, trim])
        mesh.boxes.push([q.x, y + 1.08, q.y, 1.55, 0.16, 1.15, angle, p.roof === 'ardoise' ? '#4c525b' : '#8d4a35'])
        const g = world((a + b) / 2, v + out * 0.46)
        mesh.glass.push([g.x, y + 0.52, g.y, 0.85, 0.7, 0.03, angle, '#ffffff'])
      }
    }
  }
  // toit plat d'entrepôt ou de commerce : groupes de ventilation, exutoires de fumée, bandes d'éclairement zénithal
  // toits relevés sur la vue satellite Google Maps (équipements réellement visibles) : secteur -> indice
  if (!p.rise && TOITS_RELEVES[context.sector.id]?.includes(index)) {
    const along = points.map((q) => q.x * p.ux + q.y * p.uy), a = Math.min(...along), b = Math.max(...along)
    const angle = Math.atan2(-p.uy, p.ux), world = (u: number, v: number) => ({ x: p.ux * u - p.uy * (p.middle + v), y: p.uy * u + p.ux * (p.middle + v) })
    const fits = (u: number, v: number, d: number) => [[d, d], [-d, d], [d, -d], [-d, -d]].every(([x, z]) => { const r = world(u + x!, v + z!); return inside(points, r.x, r.y) })
    const zMid = world((a + b) / 2, 0).y
    // moitié sud : toit gris-vert à lanternaux carrés en grille ; moitié nord : gris bleuté, quelques lanternaux
    for (let u = a + 1.5; u < b; u += 3) for (let v = -p.half + 1.5; v < p.half; v += 3) {
      const q = world(u, v)
      if (q.y > zMid && fits(u, v, 1.5)) mesh.boxes.push([q.x, p.top(q) + 0.04, q.y, 3.02, 0.06, 3.02, angle, '#5f6d67'])
    }
    for (let u = a + 7; u < b - 4; u += 11) for (const v of [-p.half * 0.55, 0, p.half * 0.55]) {
      const q = world(u, v), sud = q.y > zMid
      if (!fits(u, v, 1.4)) continue
      mesh.boxes.push([q.x, p.top(q) + 0.12, q.y, 2.4, 0.1, 2.4, angle, sud ? '#27323a' : '#3c4850'])
    }
  } else
  if (!p.rise && (industrial || f === 'commerce') && p.height > 3.5) {
    const along = points.map((q) => q.x * p.ux + q.y * p.uy), a = Math.min(...along), b = Math.max(...along)
    const angle = Math.atan2(-p.uy, p.ux), world = (u: number, v: number) => ({ x: p.ux * u - p.uy * (p.middle + v), y: p.uy * u + p.ux * (p.middle + v) })
    const fits = (u: number, v: number, du: number, dv: number) => [[du, dv], [-du, dv], [du, -dv], [-du, -dv]].every(([x, z]) => { const r = world(u + x!, v + z!); return inside(points, r.x, r.y) })
    if (b - a > 12 && p.half > 5) for (const v of [-p.half * 0.45, p.half * 0.45]) for (let u = a + 6; u < b - 8; u += 10) {
      if (!fits(u, v, 3.5, 0.9)) continue
      const q = world(u, v), y = p.top(q)
      mesh.boxes.push([q.x, y + 0.12, q.y, 7, 0.24, 1.8, angle, '#c9ced2'])
      mesh.boxes.push([q.x, y + 0.26, q.y, 6.6, 0.05, 1.5, angle, '#6f8794'])
    }
    const count = Math.min(8, Math.floor((b - a) / 10))
    for (let k = 0; k < count; k++) {
      const u = a + (b - a) * (k + 0.5 + (random() - 0.5) * 0.3) / count, v = (random() < 0.5 ? -1 : 1) * p.half * 0.08, q = world(u, v)
      if (!fits(u, v, 2.8, 1.8)) continue
      const y = p.top(q)
      if (k % 2) { // exutoire de fumée : coupole claire sur socle
        mesh.boxes.push([q.x, y + 0.25, q.y, 2.4, 0.5, 2.4, angle, '#7c8185'])
        mesh.boxes.push([q.x, y + 0.6, q.y, 2.1, 0.25, 2.1, angle, '#73898f'])
      } else { // centrale de traitement d'air + gaine
        mesh.boxes.push([q.x, y + 0.9, q.y, 4.2, 1.8, 2.2, angle, '#aeb4b8'])
        mesh.boxes.push([q.x, y + 1.85, q.y, 4.3, 0.12, 2.3, angle, '#8d9397'])
        mesh.boxes.push([q.x + p.ux * 3.2, y + 0.5, q.y + p.uy * 3.2, 2.2, 0.5, 0.6, angle, '#9aa0a4'])
      }
    }
  }
}
