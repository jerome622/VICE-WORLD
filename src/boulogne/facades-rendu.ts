// Dessin des fiches de facades-donnees.ts. &remparts=non : bâtiments d'avant le chantier.
import * as THREE from 'three'
import { emptyMesh, plan, roof, surfaceOf, walls, type Context, type Mesh } from './batiments.ts'
import { heightAt } from './data.ts'
import { FICHES, type Fiche } from './facades-donnees.ts'
import { FICHES_RECONSTITUEES } from './facades-reconstituees.ts'
import { FICHES_RUES } from './facades-reconstituees-rues.ts'
import { chimney, dormer, edge, lantern, panel, putter, window_ } from './lille-lot1.ts'
import { rempartsOff } from './remparts.ts'

export const fiche = (sector: string, index: number): Fiche | undefined => rempartsOff() ? undefined : (FICHES[sector]?.[index] ?? ((typeof location !== 'undefined' && /reconstitue=non/.test(location.search)) ? undefined : (FICHES_RUES[sector]?.[index] ?? FICHES_RECONSTITUEES[sector]?.[index])))

type P = { x: number; y: number }
type Edge = ReturnType<typeof edge>

// côtés de l'emprise ; les segments presque alignés forment une seule façade
export function sides(ring: P[]): Edge[] {
  const dir = (a: P, b: P) => Math.atan2(b.y - a.y, b.x - a.x)
  const turn = (i: number) => { const n = ring.length, a = ring[(i + n - 1) % n]!, b = ring[i]!, c = ring[(i + 1) % n]!; return Math.abs(Math.atan2(Math.sin(dir(b, c) - dir(a, b)), Math.cos(dir(b, c) - dir(a, b)))) }
  const kept = ring.map((_, i) => i).filter((i) => turn(i) > 0.2)
  return kept.map((i, k) => {
    // façade légèrement brisée : la corde est avancée jusqu'au point le plus en saillie, sinon les baies s'enfoncent dans le mur
    const to = kept[(k + 1) % kept.length]!, e = edge(ring[i]!, ring[to]!), o = e.at(0, 1)
    let out = 0
    for (let j = (i + 1) % ring.length; j !== to; j = (j + 1) % ring.length) out = Math.max(out, (ring[j]!.x - e.from.x) * (o.x - e.from.x) + (ring[j]!.y - e.from.y) * (o.y - e.from.y))
    return out ? edge(e.at(0, out), e.at(e.length, out)) : e
  }).filter((e) => e.length > 0.4)
}

// la façade tournée vers un point de la rue : bien en face, longue et proche
export function frontOf(list: Edge[], vue: [number, number], proche = false) {
  const score = (e: Edge) => {
    // proche : point de l'arête le plus près du point de vue (façade très longue vue de biais depuis la rue, ex. 845) au lieu du milieu
    const t = proche ? Math.max(0, Math.min(e.length, (vue[0] - e.from.x) * (e.to.x - e.from.x) / e.length + (vue[1] - e.from.y) * (e.to.y - e.from.y) / e.length)) : e.length / 2
    const m = e.at(t, 0), o = e.at(t, 1), dx = vue[0] - m.x, dz = vue[1] - m.y, d = Math.hypot(dx, dz) || 1
    const face = ((o.x - m.x) * dx + (o.y - m.y) * dz) / d
    return face < 0.5 || e.length < 2 ? -1 : face ** 3 * e.length / (d + 10)
  }
  const best = list.reduce((a, b) => score(b) > score(a) ? b : a)
  return score(best) > 0 ? best : undefined
}

