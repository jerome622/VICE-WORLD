// Collisions vues de dessus, partagées par la voiture, le joueur, les piétons et la circulation.
// Obstacles fixes : poteaux ronds et boîtes alignées. Véhicules : boîtes orientées.
type Point = { x: number; z: number }
type Solid = { x: number; z: number; hx: number; hz: number; r: number } // r > 0 : rond, sinon boîte
export type CarBox = { x: number; z: number; heading: number; hw: number; hl: number }
const CELL = 8

export class SolidGrid {
  private readonly cells = new Map<string, Solid[]>()

  circle(x: number, z: number, r: number) { this.add({ x, z, hx: r, hz: r, r }) }
  box(x: number, z: number, hx: number, hz: number) { this.add({ x, z, hx, hz, r: 0 }) }

  private add(solid: Solid) {
    for (let i = Math.floor((solid.x - solid.hx) / CELL); i <= Math.floor((solid.x + solid.hx) / CELL); i++) {
      for (let j = Math.floor((solid.z - solid.hz) / CELL); j <= Math.floor((solid.z + solid.hz) / CELL); j++) {
        const key = `${i},${j}`
        const list = this.cells.get(key)
        if (list) list.push(solid)
        else this.cells.set(key, [solid])
      }
    }
  }

  // Obstacles des cases touchant le carré demandé (un grand obstacle peut revenir deux fois, sans effet).
  near(x: number, z: number, reach: number, out: Solid[] = []) {
    for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
      for (let j = Math.floor((z - reach) / CELL); j <= Math.floor((z + reach) / CELL); j++) {
        const list = this.cells.get(`${i},${j}`)
        if (list) out.push(...list)
      }
    }
    return out
  }
}

// Repère local d'une voiture : x vers sa droite, z vers son arrière.
const toLocal = (car: CarBox, x: number, z: number) => {
  const c = Math.cos(car.heading), s = Math.sin(car.heading), dx = x - car.x, dz = z - car.z
  return { x: dx * c - dz * s, z: dx * s + dz * c }
}

export function carHitsSolid(car: CarBox, s: Solid) {
  if (s.r) {
    const p = toLocal(car, s.x, s.z)
    return Math.hypot(Math.max(Math.abs(p.x) - car.hw, 0), Math.max(Math.abs(p.z) - car.hl, 0)) < s.r
  }
  const c = Math.cos(car.heading), n = Math.sin(car.heading), dx = s.x - car.x, dz = s.z - car.z
  // axes séparateurs : ceux du monde puis ceux de la voiture
  return [[1, 0], [0, 1], [c, -n], [n, c]].every(([ax, az]) =>
    Math.abs(dx * ax! + dz * az!) < car.hw * Math.abs(ax! * c - az! * n) + car.hl * Math.abs(ax! * n + az! * c) + s.hx * Math.abs(ax!) + s.hz * Math.abs(az!))
}

export function carHitsCar(a: CarBox, b: CarBox) {
  const axes = (car: CarBox) => [[Math.cos(car.heading), -Math.sin(car.heading)], [Math.sin(car.heading), Math.cos(car.heading)]] as const
  const [ar, ab] = axes(a), [br, bb] = axes(b)
  return [ar, ab, br, bb].every(([x, z]) => Math.abs((b.x - a.x) * x + (b.z - a.z) * z) <
    a.hw * Math.abs(ar[0] * x + ar[1] * z) + a.hl * Math.abs(ab[0] * x + ab[1] * z) +
    b.hw * Math.abs(br[0] * x + br[1] * z) + b.hl * Math.abs(bb[0] * x + bb[1] * z))
}

// Boîte arrondie centrée en (x, z), demi-tailles hx/hz, arrondi r.
function pushOut(p: Point, radius: number, x: number, z: number, hx: number, hz: number, r = 0) {
  const dx = p.x - x, dz = p.z - z
  const ex = dx - Math.max(-hx, Math.min(hx, dx)), ez = dz - Math.max(-hz, Math.min(hz, dz))
  const distance = Math.hypot(ex, ez), reach = radius + r
  if (distance >= reach) return
  if (distance > 1e-6) {
    p.x += ex / distance * (reach - distance)
    p.z += ez / distance * (reach - distance)
  } else if (hx - Math.abs(dx) < hz - Math.abs(dz)) p.x = x + (dx < 0 ? -1 : 1) * (hx + reach)
  else p.z = z + (dz < 0 ? -1 : 1) * (hz + reach)
}

