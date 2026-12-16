// Giratoire n° 57, Saint-Martin-Boulogne, route de Desvres (sud) : orthophoto IGN + Street View mai 2025.
// Parterre à la française : quatre carrés de graviers bordés de haies autour d'un rond central. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [3127.4 + u! / 20, 490.6 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1300,800, 1262,991, 1154,1154, 991,1262, 800,1300, 609,1262, 446,1154, 338,991, 300,800, 338,609, 446,446, 609,338, 800,300, 991,338, 1154,446, 1262,609]),
  poly([917,353, 860,36, 660,46, 637,368]),
  poly([1123,1130, 1424,1245, 1518,1069, 1254,883]),
  poly([637,1232, 660,1554, 860,1564, 917,1247]),
  poly([434,518, 120,446, 52,634, 339,781]),
]
const RAISED = [{ ring: poly([811,284, 735,288, 765,131]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1237,1075, 1273,1008, 1392,1115]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([735,1312, 811,1316, 765,1469]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([329,588, 303,660, 170,571]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([690,195, 716,194, 742,192, 768,191, 794,189, 820,188, 846,187], -0.05, -1.00)]
const DOTS = poly([716,315, 745,311, 774,309, 804,308, 833,309, 1259,977, 1247,1005, 1234,1031, 1220,1057, 1204,1081, 833,1291, 804,1292, 774,1291, 745,1289, 716,1285, 321,688, 328,660, 338,632, 349,604, 361,578])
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
  for (const q of anneau(303, 310)) fill('peinture', q, 0.022)
  for (const q of anneau(285, 295)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[195, 285, 0.09], [97, 195, 0.16], [1, 97, 0.20]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { // quatre carrés
    const P4 = [[18, 18], [185, 18], [185, 185], [18, 185]].map(([du, dv]) => at([C[0]! + sx! * du!, C[1]! + sz! * dv!]))
    fill('terre_battue', P4, 0.3)
    P4.forEach((p, i) => { const q = P4[(i + 1) % 4]!; for (let j = 0; j < 14; j++) boule(p[0] + (q[0] - p[0]) * j / 14, p[1] + (q[1] - p[1]) * j / 14, 0.45, 0.6, 0.45, '#2f4c2c', j) })
  }
  { const [x, z] = at(C); for (let i = 0; i < 16; i++) boule(x + Math.cos(i * 0.393) * 2, z + Math.sin(i * 0.393) * 2, 0.55, 0.7, 0.5, '#35562a', i); boule(x, z, 0.7, 1.2, 0.9, '#47693a') }
  for (const [u, v] of [[350,420]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  cedez([[888,282, -0.05,-1.00], [1199,1142, 0.88,0.47], [659,1306, -0.05,1.00], [358,517, -0.94,-0.34]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1052,201, -1.62], [1184,1324, 0.49], [487,1370, 1.62], [347,334, -2.79]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g57: Giratoire = { centre: at(C), rayon: 32, secteur: '1208_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
