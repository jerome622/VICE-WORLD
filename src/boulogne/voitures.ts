// Véhicules garés sur le toit du Centre Liane : [style, u, v sur l'image du toit (1583 px de large), cap, peinture]
const A_GAUCHE = Math.atan2(-0.933, 0.359), A_DROITE = Math.atan2(0.933, -0.359), EN_LONG = Math.atan2(0.359, 0.933)
const rang = (k: number, cote: -1 | 1): [number, number] => { const t = 12 + 25 * k; return [645 + 0.359 * t + cote * 23.3, 950 + 0.933 * t - cote * 9] }
const petit = (style: CarStyle, k: number, paint = '#d9dcde') => [style, ...rang(k, -1), A_GAUCHE, paint] as const
const grand = (style: CarStyle, k: number, paint = '#d9dcde') => [style, ...rang(k, 1), A_DROITE, paint] as const
const TOIT = [
  petit('scooter', 0), petit('scooter2', 1), petit('scooter3', 2), petit('scooter4', 3), petit('scooter5', 4), petit('scooter6', 5),
  petit('scooter7', 6), petit('scooter8', 7), petit('scooter9', 8), petit('mobilite', 9, '#2f4a63'),
  grand('caddy', 1), grand('van2', 3), grand('drafter', 5, '#b3202a'), grand('iota', 7),
  ['bus', 540, 775, EN_LONG, '#d9dcde'] as const, ['towtruck', 600, 915, EN_LONG, '#d9dcde'] as const,
]

// Voitures conduisibles : la voiture de Palm Bay (Vehicle), posée sur le sol et les obstacles de Boulogne.
import * as THREE from 'three'
import { carHitsCar, carHitsSolid, type CarBox } from '../collision'
import { Vehicle } from '../vehicle'
import { createDrive, SPECS } from '../physique'
import { baseStyle, type CarStyle } from '../car-model'
import type { createDistrict } from './hd'
import type { World } from './monde'
import { BUS_A_QUAI, dansStation } from './station-liane'

type District = Awaited<ReturnType<typeof createDistrict>>
const STYLES: CarStyle[] = ['sport', 'sedan', 'compact', 'suv', 'wagon', 'van', 'sedan2', 'compact2', 'suv2', 'sedan3', 'compact3', 'suv3', 'suv4']
const PAINTS = ['#0a0a0a', '#8f1d22', '#1f4f8f', '#d9dcde', '#25282c', '#c8a13a', '#3f5a45', '#7a7f86']

export function createCars(scene: THREE.Scene, district: District, ground: World, bounds: [number, number, number, number]) {
  const cars: Vehicle[] = []
  // points du pourtour (tous les 40 cm) dans un mur ou dans l'eau
  const walls = (box: CarBox) => {
    const c = Math.cos(box.heading), s = Math.sin(box.heading)
    let count = 0
    for (let u = -1; u <= 1.001; u += 0.2) for (const [x, z] of [[box.hw, u * box.hl], [-box.hw, u * box.hl], [u * box.hw, box.hl], [u * box.hw, -box.hl]]) {
      const px = box.x + x! * c + z! * s, pz = box.z - x! * s + z! * c
      if (ground.wall(px, pz, 0.05) || ground.water(px, pz) || ground.blocked(px, pz, 0.3) === 'garde-corps') count++
    }
    return count
  }
  const posts = (box: CarBox) => ground.near(box.x, box.z, 4).filter(([x, z, r]) => carHitsSolid(box, { x, z, r, hx: r, hz: r })).length

  const add = (x: number, z: number, heading: number, style: CarStyle = STYLES[cars.length % STYLES.length]!, paint = PAINTS[cars.length % PAINTS.length]!, aQuai = false) => {
    if (!aQuai && dansStation('1202_14140', x, z)) return // les quais sont réservés aux bus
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

  // les autres occupent de vraies places de stationnement (retirées du décor fixe)
  for (const spot of district.reserved) add(spot.x, spot.z, spot.angle - Math.PI / 2)
  // toit du Centre Liane et bus des quais : posés quand le sol de la station est chargé (on peut apparaître à l'autre bout de la ville)
  let quais = BUS_A_QUAI
  return Object.assign(cars, {
    garer() {
      if (!quais.length || !quais.every((q) => ground.own(q.x, q.z))) return
      for (const q of quais) add(q.x, q.z, q.heading, 'bus', '#d9dcde', true)
      for (const [style, u, v, heading, paint] of TOIT) add(-46 + u * 0.09948, 494.4 + v * 0.09948, heading, style, paint, true)
      quais = []
    },
  })
}
