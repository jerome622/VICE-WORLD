// Giratoire n° 45, Outreau, N1 / boulevard Industriel : orthophoto IGN + Street View juin 2025.
// Grande pelouse ronde à arbustes bas, double voie, îlots rouges, camions de passage non posés. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [278.6 + u! / 20, 2503.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [915, 930]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1410,930, 1372,1119, 1265,1280, 1104,1387, 915,1425, 726,1387, 565,1280, 458,1119, 420,930, 458,741, 565,580, 726,473, 915,435, 1104,473, 1265,580, 1372,741]),
  poly([1195,569, 1330,81, 1143,12, 932,473]),
  poly([1222,1269, 1679,1487, 1779,1313, 1362,1026]),
  poly([738,1351, 733,1858, 933,1875, 1017,1376]),
  poly([480,790, -25,830, -25,1030, 480,1070]),
  poly([639,566, 202,309, 88,473, 478,795]),
]
const RAISED = [{ ring: poly([1143,465, 1039,427, 1175,216]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([1334,1235, 1389,1140, 1573,1310]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([815,1438, 925,1448, 849,1687]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([400,875, 400,985, 155,930]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([525,590, 462,680, 292,494]), h: 0.12, mat: 'trottoir_brique' }]
const ZEBRAS: number[][] = [...stripes([1047,340, 1071,348, 1096,357, 1120,366, 1145,375, 1169,384, 1194,393], 0.34, -0.94), ...stripes([1474,1162, 1461,1185, 1448,1207, 1435,1230, 1422,1253, 1409,1275, 1396,1298], 0.87, 0.50), ...stripes([940,1535, 915,1532, 889,1530, 863,1528, 837,1525, 811,1523, 785,1521], -0.09, 1.00), ...stripes([315,1008, 315,982, 315,956, 315,930, 315,904, 315,878, 315,852], -1.00, 0.00), ...stripes([379,650, 394,628, 409,607, 424,586, 438,565, 453,543, 468,522], -0.82, -0.57)]
const DOTS = poly([987,448, 1035,458, 1082,472, 1126,491, 1169,515, 1377,1085, 1359,1130, 1337,1174, 1310,1214, 1280,1252, 970,1414, 921,1417, 873,1415, 824,1408, 777,1397, 438,1027, 430,979, 428,930, 430,881, 438,833, 469,735, 490,692, 516,651, 546,612, 580,577])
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
  for (const q of anneau(379, 385)) fill('peinture', q, 0.022)
  for (const q of anneau(351, 365)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[274, 351, 0.18], [182, 274, 0.3], [91, 182, 0.4], [1, 91, 0.46]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const [u, v, n, h] of [[740,780, 8, 0.8], [1100,800, 8, 0.8], [700,1100, 10, 0.9], [1140,1110, 10, 0.9], [915,700, 7, 0.8], [1200,960, 7, 0.7]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < n!; i++) boule(x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.45, z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.45, h!, 0.75, 0.5, ['#3f5e2c', '#4f7036', '#5f7a3a'][i % 3]!, i) }
  for (const q of anneau(432, 437)) fill('peinture', q, 0.022)
  { const [x, z] = pt(385, -1.2217304763960306); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 2.79); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 2.79) }
  { const [x, z] = pt(385, 0.5235987755982988); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.05); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.05) }
  { const [x, z] = pt(385, 1.6580627893946132); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.09); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.09) }
  { const [x, z] = pt(385, 3.141592653589793); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.57); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.57) }
  { const [x, z] = pt(385, 3.7524578917878086); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -2.18); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -2.18) }
  cedez([[1195,492, 0.34,-0.94], [1298,1282, 0.87,0.50], [758,1426, -0.09,1.00], [408,817, -1.00,0.00], [564,546, -0.82,-0.57]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1650,150, 1.5], [1700,400, 1.6], [1500,1600, 1.5], [1650,1500, 1.4], [200,200, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[900,380, -1.5], [1440,950, 0], [900,1480, 1.6], [350,930, 3.14]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 18]] as Array<[number, number, number]>,
  }
}

export const g45: Giratoire = { centre: at(C), rayon: 36, secteur: '1203_14136', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
