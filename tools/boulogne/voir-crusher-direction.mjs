// Essai de conduite du vélo Crusher : monter (E), captures sous plusieurs angles, puis rouler et tourner. node voir-crusher-conduite.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  const m = all.find((c) => Math.abs(c.box.hl - 0.65) < 0.01 && Math.abs(c.box.hw - 0.43) < 0.01), h = m.heading
  const mo = all.find((c) => Math.abs(c.box.hl - 0.68) < 0.01), dx = m.x - mo.x, dz = m.z - mo.z, dl = Math.hypot(dx, dz) // on se place derrière le vélo, du côté opposé à la mobylette
  await b.run(`__tp(${m.x + dx / dl * 1.7}, ${m.z + dz / dl * 1.7}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  await key('keydown', 'KeyA'); await sleep(1500)
  for (const [name, yaw, zoom] of [['avant', h + 3.14 - 0.5, 2.6], ['dessus', h + 3.14, 2.6]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(1500); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  await key('keyup', 'KeyA')
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
