// Captures invisibles à pied autour du bus (sans monter dedans) : le joueur se place à une distance et un angle donnés. node voir-bus-pied.mjs préfixe '[[nom,angle,distance,regard],...]'
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  for (const [name, angle, dist, look] of JSON.parse(process.argv[3])) {
    const a = h + angle, x = bus.x + Math.cos(a) * dist, z = bus.z - Math.sin(a) * dist
    await b.run(`__tp(${x}, ${z}, ${a + look})`); await sleep(2500); await b.settle(60000)
    await b.run(`__cap(${a + look})`); await sleep(1500)
    writeFileSync(`${process.argv[2]}-${name}.png`, await b.shot())
  }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
