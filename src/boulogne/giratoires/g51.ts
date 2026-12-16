// Giratoire n° 51, Saint-Martin-Boulogne, N42, échangeur sous la voie rapide : orthophoto IGN + Street View juin 2025.
// Très grand anneau traversé par le viaduc de la voie rapide, îlot en friche boisée. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [4065.9 + u! / 20, -546.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1300, 1300]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([2180,1300, 2113,1637, 1922,1922, 1637,2113, 1300,2180, 963,2113, 678,1922, 487,1637, 420,1300, 487,963, 678,678, 963,487, 1300,420, 1637,487, 1922,678, 2113,963]),
  poly([1368,471, 1300,156, 1101,173, 1089,495]),
  poly([1831,660, 1957,363, 1783,263, 1589,520]),
  poly([715,1891, 564,2176, 728,2291, 944,2052]),
  poly([1781,1979, 2035,2177, 2177,2035, 1979,1781]),
]
const RAISED = [{ ring: poly([1260,405, 1184,412, 1208,254]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1780,544, 1715,506, 1825,391]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([756,2011, 818,2055, 698,2160]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1906,1960, 1960,1906, 2042,2042]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([1165,439, 1194,434, 1224,431, 1254,429, 1283,428, 1684,517, 1710,530, 1736,545, 1761,560, 1786,576, 850,2047, 824,2031, 800,2014, 776,1997, 752,1979, 1957,1873, 1937,1895, 1917,1917, 1895,1937, 1873,1957])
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
  for (const q of anneau(758, 765)) fill('peinture', q, 0.022)
  for (const q of anneau(740, 750)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[495, 740, 0.14], [248, 495, 0.24], [1, 248, 0.30]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 260; i++) { const d = 2 + Math.sqrt((i + 0.5) / 260) * 31, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.5 + (i % 4) * 0.42, 2.4, 1.4, ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'][i % ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'].length]!, i) } }
  cedez([[1420,403, -0.09,-1.00], [1913,634, 0.50,-0.87], [632,1910, -0.57,0.82], [1785,2064, 0.71,0.71]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1500,1300, 0.8], [1133,1453, 0.9], [1322,1049, 1.0], [1469,1521, 1.1], [1001,1247, 0.8], [1578,1123, 0.9], [1208,1644, 1.0], [1124,961, 1.1], [1683,1440, 0.8], [899,1465, 0.9], [1495,883, 1.0], [1445,1764, 1.1], [857,1043, 0.8], [1826,1185, 0.9], [975,1761, 1.0], [1225,715, 1.1], [1771,1697, 0.8], [659,1326, 0.9], [1774,829, 1.0], [1267,1993, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1665,337, -1.66], [2152,721, -1.05], [401,1803, 2.18], [1639,2273, 0.79]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g51: Giratoire = { centre: at(C), rayon: 51, secteur: '1210_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
