// Pilote rue de Lille : les bandes du sol sont recoupées selon les triangles du terrain (grille de 5 m et sa diagonale),
// puis chaque sommet est reposé sur le relief avec la même surélévation qu'avant. Les textures ne changent pas.
import { surfaceAt, type Sector } from './data.ts'
import { drapeAt, step2, wallsAt } from './lille.ts'
import type { Mesh } from './batiments.ts'

// Un secteur ne connaît que son propre relief ; on lui prête celui des voisins (`beside`) pour les bouts de rue qui dépassent.
const within = (s: Sector, x: number, z: number) => x * 10 >= s.x && x * 10 <= s.x + s.size && z * 10 >= s.z && z * 10 <= s.z + s.size
export function terrainOf(sector: Sector, x: number, z: number): Sector | null {
  if (within(sector, x, z)) return sector
  return sector.emprunte || drapeAt(sector.id, x, z) ? sector.beside?.find((s) => within(s, x, z)) ?? null : null
}
export const soilAt = (sector: Sector, x: number, z: number) => surfaceAt(terrainOf(sector, x, z) ?? sector, x, z)

// Triangles de sol dessinés par le pilote, rangés par case de 2 m : les pieds et les roues se posent dessus.
// Commun à tous les secteurs, car un bout de rue est dessiné par le secteur voisin. La clé évite les doublons au redessin.
const drawn = new Map<string, Map<string, number[]>>()
function remember(t: number[]) {
  const xs = [t[0]!, t[3]!, t[6]!], zs = [t[2]!, t[5]!, t[8]!], id = t.map((v) => v.toFixed(2)).join()
  for (let i = Math.floor(Math.min(...xs) / 2); i <= Math.floor(Math.max(...xs) / 2); i++) for (let j = Math.floor(Math.min(...zs) / 2); j <= Math.floor(Math.max(...zs) / 2); j++) {
    let cell = drawn.get(`${i},${j}`)
    if (!cell) drawn.set(`${i},${j}`, cell = new Map())
    cell.set(id, t)
  }
}
// hauteur de la surface la plus haute dessinée sous (x, z), sinon null
export function drawnAt(x: number, z: number) {
  let best: number | null = null
  for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of drawn.get(`${Math.floor(x / 2)},${Math.floor(z / 2)}`)?.values() ?? []) {
    const d = (bz! - cz!) * (ax! - cx!) + (cx! - bx!) * (az! - cz!)
    if (Math.abs(d) < 1e-5) continue // face verticale de bordure
    const u = ((bz! - cz!) * (x - cx!) + (cx! - bx!) * (z - cz!)) / d, v = ((cz! - az!) * (x - cx!) + (ax! - cx!) * (z - cz!)) / d
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
    const y = u * ay! + v * by! + (1 - u - v) * cy!
    if (best === null || y > best) best = y
  }
  return best
}

// pave_gres est remplacé par pave_lille dans les remparts ; `paves` existe maintenant (hd.ts) et n'est plus remplacé (&routes=non : ancien remplacement par `trottoir`).
const MISSING: Record<string, string> = typeof location !== 'undefined' && location.search.includes('routes=non') ? { pave_gres: 'pave_lille', paves: 'trottoir' } : { pave_gres: 'pave_lille' }

type V = number[] // x, z, surélévation, uv (2), couleur (3)
const LINES = [(p: V) => p[0]!, (p: V) => p[1]!, (p: V) => p[0]! + p[1]!]

function split(poly: V[], f: (p: V) => number, at: number): V[][] {
  const low: V[] = [], high: V[] = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!, da = f(a) - at, db = f(b) - at
    if (da <= 1e-9) low.push(a)
    if (da >= -1e-9) high.push(a)
    if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) { const t = da / (da - db), q = a.map((v, k) => v + (b[k]! - v) * t); low.push(q); high.push(q) }
  })
  return [low, high].filter((p) => p.length > 2)
}

// `raw` vient d'être dessiné à part ; on le verse dans `out`, recoupé là où le pilote s'applique, abaissé de `drop`
export function drape(out: Mesh, raw: Mesh['surfaces'], sector: Sector, drop = 0) {
  const step = sector.step / 10
  for (const [name, s] of raw) {
    const into = (key: string) => out.surfaces.get(key) ?? out.surfaces.set(key, { positions: [], uvs: [], colors: [] }).get(key)!
    for (let k = 0; k < s.positions.length / 3; k += 3) {
      const swap = Boolean(MISSING[name]) && wallsAt(sector.id, s.positions[k * 3]!, s.positions[k * 3 + 2]!)
      const to = into(swap ? MISSING[name]! : name)
      // gris des photos Commons (rues Saint-Jean et du Puits d'Amour) ; teinte estimée. Le bleu fort (1,18 / 1,38) donnait des rubans bleus : adouci, &routes=non le rend
      if (swap && name === 'pave_gres') for (let i = k; i < k + 3; i++) { { const cold = typeof location !== 'undefined' && location.search.includes('routes=non'); s.colors[i * 3] = cold ? 1.05 : 1.0; s.colors[i * 3 + 1] = cold ? 1.18 : 1.07; s.colors[i * 3 + 2] = cold ? 1.38 : 1.15 } }
      const tri: V[] = [0, 1, 2].map((n) => {
        const i = k + n, x = s.positions[i * 3]!, z = s.positions[i * 3 + 2]!
        return [x, z, s.positions[i * 3 + 1]! - soilAt(sector, x, z), s.uvs[i * 2]!, s.uvs[i * 2 + 1]!, s.colors[i * 3]!, s.colors[i * 3 + 1]!, s.colors[i * 3 + 2]!]
      })
      const inside = tri.every((p) => terrainOf(sector, p[0]!, p[1]!))
      const cx = (tri[0]![0]! + tri[1]![0]! + tri[2]![0]!) / 3, cz = (tri[0]![1]! + tri[1]![1]! + tri[2]![1]!) / 3
      const here = inside && (sector.recoupe || (sector.emprunte && !within(sector, cx, cz)) || drapeAt(sector.id, cx, cz))
      if (!here) {
        for (let i = k; i < k + 3; i++) { to.positions.push(...s.positions.slice(i * 3, i * 3 + 3)); to.uvs.push(s.uvs[i * 2]!, s.uvs[i * 2 + 1]!); to.colors.push(...s.colors.slice(i * 3, i * 3 + 3)) }
        continue
      }
      let parts = [tri]
      for (const f of LINES) {
        const values = tri.map(f)
        for (let at = Math.ceil(Math.min(...values) / step) * step; at < Math.max(...values); at += step) parts = parts.flatMap((p) => split(p, f, at))
      }
      for (const p of parts) for (let i = 1; i + 1 < p.length; i++) {
        const from = to.positions.length
        for (const v of [p[0]!, p[i]!, p[i + 1]!]) {
          to.positions.push(v[0]!, soilAt(sector, v[0]!, v[1]!) + v[2]! - drop, v[1]!)
          to.uvs.push(v[3]!, v[4]!)
          to.colors.push(v[5]!, v[6]!, v[7]!)
        }
        if (name !== 'peinture' && step2(sector.id, p[0]![0]!, p[0]![1]!)) remember(to.positions.slice(from))
      }
    }
  }
}
