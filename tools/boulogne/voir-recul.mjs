// Essai de la caméra de recul : monter, tenir la marche arrière (S), capturer pendant et après. node voir-recul.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const tap = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await tap('keydown', 'KeyE'); await tap('keyup', 'KeyE'); await sleep(2500)
  writeFileSync(`${process.argv[2]}-0avant.png`, await b.shot())
  await tap('keydown', 'KeyS'); await sleep(2500)
  writeFileSync(`${process.argv[2]}-1recul.png`, await b.shot())
  console.log('vitesse :', await b.run(`JSON.stringify(__voitures().find((c) => c.box.hl > 5))`))
  await tap('keyup', 'KeyS'); await sleep(4000)
  writeFileSync(`${process.argv[2]}-2arret.png`, await b.shot())
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
