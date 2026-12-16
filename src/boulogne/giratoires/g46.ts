// Giratoire n° 46, Outreau, N1 / D901E3 : orthophoto IGN + Street View juin 2025, avril 2023, octobre 2024.
// Grande pelouse ronde, bouquet central de petits arbres, panneaux de direction, flèches bleues. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [246.0 + u! / 20, 2851.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [900, 910]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1380,910, 1343,1094, 1239,1249, 1084,1353, 900,1390, 716,1353, 561,1249, 457,1094, 420,910, 457,726, 561,571, 716,467, 900,430, 1084,467, 1239,571, 1343,726]),
  poly([1175,563, 1315,61, 1128,-8, 912,467]),
  poly([579,606, 90,422, 6,603, 460,859]),
  poly([523,1142, 219,1566, 372,1694, 737,1322]),
  poly([951,1350, 1207,1804, 1388,1720, 1204,1231]),
  poly([1342,937, 1834,763, 1782,570, 1269,666]),
]
const RAISED = [{ ring: poly([1129,461, 1013,419, 1160,196]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([473,642, 421,755, 211,589]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([531,1253, 626,1333, 411,1492]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1055,1389, 1168,1337, 1221,1599]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1399,840, 1367,721, 1634,713]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([1039,301, 1063,310, 1088,318, 1112,327, 1136,336, 1161,345, 1185,354], 0.34, -0.94), ...stripes([305,719, 316,695, 327,672, 338,648, 349,624, 360,601, 371,577], -0.91, -0.42), ...stripes([561,1435, 541,1418, 521,1402, 501,1385, 482,1368, 462,1352, 442,1335], -0.64, 0.77), ...stripes([1233,1439, 1209,1450, 1186,1461, 1162,1472, 1138,1483, 1115,1494, 1091,1505], 0.42, 0.91), ...stripes([1479,674, 1485,699, 1492,724, 1499,750, 1506,775, 1512,800, 1519,825], 0.97, -0.26)]
const DOTS = poly([970,443, 1016,453, 1061,466, 1105,485, 1146,507, 441,799, 454,754, 472,711, 494,669, 520,630, 674,1325, 634,1300, 597,1272, 562,1239, 531,1204, 1180,1290, 1141,1316, 1099,1338, 1056,1356, 1011,1369, 1323,700, 1341,743, 1356,788, 1366,834, 1371,881])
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
  for (const q of anneau(354, 360)) fill('peinture', q, 0.022)
  for (const q of anneau(326, 340)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[255, 326, 0.18], [170, 255, 0.3], [85, 170, 0.4], [1, 85, 0.46]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const [u, v, n, h] of [[860,880, 14, 0.9], [960,940, 12, 0.8], [800,980, 8, 0.7]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < n!; i++) boule(x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.45, z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.45, h!, 0.75, 0.5, ['#3f5e2c', '#4f7036', '#5f7a3a'][i % 3]!, i) }
  { const [x, z] = pt(362, -1.2217304763960306); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 2.79); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 2.79) }
  { const [x, z] = pt(362, -2.705260340591211); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 4.28); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 4.28) }
  { const [x, z] = pt(362, 2.2689280275926285); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.70); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.70) }
  { const [x, z] = pt(362, 1.1344640137963142); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.44); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.44) }
  { const [x, z] = pt(362, -0.2617993877991494); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.83); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.83) }
  for (const [u, v] of [[1180,380], [380,560], [600,1400]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  cedez([[1172,485, 0.34,-0.94], [500,602, -0.91,-0.42], [499,1217, -0.64,0.77], [1008,1403, 0.42,0.91], [1405,889, 0.97,-0.26]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[900,900, 1], [820,820, 0.8], [1000,840, 0.9], [930,1010, 0.8], [760,930, 0.7], [1040,960, 0.75], [880,760, 0.7], [1650,200, 1.5], [1600,1500, 1.4]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[900,370, -1.5], [1440,880, 0], [900,1450, 1.6], [370,900, 3.14]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 17]] as Array<[number, number, number]>,
  }
}

export const g46: Giratoire = { centre: at(C), rayon: 36, secteur: '1203_14135', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
