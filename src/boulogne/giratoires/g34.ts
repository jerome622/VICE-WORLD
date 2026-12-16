// Giratoire n° 34, D940 / D119 au-dessus du viaduc Jean-Jacques Rousseau : orthophoto IGN + Street View juin 2025.
// Large disque bas : couronne claire, centre gris à peine bombé, flèches bleues, glissières. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [177.9 + u! / 20, 1215.3 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [696, 656]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,330, 700,290, 900,350, 1000,500, 1040,700, 960,880, 800,980, 580,980, 420,880, 340,720, 330,500, 420,420]),
  poly([180,0, 430,0, 480,200, 640,300, 520,330, 420,420, 330,300]),
  poly([900,350, 1100,330, 1400,230, 1400,460, 1040,540, 1000,500]),
  poly([580,980, 800,980, 850,1100, 900,1400, 680,1400, 640,1100]),
  poly([0,1120, 420,940, 420,880, 340,720, 0,880]),
]
const RAISED = [{ ring: poly([430,0, 520,0, 620,180, 760,290, 1000,350, 1400,160, 1400,230, 1100,330, 900,350, 700,290, 640,300, 480,200]), h: 0.11, mat: 'trottoir' }, { ring: poly([1040,540, 1400,460, 1400,560, 1100,660, 960,880, 850,1100, 960,1400, 900,1400, 850,1100, 800,980, 960,880, 1040,700]), h: 0.11, mat: 'trottoir' }, { ring: poly([330,300, 420,420, 330,500, 340,720, 0,880, 0,700, 280,520]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([420,940, 580,980, 640,1100, 680,1400, 500,1400, 420,1150]), h: 0.11, mat: 'trottoir' }, { ring: poly([370,240, 440,330, 390,360]), h: 0.12, mat: 'paves' }, { ring: poly([545,990, 595,985, 570,1100]), h: 0.12, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([338,165, 358,155, 380,145, 398,135], 0.45, 0.9), ...stripes([1110,620, 1112,645, 1115,670], 1, -0.2), ...stripes([1085,730, 1095,755, 1105,780], 0.93, -0.35), ...stripes([510,1140, 535,1130, 560,1122, 585,1118, 610,1112], 0.15, 0.99)]
const DOTS = poly([1012,500, 1022,530, 1035,560, 1050,590, 690,1005, 720,1000, 750,990, 785,975, 815,960, 355,345, 375,335, 400,320, 330,1000, 350,1040, 370,1075])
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
  for (const q of anneau(120, 160)) fill('bordure', q, 0.11)
  for (const q of anneau(160, 166)) fill('peinture', q, 0.022)
  for (const [r1, r2, h] of [[1, 50, 0.22], [50, 90, 0.19], [90, 120, 0.15]]) for (const q of anneau(r1!, r2!)) fill('paves', q, h!)
  { const [x, z] = pt(108, 1.57); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.00); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.00) }
  { const [x, z] = pt(108, -0.4); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.97); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.97) }
  { const [x, z] = pt(108, 3.5); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.93); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.93) }
  for (const [u1, v1, u2, v2] of [[0,690, 260,520], [0,1150, 400,980], [1060,900, 900,1100]]) {
    const [ax, az] = at([u1!, v1!]), [bx, bz] = at([u2!, v2!])
    box((ax + bx) / 2, (az + bz) / 2, 0.65, Math.hypot(bx - ax, bz - az), 0.28, 0.08, '#9aa0a5', Math.atan2(-(bz - az), bx - ax))
  }
  cedez([[540,330, -0.5,-0.9], [1010,520, 1,-0.2], [750,990, 0.2,1], [360,780, -0.9,0.4]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1300,850, 1.3], [1350,1100, 1.4], [800,120, 1.2], [1000,180, 1.3]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[430,120, -1.2], [1150,300, -0.3], [960,1000, 2.2], [260,780, 0.9]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g34: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
