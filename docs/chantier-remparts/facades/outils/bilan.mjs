import { readFileSync, writeFileSync } from 'node:fs'
import { FICHES } from '../../../../src/boulogne/facades-donnees.ts'
const inv = JSON.parse(readFileSync(new URL('../inventaire.json', import.meta.url)))
const rows = Object.entries(FICHES).flatMap(([s, l]) => Object.entries(l).map(([i, f]) => { const b = inv.find((b) => b.s === s && b.i === +i); return `| ${b.rue} | ${b.numero} | ${s} ${i} | ${b.h} | ${f.photo} | ${f.fiabilite === 'C' ? 'CONFIRMÉ' : 'PROBABLE'} |` }))
rows.push('| Parvis Notre-Dame | 1 | 1204_14141 196 (face parvis seule) | 10.1 | 15 | PROBABLE |')
rows.sort()
writeFileSync(new URL('../BATIMENTS-CORRIGES.md', import.meta.url), `# Bâtiments corrigés (${rows.length})\n\nCONFIRMÉ / PROBABLE porte sur l'identification du bâtiment. Teintes, dimensions des détails et faces non photographiées : ESTIMÉ.\n\n| Rue | N° | Secteur et index | h IGN | Photo (SOURCES.md) | Fiabilité |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`)
const c = Object.values(FICHES).flatMap((l) => Object.values(l)).filter((f) => f.fiabilite === 'C').length
console.log(rows.length, 'dont confirmés', c, '| inventaire', inv.length)
