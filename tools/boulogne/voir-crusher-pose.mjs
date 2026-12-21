// Réglage à chaud du pilote du vélo Crusher : node voir-crusher-pose.mjs préfixe '{"place":{"y":-0.145,"z":0.2},"pose":{"Bip01_Spine":[28,0,0]}}'
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync } from 'node:fs'
const prefix = process.argv[2], reglage = process.argv[3] ?? '{}'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  const m = all.find((c) => Math.abs(c.box.hl - 0.65) < 0.01 && Math.abs(c.box.hw - 0.43) < 0.01), h = m.heading
  const mo = all.find((c) => Math.abs(c.box.hl - 0.68) < 0.01), dx = m.x - mo.x, dz = m.z - mo.z, dl = Math.hypot(dx, dz)
  await b.run(`__tp(${m.x + dx / dl * 1.7}, ${m.z + dz / dl * 1.7}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2000)
  await b.run(`(() => { const r = JSON.parse(${JSON.stringify(reglage)}); const p = window.__pilotes.scooter7; Object.assign(p.PLACE, r.place ?? {}); for (const [k, v] of Object.entries(r.pose ?? {})) p.POSE[k] = v; p.apply() })()`)
  await sleep(500)
  for (const [name, yaw, zoom] of [['cote', h + 1.57, 2.6], ['avant', h + 3.14 - 0.6, 2.6], ['dessus', h + 1.0, 3]]) { await b.run(`__zoom(${zoom}); __cap(${yaw})`); await sleep(1500); writeFileSync(`${prefix}-${name}.png`, await b.shot()) }
  console.log('erreurs :', b.errors.slice(0, 5))
} finally { b.close() }
