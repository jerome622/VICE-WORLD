// Voitures conduisibles : la voiture de Palm Bay (Vehicle), posée sur le sol et les obstacles de Boulogne.
import * as THREE from 'three'
import { carHitsCar, carHitsSolid, type CarBox } from '../collision'
import { Vehicle } from '../vehicle'
import { createDrive, SPECS } from '../physique'
import { baseStyle, type CarStyle } from '../car-model'
import type { createDistrict } from './hd'
import type { World } from './monde'
import { frame } from './rues'

type District = Awaited<ReturnType<typeof createDistrict>>
const STYLES: CarStyle[] = ['sport', 'sedan', 'compact', 'suv', 'wagon', 'van', 'sedan2', 'compact2', 'suv2', 'sedan3', 'compact3', 'suv3', 'suv4']
const PAINTS = ['#0a0a0a', '#8f1d22', '#1f4f8f', '#d9dcde', '#25282c', '#c8a13a', '#3f5a45', '#7a7f86']

export function createCars(scene: THREE.Scene, district: District, ground: World, spawn: { x: number; z: number; heading: number }, bounds: [number, number, number, number]) {
  const cars: Vehicle[] = []
  // points du pourtour (tous les 40 cm) dans un mur ou dans l'eau
  const walls = (box: CarBox) => {
    const c = Math.cos(box.heading), s = Math.sin(box.heading)
    let count = 0
    for (let u = -1; u <= 1.001; u += 0.2) for (const [x, z] of [[box.hw, u * box.hl], [-box.hw, u * box.hl], [u * box.hw, box.hl], [u * box.hw, -box.hl]]) {
      const px = box.x + x! * c + z! * s, pz = box.z - x! * s + z! * c
      if (ground.wall(px, pz, 0.05) || ground.water(px, pz)) count++
    }
    return count
  }
  const posts = (box: CarBox) => ground.near(box.x, box.z, 4).filter(([x, z, r]) => carHitsSolid(box, { x, z, r, hx: r, hz: r })).length

  const add = (x: number, z: number, heading: number, style: CarStyle = STYLES[cars.length % STYLES.length]!, paint = PAINTS[cars.length % PAINTS.length]!) => {
    const world = {
      // on roule partout (trottoirs, herbe) ; murs, eau, poteaux et voitures arrêtent.
      // bloqué si la nouvelle position touche plus de choses que l'ancienne : on peut toujours se dégager
      carBlocked: (next: CarBox, from: CarBox) => walls(next) > walls(from) || posts(next) > posts(from)
        || cars.some((other) => other !== car && carHitsCar(next, other.box()) && !carHitsCar(from, other.box())),
      circleBlocked: (px: number, pz: number, radius: number) => ground.blocked(px, pz, radius) !== null
        || cars.some((other) => other !== car && Math.hypot(other.position.x - px, other.position.z - pz) < 1.6),
    }
    const car: Vehicle = new Vehicle(scene, world, style, paint)
    car.bounds = bounds
    car.slide = true
    car.agile = true
    car.ground = ground.height
    car.surface = (px, pz) => ground.drivable(px, pz) ? 1 : 0.72
    // &conduite=ancienne dans l'adresse pour comparer avec l'ancienne conduite
    if (!(globalThis.location?.search ?? '').includes('conduite=ancienne')) car.sim = createDrive(SPECS[baseStyle(style)])
    car.place(x, z, heading)
    cars.push(car)
    return car
  }

  // la première voiture est garée au bord de la rue, à quelques mètres devant le point d'apparition
  const ahead = { x: spawn.x - Math.sin(spawn.heading) * 7, z: spawn.z - Math.cos(spawn.heading) * 7 }
  let first: { x: number; z: number; heading: number; d: number } | null = null
  for (const road of district.net.roads) for (let s = 3; s < road.length - 3; s += 1) {
    const f = frame(road, s), d = Math.hypot(f.x - ahead.x, f.z - ahead.z)
    if (road.kind.startsWith('Route à') && (!first || d < first.d)) first = { x: f.x, z: f.z, d, heading: Math.atan2(-f.dx, -f.dz) + (road.oneway < 0 ? Math.PI : 0) }
  }
  // la voiture de départ est retirée (plus de voitures) ; first sert encore de repère de stationnement
  // la Dualtron Aminia est garée près du point d'apparition, sur le premier endroit libre
  const right = { x: Math.cos(spawn.heading), z: -Math.sin(spawn.heading) }
  // d'abord sur la chaussée, derrière la première voiture (la place devant reste libre), sinon près du joueur
  const spots: [number, number, number][] = first ? [[-4.5, 0, first.heading], [-5.5, 0, first.heading], [-4.5, 1.5, first.heading], [-4.5, -1.5, first.heading]].map(([d, side, h]) => [first.x - Math.sin(h!) * d! + Math.cos(h!) * side!, first.z - Math.cos(h!) * d! - Math.sin(h!) * side!, h!]) : []
  for (const [d, side] of [[3, 2], [3, -2], [4, 3], [4, -3], [2, 2.5], [2, -2.5], [5, 2], [5, -2]] as const) spots.push([spawn.x - Math.sin(spawn.heading) * d + right.x * side, spawn.z - Math.cos(spawn.heading) * d + right.z * side, spawn.heading])
  const spot = spots.find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (spot) add(spot[0], spot[1], spot[2], 'scooter', '#d9dcde')
  // l'Angwatt F1 Max est garée derrière la première voiture, après la Dualtron
  const bike = first && ([[-7.5, 0], [-7.5, 1.5], [-7.5, -1.5], [-9, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (first && bike) add(bike[0], bike[1], first.heading, 'scooter2', '#d9dcde')
  // l'OOTD T30 (3 roues) est garée derrière l'Angwatt
  const t30 = first && ([[-10.5, 0], [-10.5, 1.5], [-10.5, -1.5], [-12, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (first && t30) add(t30[0], t30[1], first.heading, 'scooter3', '#d9dcde')
  // la Langfeite GT3 (4 roues) est garée derrière la T30
  const gt3 = first && ([[-13.5, 0], [-13.5, 1.5], [-13.5, -1.5], [-15, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (first && gt3) add(gt3[0], gt3[1], first.heading, 'scooter4', '#d9dcde')
  // le monoroue Begode Future 14 est garé derrière la GT3
  const euc = first && ([[-16.5, 0], [-16.5, 1.5], [-16.5, -1.5], [-18, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (first && euc) add(euc[0], euc[1], first.heading, 'scooter5', '#d9dcde')
  // la Motobécane AV88 est garée derrière le monoroue
  const moped = first && ([[-19.5, 0], [-19.5, 1.5], [-19.5, -1.5], [-21, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 0.8) === null && !ground.water(x, z))
  if (first && moped) add(moped[0], moped[1], first.heading, 'scooter6', '#d9dcde')
  // le poids lourd plateau Scania (6,4 m) est garé derrière la Motobécane
  const truck = first && ([[-25.5, 0], [-25.5, 1.5], [-25.5, -1.5], [-28, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 1.6) === null && !ground.water(x, z))
  if (first && truck) add(truck[0], truck[1], first.heading, 'truck', '#d9dcde')
  // l'autobus (12,7 m) est garé devant les trottinettes : au-delà du repère de stationnement, dans le sens de la marche
  const bus = first && ([[9, 0], [9, 1.5], [9, -1.5], [11, 0], [13, 0]] as const).map(([d, side]) => [first.x - Math.sin(first.heading) * d + Math.cos(first.heading) * side, first.z - Math.cos(first.heading) * d - Math.sin(first.heading) * side] as const).find(([x, z]) => ground.blocked(x, z, 2) === null && !ground.water(x, z))
  if (first && bus) add(bus[0], bus[1], first.heading, 'bus', '#d9dcde')
  // les autres occupent de vraies places de stationnement (retirées du décor fixe)
  for (const spot of district.reserved) add(spot.x, spot.z, spot.angle - Math.PI / 2)
  return cars
}
