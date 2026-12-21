// Arbres, haies, jardinières et voitures garées du secteur détaillé (sans rendu, testable avec node).
// Les bois, haies et parkings viennent de l'IGN ; le détail de leur contenu est composé.
import { surfaceAt, type Sector } from './data.ts'
import { step2 } from './lille.ts'
import { arbresMesures } from './espaces-arbres.ts'
import { RELEVES, ROUTES_OFF } from './releves-routes.ts'
import DEBORDS from './debords.json' with { type: 'json' }
import { inRemparts, rempartsOff } from './remparts.ts'
import { TOUR_R } from './ronde.ts'
import { drawnAt } from './sol.ts'
import { footprint, inside, seeded, type Context } from './batiments.ts'
import { frame, ROAD, type Network } from './rues.ts'

export type Decor = { vegetation: Array<{ nature: string; ring: number[] }>; parkings: Array<{ nature: string; ring: number[] }> }
export type Tree = { x: number; y: number; z: number; size: number; kind: number; turn: number }
export type Car = { x: number; y: number; z: number; angle: number; color: string }
/** Haies automatiques (zones « Haie » de l'IGN et clôtures H des fiches de rues) : coupées le 19/12/2026, posées au hasard, à replacer une par une. Remettre à true pour les revoir. */
export const HAIES_AUTO = false
export type Prop = { x: number; y: number; z: number; angle: number; kind: 'haie' | 'jardiniere' | 'banc' | 'poubelle' }
export const CAR = { length: 4.2, width: 1.76 }
const PAINTS = ['#c8ccd0', '#22262b', '#8d9399', '#f1f1ee', '#7c1f22', '#233f66', '#3f4a41', '#b9b3a4', '#4d5156', '#1d1d20']

