// écart entre chaque côté dessiné et l'emprise : doit rester petit
import { readFileSync } from 'node:fs'
import { footprint } from '../../../../src/boulogne/batiments.ts'
import { sides } from '../../../../src/boulogne/facades-rendu.ts'
import { FICHES } from '../../../../src/boulogne/facades-donnees.ts'
let worst = 0
for (const [s, fiches] of Object.entries(FICHES)) {
  const sector = JSON.parse(readFileSync(new URL(`../../../../public/data/boulogne/${s}.json`, import.meta.url)))
  for (const i of Object.keys(fiches)) {
    const p = footprint(sector.buildings[i].ring).points
    for (const e of sides(p)) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const q = e.at(e.length * t, 0)
      const d = Math.min(...p.map((a, k) => { const b = p[(k + 1) % p.length], dx = b.x - a.x, dz = b.y - a.y, u = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(q.x - a.x - dx * u, q.y - a.y - dz * u) }))
      if (d > 0.45) console.log(i, e.length.toFixed(1), d.toFixed(2))
      worst = Math.max(worst, d)
    }
  }
}
console.log('pire écart', worst.toFixed(2))
