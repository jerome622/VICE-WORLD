// Essai invisible : le guidon tourne avec les roues. node voir-direction.mjs préfixe indice-voiture
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2], n = Number(process.argv[3])
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())')), c = all[n], h = c.heading
  await b.run(`__tp(${c.x + Math.cos(h) * (c.box.hw + Number(process.env.OFF ?? 0.9))}, ${c.z - Math.sin(h) * (c.box.hw + Number(process.env.OFF ?? 0.9))}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2000)
  console.log('demandé', n, 'monté', JSON.parse(await b.run('JSON.stringify(__jeu())')).driving)
  for (const [name, hold] of [['droit', null], ['gauche', 'KeyA'], ['droite', 'KeyD']]) {
    if (hold) { await key('keydown', hold); await sleep(1500) }
    if (process.argv[4] === 'V' || process.argv[4] === 'C') { if (process.argv[4] === 'V' && !hold && name === 'droit') { await key('keydown', 'KeyV'); await key('keyup', 'KeyV') } await sleep(1500) } else { await b.run(`__zoom(3.2); __cap(${h} + ${process.env.YAW ?? 0.5})`); await sleep(1500) }
    writeFileSync(`${prefix}-${name}.png`, await b.shot())
    if (hold) { await key('keyup', hold); await sleep(800) }
  }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
