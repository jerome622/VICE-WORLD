// captures face aux façades : node vues.mjs <suffixe> [paramètres d'adresse] [noms...]
import fs from 'node:fs'
import { openBrowser, sleep } from 'file:///F:/VICE-WORLD-tests/nav-sols.mjs'
const [suffix = 'apres', extra = '', ...only] = process.argv.slice(2)
// nom: [façade, distance, décalage le long, hauteur visée]
const V = {
  mairie: [[650, 109.3, 645.1, 116.5], 13, 0, 3.5], tabac: [[646.3, 106.6, 650, 109.3], 10, 0, 2.5], beffroi: [[635.5, 99.2, 640, 102.3], 8, 0, 2.5],
  place: [[685.6, 118.6, 691.6, 113.5], 9, -7, 2.5], pharmacie: [[695.7, 92.4, 689.5, 84.8], 13, 0, 3], minireves: [[701.2, 99.4, 704.4, 96.7], 4, -4, 2.5],
  annonciades: [[625.2, 55.7, 620.7, 49.2], 11, 0, 2.8], hair: [[612.8, 37.6, 606.4, 28.2], 11, 1.5, 2.8], swan: [[727.5, 68.2, 729.1, 66.2], 3, 6, 2.8],
  galerie: [[736.9, 55.4, 739.2, 52.3], 3.4, -0.9, 1], pieton: [[709.2, 79.6, 704.5, 84], 5.5, 2.4, 2.2], haute: [[778, 0.1, 788.2, -8.7], 4, 7, 3.5],
}
const dir = new URL('../captures/', import.meta.url)
fs.mkdirSync(dir, { recursive: true })
const b = await openBrowser('F:/VICE-WORLD-tests/profil-commerces')
await b.open(`http://localhost:5173/boulogne.html?boulogne=1&heure=13&x=680&z=90${extra}`)
console.log('chargement', await b.settle(90000))
for (const [name, [[ax, az, bx, bz], d, along, h]] of Object.entries(V)) {
  if (only.length && !only.includes(name)) continue
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx
  const tx = (ax + bx) / 2, tz = (az + bz) / 2, x = tx + nx * d + dx * along, z = tz + nz * d + dz * along
  const y = await b.run(`window.__world?.()?.ground?.(${x},${z}) ?? null`)
  const ground = typeof y === 'number' ? y : await b.run(`(async()=>{const m=await import('/src/boulogne/data.ts');const s=await (await fetch('/data/boulogne/1203_14141.json')).json();return m.heightAt(s,${x},${z})})()`)
  const cap = Math.atan2(x - tx, z - tz), flat = Math.hypot(x - tx, z - tz), pitch = Math.atan2(h - 1.9, flat)
  await b.run(`window.__cam(${x},${ground + 1.9},${z},${cap},${pitch})`)
  await sleep(1200)
  await b.settle(20000)
  fs.writeFileSync(new URL(`${name}-${suffix}.png`, dir), await b.shot())
}
console.log('erreurs', b.errors.slice(0, 5))
b.close()
