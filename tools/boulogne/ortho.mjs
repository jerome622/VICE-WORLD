// node tools/boulogne/ortho.mjs [id…] — photo aérienne IGN (BD ORTHO, Licence Ouverte 2.0) de chaque secteur : le sol « comme on le voit ».
// Sans argument : tous les secteurs sans image. Débit limité (createClient) ; reprend où l'on s'était arrêté.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createClient } from './telechargement.mjs'

const SIZE = 1024 // ≈ 0,5 m par pixel : le grain fin vient du shader de sol
const dir = 'public/data/boulogne/ortho/'
mkdirSync(dir, { recursive: true })
const manifest = JSON.parse(readFileSync('public/data/boulogne/manifest.json', 'utf8'))
const ids = process.argv.length > 2 ? process.argv.slice(2) : manifest.tiles.map((t) => t.id)
const client = createClient({ perSecond: 1.5, log: (e) => console.log(e.event, e.reason ?? '') })
let done = 0, failed = []
for (const id of ids) {
  const file = `${dir}${id}.jpg`
  if (existsSync(file)) continue
  const [i, j] = id.split('_').map(Number), e = i * 500, n = j * 500 // le nom du secteur est sa case de 500 m en Lambert-93
  const url = `https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX=${e},${n},${e + 500},${n + 500}&WIDTH=${SIZE}&HEIGHT=${SIZE}&FORMAT=image/jpeg`
  try {
    const body = await client.get(url)
    if (body[0] !== 0xff || body[1] !== 0xd8) throw new Error('réponse non JPEG')
    writeFileSync(file, body)
    if (++done % 20 === 0) console.log(`${done} images`)
  } catch (error) { failed.push(id); console.log('échec', id, error.message) }
}
console.log(`terminé : ${done} images, ${failed.length} échecs`, failed.join(' '))
