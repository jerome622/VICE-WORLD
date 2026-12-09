// node tools/boulogne/essais-conduite.mjs [agile=0] — la vraie voiture et les vraies collisions du jeu, sans navigateur.
// Un pilote simple prend chaque virage de chaque carrefour d'un échantillon : ce n'est PAS un essai à la main.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const load = (f) => vite.ssrLoadModule(f)
const THREE = await load('three')
const [B, R, A, U, M, V, D] = await Promise.all(['batiments', 'rues', 'amenagements', 'urbain', 'monde', 'voitures', 'data'].map((n) => load(`/src/boulogne/${n}.ts`)))
const read = (f) => JSON.parse(readFileSync(`public/data/boulogne/${f}`, 'utf8'))
const manifest = read('manifest.json'), monuments = read('monuments.json')
const agile = process.argv[2] !== 'agile=0'

const walls = []
for (const [x0, z0, x1, z1, g, top] of monuments.walls) { const r = (top - g > 2 ? 1.8 : 0.6) / 2, n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.8); for (let k = 0; k <= n; k++) walls.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, r]) }
for (const g of monuments.gates) { const r = g.half < 3 ? 2 : 3.6; for (const side of [-1, 1]) walls.push([g.x + g.ux * side * (g.half + r - 0.6), g.z + g.uz * side * (g.half + r - 0.6), r]) }

function district(tile) {
  const sector = read(`${tile.id}.json`), decor = read(`${tile.id}.decor.json`), osm = read(`${tile.id}.osm.json`), eau = read(`${tile.id}.eau.json`)
  const prints = sector.buildings.map((b) => B.footprint(b.ring))
  const context = { sector, prints, neighbours: B.occupancy(prints) }
  const net = R.streetNetwork(sector, context)
  const city = U.urbanise(sector, net, prints, osm), items = A.furnish(sector, net, decor)
  const posts = []
  for (const road of net.roads) R.street(B.emptyMesh(), posts, net, road, 0, road.length, true)
  const lakes = eau.water.map((rings) => rings.map((r) => B.footprint(r).points))
  const mine = walls.filter(([x, z]) => x * 10 >= sector.x && x * 10 < sector.x + sector.size && z * 10 >= sector.z && z * 10 < sector.z + sector.size)
  // objets dont le bord mord de plus de 40 cm sur la chaussée
  for (const [kind, list] of [['arbres', items.trees.map((t) => [t.x, t.z, 0.18 * t.size])], ['haies et mobilier', items.props.map((p) => [p.x, p.z, p.kind === 'haie' ? 0.55 : p.kind === 'poubelle' ? 0.3 : 0.75])], ['voitures garées', items.cars.map((c) => [c.x, c.z, 1])], ['mobilier urbain OSM', city.obstacles], ['mobilier de rue', posts], ['remparts', mine]])
    for (const [x, z, r] of list) if (net.onRoad(x, z, -1, r - 0.4)) onRoad[kind] = (onRoad[kind] ?? 0) + 1
  const wet = (x, z) => lakes.some((rings) => rings.reduce((w, ring) => B.inside(ring, x, z) ? !w : w, false))
  const world = A.world(sector, context, net, [...A.solids(items), ...city.obstacles, ...posts, ...mine], wet)
  return { sector, net, items, d: { world, items, net, reserved: [], drivable: A.drivable(net, decor.parkings) } }
}

