import { creerRetroviseursBus } from './retroviseurs-bus'
import { creerCameraRecul } from './camera-recul'
import * as THREE from 'three'
import type { OsmRoadNetwork } from './osm-network'
import { busVolant, CAR_SPECS, baseStyle, carBody, carGauges, carModelStand, carModelWheels, carPaint, carSteer, carWheelMaterial, posteDe, carWheel, hasCarModel, partMeshes, type CarStyle } from './car-model'
import type { CarBox, CollisionWorld } from './collision'
import { spring, type Drive } from './physique'
import { createRider } from './pilote'

export type DriveInput = { throttle: number; steer: number; handbrake?: boolean }

export class Vehicle {
  readonly root = new THREE.Group()
  private readonly body = new THREE.Group()
  stand: THREE.Mesh | null = null // béquille, cachée quand on conduit
  volant: THREE.Group | null = null // volant du bus, descendu en vue conducteur (réglage F4)
  rider: THREE.Group | null = null // pilote de la trottinette, visible seulement quand on la conduit
  private readonly world: Pick<CollisionWorld, 'carBlocked' | 'circleBlocked'>
  readonly style: CarStyle
  // limites et sol du monde où l'on roule ; par défaut, ceux du quartier d'origine (plat)
  bounds: [minX: number, maxX: number, minZ: number, maxZ: number] = [-206, 206, -168, 186]
  ground: (x: number, z: number) => number = () => 0
  slide = false // longer l'obstacle au lieu de s'arrêter net (bordures)
  agile = false // braquage d'une vraie voiture à basse vitesse (Boulogne) ; Palm Bay garde le sien
  sim: Drive | null = null // prototype physique (une voiture de Boulogne) ; sinon conduite d'origine
  surface: (x: number, z: number) => number = () => 1 // adhérence du sol
  private readonly roll = spring(90, 11)
  private readonly pitch = spring(90, 11)
  private readonly heave = spring(160, 14)
  private roadNetwork: OsmRoadNetwork | null = null
  private readonly frontWheels: THREE.Group[] = []
  private readonly steerParts: { group: THREE.Group; axis: THREE.Vector3; ratio: number }[] = [] // guidon, volant : tournent avec les roues avant
  volantGen: THREE.Group | null = null // volant générique (voitures sans volant dans le modèle), visible seulement en vue volant
  private spinGen: THREE.Group | null = null
  private busSpin: { group: THREE.Group; axis: THREE.Vector3 } | null = null
  private readonly spinningWheels: THREE.Group[] = []
  private readonly paint: THREE.MeshPhysicalMaterial
  private speed = 0
  private steering = 0
  private readonly screens: { ctx: CanvasRenderingContext2D; texture: THREE.CanvasTexture; shown: number }[] = [] // écrans numériques du tableau
  private readonly needles: { pivot: THREE.Object3D; kind: 'speed' | 'rpm'; from: number; to: number; shown: number }[] = [] // aiguilles de compteur
  private slip = 0 // écart entre la direction suivie et le nez de la voiture (dérapage)
  private distance = 0
  private readonly halfWidth: number // rétroviseurs compris
  private readonly halfLength: number

  constructor(scene: THREE.Scene, world: Pick<CollisionWorld, 'carBlocked' | 'circleBlocked'>, style: CarStyle = 'sport', color = '#0d8f96') {
    this.world = world
    this.style = style
    this.paint = carPaint(color)
    this.halfWidth = CAR_SPECS[style].width / 2 + 0.04
    this.halfLength = CAR_SPECS[style].length / 2
    this.root.rotation.order = 'YXZ'
    this.root.position.set(3.2, 0, 17)
    this.root.add(this.body)
    this.buildCar()
    scene.add(this.root)
  }

