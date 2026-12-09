// node tools/boulogne/trajets.mjs [filtre] — vrais trajets dans le navigateur : le pilote appuie sur les touches du jeu.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { openBrowser, sleep } from './navigateur.mjs'
import { buildGraph, route } from '../../src/boulogne/data.ts'

const read = (f) => JSON.parse(readFileSync(`public/data/boulogne/${f}`, 'utf8'))
const manifest = read('manifest.json')
const nodes = buildGraph(manifest.tiles.map((t) => read(`${t.id}.json`)))
const nearest = (x, z) => nodes.reduce((best, n, i) => n.out.length && Math.hypot(n.x - x, n.z - z) < best[1] ? [i, Math.hypot(n.x - x, n.z - z)] : best, [-1, Infinity])[0]
// trajet par les rues d'environ `want` mètres depuis un point
function street(x, z, want = 350) {
  const from = nearest(x, z), seen = new Map([[from, 0]]), list = [from]
  for (let i = 0; i < list.length; i++) for (const e of nodes[list[i]].out) if (!seen.has(e.to) && seen.get(list[i]) < want) { seen.set(e.to, seen.get(list[i]) + e.length); list.push(e.to) }
  const to = list.reduce((a, b) => Math.hypot(nodes[b].x - x, nodes[b].z - z) > Math.hypot(nodes[a].x - x, nodes[a].z - z) ? b : a)
  return route(nodes, from, to).path.map((i) => [nodes[i].x, nodes[i].z])
}
const places = { centre: [250, 0], 'haute-ville': [700, 80], 'saint-martin': [1900, 0], outreau: [-1000, 2000], 'le-portel': [-2000, 2000], wimereux: [500, -4900], wimille: [1000, -1700] }
// un point tous les 1,5 m
const dense = (path) => path.slice(1).flatMap((c, i) => { const a = path[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 1.5)); return Array.from({ length: n }, (_, k) => [a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]) })
// porte : la vraie rue (ou le sentier) qui la traverse, 20 m de part et d'autre
const roads = manifest.tiles.flatMap((t) => read(`${t.id}.json`).roads).map((r) => ({ kind: r.kind, oneway: r.oneway, pts: dense(Array.from({ length: r.pts.length / 3 }, (_, i) => [r.pts[i * 3] / 10, r.pts[i * 3 + 2] / 10])) }))
const gates = read('monuments.json').gates.map((g) => {
  let best = [Infinity]
  for (const r of roads) r.pts.forEach((p, i) => { const d = Math.hypot(p[0] - g.x, p[1] - g.z); if (d < best[0]) best = [d, r, i] })
  const [d, r, i] = best, cut = r.pts.slice(Math.max(0, i - 14), i + 15)
  console.log(g.name, ':', r.kind, 'à', d.toFixed(1), 'm du centre du passage, sens', r.oneway)
  return [g.name, r.oneway < 0 ? cut.reverse() : cut]
})

