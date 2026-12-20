// Captures invisibles de la vue volant (touche V) pour plusieurs véhicules du jeu Boulogne.
// node voir-volant.mjs préfixe indice,indice,...
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2], list = process.argv[3].split(',').map(Number)
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code) => b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' })); dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  for (const n of list) {
    const all = JSON.parse(await b.run('JSON.stringify(__voitures())')), c = all[n], h = c.heading
    await b.run(`__tp(${c.x + Math.cos(h) * (c.box.hw + 0.9)}, ${c.z - Math.sin(h) * (c.box.hw + 0.9)}, ${h})`)
    await sleep(2500); await b.settle(60000)
    await key('KeyE'); await sleep(2000)
    await key('KeyV'); await sleep(2500)
    writeFileSync(`${prefix}-${n}.png`, await b.shot())
    console.log(n, 'hl', c.box.hl, 'jeu', await b.run('JSON.stringify(__jeu())'))
    await key('KeyE'); await sleep(1500)
  }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
