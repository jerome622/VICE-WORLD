import * as THREE from 'three'
import { SIDEWALK_GRAPH } from './road-network'
import { Character, PEDESTRIAN_AVATARS } from './characters'
import type { CarBox, CollisionWorld } from './collision'

export const PEDESTRIANS = { count: 12, speed: 1.15, radius: 0.35 } as const
type Point = [number, number]
type Walker = { root: THREE.Group; character: Character; from: Point; to: Point; direction: 1 | -1; pause: number; moving: boolean; side: 1 | -1; best: number; stuck: number }

// Écarts essayés autour du cap voulu, du plus petit au plus grand.
const ANGLES = [0, 0.4, 0.8, 1.2, 1.6, 2.2]

function makeSidewalkRoutes(): Array<[Point, Point]> {
  return SIDEWALK_GRAPH.edges.map(({ from, to }) => [[from.x, from.z], [to.x, to.z]])
}

export class PedestrianSimulation {
  private readonly walkers: Walker[] = []
  private accumulator = 0
  private active = true
  private readonly scene: THREE.Scene
  private readonly world: CollisionWorld

  constructor(scene: THREE.Scene, world: CollisionWorld) {
    this.scene = scene
    this.world = world
    const routes = makeSidewalkRoutes()
    for (let i = 0; i < PEDESTRIANS.count; i++) {
      const root = new THREE.Group()
      const character = new Character(root, PEDESTRIAN_AVATARS[i % PEDESTRIAN_AVATARS.length]!)
      const [from, to] = routes[(i * 5) % routes.length]!
      const progress = (i * 0.173) % 1
      root.position.set(from[0] + (to[0] - from[0]) * progress, 0.056, from[1] + (to[1] - from[1]) * progress)
      this.scene.add(root)
      this.walkers.push({ root, character, from, to, direction: i % 2 ? -1 : 1, pause: 0, moving: true, side: i % 2 ? 1 : -1, best: 0, stuck: 0 })
    }
  }

  update(dt: number, viewer: THREE.Vector3, cars: CarBox[] = [], player: { x: number; z: number } | null = null) {
    if (!this.active) { this.accumulator = 0; return }
    this.accumulator += Math.min(dt, 0.1)
    const step = 1 / 30 // 30 décisions par seconde suffisent pour des marcheurs
    let steps = 0
    while (this.accumulator >= step && steps++ < 4) {
      this.accumulator -= step
      for (const w of this.walkers) this.advance(w, step, cars, player)
    }
    // détail selon la distance : ombres jusqu'à 35 m, rien au-delà de 120 m
    for (const w of this.walkers) {
      const distance = w.root.position.distanceTo(viewer)
      w.root.visible = distance < 120
      if (!w.root.visible) continue
      w.character.setShadows(distance < 35)
      w.character.animate(w.moving ? 'walk' : 'idle', w.moving ? PEDESTRIANS.speed / 1.4 : 1, dt)
    }
  }

  private advance(w: Walker, dt: number, cars: CarBox[], player: { x: number; z: number } | null) {
    w.moving = false
    if (w.pause > 0) { w.pause -= dt; return }
    const position = w.root.position
    const dx = w.to[0] - w.from[0], dz = w.to[1] - w.from[1]
    const length = Math.hypot(dx, dz)
    // avancement le long du trottoir, même pendant un détour
    const along = ((position.x - w.from[0]) * dx + (position.z - w.from[1]) * dz) / length
    const done = w.direction > 0 ? along : length - along
    if (done > length - 1.2) { this.turnBack(w, 2 + Math.random() * 5); return }
    // coincé : aucun progrès depuis 6 s
    if (done > w.best + 0.3) { w.best = done; w.stuck = 0 } else if ((w.stuck += dt) > 6) { this.turnBack(w, 0); return }

    // vise un point 3 m devant, sur la droite du trottoir
    const t = THREE.MathUtils.clamp(along + 3 * w.direction, 0, length) / length
    const lane = 0.45 * w.direction / length
    const wanted = Math.atan2(w.from[1] + dz * t + dx * lane - position.z, w.from[0] + dx * t - dz * lane - position.x)

    const free = (angle: number) => [0.5, 1, 1.7].every((reach) => {
      const x = position.x + Math.cos(angle) * reach, z = position.z + Math.sin(angle) * reach
      const crowd = (q: { x: number; z: number }) => Math.hypot(q.x - x, q.z - z) < 0.7 && Math.hypot(q.x - x, q.z - z) < Math.hypot(q.x - position.x, q.z - position.z)
      return !this.world.circleBlocked(x, z, PEDESTRIANS.radius, cars)
        && !(player && crowd(player))
        && !this.walkers.some((other) => other !== w && crowd(other.root.position))
    })
    let heading: number | undefined
    for (const offset of ANGLES) {
      // même côté d'abord, pour ne pas hésiter devant un obstacle centré
      heading = [wanted + offset * w.side, wanted - offset * w.side].find(free)
      if (heading !== undefined) {
        if (offset && heading === wanted - offset * w.side) w.side = -w.side as 1 | -1
        break
      }
    }
    if (heading === undefined) return // tout est bouché : on attend

    const next = { x: position.x + Math.cos(heading) * PEDESTRIANS.speed * dt, z: position.z + Math.sin(heading) * PEDESTRIANS.speed * dt }
    this.world.walk(position, next, PEDESTRIANS.radius, cars)
    position.x = next.x
    position.z = next.z
    const turn = Math.atan2(-Math.cos(heading), -Math.sin(heading)) - w.root.rotation.y
    w.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 8)
    w.moving = true
  }

  private turnBack(w: Walker, pause: number) {
    w.direction = -w.direction as 1 | -1
    w.pause = pause
    w.stuck = 0
    w.best = 0
  }

  // pour la circulation, qui freine devant eux
  positions() { return this.active ? this.walkers.map((w) => w.root.position) : [] }

  setVisible(visible: boolean) { this.active = visible; this.walkers.forEach((walker) => { walker.root.visible = visible }) }

  dispose() { for (const w of this.walkers) this.scene.remove(w.root) }
}
