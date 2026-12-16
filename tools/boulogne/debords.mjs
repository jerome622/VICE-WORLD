// node tools/boulogne/debords.mjs — tronçons de rue qui débordent sur un secteur voisin (src/boulogne/debords.json).
// Un secteur ne connaît que ses propres rues : sans cette liste, ses haies, arbres et voitures bouchaient celles du voisin.
// À relancer après un nouveau téléchargement des secteurs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const D = new URL('../../public/data/boulogne/', import.meta.url), out = {}
const secteurs = new Map(readdirSync(D).filter((f) => /^\d+_\d+\.json$/.test(f)).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, D)))]))
for (const [id, s] of secteurs) for (const r of s.roads) {
  if (r.level > 0) continue
  for (let i = 3; i < r.pts.length; i += 3) {
    const [ax, az, bx, bz] = [r.pts[i - 3], r.pts[i - 1], r.pts[i], r.pts[i + 2]].map((v) => v / 10), m = r.w / 2 + 1
    for (const [autre, t] of secteurs) {
      const x0 = t.x / 10, z0 = t.z / 10, c = t.size / 10
      if (autre !== id && Math.max(ax, bx) + m > x0 && Math.min(ax, bx) - m < x0 + c && Math.max(az, bz) + m > z0 && Math.min(az, bz) - m < z0 + c) (out[autre] ??= []).push([ax, az, bx, bz, r.w / 2])
    }
  }
}
writeFileSync(new URL('../../src/boulogne/debords.json', import.meta.url), JSON.stringify(out))
console.log(Object.keys(out).length, 'secteurs,', Object.values(out).reduce((n, l) => n + l.length, 0), 'tronçons')
