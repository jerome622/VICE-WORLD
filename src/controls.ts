import * as THREE from 'three'
import type { DriveInput } from './vehicle'

const DEAD_ZONE = 0.16

export class MovementInput {
  private readonly keys = new Set<string>()
  private readonly mouseDelta = new THREE.Vector2()
  private readonly canvas: HTMLCanvasElement
  private interactPressed = false
  private jumpPressed = false
  private gamepadInteractDown = false
  private gamepadJumpDown = false

  private readonly down = (event: KeyboardEvent) => {
    if (event.code === 'KeyE' && !event.repeat) this.interactPressed = true
    if (event.code === 'Space' && !event.repeat) this.jumpPressed = true
    if (['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'].includes(event.code)) {
      this.keys.add(event.code)
      event.preventDefault()
    }
  }
  private readonly up = (event: KeyboardEvent) => this.keys.delete(event.code)
  private readonly clear = () => { this.keys.clear(); this.interactPressed = false; this.jumpPressed = false }
  private readonly captureMouse = () => {
    if (document.pointerLockElement !== this.canvas) {
      void Promise.resolve(this.canvas.requestPointerLock()).catch(() => undefined)
    }
  }
  private readonly readMouse = (event: MouseEvent) => {
    if (document.pointerLockElement === this.canvas) {
      this.mouseDelta.x += event.movementX
      this.mouseDelta.y += event.movementY
    }
  }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    window.addEventListener('keydown', this.down)
    window.addEventListener('keyup', this.up)
    window.addEventListener('blur', this.clear)
    canvas.addEventListener('click', this.captureMouse)
    document.addEventListener('mousemove', this.readMouse)
  }

  getDirection(target: THREE.Vector3, cameraYaw: number) {
    let forward = Number(this.has('KeyW', 'KeyZ', 'ArrowUp')) - Number(this.has('KeyS', 'ArrowDown'))
    let side = Number(this.has('KeyD', 'ArrowRight')) - Number(this.has('KeyA', 'KeyQ', 'ArrowLeft'))
    const gamepad = this.getGamepad()
    if (gamepad) {
      const stickX = this.axis(gamepad.axes[0] ?? 0)
      const stickY = this.axis(gamepad.axes[1] ?? 0)
      if (stickX !== 0 || stickY !== 0) {
        side = stickX
        forward = -stickY
      }
    }
    target.set(side, 0, -forward).applyAxisAngle(THREE.Object3D.DEFAULT_UP, cameraYaw)
    if (target.lengthSq() > 1) target.normalize()
    return target
  }

  getDriveInput(target: DriveInput) {
    target.handbrake = this.has('Space') || Boolean(this.getGamepad()?.buttons[1]?.pressed)
    target.throttle = Number(this.has('KeyW', 'KeyZ', 'ArrowUp')) - Number(this.has('KeyS', 'ArrowDown'))
    target.steer = Number(this.has('KeyD', 'ArrowRight')) - Number(this.has('KeyA', 'KeyQ', 'ArrowLeft'))
    const gamepad = this.getGamepad()
    if (gamepad) {
      const stickX = this.axis(gamepad.axes[0] ?? 0)
      const accelerate = gamepad.buttons[7]?.value ?? 0
      const brake = gamepad.buttons[6]?.value ?? 0
      if (stickX !== 0) target.steer = stickX
      if (accelerate > 0.05 || brake > 0.05) target.throttle = accelerate - brake
    }
    return target
  }

  consumeLook(target: THREE.Vector2, dt: number) {
    target.set(this.mouseDelta.x * 0.0022, this.mouseDelta.y * 0.0022)
    this.mouseDelta.set(0, 0)
    const gamepad = this.getGamepad()
    if (gamepad) {
      target.x += this.axis(gamepad.axes[2] ?? 0) * 2.2 * dt
      target.y += this.axis(gamepad.axes[3] ?? 0) * 2.2 * dt
    }
    return target
  }

  isSprinting() {
    return this.has('ShiftLeft', 'ShiftRight') || Boolean(this.getGamepad()?.buttons[0]?.pressed)
  }

  consumeInteract() {
    const gamepadPressed = Boolean(this.getGamepad()?.buttons[3]?.pressed)
    const pressed = this.interactPressed || (gamepadPressed && !this.gamepadInteractDown)
    this.interactPressed = false
    this.gamepadInteractDown = gamepadPressed
    return pressed
  }

  consumeJump() {
    const gamepadPressed = Boolean(this.getGamepad()?.buttons[2]?.pressed)
    const pressed = this.jumpPressed || (gamepadPressed && !this.gamepadJumpDown)
    this.jumpPressed = false
    this.gamepadJumpDown = gamepadPressed
    return pressed
  }

  dispose() {
    window.removeEventListener('keydown', this.down)
    window.removeEventListener('keyup', this.up)
    window.removeEventListener('blur', this.clear)
    this.canvas.removeEventListener('click', this.captureMouse)
    document.removeEventListener('mousemove', this.readMouse)
    this.keys.clear()
    this.mouseDelta.set(0, 0)
  }

  private getGamepad() {
    if (typeof navigator.getGamepads !== 'function') return undefined
    return Array.from(navigator.getGamepads()).find((gamepad) => gamepad?.connected)
  }

  private axis(value: number) {
    const magnitude = Math.abs(value)
    return magnitude <= DEAD_ZONE ? 0 : Math.sign(value) * (magnitude - DEAD_ZONE) / (1 - DEAD_ZONE)
  }

  private has(...codes: string[]) {
    return codes.some((code) => this.keys.has(code))
  }
}