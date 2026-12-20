// Essai de conduite de la Drafter : monter (E), accélérer (W), tourner (A), captures. node voir-drafter-conduite.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())')); const car = all.find((c) => c.box.hl > 2 && c.box.hl < 3), h = car.heading
  await b.run(`__tp(${car.x + Math.cos(h) * 2.4}, ${car.z - Math.sin(h) * 2.4}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  writeFileSync(`${process.argv[2]}-0monte.png`, await b.shot())
  await key('keydown', 'KeyW'); await sleep(2500)
  await key('keydown', 'KeyA'); await sleep(1200)
  writeFileSync(`${process.argv[2]}-1roule.png`, await b.shot())
  console.log('vitesse :', await b.run('JSON.stringify(__voitures().find((c) => c.box.hl > 2 && c.box.hl < 3))'))
  await key('keyup', 'KeyA'); await key('keyup', 'KeyW')
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
