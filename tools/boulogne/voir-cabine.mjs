// Essai de la vue conducteur du bus : monter (E), capture, V (vue de derrière), capture, V (retour cabine), capture. node voir-cabine.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code) => b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' })); dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('KeyE'); await sleep(3000)
  writeFileSync(`${process.argv[2]}-1cabine.png`, await b.shot())
  await key('KeyV'); await sleep(3000); writeFileSync(`${process.argv[2]}-2derriere.png`, await b.shot())
  await key('KeyV'); await sleep(3000); writeFileSync(`${process.argv[2]}-3cabine.png`, await b.shot())
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
