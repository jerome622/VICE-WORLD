// Giratoire n° 56, Saint-Martin-Boulogne, route de Desvres (nord) : orthophoto IGN + Street View juin 2025, mai 2025.
// Parterre en étoile : six massifs triangulaires bordés de haies, allées de graviers. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [2982.2 + u! / 20, 450.0 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1300,800, 1262,991, 1154,1154, 991,1262, 800,1300, 609,1262, 446,1154, 338,991, 300,800, 338,609, 446,446, 609,338, 800,300, 991,338, 1154,446, 1262,609]),
  poly([553,410, 282,235, 154,388, 373,624]),
  poly([1216,1000, 1539,1005, 1567,807, 1255,723]),
  poly([819,1261, 966,1548, 1154,1480, 1082,1166]),
  poly([359,938, 120,1154, 235,1318, 520,1167]),
]
const RAISED = [{ ring: poly([430,440, 381,498, 287,369]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1305,909, 1315,834, 1463,893]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([940,1297, 1012,1271, 1029,1430]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([356,1064, 400,1127, 251,1184]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([283,468, 299,448, 316,428, 333,408, 349,388, 366,368, 383,348], -0.77, -0.64)]
const DOTS = poly([388,531, 405,507, 423,484, 443,462, 464,441, 1292,810, 1290,839, 1287,868, 1282,898, 1276,926, 1022,1239, 996,1251, 968,1262, 940,1272, 912,1279, 434,1128, 415,1106, 397,1082, 381,1058, 366,1032])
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
  for (const q of anneau(288, 298)) fill('peinture', q, 0.022)
  for (const q of anneau(266, 280)) fill('bordure', q, 0.2)
  for (const q of anneau(1, 266)) fill('terre_battue', q, 0.18)
  for (let k = 0; k < 6; k++) { // massif triangulaire : haie sur le pourtour, fleurs au milieu
    const a = k * Math.PI / 3, S = [pt(70, a), pt(235, a - 0.4), pt(235, a + 0.4)]
    fill('herbe', S, 0.26)
    S.forEach((p, i) => { const q = S[(i + 1) % 3]!; for (let j = 0; j < 12; j++) boule(p[0] + (q[0] - p[0]) * j / 12, p[1] + (q[1] - p[1]) * j / 12, 0.45, 0.5, 0.4, '#2f4c2c', j) })
    for (let j = 0; j < 7; j++) { const [x, z] = pt(150 + (j % 3) * 30, a + (j - 3) * 0.06); boule(x, z, 0.4, 0.45, 0.25, ['#a2463c', '#c9a93a', '#c8c3b4'][k % 3]!, j) }
  }
  { const [x, z] = at(C); box(x, z, 0.9, 1.2, 1.4, 1.2, '#6b6257', 0.5); box(x, z, 2.2, 0.35, 1.4, 0.35, '#4a443c', 0.5) }
  for (const [u, v] of [[330,330], [1300,900]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  cedez([[481,383, -0.77,-0.64], [1291,985, 0.99,0.14], [868,1321, 0.34,0.94], [315,1000, -0.82,0.57]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[533,207, -2.44], [1340,1161, 0.14], [735,1447, 1.22], [158,904, 2.53]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g56: Giratoire = { centre: at(C), rayon: 32, secteur: '1208_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
