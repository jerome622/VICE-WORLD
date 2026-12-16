// Giratoire n° 48, Outreau, boulevard Raymond Splingard : orthophoto IGN + Street View avril 2023, août 2020.
// Pelouse ronde portant un voilier à deux mâts, collerette grise, flèche bleue. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1879.6 + u! / 20, 3367.0 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 815]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1140,815, 1114,945, 1040,1055, 930,1129, 800,1155, 670,1129, 560,1055, 486,945, 460,815, 486,685, 560,575, 670,501, 800,475, 930,501, 1040,575, 1114,685]),
  poly([711,524, 325,117, 195,226, 529,677]),
  poly([1082,701, 1454,281, 1334,161, 914,533]),
  poly([706,1104, 789,1659, 958,1644, 943,1084]),
]
const RAISED = [{ ring: poly([612,510, 532,576, 440,386]), h: 0.12, mat: 'trottoir' }, { ring: poly([1088,601, 1014,527, 1196,419]), h: 0.12, mat: 'trottoir' }, { ring: poly([779,1173, 883,1164, 849,1373]), h: 0.12, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([455,504, 474,488, 494,471, 514,454, 534,438, 554,421], -0.64, -0.77), ...stripes([1079,444, 1098,462, 1116,481, 1134,499, 1153,517, 1171,536], 0.71, -0.71), ...stripes([905,1268, 879,1270, 853,1272, 827,1274, 801,1277, 775,1279], 0.09, 1.00)]
const DOTS = poly([540,608, 562,583, 587,561, 613,541, 641,523, 983,538, 1010,558, 1035,580, 1057,605, 1077,632, 894,1133, 862,1141, 829,1146, 796,1147, 763,1145])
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
  for (const q of anneau(184, 228)) fill('trottoir_enrobe', q, 0.11)
  for (const q of anneau(176, 184)) fill('bordure', q, 0.24)
  for (const [r1, r2, h] of [[110, 176, 0.26], [1, 110, 0.36]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { // voilier
    const [x, z] = at([C[0]! - 30, C[1]! + 45]), t = 0.35, cs = Math.cos(t), sn = -Math.sin(t)
    const bord = (d: number, h: number, w: number, hh: number, e: number, c: string) => box(x + cs * d, z + sn * d, h, w, hh, e, c, t)
    bord(0, 0.95, 4.6, 0.9, 1.5, '#5b3a26'); bord(2.8, 1.15, 1.2, 0.7, 0.9, '#5b3a26'); bord(-2.6, 1.55, 1.3, 0.9, 1.4, '#6e4a30'); bord(0, 1.45, 4.8, 0.12, 1.65, '#2f241c'); bord(3.9, 1.7, 1.6, 0.12, 0.12, '#4a3a2a')
    for (const [d, h] of [[-0.9, 5], [1.3, 4.2]]) { bord(d!, 1.4 + h! / 2, 0.16, h!, 0.16, '#4a3a2a'); for (const k of [0.55, 0.85]) bord(d!, 1.4 + h! * k, 0.1, 0.1, 2.2, '#4a3a2a') }
  }
  { const [x, z] = pt(205, 1.3); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.27); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.27) }
  { const [x, z] = pt(205, -2.6); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 4.17); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 4.17) }
  for (const [u, v] of [[620,450]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  cedez([[632,491, -0.64,-0.77], [1108,619, 0.71,-0.71], [752,1177, 0.09,1.00]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[200,400, 1], [150,1100, 1.1], [1350,400, 1.3], [1420,700, 1.3], [1300,1100, 1.2]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,350, -2.2], [1150,480, -0.7], [900,1250, 1.6], [420,800, 3.14]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 4]] as Array<[number, number, number]>,
  }
}

export const g48: Giratoire = { centre: at(C), rayon: 22, secteur: '1198_14134', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
