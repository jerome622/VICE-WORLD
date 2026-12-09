// relevé temporaire des enseignes automatiques (nécessite la ligne //TMP dans commerces.ts)
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-commerces')
await b.open('http://localhost:5173/boulogne.html?boulogne=1&heure=13&x=680&z=90')
await b.settle(90000)
const list = (await b.run('window.__e')) ?? []
for (const [n, x, z] of [['mairie', 643.8, 107.5], ['beffroi', 636.4, 104.7], ['place', 692.9, 118], ['pharmacie', 696.2, 89.2], ['minireves', 703.9, 99.5], ['annonciades', 624, 50], ['hair', 614.8, 24.9], ['swan', 729.3, 67.6]])
  console.log(n, JSON.stringify(list.filter((s) => Math.hypot(s[0] - x, s[2] - z) < 9)))
b.close()
