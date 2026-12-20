// Essai du défilement : texte long mis en mémoire, deux captures de l'enseigne avant à un moment d'écart. node voir-defile.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  await b.run(`localStorage.setItem('boulogne-bus-ecran', 'BIENVENUE A BORD DU BUS MARINEO DIRECTION BOULOGNE CENTRE BONNE JOURNEE A TOUS')`)
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  const a = h + 1.5708, x = bus.x + Math.cos(a) * 6, z = bus.z - Math.sin(a) * 6
  await b.run(`__tp(${x}, ${z}, ${a + 1.5708})`); await sleep(2500); await b.settle(60000)
  await b.run(`__cap(${a + 1.5708})`); await sleep(1000)
  for (const n of [1, 2, 3]) { writeFileSync(`${process.argv[2]}-${n}.png`, await b.shot()); await sleep(1500) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
