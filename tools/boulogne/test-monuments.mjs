// node tools/boulogne/test-monuments.mjs — données des monuments et du port : cohérence et rues non barrées.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = async (n) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url), 'utf8'))
const data = await read('monuments'), manifest = await read('manifest')
const sectors = new Map()
for (const t of manifest.tiles) sectors.set(t.id, await read(t.id))
for (const [tile, ids] of Object.entries(data.masks)) for (const id of ids) assert.ok(sectors.get(tile)?.buildings[id], `bâtiment remplacé inconnu : ${tile} ${id}`)
assert.ok(data.walls.length > 800, 'remparts trop courts')
assert.equal(data.gates.length, 4)
for (const key of ['beffroi', 'basilique', 'colonne', 'alprech']) assert.ok(data[key].every(Number.isFinite), key)
for (const b of data.port.boats) assert.ok(b.every(Number.isFinite), 'bateau invalide')

// mêmes obstacles que ceux construits dans monuments.ts : remparts, tours des portes, bornes et lampadaires de quai
const obstacles = []
for (const [x0, z0, x1, z1, ground, top] of data.walls) {
  const thick = top - ground > 2 ? 1.8 : 0.6, length = Math.hypot(x1 - x0, z1 - z0)
  for (let t = 0; t <= 1; t += 1 / Math.ceil(length / 0.8)) obstacles.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, thick / 2])
}
for (const g of data.gates) { const r = g.half < 3 ? 2 : 3.6; for (const side of [-1, 1]) obstacles.push([g.x + g.ux * side * (g.half + r - 0.6), g.z + g.uz * side * (g.half + r - 0.6), r]) }
for (const p of [...data.port.bollards, ...data.port.lamps]) obstacles.push([p[0], p[2], 0.22])
const blocked = new Map()
for (const s of sectors.values()) for (const r of s.roads) {
  if (r.level || r.kind === 'Sentier' || r.kind === 'Escalier') continue
  for (let i = 3; i < r.pts.length; i += 3) {
    const ax = r.pts[i - 3] / 10, az = r.pts[i - 1] / 10, bx = r.pts[i] / 10, bz = r.pts[i + 2] / 10, length = Math.hypot(bx - ax, bz - az)
    for (let d = 0; d <= length; d += 0.5) {
      const x = ax + (bx - ax) * d / (length || 1), z = az + (bz - az) * d / (length || 1)
      // une voiture fait environ 1,8 m de large
      if (obstacles.some(([ox, oz, radius]) => Math.abs(ox - x) < 5 && Math.abs(oz - z) < 5 && Math.hypot(ox - x, oz - z) < radius + 0.9)) blocked.set(`${Math.round(x / 6)},${Math.round(z / 6)}`, [Math.round(x), Math.round(z), r.kind, s.id])
    }
  }
}
console.log('obstacles', obstacles.length, '| endroits de rue barrés', blocked.size, [...blocked.values()].slice(0, 20))
assert.equal(blocked.size, 0, 'une rue est barrée par un monument ou un équipement du port')
console.log('OK')
