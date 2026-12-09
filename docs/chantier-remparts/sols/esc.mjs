import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../../src/boulogne/data.ts'
import { footprint, occupancy } from '../../../src/boulogne/batiments.ts'
import { inRemparts } from '../../../src/boulogne/remparts.ts'
const s = JSON.parse(await readFile(new URL('../../../public/data/boulogne/1203_14141.json', import.meta.url)))
const n = occupancy(s.buildings.map((b) => footprint(b.ring)))
for (let t = 0; t <= 1.001; t += 0.125) { const x = 604.3 + (596.8 - 604.3) * t, z = 195.2 + 9.8 * t; console.log(x.toFixed(1), z.toFixed(1), inRemparts(x, z), surfaceAt(s, x, z).toFixed(2), 'bâtiment', n(x, z, -1).length) }