export function furnish(sector: Sector, net: Network, decor: Decor) {
  const trees: Tree[] = [], cars: Car[] = [], props: Prop[] = []
  // distance libre autour d'un point : bâtiment ou chaussée à moins de r ?
  const clear = (x: number, z: number, building: number, road: number) => {
    for (let k = 0; k < 8; k++) if (net.inBuilding(x + building * Math.cos(k * Math.PI / 4), z + building * Math.sin(k * Math.PI / 4))) return false
    return !net.inBuilding(x, z) && !net.onRoad(x, z, -1, road)
  }
  const within = (x: number, z: number) => x * 10 > sector.x + 5 && x * 10 < sector.x + sector.size - 5 && z * 10 > sector.z + 5 && z * 10 < sector.z + sector.size - 5
  const polygon = (ring: number[]) => footprint(ring)
  // places déjà prises, rangées par cases de 8 m (aucun rayon ne dépasse 4 m)
  const taken = new Map<number, Array<[number, number, number]>>()
  const cell = (i: number, j: number) => i * 100000 + j
  const take = (x: number, z: number, r: number) => {
    const key = cell(Math.floor(x / 8), Math.floor(z / 8))
    if (!taken.has(key)) taken.set(key, [])
    taken.get(key)!.push([x, z, r])
  }
  const free = (x: number, z: number, r: number) => {
    const i = Math.floor(x / 8), j = Math.floor(z / 8)
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const [u, v, s] of taken.get(cell(a, b)) ?? []) if ((u - x) ** 2 + (v - z) ** 2 <= (r + s) ** 2) return false
    return true
  }
  const plant = (x: number, z: number, size: number, kind: number, random: () => number) => {
    trees.push({ x, y: surfaceAt(sector, x, z), z, size, kind, turn: random() * 6.28 })
    take(x, z, size * 1.3)
  }
  // semis irrégulier dans un polygone
  const scatter = (ring: number[], spacing: number, seed: number, put: (x: number, z: number, random: () => number) => void) => {
    const p = polygon(ring), random = seeded(seed, ring[0]!)
    for (let x = p.box[0]; x < p.box[2]; x += spacing) for (let z = p.box[1]; z < p.box[3]; z += spacing) {
      const px = x + (random() - 0.5) * spacing * 0.9, pz = z + (random() - 0.5) * spacing * 0.9
      if (inside(p.points, px, pz) && within(px, pz)) put(px, pz, random)
    }
  }

  // remparts : ni arbre mesuré ni haie au milieu d'un sentier (promenade) : ils bloquaient la marche
  const onPath = (x: number, z: number, margin = 0.2) => net.roads.some((r) => r.kind === 'Sentier' && (r.level <= 0 || r.ronde) && r.pts.some((a, i) => {
    const b = r.pts[i + 1]
    if (!b) return false
    const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < r.w / 2 + margin + (r.ronde ? 1.5 : 0) // chemin de ronde : le feuillage déborde du tronc
  }))
  decor.vegetation.forEach((zone, n) => {
    const hedge = zone.nature === 'Haie'
    // essences : 6 = conifère, 7 = peuplier, 8 = arbuste ; le reste sont les feuillus arrondis (0 à 2)
    const peuple = zone.nature === 'Peupleraie', lande = zone.nature === 'Lande ligneuse', verger = zone.nature === 'Verger', conifere = /conifères/.test(zone.nature)
    scatter(zone.ring, hedge ? 1.1 : peuple ? 4 : lande ? 2.6 : verger ? 6.5 : conifere ? 4.5 : 5.5, n, (x, z, random) => {
      if (hedge) {
        if (HAIES_AUTO && clear(x, z, 0.6, 1) && free(x, z, 0.4) && !(!rempartsOff() && inRemparts(x, z) && onPath(x, z, 0.9))) { props.push({ x, y: surfaceAt(sector, x, z), z, angle: random() * 6.28, kind: 'haie' }); take(x, z, 0.4) }
      } else if (lande) { if (clear(x, z, 1.5, 1) && free(x, z, 0.8)) plant(x, z, 0.7 + random() * 0.8, 8, random) }
      else if (peuple) { if (clear(x, z, 2, 1.5) && free(x, z, 1.4)) plant(x, z, 1 + random() * 0.4, 7, random) }
      else if (verger) { if (clear(x, z, 2, 1.5) && free(x, z, 1.5)) plant(x, z, 0.55 + random() * 0.2, Math.floor(random() * 3), random) }
      else if (clear(x, z, 3, 1.5) && free(x, z, 2)) {
        const r = random(), mixte = zone.nature === 'Forêt fermée mixte' ? 0.5 : zone.nature === 'Bois' ? 0.07 : 0
        plant(x, z, 0.7 + random() * random() * 1.1 + random() * 0.4, conifere || r < mixte ? 6 : Math.floor(random() * 3), random)
      }
    })
  })

  // voitures : parkings IGN en rangées, puis places le long des rues assez larges
  const park = (x: number, z: number, angle: number, random: () => number) => {
    const ux = Math.cos(angle), uz = -Math.sin(angle)
    const corners = [-1, 1].flatMap((a) => [-1, 1].map((b) => [x + ux * a * CAR.length / 2 - uz * b * CAR.width / 2, z + uz * a * CAR.length / 2 + ux * b * CAR.width / 2] as const))
    // pas à moins de 6 m d'une limite : la route du secteur voisin n'est pas connue ici
    if (!within(x - 6, z) || !within(x + 6, z) || !within(x, z - 6) || !within(x, z + 6) || corners.some(([cx, cz]) => net.inBuilding(cx, cz)) || !free(x, z, 1.15)) return false
    cars.push({ x, y: surfaceAt(sector, x, z), z, angle, color: PAINTS[Math.floor(random() * PAINTS.length)]! })
    take(x, z, 1.15)
    return true
  }
  decor.parkings.forEach((zone, n) => {
    const p = polygon(zone.ring), random = seeded(n, 91)
    let ux = 1, uz = 0, longest = 0
    p.points.forEach((a, i) => { const b = p.points[(i + 1) % p.points.length]!, d = Math.hypot(b.x - a.x, b.y - a.y); if (d > longest) { longest = d; ux = (b.x - a.x) / d; uz = (b.y - a.y) / d } })
    const along = p.points.map((q) => q.x * ux + q.y * uz), across = p.points.map((q) => -q.x * uz + q.y * ux)
    // rangées de deux places face à face séparées par une allée de 5,5 m
    let row = 0
    for (let v = Math.min(...across) + 2.5; v < Math.max(...across) - 2; v += row++ % 2 ? 4.6 + 5.5 : 4.6) for (let u = Math.min(...along) + 1.6; u < Math.max(...along) - 1.2; u += 2.55) {
      const x = ux * u - uz * v, z = uz * u + ux * v
      if (!inside(p.points, x, z) || net.onRoad(x, z, -1, 2.3) || random() < 0.3) continue
      park(x, z, Math.atan2(-ux, -uz), random)
    }
  })
  for (const road of net.roads) {
    const lane = road.oneway ? 4 : 6
    if (road.kind !== 'Route à 1 chaussée' || road.w - 2 < lane || road.level || (!ROUTES_OFF && RELEVES[sector.id]?.[road.index]?.fiche)) continue
    const side = road.oneway < 0 ? -1 : 1, random = seeded(road.id, 17)
    const busy = [...(net.junctions.get(road.id) ?? []), ...(net.crossings.get(road.id) ?? []).map((c) => c.at)]
    for (let s = 2.6; s < road.length - 2.6; s += 5.2) {
      if (busy.some((b) => Math.abs(b - s) < 11) || random() < 0.35) continue
      const f = frame(road, s), o = side * (road.w / 2 - 1.05), x = f.x + f.nx * o, z = f.z + f.nz * o
      if (!net.onRoad(x, z, road.id)) park(x, z, f.angle + (road.oneway < 0 ? Math.PI : 0), random)
    }
  }

  // rues à fiche : voitures garées du côté et sur la portion observés (environ deux places sur trois occupées)
  for (const road of net.roads) {
    const random = seeded(road.id, 29)
    const busy = [...(net.junctions.get(road.id) ?? []), ...(net.crossings.get(road.id) ?? []).map((c) => c.at)]
    for (const [side, de, a] of (!ROUTES_OFF && RELEVES[sector.id]?.[road.index]?.fiche?.stationnement) || []) for (let s = de + 3; s < Math.min(a, road.length - 3); s += 5.5) {
      if (busy.some((b) => Math.abs(b - s) < 8) || random() < 0.35) continue
      const f = frame(road, s), o = side * (road.w / 2 - 0.95), x = f.x + f.nx * o, z = f.z + f.nz * o
      park(x, z, f.angle + (road.oneway < 0 ? Math.PI : 0), random)
    }
  }

  // places et cours : arbres, jardinières, bancs et poubelles, jamais collés aux façades ni aux chaussées
  const random = seeded(sector.x, sector.z)
  for (let x = sector.x / 10 + 6; x < (sector.x + sector.size) / 10 - 6; x += 9) for (let z = sector.z / 10 + 6; z < (sector.z + sector.size) / 10 - 6; z += 9) {
    const px = x + (random() - 0.5) * 8, pz = z + (random() - 0.5) * 8, draw = random()
    if (!clear(px, pz, 4.5, 3.5) || !free(px, pz, 2)) continue
    if (Math.hypot(px - 594, pz - 42) < 30) continue // place du palais de justice : bacs dessinés à la main, pas de mobilier tiré au hasard
    // en ville seulement : un bâtiment à moins de 25 m
    if (![0, 1, 2, 3, 4, 5].some((k) => [9, 17, 25].some((d) => net.inBuilding(px + d * Math.cos(k), pz + d * Math.sin(k))))) continue
    if (draw < 0.28) plant(px, pz, 0.6 + random() * 0.45, Math.floor(random() * 3), random)
    else if (draw < 0.4) { const kind = (['jardiniere', 'banc', 'poubelle'] as const)[Math.floor(random() * 3)]!; props.push({ x: px, y: surfaceAt(sector, px, pz), z: pz, angle: random() * 6.28, kind }); take(px, pz, 1) }
  }
  // remparts : les arbres composés cèdent la place aux arbres mesurés au laser IGN
  if (!rempartsOff()) {
    const kept = trees.filter((t) => !inRemparts(t.x, t.z))
    trees.splice(0, trees.length, ...kept, ...arbresMesures(sector, (x, z) => inRemparts(x, z) && !net.inBuilding(x, z) && !net.onRoad(x, z, -1, 0.3) && !onPath(x, z, 1)))
  }
  // aucun arbre, haie ni mobilier en travers d'un sentier : il doit rester praticable à pied
  for (const list of [trees, props] as Array<Array<{ x: number; z: number }>>) list.splice(0, list.length, ...list.filter((o) => !onPath(o.x, o.z)))
  cars.splice(0, cars.length, ...cars.filter((c) => !onPath(c.x, c.z, 1)))
  props.splice(0, props.length, ...props.filter((p) => p.kind !== 'haie' || !(net.onWalk(p.x, p.z) > 0)))
  // rues des secteurs voisins qui passent chez celui-ci (tools/boulogne/debords.mjs)
  const spill = (DEBORDS as Record<string, number[][]>)[sector.id] ?? []
  const voisine = (o: { x: number; z: number }, margin: number) => spill.some(([ax, az, bx, bz, half]) => {
    const dx = bx! - ax!, dz = bz! - az!, t = Math.max(0, Math.min(1, ((o.x - ax!) * dx + (o.z - az!) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(o.x - ax! - dx * t, o.z - az! - dz * t) < half! + margin
  })
  for (const list of [trees, props] as Array<Array<{ x: number; z: number }>>) list.splice(0, list.length, ...list.filter((o) => !voisine(o, 0.6)))
  cars.splice(0, cars.length, ...cars.filter((c) => !voisine(c, 1)))
  return { trees, cars, props }
}

// Emprise au sol des éléments, pour les collisions.
export function solids(items: ReturnType<typeof furnish>) {
  const circles: Array<[number, number, number]> = [
    ...items.trees.map((t) => [t.x, t.z, 0.18 * t.size] as [number, number, number]),
    ...items.props.map((p) => [p.x, p.z, p.kind === 'haie' ? 0.55 : p.kind === 'poubelle' ? 0.3 : 0.75] as [number, number, number]),
  ]
  // une voiture = trois cercles le long de son axe
  for (const c of items.cars) for (const t of [-1.3, 0, 1.3]) circles.push([c.x + Math.cos(c.angle) * t, c.z - Math.sin(c.angle) * t, CAR.width / 2])
  return circles
}

// Sol praticable et obstacles du secteur : base commune pour la marche, la conduite, les piétons et la circulation.
// où les roues ont le droit d'aller : chaussées IGN (avec de la marge aux carrefours) et parkings IGN
export function drivable(net: Network, parkings: Decor['parkings']) {
  const lots = parkings.map((zone) => footprint(zone.ring).points)
  const corners = [...net.junctions].flatMap(([id, list]) => { const road = net.roads.find((r) => r.id === id)!; return list.map((at) => frame(road, at)) })
  return (x: number, z: number) => net.onRoad(x, z, -1, 1) || net.deck(x, z, 1) !== null
    || (corners.some((c) => Math.hypot(c.x - x, c.z - z) < 8) && net.onRoad(x, z, -1, 1.8))
    || lots.some((points) => inside(points, x, z))
}

// déplacement avec glissement le long des obstacles, par petits pas
export function slide(blocked: (x: number, z: number, radius: number) => unknown) {
  return (from: { x: number; z: number }, dx: number, dz: number, radius: number) => {
    let { x, z } = from
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15))
    for (let i = 0; i < steps; i++) {
      const sx = dx / steps, sz = dz / steps
      if (!blocked(x + sx, z + sz, radius)) { x += sx; z += sz }
      else if (!blocked(x + sx, z, radius)) x += sx
      else if (!blocked(x, z + sz, radius)) z += sz
    }
    return { x, z }
  }
}

