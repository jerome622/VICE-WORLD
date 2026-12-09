import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const dir = new URL('../photos/', import.meta.url)
const data = JSON.parse(readFileSync(new URL('../commons.json', import.meta.url)))
const keep = /^File:(Boulogne-sur-Mer, (the |house|die |a row)|Boulogne-sur-Mer, the house|Boulogne-sur-Mer \(62\), (parvis|place de la R)|Boulogne-sur-Mer - Ville Haute - (Place|Rue Saint-Jean|Rue de Bernet)|Boulogne-sur-Mer - (Hôtel Desandrouin|Place Godefroy)|Boulogne 0(06|17)|Ville Fortif|Hôtel)/
const all = new Map(); for (const l of Object.values(data)) for (const p of l) if (keep.test(p.titre) && p.mini) all.set(p.titre, p)
let n = 0; const table = []
for (const p of [...all.values()].sort((a, b) => a.titre.localeCompare(b.titre))) {
  const nom = String(++n).padStart(2, '0') + '-' + p.titre.slice(5).replace(/Boulogne-sur-Mer[ ,\-()62]*/, '').replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 55) + '.jpg'
  table.push(`| ${nom} | [page](${p.page}) | ${p.auteur} | ${p.licence} | ${p.date ?? '?'} |`)
  if (existsSync(new URL(nom, dir))) continue
  await new Promise((r) => setTimeout(r, 1500))
  const r = await fetch(p.mini, { headers: { 'User-Agent': 'inventaire-photos/1.0' } })
  if (!r.ok) { console.log(r.status, nom); continue }
  writeFileSync(new URL(nom, dir), Buffer.from(await r.arrayBuffer()))
}
writeFileSync(new URL('../SOURCES.md', import.meta.url), '# Photos Wikimedia Commons (consultées le 09/12/2026)\n\n| Fichier | Source | Auteur | Licence | Date |\n|---|---|---|---|---|\n' + table.join('\n') + '\n')
console.log(n)
