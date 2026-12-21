// Captures invisibles de la camion (style camion) dans le jeu Boulogne : garée, montée, vue volant, puis en roulant. node voir-camion.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
const find = async () => JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => Math.abs(c.box.hl - 2.665) < 0.012 && Math.abs(c.box.hw - 1.14) < 0.05)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 200 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const m = await find(); if (!m) { console.log('camion introuvable', JSON.stringify(JSON.parse(await b.run('JSON.stringify(__voitures())')).map((c) => [c.box.hl, c.box.hw]))); process.exit(1) }
  const h = m.heading
  console.log('camion', JSON.stringify(m))
  await b.run(`__tp(${m.x + Math.cos(h) * 3.4}, ${m.z - Math.sin(h) * 3.4}, ${h})`)
  await sleep(2500); await b.settle(90000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 5], ['avant', h + 3.14, 5], ['arriere', h, 5], ['trois-quarts', h + 0.8, 5]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(2000); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  await key('keydown', 'KeyV'); await key('keyup', 'KeyV'); await sleep(1500); await b.run(`__cap(${h})`); await sleep(1500)
  writeFileSync(`${prefix}-volant.png`, await b.shot())
  await b.run(`__cap(${h}, 0.5)`); await sleep(1200); writeFileSync(`${prefix}-compteurs.png`, await b.shot()); await b.run(`__cap(${h}, 0.03)`); await sleep(800)
  await key('keydown', 'KeyA'); await sleep(700); writeFileSync(`${prefix}-volant-gauche.png`, await b.shot()); await key('keyup', 'KeyA')
  await key('keydown', 'KeyV'); await key('keyup', 'KeyV'); await sleep(800)
  console.log('avant', JSON.stringify(await find()))
  await key('keydown', 'KeyW'); await sleep(3000); console.log('apres W', JSON.stringify(await find())); await key('keydown', 'KeyA'); await sleep(900)
  await b.run(`__zoom(5); __cap(${h + 1.9})`); writeFileSync(`${prefix}-roule.png`, await b.shot())
  await key('keyup', 'KeyA'); await key('keyup', 'KeyW')
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
