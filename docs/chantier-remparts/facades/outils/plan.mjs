// plan.png : emprises avec index (a = 1203_14141, b = 1204_14141, c = 1203_14140, d = 1204_14140) et numéros BAN. Argument : x0 z0 largeur hauteur nom
import { readFileSync, writeFileSync } from 'node:fs'
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
const inv = JSON.parse(readFileSync(new URL('../inventaire.json', import.meta.url)))
const code = { '1203_14141': 'a', '1204_14141': 'b', '1203_14140': 'c', '1204_14140': 'd' }
const S = {}; for (const s of Object.keys(code)) S[s] = JSON.parse(readFileSync(new URL(`../../../../public/data/boulogne/${s}.json`, import.meta.url)))
const b = await openBrowser('F:/VICE-WORLD-tests/profil-facades', 1600, 1200)
const zones = [['plan-stjean', 530, -35, 100, 75], ['plan-balance', 780, 20, 90, 68]]
for (const [nom, x0, z0, w, h] of zones) {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="${x0} ${z0} ${w} ${h}" style="background:#fff">`
  for (const e of inv) {
    const r = S[e.s].buildings[e.i].ring, pts = []; for (let k = 0; k < r.length; k += 2) pts.push(r[k] / 10 + ',' + r[k + 1] / 10)
    svg += `<polygon points="${pts.join(' ')}" fill="${e.monument ? '#bbb' : '#f2e3c0'}" stroke="#000" stroke-width="0.2"/>`
  }
  for (const e of inv) svg += `<text x="${e.x}" y="${e.z}" font-size="1.7" text-anchor="middle">${code[e.s]}${e.i}</text><text x="${e.x}" y="${e.z + 1.8}" font-size="1.6" text-anchor="middle" fill="#c00">${e.numero} ${e.rue.replace(/Rue |Place /, '').slice(0, 8)}</text>`
  await b.send('Page.navigate', { url: 'data:text/html;charset=utf-8;base64,' + Buffer.from('<body style="margin:0">' + svg + '</svg>').toString('base64') })
  await sleep(1200)
  writeFileSync(new URL(`../captures/${nom}.jpg`, import.meta.url), await b.shot('jpeg'))
}
b.close()
