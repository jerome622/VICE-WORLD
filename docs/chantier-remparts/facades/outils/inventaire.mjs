// Inventaire des bâtiments dans inRemparts. Adresse : BAN la plus proche (envoi des seules coordonnées). Tags : OSM.
import { readFileSync, writeFileSync } from 'node:fs'
import { inRemparts, REMPARTS_SECTORS } from '../../../../src/boulogne/remparts.ts'
import { lambert93 } from '../../../../tools/boulogne/import.mjs'
const data = '../../../../public/data/boulogne/'
const read = (f) => JSON.parse(readFileSync(new URL(data + f, import.meta.url)))
const masks = read('monuments.json').masks
// inverse de Lambert-93 par itération
function wgs(x, z) {
  const E = 601250 + x, N = 7070750 - z; let lat = 50.725, lon = 1.614
  for (let i = 0; i < 8; i++) { const [e, n] = lambert93(lat, lon); lon += (E - e) / 70600; lat += (N - n) / 111200 }
  return [lat, lon]
}
const list = []
for (const s of REMPARTS_SECTORS) {
  const sector = read(s + '.json'), bati = read(s + '.bati.json')
  sector.buildings.forEach((b, i) => {
    const pts = []; for (let k = 0; k < b.ring.length; k += 2) pts.push([b.ring[k] / 10, b.ring[k + 1] / 10])
    const x = pts.reduce((a, p) => a + p[0], 0) / pts.length, z = pts.reduce((a, p) => a + p[1], 0) / pts.length
    if (!inRemparts(x, z)) return
    const a = bati[i] ?? {}
    list.push({ s, i, x: +x.toFixed(1), z: +z.toFixed(1), h: b.h, a, monument: (masks[s] ?? []).includes(i), pts })
  })
}
const csv = 'lat,lon\n' + list.map((b) => wgs(b.x, b.z).join(',')).join('\n')
const form = new FormData(); form.append('data', new Blob([csv]), 'p.csv')
const rep = (await (await fetch('https://api-adresse.data.gouv.fr/reverse/csv/', { method: 'POST', body: form })).text()).trim().split('\n')
const head = rep[0].split(','), col = (n) => head.indexOf(n)
rep.slice(1).forEach((l, k) => { const c = l.split(','); list[k].numero = c[col('result_housenumber')] ?? ''; list[k].rue = c[col('result_street')] || c[col('result_name')] || '' })
// tags OSM des bâtiments de la zone
const [la0, lo0] = wgs(460, 345), [la1, lo1] = wgs(960, -215)
const q = `[out:json][timeout:60];way["building"](${la0},${lo0},${la1},${lo1});out tags geom;`
let osm
for (const u of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']) { try { osm = await (await fetch(u, { method: 'POST', body: new URLSearchParams({ data: q }), headers: { 'User-Agent': 'inventaire-batiments' } })).json(); break } catch (e) { console.log(u, e.message.slice(0, 80)) } }
osm ??= { elements: [] }
const ways = osm.elements.map((w) => ({ tags: w.tags, pts: w.geometry.map((g) => { const [e, n] = lambert93(g.lat, g.lon); return [e - 601250, 7070750 - n] }) }))
const inside = (p, x, z) => p.reduce((c, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) ? !c : c }, false)
for (const b of list) { const w = ways.find((w) => inside(w.pts, b.x, b.z)); b.osm = w ? Object.entries(w.tags).filter(([k]) => k !== 'source' && !(k === 'building' && w.tags[k] === 'yes') && k !== 'wall').map((e) => e.join('=')).join(' ; ') : '' }
writeFileSync(new URL('../inventaire.json', import.meta.url), JSON.stringify(list.map(({ pts, ...b }) => b)))
list.sort((a, b) => a.rue.localeCompare(b.rue) || parseInt(a.numero || 0) - parseInt(b.numero || 0))
writeFileSync(new URL('../INVENTAIRE.md', import.meta.url), `# Inventaire des bâtiments dans les remparts (${list.length})\n\nSources : emprises et hauteurs IGN BD TOPO (public/data), adresse BAN la plus proche du centre (Licence Ouverte, PROBABLE seulement pour les angles), tags OSM (ODbL). Index = rang dans le secteur.\n\n| Rue (BAN) | N° | Secteur | Index | x | z | h IGN | Étages | Usage / nature | Tags OSM | Monument (agent espaces) |\n|---|---|---|---|---|---|---|---|---|---|---|\n` + list.map((b) => `| ${b.rue} | ${b.numero} | ${b.s} | ${b.i} | ${b.x} | ${b.z} | ${b.h ?? '?'} | ${b.a.etages ?? ''} | ${b.a.usage ?? ''} / ${b.a.nature ?? ''} | ${b.osm.replaceAll('|', '/')} | ${b.monument ? 'oui' : ''} |`).join('\n') + '\n')
const n = {}; for (const b of list) n[b.rue] = (n[b.rue] ?? 0) + 1
console.log(list.length, n, list.filter((b) => b.osm).length, list.filter((b) => b.monument).length)
