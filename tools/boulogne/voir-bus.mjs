// Captures invisibles du bus dans le jeu Boulogne : le joueur monte dans le bus (touche E) puis la caméra de poursuite le montre.
// node voir-bus.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code) => b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' })); dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())')); const bus = all.find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('KeyE'); await sleep(2500)
  console.log('positions', JSON.stringify(all.map((c) => [Math.round(c.x * 10) / 10, Math.round(c.z * 10) / 10]))); console.log('jeu', await b.run('JSON.stringify(__jeu())'))
  writeFileSync(`${prefix}-monte.png`, await b.shot())
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 14], ['avant', h + 2.6, 9], ['arriere', h, 9]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(2500); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
