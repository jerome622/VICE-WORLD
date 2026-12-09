// captures avant (&remparts=non) / après. Argument : noms de vues (vide = toutes). vue = [œil x, œil z, hauteur œil, cible x, cible z, hauteur cible]
import { readFileSync, writeFileSync } from 'node:fs'
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
import { heightAt } from '../../../../src/boulogne/data.ts'
import { footprint, inside } from '../../../../src/boulogne/batiments.ts'
import { FICHES } from '../../../../src/boulogne/facades-donnees.ts'
import { frontOf, sides } from '../../../../src/boulogne/facades-rendu.ts'
const S = {}; for (const s of ['1203_14141', '1204_14141']) S[s] = JSON.parse(readFileSync(new URL(`../../../../public/data/boulogne/${s}.json`, import.meta.url)))
const sol = (x, z) => heightAt(x < 750 ? S['1203_14141'] : S['1204_14141'], x, z)
const prints = {}; for (const s in S) prints[s] = S[s].buildings.map((b) => footprint(b.ring))
// œil en face de la façade principale, reculé tant que rien ne bouche la vue
function auto(s, i) {
  const f = FICHES[s][i], e = frontOf(sides(prints[s][i].points), f.vues[0])
  const m = e.at(e.length / 2, 0)
  let d = 1
  while (d < 14) { const q = e.at(e.length / 2, d + 1); if (Object.values(prints).some((l) => l.some((p, k) => inside(p.points, q.x, q.y)))) break; d += 0.5 }
  const q = e.at(e.length / 2, Math.max(1, d))
  return [q.x, q.y, 3, m.x, m.y, d < 9 ? 6 : 5]
}
const VUES = {
  mairie: [668, 100, 4, 644, 114, 6], henry: [712, 134, 3, 690, 112, 5],
  saintjean: [602, 31, 3, 611, 3, 7], puits: [659, 136, 4, 637, 158, 6], balance: [815, 74, 3, 790, 46, 5],
  resistance: [603, 56, 4, 628, 34, 9], godefroy: [672, 104, 4, 695, 82, 6], remparts: [674, 106, 4, 692, 125, 6],
  desandrouin: [668, 108, 4, 645, 133, 6], parvis: [767, -15, 5, 755, 2, 5], bernet: [885, 22, 4, 866, 8, 4],
  chateau: [866, 42, 3, 851, 33, 6], oratoire: auto('1203_14141', 35),
}
const want = process.argv.slice(2)
const b = await openBrowser('F:/VICE-WORLD-tests/profil-facades', 1280, 800)
for (const [nom, [x, z, hy, tx, tz, th]] of Object.entries(VUES)) {
  if (want.length && !want.includes(nom)) continue
  for (const [version, extra] of [['avant', '&remparts=non'], ['apres', '']]) {
    const y = sol(x, z) + hy, cap = Math.atan2(-(tx - x), -(tz - z)), pente = Math.atan2(sol(tx, tz) + th - y, Math.hypot(tx - x, tz - z))
    await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=moyen&x=${x}&y=${y}&z=${z}${extra}`)
    for (let i = 0; i < 80 && !(await b.run('Boolean(window.__cam)')); i++) await sleep(500)
    await b.run(`window.__cam(${x}, ${y}, ${z}, ${cap}, ${pente})`)
    const manque = await b.settle(90000)
    await b.run(`for (const e of document.body.children) if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'`)
    await sleep(2500)
    writeFileSync(new URL(`../captures/${nom}-${version}.jpg`, import.meta.url), await b.shot('jpeg'))
    console.log(nom, version, manque.join())
  }
}
console.log('erreurs', JSON.stringify(b.errors.slice(0, 3)))
b.close()
