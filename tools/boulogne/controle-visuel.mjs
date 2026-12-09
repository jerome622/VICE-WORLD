// node tools/boulogne/controle-visuel.mjs [--tout] — passe dans les 314 secteurs : une vue aérienne et une vue
// au sol chacun. Reprenable. Images dans F:/VICE-WORLD-tests/p8/secteurs, mesures dans docs/CONTROLE-VISUEL.json.
import { mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { openBrowser, sleep } from './navigateur.mjs'
import { heightAt } from '../../src/boulogne/data.ts'

const root = new URL('../../', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(`public/data/boulogne/${n}.json`, root), 'utf8'))
const out = 'F:/VICE-WORLD-tests/p8/secteurs'
mkdirSync(out, { recursive: true })
const track = new URL('docs/CONTROLE-VISUEL.json', root)
const done = process.argv.includes('--tout') ? {} : await readFile(track, 'utf8').then(JSON.parse, () => ({}))
const manifest = await read('manifest')
// balayage en serpentin : chaque secteur est voisin du précédent, les raccordements sont chargés ensemble
const tiles = [...manifest.tiles].sort((a, b) => a.x - b.x || ((a.x / 500) % 2 ? b.z - a.z : a.z - b.z))
const URL_JEU = 'http://localhost:5173/boulogne.html?boulogne=1&q=moyen&heure=11'
let browser = null, since = 0
const start = async () => {
  browser?.close()
  browser = await openBrowser()
  await browser.open(URL_JEU)
  await sleep(1000)
  await browser.settle(60000)
  await browser.run(`document.querySelector('#hud').style.display = 'none'; 1`)
  since = 0
}
try {
  for (const tile of tiles) {
    if (done[tile.id]) continue
    if (!browser || since >= 60) await start()
    since++
    const sector = await read(tile.id)
    const cx = sector.x / 10 + 250, cz = sector.z / 10 + 250
    const entry = { zone: tile.zone ?? '', erreurs: 0 }
    const before = browser.errors.length
    const view = async (name, x, y, z, cap, pente) => {
      await browser.run(`window.__cam(${x}, ${y}, ${z}, ${cap}, ${pente}); 1`)
      await sleep(300)
      const missing = await browser.settle(25000)
      writeFileSync(`${out}/${tile.id}-${name}.jpg`, await browser.shot('jpeg'))
      const info = await browser.run('window.__boulogne().info')
      return { nonPrets: missing, appels: info?.calls ?? 0, triangles: info?.triangles ?? 0 }
    }
    entry.air = await view('air', cx, Math.max(...sector.heights) / 10 + 520, cz + 1, 0, -1.569)
    // au sol : sur la rue la plus proche du centre
    let best = null
    for (const r of sector.roads) for (let i = 3; !r.level && i < r.pts.length; i += 3) {
      const ax = r.pts[i - 3] / 10, az = r.pts[i - 1] / 10, bx = r.pts[i] / 10, bz = r.pts[i + 2] / 10, x = (ax + bx) / 2, z = (az + bz) / 2
      const d = Math.hypot(x - cx, z - cz)
      if (Math.abs(x - cx) < 240 && Math.abs(z - cz) < 240 && (!best || d < best.d)) best = { x, z, d, cap: Math.atan2(-(bx - ax), -(bz - az)) }
    }
    const spot = best ?? { x: cx, z: cz, cap: 0 }
    entry.rue = Boolean(best)
    entry.sol = await view('sol', spot.x, Math.max(0.2, heightAt(sector, spot.x, spot.z)) + 2.2, spot.z, spot.cap, -0.04)
    entry.erreurs = browser.errors.length - before
    done[tile.id] = entry
    writeFileSync(track, JSON.stringify(done, null, 1))
    if (Object.keys(done).length % 20 === 0) console.log(Object.keys(done).length, '/', tiles.length)
  }
  console.log('terminé', Object.keys(done).length, 'erreurs', browser?.errors.slice(0, 5))
} finally { browser?.close() }