// 196 (La Petite Auberge, lot 1) : sa face sur le parvis est en pierre avec rez-de-chaussée clair (photo 15, PROBABLE)
export function parvis196(mesh: Mesh, ring: P[], ground: number, eave: number, near: boolean) {
  const e = rempartsOff() ? undefined : frontOf(sides(ring), [769, -6])
  if (!e) return
  const add = putter(e)
  const panel = (name: string, y0: number, y1: number, tint: string, out: number) => {
    const s = surfaceOf(mesh, name), c = new THREE.Color(tint).multiplyScalar(1.35)
    const q = [[0, y0], [e.length, y0], [e.length, y1], [0, y1]].map(([u, y]) => [e.at(u!, out), ground + y!, u!] as const)
    for (const i of [0, 1, 2, 0, 2, 3]) { const [v, y, u] = q[i]!; s.positions.push(v.x, y, v.y); s.uvs.push(u, y - ground); s.colors.push(c.r, c.g, c.b) }
  }
  panel('moellon', -1.2, eave - ground, '#9d978a', 0.02)
  panel('enduit_vieux', -0.3, 3.2, '#d8cfb4', 0.03)
  if (!near) return
  add(mesh.boxes, e.length / 2, eave - 0.12, 0.12, e.length, 0.24, 0.24, '#d8d0ba')
  for (const u of [e.length * 0.3, e.length * 0.7]) for (const [low, high] of [[4.2, 6.2], [7.4, 9.2]] as const) window_(mesh, e, u, ground, { w: 1, low, high, arch: true, surround: '#d3cab2', panes: 3 })
  window_(mesh, e, e.length * 0.3, ground, { w: 0.9, low: 0.9, high: 2.5, surround: '#c9c0a8', panes: 3 })
  add(mesh.boxes, e.length * 0.72, ground + 1.25, 0.06, 1.05, 2.5, 0.07, '#4a3a34')
}

// &vitrage=non : verre et niches d'avant la finition du 09/12 (pour comparer)
const ancien = () => typeof location !== 'undefined' && location.search.includes('vitrage=non')
const shade_ = (hex: string, k: number) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString()

// arc surbaissé de pierre (claveaux) autour d'une ouverture ; `fill` = ce qu'on voit dans l'ouverture (surface « plat »)
function arche(mesh: Mesh, e: Edge, u: number, top: number, R: number, rise: number, ring: number, stone: string, fill: string, fillName = 'plat', fillDepth = 0.03) {
  const arc = (r: number, k: number): [number, number] => { const a = Math.PI * (1 - k / 10); return [u + Math.cos(a) * r, top + Math.sin(a) * rise * r / R] }
  for (let k = 0; k < 10; k++) {
    panel(mesh, e, 'enduit_vieux', [arc(R + ring, k), arc(R + ring, k + 1), arc(R, k + 1), arc(R, k)], 0.07, stone)
    panel(mesh, e, fillName, [[u, top], arc(R, k), arc(R, k + 1), [u, top]], fillDepth, fill)
  }
}

// niche aveugle : encadrement de pierre, fond de mur un peu plus sombre, sans vitre (photos 17 et 33, ESTIMÉ pour la place exacte)
function niche(mesh: Mesh, e: Edge, u: number, ground: number, low: number, high: number, w: number, stone: string, wall: string, wallName: string) {
  const add = putter(e), y = ground + (low + high) / 2, h = high - low, back = shade_(wall, 1.45 * 0.86) // même clarté que le parement, un peu plus sombre (renfoncement)
  panel(mesh, e, ancien() ? 'plat' : wallName, [[u - w / 2, ground + low], [u + w / 2, ground + low], [u + w / 2, ground + high], [u - w / 2, ground + high]], 0.03, ancien() ? shade_(wall, 0.82) : back)
  for (const s of [-1, 1]) add(mesh.boxes, u + s * (w / 2 + 0.07), y, 0.05, 0.14, h + 0.1, 0.1, stone)
  add(mesh.boxes, u, ground + low - 0.05, 0.07, w + 0.3, 0.08, 0.12, stone)
  if (ancien()) arche(mesh, e, u, ground + high, w / 2, 0.3, 0.14, stone, shade_(wall, 0.82))
  else arche(mesh, e, u, ground + high, w / 2, 0.3, 0.14, stone, back, wallName)
}

// porche cintré à deux vantaux gris (photos 17 et 33) : ouverture sombre, vantaux à planches, piédroits et arc de pierre
function porcheCintre(mesh: Mesh, e: Edge, u: number, g: number, width: number, h: number, stone: string, leaf: string) {
  const add = putter(e), R = width / 2, rise = R * 0.7
  panel(mesh, e, 'plat', [[u - R, g], [u + R, g], [u + R, g + h], [u - R, g + h]], 0.02, '#2c2b29')
  for (const s of [-1, 1]) {
    add(mesh.boxes, u + s * R / 2, g + (h + rise * 0.5) / 2, 0.04, R - 0.04, h + rise * 0.5, 0.06, leaf)
    for (let k = 1; k < 5; k++) add(mesh.boxes, u + s * (R * k / 5 + 0.0), g + (h + rise * 0.5) / 2, 0.075, 0.015, h + rise * 0.5 - 0.1, 0.02, shade_(leaf, 0.7))
    add(mesh.boxes, u + s * 0.06, g + h * 0.5, 0.08, 0.05, 0.3, 0.04, '#2a2a2a') // poignée
    add(mesh.boxes, u + s * R / 2, g + h * 0.33, 0.075, R - 0.12, 0.05, 0.02, shade_(leaf, 0.7)) // traverse
  }
  arche(mesh, e, u, g + h, R, rise, 0.3, stone, leaf)
  for (const s of [-1, 1]) add(mesh.boxes, u + s * (R + 0.15), g + h / 2, 0.06, 0.3, h, 0.12, stone)
  add(mesh.boxes, u, g + 0.05, 0.14, width + 0.6, 0.1, 0.3, '#8d8678') // seuil
}