// pilote exécuté dans la page : suit les points avec les touches Z Q S D
const PILOT = (path, car) => `new Promise((done) => {
  const path = ${JSON.stringify(path)}, car = ${car}
  const down = new Set(), key = (code, on) => { if (on === down.has(code)) return; on ? down.add(code) : down.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })) }
  let i = 1, tries = 0, back = 0, best = Infinity, since = performance.now(), frames = 0, walked = 0, last = null
  const start = since
  const count = () => { frames++; if (!finished) requestAnimationFrame(count) }
  let finished = false
  const end = (ok, p) => { finished = true; clearInterval(timer); for (const c of [...down]) key(c, false); done({ ok, cause: ok ? null : why(p), bloque: ok ? null : [Math.round(p.x), Math.round(p.z)], metres: Math.round(walked), ips: Math.round(frames * 1000 / (performance.now() - start)), point: i, points: path.length, reculs: tries }) }
  // ce qu'il y a autour du nez de la voiture (ou du piéton) au moment du blocage
  const why = (p) => {
    const w = window.__monde, h = p.heading ?? Math.atan2(-(path[i][0] - p.x), -(path[i][1] - p.z)), found = {}
    for (let f = 0.5; f <= 3.5; f += 0.5) for (const side of [-1, -0.5, 0, 0.5, 1]) {
      const x = p.x - Math.sin(h) * f + Math.cos(h) * side, z = p.z - Math.cos(h) * f - Math.sin(h) * side
      const k = w.blocked(x, z, 0.1) ?? (w.wall(x, z, 0.05) ? 'mur' : car && !w.drivable(x, z) ? 'hors chaussée' : null)
      if (k) found[k] = (found[k] ?? 0) + 1
    }
    return found
  }
  const timer = setInterval(() => {
    const state = car ? window.__voitures()[0] : null, pos = window.__jeu().pos
    const p = car ? state : { x: pos[0], z: pos[2] }
    if (last) walked += Math.hypot(p.x - last.x, p.z - last.z)
    last = { x: p.x, z: p.z }
    while (i < path.length - 1 && Math.hypot(path[i][0] - p.x, path[i][1] - p.z) < (car ? 4.5 : 1.8)) { i++; best = Infinity }
    const dx = path[i][0] - p.x, dz = path[i][1] - p.z, d = Math.hypot(dx, dz)
    if (i === path.length - 1 && d < (car ? 4.5 : 1.8)) return end(true, p)
    if (d < best - 0.5) { best = d; since = performance.now() }
    if (performance.now() - since > 3500) {
      if (!car || ++tries > 4) return end(false, p)
      since = performance.now(); back = since + 900; best = Infinity
    }
    if (performance.now() < back) { key('KeyW', false); key('KeyS', true); key('KeyA', tries % 2 === 0); key('KeyD', tries % 2 === 1); return }
    key('KeyS', false)
    const want = Math.atan2(-dx, -dz)
    if (!car) { window.__cap(want); key('KeyW', true); key('ShiftLeft', true); return }
    const turn = Math.atan2(Math.sin(want - state.heading), Math.cos(want - state.heading))
    key('KeyA', turn > 0.08); key('KeyD', turn < -0.08)
    key('KeyW', state.kmh < (Math.abs(turn) > 0.25 ? 8 : 18))
  }, 40)
  requestAnimationFrame(count)
})`

const only = process.argv[2]
const all = [...gates, ...Object.entries(places).map(([n, [x, z]]) => [n, dense(street(x, z))])].filter(([n]) => !only || n.includes(only))
mkdirSync('F:/VICE-WORLD-tests/p9', { recursive: true })
const b = await openBrowser()
const results = []
try {
  for (const [name, path] of all) for (const car of [false, true]) {
    const [a, c] = path, heading = Math.atan2(-(c[0] - a[0]), -(c[1] - a[1]))
    await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen')
    for (let i = 0; i < 120 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
    // le personnage va sur place (le décor se charge), puis la voiture
    await b.run(`__tp(${a[0]}, ${a[1]}, ${heading})`)
    await sleep(1500); await b.settle(45000)
    if (car) {
      const side = [a[0] + Math.cos(heading) * 1.8, a[1] - Math.sin(heading) * 1.8]
      await b.run(`__auto(${a[0]}, ${a[1]}, ${heading}); __tp(${side[0]}, ${side[1]}, ${heading})`)
      await sleep(500)
      await b.run(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }))`)
      await sleep(500)
      if (await b.run('__jeu().driving') !== 0) { results.push({ name, car, ok: false, note: 'impossible de monter' }); console.log(name, 'voiture : impossible de monter'); continue }
    }
    const r = await b.run(PILOT(path, car))
    results.push({ name, car, ...r })
    console.log(name.padEnd(18), car ? 'voiture' : 'à pied ', JSON.stringify(r))
    if (!r?.ok) writeFileSync(`F:/VICE-WORLD-tests/p9/bloque-${name.replaceAll(' ', '-')}-${car ? 'voiture' : 'pied'}.png`, await b.shot())
  }
  console.log('ERREURS :', b.errors.length ? b.errors.slice(0, 5) : 'aucune')
  writeFileSync('docs/PHASE9-CAPTURES/trajets.json', JSON.stringify(results, null, 1))
} finally { b.close() }
