// Les quatre portes restent franchissables (rayon 1 m le long de l'axe, de -12 à +12 m) et les parterres n'obstruent pas les rues.
import { readFileSync } from 'node:fs'
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
const gates = JSON.parse(readFileSync('F:/VICE-WORLD/public/data/boulogne/monuments.json')).gates
const b = await openBrowser('F:/VICE-WORLD-tests/profil-espaces', 900, 600)
for (const off of ['', '&remparts=non']) for (const g of gates.filter((g) => !process.argv[2] || g.name.includes(process.argv[2]))) {
  await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=moyen&x=${g.x}&y=90&z=${g.z}${off}`)
  for (let i = 0; i < 80 && !(await b.run('Boolean(window.__cam)')); i++) await sleep(500)
  await b.run(`window.__cam(${g.x}, 90, ${g.z}, 0, -0.6)`); await b.settle(60000)
  // pour chaque décalage latéral, le trajet est-il libre de bout en bout ?
  const free = await b.run(`(() => { const g = ${JSON.stringify(g)}, nx = -g.uz, nz = g.ux, out = []; for (let s = -3; s <= 3; s += 0.5) { let ok = true; for (let d = -12; d <= 12; d += 0.25) if (window.__monde.blocked(g.x + g.ux * s + nx * d, g.z + g.uz * s + nz * d, ${g.half < 3 ? 0.3 : 1}) === 'obstacle') { ok = false; break } if (ok) out.push(s) } return out })()`)
  console.log(off || 'après', g.name, JSON.stringify(free))
}
console.log('erreurs', JSON.stringify(b.errors.slice(0, 3)))
b.close()
