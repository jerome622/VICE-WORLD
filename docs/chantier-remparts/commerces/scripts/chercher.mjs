import fs from 'node:fs'
import { toGeo, toGame } from './l93.mjs'
import { inRemparts } from '../../../../src/boulogne/remparts.ts'
const UA = { headers: { 'User-Agent': 'client-reperage/1.0' } }
const out = '../donnees'; fs.mkdirSync(new URL(out + '/', import.meta.url), { recursive: true })
const here = (f) => new URL(out + '/' + f, import.meta.url)
const [lon0, lat0] = toGeo(480, 340), [lon1, lat1] = toGeo(955, -215)
console.log('verif', toGame(...toGeo(700, 60)).map((v) => v.toFixed(1)), lon0, lat0, lon1, lat1)
const pano = await (await fetch(`https://api.panoramax.xyz/api/search?bbox=${lon0},${lat0},${lon1},${lat1}&limit=10000`, UA)).json()
fs.writeFileSync(here('panoramax.json'), JSON.stringify(pano))
const ph = pano.features.map((f) => { const [x, z] = toGame(...f.geometry.coordinates); return { id: f.id, x: +x.toFixed(1), z: +z.toFixed(1), az: f.properties['view:azimuth'], date: f.properties.datetime?.slice(0, 10), type: f.properties['pers:interior_orientation']?.field_of_view, who: f.providers?.[0]?.name, lic: f.properties.license, hd: f.assets.hd?.href, sd: f.assets.sd?.href } }).filter((p) => inRemparts(p.x, p.z))
fs.writeFileSync(here('panoramax-remparts.json'), JSON.stringify(ph))
const stats = {}; for (const p of ph) { const k = p.date + ' ' + p.who + ' fov=' + p.type + ' ' + p.lic; stats[k] = (stats[k] || 0) + 1 }
console.log('panoramax', pano.features.length, ph.length, stats)
const [cl, cp] = toGeo(710, 60)
const pages = {}
for (const [x, z] of [[740, 40], [700, 90], [640, 100], [610, 60], [790, -10], [880, 70], [760, 220], [720, -90]]) {
  const [lo, la] = toGeo(x, z)
  const j = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=geosearch&ggscoord=${la}|${lo}&ggsradius=90&ggsnamespace=6&ggslimit=500&prop=imageinfo|coordinates&iiprop=url|extmetadata&iiurlwidth=1280&colimit=500`, UA)).json()
  Object.assign(pages, j.query?.pages || {})
}
fs.writeFileSync(here('commons.json'), JSON.stringify(pages))
for (const p of Object.values(pages)) { const m = p.imageinfo?.[0].extmetadata || {}; console.log(p.title.slice(5, 110), '|', (m.DateTimeOriginal?.value || '').replace(/<[^>]+>/g, '').slice(0, 10)) }
