// Un seul sol continu à partir des secteurs détaillés chargés : marche, conduite et caméra franchissent les limites.
import { slide } from './amenagements.ts'
import { heightAt, type Sector } from './data.ts'
import type { createDistrict } from './hd.ts'

type District = Awaited<ReturnType<typeof createDistrict>>
export type Loaded = { data: Sector; district: District }
const key = (x: number, z: number) => `${Math.floor((x - 250) / 500)},${Math.floor((z - 250) / 500)}`

export function createWorld() {
  const sectors = new Map<string, Loaded>()
  const own = (x: number, z: number) => sectors.get(key(x, z))
  // secteur du point, plus les voisins quand on est à moins de 30 m d'une limite (bâtiments à cheval)
  const around = (x: number, z: number) => {
    const found = new Set<Loaded>()
    for (const dx of [0, -30, 30]) for (const dz of [0, -30, 30]) { const s = own(x + dx, z + dz); if (s) found.add(s) }
    return [...found]
  }
  const wall = (x: number, z: number, radius: number) => around(x, z).some((s) => s.district.world.wall(x, z, radius))
  // un pont à cheval sur deux secteurs n'est décrit que par l'un d'eux
  const onDeck = (x: number, z: number) => around(x, z).some((s) => s.district.net.deck(x, z, 0.3) !== null)
  const water = (x: number, z: number) => (own(x, z)?.district.world.water(x, z) ?? false) && !onDeck(x, z)
  // hors d'un secteur détaillé : infranchissable, le temps qu'il se charge
  const blocked = (x: number, z: number, radius: number) => {
    if (!own(x, z)) return 'vide'
    for (const s of around(x, z)) { const hit = s.district.world.blocked(x, z, radius); if (hit && !(hit === 'eau' && onDeck(x, z))) return hit }
    return null
  }
  const height = (x: number, z: number) => own(x, z)?.district.world.height(x, z) ?? 0
  return {
    sectors,
    set(data: Sector, district: District) { sectors.set(key(data.x / 10 + 1, data.z / 10 + 1), { data, district }) },
    delete(data: Sector) { sectors.delete(key(data.x / 10 + 1, data.z / 10 + 1)) },
    own, wall, water, blocked, height,
    ground: (x: number, z: number) => { const s = own(x, z); return s ? heightAt(s.data, x, z) : 0 },
    move: slide(blocked),
    near: (x: number, z: number, reach: number) => around(x, z).flatMap((s) => s.district.world.near(x, z, reach)),
    drivable: (x: number, z: number) => around(x, z).some((s) => s.district.drivable(x, z)),
    trees: (x: number, z: number, reach: number) => around(x, z).flatMap((s) => s.district.items.trees.filter((t) => Math.abs(t.x - x) < reach && Math.abs(t.z - z) < reach)),
    parked: (x: number, z: number, reach: number) => around(x, z).flatMap((s) => s.district.items.cars.filter((c) => Math.abs(c.x - x) < reach && Math.abs(c.z - z) < reach)),
  }
}
export type World = ReturnType<typeof createWorld>
