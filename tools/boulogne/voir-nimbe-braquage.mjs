// Essai de conduite du Nimbe Nimbe : monter (E), captures sous plusieurs angles, puis rouler et tourner. node voir-crusher-conduite.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  const m = all.find((c) => Math.abs(c.box.hl - 0.875) < 0.005 && Math.abs(c.box.hw - 0.415) < 0.01), h = m.heading
  const mo = all.find((c) => Math.abs(c.box.hl - 0.56) < 0.005 && Math.abs(c.box.hw - 0.35) < 0.005), dx = m.x - mo.x, dz = m.z - mo.z, dl = Math.hypot(dx, dz) // on se place derrière le vélo, du côté opposé à la mobylette
  await b.run(`__tp(${m.x + dx / dl * 1.7}, ${m.z + dz / dl * 1.7}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  await key('keydown', 'KeyW'); await sleep(900); await key('keydown', 'KeyA'); await sleep(900)
  for (const [name, yaw, zoom] of [['braque-avant', h + 3.14, 3.2], ['braque-cote', h + 1.57, 3.0], ['braque-dessus', h + 2.6, 3.0]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(1200); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  await key('keyup', 'KeyA'); await key('keyup', 'KeyW'); await key('keydown', 'KeyD'); await sleep(900)
  await b.run(`__zoom(3.2); __cap(${h + 3.14})`); await sleep(1200); writeFileSync(`${prefix}-braque-droite.png`, await b.shot()); await key('keyup', 'KeyD')
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
