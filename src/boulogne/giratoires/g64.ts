// Giratoire n° 64, Wimille, zone de la Trésorerie : orthophoto IGN + Street View juin 2025.
// Petite pelouse ronde, îlots pavés rouges, flèches bleues ; château d'eau au loin non posé. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [3002.7 + u! / 20, -5080.5 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1155,800, 1128,936, 1051,1051, 936,1128, 800,1155, 664,1128, 549,1051, 472,936, 445,800, 472,664, 549,549, 664,472, 800,445, 936,472, 1051,549, 1128,664]),
  poly([887,485, 792,177, 595,212, 611,534]),
  poly([1084,639, 1235,354, 1071,239, 855,478]),
  poly([724,1118, 830,1422, 1026,1381, 998,1059]),
  poly([479,741, 180,863, 232,1056, 551,1012]),
]
const RAISED = [{ ring: poly([773,429, 698,442, 709,283]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1043,519, 981,475, 1101,370]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([840,1170, 914,1154, 909,1314]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([433,859, 452,932, 293,936]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([1003,374, 1024,389, 1045,404, 1067,419, 1088,434, 1109,449, 1131,464], 0.57, -0.82)]
const DOTS = poly([683,473, 711,465, 740,458, 769,454, 798,453, 948,486, 974,500, 999,516, 1022,534, 1044,553, 928,1122, 901,1132, 872,1139, 843,1144, 814,1147, 485,945, 474,918, 465,890, 458,861, 454,832])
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
  for (const q of anneau(198, 205)) fill('peinture', q, 0.022)
  for (const q of anneau(180, 190)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[125, 180, 0.14], [63, 125, 0.24], [1, 63, 0.30]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = pt(210, -1.7453292519943295); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.32); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.32) }
  { const [x, z] = pt(210, 1.361356816555577); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.21); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.21) }
  { const [x, z] = pt(210, 2.8797932657906435); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.31); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.31) }
  cedez([[817,420, -0.17,-0.98], [1081,544, 0.57,-0.82], [796,1180, 0.21,0.98], [420,816, -0.97,0.26]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[937,314, -1.75], [1241,554, -0.96], [680,1290, 1.36], [304,706, 2.88]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g64: Giratoire = { centre: at(C), rayon: 25, secteur: '1208_14151', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
