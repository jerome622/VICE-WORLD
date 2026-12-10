// Liste de suivi des façades à l'intérieur des remparts : node tools/boulogne/suivi-facades.mjs > docs/FACADES-SUIVI.csv
// statut : sans-fiche (volume IGN seul) | reconstitue (fiche sans photo) | photo (fiche relevée sur photo) | lot1 | verifie-sv (fiche vérifiée face à Street View) ; à tenir à jour dans docs/FACADES-VERIFIEES.json
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { footprint } from '../../src/boulogne/batiments.ts'
import { inRemparts, REMPARTS_SECTORS } from '../../src/boulogne/remparts.ts'
import { FICHES } from '../../src/boulogne/facades-donnees.ts'
import { FICHES_RECONSTITUEES } from '../../src/boulogne/facades-reconstituees.ts'
import { FICHES_RUES } from '../../src/boulogne/facades-reconstituees-rues.ts'
import { LOT1 } from '../../src/boulogne/lille-lot1.ts'
const verified = existsSync('docs/FACADES-VERIFIEES.json') ? JSON.parse(await readFile('docs/FACADES-VERIFIEES.json', 'utf8')) : {}
const out = ['secteur,indice,x,z,hauteur,rue_osm,statut,note']
const perRue = {}
for (const id of REMPARTS_SECTORS) {
  const s = JSON.parse(await readFile(`public/data/boulogne/${id}.json`, 'utf8'))
  const osm = JSON.parse(await readFile(`public/data/boulogne/${id}.osm.json`, 'utf8'))
  const segs = osm.lines.filter((l) => l.name && /^(highway)$/.test('highway') && l.highway).flatMap((l) => l.segments.map((g) => [l.name, ...g]))
  s.buildings.forEach((b, i) => {
    const pts = footprint(b.ring).points
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cz = pts.reduce((a, p) => a + p.y, 0) / pts.length
    if (!inRemparts(cx, cz)) return
    let best = ['(sans nom)', 1e9]
    for (const [n, ax, az, bx, bz] of segs) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / l)), d = Math.hypot(cx - ax - dx * t, cz - az - dz * t); if (d < best[1]) best = [n, d] }
    const rue = best[1] < 25 ? best[0] : '(sans nom)'
    const f = FICHES[id]?.[i] ? 'photo' : (FICHES_RECONSTITUEES[id]?.[i] || FICHES_RUES[id]?.[i]) ? 'reconstitue' : (id === '1203_14141' && LOT1.includes(i)) ? 'lot1' : 'sans-fiche'
    const key = `${id}:${i}`, v = verified[key]
    const statut = v ? 'verifie-sv' : f
    perRue[rue] = perRue[rue] ?? { n: 0, v: 0 }; perRue[rue].n++; if (v) perRue[rue].v++
    out.push([id, i, cx.toFixed(1), cz.toFixed(1), b.h ?? '', JSON.stringify(rue).replace(/"/g, ''), statut, v ?? ''].join(','))
  })
}
console.log(out.join('\n'))
console.error(Object.entries(perRue).sort((a, b) => b[1].n - a[1].n).map(([r, v]) => `${r}: ${v.n} (${v.v} vérifiés)`).join('\n'))
console.error('TOTAL', out.length - 1)
