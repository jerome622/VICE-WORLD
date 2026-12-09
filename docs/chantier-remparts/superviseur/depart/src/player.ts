import * as THREE from 'three'
import { Character, PLAYER_AVATAR } from './characters'

export class Player {
  readonly root = new THREE.Group()
  private readonly character: Character
  private heading = 0
  private speed = 0
  private verticalSpeed = 0
  private verticalPosition = 0
  private readonly moveDirection = new THREE.Vector3()
  // limites et sol du monde où l'on marche ; par défaut, ceux du quartier d'origine (plat)
  bounds: [minX: number, maxX: number, minZ: number, maxZ: number] = [-210, 210, -172, 190]
  ground: (x: number, z: number) => number = () => 0

  constructor(scene: THREE.Scene) {
    this.character = new Character(this.root, PLAYER_AVATAR)
    this.root.position.set(0, 0, 17)
    scene.add(this.root)
  }

  update(direction: THREE.Vector3, dt: number, sprinting = false, jumping = false) {
    const movementStrength = Math.min(direction.length(), 1)
    const moving = movementStrength > 0.001
    const targetSpeed = moving ? (sprinting ? 13.2 : 7.6) * movementStrength : 0
    this.speed += (targetSpeed - this.speed) * (1 - Math.exp(-dt * (moving ? 7 : 12)))
    if (moving) {
      const target = Math.atan2(-direction.x, -direction.z)
      const delta = Math.atan2(Math.sin(target - this.heading), Math.cos(target - this.heading))
      this.heading += delta * Math.min(1, dt * 10)
    }
    if (jumping && this.verticalPosition <= 0.001) this.verticalSpeed = 8.2
    this.verticalSpeed -= 23 * dt
    this.verticalPosition = Math.max(0, this.verticalPosition + this.verticalSpeed * dt)
    if (this.verticalPosition === 0) this.verticalSpeed = 0
    this.moveDirection.set(-Math.sin(this.heading), 0, -Math.cos(this.heading))
    this.root.position.addScaledVector(this.moveDirection, this.speed * dt)
    this.root.position.x = THREE.MathUtils.clamp(this.root.position.x, this.bounds[0], this.bounds[1])
    this.root.position.z = THREE.MathUtils.clamp(this.root.position.z, this.bounds[2], this.bounds[3])
    this.root.rotation.y = this.heading
    this.root.position.y = this.ground(this.root.position.x, this.root.position.z) + this.verticalPosition
    this.character.shadow.position.y = 0.025 - this.verticalPosition
    // cadence calée sur la vitesse pour limiter le patinage des pieds
    if (this.speed < 0.3) this.character.animate('idle', 1, dt)
    else if (this.speed < 3) this.character.animate('walk', this.speed / 1.4, dt)
    else this.character.animate('run', THREE.MathUtils.clamp(this.speed / 5, 0.7, 2), dt)
  }

  setShadows(casting: boolean) { this.character.setShadows(casting) }

  setPose(position: THREE.Vector3, heading: number) {
    this.root.position.copy(position)
    this.verticalPosition = position.y
    this.verticalSpeed = 0
    this.heading = heading
    this.speed = 0
    this.root.rotation.y = heading
  }

  get position() {
    return this.root.position
  }
}


