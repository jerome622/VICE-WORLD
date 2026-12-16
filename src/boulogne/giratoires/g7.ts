// Giratoire n° 7, rue d'Audresselles / rue du Maréchal Ney : orthophoto IGN + Street View juin 2025, avril 2023, juin 2014.
// Pastille de pavés clairs, îlots pavés d'approche, dents de ralentisseur, bornes noires, lampadaires à crosse. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-238.4 + u! / 20, -952.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [708, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([640,430, 720,450, 760,560, 830,700, 870,780, 780,830, 720,860, 640,960, 540,1080, 420,1200, 300,1200, 420,1050, 500,920, 560,800, 590,650, 610,520]),
  poly([720,860, 830,790, 1000,1050, 1130,1200, 980,1200, 860,1050]),
  poly([600,0, 720,0, 720,430, 640,430, 620,200]),
  poly([780,600, 900,540, 1080,620, 1100,720, 860,760]),
]
const RAISED = [
  { ring: poly([520,200, 610,200, 620,420, 610,520, 590,650, 560,800, 500,920, 420,1050, 300,1200, 190,1200, 330,1000, 450,860, 520,700, 540,500]), h: 0.1, mat: 'trottoir' },
  { ring: poly([720,860, 860,1050, 980,1200, 860,1200, 760,1060, 640,960]), h: 0.1, mat: 'trottoir' },
  { ring: poly([730,0, 800,0, 790,300, 900,540, 780,600, 720,450]), h: 0.1, mat: 'trottoir_enrobe' },
  { ring: poly([870,780, 1100,720, 1200,900, 1200,1100, 1000,1050, 830,790]), h: 0.1, mat: 'trottoir_enrobe' },
]
const ZEBRAS: number[][] = [...stripes([755,850, 778,842, 802,832, 825,820], 0.5, 0.87), ...stripes([448,1010, 470,1025, 495,1040, 520,1052], -0.6, 0.8)]
const DOTS = poly([640,450, 660,455, 680,460, 700,463])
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
  for (const q of anneau(48, 55)) fill('bordure', q, 0.04)
  for (const [r1, r2, h] of [[24, 48, 0.055], [1, 24, 0.075]]) for (const q of anneau(r1!, r2!)) fill('paves', q, h!)
  fill('paves', poly([665,500, 692,580, 650,585]), 0.03)
  fill('paves', poly([620,800, 648,830, 580,900]), 0.03)
  for (const [x1, y1, x2, y2] of [[560,620, 520,820], [440,1000, 340,1140]]) {
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2))
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1, '#23262a', 0.14)
  }
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[800,330, 0.45]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[600,520, 0.3], [560,850, 0.9], [890,790, 3.2]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g7: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14143', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
