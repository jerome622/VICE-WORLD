// Captures invisibles du scooter de mobilité dans le jeu Boulogne (garé devant l'autobus).
// node voir-mobilite.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  console.log('boîtes', JSON.stringify(all.map((c) => [c.box.hl, c.box.hw])))
  const m = all.find((c) => Math.abs(c.box.hl - 0.68) < 0.04), h = m.heading
  console.log('scooter de mobilité', JSON.stringify(m))
  await b.run(`__tp(${m.x + Math.cos(h) * 1.6}, ${m.z - Math.sin(h) * 1.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 2.5], ['avant', h + 2.6, 2.5], ['arriere', h, 2.5], ['trois-quarts', h + 0.8, 3]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(2500); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