// portail à fronton (photos 17 et 33) : vantaux à panneaux, pilastres, entablement et fronton en gradins
function portailFronton(mesh: Mesh, e: Edge, u: number, g: number, h: number, stone: string, leaf: string) {
  const add = putter(e), w = 1.3
  for (const s of [-1, 1]) {
    add(mesh.boxes, u + s * w / 4, g + h / 2, 0.04, w / 2 - 0.03, h, 0.07, leaf)
    for (const y of [0.3, 0.62]) add(mesh.boxes, u + s * w / 4, g + h * y + 0.15, 0.085, w / 2 - 0.2, h * 0.28, 0.02, shade_(leaf, 0.82))
  }
  for (const s of [-1, 1]) for (let k = 0; k * 0.42 < h; k++) add(mesh.boxes, u + s * (w / 2 + 0.2), g + 0.21 + k * 0.42, 0.08, k % 2 ? 0.34 : 0.46, 0.4, 0.16, stone) // bossages
  add(mesh.boxes, u, g + h + 0.15, 0.1, w + 0.9, 0.3, 0.2, stone)
  for (let k = 0; k < 6; k++) add(mesh.boxes, u, g + h + 0.4 + k * 0.17, 0.1, (w + 0.9) * (1 - k / 6.5), 0.18, 0.18, stone)
  add(mesh.boxes, u, g + h + 0.4 + 6 * 0.17 + 0.05, 0.1, 0.22, 0.2, 0.22, stone)
}

