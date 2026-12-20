// Essai du réglage des rétroviseurs (F3) : monter, ouvrir F3, régler le rétroviseur gauche (-12, 0, +12), captures. node voir-retros.mjs préfixe
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (code) => b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' })); dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`)
const regler = (i, v) => b.run(`{ const r = [...document.querySelectorAll('div')].find((d) => d.firstChild?.textContent === 'Rétroviseurs').querySelectorAll('input'); const e = r[${i}]; e.value = '${v}'; e.dispatchEvent(new Event('input')) }`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const bus = JSON.parse(await b.run('JSON.stringify(__voitures())')).find((c) => c.box.hl > 5), h = bus.heading
  await b.run(`__tp(${bus.x + Math.cos(h) * 2.6}, ${bus.z - Math.sin(h) * 2.6}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('KeyE'); await sleep(2500)
  await key('F3'); await sleep(800)
  writeFileSync(`${process.argv[2]}-0panneau.png`, await b.shot())
  for (const [n, v] of [['a', -12], ['b', 0], ['c', 12]]) { await regler(0, v); await sleep(1200); writeFileSync(`${process.argv[2]}-h${n}.png`, await b.shot()) }
  await regler(0, 0)
  for (const [n, v] of [['a', -12], ['c', 12]]) { await regler(1, v); await sleep(1200); writeFileSync(`${process.argv[2]}-v${n}.png`, await b.shot()) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
