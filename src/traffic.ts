import * as THREE from 'three'
import { ROAD_X as X_ROADS, ROAD_Z as Z_ROADS, hasRoadEdge } from './road-network'
import type { CarBox } from './collision'
import { carHitsCar } from './collision'
import { CAR_SPECS, carPaint, partMeshes, staticCar, type CarStyle } from './car-model'

export const TRAFFIC = { cars: 8, pedestrians: 12, greenSeconds: 14, amberSeconds: 3 } as const
const clamp = THREE.MathUtils.clamp

type Axis = 'x' | 'z'
type RoutePoint = { x: number; z: number; yaw: number; signalAxis?: Axis }
type CarAgent = { root: THREE.Group; progress: number; speed: number; length: number; width: number; route: RoutePoint[]; routeLength: number; waited: number; swerve: number; offset: number }
export type Blocker = { x: number; z: number; r: number }
type LightSet = { red: THREE.Mesh; amber: THREE.Mesh; green: THREE.Mesh }

// Pick a closed route through the actual 5 by 4 intersection graph, then sample it per metre.
function makeRoute(index: number) {
  type State = { x: number; z: number; heading: number }
  const dirs = [{ x: 1, z: 0 }, { x: 0, z: 1 }, { x: -1, z: 0 }, { x: 0, z: -1 }]
  const states: State[] = []
  const seen = new Map<string, number>()
  let state: State = { x: index % X_ROADS.length, z: Math.floor(index / 2) % Z_ROADS.length, heading: index % 4 }
  while (true) {
    const key = `${state.x},${state.z},${state.heading}`
    const cycleStart = seen.get(key)
    if (cycleStart !== undefined) {
      states.splice(0, cycleStart)
      break
    }
    seen.set(key, states.length)
    states.push(state)
    const choices = [state.heading, (state.heading + 1) % 4, (state.heading + 3) % 4].filter((heading) => {
      const d = dirs[heading]!
      const x = state.x + d.x, z = state.z + d.z
      return x >= 0 && x < X_ROADS.length && z >= 0 && z < Z_ROADS.length && hasRoadEdge(state.x, state.z, x, z)
    })
    const choice = choices[(index * 17 + state.x * 11 + state.z * 7 + state.heading * 5) % choices.length]!
    const d = dirs[choice]!
    state = { x: state.x + d.x, z: state.z + d.z, heading: choice }
  }

  const points: RoutePoint[] = []
  const addPoint = (x: number, z: number, yaw: number, signalAxis?: Axis) => {
    points.push({
      x: x + Math.cos(yaw) * 3.2,
      z: z - Math.sin(yaw) * 3.2,
      yaw,
      ...(signalAxis ? { signalAxis } : {}),
    })
  }

  for (let i = 0; i < states.length; i++) {
    const current = states[i]!
    const next = states[(i + 1) % states.length]!
    const incoming = dirs[current.heading]!
    const outgoing = dirs[next.heading]!
    const x = X_ROADS[current.x]!, z = Z_ROADS[current.z]!
    const startX = x - incoming.x * 7, startZ = z - incoming.z * 7
    const endX = x + outgoing.x * 7, endZ = z + outgoing.z * 7

    // A quadratic corner keeps straight movements straight and rounds left/right turns.
    for (let n = 1; n <= 12; n++) {
      const t = n / 12, u = 1 - t
      const px = u * u * startX + 2 * u * t * x + t * t * endX
      const pz = u * u * startZ + 2 * u * t * z + t * t * endZ
      const dx = 2 * u * (x - startX) + 2 * t * (endX - x)
      const dz = 2 * u * (z - startZ) + 2 * t * (endZ - z)
      addPoint(px, pz, Math.atan2(-dx, -dz))
    }

    const nextX = X_ROADS[next.x]! - outgoing.x * 7
    const nextZ = Z_ROADS[next.z]! - outgoing.z * 7
    const lineDx = nextX - endX, lineDz = nextZ - endZ
    const count = Math.max(1, Math.ceil(Math.hypot(lineDx, lineDz)))
    const yaw = Math.atan2(-lineDx, -lineDz)
    const signalAxis: Axis = next.heading % 2 === 0 ? 'x' : 'z'
    for (let n = 1; n <= count; n++) {
      const t = n / count
      addPoint(endX + lineDx * t, endZ + lineDz * t, yaw, n === count ? signalAxis : undefined)
    }
  }
  return points
}

export class TrafficSimulation {
  private readonly cars: CarAgent[] = []
  private readonly lights: Array<{ axis: Axis; set: LightSet }> = []
  private elapsed = 0
  private accumulator = 0
  private active = true
  private readonly speedLimit = 10.5

