// Giratoire n° 68, Wimille, D233 / D233E3 : orthophoto IGN + Street View juin 2025.
// Grande butte d'herbes hautes, sans bordure haute, panneaux de direction. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [2409.2 + u! / 20, -4436.0 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1000, 1000]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([1660,1000, 1610,1253, 1467,1467, 1253,1610, 1000,1660, 747,1610, 533,1467, 390,1253, 340,1000, 390,747, 533,533, 747,390, 1000,340, 1253,390, 1467,533, 1610,747]),
  poly([1560,753, 1802,542, 1705,403, 1423,558]),
  poly([934,1608, 996,1924, 1165,1909, 1171,1587]),
  poly([421,1197, 161,1386, 246,1534, 540,1403]),
]
const RAISED = [{ ring: poly([1575,644, 1531,582, 1680,524]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1021,1676, 1097,1669, 1072,1827]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([396,1305, 434,1370, 281,1415]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([1498,579, 1517,602, 1534,626, 1551,651, 1566,676, 1116,1642, 1086,1646, 1057,1650, 1027,1651, 998,1652, 467,1376, 451,1351, 435,1326, 421,1300, 408,1273])
const PAINTED: P[][] = []

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  for (const zone of CHAUSSEE) fill('asphalte', zone, 0.008)
  relief(RAISED)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  const cedez = (list: number[][]) => { for (const [u, v, nx, nz] of list) {
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  } }
  const fleche = (x: number, z: number, turn: number, up = 1.6) => {
    post(x, z, up)
    for (const roll of [0, 1]) box(x, z, up, roll ? 0.5 : 0.7, roll ? 0.7 : 0.5, 0.05, '#1f55a8', turn)
    box(x, z, up, 0.45, 0.1, 0.07, '#f2f4f6', turn)
  }
  const mats = (list: number[][], h: number, tone: string) => { for (const [u, v, turn] of list) {
    const [x, z] = at([u!, v!])
    post(x, z, h, '#2e3236', 0.12)
    for (let i = 0; i < 3; i++) box(x, z, h - 0.15 - i * 0.34, 1.4, 0.28, 0.05, tone, turn!)
  } }
  const barriere = (list: number[][], h = 1) => { for (const [x1, y1, x2, y2] of list) {
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 2), turn = Math.atan2(-(bz - az), bx - ax)
    for (const k of [0.55, 1]) box((ax + bx) / 2, (az + bz) / 2, h * k, l, 0.07, 0.07, h > 1.05 ? '#7a5f40' : '#2b2f33', turn)
    for (let j = 0; j <= n; j++) post(ax + (bx - ax) * j / n, az + (bz - az) * j / n, h + 0.05, h > 1.05 ? '#7a5f40' : '#2b2f33', h > 1.05 ? 0.14 : 0.08)
  } }
  const boule = (x: number, z: number, up: number, w: number, h: number, tone: string, t = 0) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, t, tone])
  for (const q of anneau(533, 540)) fill('peinture', q, 0.022)
  for (const q of anneau(515, 525)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[346, 515, 0.50], [173, 346, 0.88], [1, 173, 1.10]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 150; i++) { const d = 0 + Math.sqrt((i + 0.5) / 150) * 22, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.95 + (i % 4) * 0.15, 1.1, 0.5, ['#6a7440', '#7d7a44', '#587a3c'][i % ['#6a7440', '#7d7a44', '#587a3c'].length]!, i) } }
  for (const [u, v] of [[1500,450]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  { const [x, z] = pt(545, -0.6108652381980153); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 2.18); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 2.18) }
  { const [x, z] = pt(545, 1.4835298641951802); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.09); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.09) }
  cedez([[1633,739, 0.82,-0.57], [909,1679, 0.09,1.00], [346,1205, -0.87,0.50]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1800,870, -0.61], [713,1757, 1.48], [192,1060, 2.62]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g68: Giratoire = { centre: at(C), rayon: 40, secteur: '1207_14150', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
