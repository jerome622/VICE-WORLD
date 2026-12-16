// Giratoire n° 54, Saint-Martin-Boulogne, N42 / D341 : orthophoto IGN + Street View juin 2025.
// Grand îlot engazonné à collerette beige, arbres, panneaux de direction, pylônes au loin. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [2799.8 + u! / 20, -230.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1360,800, 1317,1014, 1196,1196, 1014,1317, 800,1360, 586,1317, 404,1196, 283,1014, 240,800, 283,586, 404,404, 586,283, 800,240, 1014,283, 1196,404, 1317,586]),
  poly([522,361, 258,177, 124,326, 335,569]),
  poly([1276,1008, 1598,1013, 1626,815, 1315,731]),
  poly([704,1310, 772,1626, 971,1608, 983,1286]),
  poly([327,1014, 108,1250, 236,1404, 507,1229]),
]
const RAISED = [{ ring: poly([398,387, 347,443, 258,312]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1364,918, 1375,842, 1523,902]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([812,1376, 888,1370, 864,1527]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([335,1140, 384,1199, 241,1269]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([250,410, 267,390, 285,371, 302,352, 319,332, 337,313, 354,294], -0.74, -0.67)]
const DOTS = poly([353,477, 371,453, 390,431, 410,409, 432,389, 1352,818, 1350,847, 1347,877, 1342,906, 1335,935, 907,1342, 877,1347, 848,1350, 819,1352, 789,1352, 418,1198, 397,1177, 377,1155, 359,1132, 342,1108])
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
  for (const q of anneau(380, 387)) fill('peinture', q, 0.022)
  for (const q of anneau(362, 372)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[246, 362, 0.18], [123, 246, 0.32], [1, 123, 0.40]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const q of anneau(318, 362)) fill('terre_battue', q, 0.24)
  { const [x, z] = at(C); for (let i = 0; i < 40; i++) { const d = 0 + Math.sqrt((i + 0.5) / 40) * 9, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.7 + (i % 4) * 0.30, 1.4, 1, ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'][i % ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'].length]!, i) } }
  for (const [u, v] of [[240,330], [1380,880]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  { const [x, z] = pt(385, -2.4085543677521746); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.98); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.98) }
  { const [x, z] = pt(385, 0.13962634015954636); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.43); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.43) }
  { const [x, z] = pt(385, 1.4835298641951802); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.09); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.09) }
  { const [x, z] = pt(385, 2.443460952792061); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.87); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.87) }
  cedez([[461,323, -0.74,-0.67], [1348,1006, 0.99,0.14], [723,1380, 0.09,1.00], [281,1069, -0.77,0.64]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[850,800, 1.3], [712,881, 1], [816,621, 0.8], [855,871, 0.9], [574,760, 0.6]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[532,143, -2.41], [1390,1195, 0.14], [548,1464, 1.48], [112,974, 2.44]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g54: Giratoire = { centre: at(C), rayon: 35, secteur: '1208_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
