// Giratoire n° 53, Saint-Martin-Boulogne, N42 : orthophoto IGN + Street View juin 2025.
// Grand îlot en jardin : graviers clairs, arbustes de couleurs, bordure. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [2987.0 + u! / 20, -277.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1000, 1000]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([1720,1000, 1665,1276, 1509,1509, 1276,1665, 1000,1720, 724,1665, 491,1509, 335,1276, 280,1000, 335,724, 491,491, 724,335, 1000,280, 1276,335, 1509,491, 1665,724]),
  poly([1371,438, 1455,127, 1279,56, 1124,338]),
  poly([1672,958, 1971,838, 1922,655, 1603,701]),
  poly([383,1270, 143,1484, 252,1640, 536,1488]),
]
const RAISED = [{ ring: poly([1311,333, 1240,304, 1333,175]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1720,846, 1700,773, 1860,770]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([376,1390, 420,1453, 271,1510]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([1211,320, 1239,329, 1267,340, 1294,352, 1321,364, 1670,759, 1679,787, 1688,816, 1695,845, 1701,874, 453,1456, 434,1432, 417,1408, 400,1384, 385,1358])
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
  for (const q of anneau(260, 330)) fill('terre_battue', q, 0.42)
  { const [x, z] = at(C); for (let i = 0; i < 160; i++) { const d = 0 + Math.sqrt((i + 0.5) / 160) * 21, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6 + (i % 4) * 0.27, 1.3, 0.9, ['#3c5c33', '#587a3c', '#8a3f33', '#b08a3a', '#47693a'][i % ['#3c5c33', '#587a3c', '#8a3f33', '#b08a3a', '#47693a'].length]!, i) } }
  { const [x, z] = pt(495, -1.1868238913561442); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 2.76); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 2.76) }
  { const [x, z] = pt(495, -0.2617993877991494); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.83); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.83) }
  { const [x, z] = pt(495, 2.530727415391778); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.96); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.96) }
  cedez([[1423,387, 0.37,-0.93], [1744,969, 0.97,-0.26], [311,1284, -0.82,0.57]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1080,1000, 0.9], [853,1135, 0.8], [1024,721, 0.7], [1207,1270, 0.75]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1644,415, -1.19], [1855,1163, -0.26], [141,1139, 2.53]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g53: Giratoire = { centre: at(C), rayon: 43, secteur: '1208_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
