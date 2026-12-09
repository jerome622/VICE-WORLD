// node voiture.mjs [q] [début] [nombre] — pilote automatique (suit l'axe, n'évite rien) sur chaque chaussée des remparts
import { readFile } from 'node:fs/promises'
import { openBrowser, sleep } from '../../../../../VICE-WORLD-tests/nav-sols.mjs'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../../src/boulogne/remparts.ts'
const [q = '', first = '0', count = '99'] = process.argv.slice(2)
const D = new URL('../../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const roads = [], names = []
for (const id of IDS) {
  const s = await read(`${id}.json`)
  for (const l of (await read(`${id}.osm.json`)).lines) if (l.highway && l.name) for (const g of l.segments) names.push([l.name, ...g])
  for (const r of s.roads) {
    if (r.kind === 'Sentier' || r.kind === 'Escalier' || r.level) continue
    const p = Array.from({ length: r.pts.length / 3 }, (_, i) => [r.pts[i * 3] / 10, r.pts[i * 3 + 2] / 10]).filter(([x, z]) => inRemparts(x, z))
    const path = p.slice(0, 1)
    for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 5); for (let k = 1; k <= n; k++) path.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]) }
    if (path.length > 6) roads.push(path)
  }
}
const nameAt = ([x, z]) => names.map(([n, ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - ax - dx * t, z - az - dz * t), n] }).sort((a, b) => a[0] - b[0])[0]?.[1]
const key = (t, c) => `window.dispatchEvent(new KeyboardEvent('${t}',{code:'${c}'}))`
const b = await openBrowser('F:/VICE-WORLD-tests/profil-sols', 800, 500)
console.log('voies', roads.length)
for (let n = Number(first), tries = 0; n < Math.min(roads.length, Number(first) + Number(count)); n++) {
  try {
  const path = roads[n], h = Math.atan2(-(path[1][0] - path[0][0]), -(path[1][1] - path[0][1]))
  await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=bas&jeu=1&heure=14&x=${path[0][0]}&z=${path[0][1]}${q}`)
  for (let i = 0; i < 120 && !(await b.run('window.__jeu?.().visible')); i++) await sleep(500)
  await sleep(6000)
  await b.run(`window.__auto(${path[0][0]}, ${path[0][1]}, ${h})`)
  await b.run(`window.__tp(${path[0][0] + Math.cos(h) * 2}, ${path[0][1] - Math.sin(h) * 2}, ${h})`)
  await sleep(800); await b.run(key('keydown', 'KeyE')); await sleep(150); await b.run(key('keyup', 'KeyE')); await sleep(1500)
  let driving = await b.run('window.__jeu().driving')
  for (let t = 0; t < 3 && driving !== 0; t++) { await b.run(`window.__tp(${path[0][0] + Math.cos(h) * 1.5}, ${path[0][1] - Math.sin(h) * 1.5}, ${h})`); await sleep(1000); await b.run(key('keydown', 'KeyE')); await sleep(150); await b.run(key('keyup', 'KeyE')); await sleep(1500); driving = await b.run('window.__jeu().driving') }
  const held = new Set(), hold = async (c, on) => { if (held.has(c) !== on) { on ? held.add(c) : held.delete(c); await b.run(key(on ? 'keydown' : 'keyup', c)) } }
  let k = 1, last = null, stuck = 0, p = path[0], low = 0, high = 0
  for (let i = 0; driving === 0 && i < 900 && k < path.length && stuck < 30; i++) {
    const [car, y] = await b.run(`(() => { const c = window.__voitures()[0]; return [c, c.y - window.__monde.height(c.x, c.z)] })()`)
    p = [car.x, car.z]; low = Math.min(low, y); high = Math.max(high, y)
    if (Math.hypot(path[k][0] - p[0], path[k][1] - p[1]) < 3.5) { k++; continue }
    const want = Math.atan2(-(path[k][0] - p[0]), -(path[k][1] - p[1])), err = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading))
    await hold('KeyA', err > 0.1); await hold('KeyD', err < -0.1); await hold('KeyW', Math.abs(car.kmh) < 12)
    stuck = last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.05 ? stuck + 1 : 0
    last = p
    await sleep(100)
  }
  for (const c of [...held]) await hold(c, false)
  console.log(n, nameAt(path[path.length >> 1]), `départ ${path[0].map((v) => v.toFixed(0))}`, driving !== 0 ? 'PAS MONTÉ' : `${k}/${path.length} ${k >= path.length ? 'passe' : 'arrêt en ' + p.map((v) => v.toFixed(1))}`, `sol ${low.toFixed(2)} ${high.toFixed(2)}`)
    tries = 0
  } catch (e) { if (++tries < 4) n--; else { tries = 0; console.log(n, 'ESSAI IMPOSSIBLE', e.message) } } // un autre agent enregistre : la page se recharge
}
console.log('erreurs', JSON.stringify(b.errors.slice(0, 3)))
b.close()
