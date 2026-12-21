// Données réelles OpenStreetMap d'un secteur, placées sur la géométrie IGN (sans rendu, testable avec node).
// Positions, noms et types viennent d'OSM ; les formes des objets sont composées.
import { dansStation, horsChaussee } from './station-liane.ts'
import { surfaceAt, type Sector } from './data.ts'
import { frame, type Network, type Road } from './rues.ts'
import type { Footprint, Mesh } from './batiments.ts'
import { inRemparts, rempartsOff } from './remparts.ts'
import { ARBRES_RELEVES } from './arbres-releves.ts'
import { PONTS, PONTS_OFF } from './ponts-routiers.ts'
import { CABINES_ANGLE, CABINES_PLAGE } from './cabines-releves.ts'
import { ARBRES_PARCS, BOIS_PARCS, HAIES_PARCS, MASSIFS_PARCS } from './parcs-releves.ts'

export type Osm = {
  points: Array<{ x: number; z: number; highway?: string; amenity?: string; shop?: string; barrier?: string; natural?: string; historic?: string; man_made?: string; tourism?: string; name?: string; building?: string }>
  lines: Array<{ highway?: string; barrier?: string; natural?: string; man_made?: string; name?: string; segments: number[][] }>
}
export type Lamp = { x: number; y: number; z: number; angle: number; real: boolean; haut?: number } // haut : mètres de plus pour la tête (poteaux de fiche)
export type Sign = { x: number; y: number; z: number; angle: number; text: string; kind: 'commerce' | 'public' | 'rue'; width: number }

// voie la plus proche : abscisse, côté et distance à l'axe
function nearest(net: Network, x: number, z: number, keep: (r: Road) => boolean = () => true) {
  let best: { road: Road; s: number; offset: number; d: number } | null = null
  for (const road of net.roads) {
    if (road.level > 0 || road.kind === 'Sentier' || !keep(road)) continue
    for (let i = 1; i < road.pts.length; i++) {
      const a = road.pts[i - 1]!, b = road.pts[i]!, dx = b[0] - a[0], dz = b[2] - a[2], l = dx * dx + dz * dz
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (l || 1)))
      const d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t)
      if (!best || d < best.d) {
        const s = road.lengths[i - 1]! + Math.sqrt(l) * t, f = frame(road, s)
        best = { road, s, d, offset: (x - f.x) * f.nx + (z - f.z) * f.nz }
      }
    }
  }
  return best
}

// les passages piétons relevés dans OSM remplacent les passages supposés aux carrefours
export function realCrossings(net: Network, osm: Osm) {
  // secteurs pilotes : déjà placés d'après les relevés (avec stops et cédez-le-passage)
  if (net.sector.releves) return [...net.crossings.values()].flat().filter((c) => c.zebra !== false).length
  const found = osm.points.filter((p) => p.highway === 'crossing')
  if (!found.length) return 0
  net.crossings.clear()
  let count = 0
  for (const p of found) {
    const hit = nearest(net, p.x, p.z, (r) => r.w >= 3)
    if (!hit || hit.d > 6 || hit.s < 1.8 || hit.s > hit.road.length - 1.8) continue
    const list = net.crossings.get(hit.road.id) ?? []
    if (list.some((c) => Math.abs(c.at - hit.s) < 4)) continue
    list.push({ at: hit.s, toward: hit.s > hit.road.length / 2 ? 1 : -1, stop: false })
    net.crossings.set(hit.road.id, list)
    count++
  }
  return count
}

