// Essai invisible : pour chaque véhicule, on se place à 1 m de son flanc, E, W 1,2 s, et on vérifie que c'est bien celui-là qui a bougé.
import { openBrowser, sleep } from './navigateur.mjs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
const list = async () => JSON.parse(await b.run('JSON.stringify(__voitures())'))
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 200 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = await list()
  const targets = all.map((c, i) => ({ ...c, i })).filter((c) => c.box.hl < 3).filter((c) => c.i >= Number(process.argv[2] ?? 0) && c.i < Number(process.argv[3] ?? 99))
  for (const t of targets) {
    const h = t.heading, d = t.box.hw + 1.0
    await b.run(`__tp(${t.x + Math.cos(h) * d}, ${t.z - Math.sin(h) * d}, ${h})`)
    await sleep(2500); await b.settle(90000)
    const before = await list()
    await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(1200)
    await key('keydown', 'KeyW'); await sleep(1200); await key('keyup', 'KeyW')
    const after = await list()
    const moved = after.map((c, i) => Math.hypot(c.x - before[i].x, c.z - before[i].z) > 0.15 ? i : -1).filter((i) => i >= 0)
    console.log(`visé #${t.i} (hl ${t.box.hl}, hw ${t.box.hw}) -> a bougé : ${JSON.stringify(moved)} ${moved.length === 1 && moved[0] === t.i ? 'OK' : 'ERREUR'}`)
    await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(800)
  }
  console.log('erreurs :', b.errors.slice(0, 3))
} finally { b.close() }
