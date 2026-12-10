// usage : node tools/boulogne/verifie.mjs "texte" 1203_14141:277 ...        (ajoute à docs/FACADES-VERIFIEES.json)
//         node tools/boulogne/verifie.mjs --etat a-corriger|documente|reconstitue|non-rattachable "texte" 1203_14141:845 ...   (docs/FACADES-ETAT.json ; --etat efface pour retirer)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const [a, ...rest] = process.argv.slice(2)
if (a === '--etat') {
  const f = 'docs/FACADES-ETAT.json', j = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}
  const [statut, texte, ...cles] = rest
  for (const k of cles) statut === 'efface' ? delete j[k] : (j[k] = { statut, note: texte })
  writeFileSync(f, JSON.stringify(j, null, 1) + '\n')
} else {
  const f = 'docs/FACADES-VERIFIEES.json', j = JSON.parse(readFileSync(f, 'utf8'))
  for (const k of rest) j[k] = a
  writeFileSync(f, JSON.stringify(j, null, 1) + '\n')
}
