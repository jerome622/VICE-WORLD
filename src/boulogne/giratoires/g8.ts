// Giratoire n° 8, rue d'Ambleteuse / rue du Chemin Vert : orthophoto IGN + Street View juin 2025 et juin 2021.
// Pastille saumon bordée de tirets blancs, terre-pleins étroits, clôtures vertes, panneau de promotion. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-271 + u! / 20, -814.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [705, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([200,0, 400,0, 540,400, 640,520, 700,560, 800,590, 830,700, 800,800, 860,950, 1000,1400, 820,1400, 700,1050, 660,900, 560,720, 540,640, 500,480, 420,300]),
  poly([800,590, 850,540, 1100,450, 1400,320, 1400,500, 1150,580, 830,700]),
]
const RAISED = [
  { ring: poly([400,0, 500,0, 640,330, 700,470, 850,540, 800,590, 700,560, 640,520, 540,400]), h: 0.11, mat: 'trottoir_brique' },
  { ring: poly([0,0, 200,0, 420,300, 500,480, 540,640, 560,720, 660,900, 700,1050, 820,1400, 700,1400, 580,1050, 420,760, 380,520, 240,300, 100,100, 0,80]), h: 0.11, mat: 'trottoir_enrobe' },
  { ring: poly([830,700, 1150,580, 1400,500, 1400,700, 1100,800, 1100,1000, 1200,1400, 1000,1400, 860,950, 800,800]), h: 0.11, mat: 'trottoir_brique' },
  { ring: poly([440,245, 455,240, 600,545, 582,555]), h: 0.13, mat: 'trottoir_brique' },
  { ring: poly([745,860, 760,852, 850,1130, 835,1135]), h: 0.13, mat: 'trottoir_brique' },
]
const ZEBRAS: number[][] = [...stripes([458,415, 480,405, 502,396, 524,388, 546,378, 568,368], -0.4, 0.92), ...stripes([712,1045, 738,1035, 764,1028, 790,1018, 816,1008], -0.3, 0.95), ...stripes([1045,490, 1052,515, 1060,540, 1068,565, 1076,590], 0.95, -0.3)]
const DOTS = poly([558,625, 570,607, 582,590, 595,575, 798,555, 812,570, 826,584, 745,855, 765,848, 785,838, 808,828])
const PAINTED: P[][] = [poly([750,860, 838,860, 862,940, 778,950])]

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
  for (const [r1, r2] of [[20, 40], [1, 20]]) for (const q of anneau(r1!, r2!)) fill('pave_rouge', q, r1! > 1 ? 0.03 : 0.045)
  for (let i = 0; i < 14; i++) band(pt(46, i * Math.PI / 7), pt(46, (i + 0.6) * Math.PI / 7), 0.18)
  for (const [u1, v1, u2, v2] of [[440,240, 600,550], [745,855, 850,1135]]) band(at([u1!, v1!]), at([u2!, v2!]), 0.12)
  cedez([[650,545, -0.4,-1], [720,880, 0.3,1]])
  barriere([[300,60, 470,330]])
  { const [x, z] = at([430,800]); post(x - 1.6, z, 3); post(x + 1.6, z, 3); box(x, z, 2.6, 4.2, 2.4, 0.08, '#dfe6da', 0.9); box(x, z, 3.6, 4.2, 0.4, 0.1, '#3a7d46', 0.9) }
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[980,1180, 0.5]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[640,430, 0.6], [480,560, -0.7], [880,640, 2.6], [740,980, 3.3]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g8: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14143', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
