// Rues du secteur détaillé (sans rendu, testable avec node). Le tracé et le relief IGN ne changent pas.
// L'IGN ne décrit ni trottoirs ni marquages : ils sont déduits de la largeur de chaussée, des bâtiments et des carrefours.
import { SANS_PASSAGES } from './rues-fiches/le-portel.ts'
import { surfaceAt, type Sector } from './data.ts'
import { inZone, raisedAt } from './gambetta.ts'
import { giratoireRaised, inGiratoire } from './giratoires.ts'
import { drapeAt, lilleAt, lilleBands, pave22, pilotAt, step2, streetDistance, wallsAt } from './lille.ts'
import { drape, soilAt, terrainOf } from './sol.ts'
import { seeded, surfaceOf, type Context, type Mesh } from './batiments.ts'
import { rondeRoads } from './ronde.ts'
import { PONTS, PONTS_OFF, type Pont } from './ponts-routiers.ts'
import { inPlace, placeNear, placeRaised, saintJean } from './place.ts'
import { RELEVES, ROUTES_OFF, coteDe, dansPortee, largeurCote, largeurPiste, matiereBord, matiereChaussee, matierePiste, pisteDe } from './releves-routes.ts'

export const ROAD = 0.05, KERB = 0.12 // hauteur de la chaussée au-dessus du relief, hauteur de bordure
const STEP = 1.25, WALK = 2.2, FILL = 4 // pas d'échantillon, trottoir courant, largeur maximale jusqu'à la façade
export type Road = { ronde?: boolean; id: number; pts: Array<[number, number, number]>; w: number; kind: string; oneway: number; level: number; sol?: string; index: number; lengths: number[]; length: number }
export type Obstacle = [x: number, z: number, radius: number]

export function streetNetwork(sector: Sector, context: Context) {
  const roads: Road[] = [...sector.roads, ...rondeRoads(sector)].map((r, index) => ({ ...r, index })).filter((r) => r.level >= 0 && r.kind !== 'Escalier').map((r, id) => {
    const pts = Array.from({ length: r.pts.length / 3 }, (_, i) => [r.pts[i * 3]! / 10, r.pts[i * 3 + 1]! / 10, r.pts[i * 3 + 2]! / 10] as [number, number, number])
    const lengths = [0]
    for (let i = 1; i < pts.length; i++) lengths.push(lengths[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![2] - pts[i - 1]![2]))
    return { ronde: (r as { ronde?: boolean }).ronde, id, pts, w: (!PONTS_OFF && PONTS[`${sector.id}:${r.index}`]?.largeur) || (!ROUTES_OFF && RELEVES[sector.id]?.[r.index]?.fiche?.largeur) || Math.max(r.kind === 'Sentier' ? 1.8 : 3, r.w), kind: r.kind, oneway: r.oneway, level: r.level, sol: r.sol, index: r.index, lengths, length: lengths.at(-1)! }
  })
  const cells = new Map<string, Array<[Road, number]>>()
  for (const road of roads) for (let i = 1; i < road.pts.length; i++) {
    const a = road.pts[i - 1]!, b = road.pts[i]!
    for (let x = Math.floor((Math.min(a[0], b[0]) - 8) / 20); x <= Math.floor((Math.max(a[0], b[0]) + 8) / 20); x++)
      for (let z = Math.floor((Math.min(a[2], b[2]) - 8) / 20); z <= Math.floor((Math.max(a[2], b[2]) + 8) / 20); z++) {
        const key = `${x},${z}`
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key)!.push([road, i])
      }
  }
  // vrai si le point est sur la chaussée d'une voie (autre que `self`)
  const onRoad = (x: number, z: number, self = -1, margin = 0) => (cells.get(`${Math.floor(x / 20)},${Math.floor(z / 20)}`) ?? []).some(([r, i]) => {
    if (r.id === self || r.kind === 'Sentier' || r.level > 0) return false
    const a = r.pts[i - 1]!, b = r.pts[i]!, dx = b[0] - a[0], dz = b[2] - a[2]
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < r.w / 2 + margin
  })
  const inBuilding = (x: number, z: number) => context.neighbours(x, z, -1).length > 0
  // altitude du tablier d'un pont sous un point, sinon null (onRoad ne voit que les voies au sol)
  const deck = (x: number, z: number, margin = 0) => {
    for (const [r, i] of cells.get(`${Math.floor(x / 20)},${Math.floor(z / 20)}`) ?? []) {
      if (r.level <= 0) continue
      const a = r.pts[i - 1]!, b = r.pts[i]!, dx = b[0] - a[0], dz = b[2] - a[2]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
      if (Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < r.w / 2 + (r.ronde ? Math.min(margin, -0.2) : margin)) return a[1] + (b[1] - a[1]) * t // chemin de ronde : on n'y monte pas depuis le sol à côté du mur
    }
    return null
  }
  // cœur d'un chemin de ronde (là où le mur dessous ne bloque plus)
  const onRonde = (x: number, z: number) => roads.some((r) => r.ronde && deck(x, z, -0.2) !== null && r.pts.some((a, i) => { if (!i) return false; const b = r.pts[i - 1]!, dx = a[0] - b[0], dz = a[2] - b[2], t = Math.max(0, Math.min(1, ((x - b[0]) * dx + (z - b[2]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - b[0] - dx * t, z - b[2] - dz * t) < r.w / 2 - 0.2 }))
  // carrefours : points partagés par au moins trois branches
  const nodes = new Map<string, Array<{ road: Road; at: number }>>()
  for (const road of roads) {
    if (road.kind === 'Sentier' || road.level > 0) continue
    road.pts.forEach((p, i) => {
      const key = `${Math.round(p[0])},${Math.round(p[2])}`
      if (!nodes.has(key)) nodes.set(key, [])
      const list = nodes.get(key)!
      if (i > 0) list.push({ road, at: road.lengths[i]! })
      if (i < road.pts.length - 1) list.push({ road, at: road.lengths[i]! })
    })
  }
  const junctions = new Map<number, number[]>() // abscisses des carrefours sur chaque voie
  type Crossing = { at: number; toward: number; stop: boolean; zebra?: boolean; yield?: boolean }
  const crossings = new Map<number, Crossing[]>()
  for (const list of nodes.values()) {
    if (list.length < 3) continue
    for (const { road, at } of list) {
      if (!junctions.has(road.id)) junctions.set(road.id, [])
      junctions.get(road.id)!.push(at)
    }
    for (const { road, at } of list) {
      if (sector.releves || road.kind !== 'Route à 1 chaussée' || road.w < 3) continue
      const widest = Math.max(0, ...list.filter((o) => o.road !== road).map((o) => o.road.w))
      if (!widest) continue
      for (const toward of [-1, 1]) {
        const s = at - toward * (widest / 2 + 3) // `toward` : sens de circulation qui mène au carrefour
        if (s < 3 || s > road.length - 3) continue
        const here = crossings.get(road.id) ?? []
        if (here.some((c) => Math.abs(c.at - s) < 8)) continue
        // ligne d'arrêt seulement sur une voie plus étroite que celle qu'elle rejoint, et dans un sens autorisé
        here.push({ at: s, toward, stop: road.w < widest && (road.oneway === 0 || road.oneway === toward) })
        crossings.set(road.id, here)
      }
    }
  }
  // secteur pilote : passages et lignes d'arrêt à leur place relevée, sur la voie la plus proche
  const nearest = (x: number, z: number) => {
    let best: { road: Road; at: number; d: number } | null = null
    for (const road of roads) {
      if (road.kind === 'Sentier' || road.level > 0) continue
      for (let i = 1; i < road.pts.length; i++) {
        const a = road.pts[i - 1]!, b = road.pts[i]!, dx = b[0] - a[0], dz = b[2] - a[2]
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
        const d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t)
        if (d < road.w / 2 + 1.5 && (!best || d < best.d)) best = { road, d, at: road.lengths[i - 1]! + t * (road.lengths[i]! - road.lengths[i - 1]!) }
      }
    }
    return best
  }
  const add = (id: number, c: Crossing) => crossings.set(id, [...(crossings.get(id) ?? []), c])
  // sens de circulation : vers le carrefour le plus proche
  const towards = (id: number, at: number) => { const j = [...(junctions.get(id) ?? [])].sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0]; return j === undefined || j >= at ? 1 : -1 }
  for (const [x, z] of sector.releves?.passages ?? []) { const n = nearest(x!, z!); if (n) add(n.road.id, { at: n.at, toward: towards(n.road.id, n.at), stop: false, zebra: true }) }
  for (const [x, z, giveWay] of sector.releves?.arrets ?? []) { const n = nearest(x!, z!); if (n) add(n.road.id, { at: n.at, toward: towards(n.road.id, n.at), stop: true, zebra: false, yield: Boolean(giveWay) }) }
  // places de stationnement relevées qui tombent sur une chaussée en volume
  const spaces = new Map<number, Array<{ at: number; ring: number[] }>>()
  for (const ring of sector.releves?.places ?? []) {
    const n = nearest(ring[0]!, ring[1]!)
    if (n) spaces.set(n.road.id, [...(spaces.get(n.road.id) ?? []), { at: n.at, ring }])
  }
  const net = { roads, sector, onRoad, deck, onRonde, inBuilding, junctions, crossings, onWalk, spaces }
  // hauteur du trottoir sous un point (0 hors trottoir)
  function onWalk(x: number, z: number): number {
    if (lilleAt(sector.id, x, z) || pave22(sector.id, x, z)) return 0 // sol plat
    if (inPlace(sector.id, x, z)) { const h = placeRaised(x, z); return h ? h + ROAD : 0 } // place de la Résistance tracée à la main
    if (inZone(sector.id, x, z)) { const h = raisedAt(x, z); return h ? h + ROAD : 0 }
    if (inGiratoire(x, z)) { const h = giratoireRaised(x, z); return h ? h + ROAD : 0 }
    for (const [road, i] of cells.get(`${Math.floor(x / 20)},${Math.floor(z / 20)}`) ?? []) {
      const a = road.pts[i - 1]!, b = road.pts[i]!, dx = b[0] - a[0], dz = b[2] - a[2], l = dx * dx + dz * dz
      const t = l ? ((x - a[0]) * dx + (z - a[2]) * dz) / l : -1
      if (t < 0 || t > 1) continue
      const offset = ((x - a[0]) * -dz + (z - a[2]) * dx) / Math.sqrt(l), d = Math.abs(offset) - road.w / 2
      if (d < 0 || d > FILL) continue
      const s = road.lengths[i - 1]! + t * Math.sqrt(l)
      if (d <= walkWidth(net, road, s, Math.sign(offset))) return kerbAt(net, road, s, Math.sign(offset)) + ROAD
    }
    return 0
  }
  return net
}
export type Network = ReturnType<typeof streetNetwork>

