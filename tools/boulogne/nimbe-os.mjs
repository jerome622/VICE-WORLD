// Cherche la pose du pilote assis sur le scooter Nimbe (positions dans le repère du vélo). node crusher-os.mjs
import { openBrowser, sleep } from './navigateur.mjs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1280, 720)
const key = (type, code) => b.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}' }))`)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&jeu=1&q=moyen&heure=11')
  for (let i = 0; i < 160 && !(await b.run('window.__voitures?.().length > 0')); i++) await sleep(500)
  const all = JSON.parse(await b.run('JSON.stringify(__voitures())'))
  const m = all.find((c) => Math.abs(c.box.hl - 0.875) < 0.005 && Math.abs(c.box.hw - 0.415) < 0.01), h = m.heading
  const mo = all.find((c) => Math.abs(c.box.hl - 0.65) < 0.01 && Math.abs(c.box.hw - 0.43) < 0.01), dx = m.x - mo.x, dz = m.z - mo.z, dl = Math.hypot(dx, dz)
  await b.run(`__tp(${m.x + dx / dl * 1.7}, ${m.z + dz / dl * 1.7}, ${h})`)
  await sleep(2500); await b.settle(60000)
  await key('keydown', 'KeyE'); await key('keyup', 'KeyE'); await sleep(2000)
  const code = `(() => {
    const p = window.__pilotes.scooter9, group = p.model.parent.parent, frame = group.parent, V = (x, y, z) => ({ x, y, z })
    const at = (name) => { const v = p.model.getObjectByName(name).getWorldPosition(new p.model.position.constructor()); return frame.worldToLocal(v) }
    const T = { Bip01_L_Hand: V(-0.282, 1.027, -0.264), Bip01_R_Hand: V(0.282, 1.027, -0.264), Bip01_L_Foot: V(-0.17, 0.36, -0.04), Bip01_R_Foot: V(0.17, 0.36, -0.04), Bip01_Pelvis: V(0, 0.94, 0.41) }
    const W = { Bip01_Pelvis: 3 }
    const names = ['Bip01_Spine', 'Bip01_L_UpperArm', 'Bip01_R_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_Forearm', 'Bip01_L_Thigh', 'Bip01_R_Thigh', 'Bip01_L_Calf', 'Bip01_R_Calf']
    const init = () => ({ place: { y: p.PLACE.y, z: p.PLACE.z }, pose: Object.fromEntries(names.map((n) => [n, [...(p.POSE[n] ?? [0, 0, 0])]])) })
    const put = (s) => { Object.assign(p.PLACE, s.place); for (const n of names) p.POSE[n] = s.pose[n]; p.apply() }
    const base = init(); base.place.y = 0.03
    const err = (s) => { put(s); let e = 0; for (const n of names) s.pose[n].forEach((v, k) => { e += 1e-7 * (k === 1 ? 4 : 1) * (v - base.pose[n][k]) ** 2 }); for (const [n, t] of Object.entries(T)) { const a = at(n); e += (W[n] ?? 1) * ((a.x - t.x) ** 2 + (a.y - t.y) ** 2 + (a.z - t.z) ** 2) } return e }
    let best = JSON.parse(JSON.stringify(base)), be = err(best), step = 12, seed = 7
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5 }
    for (let it = 0; it < 6000; it++) {
      const c = JSON.parse(JSON.stringify(best)); const k = 1 + Math.floor((rnd() + 0.5) * 3)
      for (let q = 0; q < k; q++) { const r = rnd() + 0.5; if (r < 0.1) c.place.y += rnd() * 0.04; else if (r < 0.2) c.place.z += rnd() * 0.04; else { const n = names[Math.floor((rnd() + 0.5) * names.length) % names.length], a = Math.floor((rnd() + 0.5) * 3) % 3; c.pose[n][a] += rnd() * step } }
      const e = err(c); if (e < be) { best = c; be = e }
      if (it % 1500 === 1499) step = Math.max(1, step / 2)
    }
    put(best)
    return JSON.stringify({ err: be, mm: Math.sqrt(be) * 1000, best, hands: [at('Bip01_L_Hand'), at('Bip01_R_Hand')], feet: [at('Bip01_L_Foot'), at('Bip01_R_Foot')], pelvis: at('Bip01_Pelvis') })
  })()`
  console.log(await b.run(code))
} finally { b.close() }
