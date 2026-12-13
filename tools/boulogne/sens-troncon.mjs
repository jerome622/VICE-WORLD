// node tools/boulogne/sens-troncon.mjs <secteur> <index> — cap compas du tronçon dans le sens de ses points (s croissant) :
// pour releves-routes.ts, « droite » est à droite quand on avance dans ce sens, « gauche » à gauche.
import { readFileSync } from 'node:fs'
const [id, i] = process.argv.slice(2)
const r = JSON.parse(readFileSync(new URL(`../../public/data/boulogne/${id}.json`, import.meta.url), 'utf8')).roads[Number(i)]
if (!r) { console.error('tronçon absent'); process.exit(1) }
const n = r.pts.length / 3, k = Math.max(1, Math.floor(n / 2))
const at = (j) => [r.pts[j * 3] / 10, r.pts[j * 3 + 2] / 10]
const [a, b] = [at(k - 1), at(k)]
const cap = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360) % 360
console.log(`${id}#${i} ${r.kind} : cap ${Math.round(cap)}° (0 = nord, 90 = est), milieu x${((a[0] + b[0]) / 2).toFixed(1)} z${((a[1] + b[1]) / 2).toFixed(1)}`)
