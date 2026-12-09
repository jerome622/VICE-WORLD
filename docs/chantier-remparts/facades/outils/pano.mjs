import { readFileSync, writeFileSync } from 'node:fs'
import { inRemparts } from '../../../../src/boulogne/remparts.ts'
import { lambert93 } from '../../../../tools/boulogne/import.mjs'
const p = JSON.parse(readFileSync(new URL('../panoramax.json', import.meta.url))).features
const inv = JSON.parse(readFileSync(new URL('../inventaire.json', import.meta.url)))
const list = p.map((f) => { const [lon, lat] = f.geometry.coordinates, [e, n] = lambert93(lat, lon), x = e - 601250, z = 7070750 - n
  const near = inv.reduce((a, b) => Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)
  return { x: Math.round(x), z: Math.round(z), az: Math.round(f.properties['view:azimuth']), date: f.properties.datetime.slice(0, 10), qui: f.providers?.[0]?.name, rue: near.rue, d: Math.round(Math.hypot(near.x - x, near.z - z)), url: f.assets.sd.href, id: f.id } }).filter((q) => inRemparts(q.x, q.z))
writeFileSync(new URL('../pano-liste.json', import.meta.url), JSON.stringify(list))
console.log(list.length)
const by = {}; for (const q of list) (by[q.rue] ??= []).push(`${q.x},${q.z},${q.az}°,${q.date.slice(0,4)}`)
for (const [r, l] of Object.entries(by)) console.log(r, l.length, l.slice(0, 30).join(' '))
