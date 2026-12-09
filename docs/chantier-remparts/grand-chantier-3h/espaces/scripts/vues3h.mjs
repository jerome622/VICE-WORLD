// Captures invisibles : node vues.mjs <dossier> [noms...]  (&remparts=non si dossier = avant)
import { writeFileSync } from 'node:fs'
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
const dir = process.argv[2], heure = process.argv[3], only = process.argv.slice(4)
// nom : caméra x,z, hauteur au-dessus du sol ; cible x,z, hauteur ; altitude du sol de référence
const V = {
  'porte-neuve-dehors': [886, -108, 4, 871.5, -93, 5, 57.8],
  'porte-neuve-dedans': [853, -74, 4, 871.5, -93, 4, 57.8],
  'porte-dunes': [515, 8, 5, 540, 27, 5, 44.7],
  'porte-gayole': [803, 264, 5, 785, 244, 5, 52.3],
  'porte-degres': [566, 227, 3, 583, 209, 3, 47],
  'fontaine-louis16': [757, 229, 3, 765, 237, 2.5],
  'fontaine-bullant': [808, -18, 3, 798, -28, 1.5],
  'place-godefroy': [682, 112, 11, 662, 95, 0],
  'parterre-pres': [670, 104, 2.5, 662, 98, 0],
  'monument-guerre': [632, 92, 5, 645, 76, 1],
  'obelisque': [622, -90, 4, 610, -101, 3],
  'rosny': [838, 20, 3, 846, 11, 1.5],
  'souvenir': [560, 240, 4, 571, 229, 2],
  'placette': [585, 112, 9, 610, 137, 1],
  'bancs-ronde': [905, -5, 3, 899, -15, 0.8],
  'bancs-ronde2': [880, 20, 4, 898, 12, 1],
  'drapeaux': [665, 94, 14, 661.4, 89.2, 3],
  'stele': [649, 82, 10, 644.3, 77.3, 1],
  'rosny-buste': [847, 14, 25, 845.7, 11.2, 0],
  'angellier': [560, 152, 12, 556.5, 148.3, 1],
  'dessus': [700, 61, 520, 700, 60, 0, 50],
}
const b = await openBrowser('F:/VICE-WORLD-tests/profil-espaces3h', 1100, 700)
for (const [nom, [cx, cz, h, tx, tz, th, sol]] of Object.entries(V)) {
  if (only.length && !only.includes(nom)) continue
  await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=moyen&heure=${heure}&x=${cx}&y=90&z=${cz}${''}`)
  for (let i = 0; i < 80 && !(await b.run('Boolean(window.__cam)')); i++) await sleep(500)
  await b.run(`window.__cam(${cx}, 100, ${cz}, 0, -0.6)`); await b.settle(60000)
  const g = sol ?? await b.run(`window.__monde.height(${tx}, ${tz})`)
  const y = g + h, d = Math.hypot(tx - cx, tz - cz)
  await b.run(`window.__cam(${cx}, ${y}, ${cz}, ${Math.atan2(cx - tx, cz - tz)}, ${Math.atan2(g + th - y, d)})`)
  await b.run(`for (const e of document.body.children) if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'`)
  await sleep(3000)
  writeFileSync(`F:/VICE-WORLD/docs/chantier-remparts/grand-chantier-3h/espaces/${dir}/${nom}-h${heure}.jpg`, await b.shot('jpeg'))
}
console.log('erreurs', JSON.stringify(b.errors.slice(0, 5)))
b.close()
