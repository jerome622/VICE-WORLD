import { readFile } from 'node:fs/promises'
import { footprint } from '../../src/boulogne/batiments.ts'
for (const [id, x, z] of [['1204_14141', 771.5, 3.1], ['1204_14141', 844.2, -62.5], ['1204_14141', 834.3, -52.9]]) {
  const s = JSON.parse(await readFile(new URL(`../../public/data/boulogne/${id}.json`, import.meta.url)))
  const near = s.buildings.map((b, i) => { const p = footprint(b.ring).points; let d = 1e9; p.forEach((a, k) => { const c = p[(k + 1) % p.length], dx = c.x - a.x, dy = c.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.y) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a.x - dx * t, z - a.y - dy * t)) }); return [d, i] }).sort((a, b) => a[0] - b[0]).slice(0, 2)
  console.log(x, z, 'bâtiments les plus proches (m, n°)', near.map(([d, i]) => `${d.toFixed(2)} n°${i}`).join(', '))
}
