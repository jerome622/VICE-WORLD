// node tools/test-collision.mjs — géométrie des collisions (les essais en jeu sont à part).
import assert from 'node:assert/strict'
import { CollisionWorld, SolidGrid, carHitsCar, carHitsSolid } from '../src/collision.ts'

const grid = new SolidGrid()
grid.circle(0, 0, 0.2) // poteau
grid.box(20, 0, 1, 2) // boîte
grid.box(40, 0, 0.1, 5) // clôture fine
const world = new CollisionWorld(grid)
const car = (x, z, heading = 0) => ({ x, z, heading, hw: 1.1, hl: 2.3 })
const solid = (x, z, hx, hz, r = 0) => ({ x, z, hx, hz, r })

// contact frontal et latéral, aux dimensions exactes
assert.ok(carHitsSolid(car(0, 2.45), solid(0, 0, 0.2, 0.2, 0.2)), 'pare-chocs dans le poteau')
assert.ok(!carHitsSolid(car(0, 2.55), solid(0, 0, 0.2, 0.2, 0.2)), 'pas de contact à 5 cm')
assert.ok(carHitsSolid(car(1.25, 0), solid(0, 0, 0.2, 0.2, 0.2)), 'flanc dans le poteau')
assert.ok(!carHitsSolid(car(1.35, 0), solid(0, 0, 0.2, 0.2, 0.2)), 'flanc à côté')
assert.ok(carHitsSolid(car(17, 0, Math.PI / 2), solid(20, 0, 1, 2)), 'frontal contre une boîte, voiture tournée')
// voiture contre voiture
assert.ok(carHitsCar(car(0, 0), car(0, 4.5)) && !carHitsCar(car(0, 0), car(0, 4.7)), 'pare-chocs à pare-chocs')
assert.ok(carHitsCar(car(0, 0), car(2.1, 0)) && !carHitsCar(car(0, 0), car(2.3, 0)), 'côte à côte')

// reculer pour se dégager, même si l'on part déjà en contact
assert.ok(!world.carBlocked(car(0, 2.6), car(0, 2.4)), 'on s’éloigne : permis')
assert.ok(world.carBlocked(car(0, 2.2), car(0, 2.4)), 'on s’enfonce : bloqué')

// marche contre un poteau, une boîte, une clôture à pleine vitesse
const walk = (from, to, cars) => { world.walk(from, to, 0.38, cars); return to }
let p = walk({ x: -3, z: 0.05 }, { x: 0, z: 0.05 })
assert.ok(Math.hypot(p.x, p.z) >= 0.579, 'arrêté au poteau')
p = walk({ x: 17, z: 0 }, { x: 20, z: 0 })
assert.ok(Math.abs(p.x - 18.62) < 1e-9, 'arrêté à la face de la boîte')
p = walk({ x: 39, z: 0 }, { x: 42, z: 0 })
assert.ok(p.x < 40, 'clôture non traversée')
// marche contre une voiture
p = walk({ x: -10, z: 20 }, { x: -7, z: 20 }, [car(-7, 20)])
assert.ok(p.x <= -7 - 1.1 - 0.38 + 1e-9, 'arrêté au flanc de la voiture')

// mode OSM : les bâtiments ajoutés bloquent, puis disparaissent en quittant le mode
const osm = new SolidGrid()
osm.box(60, 0, 3, 3)
assert.ok(!world.carBlocked(car(60, 4), car(60, 9)))
world.extra = osm
assert.ok(world.carBlocked(car(60, 4), car(60, 9)), 'bâtiment OSM')
assert.ok(walk({ x: 55, z: 0 }, { x: 60, z: 0 }).x < 57, 'à pied contre un bâtiment OSM')
world.baseActive = false
assert.ok(!world.carBlocked(car(0, 2.2), car(0, 2.6)), 'quartier masqué : plus d’obstacle')
assert.ok(Math.abs(walk({ x: 17, z: 0 }, { x: 20, z: 0 }).x - 20) < 1e-9, 'à pied aussi')
world.baseActive = true
world.extra = null
assert.ok(world.carBlocked(car(0, 2.2), car(0, 2.6)), 'retour : le quartier bloque de nouveau')
assert.ok(!world.carBlocked(car(60, 4), car(60, 9)))
console.log('collisions : OK')