export function pushOutOfCar(p: Point, radius: number, car: CarBox) {
  const local = toLocal(car, p.x, p.z)
  const before = { x: local.x, z: local.z }
  pushOut(local, radius, 0, 0, car.hw, car.hl)
  if (local.x === before.x && local.z === before.z) return
  const c = Math.cos(car.heading), s = Math.sin(car.heading)
  p.x = car.x + local.x * c + local.z * s
  p.z = car.z - local.x * s + local.z * c
}

const contains = (s: Solid, p: Point) => s.r ? Math.hypot(p.x - s.x, p.z - s.z) < s.r : Math.abs(p.x - s.x) < s.hx && Math.abs(p.z - s.z) < s.hz

export class CollisionWorld {
  extra: SolidGrid | null = null // bâtiments OSM, présents seulement en mode OSM
  baseActive = true // faux en mode OSM : le quartier d'origine est masqué
  private readonly base: SolidGrid
  private readonly traffic: () => CarBox[]

  constructor(base: SolidGrid, traffic: () => CarBox[] = () => []) {
    this.base = base
    this.traffic = traffic
  }

  private near(x: number, z: number, reach: number) {
    const out = this.baseActive ? this.base.near(x, z, reach) : []
    return this.extra ? this.extra.near(x, z, reach, out) : out
  }

  // Vrai si la voiture ne peut pas prendre la pose `next`. Un obstacle déjà chevauché en partant
  // (changement de mode, apparition) laisse passer tant qu'on s'en éloigne : jamais de blocage définitif.
  carBlocked(next: CarBox, from: CarBox) {
    const away = (x: number, z: number) => Math.hypot(next.x - x, next.z - z) > Math.hypot(from.x - x, from.z - z)
    const reach = Math.hypot(next.hw, next.hl)
    return this.near(next.x, next.z, reach).some((s) => carHitsSolid(next, s) && !(carHitsSolid(from, s) && away(s.x, s.z)))
      || this.traffic().some((t) => carHitsCar(next, t) && !(carHitsCar(from, t) && away(t.x, t.z)))
  }

  circleBlocked(x: number, z: number, radius: number, cars: CarBox[] = []) {
    const hit = (s: Solid) => Math.hypot(Math.max(Math.abs(x - s.x) - (s.r ? 0 : s.hx), 0), Math.max(Math.abs(z - s.z) - (s.r ? 0 : s.hz), 0)) < radius + s.r
    return this.near(x, z, radius).some(hit) || [...cars, ...this.traffic()].some((car) => {
      const p = toLocal(car, x, z)
      return Math.hypot(Math.max(Math.abs(p.x) - car.hw, 0), Math.max(Math.abs(p.z) - car.hl, 0)) < radius
    })
  }

  // Déplace un marcheur de `from` vers `to` par petits pas ; modifie `to` (il glisse le long des obstacles).
  walk(from: Point, to: Point, radius: number, cars: CarBox[] = []) {
    const dx = to.x - from.x, dz = to.z - from.z
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
    const solids = this.near((from.x + to.x) / 2, (from.z + to.z) / 2, Math.hypot(dx, dz) / 2 + radius + 0.5).filter((s) => !contains(s, from))
    const vehicles = [...cars, ...this.traffic()]
    const p = { x: from.x, z: from.z }
    for (let i = 0; i < steps; i++) {
      p.x += dx / steps
      p.z += dz / steps
      for (let pass = 0; pass < 2; pass++) { // deux passes pour les coins
        for (const s of solids) pushOut(p, radius, s.x, s.z, s.r ? 0 : s.hx, s.r ? 0 : s.hz, s.r)
        for (const car of vehicles) pushOutOfCar(p, radius, car)
      }
    }
    to.x = p.x
    to.z = p.z
  }
}
