// Giratoire n° 43, Outreau, boulevard du 8 Mai / D52 : orthophoto IGN + Street View juin 2025.
// Couronne de brique rouge, massif fleuri, grand mât central, flèches bleues, îlots rouges. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-338.3 + u! / 20, 1629.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1070,700, 1042,842, 962,962, 842,1042, 700,1070, 558,1042, 438,962, 358,842, 330,700, 358,558, 438,438, 558,358, 700,330, 842,358, 962,438, 1042,558]),
  poly([844,395, 820,-16, 630,-23, 578,386]),
  poly([1005,844, 1416,820, 1423,630, 1014,578]),
  poly([540,997, 543,1409, 732,1426, 805,1020]),
  poly([399,852, 164,1190, 310,1313, 603,1023]),
]
const RAISED = [{ ring: poly([761,317, 665,314, 721,100]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([1083,761, 1086,665, 1300,721]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([619,1079, 714,1088, 648,1298]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([416,964, 489,1026, 314,1160]), h: 0.12, mat: 'trottoir_brique' }]
const ZEBRAS: number[][] = [...stripes([653,178, 679,179, 705,180, 731,181, 757,182, 783,183], 0.03, -1.00), ...stripes([1222,653, 1221,679, 1220,705, 1219,731, 1218,757, 1217,783], 1.00, 0.03), ...stripes([719,1224, 694,1221, 668,1219, 642,1217, 616,1215, 590,1212], -0.09, 1.00), ...stripes([416,1140, 396,1123, 376,1107, 356,1090, 336,1073, 316,1057], -0.64, 0.77)]
const DOTS = poly([641,343, 676,339, 713,338, 749,341, 784,348, 1057,641, 1061,676, 1062,713, 1059,749, 1052,784, 741,1060, 705,1062, 668,1061, 633,1056, 597,1047, 527,1018, 496,999, 467,977, 441,953, 417,926])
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
  for (const q of anneau(182, 195)) fill('bordure', q, 0.13)
  for (const q of anneau(92, 182)) fill('pave_rouge', q, 0.1)
  for (const q of anneau(84, 92)) fill('bordure', q, 0.3)
  for (const q of anneau(1, 84)) fill('terre_battue', q, 0.32)
  { const [x, z] = at(C); for (let i = 0; i < 80; i++) { const d = Math.sqrt((i + 0.5) / 80) * 3.7, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.45, 0.5, 0.3, ['#4f7036', '#c9a93a', '#7a8450', '#b0563c'][i % 4]!, i) }
    post(x, z, 13, '#8d9298', 0.3); for (let i = 0; i < 4; i++) box(x + Math.cos(i * 1.57) * 0.5, z + Math.sin(i * 1.57) * 0.5, 13, 0.6, 0.3, 0.4, '#5a5f65', i * 1.57) }
  { const [x, z] = pt(208, -1.53588974175501); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.11); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.11) }
  { const [x, z] = pt(208, 0.03490658503988659); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.54); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.54) }
  { const [x, z] = pt(208, 1.6580627893946132); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.09); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.09) }
  { const [x, z] = pt(208, 2.2689280275926285); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.70); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.70) }
  cedez([[800,318, 0.03,-1.00], [1082,800, 1.00,0.03], [581,1076, -0.09,1.00], [386,940, -0.64,0.77]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[150,200, 1.6], [200,450, 1.5], [100,700, 1.6], [150,950, 1.4], [900,1200, 1.2]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[900,250, -1], [1100,900, 0.6], [350,1000, 2.6], [300,450, 3.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 4.4]] as Array<[number, number, number]>,
  }
}

export const g43: Giratoire = { centre: at(C), rayon: 22, secteur: '1201_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
