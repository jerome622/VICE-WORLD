// node tools/boulogne/troncons-proches.mjs <secteur> <x> <z> [rayon=60] [cap compas de la vue] — tronçons proches d'un point avec leur cap (sens des points) ;
// avec le cap de la vue, dit si « gauche/droite » du relevé est à gauche/droite de la photo (même sens) ou inversé (sens opposé).
import { readFileSync, readdirSync } from 'node:fs'
const [id, X, Z, R = '60', V] = process.argv.slice(2)
const D = new URL('../../public/data/boulogne/', import.meta.url)
// secteur « * » : tous les secteurs (utile quand on ne connaît que x et z)
const ids = id === '*' ? readdirSync(D).filter((f) => /^\d{4}_\d{5}\.json$/.test(f)).map((f) => f.slice(0, 10)) : [id]
const dir = (a, b) => (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360) % 360
for (const sid of ids) { const j = JSON.parse(readFileSync(new URL(`${sid}.json`, D), 'utf8'))
j.roads.forEach((r, i) => {
  if (r.level < 0 || r.kind === 'Escalier' || r.kind === 'Sentier') return
  const pts = []; for (let p = 0; p < r.pts.length; p += 3) pts.push([r.pts[p] / 10, r.pts[p + 2] / 10])
  let best = 1e9, k = 1
  for (let p = 1; p < pts.length; p++) { const d = Math.hypot((pts[p][0] + pts[p - 1][0]) / 2 - X, (pts[p][1] + pts[p - 1][1]) / 2 - Z); if (d < best) { best = d; k = p } }
  if (best > Number(R)) return
  const cap = dir(pts[k - 1], pts[k]), same = V === undefined ? '' : Math.abs(((cap - Number(V) + 540) % 360) - 180) < 90 ? ' | MÊME sens que la vue : gauche/droite = ceux de la photo' : ' | sens OPPOSÉ à la vue : gauche/droite inversés'
  console.log(`${sid}#${i} ${r.kind} larg ${r.w} à ${Math.round(best)} m, cap ${Math.round(cap)}°${same}`)
})
}
