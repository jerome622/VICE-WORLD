// Giratoire n° 69, Wimille, échangeur au-dessus de l'autoroute A16 : orthophoto IGN + Street View juin 2025.
// Très grand anneau (diamètre ~118 m) enjambant l'autoroute, talus d'herbe de chaque côté. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [1676.4 + u! / 20, -2624.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1600, 1600]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  ...anneau(1095, 1215),
  poly([1126,540, 936,280, 789,365, 919,659]),
  poly([2755,1719, 3075,1685, 3075,1515, 2755,1481]),
  poly([1481,2755, 1515,3075, 1685,3075, 1719,2755]),
  poly([445,1481, 125,1515, 125,1685, 445,1719]),
]
const RAISED = [{ ring: poly([1018,516, 952,554, 908,401]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([2830,1638, 2830,1562, 2985,1600]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1562,2830, 1638,2830, 1600,2985]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([370,1562, 370,1638, 215,1600]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([946,586, 971,570, 997,555, 1022,540, 1049,526, 2806,1540, 2807,1570, 2807,1600, 2807,1630, 2806,1660, 1660,2806, 1630,2807, 1600,2807, 1570,2807, 1540,2806, 394,1660, 393,1630, 393,1600, 393,1570, 394,1540])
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
  for (const q of anneau(1077, 1091)) fill('bordure', q, 0.16)
  for (const q of anneau(1099, 1105)) fill('peinture', q, 0.022)
  for (const a0 of [0, 3.14]) for (let i = 0; i < 8; i++) { const a = a0 - 0.8 + i * 0.2; fill('herbe', [pt(420, a), pt(1070, a), pt(1070, a + 0.2), pt(420, a + 0.2)], 0.2) }
  { const [x, z] = pt(1115, -2.0943951023931953); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.66); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.66) }
  { const [x, z] = pt(1115, 0.0); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.57); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.57) }
  { const [x, z] = pt(1115, 1.5707963267948966); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.00); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.00) }
  { const [x, z] = pt(1115, 3.141592653589793); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.57); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.57) }
  cedez([[1229,417, -0.50,-0.87], [2810,1871, 1.00,0.00], [1329,2810, 0.00,1.00], [390,1329, -1.00,0.00]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1500,239, -2.09], [2829,2194, 0.00], [1006,2829, 1.57], [371,1006, 3.14]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g69: Giratoire = { centre: at(C), rayon: 0, secteur: '1206_14146', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
