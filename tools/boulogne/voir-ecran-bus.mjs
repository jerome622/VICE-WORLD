// Essai invisible du menu de l'écran du bus : monter (E), ouvrir (M), écrire, valider, fermer (Échap). node voir-ecran-bus.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2]
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code, target = 'window') => b.run(`${target}.dispatchEvent(new KeyboardEvent('keydown', { code: '${code}', bubbles: true })); ${target}.dispatchEvent(new KeyboardEvent('keyup', { code: '${code}', bubbles: true }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('KeyM'); console.log('M à pied : panneau visible =', await b.run(`[...document.querySelectorAll('div')].some((d) => d.textContent === 'Écran du bus' && d.parentElement.style.display === 'block')`))
  await key('KeyE'); await sleep(2500)
  await key('KeyM'); await sleep(500)
  console.log('M dans le bus : panneau visible =', await b.run(`[...document.querySelectorAll('div')].some((d) => d.textContent === 'Écran du bus' && d.parentElement.style.display === 'block')`))
  console.log('focus dans le champ =', await b.run(`document.activeElement?.tagName`))
  writeFileSync(`${prefix}-menu.png`, await b.shot())
  await b.run(`const i = document.querySelector('input[placeholder="Texte à afficher"]'); i.value = 'service spécial 7'; i.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true }))`)
  console.log('texte enregistré =', await b.run(`localStorage.getItem('boulogne-bus-ecran')`))
  await b.run(`const i = document.querySelector('input[placeholder="Texte à afficher"]'); i.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }))`)
  await b.run(`document.querySelector('input[placeholder="Texte à afficher"]').dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }))`)
  await sleep(500)
  console.log('après Échap, panneau visible =', await b.run(`[...document.querySelectorAll('div')].some((d) => d.textContent === 'Écran du bus' && d.parentElement.style.display === 'block')`))
  await b.run('__zoom(9); __cap(0)'); await sleep(2500); writeFileSync(`${prefix}-avant.png`, await b.shot())
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