// bordure abaissée à 2 cm au droit des passages, avec une pente d'un mètre de chaque côté
export function kerbAt(net: Network, road: Road, s: number, side?: number) {
  const garages = side && !ROUTES_OFF ? RELEVES[net.sector.id]?.[road.index]?.fiche?.garages : undefined
  if (garages?.some(([g, c, large]) => c === side && Math.abs(g - s) < large / 2)) return 0.025 // bateau devant un garage
  const d = Math.min(Infinity, ...(net.crossings.get(road.id) ?? []).filter((c) => c.zebra !== false).map((c) => Math.abs(c.at - s)))
  return 0.02 + (KERB - 0.02) * Math.max(0, Math.min(1, d - 1.6))
}

export function frame(road: Road, s: number) {
  let i = 1
  while (i < road.pts.length - 1 && road.lengths[i]! < s) i++
  const a = road.pts[i - 1]!, b = road.pts[i]!, l = road.lengths[i]! - road.lengths[i - 1]! || 1
  const t = (s - road.lengths[i - 1]!) / l, dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, dx, dz, nx: -dz, nz: dx, angle: Math.atan2(-dz, dx) }
}

// Largeur de trottoir possible d'un côté (0 = pas de trottoir) : seulement en ville, jusqu'à la façade, jamais sur une chaussée.
export function walkWidth(net: Network, road: Road, s: number, side: number) {
  if (road.level > 0 || road.kind === 'Sentier' || road.kind === 'Route empierrée' || /autorout|Bretelle/.test(road.kind)) return 0
  const f = frame(road, s)
  const x = (d: number) => f.x + f.nx * side * (road.w / 2 + d), z = (d: number) => f.z + f.nz * side * (road.w / 2 + d)
  if (net.onRoad(x(0.05), z(0.05), road.id)) return 0
  let free = 0, wall = false
  const stop = (d: number) => net.inBuilding(x(d), z(d)) || net.onRoad(x(d), z(d), road.id, 0.02)
  for (let d = 0.1; d <= FILL; d += 0.2) {
    if (stop(d)) {
      for (let k = 0, high = d; k < 4; k++) { const middle = (free + high) / 2; if (stop(middle)) high = middle; else free = middle } // raccord précis
      wall = net.inBuilding(x(d), z(d))
      break
    }
    free = d
  }
  let urban = wall
  for (let d = FILL; !urban && d <= 9; d += 1) urban = net.inBuilding(x(d), z(d))
  // relevé par côté (trottoir absent, largeur imposée) : seulement les rues relevées ; sans relevé, la largeur automatique est inchangée
  const releve = ROUTES_OFF ? undefined : RELEVES[net.sector.id]?.[road.index]
  const forced = releve && coteDe(releve, side).force && coteDe(releve, side).largeur // trottoir relevé sur la photo mais sans bâtiment voisin : posé quand même, sur la place réellement libre
  // piste séparée relevée avec `force` : la place de la piste est posée là où elle est relevée, même sans trottoir naturel
  const lane = releve && pisteDe(releve, side), laneForced = lane && lane.type === 'separee' && lane.force && dansPortee(lane, s) && free >= 0.7 ? Math.min(free, largeurPiste(lane) + 0.15) : 0
  if (!urban || free < 0.7) return Math.max(forced && free >= 0.7 ? largeurCote(releve, side, free) : 0, laneForced)
  const natural = wall || (releve && coteDe(releve, side).largeur) ? free : Math.min(WALK, free)
  return Math.max(releve ? largeurCote(releve, side, natural) : natural, laneForced)
}

type Corner = [x: number, y: number, z: number]
function quad(mesh: Mesh, name: string, a: Corner, b: Corner, c: Corner, d: Corner, tint = 1, vertical = false, uv?: number[][]) {
  const s = surfaceOf(mesh, name)
  for (const [n, p] of [a, b, c, a, c, d].entries()) {
    s.positions.push(...p)
    const own = uv?.[[0, 1, 2, 0, 2, 3][n]!]
    if (own) s.uvs.push(own[0]!, own[1]!)
    else s.uvs.push(vertical ? p[0] + p[2] : p[0], vertical ? p[1] : p[2]) // plaquage à plat en coordonnées monde : pas de raccord visible
    s.colors.push(tint, tint, tint)
  }
}

// Une voie découpée en tranches [from, to] pour être fabriquée petit à petit.
// tablier habillé : fascia, trottoirs surélevés, garde-corps à grillage, lampadaires ; segments de 1,5 m, boxes à plat (la rampe d'accès de la donnée, > 15 %, n'est pas habillée)
function habillerPont(mesh: Mesh, road: Road, from: number, to: number, p: Pont) {
  const half = road.w / 2
  for (let s = from, k = 0; s < to - 0.01; s += 1.5, k++) {
    const e = Math.min(s + 1.5, to), a = frame(road, s), b = frame(road, e), len = Math.hypot(b.x - a.x, b.z - a.z)
    if (len < 0.05 || Math.abs(b.y - a.y) / len > 0.22) continue
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, y = (a.y + b.y) / 2, tx = (b.x - a.x) / len, tz = (b.z - a.z) / len, nx = -tz, nz = tx, ang = Math.atan2(-tz, tx)
    const at = (off: number): [number, number] => [cx + nx * off, cz + nz * off]
    if (p.fascia > 0 && !p.sousFace) mesh.boxes.push([cx, y - p.fascia / 2 - 0.02, cz, len + 0.05, p.fascia, road.w + 0.5, ang, '#7d7a74'])
    else if (p.fascia > 0) { // dalle visible d'en dessous : faces inclinées d'un seul tenant (des boîtes à plat feraient des marches)
      const w = half + 0.25, bas = p.fascia + 0.02
      const c = (f: typeof a, o: number, dy: number): Corner => [f.x + nx * o, f.y - dy, f.z + nz * o]
      quad(mesh, 'caniveau', c(a, -w, bas), c(b, -w, bas), c(b, w, bas), c(a, w, bas), 0.95)
      quad(mesh, 'caniveau', c(a, w, bas), c(b, w, bas), c(b, -w, bas), c(a, -w, bas), 0.95)
      for (const o of [-w, w]) { quad(mesh, 'caniveau', c(a, o, bas), c(b, o, bas), c(b, o, 0.02), c(a, o, 0.02), 1, true); quad(mesh, 'caniveau', c(a, o, 0.02), c(b, o, 0.02), c(b, o, bas), c(a, o, bas), 1, true) }
    }
    for (const side of p.cotes ?? [-1, 1]) {
      const [tx0, tz0] = at(side * (half - p.trottoir / 2)), [gx, gz] = at(side * (half - 0.05))
      if (p.bande) { const [bx, bz] = at(side * (half - p.garde.haut * 0 - p.bande.largeur / 2 - 0.15)); mesh.boxes.push([bx, y + 0.05, bz, len + 0.03, 0.05, p.bande.largeur, ang, p.bande.couleur]) }
      if (p.trottoir > 0) mesh.boxes.push([tx0, y + 0.07, tz0, len + 0.03, 0.15, p.trottoir, ang, p.couleurTrottoir ?? '#8f8b82'])
      if (p.garde.mur) mesh.boxes.push([gx, y + 0.15 + p.garde.haut / 2, gz, len + 0.03, p.garde.haut, 0.3, ang, p.garde.lisse]) // muret plein
      else if (p.garde.glissiere) {
        mesh.boxes.push([gx, y + 0.15 + p.garde.haut - 0.2, gz, len + 0.03, 0.3, 0.07, ang, p.garde.lisse]) // lisse en tôle ondulée
        mesh.boxes.push([gx, y + 0.15 + p.garde.haut / 2 - 0.1, gz, 0.1, p.garde.haut - 0.2, 0.1, ang, p.garde.lisse]) // poteau
      } else {
        mesh.boxes.push([gx, y + 0.15 + p.garde.haut - 0.03, gz, len + 0.03, 0.07, 0.07, ang, p.garde.lisse])
        mesh.boxes.push([gx, y + 0.15 + 0.3, gz, len + 0.03, 0.06, 0.06, ang, p.garde.lisse])
        mesh.boxes.push([gx, y + 0.15 + 0.7, gz, len + 0.03, 0.05, 0.05, ang, p.garde.lisse])
        for (const t of [-0.4, -0.2, 0, 0.2, 0.4]) mesh.boxes.push([gx + tx * len * t, y + 0.15 + p.garde.haut * 0.5, gz + tz * len * t, 0.03, p.garde.haut - 0.15, 0.03, ang, p.garde.grille]) // barreaux : le grillage laisse voir à travers
        mesh.boxes.push([gx, y + 0.15 + p.garde.haut / 2, gz, 0.09, p.garde.haut, 0.09, ang, p.garde.lisse]) // poteau tous les 1,5 m
      }
    }
  }
}