  // un point de la caisse (siège du conducteur) dans le monde, avec la suspension (roulis, tangage, rebond) mais sans la pente du sol ; et l'inclinaison de la suspension seule
  seat(local: THREE.Vector3) {
    this.body.updateMatrix()
    const up = new THREE.Vector3(0, 1, 0), yaw = new THREE.Quaternion().setFromAxisAngle(up, this.root.rotation.y)
    const world = local.clone().applyMatrix4(this.body.matrix).applyQuaternion(yaw).add(this.root.position)
    return { world, tilt: yaw.clone().multiply(this.body.quaternion).multiply(yaw.clone().invert()) }
  }

  // aiguilles : vitesse en mi/h (0-140) et régime simulé par rapports (0-7 x1000), avec un peu d'inertie
  private gauge(dt: number) {
    const kmh = Math.abs(this.speed) * 3.6
    for (const s of this.screens) {
      const shown = Math.round(kmh)
      if (shown === s.shown) continue
      s.shown = shown; const { ctx } = s
      ctx.fillStyle = '#04100a'; ctx.fillRect(0, 0, 256, 128)
      ctx.fillStyle = '#5dffa0'; ctx.textAlign = 'right'; ctx.font = 'bold 78px monospace'; ctx.fillText(String(shown), 170, 84)
      ctx.textAlign = 'left'; ctx.font = 'bold 28px monospace'; ctx.fillText('km/h', 178, 84)
      ctx.strokeStyle = '#5dffa0'; ctx.lineWidth = 3; ctx.strokeRect(20, 100, 216, 20); ctx.fillRect(24, 104, 208, 12) // batterie pleine
      s.texture.needsUpdate = true
    }
    if (!this.needles.length) return
    const gear = Math.min(5, Math.floor(kmh / 28))
    for (const n of this.needles) {
      const goal = n.kind === 'speed' ? Math.min(1, kmh * 0.621 / 140) : Math.min(1, (1 + (kmh - gear * 28) / 28 * 2.8 + gear * 0.2) / 7)
      n.shown += (goal - n.shown) * (1 - Math.exp(-12 * dt))
      n.pivot.rotation.z = -THREE.MathUtils.degToRad(n.from + (n.to - n.from) * n.shown)
    }
  }

  // direction : roues avant, guidon du modèle (même angle) et volant générique (tourne trois fois plus)
  private turn(angle: number) {
    this.frontWheels.forEach((wheel) => { wheel.rotation.y = -angle })
    for (const part of this.steerParts) part.group.quaternion.setFromAxisAngle(part.axis, -angle * part.ratio)
    if (this.spinGen) this.spinGen.rotation.z = -angle * 3
    if (this.busSpin) this.busSpin.group.quaternion.setFromAxisAngle(this.busSpin.axis, -angle * 3) // un bus a un grand volant : un tour et demi environ
  }

  setRoadNetwork(network: OsmRoadNetwork | null) {
    this.roadNetwork = network
  }

