// Captures invisibles de la camion (style camion) dans le jeu Boulogne : garée, montée, vue volant, puis en roulant. node voir-camion.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
const find = async () => JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => Math.abs(c.box.hl - 3.7) < 0.03 && Math.abs(c.box.hw - 1.29) < 0.05)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 200 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const m = await find(); if (!m) { console.log('camion introuvable', JSON.stringify(JSON.parse(await b.run('JSON.stringify(__voitures())')).map((c) => [c.box.hl, c.box.hw]))); process.exit(1) }
  const h = m.heading
  console.log('camion', JSON.stringify(m))
  await b.run(`__tp(${m.x + Math.cos(h) * 3.4}, ${m.z - Math.sin(h) * 3.4}, ${h})`)
  await sleep(2500); await b.settle(90000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2500)
  for (const [name, yaw, zoom] of [['bas-arriere', h, 8], ['bas-arriere-g', h - 0.6, 8]]) { await b.run(`__zoom(${zoom}); __cap(${yaw}, 0.12)`); await sleep(2000); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
} finally { b.close() }
