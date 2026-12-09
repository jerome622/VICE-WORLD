// empreintes hors remparts + bâtiments déplacés (emprise XZ) ; usage : node bati.mjs
import { readFileSync, existsSync } from 'node:fs'
import { inRemparts, REMPARTS_SECTORS } from '../../../src/boulogne/remparts.ts'
const D = 'F:/VICE-WORLD/public/data/boulogne/'
const sec = (id) => JSON.parse(readFileSync(D + id + '.json'))
const a = JSON.parse(readFileSync('F:/VICE-WORLD-tests/empreintes-chantier-depart.json'))
const b = JSON.parse(readFileSync(new URL('empreintes-now.json', import.meta.url)))
const cache = {}, changed = [], outside = []
for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
  if (a[k] === b[k]) continue
  changed.push(k)
  const [id, i] = k.split('/'), r = (cache[id] ??= sec(id)).buildings[i].ring
  let x = 0, z = 0
  for (let j = 0; j < r.length; j += 2) { x += r[j] / 10; z += r[j + 1] / 10 }
  if (!inRemparts(x / (r.length / 2), z / (r.length / 2))) outside.push(k)
}
console.log('empreintes changées', changed.length, '| HORS remparts', outside.length, outside.slice(0, 20).join(' '))
// emprise de la géométrie des bâtiments changés : départ contre maintenant
const load = async (root) => import(new URL(root + 'boulogne/batiments.ts', import.meta.url).href)
const [A, B] = [await load('depart/src/'), await load('../../../src/')]
const boxes = (M) => {
  const ctx = {}
  return (k) => {
    const [id, i] = k.split('/')
    const c = ctx[id] ??= (() => { const sector = sec(id), prints = sector.buildings.map((q) => M.footprint(q.ring)); return { sector, attributes: [], prints, neighbours: M.occupancy(prints), nearWater: () => false, streets: [] } })()
    const m = M.emptyMesh(); M.detailed(m, c, +i)
    const box = [Infinity, Infinity, -Infinity, -Infinity]
    const walk = (mesh) => { for (const s of mesh.surfaces.values()) for (let j = 0; j < s.positions.length; j += 3) { const x = s.positions[j], z = s.positions[j + 2]; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z) } if (mesh.own) walk(mesh.own) }
    walk(m)
    return box
  }
}
const ba = boxes(A), bb = boxes(B), moved = []
for (const k of changed) { const p = ba(k), q = bb(k); const d = Math.max(...p.map((v, j) => Math.abs(v - q[j]) || 0)); if (d > 1) moved.push(`${k}:${d.toFixed(2)}m`) }
console.log('emprise modifiée de plus de 1 m', moved.length, moved.slice(0, 20).join(' '))
