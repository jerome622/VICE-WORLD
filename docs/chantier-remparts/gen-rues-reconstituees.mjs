// Génère src/boulogne/facades-reconstituees-rues.ts : fiches RECONSTITUÉES (aucune photo bâtiment par bâtiment) pour les rues de la Haute-Ville
// autres que la rue de Lille. Usage : node docs/chantier-remparts/gen-rues-reconstituees.mjs "Rue Saint-Martin" "Rue de la Providence" ...
// Le point de vue est pris à 1,6 m devant l'arête la plus proche d'une route. Style choisi par rue (caractère relevé sur Street View) puis varié par indice.
import fs from 'fs'
const inv = fs.readFileSync('docs/FACADES-SUIVI.csv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => { const c = l.split(','); return { s: c[0], i: +c[1], x: +c[2], z: +c[3], h: +c[4], rue: c[5], monument: false } })
const src = fs.readFileSync('src/boulogne/facades-donnees.ts', 'utf8') + (process.env.IGNORE_R ? '' : fs.readFileSync('src/boulogne/facades-reconstituees.ts', 'utf8')) // IGNORE_R=1 : refaire aussi les anciennes R de la rue de Lille (vues mal placées)
const rues = process.argv.slice(2)
const STYLES = JSON.parse(fs.readFileSync('docs/chantier-remparts/styles-rues.json', 'utf8'))
const old = fs.existsSync('src/boulogne/facades-reconstituees-rues.ts') ? fs.readFileSync('src/boulogne/facades-reconstituees-rues.ts', 'utf8') : ''
const out = {}
// reprise des rues déjà générées (lignes conservées sauf pour les rues redemandées)
const sect = {}
const load = (id) => sect[id] ??= JSON.parse(fs.readFileSync(`public/data/boulogne/${id}.json`, 'utf8'))
const has = (sec, i) => { const k = src.indexOf(`'${sec}': {`); while (k >= 0) { const e = src.indexOf('\n  },', k); return new RegExp(`^    ${i}: \\{ ?photo`, 'm').test(src.slice(k, e)) } return false }
const rnd = (n) => { let x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }
for (const b of inv) {
  if (!rues.includes(b.rue) || b.monument || b.h < 4.5) continue
  if ([650, 431, 432].includes(b.i) || (b.s === '1204_14141' && [161, 184, 194, 196, 521].includes(b.i))) continue // tribunal et voisins, lot 1 de la rue de Lille
  const S = load(b.s), q = S.buildings[b.i]; if (!q) continue
  if (Math.hypot(b.x - 606, b.z - 62) < 60) continue // place de la Résistance, tribunal, jardin du beffroi, rue Saint-Jean : zone protégée
  const ring = []; for (let k = 0; k < q.ring.length; k += 2) ring.push([q.ring[k] / 10, q.ring[k + 1] / 10])
  let area = 0; ring.forEach((p, k) => { const n = ring[(k + 1) % ring.length]; area += p[0] * n[1] - n[0] * p[1] })
  const sgn = Math.sign(area) || 1
  const segs = []
  for (const r of S.roads) { if (r.kind === 'Sentier' && b.rue !== 'Rue de Lille') continue; for (let k = 0; k + 5 < r.pts.length; k += 3) segs.push([r.pts[k] / 10, r.pts[k + 2] / 10, r.pts[k + 3] / 10, r.pts[k + 5] / 10]) }
  let best
  ring.forEach((p, k) => {
    const n = ring[(k + 1) % ring.length], dx = n[0] - p[0], dz = n[1] - p[1], L = Math.hypot(dx, dz); if (L < 2.2) return
    const nx = sgn * dz / L, nz = -sgn * dx / L // normale sortante
    const mx = (p[0] + n[0]) / 2, mz = (p[1] + n[1]) / 2, vx = mx + nx * 1.6, vz = mz + nz * 1.6
    let d = 1e9
    for (const [x1, z1, x2, z2] of segs) { const ex = x2 - x1, ez = z2 - z1, t = Math.max(0, Math.min(1, ((vx - x1) * ex + (vz - z1) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(vx - x1 - t * ex, vz - z1 - t * ez)) }
    const sc = L / (1 + d)
    if (d < 9 && (!best || sc > best.sc)) best = { sc, L, vue: [+vx.toFixed(1), +vz.toFixed(1)] }
  })
  if (!best) continue
  if (has(b.s, b.i)) continue
  const st = STYLES[b.rue] ?? STYLES.defaut, r = (k) => rnd(b.i * 31 + k), pick = (a, k) => a[Math.floor(r(k) * a.length)]
  const arch = pick(st.archetypes, 1), niv = Math.max(1, Math.min(4, Math.round((b.h - 3.4) / 2.9)))
  const f = { photo: `aucune (reconstitué : ${st.note})`.replace(/'/g, '’'), fiabilite: 'R', vues: [best.vue], mur: [arch.mur, pick(arch.teintes, 2)], toit: ['ardoise', pick(['#858b98', '#7c8290', '#8f95a0'], 3)], niveaux: niv, travees: Math.max(1, Math.round(best.L / 2.7)), cadre: pick(arch.cadres, 4), bois: pick(st.bois, 5), arc: false }
  f.porte = Math.floor(r(6) * Math.min(f.travees, 3))
  if (arch.gris) f.gris = true
  if (arch.volets && r(7) < arch.volets) f.volets = pick(st.volets, 8)
  if (arch.chaines) f.chaines = arch.chaines
  if (b.h > 8 && r(9) < 0.45) f.cheminees = true
  ;(out[b.s] ??= {})[b.i] = f
}
// fusion avec l'existant
const prev = {}
for (const m of old.matchAll(/^  '(\d+_\d+)': \{\n([\s\S]*?)^  \},/gm)) for (const l of m[2].split('\n')) { const mm = l.match(/^    (\d+): (.*),$/); if (mm) (prev[m[1]] ??= {})[mm[1]] = mm[2] }
const rueDe = new Map(inv.map(b => [b.s + ':' + b.i, b.rue]))
for (const [s, m] of Object.entries(prev)) for (const [i, txt] of Object.entries(m)) if (!rues.includes(rueDe.get(s + ':' + i)) && !(out[s]?.[i])) (out[s] ??= {})[i] = txt
let t = "// Façades RECONSTITUÉES des autres rues de la Haute-Ville (aucune photo bâtiment par bâtiment : style de la rue relevé sur Street View, variations par indice). À CONFIRMER.\n// Généré par docs/chantier-remparts/gen-rues-reconstituees.mjs\nimport type { Fiche } from './facades-donnees.ts'\n\nexport const FICHES_RUES: Record<string, Record<number, Fiche>> = {\n"
for (const [s, m] of Object.entries(out)) { t += `  '${s}': {\n`; for (const [i, f] of Object.entries(m)) t += `    ${i}: ${typeof f === 'string' ? f : JSON.stringify(f).replace(/"([a-z]+)":/g, '$1:').replace(/"/g, "'")},\n`; t += '  },\n' }
t += '}\n'
fs.writeFileSync('src/boulogne/facades-reconstituees-rues.ts', t)
console.log(Object.entries(out).map(([s, m]) => s + ':' + Object.keys(m).length).join(' '))
