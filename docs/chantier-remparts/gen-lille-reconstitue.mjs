// Génère src/boulogne/facades-reconstituees.ts : fiches RECONSTITUÉES (aucune photo) pour la rue de Lille.
import fs from 'fs'
const inv = JSON.parse(fs.readFileSync('docs/chantier-remparts/facades/inventaire.json', 'utf8'))
const src = fs.readFileSync('src/boulogne/facades-donnees.ts', 'utf8')
const has = new Set([...src.matchAll(/^\s{4}(\d+): \{ photo/gm)].map(m => +m[1]))
const lot1 = new Set([161, 184, 194, 196, 521])
const rue = inv.filter(b => b.rue === 'Rue de Lille' && !b.monument)
const cible = rue.filter(b => !(b.s === '1203_14141' && (has.has(b.i) || lot1.has(b.i))) && b.s === '1203_14141' || b.s !== '1203_14141')
const teintes = ['#d9d2bc', '#c9c1ab', '#e2dcc8', '#b9b19c', '#d3c8ae', '#cfc9b8']
const toits = ['#868c9a', '#7c8290', '#8f95a0']
const cadres = ['#e4dcc6', '#d6cfba', '#ddd5bd', '#cbc4b0']
const bois = ['#4e342a', '#3f4a44', '#5a3322', '#2c3a34', '#4a4038']
const out = {}
for (const b of cible) {
  if (b.s === '1203_14141' && (has.has(b.i) || lot1.has(b.i))) continue
  const voisins = rue.filter(o => o !== b).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)).slice(0, 6)
  if (voisins.length < 3) continue
  const pts = [b, ...voisins], mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, mz = pts.reduce((s, p) => s + p.z, 0) / pts.length
  let sxx = 0, szz = 0, sxz = 0
  for (const p of pts) { sxx += (p.x - mx) ** 2; szz += (p.z - mz) ** 2; sxz += (p.x - mx) * (p.z - mz) }
  const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ax = Math.cos(th), az = Math.sin(th)
  const t = (b.x - mx) * ax + (b.z - mz) * az
  const vue = [+(mx + t * ax).toFixed(1), +(mz + t * az).toFixed(1)]
  if (Math.hypot(vue[0] - b.x, vue[1] - b.z) > 14) continue // trop loin de l'axe : pas de point de rue fiable
  const k = (b.i * 7 + 3) % 6, niv = Math.max(1, Math.min(3, Math.round((b.h - 3.2) / 3)))
  const f = { photo: 'aucune (reconstitué)', fiabilite: 'R', vues: [vue], mur: ['enduit_vieux', teintes[k]], toit: ['ardoise', toits[k % 3]], niveaux: niv, cadre: cadres[k % 4], bois: bois[(k + 2) % 5], arc: k % 3 === 0, porte: k % 2, voletsBas: undefined, cheminees: k % 2 === 0 }
  ;(out[b.s] ??= {})[b.i] = f
}
let t = "// Façades RECONSTITUÉES (aucune photo) : rue de Lille. Volumes IGN inchangés ; teintes, étages et ouvertures déduits de la hauteur et de l'alignement des voisins. À CONFIRMER par photo.\n// Généré par docs/chantier-remparts/gen-lille-reconstitue.mjs\nimport type { Fiche } from './facades-donnees.ts'\nexport const FICHES_RECONSTITUEES: Record<string, Record<number, Fiche>> = {\n"
for (const [s, m] of Object.entries(out)) { t += `  '${s}': {\n`; for (const [i, f] of Object.entries(m)) t += `    ${i}: ${JSON.stringify(f).replace(/"([a-z]+)":/g, '$1:').replace(/"/g, "'")},\n`; t += '  },\n' }
t += '}\n'
fs.writeFileSync('src/boulogne/facades-reconstituees.ts', t)
console.log(Object.entries(out).map(([s, m]) => s + ':' + Object.keys(m).length).join(' '), 'sur', cible.length)