// devanture : allège à panneaux, montants, imposte, fond clair, étagères et objets derrière la vitre (au lieu d'une vitre noire) ; porte vitrée si `door`
function devanture(mesh: Mesh, e: Edge, u: number, g: number, step: number, h: number, d: NonNullable<Fiche['devanture']>, door: boolean) {
  const add = putter(e), w = step - 0.3, glassTop = g + h, glassH = h - 0.5, light = shade_(d.bois, 1.7)
  if (ancien()) add(mesh.boxes, u, g + 0.5 + glassH / 2, 0.022, w, glassH, 0.01, d.fond) // fond derrière la vitre
  else panel(mesh, e, 'interieur', [[u - w / 2, g + 0.5], [u + w / 2, g + 0.5], [u + w / 2, g + h - 0.05], [u - w / 2, g + h - 0.05]], 0.022, d.fond) // fond éclairé la nuit
  // verre transparent (matière « vitrage », reflet discret) devant le fond, les étagères et les objets : l'intérieur reste lisible
  if (!ancien()) panel(mesh, e, 'vitrage', [[u - w / 2, g + 0.5], [u + w / 2, g + 0.5], [u + w / 2, g + h - 0.05], [u - w / 2, g + h - 0.05]], 0.118, '#ffffff')
  const doorW = door ? 1.05 : 0, shelfFrom = u - w / 2 + 0.12, shelfTo = u + w / 2 - 0.12 - (door ? doorW + 0.1 : 0)
  if (!d.objets.length) { // restaurant : tables nappées, dossiers et suspensions chaudes (intérieur ESTIMÉ)
    for (let x = shelfFrom + 0.3; x < shelfTo - 0.2; x += 0.9) {
      add(mesh.boxes, x, g + 0.78, 0.07, 0.5, 0.04, 0.09, '#d9d0bd'); add(mesh.boxes, x, g + 0.4, 0.07, 0.05, 0.78, 0.07, '#2a1d15')
      for (const k of [-0.3, 0.3]) add(mesh.boxes, x + k, g + 0.95, 0.065, 0.05, 0.5, 0.08, '#6b4528')
      add(mesh.boxes, x, g + h - 0.75, 0.07, 0.01, 0.4, 0.01, '#20180f'); (ancien() ? add(mesh.boxes, x, g + h - 0.98, 0.07, 0.16, 0.12, 0.1, '#ffd28a') : panel(mesh, e, 'interieur', [[x - 0.12, g + h - 1.1], [x + 0.12, g + h - 1.1], [x + 0.12, g + h - 0.86], [x - 0.12, g + h - 0.86]], 0.074, '#ffd28a'))
    }
  }
  else for (const y of [0.95, 1.4, 1.85]) if (y < h - 0.35) {
    add(mesh.boxes, (shelfFrom + shelfTo) / 2, g + y, 0.065, shelfTo - shelfFrom, 0.03, 0.09, shade_(d.fond, 0.7))
    for (let x = shelfFrom + 0.06, k = 0; x < shelfTo - 0.05; x += 0.15, k++) add(mesh.boxes, x, g + y + 0.09 + (k % 3) * 0.02, 0.065, 0.09, 0.15 + (k % 3) * 0.04, 0.07, d.objets[(k * 5) % d.objets.length]!)
  }
  add(mesh.boxes, u, g + 0.25, 0.06, w, 0.5, 0.12, d.bois) // allège
  for (const dx of [-0.28, 0.28]) add(mesh.boxes, u + dx * w, g + 0.25, 0.125, w * 0.4, 0.3, 0.012, light) // panneaux moulurés
  for (const s of [-w / 2, w / 2]) add(mesh.boxes, u + s, g + h / 2, 0.065, 0.16, h, 0.13, d.bois) // montants d'extrémité
  add(mesh.boxes, u, g + h - 0.5, 0.065, w, 0.06, 0.13, d.bois) // traverse d'imposte
  for (const x of [u - w / 6 - (door ? doorW / 4 : 0), u + w / 6 - (door ? doorW / 4 : 0)]) add(mesh.boxes, x, g + 0.5 + (glassH - 0.5) / 2, 0.065, 0.06, glassH - 0.5, 0.13, d.bois) // petits-bois
  if (door) {
    const dx = u + w / 2 - doorW / 2 - 0.12
    add(mesh.boxes, dx, g + (h - 0.5) / 2, 0.13, doorW + 0.1, h - 0.5, 0.02, '#1d1d1c') // fond sombre du vantail
    for (const s of [-doorW / 2, doorW / 2]) add(mesh.boxes, dx + s, g + (h - 0.5) / 2, 0.13, 0.08, h - 0.5, 0.06, d.bois)
    add(mesh.boxes, dx, g + 0.4, 0.14, doorW, 0.7, 0.05, d.bois) // panneau bas du vantail
    add(mesh.boxes, dx + doorW * 0.36, g + 1.0, 0.17, 0.03, 0.2, 0.04, '#c9a84a') // poignée
    add(mesh.boxes, dx, g + 0.04, 0.2, doorW + 0.3, 0.08, 0.3, '#8d8678') // seuil
  }
  add(mesh.boxes, u, glassTop + 0.25, 0.07, step, 0.5, 0.12, d.bois) // bandeau d'enseigne (lettres : commerces.ts)
}

