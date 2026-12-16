// Giratoire n° 52, Saint-Martin-Boulogne, N42 : orthophoto IGN + Street View juin 2025.
// Grand îlot de buissons touffus, bordure claire, double voie, flèches bleues. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [3272.4 + u! / 20, -333.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1000, 1000]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([1730,1000, 1674,1279, 1516,1516, 1279,1674, 1000,1730, 721,1674, 484,1516, 326,1279, 270,1000, 326,721, 484,484, 721,326, 1000,270, 1279,326, 1516,484, 1674,721]),
  poly([1133,330, 1095,10, 905,10, 867,330]),
  poly([1679,1074, 1995,1008, 1978,819, 1656,809]),
  poly([698,1613, 652,1932, 836,1981, 955,1682]),
  poly([317,985, 9,1078, 42,1265, 363,1247]),
]
const RAISED = [{ ring: poly([1038,255, 962,255, 1000,100]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1745,973, 1739,897, 1897,922]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([770,1710, 844,1729, 767,1869]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([260,1092, 273,1167, 114,1156]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([941,280, 970,279, 1000,278, 1030,279, 1059,280, 1712,878, 1716,908, 1719,937, 1721,967, 1722,996, 871,1710, 842,1704, 813,1697, 785,1689, 757,1680, 302,1183, 295,1154, 289,1125, 284,1096, 281,1067])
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
  for (const q of anneau(493, 500)) fill('peinture', q, 0.022)
  for (const q of anneau(475, 485)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[320, 475, 0.18], [160, 320, 0.32], [1, 160, 0.40]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 210; i++) { const d = 0 + Math.sqrt((i + 0.5) / 210) * 22, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6 + (i % 4) * 0.36, 1.8, 1.2, ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'][i % ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'].length]!, i) } }
  { const [x, z] = pt(495, -1.5707963267948966); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.14); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.14) }
  { const [x, z] = pt(495, -0.08726646259971647); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.66); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.66) }
  { const [x, z] = pt(495, 1.8325957145940461); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.26); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.26) }
  { const [x, z] = pt(495, 2.9670597283903604); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.40); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.40) }
  cedez([[1165,263, 0.00,-1.00], [1748,1100, 1.00,-0.09], [650,1669, -0.26,0.97], [246,966, -0.98,0.17]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1060,1000, 0.9], [867,1122, 1], [1021,761, 0.8], [1183,1238, 0.85], [852,974, 0.7], [1295,812, 0.7]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1383,208, -1.57], [1823,1312, -0.09], [425,1666, 1.83], [153,761, 2.97]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g52: Giratoire = { centre: at(C), rayon: 43, secteur: '1209_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
