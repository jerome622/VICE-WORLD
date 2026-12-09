// node tools/boulogne/mesure-conduite.mjs — essais reproductibles du prototype physique (vraie classe Vehicle, terrain d'essai).
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const THREE = await vite.ssrLoadModule('three')
const { Vehicle } = await vite.ssrLoadModule('/src/vehicle.ts')
const { createDrive, SPECS } = await vite.ssrLoadModule('/src/physique.ts')
let wall = null
const car = new Vehicle(new THREE.Scene(), { carBlocked: (b) => wall !== null && b.z - b.hl < wall, circleBlocked: () => false })
car.bounds = [-1e6, 1e6, -1e6, 1e6]
car.agile = true
const SPORT = SPECS[process.argv[2] ?? 'sport']
car.sim = createDrive(SPORT)
const DT = 1 / 60
const drive = (input, seconds, until) => { for (let t = DT; t <= seconds + 1e-9; t += DT) { car.update(input, DT); if (until?.()) return t } return seconds }
const reset = (kmh = 0) => { car.place(0, 0, 0); car.sim.s.u = kmh / 3.6; car.sim.s.gear = kmh > 140 ? 5 : kmh > 90 ? 4 : kmh > 60 ? 3 : kmh > 30 ? 2 : 1 }
const hold = (kmh, steer, seconds) => { for (let t = 0; t < seconds; t += DT) car.update({ throttle: car.speedKmh < kmh ? 0.6 : 0, steer }, DT) }
const out = {}
car.surface = () => 1; car.ground = () => 0
reset(); out['0 à 50 km/h (s)'] = drive({ throttle: 1, steer: 0 }, 30, () => car.speedKmh >= 50).toFixed(1)
reset(); out['0 à 100 km/h (s)'] = drive({ throttle: 1, steer: 0 }, 30, () => car.speedKmh >= 100).toFixed(1)
for (const v of [50, 100]) { reset(v); drive({ throttle: -1, steer: 0 }, 10, () => car.speedKmh < 0.5); out[`freinage ${v} km/h (m)`] = (-car.position.z).toFixed(1) }
for (const v of [20, 50, 100]) {
  reset(v); hold(v, 1, 3); const s = car.sim.s
  out[`virage à ${v} : rayon (m) / vitesse (km/h) / glisse (°)`] = `${(Math.hypot(s.u, s.w) / Math.abs(s.r)).toFixed(1)} / ${car.speedKmh.toFixed(0)} / ${(s.drift * 57.3).toFixed(1)}`
}
reset(20); { let t = 0; for (; t < 15 && Math.abs(car.heading) < Math.PI; t += DT) car.update({ throttle: car.speedKmh < 20 ? 0.6 : 0, steer: 1 }, DT); out['demi-tour à 20 : s / largeur (m)'] = `${t.toFixed(1)} / ${Math.abs(car.position.x).toFixed(1)}` }
reset(60); { let min = 0, max = 0; for (let t = 0; t < 4.2; t += DT) { car.update({ throttle: car.speedKmh < 60 ? 0.6 : 0, steer: Math.floor((t + 0.35) / 0.7) % 2 ? -1 : 1 }, DT); min = Math.min(min, car.position.x); max = Math.max(max, car.position.x) } out['slalom à 60 : écart (m) / glisse finale (°)'] = `${(max - min).toFixed(1)} / ${(car.sim.s.drift * 57.3).toFixed(1)}` }
reset(60); { let peak = 0; for (let t = 0; t < 1.2; t += DT) { car.update({ throttle: 0, steer: 1, handbrake: true }, DT); peak = Math.max(peak, Math.abs(car.sim.s.drift)) } const t = drive({ throttle: 0.4, steer: 0 }, 5, () => Math.abs(car.sim.s.drift) < 0.05 && Math.abs(car.sim.s.r) < 0.1); out['frein à main à 60 : glisse maxi (°) / reprise (s)'] = `${(peak * 57.3).toFixed(0)} / ${t.toFixed(1)} (${car.speedKmh.toFixed(0)} km/h)`; assert.ok(t < 4, 'pas de reprise après dérapage') }
car.surface = () => 0.72; reset(50); drive({ throttle: -1, steer: 0 }, 10, () => car.speedKmh < 0.5); out['freinage 50 sur herbe (m)'] = (-car.position.z).toFixed(1); car.surface = () => 1
car.ground = (x, z) => -z * 0.1; reset(); drive({ throttle: 1, steer: 0 }, 4); out['côte à 10 % : km/h après 4 s'] = car.speedKmh.toFixed(0); car.ground = () => 0
wall = -20; reset(50); drive({ throttle: 1, steer: 0 }, 4); assert.ok(car.position.z - 2.3 >= -20.01, 'mur traversé'); drive({ throttle: -1, steer: 0 }, 2); assert.ok(car.speedKmh < -3, 'pas de marche arrière après le choc'); out['mur : non traversé, repart en arrière'] = 'oui'; wall = null
reset(); drive({ throttle: -1, steer: 0 }, 4); drive({ throttle: -1, steer: 1 }, 3); { const s = car.sim.s; assert.ok(s.u < -3 && s.u > -6.5 && Math.abs(s.w - s.r * SPORT.b) < 0.05, 'marche arrière instable'); out['marche arrière braquée : km/h / rayon (m)'] = `${car.speedKmh.toFixed(0)} / ${(-s.u / Math.abs(s.r)).toFixed(1)}` }
for (const pente of [0.1, -0.1, 0.25, -0.25]) { car.ground = (x, z) => -z * pente; reset(); drive({ throttle: 0, steer: 0 }, 5); assert.ok(Math.abs(car.position.z) < 0.01, `recule seule en pente ${pente}`) }
car.ground = (x, z) => -z * 0.1; reset(); drive({ throttle: 1, steer: 0 }, 2); assert.ok(car.speedKmh > 15, 'ne démarre pas en côte')
reset(); drive({ throttle: -1, steer: 0 }, 2); assert.ok(car.speedKmh < -8, 'pas de marche arrière en côte')
car.ground = (x, z) => z * 0.1; reset(30); drive({ throttle: 0, steer: 0 }, 3); assert.ok(car.speedKmh > 10, 'lancée en descente, elle doit rouler'); car.ground = () => 0
out['pente : tient à l’arrêt, démarre, roule si lancée'] = 'oui'
reset(); drive({ throttle: 0, steer: 0 }, 3); assert.ok(Math.abs(car.position.x) + Math.abs(car.position.z) < 0.01, 'la voiture bouge seule')
reset(); drive({ throttle: 1, steer: 0 }, 60); out['vitesse de pointe (km/h)'] = car.speedKmh.toFixed(0)
assert.ok(Number.isFinite(car.position.x + car.position.z), 'calcul divergent')
console.table(out)
await vite.close()
