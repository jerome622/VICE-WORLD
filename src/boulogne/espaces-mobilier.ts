// Mobilier patrimonial de la Haute-Ville (agent « espaces », grand chantier 3 h). Positions : points OpenStreetMap
// (CONFIRMÉ-DONNÉES). Formes, hauteurs et couleurs : ESTIMÉES (pas de photo exploitable). Désactivé par &remparts=non.
import { surfaceAt, type Sector } from './data.ts'
import type { Mesh } from './batiments.ts'
import { inRemparts, rempartsOff } from './remparts.ts'

const STONE = '#b3aa96', DARK = '#8b8372'
type Piece = { s: string; x: number; z: number; kind: 'mat' | 'stele' | 'fontaine' | 'etagere'; flags?: string[]; turn?: number }
// OSM : man_made=flagpole (3 devant l'hôtel de ville, décalés de 1,5 m : les points OSM tombent dans l'emprise IGN), historic=memorial (644,77), Auguste Angellier (fontaine à boire),
// boîtes à livres (gardées seulement si elles tombent dans les remparts).
const PIECES: Piece[] = [
  { s: '1203_14141', x: 661.5, z: 89.2, kind: 'mat', flags: ['#1f3f9a', '#f2f2f2', '#c4262e'] }, // drapeau français (ESTIMÉ)
  { s: '1203_14141', x: 660.7, z: 89.8, kind: 'mat', flags: ['#1d3f9d', '#1d3f9d', '#1d3f9d'] }, // drapeau européen (ESTIMÉ)
  { s: '1203_14141', x: 661.9, z: 88.6, kind: 'mat', flags: ['#f2f2f2', '#c4262e', '#1f3f9a'] }, // drapeau de la ville (ESTIMÉ)
  { s: '1203_14141', x: 644.3, z: 77.3, kind: 'stele', turn: 0.6 },
  { s: '1203_14141', x: 556.5, z: 148.3, kind: 'fontaine', turn: 0.4 },
  { s: '1203_14140', x: 702, z: 282.4, kind: 'etagere' },
  { s: '1204_14140', x: 792.6, z: 644.6, kind: 'etagere' },
]
const active = (id: string) => PIECES.filter((p) => p.s === id && inRemparts(p.x, p.z))

export function mobilierPatrimoine(mesh: Mesh, sector: Sector) {
  if (rempartsOff()) return
  for (const { x, z, kind, flags, turn = 0 } of active(sector.id)) {
    const g = surfaceAt(sector, x, z)
    const c = Math.cos(turn), s = Math.sin(turn)
    const box = (u: number, v: number, up: number, w: number, h: number, d: number, color: string) =>
      mesh.boxes.push([x + u * c + v * s, g + up, z - u * s + v * c, w, h, d, turn, color])
    if (kind === 'mat') {
      box(0, 0, 3.5, 0.1, 7, 0.1, '#c9ccd0'); box(0, 0, 0.15, 0.3, 0.3, 0.3, '#55595d')
      flags!.forEach((color, i) => box(0.04, 0.32 + i * 0.28 - 0.28, 6.5, 0.02, 0.9, 0.28, color))
    } else if (kind === 'stele') {
      box(0, 0, 0.15, 1.7, 0.3, 1.1, DARK); box(0, 0, 0.45, 1.3, 0.3, 0.8, STONE); box(0, 0, 1.5, 0.8, 2, 0.4, STONE); box(0, 0, 2.55, 0.9, 0.1, 0.5, DARK)
    } else if (kind === 'fontaine') {
      box(0, 0, 0.15, 1.5, 0.3, 0.9, DARK); box(0, 0, 1.0, 0.9, 1.4, 0.45, STONE); box(0, 0, 1.75, 1.0, 0.1, 0.55, DARK)
      box(0.1, 0.3, 0.55, 0.5, 0.1, 0.4, '#5d6670') // vasque (ESTIMÉ)
    } else {
      box(0, 0, 0.9, 0.7, 1.8, 0.4, '#5d7f93'); box(0, 0, 1.85, 0.8, 0.08, 0.5, '#2d3236') // boîte à livres (ESTIMÉ)
    }
  }
}

export const mobilierObstacles = (sector: string): Array<[number, number, number]> =>
  rempartsOff() ? [] : active(sector).map((p) => [p.x, p.z, p.kind === 'mat' ? 0.2 : p.kind === 'etagere' ? 0.4 : 0.8])
