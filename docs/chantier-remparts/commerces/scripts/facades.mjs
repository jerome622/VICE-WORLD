// arêtes de façade libres les plus proches de chaque commerce : « dehors » = (dz, -dx), comme edge() de lille-lot1.ts
import fs from 'node:fs'
const S = ['1203_14140', '1203_14141', '1204_14140', '1204_14141'], B = []
for (const s of S) JSON.parse(fs.readFileSync(`public/data/boulogne/${s}.json`)).buildings.forEach((b, i) => { const r = []; for (let k = 0; k < b.ring.length; k += 2) r.push([b.ring[k] / 10, b.ring[k + 1] / 10]); B.push({ s, i, r, h: b.h }) })
const inside = (r, x, z) => r.reduce((c, a, i) => { const b = r[(i + 1) % r.length]; return (a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) ? !c : c }, false)
const names = process.argv.slice(2)
const pts = S.flatMap((s) => JSON.parse(fs.readFileSync(`public/data/boulogne/${s}.osm.json`)).points).filter((p) => p.name && names.some((n) => p.name.startsWith(n)))
for (const p of pts) {
  const c = []
  for (const b of B) b.r.forEach((a, k) => {
    let q = b.r[(k + 1) % b.r.length], from = a, to = q
    const L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 2) return
    const dx = (q[0] - a[0]) / L, dz = (q[1] - a[1]) / L, mx = (a[0] + q[0]) / 2, mz = (a[1] + q[1]) / 2
    let nx = dz, nz = -dx
    if (inside(b.r, mx + nx * 0.3, mz + nz * 0.3)) { from = q; to = a; nx = -nx; nz = -nz }
    if (B.some((o) => inside(o.r, mx + nx * 1.2, mz + nz * 1.2))) return
    const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / L)), d = Math.hypot(p.x - a[0] - dx * L * t, p.z - a[1] - dz * L * t)
    if (d < 9) c.push([d, `${b.s}/${b.i} [${from}, ${to}] L=${L.toFixed(1)} n=(${nx.toFixed(2)},${nz.toFixed(2)}) h=${b.h} d=${d.toFixed(1)}`])
  })
  console.log(p.name, p.x, p.z); for (const [, t] of c.sort((a, b) => a[0] - b[0]).slice(0, 4)) console.log('    ', t)
}
