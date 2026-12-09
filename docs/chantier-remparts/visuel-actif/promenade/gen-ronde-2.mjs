// Génère src/boulogne/chemins-de-ronde-2.ts : chemin de ronde sur les chaînes de courtines choisies (argv : numéros de chaîne par départ, ex. 535,28).
import fs from 'fs'
import { chains, M } from './chaines.mjs'
const choix = process.argv.slice(2) // "x,z" approximatifs du début de chaîne
const all = M.walls.filter((w) => w[5] - w[4] > 4)
const cx = all.reduce((s, w) => s + (w[0] + w[2]) / 2, 0) / all.length, cz = all.reduce((s, w) => s + (w[1] + w[3]) / 2, 0) / all.length
const start = (c) => (c[0].rev ? [c[0].w[2], c[0].w[3]] : [c[0].w[0], c[0].w[1]])
const out = []
for (const c of chains) {
  const [sx, sz] = start(c)
  const sel = choix.map((k) => k.split(':')).find(([xy]) => { const [a, b] = xy.split(',').map(Number); return Math.hypot(a - sx, b - sz) < 8 })
  if (!sel) continue
  let coupe = Number(sel[1] ?? 0), pre = sel[2] ? sel[2].split(',').map(Number) : null // coupe : points ignorés au départ (tour de la porte) ; pre : point de raccord avec le tablier de la porte
  const n = c.length
  const top = c.map((s) => s.w[5])
  // sommet lissé par segment (moyenne mobile ±6), pour que le chemin suive la pente sans marches
  const sm = top.map((_, i) => { let t = 0, k = 0; for (let j = Math.max(0, i - 6); j <= Math.min(n - 1, i + 6); j++) { t += top[j]; k++ } return t / k })
  const pts = [], sign = []
  c.forEach((s, i) => {
    const [x0, z0, x1, z1] = s.rev ? [s.w[2], s.w[3], s.w[0], s.w[1]] : [s.w[0], s.w[1], s.w[2], s.w[3]]
    const [o0, p0, o1, p1] = s.w, L = Math.hypot(o1 - o0, p1 - p0) || 1, nx = -(p1 - p0) / L, nz = (o1 - o0) / L // normale gauche du segment tel qu'il est dans monuments.json
    sign.push(((o0 + o1) / 2 - cx) * nx + ((p0 + p1) / 2 - cz) * nz > 0 ? 1 : -1)
    if (i === 0) pts.push([x0, sm[0], z0])
    pts.push([x1, i + 1 < n ? (sm[i] + sm[i + 1]) / 2 : sm[i], z1])
  })
  // les bouts de chaîne qui épousent le contour d'une tour de porte sont écartés : le chemin s'arrête à 1,5 m de la tour (rayon de la tour + 1,5 m ; 8 m à la porte Neuve, tours à éperons)
  const centres = M.gates.flatMap((g) => { const small = g.half < 3, r = small ? 2 : 3.6, R = g.name === 'Porte Neuve' ? 8 : r + 1.5; return [-1, 1].map((sd) => ({ x: g.x + g.ux * sd * (g.half + r - 0.6), z: g.z + g.uz * sd * (g.half + r - 0.6), R })) })
  const loin = (p) => centres.every((q) => Math.hypot(p[0] - q.x, p[2] - q.z) > q.R)
  const iL = pts.findIndex(loin), jL = pts.length - 1 - [...pts].reverse().findIndex(loin)
  coupe = Math.max(coupe, iL < 0 ? 0 : iL)
  const fin = Math.max(n - jL, Number(sel[3] ?? 0)), pts2 = (pre ? [pre] : []).concat(pts.slice(coupe, pts.length - fin))
  if (pre && pts2.length > 1) { // la marche à la jonction : le tablier de la porte (surface 52,05) garde la main dans 2,4 m ; la pente de raccord est choisie pour atteindre ce niveau à cette distance
    const d = Math.hypot(pts2[1][0] - pre[0], pts2[1][2] - pre[2]), f = Math.min(0.9, 2.4 / d), cible = Number(sel[4] ?? 52.05) - 0.19
    pts2[0][1] = (cible - f * pts2[1][1]) / (1 - f)
  }
  const gard = (arr) => arr.slice(coupe, n - fin) // seuls les segments sous le chemin gardent parapets et dalle
  out.push({ idx: gard(c.map((s) => s.i)), sommet: gard(sm), cote: gard(sign), pts: pts2 })
}
let t = "// Chemins de ronde RECONSTITUÉS sur les hautes courtines (voir docs/chantier-remparts/visuel-actif/promenade). Généré par gen-ronde.mjs.\n"
t += "// cote : +1 si le côté gauche du segment (sens de monuments.json) est l'extérieur de l'enceinte. Hauteurs : sommet lissé des courtines IGN/OSM.\n"
t += `import type { Ronde } from './chemins-de-ronde.ts'\n//{ idx: number[]; sommet: number[]; cote: number[]; pts: Array<[number, number, number]> }\nexport const RONDES2: Ronde[] = ${JSON.stringify(out.map((r) => ({ ...r, sommet: r.sommet.map((v) => +v.toFixed(2)), pts: r.pts.map((p) => p.map((v) => +v.toFixed(2))) })))}\n`
fs.writeFileSync('F:/VICE-WORLD/src/boulogne/chemins-de-ronde-2.ts', t)
console.log('chaînes retenues', out.length, out.map((r) => r.idx.length))
