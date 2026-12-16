// Giratoire n° 15, place Navarin : orthophoto IGN + Street View juin 2025.
// Grand disque de pavés en cercles concentriques au ras du sol (aucune bordure), trottoirs pavés, potelet, grands arbres de la place. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [116 + u! / 20, -221.6 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [705, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([560,510, 720,490, 830,540, 900,660, 910,800, 830,900, 700,930, 560,880, 470,740, 480,580]),
  poly([790,490, 880,420, 1100,230, 1250,160, 1340,280, 1200,360, 900,650]),
  poly([480,580, 560,510, 440,540, 0,470, 0,600, 430,640]),
  poly([700,930, 830,900, 900,1000, 1350,1400, 1150,1400, 760,1000]),
  poly([470,740, 560,880, 480,960, 420,860, 380,760]),
]
const RAISED = [{ ring: poly([0,430, 440,500, 560,510, 720,490, 790,490, 880,420, 1100,230, 1000,200, 800,380, 700,440, 480,470, 200,420, 0,380]), h: 0.12, mat: 'trottoir' }, { ring: poly([900,660, 1200,360, 1340,280, 1400,300, 1400,900, 1150,900, 940,850, 910,800]), h: 0.12, mat: 'trottoir' }, { ring: poly([0,600, 430,640, 480,580, 470,740, 380,760, 420,860, 480,960, 420,1000, 0,700]), h: 0.12, mat: 'paves' }, { ring: poly([560,880, 700,930, 760,1000, 1150,1400, 800,1400, 480,960]), h: 0.12, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([462,548, 482,562], 0.2, 1), ...stripes([812,465, 828,482, 845,500, 862,518], 0.82, -0.57), ...stripes([415,700, 425,725, 432,748], 0.95, -0.3), ...stripes([465,830, 482,855, 500,878, 520,898, 540,915], -0.65, 0.76), ...stripes([855,915, 875,895, 895,875, 915,855], 0.66, 0.75), ...stripes([1265,185, 1280,212, 1295,240, 1310,268, 1325,298, 1340,325], 1, -0.25)]
const DOTS = poly([775,500, 795,515, 815,525, 540,880, 560,895, 580,905])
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
  const rampe = (list: number[][]) => barriere(list)
  for (const [r1, r2, h] of [[1, 30, 0.07], [30, 55, 0.06], [55, 82, 0.05], [82, 112, 0.04]]) for (const q of anneau(r1!, r2!)) fill('paves', q, h!)
  for (const r of [29, 54, 81]) for (const q of anneau(r, r + 2)) fill('bordure', q, 0.075)
  for (const q of anneau(112, 118)) fill('bordure', q, 0.045)
  { const [x, z] = at([545,572]); post(x, z, 1.1, '#23262a', 0.14) }
  cedez([[860,560, 0.6,-0.8]])
  rampe([])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1180,560, 1.3], [1050,700, 1.2], [1280,460, 1.2], [210,640, 1], [1250,760, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[500,520, -0.2], [950,720, 3.0], [430,900, -0.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g15: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