export function world(sector: Sector, context: Context, net: Network, circles: Array<[number, number, number]>, wet: (x: number, z: number) => boolean = () => false,
  toit: { height: (x: number, z: number) => number | null; blocked: (x: number, z: number, r: number) => string | null | undefined; on: (x: number, z: number) => boolean } | null = null) {
  const cells = new Map<string, Array<[number, number, number]>>()
  const add = ([x, z, r]: [number, number, number]) => {
    const key = `${Math.floor(x / 8)},${Math.floor(z / 8)}`
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key)!.push([x, z, r])
  }
  circles.forEach(add)
  const around = (radius: number) => [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius], [radius * 0.7, radius * 0.7], [-radius * 0.7, radius * 0.7], [radius * 0.7, -radius * 0.7], [-radius * 0.7, -radius * 0.7]]
  const wall = (x: number, z: number, radius: number) => !toit?.on(x, z) && around(radius).some(([dx, dz]) => context.neighbours(x + dx!, z + dz!, -1).length > 0)
  // au milieu d'un sentier tracé, un mur n'arrête pas : passages sous porche
  const trail = (x: number, z: number) => net.roads.some((r) => r.kind === 'Sentier' && r.level <= 0 && r.pts.some((a, i) => {
    const b = r.pts[i + 1]
    if (!b) return false
    const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < 1.2
  }))
  const blocked = (x: number, z: number, radius: number) => {
    const libre = toit?.blocked(x, z, radius) // parking en hauteur
    if (libre !== undefined) return libre
    // un mur qui déborde sur le milieu d'une rue ou sur un trottoir ne bloque pas (emprise BD TOPO et largeur de voie se chevauchent)
    if (wall(x, z, radius) && !net.onRoad(x, z, -1, -0.8) && !(net.onWalk(x, z) > 0 && !net.inBuilding(x, z)) && !trail(x, z)) return 'bâtiment'
    // la mer et les bassins, sauf sur une chaussée qui les franchit
    if (around(radius).some(([dx, dz]) => wet(x + dx!, z + dz!)) && !net.onRoad(x, z) && net.deck(x, z, 0.3) === null) return 'eau'
    for (let i = Math.floor((x - 2) / 8); i <= Math.floor((x + 2) / 8); i++) for (let j = Math.floor((z - 2) / 8); j <= Math.floor((z + 2) / 8); j++)
      for (const [a, b, r] of cells.get(`${i},${j}`) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < (r + radius) ** 2 && !((r === 0.9 || r === TOUR_R) && net.onRonde(x, z)) && !(r <= 0.15 && net.onWalk(x, z) > 0)) return 'obstacle' // shortcut: r = 0,9 identifie les hautes courtines ; sur leur chemin de ronde elles ne bloquent pas
    return null
  }
  // hauteur du sol sous les pieds : relief, chaussée ou trottoir
  const height = (x: number, z: number) => {
    const enHaut = toit?.height(x, z)
    if (enHaut != null) return enHaut
    const low = surfaceAt(sector, x, z)
    // pilote rue de Lille : la surface réellement dessinée (hors ponts et écarts anormaux)
    if (step2(sector.id, x, z) && net.deck(x, z, 0.3) === null) { const y = drawnAt(x, z); if (y !== null && Math.abs(y - low) < 0.4) return y }
    if (net.onRoad(x, z)) return low + ROAD
    // sur un pont : le tablier. shortcut: à moins de 8 m sous un pont (hors chaussée et hors eau) on monte dessus ; étages à gérer si ça gêne
    const top = net.deck(x, z, 0.3)
    if (top !== null && top > low && (top - low < 8 || wet(x, z) || net.onRonde(x, z))) return top + ROAD
    return low + net.onWalk(x, z)
  }
  const move = slide(blocked)
  // poteaux, arbres, mobilier et voitures fixes autour d'un point
  const near = (x: number, z: number, reach: number) => {
    const out: Array<[number, number, number]> = []
    for (let i = Math.floor((x - reach) / 8); i <= Math.floor((x + reach) / 8); i++) for (let j = Math.floor((z - reach) / 8); j <= Math.floor((z + reach) / 8); j++) out.push(...cells.get(`${i},${j}`) ?? [])
    return out
  }
  return { blocked, wall, height, move, add, near, water: (x: number, z: number) => wet(x, z) && !net.onRoad(x, z) && net.deck(x, z, 0.3) === null }
}
