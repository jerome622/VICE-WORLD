// Giratoire n° 63, Wimereux, D940 / boulevard Sainte-Beuve : orthophoto IGN + Street View juin 2025, mai 2025.
// Grande pelouse ronde à herbe sèche et bosquet central, panneaux de direction verts, mâts bleus. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-380.3 + u! / 20, -2580.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1000, 1000]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1545,1000, 1504,1209, 1385,1385, 1209,1504, 1000,1545, 791,1504, 615,1385, 496,1209, 455,1000, 496,791, 615,615, 791,496, 1000,455, 1209,496, 1385,615, 1504,791]),
  poly([981,501, 860,203, 696,250, 752,567]),
  poly([1485,1119, 1805,1085, 1805,915, 1485,881]),
  poly([667,1372, 547,1671, 697,1751, 877,1484]),
  poly([527,839, 205,845, 191,1015, 506,1076]),
]
const RAISED = [{ ring: poly([882,451, 809,472, 803,313]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1560,1038, 1560,962, 1715,1000]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([704,1477, 771,1512, 664,1631]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([445,913, 439,989, 288,938]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([750,1609, 727,1597, 704,1584, 681,1572, 658,1560, 635,1548], -0.47, 0.88)]
const DOTS = poly([796,503, 824,493, 852,484, 881,476, 910,471, 1534,941, 1536,970, 1537,1000, 1536,1030, 1534,1059, 802,1499, 774,1487, 748,1474, 722,1460, 697,1444, 463,1012, 463,983, 465,953, 468,924, 473,895])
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
  for (const q of anneau(363, 370)) fill('peinture', q, 0.022)
  for (const q of anneau(345, 355)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[234, 345, 0.18], [117, 234, 0.32], [1, 117, 0.40]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 35; i++) { const d = 0 + Math.sqrt((i + 0.5) / 35) * 6, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6 + (i % 4) * 0.27, 1.3, 0.9, ['#4a5a34', '#6a7440', '#7d7a44'][i % ['#4a5a34', '#6a7440', '#7d7a44'].length]!, i) } }
  for (const [u, v] of [[560,520], [1450,1300]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  { const [x, z] = pt(375, -1.8500490071139892); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.42); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.42) }
  { const [x, z] = pt(375, 0.0); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.57); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.57) }
  { const [x, z] = pt(375, 2.059488517353309); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.49); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.49) }
  cedez([[966,431, -0.28,-0.96], [1556,1124, 1.00,0.00], [629,1433, -0.47,0.88], [457,828, -1.00,-0.09]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1060,1000, 0.7], [912,1081, 0.5], [1015,831, 0.5]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1118,315, -1.85], [1626,1302, 0.00], [439,1411, 2.06], [403,644, 3.23]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g63: Giratoire = { centre: at(C), rayon: 34, secteur: '1201_14146', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
