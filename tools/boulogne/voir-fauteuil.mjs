// Captures invisibles du vélo fauteuil dans le jeu Boulogne (garé derrière la Motobécane). node voir-crusher.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  console.log('voitures', JSON.stringify(all.map((c) => [c.style, c.box?.hl, c.box?.hw])))
  console.log(JSON.stringify(all.map((c) => [c.style, c.box?.hl, c.box?.hw]))); const m = all.find((c) => Math.abs(c.box.hl - 0.56) < 0.005 && Math.abs(c.box.hw - 0.35) < 0.005), h = m.heading
  await b.run(`__tp(${m.x + Math.cos(h) * 1.6}, ${m.z - Math.sin(h) * 1.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 1.3], ['avant', h + 2.6, 1.3], ['arriere', h, 1.3], ['trois-quarts', h + 0.8, 1.5]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(2500); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
