// node vues.mjs <suffixe> <heure> [nom…] — vues à hauteur d'homme, avec et sans &remparts=non
import { writeFileSync, mkdirSync } from 'node:fs'
import { openBrowser, sleep } from '../../../../../VICE-WORLD-tests/nav-sols.mjs'
const D = 'F:/VICE-WORLD/docs/chantier-remparts/sols/captures/'
mkdirSync(D, { recursive: true })
// [x, z, visé x, visé z, hauteur au-dessus du sol, pente]
const VUES = {
  bernet: [880, 30, 892, 14, 2.5, -0.35], parvis: [760, -5, 748, -22, 2, -0.3], aumont: [745, 245, 765, 249, 2, -0.3],
  oratoire: [712, 146, 725, 128, 2, -0.25], eveche: [722, -95, 745, -115, 2.5, -0.3], lillehaut: [807.9, -31.5, 840, -58, 1.7, -0.15],
  douves: [925, 50, 940, 62, 3, -0.35], saintjean: [660, -30, 640, -50, 2, -0.25], resistance: [700, 190, 690, 215, 2, -0.25],
}
const [suffixe = 'v', heure = '14', ...noms] = process.argv.slice(2)
const b = await openBrowser('F:/VICE-WORLD-tests/profil-sols', 1100, 700)
for (const [version, q] of [['avant', '&remparts=non'], ['apres', '']]) {
  await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=moyen&heure=${heure}&x=760&y=60&z=60${q}`)
  for (const nom of noms.length ? noms : Object.keys(VUES)) {
    const [x, z, tx, tz, h, pente] = VUES[nom] ?? nom.split(',').map(Number), cap = Math.atan2(-(tx - x), -(tz - z))
    await sleep(500)
    await b.run(`window.__cam(${x}, 60, ${z}, ${cap}, ${pente})`)
    await b.settle(90000)
    await b.run(`window.__cam(${x}, window.__monde.height(${x}, ${z}) + ${h}, ${z}, ${cap}, ${pente})`)
    await b.settle(60000); await sleep(1500)
    writeFileSync(`${D}${nom.replaceAll(',', '_')}-${heure}h-${suffixe}-${version}.jpg`, await b.shot('jpeg'))
    console.log(version, nom)
  }
}
console.log('erreurs', JSON.stringify(b.errors.slice(0, 5)))
b.close()