export function facade(target: Mesh, context: Context, index: number, near: boolean) {
  const mesh = target.own ??= emptyMesh() // même lumière que la rue de Lille : pas de teinte bleue
  const { sector } = context, f = fiche(sector.id, index)!, ring = context.prints[index]!.points
  const list = sides(ring), fronts = f.vues.map((v) => frontOf(list, v, f.toutesFaces)).filter((e): e is Edge => Boolean(e)), main = fronts[0] ?? list[0]!

  // volume et toit : ceux du générateur, faîtage parallèle à la façade sur rue
  const base = plan(context, index)
  const ux = (main.to.x - main.from.x) / main.length, uy = (main.to.y - main.from.y) / main.length
  const across = ring.map((q) => -uy * q.x + ux * q.y), middle = (Math.min(...across) + Math.max(...across)) / 2, half = Math.max(0.5, (Math.max(...across) - Math.min(...across)) / 2)
  const rise = f.faitage ?? Math.min(4, Math.max(2, base.a?.faitage ?? 2.4)), side = (q: P) => -uy * q.x + ux * q.y - middle
  const eaveVisuel = f.hauteur ? base.ground + f.hauteur : base.eave // hauteur IGN conservée tant que la fiche ne donne pas de hauteur reconstituée
  const p = { ...base, eave: eaveVisuel, wall: f.mur[0] as typeof base.wall, roof: f.toit[0], tint: f.mur[1], rise, ux, uy, middle, half, side, top: (q: P) => eaveVisuel + rise * Math.max(0, 1 - Math.abs(side(q)) / half) }
  // volume et toit dans la couche commune (dans l'emprise, contrôlés par test-hd) ; détails dans la couche locale
  const paint = (name: string, draw: () => void, k: number[]) => {
    const before = target.surfaces.get(name)?.colors.length ?? 0
    draw()
    const s = target.surfaces.get(name)!
    for (let i = before; i < s.colors.length; i++) s.colors[i]! *= k[i % 3]!
  }
  const tint = [1, 3, 5].map((i) => (parseInt(f.toit[1].slice(i, i + 2), 16) / 255) ** 2.2)
  const light = f.mur[0] === 'moellon' ? 1.45 : 1.25 // clarté voisine de la rue de Lille
  walls(target, p, sector)
  paint(f.toit[0], () => roof(target, { ...p, random: () => 0 }), tint) // random 0 : teinte blanche de la matière
  const wallTint = new THREE.Color(f.mur[1])
  const eave = eaveVisuel, spacing = f.travees ? main.length / f.travees : 2
  const brisis = f.faitage ? Math.min(3.4, f.faitage * 0.7) : 2.3 // hauteur du brisis raide (ancienne valeur fixe : 2,3 m)
  for (const e of list) {
    const principal = fronts.includes(e), seen = principal || Boolean(f.toutesFaces), add = putter(e) // toutesFaces : travées, volets, niches, socle et garde-corps aussi sur les arêtes latérales ; porte, porche et devanture restent sur la façade principale
    const free = (u: number, y: number) => {
      const q = e.at(u, 0.5)
      return !context.neighbours(q.x, q.y, index).some((id) => (sector.buildings[id]!.base ?? base.ground) + (sector.buildings[id]!.h ?? 6) > y)
    }
    if (!free(e.length / 2, eave - 0.5)) continue
    const mid = e.at(e.length / 2, 0.4), g = heightAt(sector, mid.x, mid.y)
    const high = eave - g, ground = Math.min(3.6, high / (f.niveaux + 1) * 1.15), storey = (high - ground - 0.35) / f.niveaux
    // parement 1 cm devant le volume, dans la lumière neutre de la rue de Lille
    const skin = surfaceOf(mesh, f.mur[0]), bottom = Math.min(g, base.ground) - 1
    const quad = [[0, bottom], [e.length, bottom], [e.length, eave], [0, eave]].map(([u, y]) => [e.at(u!, 0.012), y!, u!] as const)
    for (const i of [0, 1, 2, 0, 2, 3]) { const [q, y, u] = quad[i]!; skin.positions.push(q.x, y, q.y); skin.uvs.push(u, y - base.ground); skin.colors.push(wallTint.r * light * (f.gris ? 0.8 : 1), wallTint.g * light * (f.gris ? 0.92 : 1), wallTint.b * light * (f.gris ? 1.12 : 1)) }
    if (e.length < 1.6) continue
    const n = e === main && f.travees ? f.travees : Math.max(1, Math.round(e.length / spacing)), step = e.length / n
    const w = Math.min(1.15, step * 0.55), wh = Math.min(2.4, storey * 0.68)
    // corniche et gouttière
    add(mesh.boxes, e.length / 2, eave - 0.14, 0.12, e.length, 0.28, 0.24, f.cadre)
    add(mesh.boxes, e.length / 2, eave + 0.05, 0.27, e.length, 0.1, 0.1, '#555c63')
    for (let floor = 0; floor < f.niveaux; floor++) for (let bay = 0; bay < n; bay++) {
      const u = step * (bay + 0.5), low = ground + floor * storey + (storey - wh) * 0.55
      if (wh < 0.6 || !free(u, g + low + wh)) continue
      if (!near) { add(mesh.glass, u, g + low + wh / 2, 0.03, w, wh, 0.03, '#ffffff'); continue }
      if (seen && f.niches?.includes(bay)) { niche(mesh, e, u, g, low, low + wh, w, f.cadre, f.mur[1], f.mur[0]); continue }
      window_(mesh, e, u, g, { w, low, high: low + wh, arch: f.arc, surround: f.cadre, panes: 3 })
      if (f.volets && seen) for (const s of [-1, 1]) add(mesh.boxes, u + s * (w * 0.75 + 0.12), g + low + wh / 2, 0.09, w / 2, wh, 0.05, f.volets)
      if (f.balcons && seen && floor === 0) { // balcon en fer forgé : dalle sur consoles, garde-corps à barreaux et retours latéraux
        const bw = w + 0.7, iron = '#1c1e20'
        add(mesh.boxes, u, g + low - 0.06, 0.32, bw, 0.1, 0.64, '#6e6a62')
        for (const t of [-1, 1]) add(mesh.boxes, u + t * (bw / 2 - 0.2), g + low - 0.4, 0.2, 0.1, 0.5, 0.36, '#6e6a62')
        add(mesh.boxes, u, g + low + 1.0, 0.64, bw, 0.05, 0.04, iron)
        for (let k = -bw / 2 + 0.05; k <= bw / 2 + 0.01; k += 0.14) add(mesh.boxes, u + k, g + low + 0.5, 0.64, 0.02, 1.0, 0.02, iron)
        for (const t of [-1, 1]) { add(mesh.boxes, u + t * (bw / 2 - 0.02), g + low + 1.0, 0.32, 0.04, 0.05, 0.64, iron); add(mesh.boxes, u + t * (bw / 2 - 0.02), g + low + 0.5, 0.32, 0.03, 1.0, 0.03, iron) }
      }
      if (f.gardeCorps && seen) {
        add(mesh.boxes, u, g + low + 0.55, 0.15, w + 0.1, 0.035, 0.03, '#202326')
        for (let k = -w / 2; k <= w / 2 + 0.01; k += w / 6) add(mesh.boxes, u + k, g + low + 0.28, 0.15, 0.02, 0.55, 0.02, '#202326')
      }
    }
    if (!near) continue
    if (f.socle && seen) { // assises de pierre de taille autour des ouvertures du rez-de-chaussée
      for (let bay = 0; bay <= n; bay++) add(mesh.boxes, Math.min(e.length - 0.2, Math.max(0.2, step * bay)), g + ground / 2 - 0.1, 0.04, Math.max(0.25, step - w - 0.15), ground, 0.08, f.socle)
      add(mesh.boxes, e.length / 2, g + ground - 0.25, 0.05, e.length, 0.4, 0.1, f.socle)
    }
    for (let bay = 0; bay < n; bay++) {
      const u = step * (bay + 0.5), h = Math.min(2.5, ground - 0.5)
      if (!free(u, g + 1.5)) continue
      if (principal && bay === f.porche && f.portail) porcheCintre(mesh, e, u, g, Math.min(2.6, step * 0.9), h, f.cadre, f.bois ?? '#9a9ea0')
      else if (principal && bay === f.porte && f.portail) portailFronton(mesh, e, u, g, Math.min(2.4, h), f.cadre, f.bois ?? '#9a9ea0')
      else if (principal && bay === f.porche) { // porte cochère cintrée
        const width = Math.min(2.4, step * 0.85)
        add(mesh.boxes, u, g + h / 2, 0.05, width, h, 0.08, f.bois ?? '#3a332c')
        for (const s of [-1, 1]) add(mesh.boxes, u + s * (width / 2 + 0.14), g + h / 2, 0.1, 0.28, h, 0.2, f.cadre)
        add(mesh.boxes, u, g + h + 0.16, 0.1, width + 0.56, 0.32, 0.2, f.cadre)
      } else if (principal && bay === f.porte && (!f.auvent || e === main)) { // avec auvent : la porte n'existe que sur la façade principale (la photo ne la montre qu'une fois)
        add(mesh.boxes, u, g + h / 2, 0.04, 1.05, h, 0.07, f.bois ?? '#4a2f22')
        for (const s of [-0.65, 0.65]) add(mesh.boxes, u + s, g + h / 2, 0.08, 0.2, h, 0.16, f.cadre)
        add(mesh.boxes, u, g + h + 0.12, 0.1, 1.6, 0.24, 0.2, f.cadre)
        add(mesh.boxes, u, g + 0.06, 0.22, 1.3, 0.16, 0.4, '#8d8678')
        if (f.auvent && e === main) { // auvent métallique sur deux consoles de pierre
          for (const t of [-0.8, 0.8]) add(mesh.boxes, u + t, g + h + 0.35, 0.3, 0.12, 0.5, 0.5, f.cadre)
          add(mesh.boxes, u, g + h + 0.64, 0.5, 2.1, 0.07, 1.0, '#3b4146')
          add(mesh.boxes, u, g + h + 0.7, 0.98, 2.1, 0.14, 0.04, '#3b4146')
          add(mesh.glass, u, g + h + 0.6, 0.5, 1.9, 0.02, 0.9, '#ffffff')
        }
      } else if (principal && f.rideau && (!f.rideauTravees || f.rideauTravees.includes(bay))) { // rideau métallique baissé (lames horizontales) ou porte de garage blanche (lames verticales ou panneaux) dans un encadrement de pierre
        const style = f.rideauStyle ?? 'lames', width = Math.min(step - 0.5, style === 'lames' ? 3.4 : 3.0), line = style === 'lames' ? '#3a3d40' : shade_(f.rideau, 0.74)
        add(mesh.boxes, u, g + h / 2, 0.05, width, h, 0.06, f.rideau)
        if (style === 'lames') for (let y = 0.1; y < h; y += 0.12) add(mesh.boxes, u, g + y, 0.085, width, 0.025, 0.03, line)
        else if (style === 'vertical') for (let x = -width / 2 + 0.2; x < width / 2 - 0.05; x += 0.2) add(mesh.boxes, u + x, g + h / 2, 0.085, 0.022, h - 0.06, 0.03, line)
        else { // panneaux carrés d'une porte sectionnelle : 4 rangées, joints verticaux tous les 0,55 m, cadre de la porte
          for (let k = 1; k < 4; k++) add(mesh.boxes, u, g + h * k / 4, 0.085, width - 0.1, 0.03, 0.03, line)
          for (let x = -width / 2 + 0.55; x < width / 2 - 0.2; x += 0.55) add(mesh.boxes, u + x, g + h / 2, 0.085, 0.025, h - 0.06, 0.03, line)
        }
        for (const t of [-1, 1]) add(mesh.boxes, u + t * (width / 2 + 0.12), g + h / 2, 0.08, 0.24, h, 0.14, f.cadre)
        if (f.rideauArc) { // arc surbaissé de pierre : le vantail monte dans l'arc, mêmes planches (photo 394)
          arche(mesh, e, u, g + h, width / 2, 0.45, 0.3, f.cadre, shade_(f.rideau, 1.5), 'enduit_vieux', 0.075)
          if (style === 'vertical') for (let x = -width / 2 + 0.2; x < width / 2 - 0.05; x += 0.2) { const top = 0.45 * Math.sqrt(Math.max(0, 1 - (2 * x / width) ** 2)) - 0.03; if (top > 0.05) add(mesh.boxes, u + x, g + h + top / 2, 0.085, 0.022, top, 0.03, line) }
        } else add(mesh.boxes, u, g + h + 0.15, 0.1, width + 0.5, 0.3, 0.16, f.cadre)
        if (style === 'lames') add(mesh.boxes, u, g + h + 0.4, 0.12, width, 0.4, 0.1, '#1d1f21') // caisson du rideau
      } else if (principal && f.devanture) devanture(mesh, e, u, g, step, h, f.devanture, bay === f.devanture.porte)
      else if (principal && f.vitrine) {
        const width = step - 0.3
        add(mesh.glass, u, g + 0.5 + (h - 0.5) / 2, 0.03, width, h - 0.5, 0.03, '#ffffff')
        add(mesh.boxes, u, g + 0.25, 0.05, width, 0.5, 0.1, f.vitrine)
        for (const s of [-width / 2, width / 2]) add(mesh.boxes, u + s, g + h / 2, 0.06, 0.16, h, 0.12, f.vitrine)
        add(mesh.boxes, u, g + h + 0.25, 0.07, step, 0.5, 0.12, f.vitrine)
      } else if (principal && f.nichesRez?.includes(bay)) niche(mesh, e, u, g, 0.8, h, Math.min(step - 0.9, 1.4), f.cadre, f.mur[1], f.mur[0]) // niche aveugle en arc au rez (photo 845)
      else {
        window_(mesh, e, u, g, { w, low: 0.9, high: h, arch: f.arc, surround: f.cadre, panes: 3 })
        if (f.voletsBas && seen && f.voletsBasOuverts) for (const s of [-1, 1]) add(mesh.boxes, u + s * (w * 0.75 + 0.12), g + (0.9 + h) / 2, 0.09, w / 2, h - 0.9, 0.05, f.voletsBas) // volets ouverts contre le mur
        else if (f.voletsBas && seen) for (const s of [-1, 1]) add(mesh.boxes, u + s * w / 4, g + (0.9 + h) / 2, 0.11, w / 2 - 0.02, h - 0.9, 0.04, f.voletsBas)
      }
    }
    if (f.soubassement !== '') add(mesh.boxes, e.length / 2, g + 0.2, 0.05, e.length, 0.7, 0.1, f.soubassement ?? '#98917f') // soubassement ('' = aucun : devant des portes de garage il masquerait le bas des portes)
    if (f.bandeaux) for (let floor = 0; floor < f.niveaux; floor++) add(mesh.boxes, e.length / 2, g + ground + floor * storey, 0.07, e.length, 0.18, 0.14, f.bandeaux)
    if (f.rayures && seen) for (let y = ground + 0.35; y < high - 0.5; y += 0.62) add(mesh.boxes, e.length / 2, g + y, 0.025, e.length, 0.13, 0.015, f.rayures)
    if (f.chaines && seen) for (const end of [0, 1]) for (let y = 0.8, k = 0; y < high - 0.5; y += 0.44, k++) {
      const width = k % 2 ? 0.4 : 0.62
      add(mesh.boxes, end ? e.length - width / 2 : width / 2, g + y, 0.05, width, 0.4, 0.1, f.chaines)
    }
    if (e !== main) {
      if (f.lucarnesCotes && seen && e.length >= 3.6) { // façade de côté : brisis raccourci de 1,2 m à chaque bout pour ne pas croiser celui de la façade principale
        const slope = surfaceOf(mesh, f.toit[0]), tone = tint.map((c) => c * 0.9), u0 = 1.2, span = e.length - 2.4, count = Math.max(1, Math.round(span / 2.2))
        const q = [[u0, 0, 0.1], [u0 + span, 0, 0.1], [u0 + span, brisis, -1.2], [u0, brisis, -1.2]].map(([u, y, out]) => [e.at(u!, out!), eave + y!, u!] as const)
        for (const i of [0, 1, 2, 0, 2, 3]) { const [v, y, u] = q[i]!; slope.positions.push(v.x, y, v.y); slope.uvs.push(u, y * 1.2); slope.colors.push(tone[0]!, tone[1]!, tone[2]!) }
        for (let k = 0; k < count; k++) dormer(mesh, e, u0 + span * (k + 0.5) / count, eave + 0.05, f.cadre)
      }
      continue
    }
    if (seen && f.store) { // store de boutique : pan incliné rendu par 4 marches et lambrequin (couleur et position d'après photo)
      const { couleur, de, a, haut = 3.1, saillie = 1.1 } = f.store, w = Math.min(a, e.length - 0.05) - de
      for (let k = 0; k < 4; k++) add(mesh.boxes, de + w / 2, g + haut - 0.14 * k, 0.1 + saillie * (k + 0.5) / 4, w, 0.06, saillie / 4 + 0.02, couleur)
      add(mesh.boxes, de + w / 2, g + haut - 0.62, 0.1 + saillie, w, 0.2, 0.04, couleur)
    }
    if (seen && f.lanternes) for (const [u, y] of f.lanternes) lantern(mesh, e, u, g + y)
    if (f.fronton) { // pilastres entre les travées centrales et fronton triangulaire
      for (let k = 1; k < n; k++) add(mesh.boxes, step * k, g + (ground + high - 0.7) / 2, 0.14, 0.55, high - ground - 0.7, 0.2, f.cadre)
      add(mesh.boxes, e.length / 2, eave - 0.6, 0.12, e.length, 0.5, 0.22, f.cadre)
      const width = step * 3
      for (let k = 0; k < 8; k++) add(mesh.boxes, e.length / 2, eave + 0.2 + k * 0.22, 0.1, width * (1 - k / 8), 0.22, 0.24, f.cadre)
    }
    if (f.lucarnes) { // brisis raide devant le toit : les lucarnes ne flottent pas
      const slope = surfaceOf(mesh, f.toit[0]), tone = tint.map((c) => c * 0.9)
      const q = [[0, 0, 0.1], [e.length, 0, 0.1], [e.length, brisis, -1.2], [0, brisis, -1.2]].map(([u, y, out]) => [e.at(u!, out!), eave + y!, u!] as const)
      for (const i of [0, 1, 2, 0, 2, 3]) { const [v, y, u] = q[i]!; slope.positions.push(v.x, y, v.y); slope.uvs.push(u, y * 1.2); slope.colors.push(tone[0]!, tone[1]!, tone[2]!) }
    }
    for (let k = 0; k < (f.lucarnes ?? 0); k++) dormer(mesh, e, e.length * (k + 0.5) / f.lucarnes!, eave + 0.05, f.cadre)
  }
  if (f.cheminees) for (const t of [0.04, 0.96]) {
    const q = main.at(main.length * t, -Math.min(3, half))
    chimney(mesh, q.x, p.top(q) - 0.4, q.y, main.angle)
  }
}