export function street(mesh: Mesh, obstacles: Obstacle[], net: Network, road: Road, from: number, to: number, near: boolean) {
  const raw: Mesh = { ...mesh, surfaces: new Map() } // objets et disques vont directement dans `mesh`
  lay(raw, obstacles, net, road, from, to, near)
  // pilote : une voie qui croise la rue de Lille passe 6 mm dessous, pour ne pas se superposer à elle
  const here = frame(road, (from + to) / 2), middle = frame(road, road.length / 2)
  // remparts : trois niveaux à 3 mm d'écart (test-rues : jamais plus de 2 cm sous la chaussée), pour que deux voies qui se croisent ne scintillent pas
  const drop = pilotAt(net.sector.id, here.x, here.z) ? (streetDistance(middle.x, middle.z) > 2 ? 0.006 : 0) : wallsAt(net.sector.id, here.x, here.z) ? road.id % 3 * 0.003 : 0
  const pont = PONTS_OFF || !near ? undefined : PONTS[`${net.sector.id}:${road.index}`] // une route de niveau 0 n'est habillée que si elle est listée (glissières sur remblai)
  if (pont) habillerPont(mesh, road, from, to, pont)
  if (road.level > 0) for (const [name, s] of raw.surfaces) { const t = surfaceOf(mesh, name); t.positions.push(...s.positions); t.uvs.push(...s.uvs); t.colors.push(...s.colors) }
  else drape(mesh, raw.surfaces, net.sector, drop)
}

