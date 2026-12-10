// usage : node tools/boulogne/verifie.mjs "texte" 1203_14141:277 1203_14141:272 ...  (ajoute à docs/FACADES-VERIFIEES.json)
import { readFileSync, writeFileSync } from 'node:fs'
const f = 'docs/FACADES-VERIFIEES.json', j = JSON.parse(readFileSync(f, 'utf8'))
for (const k of process.argv.slice(3)) j[k] = process.argv[2]
writeFileSync(f, JSON.stringify(j, null, 1) + '\n')
