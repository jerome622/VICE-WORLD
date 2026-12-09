// Passants de Boulogne : ils marchent hors de la chaussée autour du joueur et se renouvellent en s'éloignant.
import * as THREE from 'three'
import { Character, PEDESTRIAN_AVATARS } from '../characters'
import type { World } from './monde'

const COUNT = 16, SPEED = 1.2, RADIUS = 0.35, NEAR = 18, FAR = 85, SHOW = 110
type Walker = { root: THREE.Group; character: Character; heading: number; pause: number; moving: boolean }

export function createPassants(scene: THREE.Scene, ground: World) {
  const walkers: Walker[] = []
  const rng = Math.random
  // praticable : sol chargé, ni mur ni eau, hors chaussée
  const free = (x: number, z: number) => !ground.blocked(x, z, RADIUS) && !ground.own(x, z)!.district.net.onRoad(x, z, -1, 0.3)
  const place = (w: Walker, around: { x: number; z: number }) => {
    for (let i = 0; i < 30; i++) {
      const a = rng() * 6.283, d = NEAR + rng() * (FAR - NEAR - 20)
      const x = around.x + Math.cos(a) * d, z = around.z + Math.sin(a) * d
      if (!ground.own(x, z) || !free(x, z)) continue
      w.root.position.set(x, ground.height(x, z), z)
      w.heading = rng() * 6.283
      return true
    }
    return false
  }
  for (let i = 0; i < COUNT; i++) {
    const root = new THREE.Group()
    root.visible = false
    scene.add(root)
    walkers.push({ root, character: new Character(root, PEDESTRIAN_AVATARS[i % PEDESTRIAN_AVATARS.length]!), heading: 0, pause: 0, moving: false })
  }

  return {
    update(dt: number, player: { x: number; z: number }) {
      dt = Math.min(dt, 0.1)
      for (const w of walkers) {
        const p = w.root.position, away = Math.hypot(p.x - player.x, p.z - player.z)
        if ((!w.root.visible || away > FAR) && !place(w, player)) { w.root.visible = false; continue }
        w.root.visible = away < SHOW
        w.moving = false
        if (w.pause > 0) w.pause -= dt
        else if (away > 1.2) {
          const x = p.x + Math.cos(w.heading) * SPEED * dt, z = p.z + Math.sin(w.heading) * SPEED * dt
          if (ground.own(x, z) && free(x, z)) { p.set(x, ground.height(x, z), z); w.moving = true }
          else { w.heading += (rng() < 0.5 ? 1 : -1) * (1.2 + rng() * 1.6); w.pause = rng() * 2.5 } // obstacle : demi-tour, parfois une pause
        }
        w.root.rotation.y += Math.atan2(Math.sin(Math.atan2(-Math.cos(w.heading), -Math.sin(w.heading)) - w.root.rotation.y), Math.cos(Math.atan2(-Math.cos(w.heading), -Math.sin(w.heading)) - w.root.rotation.y)) * Math.min(1, dt * 8)
        if (!w.root.visible) continue
        w.character.setShadows(away < 30)
        w.character.animate(w.moving ? 'walk' : 'idle', w.moving ? SPEED / 1.4 : 1, dt)
      }
    },
  }
}