const SAMPLE = { centre: [250, 0], 'haute-ville': [700, 80], 'saint-martin': [1900, 0], outreau: [-1000, 2000], 'le-portel': [-2000, 2000], wimereux: [450, -4950], wimille: [1100, -1700] }
const results = [], bridges = [], onRoad = {}
globalThis.shown = 3
// PONTS=1 : tous les ponts routiers de la carte, avec 8 m d'entrée et de sortie
const isBridge = (r) => r.level > 0 && r.kind.startsWith('Route')
const places = process.env.PONTS ? manifest.tiles.filter((t) => read(`${t.id}.json`).roads.some(isBridge)).map((t) => [t.id, [t.x + 250, t.z + 250]]) : Object.entries(SAMPLE)
const cache = new Map(), built1 = (t) => cache.get(t.id) ?? cache.set(t.id, district(t)).get(t.id)
let tried = 0
for (const [name, [x, z]] of places) {
  const ground = M.createWorld(), built = []
  for (const tile of manifest.tiles) if (Math.abs(tile.x + 250 - x) < 600 && Math.abs(tile.z + 250 - z) < 600) { const one = built1(tile); ground.set(one.sector, one.d); built.push(one) }
  const here = built.find(({ sector }) => x * 10 >= sector.x && x * 10 < sector.x + sector.size && z * 10 >= sector.z && z * 10 < sector.z + sector.size)
  const far = { x: 1e6, z: 1e6, angle: 0 }
  const cars = V.createCars(new THREE.Scene(), { ...here.d, reserved: [far, far, far] }, ground, { x, z, heading: 0 }, [-1e7, 1e7, -1e7, 1e7])
  cars.forEach((c, i) => { c.agile = agile; c.place(1e6 + i * 50, 1e6, 0) })
  const nodes = D.buildGraph([here.sector])
  const dense = (p) => p.slice(1).flatMap((c, i) => { const a = p[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.5)); return Array.from({ length: n }, (_, k) => [a[0] + (c[0] - a[0]) * (k + 1) / n, a[1] + (c[1] - a[1]) * (k + 1) / n]) })
  // chemin de `length` mètres en partant d'un nœud vers un voisin
  const walk = (from, next, length) => {
    const out = [[nodes[from].x, nodes[from].z]]
    for (let a = from, b = next, left = length; left > 0 && b !== undefined;) {
      const d = Math.hypot(nodes[b].x - nodes[a].x, nodes[b].z - nodes[a].z), t = Math.min(1, left / (d || 1))
      out.push([nodes[a].x + (nodes[b].x - nodes[a].x) * t, nodes[a].z + (nodes[b].z - nodes[a].z) * t])
      left -= d
      const go = nodes[b].links.filter((l) => l !== a)
      ;[a, b] = [b, go.length === 1 ? go[0] : undefined]
    }
    return out
  }
  const turns = []
  nodes.forEach((n, i) => {
    const links = [...new Set(n.links)]
    if (links.length < 3 && !(links.length === 2)) return
    for (const a of links) for (const b of links) {
      if (a === b || !nodes[a].out.some((e) => e.to === i) || !n.out.some((e) => e.to === b)) continue
      const u = [n.x - nodes[a].x, n.z - nodes[a].z], v = [nodes[b].x - n.x, nodes[b].z - n.z]
      const angle = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI
      if (Math.abs(angle) > 35) turns.push({ i, a, b, angle: Math.round(angle) })
    }
  })
  if (!process.env.PONTS) turns.filter((_, k) => k % Math.max(1, Math.floor(turns.length / 14)) === 0).forEach((t, k) => {
    const car = cars[k % cars.length], path = dense([...walk(t.i, t.a, 10).reverse(), ...walk(t.i, t.b, 10).slice(1)])
    const r = drive(car, path, ground)
    if (r && process.env.CHERCHE) r.possible = search(car, path)
    if (r) results.push({ lieu: name, voiture: ['sport', 'berline', 'citadine', 'SUV'][cars.indexOf(car)], virage: t.angle, ...r })
    car.place(1e6 + cars.indexOf(car) * 50, 1e6, 0)
  })
  for (const road of here.net.roads) if (isBridge(road) && road.length > 6) {
    const p = road.pts.map((q) => [q[0], q[2]])
    const ext = (a, b) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / d * 8, a[1] + (a[1] - b[1]) / d * 8] }
    const path = dense([ext(p[0], p[1]), ...p, ext(p.at(-1), p.at(-2))])
    if (road.oneway < 0) path.reverse()
    tried++
    const r = drive(cars[2], path, ground)
    if (r) bridges.push({ lieu: name, x: Math.round(path[0][0]), z: Math.round(path[0][1]), longueur: Math.round(road.length), possible: search(cars[2], path), ...r })
    cars[2].place(1e6 + 100, 1e6, 0)
  }
}

