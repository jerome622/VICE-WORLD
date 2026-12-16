// Giratoire n° 11, rue Henri Barbusse / rue de Bomarsund / rue de la Flotille : orthophoto IGN + Street View juin 2025.
// Pastille de pavés bruns cerclée de blanc, carrefour en pente, poteaux électriques béton, arbres au nord-est. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [40.5 + u! / 20, -653 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 695]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([660,520, 780,480, 830,600, 860,700, 830,790, 700,850, 600,780, 540,720, 560,640]),
  poly([0,400, 80,380, 560,640, 540,720, 440,620, 0,480]),
  poly([540,720, 600,780, 400,830, 0,1000, 0,900, 340,780]),
  poly([660,520, 720,380, 850,100, 940,60, 870,260, 780,480]),
  poly([830,600, 1100,500, 1400,360, 1400,480, 1150,600, 860,700]),
  poly([600,780, 700,850, 800,1000, 900,1400, 780,1400, 700,1000]),
]
const RAISED = [
  { ring: poly([760,480, 790,480, 870,260, 900,220, 960,330, 1050,430, 1100,500, 830,600]), h: 0.12, mat: 'herbe' },
  { ring: poly([0,380, 80,380, 560,640, 660,520, 720,380, 690,360, 560,540, 100,330, 0,300]), h: 0.11, mat: 'trottoir_enrobe' },
  { ring: poly([0,1000, 400,830, 600,780, 700,1000, 780,1400, 660,1400, 580,1000, 480,900, 0,1120]), h: 0.11, mat: 'trottoir_enrobe' },
  { ring: poly([700,850, 830,790, 860,700, 1150,600, 1400,480, 1400,600, 960,780, 900,860, 1000,1400, 900,1400, 800,1000]), h: 0.11, mat: 'trottoir_enrobe' },
]
const ZEBRAS: number[][] = [...stripes([268,870, 290,886, 312,900, 334,914, 356,928, 378,942], 0.85, -0.52), ...stripes([1075,465, 1095,495, 1108,520, 1125,548, 1145,585], 0.92, -0.4), ...stripes([750,885, 775,880, 800,870], 0.25, 0.97), ...stripes([868,135, 895,143, 918,150], -0.25, 0.97)]
const DOTS = poly([760,822, 778,812, 796,800, 812,788, 826,775, 600,800, 612,825, 572,765])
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
  for (const [r1, r2] of [[22, 42], [1, 22]]) for (const q of anneau(r1!, r2!)) fill('terre_battue', q, r1! > 1 ? 0.04 : 0.065)
  for (const q of anneau(45, 50)) fill('peinture', q, 0.022)
  cedez([[860,800, 0.6,0.8], [590,815, -0.8,0.5]])
  for (const [u, v] of [[880,780], [380,600], [620,360]]) { const [x, z] = at([u!, v!]); post(x, z, 9.5, '#aaa598', 0.32) }
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[860,420, 1], [950,400, 1.1], [900,480, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[880,780, 2.4], [380,600, 0.7]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at([880,780]), 0.2], [...at([380,600]), 0.2]] as Array<[number, number, number]>,
  }
}

export const g11: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
