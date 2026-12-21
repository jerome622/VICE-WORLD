// Essai de conduite du fauteuil fauteuil : monter (E), captures sous plusieurs angles, puis rouler et tourner. node voir-crusher-conduite.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  const m = all.find((c) => Math.abs(c.box.hl - 0.56) < 0.005 && Math.abs(c.box.hw - 0.35) < 0.005), h = m.heading
  const mo = all.find((c) => Math.abs(c.box.hl - 0.65) < 0.01 && Math.abs(c.box.hw - 0.43) < 0.01), dx = m.x - mo.x, dz = m.z - mo.z, dl = Math.hypot(dx, dz) // on se place derrière le vélo, du côté opposé à la mobylette
  await b.run(`__tp(${m.x + dx / dl * 1.7}, ${m.z + dz / dl * 1.7}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 3.3], ['trois-quarts', h + 0.8, 3.6], ['avant', h + 3.14, 3.6]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(2000); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  const pos = async () => JSON.stringify((JSON.parse(await b.run('JSON.stringify(__voitures())'))).find((c) => Math.abs(c.box.hl - 0.56) < 0.005 && Math.abs(c.box.hw - 0.35) < 0.005))
  console.log('avant', await pos())
  await key('keydown', 'KeyW'); await sleep(2500); console.log('apres W', await pos()); await key('keydown', 'KeyA'); await sleep(900)
  await b.run(`__zoom(3.8); __cap(${h + 1.9})`)
  writeFileSync(`${prefix}-roule.png`, await b.shot())
  await key('keyup', 'KeyA'); await key('keyup', 'KeyW')
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