export function urbanise(sector: Sector, net: Network, prints: Footprint[], osm: Osm, water: (x: number, z: number) => boolean = () => false) {
  const inside = (x: number, z: number) => x * 10 >= sector.x && x * 10 < sector.x + sector.size && z * 10 >= sector.z && z * 10 < sector.z + sector.size
  const y = (x: number, z: number) => surfaceAt(sector, x, z)
  // un point tombé sur la chaussée (décalage entre OSM et IGN) est repoussé au bord
  const aside = (x: number, z: number) => {
    if (!net.onRoad(x, z, -1, 0.3)) return net.inBuilding(x, z) ? null : { x, z }
    const hit = nearest(net, x, z)!, f = frame(hit.road, hit.s), o = (hit.offset < 0 ? -1 : 1) * (hit.road.w / 2 + 0.5)
    const nx = f.x + f.nx * o, nz = f.z + f.nz * o
    return net.onRoad(nx, nz, -1, 0.2) || net.inBuilding(nx, nz) || !inside(nx, nz) ? null : { x: nx, z: nz }
  }
  // eau (à 2 m près) et sentiers : la végétation relevée ne pousse ni dans le lit d'une rivière ni sur un chemin
  const wetNear = (x: number, z: number) => water(x, z) || water(x + 2, z) || water(x - 2, z) || water(x, z + 2) || water(x, z - 2)
  const onPath = (x: number, z: number, margin = 3.6) => net.roads.some((r) => r.kind === 'Sentier' && (r.level <= 0 || r.ronde) && r.pts.some((a, i) => {
    const b = r.pts[i + 1]
    if (!b) return false
    const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < r.w / 2 + margin
  }))
  const mesh: Pick<Mesh, 'boxes'> = { boxes: [] }
  const obstacles: Array<[number, number, number]> = []
  const trees: Array<{ x: number; y: number; z: number; size: number; kind: number; turn: number }> = []
  const lamps: Lamp[] = [], signs: Sign[] = []
  const counts: Record<string, number> = {}
  const add = (name: string) => { counts[name] = (counts[name] ?? 0) + 1 }
  const box = (x: number, base: number, z: number, up: number, w: number, h: number, d: number, angle: number, tone: string) => mesh.boxes.push([x, base + up, z, w, h, d, angle, tone])
  const facing = (x: number, z: number) => { const hit = nearest(net, x, z); if (!hit) return 0; const f = frame(hit.road, hit.s); return Math.atan2(f.x - x, f.z - z) }

  // lampadaires : ceux d'OSM ; ailleurs, reconstitués le long des rues bâties
  for (const p of osm.points) if (p.highway === 'street_lamp') {
    const q = aside(p.x, p.z)
    if (q) { lamps.push({ ...q, y: y(q.x, q.z), angle: facing(q.x, q.z), real: true }); add('lampadaires relevés') }
  }
  // ponts habillés (ponts-routiers.ts) : lampadaires du jeu posés sur le tablier, un côté puis l'autre, hors rampes d'accès
  if (!PONTS_OFF) for (const road of net.roads) {
    const sp = PONTS[`${sector.id}:${road.index}`]
    if (!sp) continue
    for (let s = sp.lampes / 2, k = 0; s < road.length - 6; s += sp.lampes, k++) {
      if (s < 6) continue
      const f = frame(road, s), cotes = sp.cotes ?? [-1, 1], side = cotes[k % cotes.length]!, x = f.x + f.nx * side * (road.w / 2 - 0.35), z = f.z + f.nz * side * (road.w / 2 - 0.35)
      lamps.push({ x, y: f.y + 0.15, z, angle: Math.atan2(f.x - x, f.z - z), real: true }); add('lampadaires de pont')
    }
  }
  const real = lamps.length
  for (const road of net.roads) {
    if (!road.kind.startsWith('Route à') || road.level) continue
    for (let s = 12 + road.id % 7, k = road.id; s < road.length - 4; s += 31, k++) {
      const f = frame(road, s), o = (k % 2 ? 1 : -1) * (road.w / 2 + 0.45), x = f.x + f.nx * o, z = f.z + f.nz * o
      const built = [8, 16, 24].some((d) => net.inBuilding(x + f.nx * Math.sign(o) * d, z + f.nz * Math.sign(o) * d) || net.inBuilding(x - f.nx * Math.sign(o) * d, z - f.nz * Math.sign(o) * d))
      if (!built || !inside(x, z) || net.inBuilding(x, z) || net.onRoad(x, z, -1, 0.2) || lamps.some((l, i) => i < real && Math.hypot(l.x - x, l.z - z) < 25) || lamps.some((l) => Math.hypot(l.x - x, l.z - z) < 14)) continue
      lamps.push({ x, y: y(x, z), z, angle: Math.atan2(f.x - x, f.z - z), real: false })
      add('lampadaires reconstitués')
    }
  }
  for (const l of lamps) { [l.x, l.z] = horsChaussee(net.sector.id, l.x, l.z); obstacles.push([l.x, l.z, 0.12]) }

  for (const p of osm.points) {
    const kind = p.highway === 'bus_stop' ? 'abribus' : p.amenity === 'bench' ? 'banc' : p.amenity === 'waste_basket' ? 'poubelle' : p.barrier === 'bollard' ? 'borne'
      : p.amenity === 'post_box' ? 'boîte aux lettres' : p.highway === 'traffic_signals' ? 'feu' : p.highway === 'stop' ? 'stop' : p.amenity === 'recycling' ? 'conteneur' : p.natural === 'tree' ? 'arbre' : null
    if (!kind || (kind === 'abribus' && dansStation(net.sector.id, p.x, p.z))) continue
    const q = aside(p.x, p.z)
    if (!q) continue
    const base = y(q.x, q.z), a = facing(q.x, q.z), sin = Math.sin(a), cos = Math.cos(a)
    const at = (along: number, up: number, back: number, w: number, h: number, d: number, tone: string) => box(q.x + cos * along - sin * back, base, q.z - sin * along - cos * back, up, w, h, d, a, tone)
    if (kind === 'arbre') { trees.push({ ...q, y: base, size: 0.7 + Math.abs(q.x % 0.5), kind: Math.abs(Math.floor(q.z)) % 3, turn: Math.abs(q.x * 7 % 6.28) }); obstacles.push([q.x, q.z, 0.18]) }
    else if (kind === 'banc') { at(0, 0.25, 0, 1.5, 0.5, 0.35, '#2b2f33'); at(0, 0.52, 0, 1.7, 0.07, 0.5, '#8a5a33'); at(0, 0.85, 0.24, 1.7, 0.35, 0.06, '#8a5a33'); obstacles.push([q.x, q.z, 0.6]) }
    else if (kind === 'poubelle') { at(0, 0.45, 0, 0.4, 0.9, 0.4, '#34503f'); at(0, 0.93, 0, 0.46, 0.07, 0.46, '#1f2a24'); obstacles.push([q.x, q.z, 0.28]) }
    else if (kind === 'borne') { at(0, 0.45, 0, 0.14, 0.9, 0.14, '#33373b'); obstacles.push([q.x, q.z, 0.12]) }
    else if (kind === 'boîte aux lettres') { at(0, 0.7, 0, 0.45, 0.6, 0.35, '#f2c400'); at(0, 0.2, 0, 0.1, 0.4, 0.1, '#55595d'); obstacles.push([q.x, q.z, 0.3]) }
    else if (kind === 'conteneur') { at(0, 0.7, 0, 1.2, 1.4, 1.1, '#2f5d45'); at(0, 1.45, 0, 1.25, 0.12, 1.15, '#23352b'); obstacles.push([q.x, q.z, 0.7]) }
    else if (kind === 'abribus') {
      for (const s of [-1.5, 1.5]) at(s, 1.2, 0.5, 0.08, 2.4, 0.08, '#3d4247')
      at(0, 1.25, 0.55, 3, 1.9, 0.04, '#7d97a8'); at(0, 2.45, 0.15, 3.3, 0.1, 1.3, '#2d3236'); at(0, 0.45, 0.3, 2.2, 0.08, 0.35, '#8a5a33'); at(1.75, 1.35, -0.2, 0.06, 2.7, 0.06, '#c3c7ca'); at(1.75, 2.5, -0.2, 0.5, 0.5, 0.05, '#1f55a8')
      for (const s of [-1.2, 0, 1.2]) obstacles.push([q.x - sin * 0.5 + cos * s, q.z - cos * 0.5 - sin * s, 0.3])
    } else if (kind === 'feu') { at(0, 1.6, 0, 0.1, 3.2, 0.1, '#3a3f44'); at(0, 3.2, 0, 0.28, 0.8, 0.26, '#1c1f22'); for (const [h, c] of [[3.45, '#d4342b'], [3.2, '#d99a1c'], [2.95, '#2aa35a']] as const) at(0, h, -0.14, 0.14, 0.14, 0.03, c); obstacles.push([q.x, q.z, 0.1]) }
    else { at(0, 1.2, 0, 0.07, 2.4, 0.07, '#8d9297'); at(0, 2.5, 0, 0.65, 0.65, 0.05, '#c4161c'); at(0, 2.5, -0.03, 0.4, 0.14, 0.02, '#f4f6f8'); obstacles.push([q.x, q.z, 0.08]) }
    add(kind)
  }

  // murets, murs, clôtures et haies suivant leur tracé réel
  // alignements d'arbres (natural=tree_row d'OSM) : un arbre tous les 7 m le long du tracé relevé
  for (const line of osm.lines) {
    if (line.natural !== 'tree_row' || (typeof location !== 'undefined' && location.search.includes('alignements=non'))) continue // shortcut: espacement fixe de 7 m (OSM ne donne pas l'écart réel)
    let used = false
    for (const [ax, az, bx, bz] of line.segments as Array<[number, number, number, number]>) {
      const length = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(length / 7))
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t
        if (!inside(x, z) || net.onRoad(x, z, -1, 0.3) || net.inBuilding(x, z) || wetNear(x, z) || trees.some((q) => Math.hypot(q.x - x, q.z - z) < 5)) continue
        trees.push({ x, z, y: y(x, z), size: 0.85 + Math.abs(x * 3 % 0.4), kind: Math.abs(Math.floor(z)) % 3, turn: Math.abs(x * 7 % 6.28) })
        obstacles.push([x, z, 0.18]); used = true
      }
    }
    if (used) add('arbres d\'alignement')
  }
  // arbres relevés un par un sur la vue satellite (quai Gambetta) ; `&releves=non` = avant
  if (!(typeof location !== 'undefined' && location.search.includes('releves=non'))) for (const [x, z, haut] of [...ARBRES_RELEVES, ...ARBRES_PARCS] as Array<[number, number, number?]>) {
    if (!inside(x, z) || net.onRoad(x, z, -1, 0.3) || net.inBuilding(x, z) || wetNear(x, z) || trees.some((q) => Math.hypot(q.x - x, q.z - z) < 3)) continue
    // haut : arbres d'alignement hauts à houppier ovale (forme ovale haute du moteur), d'après Street View du square Mariette
    trees.push({ x, z, y: y(x, z), size: haut ?? 0.95 + Math.abs(x * 3 % 0.3), kind: haut && haut > 1.5 ? 1 : Math.abs(Math.floor(x)) % 3, turn: Math.abs(z * 7 % 6.28) })
    obstacles.push([x, z, 0.18]); add('arbres relevés')
    // quai Gambetta (Street View 2020) : arbres isolés en fosse carrée bordée de granit gris, paillis brun
    if (ARBRES_RELEVES.some(([a, b]) => a === x && b === z)) {
      const base = y(x, z)
      box(x, base, z, 0.03, 1.5, 0.05, 1.5, 0, '#4b3a2b')
      for (const [dx, dz, w, d] of [[0, -0.8, 1.7, 0.14], [0, 0.8, 1.7, 0.14], [-0.8, 0, 0.14, 1.5], [0.8, 0, 0.14, 1.5]] as const) box(x + dx, base, z + dz, 0.06, w, 0.12, d, 0, '#8d8f91')
      add('fosses d\'arbres')
    }
  }
  // cabines de plage de Wimereux (saisonnières) : cabines blanches à montants bleus, face à la mer ; positions = ombres du satellite, forme = Street View juillet 2014
  if (!(typeof location !== 'undefined' && location.search.includes('releves=non'))) for (const [cx, cz] of CABINES_PLAGE) {
    if (!inside(cx, cz) || net.inBuilding(cx, cz)) continue
    const a = -CABINES_ANGLE, dx = Math.cos(CABINES_ANGLE), dz = Math.sin(CABINES_ANGLE), wx = -dz, wz = dx, base = y(cx, cz) // (wx, wz) : vers l'ouest (la mer)
    box(cx, base, cz, 1.1, 2.4, 2.2, 1.9, a, '#eef0f1')
    box(cx, base, cz, 2.25, 2.8, 0.12, 2.3, a, '#dde1e4')
    for (const s of [-1, 1]) box(cx + dx * s * 1.14 + wx * 0.95, base, cz + dz * s * 1.14 + wz * 0.95, 1.1, 0.12, 2.2, 0.12, a, '#3f6ba6')
    box(cx + wx * 0.96, base, cz + wz * 0.96, 0.12, 2.4, 0.24, 0.1, a, '#3f6ba6')
    box(cx + wx * 0.97, base, cz + wz * 0.97, 1.0, 1.0, 1.9, 0.05, a, '#e4e9ed') // panneau de porte
    obstacles.push([cx, cz, 1.3]); add('cabines de plage')
  }
  // bois et haies de parcs relevés sur satellite (contours lus à la main ; arbres d'un bois sur grille de 6 m décalée de façon fixe)
  if (!(typeof location !== 'undefined' && location.search.includes('releves=non'))) {
    const dans = (ring: number[][], x: number, z: number) => { let h = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i]!, b = ring[j]!; if ((a[1]! > z) !== (b[1]! > z) && x < (b[0]! - a[0]!) * (z - a[1]!) / (b[1]! - a[1]!) + a[0]!) h = !h } return h }
    for (const bois of BOIS_PARCS) {
      const xs = bois.ring.map((q) => q[0]!), zs = bois.ring.map((q) => q[1]!)
      let used = false
      for (let gx = Math.floor(Math.min(...xs) / 6) * 6; gx < Math.max(...xs); gx += 6) for (let gz = Math.floor(Math.min(...zs) / 6) * 6; gz < Math.max(...zs); gz += 6) {
        const h = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1, h2 = Math.abs(Math.sin(gx * 39.346 + gz * 11.135) * 24634.6345) % 1
        const x = gx + 0.5 + h * 5, z = gz + 0.5 + h2 * 5
        if (!dans(bois.ring, x, z) || bois.vides.some((v) => dans(v, x, z)) || !inside(x, z) || net.onRoad(x, z, -1, 0.5) || net.inBuilding(x, z) || wetNear(x, z) || onPath(x, z) || trees.some((q) => Math.hypot(q.x - x, q.z - z) < 3.5)) continue
        trees.push({ x, z, y: y(x, z), size: 1.0 + h * 0.6, kind: Math.floor(h2 * 3), turn: h * 6.28 }); obstacles.push([x, z, 0.2]); used = true
      }
      if (used) add('bois relevés')
    }
    // massifs fleuris : bande de petites touffes (rose, blanc, jaune, rouge) sur bordure de pierre claire
    for (const [ax, az, bx, bz, w] of MASSIFS_PARCS) {
      const length = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(length / 0.9)), a = Math.atan2(-(bz - az), bx - ax), nx = (bz - az) / length, nz = -(bx - ax) / length
      const fleurs = ['#a8607a', '#d9d4c6', '#c2a44a', '#94464c', '#76608c']
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t
        if (!inside(x, z) || net.onRoad(x, z, -1, 0.1) || net.inBuilding(x, z)) continue
        const base = y(x, z), h1 = Math.abs(Math.sin(i * 12.9898 + ax) * 4375.5) % 1
        box(x, base, z, 0.18, length / n + 0.05, 0.36, w, a, '#4d6b36') // feuillage
        for (const [o, d] of [[-0.4, 0], [-0.13, 0.31], [0.14, 0.57], [0.4, 0.83]] as const) { const j = (Math.abs(Math.sin((i + d * 9) * 78.233 + bx) * 9371.7) % 1 - 0.5) * 0.5; box(x + nx * w * o + (bx - ax) / length * j, base, z + nz * w * o + (bz - az) / length * j, 0.36 + j * 0.2, 0.24, 0.07 + Math.abs(j) * 0.12, 0.24, a + j, fleurs[Math.floor((h1 + d) * 5) % 5]!) }
      }
      for (const o of [-0.5, 0.5]) { const cx = (ax + bx) / 2 + nx * w * o, cz = (az + bz) / 2 + nz * w * o; box(cx, y(cx, cz), cz, 0.05, length, 0.1, 0.12, a, '#cfc9bb') }
      add('massifs fleuris')
    }
    for (const [ax, az, bx, bz] of HAIES_PARCS) {
      const length = Math.hypot(bx - ax, bz - az), n = Math.ceil(length / 2.5)
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t
        if (!inside(x, z) || net.onRoad(x, z, -1, 0.1) || net.inBuilding(x, z)) continue
        box(x, y(x, z), z, 0.6, length / n, 1.2, 0.8, Math.atan2(-(bz - az), bx - ax), i % 3 ? '#3f5a32' : '#47663a'); add('haies relevées')
      }
    }
  }
  for (const line of osm.lines) {
    const kind = line.barrier
    if (kind !== 'wall' && kind !== 'fence' && kind !== 'hedge' && kind !== 'retaining_wall' && kind !== 'guard_rail') continue
    let used = false
    for (const [ax, az, bx, bz] of line.segments as Array<[number, number, number, number]>) {
      const length = Math.hypot(bx - ax, bz - az), n = Math.ceil(length / 2.5)
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, w = length / n, a = Math.atan2(-(bz - az), bx - ax)
        if (!inside(x, z) || net.onRoad(x, z, -1, 0.1) || net.inBuilding(x, z)) continue // un portail ou un passage reste ouvert
        const base = y(x, z)
        if (kind === 'wall' || kind === 'retaining_wall') { box(x, base, z, 0.55, w, 1.5, 0.28, a, !rempartsOff() && inRemparts(x, z) ? '#a59b86' : '#9a6b55'); // Haute-Ville : pierre, pas brique
          box(x, base, z, 1.35, w, 0.1, 0.36, a, '#c9c2b2') }
        else if (kind === 'hedge') box(x, base, z, 0.6, w, 1.2, 0.7, a, i % 3 ? '#3f5a32' : '#47663a')
        else { box(x, base, z, 0.95, w, 0.07, 0.05, a, '#4a5055'); box(x, base, z, 0.55, w, 0.05, 0.04, a, '#4a5055'); box(ax + (bx - ax) * i / n, y(ax + (bx - ax) * i / n, az + (bz - az) * i / n), az + (bz - az) * i / n, 0.5, 0.08, 1.05, 0.08, a, '#3b4045') }
        for (let u = -w / 2 + 0.25; u < w / 2; u += 0.5) obstacles.push([x + Math.cos(a) * u, z - Math.sin(a) * u, 0.18])
        used = true
      }
    }
    if (used) add(kind === 'hedge' ? 'haies' : kind === 'fence' || kind === 'guard_rail' ? 'clôtures' : 'murets et murs')
  }

  // enseignes : sur la façade la plus proche du commerce ou de l'équipement, avec son vrai nom
  // enseignes mal placées par OSM, corrigées d'après Street View (juillet 2021, rue Nationale) : le magasin est sur l'immeuble jaune, un bâtiment plus au nord-ouest
  const POI_CORRIGES: Record<string, [number, number]> = { WebDealAuto: [735, 669] }
  for (const p0 of osm.points) {
    const p = POI_CORRIGES[p0.name ?? ''] && !(typeof location !== 'undefined' && location.search.includes('releves=non')) ? { ...p0, x: POI_CORRIGES[p0.name!]![0], z: POI_CORRIGES[p0.name!]![1] } : p0
    if (!p.name || !(p.shop || p.amenity || p.tourism || p.historic)) continue
    let best: { x: number; z: number; angle: number; d: number; length: number; ground: number } | null = null
    prints.forEach((print, id) => {
      if (p.x < print.box[0] - 12 || p.x > print.box[2] + 12 || p.z < print.box[1] - 12 || p.z > print.box[3] + 12) return
      print.points.forEach((a, i) => {
        const b = print.points[(i + 1) % print.points.length]!, dx = b.x - a.x, dz = b.y - a.y, l = Math.hypot(dx, dz)
        if (l < 2.5) return
        const nx = dz / l, nz = -dx / l, street = nearest(net, (a.x + b.x) / 2 + nx * 2, (a.y + b.y) / 2 + nz * 2)
        const t = Math.max(1.2 / l, Math.min(1 - 1.2 / l, ((p.x - a.x) * dx + (p.z - a.y) * dz) / (l * l)))
        const x = a.x + dx * t + nx * 0.2, z = a.y + dz * t + nz * 0.2
        // façade sur rue de préférence
        const d = Math.hypot(p.x - x, p.z - z) + Math.min(20, street?.d ?? 20) * 0.5
        if (!net.inBuilding(x + nx * 0.4, z + nz * 0.4) && (!best || d < best.d)) best = { x, z, angle: Math.atan2(nx, nz), d, length: l, ground: sector.buildings[id]!.base ?? y(x, z) }
      })
    })
    const b = best as { x: number; z: number; angle: number; d: number; length: number; ground: number } | null
    if (!b || b.d > 22 || !inside(b.x, b.z) || signs.some((o) => Math.hypot(o.x - b.x, o.z - b.z) < 2.2)) continue
    // palais de justice : la plaque se pose devant les pilastres (qui avancent de 0,36 m) et reste petite, comme sur la photo
    const tribunal = p.name === 'Tribunal judiciaire', out = tribunal ? 0.55 : 0
    signs.push({ x: b.x + Math.sin(b.angle) * out, y: Math.max(b.ground, y(b.x, b.z)) + 3, z: b.z + Math.cos(b.angle) * out, angle: b.angle, text: p.name, kind: p.shop ? 'commerce' : 'public', width: tribunal ? 2.2 : Math.min(3.4, b.length - 0.3) })
    add(p.shop ? 'enseignes de commerces' : 'noms d’équipements')
  }

  // plaques de rue : au début de chaque tronçon nommé
  const named = new Map<string, number>()
  for (const line of osm.lines) {
    if (!line.highway || !line.name || (named.get(line.name) ?? 0) >= 3) continue
    const [ax, az, bx, bz] = line.segments[0]!, hit = nearest(net, (ax! + bx!) / 2, (az! + bz!) / 2)
    if (!hit || hit.d > 5) continue
    const s = Math.max(1, Math.min(hit.road.length - 1, hit.s < hit.road.length / 2 ? 5 : hit.road.length - 5))
    const f = frame(hit.road, s), o = hit.road.w / 2 + 0.55, x = f.x + f.nx * o, z = f.z + f.nz * o
    if (!inside(x, z) || net.inBuilding(x, z) || net.onRoad(x, z, -1, 0.2) || signs.some((q) => q.kind === 'rue' && q.text === line.name && Math.hypot(q.x - x, q.z - z) < 60)) continue
    const base = y(x, z)
    box(x, base, z, 1.15, 0.07, 2.3, 0.07, 0, '#50565c')
    obstacles.push([x, z, 0.08])
    signs.push({ x, y: base + 2.5, z, angle: Math.atan2(f.dx, f.dz), text: line.name, kind: 'rue', width: 1.5 })
    named.set(line.name, (named.get(line.name) ?? 0) + 1)
    add('plaques de rue')
  }
  return { boxes: mesh.boxes, obstacles, trees, lamps, signs, counts }
}