  private buildCar() {
    const spec = CAR_SPECS[this.style]
    this.body.add(...partMeshes(carBody(this.style, true), this.paint))
    const standGeometry = carModelStand(this.style)
    if (standGeometry) { this.stand = partMeshes([[`model:${this.style}`, standGeometry]], this.paint)[0]!; this.body.add(this.stand) }
    const needle = new THREE.MeshBasicMaterial({ color: '#ff5a1f' }), blade = new THREE.BoxGeometry(0.0016, 0.044, 0.0008).translate(0, 0.016, 0)
    for (const g of carGauges(this.style) ?? []) {
      const base = new THREE.Group(); base.position.copy(g.position); base.quaternion.copy(g.quaternion)
      if (g.kind === 'screen') { // écran numérique : plan posé sur le petit tableau
        const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128
        const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace
        base.add(new THREE.Mesh(new THREE.PlaneGeometry(0.054, 0.027), new THREE.MeshBasicMaterial({ map: texture })))
        this.body.add(base); this.screens.push({ ctx: canvas.getContext('2d')!, texture, shown: -1 }); continue
      }
      const arm = new THREE.Mesh(blade, needle); base.add(arm)
      this.body.add(base); this.needles.push({ pivot: arm, kind: g.kind, from: g.from, to: g.to, shown: 0 })
    }
    const steer = carSteer(this.style)
    if (steer) { // guidon du modèle : tourne autour de l'axe de la colonne avec les roues avant
      const group = new THREE.Group(); group.position.copy(steer.pivot)
      for (const [material, geometry] of steer.parts) group.add(material ? Object.assign(new THREE.Mesh(geometry, material), { castShadow: true, receiveShadow: true }) : partMeshes([[`model:${this.style}`, geometry]], this.paint)[0]!)
      this.body.add(group); this.steerParts.push({ group, axis: steer.axis, ratio: steer.ratio })
    } else if (this.style !== 'bus' && baseStyle(this.style) !== 'scooter') { // volant générique devant les yeux du conducteur, pour toutes les voitures
      const eyes = posteDe(this.style), dark = new THREE.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.6, metalness: 0.2 })
      this.volantGen = new THREE.Group(); this.volantGen.position.set(eyes.x, eyes.y - 0.2, eyes.z - 0.62); this.volantGen.rotation.x = -0.4; this.volantGen.visible = false
      this.spinGen = new THREE.Group()
      this.spinGen.add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 28), dark), new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.022, 0.022), dark), new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.022), dark).translateY(-0.065))
      this.volantGen.add(this.spinGen); this.body.add(this.volantGen)
    }
    if (this.style === 'bus') this.body.add(...creerRetroviseursBus(), ...creerCameraRecul())
    if (this.style === 'bus' && busVolant.length) {
      this.volant = new THREE.Group()
      // le volant tourne autour de son axe (perpendiculaire à la couronne, vers le conducteur) avec la direction
      const points: THREE.Vector3[] = [], box = new THREE.Box3()
      for (const v of busVolant) { const pos = v.geometry.attributes.position as THREE.BufferAttribute, ix = v.geometry.index!; for (let i = 0; i < ix.count; i += 2) { const q = new THREE.Vector3().fromBufferAttribute(pos, ix.getX(i)); points.push(q); box.expandByPoint(q) } } // seuls les sommets utilisés : la géométrie garde tous ceux du bus
      const centre = box.getCenter(new THREE.Vector3()), cov = new THREE.Matrix3(), e = cov.elements
      for (const q of points) { const d = q.clone().sub(centre), a = [d.x, d.y, d.z]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) e[c * 3 + r]! += a[r]! * a[c]! }
      const trace = e[0]! + e[4]! + e[8]!, m = new THREE.Matrix3().set(trace - e[0]!, -e[3]!, -e[6]!, -e[1]!, trace - e[4]!, -e[7]!, -e[2]!, -e[5]!, trace - e[8]!)
      const axis = new THREE.Vector3(0.3, 0.5, 1) // plus petite variance = axe de la couronne (itération de puissance sur trace·I − covariance)
      for (let i = 0; i < 60; i++) axis.applyMatrix3(m).normalize()
      if (axis.z < 0) axis.negate()
      const spin = new THREE.Group(); spin.position.copy(centre)
      for (const v of busVolant) spin.add(new THREE.Mesh(v.geometry.clone().translate(-centre.x, -centre.y, -centre.z), v.material))
      this.volant.add(spin); this.body.add(this.volant); this.busSpin = { group: spin, axis }
    }
    if (baseStyle(this.style) === 'scooter') this.body.add(this.rider = createRider(this.style))
    const seat = new THREE.MeshStandardMaterial({ color: '#6e4a34', roughness: 0.7 })
    if (this.style === 'sport') for (const side of [-1, 1]) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.16), seat)
      back.position.set(side * 0.38, 1.06, 0.45)
      back.rotation.x = -0.18
      this.body.add(back)
    }

    // roues détachées du modèle : même chaîne direction → axe → rotation que les roues générées
    for (const w of carModelWheels(this.style)) {
      const mount = new THREE.Group()
      mount.position.set(w.x, w.y, w.z)
      this.root.add(mount)
      const steeringPivot = new THREE.Group()
      mount.add(steeringPivot)
      if (w.z < 0) this.frontWheels.push(steeringPivot)
      const axle = new THREE.Group()
      axle.rotation.z = Math.PI / 2
      steeringPivot.add(axle)
      const spin = new THREE.Group()
      axle.add(spin)
      this.spinningWheels.push(spin); spin.userData.radius = w.radius // roue de taille propre (fauteuil : roulettes et grandes roues)
      const mesh = partMeshes([[`model:${this.style}`, w.geometry]], this.paint)[0]!
      const tyre = w.material ?? carWheelMaterial(this.style)
      if (tyre) mesh.material = tyre // la roue a sa propre texture
      mesh.rotation.z = -Math.PI / 2 // remet le maillage (défini dans le repère de la voiture) dans le repère de l'axe
      spin.add(mesh)
    }
    if (!hasCarModel(this.style)) for (const z of [-spec.axle, spec.axle]) for (const side of [-1, 1]) { // un vrai modèle a ses roues
      const mount = new THREE.Group()
      mount.position.set(side * (spec.width / 2 - 0.15), spec.wheel, z)
      this.root.add(mount)
      const steeringPivot = new THREE.Group()
      mount.add(steeringPivot)
      if (z < 0) this.frontWheels.push(steeringPivot)
      const axle = new THREE.Group()
      axle.rotation.z = Math.PI / 2
      steeringPivot.add(axle)
      const spin = new THREE.Group()
      axle.add(spin)
      this.spinningWheels.push(spin)
      const wheel = new THREE.Group()
      if (side > 0) wheel.rotation.x = Math.PI
      wheel.add(...partMeshes(carWheel(spec.wheel, 0.32), this.paint))
      spin.add(wheel)
    }
  }

  // conduite physique : la voiture a une vitesse propre, qui n'est pas forcément dans l'axe du nez
  private simulate(input: DriveInput, dt: number) {
    const sim = this.sim!, s = sim.s, n = Math.max(1, Math.ceil(dt * 120)), step = dt / n
    const before = this.root.position.y
    for (let i = 0; i < n; i++) {
      const h = this.root.rotation.y, fx = -Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h)
      const { x, z } = this.root.position
      const slope = (this.ground(x + fx * 1.4, z + fz * 1.4) - this.ground(x - fx * 1.4, z - fz * 1.4)) / 2.8
      sim.step(input, step, this.surface(x, z), THREE.MathUtils.clamp(slope, -0.3, 0.3))
      let vx = fx * s.u + rx * s.w, vz = fz * s.u + rz * s.w, heading = h - s.r * step
      const next = this.root.position.clone().set(x + vx * step, 0, z + vz * step)
      if (this.blocked(next, heading)) {
        heading = h
        s.r *= 0.3
        if (this.blocked(next, heading)) {
          // longer l'obstacle sur l'axe libre, sinon petit rebond
          if (!this.blocked(next.set(x + vx * step, 0, z), h)) { vz = 0; vx *= 0.98 }
          else if (!this.blocked(next.set(x, 0, z + vz * step), h)) { vx = 0; vz *= 0.98 }
          else { next.set(x, 0, z); vx *= -0.2; vz *= -0.2 }
          s.u = vx * fx + vz * fz
          s.w = vx * rx + vz * rz
        }
      }
      this.root.position.set(next.x, this.root.position.y, next.z)
      this.root.rotation.y = heading
    }
    this.speed = s.u
    this.distance += (s.locked ? 0 : s.u * (s.spin ? 2.5 : 1)) * dt
    this.turn(s.steer)
    this.gauge(dt)
    this.spinningWheels.forEach((wheel) => { wheel.rotation.y = this.distance / ((wheel.userData.radius as number | undefined) ?? CAR_SPECS[this.style].wheel) })
    this.settle()
    // suspension : roulis, tangage, et la caisse qui suit les bosses avec retard
    const k = Math.min(dt, 1 / 30)
    this.heave.x = THREE.MathUtils.clamp(this.heave.x - (this.root.position.y - before), -0.12, 0.12)
    // une trottinette n'a pas de suspension de voiture : la caisse reste collée aux roues
    const soft = baseStyle(this.style) === 'scooter' ? 0.1 : 1
    this.body.position.y = this.heave.step(0, k) * soft
    this.body.rotation.z = soft * this.roll.step(THREE.MathUtils.clamp(s.ay * 0.0065 * sim.cg / 0.46, -0.08, 0.08), k)
    this.body.rotation.x = soft * this.pitch.step(THREE.MathUtils.clamp(s.ax * 0.0045, -0.05, 0.05), k)
  }

  update(input: DriveInput, dt: number) {
    if (this.sim) return this.simulate(input, dt)
    const throttle = THREE.MathUtils.clamp(input.throttle, -1, 1)
    if (throttle > 0) {
      if (this.speed < 0) this.speed = Math.min(0, this.speed + 24 * dt)
      else this.speed = Math.min(23, this.speed + 10.5 * dt)
    } else if (throttle < 0) {
      if (this.speed > 0) this.speed = Math.max(0, this.speed - 27 * dt)
      else this.speed = Math.max(-9, this.speed - 7 * dt)
    } else {
      this.speed *= Math.exp(-0.28 * dt)
      if (Math.abs(this.speed) < 0.035) this.speed = 0
    }

    const hand = this.agile && input.handbrake === true
    // Boulogne : le volant répond plus vite ; au frein à main, réglages d'origine (dérapage inchangé)
    const quick = this.agile && !hand
    this.steering += (THREE.MathUtils.clamp(input.steer, -1, 1) * 0.56 - this.steering) * (1 - Math.exp(-(quick ? 10 : 6) * dt))
    const speedRatio = Math.min(Math.abs(this.speed) / 23, 1)
    // Bicycle-model yaw: forward is -Z; signed speed gives natural reverse steering.
    if (hand) this.speed *= Math.exp(-1.1 * dt)
    const turned = (hand ? 1.7 : 1) * (this.speed * Math.tan(this.steering * (!this.agile ? 0.4 : 1 - 0.6 * (quick ? THREE.MathUtils.clamp((Math.abs(this.speed) - 3) / 13, 0, 1) : Math.min(Math.abs(this.speed) / 12, 1)))) / 2.95) * dt
    const yaw = this.root.rotation.y - turned
    // au frein à main l'arrière décroche : la voiture continue sur sa lancée puis reprend son cap
    this.slip = this.agile ? THREE.MathUtils.clamp((this.slip + turned) * Math.exp(-(hand ? 1.8 : 14) * dt), -1, 1) : 0
    // petits pas de 25 cm : on s'arrête au contact, sans traverser ni rebondir
    const travel = this.speed * dt
    const steps = Math.max(1, Math.ceil(Math.abs(travel) / 0.25))
    let heading = yaw
    for (let i = 0; i < steps; i++) {
      const next = this.root.position.clone()
      next.x -= Math.sin(heading + this.slip) * travel / steps
      next.z -= Math.cos(heading + this.slip) * travel / steps
      if (this.roadNetwork && !this.roadNetwork.canMove(this.root.position, next, this.halfWidth)) { this.speed = 0; break }
      if (this.blocked(next, heading)) {
        // seul le braquage touche : on avance sans tourner
        heading = this.root.rotation.y
        this.slip = 0
        next.set(this.root.position.x - Math.sin(heading) * travel / steps, 0, this.root.position.z - Math.cos(heading) * travel / steps)
        if (this.blocked(next, heading)) {
          const turn = this.slide ? [0.04, -0.04, 0.09, -0.09, 0.15, -0.15].find((a) => {
            next.set(this.root.position.x - Math.sin(heading + a) * travel / steps, 0, this.root.position.z - Math.cos(heading + a) * travel / steps)
            return !this.blocked(next, heading + a)
          }) : undefined
          if (turn === undefined) { this.speed = 0; break }
          heading += turn
          this.speed *= 0.97
        }
      }
      this.root.position.copy(next)
      this.root.rotation.y = heading
    }

    this.distance += this.speed * dt
    this.turn(this.steering)
    this.gauge(dt)
    this.spinningWheels.forEach((wheel) => { wheel.rotation.y = this.distance / ((wheel.userData.radius as number | undefined) ?? CAR_SPECS[this.style].wheel) })
    this.settle()
    this.body.position.y = Math.min(speedRatio, 0.6) * 0.015
    this.body.rotation.z = -this.steering * speedRatio * 0.025
  }

  // pose la voiture sur le sol et l'incline avec la pente et les bordures
  private settle() {
    const { x, z } = this.root.position, h = this.root.rotation.y, fx = -Math.sin(h), fz = -Math.cos(h)
    const a = CAR_SPECS[this.style].axle, w = this.halfWidth - 0.15
    const front = this.ground(x + fx * a, z + fz * a), rear = this.ground(x - fx * a, z - fz * a)
    const right = this.ground(x - fz * w, z + fx * w), left = this.ground(x + fz * w, z - fx * w)
    this.root.position.y = (front + rear) / 2
    this.root.rotation.x = Math.atan2(front - rear, 2 * a)
    this.root.rotation.z = Math.atan2(right - left, 2 * w)
  }

  place(x: number, z: number, heading: number) {
    this.root.position.set(x, 0, z)
    this.root.rotation.y = heading
    this.speed = 0
    this.slip = 0
    this.sim?.reset()
    this.settle()
  }

  private blocked(position: THREE.Vector3, heading: number) {
    const [minX, maxX, minZ, maxZ] = this.bounds
    if (position.x < minX || position.x > maxX || position.z < minZ || position.z > maxZ) return true
    return this.world.carBlocked({ ...this.box(), x: position.x, z: position.z, heading }, this.box())
  }

  box(): CarBox {
    return { x: this.root.position.x, z: this.root.position.z, heading: this.root.rotation.y, hw: this.halfWidth, hl: this.halfLength }
  }

  // distance de la position au bord du véhicule (0 si dedans) : un grand véhicule se prend par le côté, un petit de près
  edgeDistance(position: THREE.Vector3) {
    const dx = position.x - this.root.position.x, dz = position.z - this.root.position.z, h = this.root.rotation.y
    const lx = dx * Math.cos(h) - dz * Math.sin(h), lz = dx * Math.sin(h) + dz * Math.cos(h)
    return Math.hypot(Math.max(Math.abs(lx) - this.halfWidth, 0), Math.max(Math.abs(lz) - this.halfLength, 0))
  }

  canEnter(position: THREE.Vector3) {
    return Math.abs(this.speed) < 0.6 && this.edgeDistance(position) < 3
  }

  getExitPosition() {
    if (Math.abs(this.speed) > 1.5) return null
    const yaw = this.root.rotation.y
    const rightX = Math.cos(yaw)
    const rightZ = -Math.sin(yaw)
    for (const side of [-1, 1]) {
      const x = this.root.position.x + rightX * side * (this.halfWidth + 0.9)
      const z = this.root.position.z + rightZ * side * (this.halfWidth + 0.9)
      if (x < this.bounds[0] - 4 || x > this.bounds[1] + 4 || z < this.bounds[2] - 4 || z > this.bounds[3] + 4) continue
      const blocked = this.world.circleBlocked(x, z, 0.5)
      if (!blocked) return new THREE.Vector3(x, 0, z)
    }
    return null
  }

  get position() {
    return this.root.position
  }

  get heading() {
    return this.root.rotation.y
  }

  get speedKmh() {
    return this.speed * 3.6
  }
}


