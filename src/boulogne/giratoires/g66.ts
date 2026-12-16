// Giratoire n° 66, Wimille, D233 au pied du viaduc ferroviaire : orthophoto IGN + Street View mai 2025, juin 2025.
// Petit jardin de graviers et d'arbustes, chaussée fissurée, flèche bleue. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [821.7 + u! / 20, -4910.2 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([1030,800, 1012,888, 963,963, 888,1012, 800,1030, 712,1012, 637,963, 588,888, 570,800, 588,712, 637,637, 712,588, 800,570, 888,588, 963,637, 1012,712]),
  poly([705,624, 413,490, 338,620, 600,806]),
  poly([996,841, 1286,703, 1235,562, 924,643]),
  poly([667,949, 641,1270, 789,1296, 874,986]),
]
const RAISED = [{ ring: poly([607,645, 569,710, 454,600]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1043,752, 1017,680, 1176,663]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([720,1035, 795,1048, 731,1194]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([590,729, 598,709, 608,689, 620,670, 634,653, 989,684, 1000,704, 1009,724, 1015,745, 1020,767, 806,1022, 783,1021, 761,1019, 740,1014, 719,1007])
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
  for (const q of anneau(96, 118)) fill('paves', q, 0.09)
  for (const q of anneau(98, 105)) fill('peinture', q, 0.022)
  for (const q of anneau(80, 90)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[59, 80, 0.16], [30, 59, 0.28], [1, 30, 0.35]]) for (const q of anneau(r1!, r2!)) fill('terre_battue', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 45; i++) { const d = 0 + Math.sqrt((i + 0.5) / 45) * 3.6, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.45 + (i % 4) * 0.17, 0.75, 0.55, ['#587a3c', '#b4ad9c', '#47693a', '#8a3f33'][i % ['#587a3c', '#b4ad9c', '#47693a', '#8a3f33'].length]!, i) } }
  { const [x, z] = pt(105, -2.6179938779914944); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 4.19); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 4.19) }
  { const [x, z] = pt(105, 1.7453292519943295); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.18); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.18) }
  cedez([[612,627, -0.87,-0.50], [1053,767, 0.94,-0.34], [702,1035, -0.17,0.98]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[830,800, 0.5], [759,837, 0.4]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[586,486, -2.62], [1178,838, -0.35], [578,1108, 1.75]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g66: Giratoire = { centre: at(C), rayon: 19, secteur: '1204_14151', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
