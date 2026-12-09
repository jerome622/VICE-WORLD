// Caméra suiveuse (sans rendu, testable avec node) : elle reste derrière le personnage, se rapproche devant un
// obstacle et, quand il n'y a plus la place (dos à un mur), glisse sur le côté au lieu de perdre le personnage.
export const ARM = 4.6 // distance normale
const ENOUGH = 2.2 // en dessous, on cherche un autre angle
const OFFSETS = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.2, 2.7]

export type Blocks = (x: number, y: number, z: number, distance: number) => boolean
export type Rig = { offset: number; target: number; arm: number; length: number }
export const createRig = (length = ARM): Rig => ({ offset: 0, target: 0, arm: length, length })

// longueur libre du bras dans une direction (le bras démarre au-dessus du personnage)
export function reach(blocks: Blocks, x: number, y: number, z: number, yaw: number, pitch: number, length = ARM) {
  const flat = Math.cos(pitch), dx = Math.sin(yaw) * flat, dy = Math.sin(pitch), dz = Math.cos(yaw) * flat
  for (let d = 0.1; d <= length + 0.001; d += 0.1) if (blocks(x + dx * d, y + dy * d, z + dz * d, d)) return Math.max(0, d - 0.2)
  return length
}

export function place(rig: Rig, blocks: Blocks, x: number, y: number, z: number, yaw: number, pitch: number, dt: number) {
  const at = (offset: number) => reach(blocks, x, y, z, yaw + offset, pitch, rig.length)
  // angle le plus proche de l'axe du joueur qui laisse assez de place
  let best = 0, bestRoom = at(0)
  if (bestRoom < ENOUGH) for (const o of OFFSETS.slice(1)) {
    const sides = rig.target < 0 ? [-o, o] : [o, -o] // même côté que précédemment : pas de va-et-vient
    for (const side of sides) {
      const room = at(side)
      if (room > bestRoom + 0.01) { best = side; bestRoom = room }
      if (bestRoom >= ENOUGH) break
    }
    if (bestRoom >= ENOUGH) break
  }
  rig.target = best
  rig.offset += (rig.target - rig.offset) * (1 - Math.exp(-dt * 8))
  let angle = yaw + rig.offset, room = at(rig.offset)
  // pendant la transition l'angle intermédiaire peut être bouché : on saute directement au bon
  if (room < Math.min(1, bestRoom)) { rig.offset = rig.target; angle = yaw + rig.offset; room = bestRoom }
  // rentre aussitôt (jamais à travers un mur), ressort en douceur
  rig.arm = room < rig.arm ? room : rig.arm + (room - rig.arm) * (1 - Math.exp(-dt * 3))
  const flat = Math.cos(pitch) * rig.arm
  return { x: x + Math.sin(angle) * flat, y: y + Math.sin(pitch) * rig.arm, z: z + Math.cos(angle) * flat }
}
