// node vues-rues.mjs <etiquette> <heure> [non] [filtre,filtre] — 2 vues par rue (dans le sens, puis en sens inverse)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { openBrowser, sleep } from '../../../../../VICE-WORLD-tests/nav-sols.mjs'
process.env.CDP_PORT = '9411'
const [tag, heure = '11', non, filtre] = process.argv.slice(2), off = non === 'non' ? '&remparts=non' : ''
const only = filtre?.split(',')
const vues = JSON.parse(readFileSync('vues-rues.json', 'utf8')).filter((v) => !only || only.some((o) => v.nom.includes(o)))
const b = await openBrowser('F:/VICE-WORLD-tests/profil-sols3h-b', 1280, 720)
const run0 = b.run
b.run = async (e) => { for (let i = 0; i < 6; i++) { try { const r = await run0(e); return r } catch { await sleep(3000) } } }
const set0 = b.settle
b.settle = async (l) => { for (let i = 0; i < 6; i++) { try { return await set0(l) } catch { await sleep(3000) } } }
await b.open(`http://localhost:5173/boulogne.html?boulogne=1&q=moyen&heure=${heure}&cycle=0&x=${vues[0].x}&y=60&z=${vues[0].z}${off}`)
for (let i = 0; i < 80 && !(await b.run('Boolean(window.__cam)')); i++) await sleep(500)
for (const v of vues) for (const [k, cap] of [['a', v.cap], ['b', v.cap + Math.PI]]) {
  const f = `captures/${v.nom.replace(/[^A-Za-z0-9]/g, '_')}-${k}-${heure}h-${tag}.jpg`
  if (existsSync(f)) continue
  const e0 = b.errors.length
  await b.run(`window.__cam(${v.x}, 60, ${v.z}, ${cap}, 0.1)`); await b.settle(90000)
  const y = (await b.run(`window.__monde.height(${v.x}, ${v.z})`)) + 1.7
  await b.run(`window.__cam(${v.x}, ${y}, ${v.z}, ${cap}, -0.08)`)
  await b.run(`for (const e of document.body.children) if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'`)
  await sleep(2000)
  writeFileSync(f, await b.shot('jpeg')); console.log(f, 'erreurs', b.errors.length - e0)
}
b.close()