function lay(mesh: Mesh, obstacles: Obstacle[], net: Network, road: Road, from: number, to: number, near: boolean) {
  const { sector } = net, random = seeded(road.id, Math.round(from))
  const point = (s: number, offset: number, lift: number): Corner => {
    const f = frame(road, s), x = f.x + f.nx * offset, z = f.z + f.nz * offset
    return [x, (road.level > 0 || !terrainOf(sector, x, z) ? f.y : soilAt(sector, x, z)) + lift, z]
  }
  // les pavés suivent le sens de la rue : coordonnées (travers, longueur) au lieu de celles du monde
  // rond-point tracé à la main : rien d'automatique à l'intérieur
  const manual = (s: number, offset: number) => { const f = frame(road, s); return inGiratoire(f.x + f.nx * offset, f.z + f.nz * offset) || inZone(sector.id, f.x + f.nx * offset, f.z + f.nz * offset) || inPlace(sector.id, f.x + f.nx * offset, f.z + f.nz * offset) }
  const paved = (s: number, offset: number) => { const f = frame(road, s); return pave22(sector.id, f.x + f.nx * offset, f.z + f.nz * offset) }
  const strip = (name: string, a: number, b: number, o1: number, o2: number, lift: number) => manual((a + b) / 2, (o1 + o2) / 2) || (paved((a + b) / 2, (o1 + o2) / 2) && (name === 'peinture' || name === 'caniveau' || !(name = 'pave_lille'))) || quad(mesh, name, point(a, o1, lift), point(a, o2, lift), point(b, o2, lift), point(b, o1, lift), 1, false, name === 'pave_gres' ? [[o1, a], [o2, a], [o2, b], [o1, b]] : undefined)
  const half = road.w / 2, path = road.kind === 'Sentier', stony = road.kind === 'Route empierrée'
  const releve = ROUTES_OFF ? undefined : RELEVES[sector.id]?.[road.index]
  const surface = (path || stony) && !releve?.sol ? 'allee' : // un relevé `sol` l'emporte sur « route empierrée » (IGN) quand Street View montre un enrobé
     releve?.sol === 'brique' ? 'pave_rouge' : (releve?.sol ?? road.sol) === 'paves' ? 'pave_gres' : 'asphalte'
  const ch = releve?.chaussee
  const surfaceVisuelle = ch?.matiere ? matiereChaussee(ch.matiere) : surface
  // largeur VISUELLE (mission 26) : moitié peinte à l'abscisse s ; Road.w, collisions, trottoirs et obstacles restent physiques. Aux deux bouts : raccord vers le tronçon voisin relevé (moyenne) ou vers la largeur physique à un carrefour.
  const baseV = ch?.largeur ? Math.min(half + 6, ch.largeur / 2) : half
  const endV = (pt: number[]) => {
    let touch = false, other: number | undefined
    for (const o of net.roads) {
      if (o === road || o.level > 0 || !o.pts.some((p) => Math.hypot(p[0] - pt[0]!, p[2] - pt[2]!) < 0.8)) continue
      touch = true
      const oc = ROUTES_OFF ? undefined : RELEVES[sector.id]?.[o.index]?.chaussee
      if (oc?.largeur) other = Math.max(other ?? 0, oc.largeur / 2)
    }
    return other !== undefined ? (baseV + other) / 2 : touch ? half : baseV
  }
  const ramp = ch?.largeur ? Math.max(0.5, ch.raccord ?? 6) : 0
  const e0 = ramp ? endV(road.pts[0]!) : half, e1 = ramp ? endV(road.pts[road.pts.length - 1]!) : half
  const vhalf = (s: number) => ramp ? baseV + (e0 - baseV) * Math.max(0, 1 - s / ramp) + (e1 - baseV) * Math.max(0, 1 - (road.length - s) / ramp) : half
  const keepSide = (n: number, i: number) => !!widths[n]![i] || !!widths[n]![i + 1] || (releve?.piste?.type === 'bande' && releve.piste.cote === (n ? 'droite' : 'gauche'))
  const steps = Math.max(1, Math.ceil((to - from) / STEP))
  const crossings = net.crossings.get(road.id) ?? [], junctions = net.junctions.get(road.id) ?? []
  const clearOf = (s: number, d: number) => junctions.every((j) => Math.abs(j - s) > d) && crossings.every((c) => Math.abs(c.at - s) > d)
  // photos Panoramax du port et du front de mer : trottoirs en enrobé ; Haute-Ville (1203, 1204) sans photo, inchangée
    const pavement = releve?.trottoir && releve.trottoir !== 'aucun' ? { paves: 'pave_gres', brique: 'trottoir_brique', enrobe: 'trottoir_enrobe' }[releve.trottoir] : (sector.sol || !ROUTES_OFF) && !/^120[34]_14141$/.test(sector.id) ? 'trottoir_enrobe' : !sector.sol && road.id % 3 === 2 && ROUTES_OFF ? 'paves' : 'trottoir'
  // matériau de trottoir d'un côté : le relevé par côté prime sur le relevé commun
  const pavementOf = (side: number) => ({ paves: 'pave_gres', brique: 'trottoir_brique', enrobe: 'trottoir_enrobe', dalles: 'trottoir' } as const)[coteDe(releve, side).materiau!] ?? pavement
  const widths = [-1, 1].map((side) => Array.from({ length: steps + 1 }, (_, i) => walkWidth(net, road, from + (to - from) * i / steps, side)))
  // pilote, haut de la rue de Lille (photo 20 : trottoir bas) : bordure de 3 cm (hauteur estimée) pour ne plus monter dans les portes
  const middle = frame(road, road.length / 2), lille = streetDistance(middle.x, middle.z) <= 2
  const kerb = (v: number, side?: number) => { const f = frame(road, v); return lille && pilotAt(sector.id, f.x, f.z) && step2(sector.id, f.x, f.z) ? Math.min(0.03, kerbAt(net, road, v)) : kerbAt(net, road, v, side) }
  const top = ROAD + (lille && pilotAt(sector.id, middle.x, middle.z) && step2(sector.id, middle.x, middle.z) ? 0.03 : KERB)
  const lifted = (v: number, side?: number) => ROAD + kerb(v, side)
  for (let i = 0; i < steps; i++) {
    const a = from + (to - from) * i / steps, b = from + (to - from) * (i + 1) / steps
    const here = frame(road, (a + b) / 2)
    if (lilleAt(sector.id, here.x, here.z)) {
      // de façade à façade, d'un seul niveau ; u croît vers le sud-est
      const se = Math.sign(here.nx + here.nz) || 1, wall = (side: number) => half + walkWidth(net, road, (a + b) / 2, side)
      for (const [name, u1, u2] of lilleBands(-wall(-se), wall(se), here.z)) {
        const parts = Math.max(1, Math.ceil((u2 - u1) / 2))
        for (let k = 0; k < parts; k++) {
          const o1 = se * (u1 + (u2 - u1) * k / parts), o2 = se * (u1 + (u2 - u1) * (k + 1) / parts)
          quad(mesh, name, point(a, o1, ROAD), point(a, o2, ROAD), point(b, o2, ROAD), point(b, o1, ROAD), 1, false, [[o1, a], [o2, a], [o2, b], [o1, b]])
        }
      }
      continue
    }
    const m = (a + b) / 2, vl = keepSide(0, i) ? half : vhalf(m), vr = keepSide(1, i) ? half : vhalf(m), cols = Math.max(1, Math.ceil((vl + vr) / 2.5))
    for (let k = 0; k < cols; k++) strip(releve?.enrobeM && m < releve.enrobeM ? 'asphalte' : surfaceVisuelle, a, b, -vl + (vl + vr) * k / cols, -vl + (vl + vr) * (k + 1) / cols, path ? ROAD - 0.01 : ROAD + Math.min(0.06, Math.max(0, ch?.sureleve ?? 0)))
    // bord laissé libre par une chaussée visuelle plus étroite : le terrain reste visible (`bord: 'terre'` pour un bord de terre)
    const bordMat = matiereBord(ch?.bord)
    // `bord: 'herbe'` : accotement d'herbe de 1,8 m contre la chaussée, là où Street View montre de l'herbe et le sol aérien un aplat gris (routes de campagne) ; jamais d'un côté avec trottoir
    // `bord: 'gravillon'` : bande de gravillons d'UN côté (`bordCote`), largeur `bordLargeur` (3 m par défaut), seulement jusqu'à `bordJusqua` mètres depuis le début du tronçon (mission 37)
    if (ch?.bord === 'herbe' || (ch?.bord === 'gravillon' && dansPortee({ jusqua: ch.bordJusqua }, m))) {
      const grav = ch.bord === 'gravillon', mat = grav ? 'gravillon' : 'herbe', wide = grav ? ch.bordLargeur ?? 3 : 1.8
      // jamais sur un bâtiment voisin : la bande est sautée si un point de son travers (0,3 ; 1,0 ; largeur) tombe dans une emprise
      const f = frame(road, m), free = (off: number, dir: number) => [0.3, 1, wide].every((k) => !net.inBuilding(f.x + f.nx * dir * (off + k), f.z + f.nz * dir * (off + k)))
      if ((!grav || ch.bordCote === 'gauche') && !keepSide(0, i) && free(vl, -1)) strip(mat, a, b, -vl - wide, -vl, ROAD - 0.012)
      if ((!grav || ch.bordCote === 'droite') && !keepSide(1, i) && free(vr, 1)) strip(mat, a, b, vr, vr + wide, ROAD - 0.012)
    }
    else if (bordMat) { if (vl < half - 0.05) strip(bordMat, a, b, -half, -vl, ROAD - 0.012); if (vr < half - 0.05) strip(bordMat, a, b, vr, half, ROAD - 0.012) }
    for (const [n, side] of [-1, 1].entries()) {
      let w1 = widths[n]![i]!, w2 = widths[n]![i + 1]!, from1 = a, to1 = b
      if (!w1 && !w2) continue
      if (!w1 || !w2) {
        // le trottoir s'arrête dans la tranche : on cherche où, au lieu de laisser un vide
        let inside = w1 ? a : b, outside = w1 ? b : a
        for (let k = 0; k < 5; k++) { const middle = (inside + outside) / 2; if (walkWidth(net, road, middle, side)) inside = middle; else outside = middle }
        const w = walkWidth(net, road, inside, side)
        if (w1) { to1 = inside; w2 = w } else { from1 = inside; w1 = w }
      }
      if (manual((from1 + to1) / 2, side * (half + 0.5))) continue
      const inner = side * (half + 0.15), la = lifted(from1, side), lb = lifted(to1, side)
      if (paved((from1 + to1) / 2, side * (half + 0.5))) { quad(mesh, 'pave_lille', point(from1, side * half, ROAD), point(from1, side * (half + w1), ROAD), point(to1, side * (half + w2), ROAD), point(to1, side * half, ROAD)); continue }
      const pv = pavementOf(side), lane = pisteDe(releve, side)?.type === 'separee' && dansPortee(pisteDe(releve, side)!, (from1 + to1) / 2) ? pisteDe(releve, side) : undefined
      // piste cyclable séparée : surface propre entre la bordure et le trottoir, filet de séparation, puis le trottoir restant
      const laneOut = lane ? (w: number) => half + Math.min(0.15 + largeurPiste(lane), w) : undefined
      const footMat = pv === 'trottoir' && saintJean(sector.id, here.x, here.z) ? 'trottoir_brique' : pv === 'trottoir' && placeNear(sector.id, here.x, here.z) ? 'trottoir_chaud' : pv
      if (laneOut) {
        const [l1, l2] = [laneOut(w1), laneOut(w2)]
        quad(mesh, matierePiste(lane!), point(from1, inner, la), point(from1, side * l1, la), point(to1, side * l2, lb), point(to1, inner, lb))
        if (l1 < half + w1 - 0.25 && l2 < half + w2 - 0.25) {
          quad(mesh, 'bordure', point(from1, side * l1, la + 0.012), point(from1, side * (l1 + 0.12), la + 0.012), point(to1, side * (l2 + 0.12), lb + 0.012), point(to1, side * l2, lb + 0.012))
          quad(mesh, footMat, point(from1, side * (l1 + 0.12), la), point(from1, side * (half + w1), la), point(to1, side * (half + w2), lb), point(to1, side * (l2 + 0.12), lb))
        }
      } else quad(mesh, footMat, point(from1, inner, la), point(from1, side * (half + w1), la), point(to1, side * (half + w2), lb), point(to1, inner, lb))
      quad(mesh, 'bordure', point(from1, side * half, la), point(from1, inner, la + 0.002), point(to1, inner, lb + 0.002), point(to1, side * half, lb))
      if (!near) continue
      quad(mesh, 'bordure', point(from1, side * half, ROAD), point(to1, side * half, ROAD), point(to1, side * half, lb), point(from1, side * half, la), 0.8, true)
      strip('caniveau', from1, to1, side * (half - 0.3), side * half, ROAD + 0.006)
    }
    // bande cyclable peinte sur la chaussée contre la bordure (relevé `piste`, type 'bande'), hors carrefours et passages
    const band = releve?.piste?.type === 'bande' ? releve.piste : undefined
    if (band && !path && !stony && dansPortee(band, (a + b) / 2) && clearOf((a + b) / 2, 4)) {
      const side = band.cote === 'gauche' ? -1 : 1, bw = Math.min(largeurPiste(band), half - 1.2)
      if (bw > 0.4) { strip(matierePiste(band), a, b, side * (half - bw), side * (half - 0.3), ROAD + 0.008); strip('peinture', a, b, side * (half - bw - 0.05), side * (half - bw + 0.05), ROAD + 0.012) }
    }
  }
  // extrémités et coudes : un disque de chaussée comble les encoches
  if (road.level === 0) for (const s of road.lengths) {
    if (s < from || s > to || manual(s, 0)) continue
    const f = frame(road, s), lift = path ? ROAD - 0.012 : ROAD - (drapeAt(sector.id, f.x, f.z) ? 0.01 : 0.003)
    const centre: Corner = [f.x, soilAt(sector, f.x, f.z) + lift, f.z]
    const hv = vhalf(s), rim = (angle: number): Corner => { const x = f.x + Math.cos(angle) * hv, z = f.z + Math.sin(angle) * hv; return [x, soilAt(sector, x, z) + lift, z] }
    for (let k = 0; k < 10; k++) quad(mesh, pave22(sector.id, f.x, f.z) ? 'pave_lille' : surfaceVisuelle, centre, rim(k * Math.PI / 5), rim((k + 1) * Math.PI / 5), centre)
  }
  // carrefours des secteurs pilotes : un fond de chaussée comble les encoches entre les branches (forme estimée)
  if (sector.releves && road.level === 0) for (const s of net.junctions.get(road.id) ?? []) {
    if (s < from || s >= to || manual(s, 0)) continue
    const f = frame(road, s)
    const arms: number[][] = []
    for (const other of net.roads) {
      if (other.level > 0 || other.kind === 'Sentier') continue
      other.pts.forEach((p, i) => {
        if (Math.hypot(p[0] - f.x, p[2] - f.z) > 0.8) return
        for (const j of [i - 1, i + 1]) {
          const q = other.pts[j]
          if (!q) continue
          const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, dx = (q[0] - p[0]) / l, dz = (q[2] - p[2]) / l
          const d = Math.min(l, other.w / 2 + 2.5), h = other.w / 2
          arms.push([p[0] + dx * d - dz * h, p[2] + dz * d + dx * h], [p[0] + dx * d + dz * h, p[2] + dz * d - dx * h])
        }
      })
    }
    if (arms.length < 6) continue
    // polygone étoilé autour du nœud : les points triés par angle
    arms.sort((a, b) => Math.atan2(a[1]! - f.z, a[0]! - f.x) - Math.atan2(b[1]! - f.z, b[0]! - f.x))
    const at = (x: number, z: number): Corner => [x, soilAt(sector, x, z) + ROAD - (drapeAt(sector.id, x, z) ? 0.012 : 0.006), z]
    arms.forEach((a, k) => { const b = arms[(k + 1) % arms.length]!; quad(mesh, pave22(sector.id, f.x, f.z) ? 'pave_lille' : surface, at(f.x, f.z), at(a[0]!, a[1]!), at(b[0]!, b[1]!), at(f.x, f.z)) })
  }
  if (!near || ((path || stony) && !releve?.fiche)) return // un chemin relevé garde son herbe et ses clôtures
  for (const space of net.spaces.get(road.id) ?? []) {
    if (space.at < from || space.at >= to || manual(space.at, 0)) continue
    const r = space.ring
    for (let k = 0; k + 3 < r.length; k += 2) {
      const [x1, z1, x2, z2] = [r[k]!, r[k + 1]!, r[k + 2]!, r[k + 3]!]
      const l = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / l * 0.05, nz = (x2 - x1) / l * 0.05
      const at = (x: number, z: number): Corner => [x, surfaceAt(sector, x, z) + ROAD + 0.013, z]
      quad(mesh, 'peinture', at(x1 + nx, z1 + nz), at(x2 + nx, z2 + nz), at(x2 - nx, z2 - nz), at(x1 - nx, z1 - nz))
    }
  }
  // remparts, voie étroite : le mobilier posé automatiquement (sans aucune référence) arrêtait les voitures
  const tight = (s: number) => { const f = frame(road, s); return road.w <= 4.5 && wallsAt(sector.id, f.x, f.z) }
  const box = (s: number, offset: number, up: number, w: number, h: number, d: number, tone: string) => { if (manual(s, offset)) return; const f = frame(road, s); const p = point(s, offset, lilleAt(sector.id, f.x, f.z) && up > 0.2 ? up - KERB : up); mesh.boxes.push([p[0], p[1], p[2], w, h, d, frame(road, s).angle, tone]) }
  // trottoir étroit : le poteau reste visible mais ne bouche pas le passage
  const narrow = (s: number, offset: number) => { const w = Math.abs(offset) > road.w / 2 ? walkWidth(net, road, s, Math.sign(offset)) : 0; return w > 0 && w < 1.4 }
  const obstacle = (s: number, offset: number, radius: number) => { if (manual(s, offset) || narrow(s, offset)) return; const p = point(s, offset, 0); obstacles.push([p[0], p[2], radius]) }
  const mark = (a: number, b: number, o1: number, o2: number) => strip('peinture', a, b, o1, o2, ROAD + 0.012)
  // lot 6 : lignes de bordure relevées (releves-routes.ts) ; blanche seulement côté campagne (sans trottoir), jaune seulement au pied d'un trottoir ; coupées aux carrefours et passages
  if (releve?.rive && !path && !stony) for (let s = from; s < to; s += 3) {
    const end = Math.min(to, s + 3), c = (s + end) / 2
    if (!clearOf(c, 6)) continue
    for (const side of [-1, 1]) {
      const walk = walkWidth(net, road, c, side) > 0
      if (releve.rive === 'mixte') { // continue au pied de la piste ou du trottoir, tirets de 1,2 m côté campagne
        if (walk) strip('peinture', s, end, side * (half - 0.45), side * (half - 0.33), ROAD + 0.012)
        else strip('peinture', s, Math.min(end, s + 1.2), side * (vhalf(c) - 0.45), side * (vhalf(c) - 0.33), ROAD + 0.012)
        continue
      }
      if (releve.rive === 'blanche' ? walk : !walk) continue
      const hh = walk ? half : vhalf(c)
      if (releve.rive === 'blanche') strip('peinture', s, end, side * (hh - 0.45), side * (hh - 0.33), ROAD + 0.012)
      else strip('peinture_jaune', s, end, side * (hh - 0.42), side * (hh - 0.28), ROAD + 0.012)
    }
  }
  const main = road.kind === 'Route à 1 chaussée' || road.kind === 'Route à 2 chaussées'
  const fiche = releve?.fiche
  if (fiche) {
    // par tronçons de 2 m : un seul quadrilatère couperait les courbes
    for (const side of [-1, 1]) if (fiche.caniveau) for (let s = from; s < to; s += 2) strip(fiche.caniveau === 'paves' ? 'pave_gres' : 'caniveau', s, Math.min(to, s + 2), side * (half - 0.34), side * half, ROAD + 0.006)
    if (fiche.rives) for (const side of [-1, 1]) for (let s = Math.ceil(from / 3) * 3; s < to; s += 3) if (clearOf(s + 0.75, 4)) mark(s, s + 1.5, side * (half - 1.25), side * (half - 1.15))
    for (const [side, de, a] of fiche.stationnement ?? []) {
      for (let s = Math.ceil(from / 2) * 2; s < to; s += 2) if (s >= de && s < a && clearOf(s + 0.5, 6)) mark(s, s + 1, side * (half - 2), side * (half - 1.9))
      for (let s = de; s <= a; s += 11) if (s >= from && s < to && clearOf(s, 6)) mark(s, s + 0.1, side * (half - 2), side * (half - 0.35))
    }
    if (fiche.usure && ch?.matiere === 'terre') for (const o of [-0.95, 0.95]) for (let s = from; s < to; s += 2) { // ornières boueuses
      const b = Math.min(to, s + 2)
      quad(mesh, 'terre_battue', point(s, o - 0.28, ROAD + 0.01), point(s, o + 0.28, ROAD + 0.01), point(b, o + 0.28, ROAD + 0.01), point(b, o - 0.28, ROAD + 0.01), 0.68)
    }
    for (const [de, a, trous, flaques] of fiche.usure ?? []) for (let k = Math.ceil(from / 10); k * 10 < to; k++) { // tirage fixe par case de 10 m
      const rnd = seeded(road.id + 977, k)
      for (const [nombre, name, tint, allonge] of [[trous, 'terre_battue', 0.5, 1.2], [flaques, 'vitrage', 0.45, 2.6]] as const) {
        const n = Math.floor(nombre + rnd()) // nombre fractionnaire : une case sur 1/nombre en reçoit un
        for (let i = 0; i < n; i++) {
          const s = k * 10 + rnd() * 10, r = (name === 'vitrage' ? 0.3 : 0.18) + rnd() * 0.35, o = (rnd() - 0.5) * Math.max(0, road.w - 1.2 - r)
          if (s < de || s >= a || s >= road.length) continue
          const bord = Array.from({ length: 8 }, (_, j) => { const t = j * Math.PI / 4, g = r * (0.7 + rnd() * 0.5); return point(Math.max(0, Math.min(road.length, s + Math.sin(t) * g * allonge)), o + Math.cos(t) * g, ROAD + (name === 'vitrage' ? 0.02 : 0.016)) })
          for (let j = 1; j < 6; j += 2) quad(mesh, name, bord[0]!, bord[j]!, bord[j + 1]!, bord[j + 2]!, tint)
        }
      }
    }
    for (const [s, side] of fiche.velos ?? []) if (s >= from && s < to) { // pictogramme vélo : deux roues et le cadre, au bord de la voie
      const o = side * (half - 0.75)
      for (const u of [s, s + 0.9]) { for (const v of [u, u + 0.5]) mark(v, v + 0.07, o - 0.28, o + 0.28); for (const k of [-0.28, 0.21]) mark(u, u + 0.57, o + k, o + k + 0.07) }
      mark(s + 0.5, s + 0.95, o - 0.035, o + 0.035)
    }
    const BORD = { H: ['#33442a', 1.15, 0.5], M: ['#9a9284', 0.8, 0.25], B: ['#9b5a43', 0.85, 0.22], W: ['#dcd9d1', 0.9, 0.22], C: ['#eceae4', 1.0, 0.07], G: ['#2f5a41', 1.3, 0.04], V: ['#1f6b4c', 1.5, 0.08], D: ['#3d424c', 1.5, 0.1], F: ['#7a6a4c', 1.1, 0.14], R: ['#7a5f42', 1.0, 0.1], Q: ['#b9bec2', 0.75, 0.08], X: ['#8f8777', 1.7, 0.4], P: ['#8e9193', 1.2, 0.04], J: ['#a89a2c', 1.6, 0.5] } as const
    for (const [side, type, de, a, ecart = 0] of fiche.clotures ?? []) for (let s = Math.max(de, Math.ceil(from / 2) * 2); s < Math.min(a, to); s += 2) {
      const long = Math.min(2, a - s), c = s + long / 2, o = side * (half + Math.max(1.3, walkWidth(net, road, c, side)) + 0.25 + ecart)
      const f = frame(road, c), x = f.x + f.nx * o, z = f.z + f.nz * o
      if (!clearOf(c, 4) || net.inBuilding(x, z) || net.onRoad(x, z, road.id, type === 'F' ? 0.2 : 2)) continue // portails des carrefours, façades et autres voies
      const [tone, h, ep] = BORD[type]
      if (type === 'F') { // piquet de bois et trois fils
        box(s, o, h / 2, 0.14, h, 0.14, tone)
        for (const y of [0.45, 0.72, 0.98]) box(c, o, y, long, 0.015, 0.015, '#6f7478')
      } else if (type === 'R') { // poteaux de bois et deux lisses
        box(s, o, h / 2, 0.14, h, 0.14, tone)
        for (const y of [0.45, 0.9]) box(c, o, y, long, 0.1, 0.06, tone)
      } else if (type === 'P') { // palissade de planches grises entre poteaux de bois
        box(s, o, (h + 0.25) / 2, 0.12, h + 0.25, 0.12, '#6b5a44'); box(c, o, h / 2 + 0.05, long, h, ep, tone)
      } else if (type === 'Q') { // glissière : poteaux et une lame
        box(s, o, 0.35, 0.08, 0.7, 0.08, tone); box(c, o, 0.6, long, 0.3, 0.05, tone)
      } else if (type === 'C' || type === 'G') { // ajouré : lisses et poteaux
        for (let k = 0; k < long; k += type === 'C' ? 0.25 : 2) box(s + k, o, h / 2, type === 'C' ? 0.07 : 0.05, h, ep, tone)
        for (const y of type === 'C' ? [0.35, 0.85] : [0.25, 0.75, h]) box(c, o, y, long, 0.05, 0.04, tone)
      } else if (type === 'X') { // mur de moellons : noyau sombre (joints) et pierres une à une sur la face côté route, tailles et teintes variables
        box(c, o, h / 2, long, h, ep - 0.04, '#977f5c')
        const face = o - side * (ep / 2 - 0.01), TONS = ['#dcc29a', '#e8d4ae', '#c9ac82', '#f0dfbd', '#b89c74', '#f4e6c6', '#d3b88e', '#fbf0d8']
        const alea = (n: number) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v) }
        for (let y = 0.1, r = 0; y < h - 0.05; r++) {
          const hh = Math.min(0.17 + 0.1 * alea(s * 3 + r), h - y), dec = alea(r * 7 + s) * 0.3
          for (let k = -dec; k < long; ) {
            const w = 0.28 + 0.34 * alea(s * 13 + k * 5 + r * 17), a0 = Math.max(0, k), a1 = Math.min(long, k + w - 0.025)
            if (a1 - a0 > 0.05) { const q = alea(s * 31 + k * 9 + r * 3); box(s + (a0 + a1) / 2, face, y + hh / 2, a1 - a0, hh - 0.025, 0.06 + 0.04 * alea(k * 11 + r), TONS[q > 0.93 ? 7 : Math.floor(q * 7 / 0.93) % 7]!) }
            k += w
          }
          y += hh
        }
      } else if (type === 'J') { // ajoncs : touffes irrégulières de boules aplaties (jaune doré en haut, olive dessous) et de tiges sombres tournées au hasard ; mêmes matières que le mur, donc sombres la nuit
        const TJ = ['#c4a42a', '#cfb23a', '#b8932a', '#a48a28', '#908228', '#7c7e2a', '#68732a', '#556024'], TB = ['#5a4f2a', '#6b5a30', '#4d5026']
        const pos = (ds: number, dz: number, up: number) => point(c + ds, o + dz, up)
        for (const t0 of [-0.5, 0.5]) for (let i = 0; i < 34; i++) { // lames fines croisées : silhouette hérissée de branches fleuries
          const r = (n: number) => { const v = Math.sin((c * 41 + t0 * 7 + i * 31 + n * 17) * 12.9898) * 43758.5453; return v - Math.floor(v) }
          const ds = t0 + (r(2) - 0.5) * 1.6, dz = (r(3) - 0.5) * 3, rel = Math.hypot(ds / 1.2, dz / 1.6), top = Math.max(0.4, 2.4 - rel * 1.5 + (r(9) - 0.5) * 0.5)
          const h = top * (0.45 + r(4) * 0.5), w = 0.35 + r(1) * 0.55, haut = h / top, tone = TJ[Math.max(0, Math.min(7, Math.floor((1.15 - haut - (r(5) - 0.5) * 0.4) * 8)))]!, p = pos(ds, dz, h / 2 + 0.05)
          mesh.boxes.push([p[0], p[1], p[2], w, h, 0.03 + r(6) * 0.05, r(10) * 3.14, tone])
        }
        for (let i = 0; i < 9; i++) { // tiges
          const r = (n: number) => { const v = Math.sin((c * 53 + i * 29 + n * 13) * 12.9898) * 43758.5453; return v - Math.floor(v) }
          const ds = (r(2) - 0.5) * 2, dz = (r(3) - 0.5) * 2.2, h = 0.5 + r(4) * 0.7, p = pos(ds, dz, h * 0.5 + 0.55 - Math.hypot(ds / 1.1, dz / 1.2) * 0.4)
          mesh.boxes.push([p[0], p[1], p[2], 0.04, h, 0.04, r(5) * 6.28, TB[Math.floor(r(6) * 3)]!])
        }
      } else if (type !== 'H') box(c, o, h / 2, long, h, ep, tone) // les haies et ajoncs sont en feuillage (hd.ts)
      obstacle(c, o, 0.2)
    }
    // herbe des accotements et talus : posée sur le relief (la photo aérienne y donne un aplat gris)
    for (const [side, de, a, large, ecart = 0, matiere = 'herbe', teinte = 1] of fiche.herbe ?? []) for (let s = Math.max(de, Math.ceil(from / 2) * 2); s < Math.min(a, to); s += 2) {
      const fin = Math.min(a, s + 2)
      const coin = (v: number, plus: number): Corner => {
        const f = frame(road, v), o = side * (half + (walkWidth(net, road, v, side) || 0.25) + 0.05 + ecart + plus)
        let x = f.x + f.nx * o, z = f.z + f.nz * o
        if (fiche.champs && (v >= road.length - 0.01 || v <= 0.01)) { // bout de route : la bande déborde en éventail pour recouvrir le vide laissé avec la route voisine
          const g = frame(road, v <= 0.01 ? 0.5 : road.length - 0.5), l = Math.hypot(f.x - g.x, f.z - g.z) || 1, ext = 0.4 + Math.abs(o) * 0.12
          x += (f.x - g.x) / l * ext; z += (f.z - g.z) / l * ext
        }
        return [x, soilAt(sector, x, z) + (matiere === 'herbe' ? 0.02 : 0.03), z]
      }
      for (let k = 0; k < large; k += 2) {
        const q = [coin(s, k), coin(s, Math.min(large, k + 2)), coin(fin, Math.min(large, k + 2)), coin(fin, k)] as const
        if (q.some(([x, , z]) => net.inBuilding(x, z) || net.onRoad(x, z, road.id, large < 2 ? 0 : 1))) { if (fiche.champs) continue; break } // bande étroite : elle peut longer une autre voie ; `champs` : grande bande qui doit continuer au-delà d'une autre route
        if (side > 0) quad(mesh, matiere, q[0], q[1], q[2], q[3], teinte); else quad(mesh, matiere, q[3], q[2], q[1], q[0], teinte)
      }
    }
    for (const [s0, o0, s1, o1, large, matiere = 'peinture'] of fiche.hachures ?? []) if (s0 >= from && s0 < to) { // bandes peintes obliques (zone hachurée) : [s, distance à l'axe] du début et de la fin, largeur
      const l = Math.hypot(s1 - s0, o1 - o0) || 1, ds = -(o1 - o0) / l * large / 2, dv = (s1 - s0) / l * large / 2, up = ROAD + (matiere === 'peinture' ? 0.012 : 0.006)
      if (matiere === 'asphalte') { quad(mesh, matiere, point(s0 - ds, o0 - dv, up), point(s0 + ds, o0 + dv, up), point(s1 + ds, o1 + dv, up), point(s1 - ds, o1 - dv, up)); continue }
      // bandes peintes : repère droit local (la route courbe près du carrefour et ferait diverger les bandes en éventail)
      const sm = (s0 + s1) / 2, f = frame(road, sm), g = frame(road, sm - 0.5), tl = Math.hypot(f.x - g.x, f.z - g.z) || 1, tx = (f.x - g.x) / tl, tz = (f.z - g.z) / tl
      const at = (sa: number, oa: number): Corner => { const x = f.x + tx * (sa - sm) + f.nx * oa, z = f.z + tz * (sa - sm) + f.nz * oa; return [x, soilAt(sector, x, z) + ROAD + 0.012, z] }
      quad(mesh, matiere, at(s0 - ds, o0 - dv), at(s0 + ds, o0 + dv), at(s1 + ds, o1 + dv), at(s1 - ds, o1 - dv))
    }
    for (const [s, side] of fiche.panneaux ?? []) if (s >= from && s < to) { const o = side * (half + Math.max(1.3, walkWidth(net, road, s, side)) + 0.1); box(s, o, 1.35, 0.09, 2.7, 0.09, '#3f5c52'); obstacle(s, o, 0.15) }
    const sous = fiche.passage
    if (sous) { // culées en béton (joints de coffrage) et murs en aile ; la dalle est celle du pont (ponts-routiers.ts)
      const debut = sous.s - sous.long / 2, fin = sous.s + sous.long / 2
      for (let s = Math.max(Math.ceil(from), Math.floor(debut - 4)); s < Math.min(to, fin + 4); s++) {
        const c = s + 0.5, hors = Math.max(0, debut - c, c - fin), h = sous.haut - (sous.haut - 1.1) * Math.min(1, hors / 4)
        for (const side of [-1, 1]) {
          box(c, side * (half + 1.75), (h + 0.2) / 2, 1.02, h + 0.2, 0.4, s % 2 ? '#bdb8ab' : '#b6b1a4')
          if (s % 2 === 0) box(s, side * (half + 1.53), h / 2, 0.05, h, 0.03, '#8d887d')
          obstacle(c, side * (half + 2.4), 0.9)
        }
      }
    }
    const poteaux = fiche.objets.filter(([t]) => t === 'P' || t === 'PL')
    for (const [type, s, side, dist, taille] of fiche.objets) {
      if (s < from || s >= to) continue
      const bord = side * (half + 0.3), mur = side * (half + Math.max(0.6, walkWidth(net, road, s, side)) - 0.12)
      if (type === 'P' || type === 'PL') {
        box(s, bord, top + 4, 0.22, 8, 0.28, '#b4aea0'); box(s, bord, top + 7.7, 0.1, 0.12, 0.9, '#8e897d')
        obstacle(s, bord, 0.14)
        // fils jusqu'au poteau suivant du même côté
        const suite = poteaux.filter((o) => o[2] === side && o[1] > s).sort((x, y) => x[1] - y[1])[0]
        if (suite) for (let u = s; u < suite[1]; u += 4) for (const h of [7.45, 7.75]) box(Math.min(u + 2, suite[1]), bord, top + h, Math.min(4, suite[1] - u), 0.025, 0.025, '#26282a')
      } else if (type === 'B') { box(s, bord, top + 0.3, 0.2, 0.6, 0.2, '#1f4c9a'); box(s, bord, top + 0.66, 0.28, 0.12, 0.28, '#1f4c9a'); obstacle(s, bord, 0.12) }
      else if (type === 'G') { for (const k of [-0.9, 0, 0.9]) box(s + k, bord, top + 0.55, 0.06, 1.1, 0.06, '#2456a8'); for (const h of [0.65, 1.08]) box(s, bord, top + h, 1.85, 0.06, 0.05, '#2456a8') }
      else if (type === 'S') { box(s, bord, top + 1.2, 0.07, 2.4, 0.07, '#8d9297'); box(s, bord, top + 2.3, 0.05, 0.6, 0.6, '#1f55a8'); obstacle(s, bord, 0.06) }
      else if (type === 'A') { // platane taillé : tronc nu et charpentières courtes terminées par des têtes
        const o = side * (half + 4)
        box(s, o, 1.6, 0.34, 3.2, 0.34, '#6b604d')
        for (const [ds, dv, h] of [[-0.9, -0.2, 4.6], [-0.35, 0.45, 5.1], [0.3, -0.5, 5.3], [0.85, 0.25, 4.8], [0.05, 0.05, 5.6]] as const) {
          for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; box(s + ds * t, o + dv * t, 3.1 + (h - 3.1) * t, 0.13, (h - 3.1) / 6 + 0.12, 0.13, '#5d5342') }
          box(s + ds, o + dv, h, 0.24, 0.22, 0.24, '#4e4536')
        }
        obstacle(s, o, 0.25)
      }
      else if (type === 'R') { const o = side * (dist ?? half + 1.3), g = taille ?? 0.5 + 0.3 * Math.abs(Math.sin(s * 7)); box(s, o, g * 0.35, g * 1.4, g * 0.7, g, '#a39c8e'); box(s + 0.15, o, g * 0.75, g * 0.8, g * 0.35, g * 0.6, '#b0a99a'); obstacle(s, o, g * 0.6) }
      else if (type === 'K') { // rocher irrégulier : 5 à 7 blocs de tailles, orientations et teintes différentes, pierres claires (gris clair, beige, gris pierre)
        const g = (taille ?? 0.8) * 1.3, oo = side * (dist ?? half + 1.3), TK = ['#c2bdb0', '#d0c6ae', '#aeab9f', '#d8cfba', '#9e9b91', '#c4b79a', '#b7b3a6']
        const r = (n: number) => { const v = Math.sin((s * 37 + oo * 11 + n * 19.7) * 12.9898) * 43758.5453; return v - Math.floor(v) }
        const n = 5 + Math.floor(r(0) * 3)
        for (let i = 0; i < n; i++) {
          const k = i === 0 ? 1 : 0.35 + r(i + 1) * 0.4, w = g * k * (0.9 + r(i + 20) * 0.7), d = g * k * (0.7 + r(i + 30) * 0.6), h = g * k * (0.45 + r(i + 40) * 0.5)
          const px = i === 0 ? 0 : (r(i + 50) - 0.5) * g * 1.1, pz = i === 0 ? 0 : (r(i + 60) - 0.5) * g * 1.1, up = i === 0 || r(i + 70) < 0.5 ? h / 2 - 0.08 : g * 0.3 + h / 2 - 0.08
          const p = point(s + px, oo + pz, up)
          if (!manual(s, oo)) mesh.boxes.push([p[0], p[1], p[2], w, h, d, r(i + 80) * 3.14, TK[Math.floor(r(i + 90) * TK.length)]!])
        }
        obstacle(s, oo, g * 0.6)
      }
      else if (type === 'I') { // poteau d'incendie rouge : fût, tête, deux prises latérales
        const o = side * (dist ?? half + 2)
        box(s, o, 0.4, 0.2, 0.8, 0.2, '#b8222a'); box(s, o, 0.86, 0.26, 0.1, 0.26, '#a81c24'); box(s, o, 0.95, 0.1, 0.08, 0.1, '#a81c24')
        for (const k of [-1, 1]) box(s + k * 0.15, o, 0.55, 0.1, 0.1, 0.1, '#a81c24')
        obstacle(s, o, 0.15)
      }
      else if (type === 'Q') { // arceau rouge en U renversé, plan dans le sens de la route
        const o = side * (dist ?? half + 2), l = taille ?? 0.75
        for (const k of [-1, 1]) { box(s + k * l / 2, o, 0.45, 0.07, 0.9, 0.07, '#b8222a'); obstacle(s + k * l / 2, o, 0.07) }
        box(s, o, 0.9, l + 0.07, 0.07, 0.07, '#b8222a')
      }
      else if (type === 'L') { const o = side * (half + 1); box(s, o, 4, 0.14, 8, 0.14, '#9aa0a3'); obstacle(s, o, 0.2) }
      else if (type === 'U') { const o = side * (half + 1); box(s, o, 2.6, 0.12, 5.2, 0.12, '#a8292a'); box(s, o - side * 0.4, 5.25, 0.07, 0.07, 0.9, '#a8292a'); obstacle(s, o, 0.2) } // mât rouge d'éclairage
      else if (type === 'N') { // dos d'un panneau rond rouge sur poteau rouge : disque en tranches
        const o = side * (half + Math.max(1.3, walkWidth(net, road, s, side)) + 1.2)
        box(s, o, 1.1, 0.07, 2.2, 0.07, '#a8292a')
        for (const [y, w] of [[2.55, 0.34], [2.45, 0.56], [2.35, 0.66], [2.25, 0.7], [2.15, 0.66], [2.05, 0.56], [1.95, 0.34]] as const) box(s, o, y, 0.03, 0.11, w, '#b3262a')
        obstacle(s, o, 0.06)
      }
      else if (type === 'Y') { // panneau triangulaire de danger (bord rouge, fond blanc) sur poteau rouge, vu de face : tranches du bas (large) au sommet
        const o = side * (half + Math.max(1.3, walkWidth(net, road, s, side)) + 1.2)
        box(s, o, 1.1, 0.07, 2.2, 0.07, '#a8292a')
        for (let k = 0; k < 6; k++) { const w = 0.78 * (1 - k / 6.5); box(s, o, 2.05 + k * 0.1, 0.03, 0.1, w, '#b3262a'); if (k < 5) box(s + 0.02, o, 2.05 + k * 0.1, 0.02, 0.1, w - 0.2 > 0.05 ? w - 0.2 : 0.05, '#ecebe6') }
        obstacle(s, o, 0.06)
      }
      else if (type === 'T') { box(s, mur - side * 0.25, top + 0.52, 0.6, 0.98, 0.55, '#3c3f43'); box(s, mur - side * 0.25, top + 1.05, 0.66, 0.08, 0.62, '#55595e') }
    }
  }
  // stationnement : du côté droit, seulement si la voie restante suffit
  const lane = road.oneway ? 3.5 : 5.5
  const parkingSide = !fiche && !sector.releves && road.kind === 'Route à 1 chaussée' && road.w - 2 >= lane && !ch?.largeur ? (road.oneway < 0 ? -1 : 1) : 0
  // axe central (voies à double sens assez larges) ou files (grands sens uniques)
  const axis = parkingSide ? -parkingSide : 0
  const lanes = releve?.axe !== false && (!sector.releves || sector.releves.axes.includes(road.index))
  if (lanes && main && (ch?.largeur ?? road.w) >= 5.5 && (road.oneway === 0 || road.w >= 7.5)) for (let s = Math.ceil(from / 6) * 6; s < to; s += 6) if (s + 3 <= road.length && clearOf(s + 1.5, 7)) mark(s, s + 3, axis - 0.06, axis + 0.06)
  if (parkingSide) for (let s = Math.ceil(from / 5.2) * 5.2; s < to; s += 5.2) {
    if (s + 5.2 > road.length || !clearOf(s + 2.6, 9)) continue
    mark(s, s + 0.1, parkingSide * (half - 2), parkingSide * (half - 0.32))
    mark(s + 0.1, s + 3.1, parkingSide * (half - 2), parkingSide * (half - 1.9))
  }
  for (const c of crossings.filter((x) => x.at >= from && x.at < to)) {
    const cl = ch?.largeur ? vhalf(c.at) : half, cr = cl
    const efface = !ROUTES_OFF && SANS_PASSAGES.some(([x, z, r]) => { const f = frame(road, c.at); return Math.hypot(f.x - x, f.z - z) < r })
    if (c.zebra !== false && !fiche?.sansPassages && !efface) {
      // nombre réel de bandes relevé (`chaussee.bandes`) : réparties sur toute la largeur ; sinon une bande par mètre
      const n = ch?.bandes
      if (n && n > 1) { const pitch = (2 * cl - 0.8 - 0.5) / (n - 1), bw = Math.min(0.5, pitch * 0.55); for (let k = 0; k < n; k++) { const o = -cl + 0.45 + pitch * k; mark(c.at - 1.5, c.at + 1.5, o, o + bw) } }
      else for (let o = -cl + 0.45; o + 0.5 <= cr - 0.35; o += 1) mark(c.at - 1.5, c.at + 1.5, o, o + 0.5)
    }
    if (c.stop) {
      const s = c.zebra === false ? c.at : c.at - c.toward * 2.4
      const left = road.oneway || c.toward < 0 ? -cl + 0.35 : 0, right = road.oneway || c.toward > 0 ? cr - 0.35 : 0
      // cédez-le-passage : ligne en pointillés
      if (c.yield) for (let o = left; o + 0.5 <= right; o += 1) mark(s - 0.15, s + 0.15, o, o + 0.5)
      else mark(s - 0.2, s + 0.2, left, right)
    }
    if (c.zebra === false || fiche || efface) continue
    // potelets de part et d'autre du passage, et panneau bleu
    for (const side of [-1, 1]) for (const d of [-3.4, -2.4, 2.4, 3.4]) {
      if (tight(c.at + d)) continue
      if (walkWidth(net, road, c.at + d, side) < 1.3) continue
      box(c.at + d, side * (half + 0.3), top + 0.45, 0.09, 0.9, 0.09, '#2b2f33')
      box(c.at + d, side * (half + 0.3), top + 0.93, 0.13, 0.08, 0.13, '#2b2f33')
      obstacle(c.at + d, side * (half + 0.3), 0.08)
    }
    const sign = c.at - c.toward * 1.9
    if (walkWidth(net, road, sign, c.toward) >= 1.3) {
      const o = c.toward * (half + 0.35)
      box(sign, o, 1.4, 0.07, 2.6, 0.07, '#8d9297')
      box(sign, o, 2.75, 0.06, 0.65, 0.65, '#1f55a8')
      box(sign, o, 2.75, 0.07, 0.3, 0.14, '#f4f6f8')
      obstacle(sign, o, 0.06)
    }
  }
  // bandes cyclables relevées (côté, rouge)
  for (const [index, side, red] of sector.releves?.velo ?? []) {
    if (index !== road.index) continue
    for (let s = from; s < to; s += 2) {
      const end = Math.min(to, s + 2), o = (d: number) => side! * (half - d)
      if (red) strip('velo_rouge', s, end, o(1.6), o(0.3), ROAD + 0.008)
      mark(s, Math.min(end, s + 1), o(1.7), o(1.6))
    }
  }
  // sens interdit à la sortie d'un sens unique (donnée IGN)
  if (road.oneway && junctions.length) {
    const end = road.oneway > 0 ? road.length - 1.5 : 1.5
    if (end >= from && end < to) for (const side of [-1, 1]) if (walkWidth(net, road, end, side) >= 1.2) {
      const o = side * (half + 0.3)
      box(end, o, 1.35, 0.07, 2.5, 0.07, '#8d9297')
      box(end, o, 2.65, 0.05, 0.6, 0.6, '#b3201f')
      box(end, o, 2.65, 0.07, 0.12, 0.42, '#f4f6f8')
      obstacle(end, o, 0.06)
    }
  }
  // avaloirs dans le caniveau, plaques d'égout sur la chaussée
  for (let s = Math.ceil(from / 24) * 24; s < to; s += 24) for (const side of [-1, 1]) if (walkWidth(net, road, s, side)) {
    box(s, side * (half - 0.17), ROAD + 0.012, 0.7, 0.01, 0.3, '#2a2c2e')
    for (const k of [-0.2, 0, 0.2]) box(s + k, side * (half - 0.17), ROAD + 0.02, 0.06, 0.008, 0.24, '#0d0e0f')
  }
  for (let s = Math.ceil(from / 31) * 31; s < to && !fiche?.sansPassages; s += 31) {
    const p = point(s, (random() - 0.5) * road.w * 0.5, ROAD + 0.008)
    if (inGiratoire(p[0], p[2]) || inZone(sector.id, p[0], p[2]) || inPlace(sector.id, p[0], p[2])) continue
    mesh.discs.push([p[0], p[1], p[2], 0.75, 0.012, 0.75, random() * 3, '#ffffff'])
  }
  // mobilier tous les 14 m, un côté puis l'autre ; il reste toujours au moins 0,9 m de passage
  for (let s = Math.ceil(from / 14) * 14; s < to; s += 14) {
    const index = Math.round(s / 14), side = index % 2 ? 1 : -1, width = walkWidth(net, road, s, side)
    if (fiche || width < 1.4 || !clearOf(s, 4) || tight(s)) continue
    if (index % 4 < 2) { // lampadaire
      box(s, side * (half + 0.35), top + 2.6, 0.13, 5.2, 0.13, '#33383d')
      box(s, side * (half + 0.35), top + 0.25, 0.24, 0.5, 0.24, '#2b2f33')
      box(s, side * (half - 0.05), top + 5.15, 0.09, 0.09, 0.9, '#33383d')
      box(s, side * (half - 0.45), top + 5.08, 0.3, 0.16, 0.5, '#2b2f33')
      box(s, side * (half - 0.45), top + 4.98, 0.22, 0.05, 0.4, '#fff2c4')
      obstacle(s, side * (half + 0.35), 0.12)
    } else if (index % 12 === 2 && width >= 2.6 && [-0.9, 0.9].every((k) => walkWidth(net, road, s + k, side) >= 2.6)) { // banc contre la façade
      const o = side * (half + width - 0.45)
      for (const k of [-0.7, 0.7]) box(s + k, o, top + 0.22, 0.08, 0.44, 0.45, '#2b2f33')
      box(s, o, top + 0.47, 1.7, 0.07, 0.48, '#8a5a33')
      box(s, side * (half + width - 0.22), top + 0.8, 1.7, 0.32, 0.06, '#8a5a33')
      for (const k of [-0.55, 0, 0.55]) obstacle(s + k, o, 0.32)
    } else if (index % 8 === 6 && width >= 1.8) { // potelet et panneau de stationnement
      box(s, side * (half + 0.3), top + 1.2, 0.07, 2.4, 0.07, '#4a4f55')
      box(s, side * (half + 0.3), top + 2.2, 0.04, 0.5, 0.5, '#1f4c9a')
      box(s, side * (half + 0.3), top + 2.2, 0.05, 0.3, 0.3, '#f2f2f2')
      obstacle(s, side * (half + 0.3), 0.1)
    } else if (index % 4 === 3) { // poubelle
      box(s, side * (half + 0.42), top + 0.5, 0.45, 0.95, 0.45, '#2f4a3a')
      box(s, side * (half + 0.42), top + 1.01, 0.52, 0.08, 0.52, '#1f2d25')
      obstacle(s, side * (half + 0.42), 0.28)
    }
  }
}