  private readonly scene: THREE.Scene
  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.buildLights()
    this.buildCars()
  }

  private blockers: Blocker[] = []
  private playerCar: CarBox | null = null

  private box(car: CarAgent): CarBox {
    return { x: car.root.position.x, z: car.root.position.z, heading: car.root.rotation.y, hw: car.width / 2, hl: car.length / 2 }
  }

  boxes(): CarBox[] { return this.active ? this.cars.map((car) => this.box(car)) : [] }

  update(dt: number, blockers: Blocker[] = [], playerCar: CarBox | null = null) {
    this.blockers = blockers
    this.playerCar = playerCar
    if (!this.active) { this.accumulator = 0; return }
    this.accumulator += Math.min(dt, 0.1)
    const step = 1 / 60
    let n = 0
    while (this.accumulator >= step && n++ < 6) {
      this.fixedUpdate(step)
      this.accumulator -= step
    }
  }

  setVisible(visible: boolean) {
    this.active = visible
    this.cars.forEach((car) => { car.root.visible = visible })
    this.lights.forEach((light) => { light.set.red.parent!.visible = visible })
  }

  dispose() {
    for (const car of this.cars) this.scene.remove(car.root)
    for (const light of this.lights) {
      this.scene.remove(light.set.red.parent!)
    }
  }

  private phase() {
    const green = TRAFFIC.greenSeconds
    const amber = TRAFFIC.amberSeconds
    const period = 2 * (green + amber)
    const t = this.elapsed % period
    if (t < green) return { axis: 'z' as Axis, state: 'green' as const, remaining: green - t }
    if (t < green + amber) return { axis: 'z' as Axis, state: 'amber' as const, remaining: green + amber - t }
    if (t < 2 * green + amber) return { axis: 'x' as Axis, state: 'green' as const, remaining: 2 * green + amber - t }
    return { axis: 'x' as Axis, state: 'amber' as const, remaining: period - t }
  }

  private buildLights() {
    const poleMat = new THREE.MeshStandardMaterial({ color: '#344548', roughness: 0.46, metalness: 0.45 })
    for (const x of X_ROADS) for (const z of Z_ROADS) for (const axis of ['z', 'x'] as const) {
      const group = new THREE.Group()
      const off = (color: string) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.04, roughness: 0.4 })
      const mats = { red: off('#d65043'), amber: off('#e5b448'), green: off('#52a56b') }
      group.position.set(x + 9.5, 0, z + 9.5)
      if (axis === 'x') group.rotation.y = Math.PI / 2
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.4, 8), poleMat)
      pole.position.y = 2.7
      group.add(pole)
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.4), poleMat)
      housing.position.set(0.25, 4.95, 0.25)
      group.add(housing)
      const set = {} as LightSet
      for (const [i, key] of (['red', 'amber', 'green'] as const).entries()) {
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mats[key])
        lens.position.set(0.48, 5.34 - i * 0.38, 0.48)
        group.add(lens)
        set[key] = lens
      }
      group.traverse(o => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true } })
      this.scene.add(group)
      this.lights.push({ axis, set })
    }
  }  private buildCars() {
    const colors = ['#b3121b', '#14468c', '#e2a212', '#e9e9e6', '#17191d', '#8c9399', '#c2521f', '#1f6b4a']
    const styles: CarStyle[] = ['compact', 'sedan', 'wagon', 'suv', 'van', 'sport', 'sedan2', 'sedan3', 'compact2', 'compact3', 'suv2', 'suv3', 'suv4']
    for (let i = 0; i < TRAFFIC.cars; i++) {
      const style = styles[i % styles.length]!
      const root = new THREE.Group()
      root.add(...partMeshes(staticCar(style), carPaint(colors[i % colors.length]!)))
      this.scene.add(root)
      const route = makeRoute(i)
      const start = Math.floor((i * route.length / TRAFFIC.cars) % route.length)
      this.cars.push({ root, progress: start, speed: 0, length: CAR_SPECS[style].length, width: CAR_SPECS[style].width, waited: 0, swerve: 0, offset: 0, route, routeLength: route.length })
    }
  }

  private fixedUpdate(dt: number) {
    this.elapsed += dt
    const phase = this.phase()
    for (const light of this.lights) {
      const state = phase.axis === light.axis ? phase.state : 'red'
      for (const key of ['red', 'amber', 'green'] as const) {
        const mat = light.set[key].material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = state === key ? 1.8 : 0.035
      }
    }

    // Decide speeds from a shared snapshot so update order cannot let a follower catch its leader.
    const targets = this.cars.map((car) => {
      const pathLength = car.routeLength
      let target = this.speedLimit
      for (const other of this.cars) {
        if (other === car) continue
        const dx = other.root.position.x - car.root.position.x
        const dz = other.root.position.z - car.root.position.z
        const forwardX = -Math.sin(car.root.rotation.y), forwardZ = -Math.cos(car.root.rotation.y)
        const otherForwardX = -Math.sin(other.root.rotation.y), otherForwardZ = -Math.cos(other.root.rotation.y)
        if (forwardX * otherForwardX + forwardZ * otherForwardZ < 0.9) continue
        const gap = dx * forwardX + dz * forwardZ - (car.length + other.length) * 0.5
        const lateral = Math.abs(dx * forwardZ - dz * forwardX)
        if (gap > 0 && gap < 14 && lateral < 2.8) {
          const safeSpeed = Math.max(0, (gap - 3) * 0.7)
          target = Math.min(target, Math.min(other.speed, safeSpeed))
        }
      }

      // Enter curves more slowly; the sampled heading changes smoothly through each corner.
      for (let offset = 1; offset <= 10; offset++) {
        const a = car.route[(Math.floor(car.progress + offset) % pathLength)]!
        const b = car.route[(Math.floor(car.progress + offset + 1) % pathLength)]!
        const bend = Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)))
        if (bend > 0.025) target = Math.min(target, 5.2)
      }

      for (let offset = 1; offset < 16; offset++) {
        const point = car.route[(Math.floor(car.progress + offset) % pathLength)]!
        if (!point.signalAxis) continue
        const mustStop = phase.axis !== point.signalAxis || (phase.state === 'amber' && offset > car.speed * car.speed / 12 + 2)
        if (mustStop) target = Math.min(target, Math.sqrt(8 * Math.max(0, offset - 1)))
        break
      }
      // joueur, piétons et voiture du joueur dans le couloir devant
      const heading = car.root.rotation.y, fx = -Math.sin(heading), fz = -Math.cos(heading)
      const ahead = (x: number, z: number, r: number) => {
        const dx = x - car.root.position.x, dz = z - car.root.position.z
        const gap = dx * fx + dz * fz - car.length / 2 - r
        return gap > -r && gap < 12 && Math.abs(dx * fz - dz * fx) < car.width / 2 + r ? gap : Infinity
      }
      let nearest = Infinity
      for (const b of this.blockers) nearest = Math.min(nearest, ahead(b.x, b.z, b.r))
      const player = this.playerCar
      const toPlayer = player ? ahead(player.x, player.z, player.hl) : Infinity
      // bloquée 3 s par la voiture arrêtée du joueur : elle se déporte sur sa gauche pour passer
      car.waited = toPlayer < 5 && car.speed < 0.5 ? car.waited + dt : 0
      const alongside = player && Math.hypot(player.x - car.root.position.x, player.z - car.root.position.z) < 11
      if (car.waited > 3) car.swerve = 2.7
      else if (!alongside) car.swerve = 0
      if (car.swerve === 0) nearest = Math.min(nearest, toPlayer)
      if (nearest < Infinity) target = Math.min(target, Math.max(0, (nearest - 1.5) * 1.5))
      return nearest < 0.8 ? -1 : target // -1 : arrêt immédiat
    })

    this.cars.forEach((car, index) => {
      const target = Math.max(0, targets[index]!)
      if (targets[index]! < 0) car.speed = 0
      const before = { progress: car.progress, x: car.root.position.x, z: car.root.position.z, yaw: car.root.rotation.y, offset: car.offset }
      car.offset += clamp(car.swerve - car.offset, -1.4 * dt, 1.4 * dt)
      const acceleration = target < car.speed ? 16 : 5
      car.speed += clamp(target - car.speed, -16 * dt, acceleration * dt)
      if (car.speed < 0.025) car.speed = 0
      // elle se déporte au pas avant de dépasser, pour ne pas toucher l'arrière de la voiture
      if (car.swerve > 0 && car.offset < 2.4) car.speed = Math.min(car.speed, 0.4)
      const pathLength = car.routeLength
      car.progress = (car.progress + car.speed * dt + pathLength) % pathLength
      const current = car.route[Math.floor(car.progress)]!
      const next = car.route[(Math.floor(car.progress) + 1) % pathLength]!
      const t = car.progress % 1
      car.root.position.set(THREE.MathUtils.lerp(current.x, next.x, t), 0, THREE.MathUtils.lerp(current.z, next.z, t))
      const deltaYaw = Math.atan2(Math.sin(next.yaw - current.yaw), Math.cos(next.yaw - current.yaw))
      car.root.rotation.y = current.yaw + deltaYaw * t
      car.root.position.x -= Math.cos(car.root.rotation.y) * car.offset
      car.root.position.z += Math.sin(car.root.rotation.y) * car.offset
      // jamais à travers la voiture du joueur
      if (this.playerCar && carHitsCar(this.box(car), this.playerCar)) {
        const away = Math.hypot(car.root.position.x - this.playerCar.x, car.root.position.z - this.playerCar.z) > Math.hypot(before.x - this.playerCar.x, before.z - this.playerCar.z)
        if (!away) {
          car.progress = before.progress
          car.offset = before.offset
          car.speed = 0
          car.root.position.set(before.x, 0, before.z)
          car.root.rotation.y = before.yaw
        }
      }
    })
  }
}