function drive(car, path, ground) {
  if (path.length < 8) return null
  car.place(path[0][0], path[0][1], Math.atan2(-(path[6][0] - path[0][0]), -(path[6][1] - path[0][1])))
  const probe = (box, forward) => {
    const c = Math.cos(box.heading), s = Math.sin(box.heading), found = []
    for (let u = -1; u <= 1.001; u += 0.2) for (const [lx, lz] of [[box.hw, u * box.hl], [-box.hw, u * box.hl], [u * box.hw, -box.hl - forward]]) {
      const x = box.x + lx * c + lz * s, z = box.z - lx * s + lz * c
      if (ground.wall(x, z, 0.05)) found.push('bâtiment'); else if (ground.water(x, z)) found.push('eau')
    }
    if (found.length) return found[0]
    const ahead = { ...box, x: box.x - Math.sin(box.heading) * forward, z: box.z - Math.cos(box.heading) * forward }
    const a = Math.cos(ahead.heading), n = Math.sin(ahead.heading)
    if (ground.near(ahead.x, ahead.z, 4).some(([x, z, r]) => { const dx = x - ahead.x, dz = z - ahead.z, lx = dx * a - dz * n, lz = dx * n + dz * a; return Math.hypot(Math.max(Math.abs(lx) - ahead.hw, 0), Math.max(Math.abs(lz) - ahead.hl, 0)) < r })) return 'poteau, arbre, haie ou voiture garée'
    return 'aucun obstacle devant (pilote)'
  }
  let i = 0, best = 0, still = 0, trace = []
  for (let step = 0; step < 60 * 40; step++) {
    const p = car.position
    // point le plus proche du tracé, puis on vise 3,5 m plus loin
    for (let k = i + 1, d = Math.hypot(path[i][0] - p.x, path[i][1] - p.z); k < Math.min(path.length, i + 16); k++) { const e = Math.hypot(path[k][0] - p.x, path[k][1] - p.z); if (e < d) { d = e; i = k } }
    if (Math.hypot(path.at(-1)[0] - p.x, path.at(-1)[1] - p.z) < 4) return null
    const aim = path[Math.min(path.length - 1, i + 7)]
    const want = Math.atan2(-(aim[0] - p.x), -(aim[1] - p.z)), turn = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading))
    car.update({ throttle: car.speedKmh < 11 ? 1 : 0, steer: Math.max(-1, Math.min(1, -turn * 2.5)) }, 1 / 60)
    if (process.env.TRACE && step % 20 === 0) trace.push([+p.x.toFixed(1), +p.z.toFixed(1), i, +car.speedKmh.toFixed(1), +turn.toFixed(2)])
    if (i > best) { best = i; still = 0 } else if (++still > 150) break
  }
  if (process.env.TRACE && --globalThis.shown >= 0) console.log(path.length, path[0].map(Math.round), path.at(-1).map(Math.round), JSON.stringify(trace))
  const at = car.box(), moved = step0(car)
  if (best === 0 && still) return { x: Math.round(at.x), z: Math.round(at.z), obstacle: 'départ occupé', recule: moved }
  return { x: Math.round(at.x), z: Math.round(at.z), cap: +at.heading.toFixed(2), obstacle: probe(at, 0.4), recule: moved }
}
// une suite de commandes (avancer/reculer, braquer à gauche, droit, à droite) permet-elle de passer ? (vraie physique)
function search(car, path) {
  const goal = path.at(-1), end = path.at(-8), heading = Math.atan2(-(goal[0] - end[0]), -(goal[1] - end[1]))
  const start = { x: path[0][0], z: path[0][1], h: Math.atan2(-(path[6][0] - path[0][0]), -(path[6][1] - path[0][1])), cost: 0 }
  const open = [start], seen = new Set()
  for (let n = 0; n < 1500 && open.length; n++) {
    let k = 0
    for (let i = 1; i < open.length; i++) if (open[i].rank < open[k].rank) k = i
    const s = open.splice(k, 1)[0]
    if (Math.hypot(s.x - goal[0], s.z - goal[1]) < 3 && Math.abs(Math.atan2(Math.sin(s.h - heading), Math.cos(s.h - heading))) < 1) return true
    for (const speed of [2.5, -2]) for (const steer of [-1, 0, 1]) {
      car.place(s.x, s.z, s.h)
      car.speed = speed; car.steering = steer * 0.56
      for (let f = 0; f < 15; f++) car.update({ throttle: 0, steer }, 1 / 60)
      const x = car.position.x, z = car.position.z, h = car.heading
      if (Math.hypot(x - s.x, z - s.z) < 0.2) continue
      const key = `${Math.round(x / 0.35)},${Math.round(z / 0.35)},${Math.round(h / 0.15)}`
      if (seen.has(key) || !path.some((p, i) => i % 4 === 0 && Math.hypot(p[0] - x, p[1] - z) < 8)) continue
      seen.add(key)
      const cost = s.cost + (speed > 0 ? 0.6 : 1.5)
      open.push({ x, z, h, cost, rank: cost * 0.3 + Math.hypot(x - goal[0], z - goal[1]) })
    }
  }
  return false
}
// peut-on repartir en marche arrière ?
function step0(car) {
  const x = car.position.x, z = car.position.z
  for (let k = 0; k < 90; k++) car.update({ throttle: -1, steer: 0 }, 1 / 60)
  return Math.hypot(car.position.x - x, car.position.z - z) > 1
}

const count = (list, key) => list.reduce((m, r) => ({ ...m, [r[key]]: (m[r[key]] ?? 0) + 1 }), {})
const real = results.filter((r) => r.obstacle !== 'départ occupé')
console.log(`direction ${agile ? 'corrigée' : 'd’origine'} : ${real.length} virages ratés (+ ${results.length - real.length} départs occupés)`)
const blocked = real.filter((r) => !r.possible)
if (process.env.CHERCHE) console.log(`dont ${real.length - blocked.length} dus au pilote et ${blocked.length} infranchissables`)
console.log('infranchissables par lieu', count(blocked, 'lieu'), 'par voiture', count(blocked, 'voiture'))
console.log('par lieu', count(real, 'lieu'), '\npar cause', count(real, 'obstacle'), '\nsans marche arrière possible', real.filter((r) => !r.recule).length)
console.log('objets sur la chaussée', onRoad)
console.log('ponts essayés', tried, '| ratés par le pilote', bridges.length, '| sans manœuvre trouvée', bridges.filter((b) => !b.possible).length, JSON.stringify(bridges.filter((b) => !b.possible).slice(0, 12)))
writeFileSync(`docs/PHASE9-CAPTURES/${process.env.PONTS ? 'ponts' : 'blocages'}-${agile ? 'apres' : 'avant'}.json`, JSON.stringify({ virages: results, ponts: bridges }, null, 1))
await vite.close()
