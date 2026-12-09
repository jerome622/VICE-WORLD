// Espaces publics et patrimoine des remparts (agent « espaces ») : murs, escaliers, places, jardins, arbres, mobilier.
import { surfaceAt, type Sector } from './data.ts'
import type { Mesh } from './batiments.ts'
import { rempartsOff } from './remparts.ts'
import { mobilierObstacles, mobilierPatrimoine } from './espaces-mobilier.ts'

// Parterres de la place Godefroy-de-Bouillon : pelouse, bordures couleur rouille et fleurs (photo Txllxt TxllxT, Commons).
// Présence CONFIRMÉE ; position PROBABLE (photo aérienne IGN) ; découpage en trois carrés ESTIMÉ.
const BEDS: Array<[x: number, z: number, length: number, width: number]> = [[668, 91, 7, 4.5], [662, 98.5, 7.5, 5], [664.5, 108, 6, 4]]
const ANGLE = 0.6 // parallèle à la façade de l'hôtel de ville
const CELL = 1
const inSector = (s: Sector, x: number, z: number) => x * 10 >= s.x && x * 10 < s.x + s.size && z * 10 >= s.z && z * 10 < s.z + s.size
const at = (x: number, z: number, u: number, v: number) => [x + u * Math.cos(ANGLE) + v * Math.sin(ANGLE), z - u * Math.sin(ANGLE) + v * Math.cos(ANGLE)] as const
// bordure : morceaux d'environ 1 m le long des quatre côtés
function edges(length: number, width: number) {
  const out: Array<[u: number, v: number, size: number, turn: number]> = []
  for (const [size, side, turn] of [[length, width / 2, 0], [width, length / 2, Math.PI / 2]] as const) {
    const n = Math.ceil(size / CELL)
    for (let i = 0; i < n; i++) for (const s of [-side, side]) {
      const t = -size / 2 + (i + 0.5) * size / n
      out.push(turn ? [s, t, size / n, turn] : [t, s, size / n, turn])
    }
  }
  return out
}

export function espaces(mesh: Mesh, sector: Sector) {
  if (rempartsOff()) return
  mobilierPatrimoine(mesh, sector)
  for (const [x, z, length, width] of BEDS) {
    if (!inSector(sector, x, z)) continue
    const box = (u: number, v: number, up: number, w: number, h: number, d: number, turn: number, color: string) => {
      const [px, pz] = at(x, z, u, v)
      mesh.boxes.push([px, surfaceAt(sector, px, pz) + up, pz, w, h, d, ANGLE + turn, color])
    }
    const nu = Math.round(length / CELL), nv = Math.round(width / CELL)
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) box(-length / 2 + (i + 0.5) * length / nu, -width / 2 + (j + 0.5) * width / nv, 0.08, length / nu, 0.2, width / nv, 0, '#4f6b2f')
    for (const [u, v, size, turn] of edges(length, width)) {
      box(u, v, 0.17, size + 0.04, 0.4, 0.14, turn, '#7a4a30')
      // massif continu au pied de la bordure : feuillage et fleurs mêlés
      for (let k = 0; k < 7; k++) {
        const t = ((k + 0.5) / 7 - 0.5) * size, mix = Math.abs(Math.round(u * 7 + v * 13) + k * 3)
        box(u * (1 - 0.6 / length) + (turn ? 0 : t), v * (1 - 0.6 / width) + (turn ? t : 0), 0.22 + (mix % 4) * 0.035, 0.17, 0.14, 0.2, turn + mix % 5 * 0.3, ['#3f6a2c', '#b5452f', '#4c7a33', '#c9a227', '#3f6a2c', '#8c3f6a', '#58803a'][mix % 7]!)
      }
    }
  }
}

export const espacesObstacles = (sector: string): Array<[number, number, number]> => rempartsOff() ? [] : [...mobilierObstacles(sector), ...(sector === '1203_14141' ? bedObstacles() : [])]
const bedObstacles = () => BEDS.flatMap(([x, z, length, width]) => edges(length, width).flatMap(([u, v, size, turn]) => [-0.25, 0.25].map((k) => {
  const [px, pz] = at(x, z, u + (turn ? 0 : k * size), v + (turn ? k * size : 0))
  return [px, pz, 0.2] as [number, number, number]
})))
