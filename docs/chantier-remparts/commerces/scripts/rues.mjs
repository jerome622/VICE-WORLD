// pour des commerces ambigus : les façades classées par distance à la rue en face
import fs from 'node:fs'
const J = (s) => JSON.parse(fs.readFileSync(`public/data/boulogne/${s}.json`))
const r461 = J('1203_14141').buildings[461].ring; console.log('461', r461.map((v) => v / 10).join(' '))
console.log(Object.keys(J('1203_14141')), JSON.stringify(J('1203_14141').roads[0]).slice(0, 200))
const roads = ['1203_14141', '1204_14141'].flatMap((s) => J(s).roads)
const dist = (x, z) => { let m = [1e9]; for (const r of roads) { const p = r.pts; for (let k = 0; k + 4 < p.length; k += 3) { const ax = p[k] / 10, az = p[k + 1] / 10, dx = p[k + 3] / 10 - ax, dz = p[k + 4] / 10 - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < m[0]) m = [d, r.name] } } return m }
for (const [n, e] of Object.entries({ intrigueA: [897.3, 72.3, 887.4, 83.6], intrigueB: [903.9, 78.8, 897.3, 72.3], intrigueC: [898, 65.2, 907.6, 75.3], intrigueD: [893.4, 61.4, 898, 65.2], terrasseA: [727.6, -89.8, 719.5, -83.3], terrasseB: [734.1, -79.8, 727.6, -89.8], forban: [685.8, 130.3, 680.4, 123.2], cargo: [613.8, 82.9, 619.6, 87.5], cocktail: [608.1, 84.7, 610.7, 80.8], cocktail2: [603.7, 83, 606.4, 84.9], lepetit: [549.7, 51.4, 556.7, 56.5], bouche: [698.2, 108.8, 701.7, 105.9], bouche2: [702.9, 115.8, 698.2, 108.8], taj: [801.2, -21.5, 805.8, -25.5], hair1: [622.9, 27.1, 612.8, 37.6], hair2: [606.4, 28.2, 609.3, 19.4], hair3: [617.5, 26, 618.9, 27.7], hair4: [613.9, 28.9, 616.1, 27.1], hair5: [609.7, 33, 612, 31] })) {
  const [ax, az, bx, bz] = e, L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L
  const [d, name] = dist((ax + bx) / 2 + nx * 4, (az + bz) / 2 + nz * 4)
  console.log(n, d.toFixed(1), name)
}
