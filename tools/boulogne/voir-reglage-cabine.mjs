// Essai de F4 : monter, F4, bouger la hauteur, capture, bouton Par défaut, F4 pour fermer. node voir-reglage-cabine.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code) => b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' })); dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`)
const panelVisible = () => b.run(`[...document.querySelectorAll('div')].some(d => d.textContent.startsWith('Place du conducteur') && d.style.display === 'block')`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  console.log('F4 à pied : panneau =', await (async () => { await key('F4'); await sleep(300); return panelVisible() })())
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('KeyE'); await sleep(2500)
  await key('F4'); await sleep(500); console.log('F4 dans le bus : panneau =', await panelVisible())
  await b.run(`(() => { const r = document.querySelectorAll('input[type=range]'); const set = (i, v) => { r[i].value = v; r[i].dispatchEvent(new Event('input')) }; set(1, 2.5); set(2, -3.5) })()`)
  await sleep(1500); writeFileSync(`${process.argv[2]}-haut.png`, await b.shot())
  console.log('mémoire :', await b.run(`localStorage.getItem('boulogne-bus-conducteur')`))
  await b.run(`[...document.querySelectorAll('button')].find(x => x.textContent === 'Par défaut').click()`); await sleep(1000)
  console.log('après Par défaut :', await b.run(`localStorage.getItem('boulogne-bus-conducteur')`))
  await key('F4'); await sleep(500); console.log('après F4 : panneau =', await panelVisible())
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
