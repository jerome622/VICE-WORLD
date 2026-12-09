// Pilote rue de Lille : sol plat de la partie piétonne et matières de façade d'après photos (docs/pilote-lille).
// &lille=non : revoir la version d'avant. Positions des bandes estimées d'après la photo 10 (à environ 0,5 m).
import { inRemparts, rempartsOff, REMPARTS_SECTORS } from './remparts.ts'
const off = () => typeof location !== 'undefined' && location.search.includes('lille=non')
const SECTORS = ['1203_14141', '1204_14141']
const AXIS = [[691.4, 99.6], [701.8, 92.3], [709.5, 84.5], [730.9, 56.7], [752.6, 28], [765.2, 11.2]]

export function lilleAt(sector: string, x: number, z: number) {
  if (!SECTORS.includes(sector) || off()) return false
  return AXIS.slice(1).some(([bx, bz], i) => {
    const [ax, az] = AXIS[i]!, dx = bx! - ax!, dz = bz! - az!, t = Math.max(0, Math.min(1, ((x - ax!) * dx + (z - az!) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - ax! - dx * t, z - az! - dz * t) < 2.5
  })
}

// Pilote des sols : toute la rue de Lille (axe OSM) et ses raccords immédiats, à 9 m. &drape=non : revoir avant.
const STREET = [...AXIS, [771.5, 3], [776, -2.2], [785.9, -12.2], [801.6, -26.6], [807.9, -31.5], [822.4, -42.4], [831.1, -50.1], [857.3, -75.1]]
export function streetDistance(x: number, z: number) {
  return Math.min(...STREET.slice(1).map(([bx, bz], i) => {
    const [ax, az] = STREET[i]!, dx = bx! - ax!, dz = bz! - az!, t = Math.max(0, Math.min(1, ((x - ax!) * dx + (z - az!) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - ax! - dx * t, z - az! - dz * t)
  }))
}
export const pilotAt = (sector: string, x: number, z: number) => SECTORS.includes(sector) && !(typeof location !== 'undefined' && location.search.includes('drape=non')) && streetDistance(x, z) < 9
// chantier remparts : la même méthode dans tout le périmètre (&remparts=non : seule la rue de Lille reste)
export const wallsAt = (sector: string, x: number, z: number) => !rempartsOff() && REMPARTS_SECTORS.includes(sector) && inRemparts(x, z)
export const drapeAt = (sector: string, x: number, z: number) => pilotAt(sector, x, z) || wallsAt(sector, x, z)

// deuxième étape du pilote (pieds sur le dessin, bordure basse en haut de rue) ; &sol2=non : revoir avant
export const step2 = (sector: string, x: number, z: number) => drapeAt(sector, x, z) && !(typeof location !== 'undefined' && location.search.includes('sol2=non'))

// carrefour de la photo 22 : les deux photos montrent du pavé partout, sans trottoir clair ni marquage
export const pave22 = (sector: string, x: number, z: number) => sector === '1204_14141' && !off() && Math.hypot(x - 768, z - 9) < 19

// bandes en travers de la rue, de la façade nord-ouest (a) à la façade sud-est (b) : [matière, de, à]
export function lilleBands(a: number, b: number, z: number): Array<[string, number, number]> {
  // calé sur l'axe de la rue (m = 0) : la bande reste droite quand les façades avancent ou reculent
  const m = 0, out: Array<[string, number, number]> = []
  let from = a
  const band = (name: string, u: number, w: number) => { if (u > from && u + w < b) { out.push(['pave_lille', from, u], [name, u, u + w]); from = u + w } }
  band('bande_brique', m - 0.32, 0.34)
  const flags = z > 40 && b - (m + 1.45) > 0.4 // dalles : documentées en bas de rue seulement
  if (flags) band('bande_brique', m + 1.2, 0.25)
  out.push([flags && from > m + 1 ? 'dalle_sombre' : 'pave_lille', from, b])
  return out
}

type Facade = { wall: 'pierre' | 'enduit'; tint: string; roof?: 'ardoise' }
const FACADES: Record<string, Record<number, Facade>> = {
  '1203_14141': {
    878: { wall: 'enduit', tint: '#c9c3b4' }, // photo 23 : pharmacie d'angle
    // photos 3 et 10 : pierre ou enduit clair, aucune brique rouge ; teinte exacte estimée
    867: { wall: 'enduit', tint: '#d6c9ae' }, 866: { wall: 'enduit', tint: '#e8e3d6' }, 889: { wall: 'pierre', tint: '#c9c0ac' }, 888: { wall: 'enduit', tint: '#e3ddcd' },
    282: { wall: 'enduit', tint: '#ded7c6' }, 283: { wall: 'enduit', tint: '#e6d8ac' }, 288: { wall: 'enduit', tint: '#e4dcc8' }, 289: { wall: 'enduit', tint: '#e8e1d0' },
  },
  '1204_14141': {
    26: { wall: 'enduit', tint: '#e2dac6' }, 27: { wall: 'enduit', tint: '#dcd5c4' }, // photo 10 : idem, teinte estimée
    161: { wall: 'pierre', tint: '#9a9484' }, // photo 22 : Le Délice du Palais
    184: { wall: 'pierre', tint: '#b0a48c', roof: 'ardoise' }, // photos 22 et 9 : immeuble d'angle devant la basilique
    697: { wall: 'pierre', tint: '#9c968a', roof: 'ardoise' }, // photo 22 : maison à lucarne au fond (pas de brique)
    194: { wall: 'pierre', tint: '#a29d8e' }, 196: { wall: 'enduit', tint: '#eeece5' }, // photo 22 : La Petite Auberge
  },
}
export const lilleFacade = (sector: string, index: number) => off() ? undefined : FACADES[sector]?.[index]
