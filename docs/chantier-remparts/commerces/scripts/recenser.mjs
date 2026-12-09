import fs from 'node:fs'
import { inRemparts, REMPARTS_SECTORS } from '../../../../src/boulogne/remparts.ts'
const D = 'public/data/boulogne/'
for (const id of REMPARTS_SECTORS) {
  const o = JSON.parse(fs.readFileSync(D + id + '.osm.json'))
  console.log('##', id, Object.keys(o), fs.statSync(D + id + '.osm.json').mtime.toISOString().slice(0, 10))
  for (const [k, v] of Object.entries(o)) if (Array.isArray(v)) for (const p of v) {
    if ((p.shop || p.amenity || p.office || p.craft || p.tourism) && inRemparts(p.x ?? 0, p.z ?? 0)) console.log(JSON.stringify(p).slice(0, 200))
    else if (k !== 'points' && (p.shop || p.amenity)) console.log(k, JSON.stringify(p).slice(0, 160))
  }
}
