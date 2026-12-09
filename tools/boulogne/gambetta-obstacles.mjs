import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
process.chdir('F:/VICE-WORLD')
const vite = await createServer({ root: 'F:/VICE-WORLD', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const [B, R, A, U, G] = await Promise.all(['batiments', 'rues', 'amenagements', 'urbain', 'gambetta'].map((n) => vite.ssrLoadModule(`/src/boulogne/${n}.ts`)))
const read = (f) => JSON.parse(readFileSync(`public/data/boulogne/${f}`, 'utf8'))
const sector = read('1202_14141.json'), r4 = read('sols4.json')['1202_14141']
sector.sol = true; sector.releves = r4
const prints = sector.buildings.map((b) => B.footprint(b.ring))
const net = R.streetNetwork(sector, { sector, prints, neighbours: B.occupancy(prints) })
const decor = read('1202_14141.decor.json'), osm = read('1202_14141.osm.json')
const city = U.urbanise(sector, net, prints, osm), items = A.furnish(sector, net, decor)
const posts = []
for (const road of net.roads) R.street(B.emptyMesh(), posts, net, road, 0, road.length, true)
const free = (x, z) => !G.inRing(G.ASPHALT, x, z) || G.raisedAt(x, z) > 0.05
// bâtiments qui mordent sur la chaussée tracée
let bad = []
for (let x = G.CENTRE[0] - 36; x < G.CENTRE[0] + 36; x += 0.5) for (let z = G.CENTRE[1] - 36; z < G.CENTRE[1] + 36; z += 0.5)
  if (G.inRing(G.ASPHALT, x, z) && !G.raisedAt(x, z) && prints.some((p) => B.inside(p.points, x, z))) bad.push([x, z])
console.log('chaussée sous un bâtiment :', bad.length * 0.25, 'm²', bad.length ? [Math.min(...bad.map((p) => p[0])), Math.max(...bad.map((p) => p[0])), Math.min(...bad.map((p) => p[1])), Math.max(...bad.map((p) => p[1]))] : '')
for (const [kind, list] of [['arbres', items.trees.map((t) => [t.x, t.z])], ['mobilier', items.props.map((p) => [p.x, p.z, p.kind])], ['voitures fixes', items.cars.map((c) => [c.x, c.z])], ['objets OSM', city.obstacles], ['mobilier de rue', posts]])
  for (const [x, z, extra] of list) if (G.inRing(G.ASPHALT, x, z) && !G.raisedAt(x, z)) console.log(kind, x.toFixed(1), z.toFixed(1), extra ?? '')
await vite.close()
