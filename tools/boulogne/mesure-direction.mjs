// node tools/boulogne/mesure-direction.mjs — réaction de la direction sur un sol vide, vitesse maintenue (vraie classe Vehicle).
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const THREE = await vite.ssrLoadModule('three')
const { Vehicle } = await vite.ssrLoadModule('/src/vehicle.ts')
const car = new Vehicle(new THREE.Scene(), { carBlocked: () => false, circleBlocked: () => false }, 'sedan')
car.bounds = [-1e6, 1e6, -1e6, 1e6]
car.agile = process.argv[2] !== 'palmbay'
// fait rouler à `kmh` ; steer(t) donne la touche ; s'arrête quand stop() est vrai
function run(kmh, steer, stop, handbrake = false) {
  car.place(0, 0, 0); car.steering = 0
  const path = []
  for (let f = 1; f <= 1200; f++) {
    if (!handbrake) car.speed = kmh / 3.6
    else if (f === 1) car.speed = kmh / 3.6
    car.update({ throttle: 0, steer: steer(f / 120), handbrake }, 1 / 120)
    path.push({ t: f / 120, x: car.position.x, z: car.position.z, h: car.heading })
    if (stop(path.at(-1))) break
  }
  return path
}
const turn = (kmh, angle) => { const p = run(kmh, () => 1, (s) => Math.abs(s.h) >= angle), e = p.at(-1); return { t: +e.t.toFixed(2), avant: +Math.abs(e.z).toFixed(1), cote: +Math.abs(e.x).toFixed(1) } }
const rows = []
for (const kmh of [10, 20, 40, 70]) {
  const q = turn(kmh, Math.PI / 2), u = turn(kmh, Math.PI)
  const first = run(kmh, () => 1, (s) => s.t >= 0.25).at(-1)
  const slalom = run(kmh, (t) => Math.floor((t + 0.35) / 0.7) % 2 ? -1 : 1, (s) => s.t >= 4.2)
  rows.push({ 'km/h': kmh, '° après 0,25 s': +(Math.abs(first.h) * 180 / Math.PI).toFixed(1), '90° : s': q.t, '90° : m en avant': q.avant, 'demi-tour : s': u.t, 'demi-tour : largeur m': u.cote, 'slalom : écart m': +(Math.max(...slalom.map((s) => s.x)) - Math.min(...slalom.map((s) => s.x))).toFixed(1) })
}
console.table(rows)
const hand = run(50, () => 1, (s) => s.t >= 1, true).at(-1)
console.log('frein à main 50 km/h, 1 s : x', hand.x.toFixed(3), 'z', hand.z.toFixed(3), 'cap', hand.h.toFixed(3))
await vite.close()
