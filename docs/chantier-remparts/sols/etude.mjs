// node etude.mjs — escaliers des données, et écart du relief du jeu au laser IGN près des remparts
import { readFile } from 'node:fs/promises'
import { surfaceAt } from '../../../src/boulogne/data.ts'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../src/boulogne/remparts.ts'
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
const S = []
for (const id of IDS) S.push(await read(`${id}.json`))
for (const s of S) for (const r of s.roads) if (r.kind === 'Escalier') console.log('escalier', s.id, r.w, r.pts.map((v) => v / 10).join(' '))
for (const s of S) for (const l of (await read(`${s.id}.osm.json`)).lines) if (l.highway === 'steps') for (const g of l.segments) if (inRemparts(g[0], g[1])) console.log('marches OSM', g.join(' '), l.name ?? '')
const raw = await readFile(new URL('../../audit-sols-remparts/lidar-mnt.bil', import.meta.url))
const lid = new Float32Array(raw.buffer, raw.byteOffset, 924 * 1056)
const L = (x, z) => { const u = Math.max(0, Math.min(922.99, (x - 480) * 2 - 0.5)), v = Math.max(0, Math.min(1054.99, (z + 200) * 2 - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, h = (c, r) => lid[r * 924 + c]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
const walls = (await read('monuments.json')).walls
const dist = (x, z) => Math.min(...walls.map(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) }))
const own = (x, z) => S.find((s) => x * 10 >= s.x && x * 10 < s.x + s.size && z * 10 >= s.z && z * 10 < s.z + s.size)
const E = { 'moins de 8 m d’un mur': [], 'ville': [] }
for (let x = 482; x < 940; x += 2) for (let z = -198; z < 326; z += 2) if (inRemparts(x, z) && own(x, z)) E[dist(x, z) < 8 ? 'moins de 8 m d’un mur' : 'ville'].push(surfaceAt(own(x, z), x, z) - L(x, z))
const med = [...E.ville].sort((a, b) => a - b)[E.ville.length >> 1]
for (const [k, v] of Object.entries(E)) { const a = v.map((e) => Math.abs(e - med)).sort((p, q) => p - q); console.log(k, v.length, 'points, écart médian', a[a.length >> 1].toFixed(2), '95 %', a[a.length * 0.95 | 0].toFixed(2), 'max', a.at(-1).toFixed(2)) }
console.log('longueur des murs', walls.reduce((s, [ax, az, bx, bz]) => s + Math.hypot(bx - ax, bz - az), 0).toFixed(0), walls.length, walls[0])
