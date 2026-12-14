// node tools/boulogne/rails-convertir.mjs — rails-brut.json (IGN, Lambert-93) → public/data/boulogne/rails.json (mètres du jeu : x = est, z = sud)
// chaque voie : { n: nombre de voies, p: -1 tunnel / 0 sol / 1 pont, s: voie de service, pts: [x, z, altitude, …] } ; gares : { nom, pts }
import { readFile, writeFile } from 'node:fs/promises'
const O = { e: 601250, n: 7070750 }
const brut = JSON.parse(await readFile(new URL('./rails-brut.json', import.meta.url), 'utf8'))
const r = (v) => Math.round(v * 10) / 10
const conv = ([e, n, z = 0]) => [r(e - O.e), r(O.n - n), r(z)]
const lignes = []
for (const f of brut['BDTOPO_V3:troncon_de_voie_ferree']) {
  const p = f.properties
  if (p.etat_de_l_objet && p.etat_de_l_objet !== 'En service') continue
  const parts = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const c of parts) lignes.push({ n: Math.min(2, p.nombre_de_voies || 1), p: Number(p.position_par_rapport_au_sol) || 0, s: p.nature === 'Voie de service', pts: c.flatMap(conv) })
}
const gares = []
for (const f of brut['BDTOPO_V3:equipement_de_transport']) {
  const p = f.properties
  if (!/Gare (voyageurs|fret)|Arrêt voyageurs|Aire de triage/.test(p.nature || '')) continue
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const [ring] of polys) gares.push({ nom: p.toponyme || p.nature, nature: p.nature, pts: ring.flatMap((c) => conv(c).slice(0, 2)) })
}
await writeFile(new URL('../../public/data/boulogne/rails.json', import.meta.url), JSON.stringify({ lignes, gares }))
console.log(lignes.length, 'voies', gares.length, 'gares', lignes.reduce((a, l) => a + l.pts.length / 3, 0), 'points')
