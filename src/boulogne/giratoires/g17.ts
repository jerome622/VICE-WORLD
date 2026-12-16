// Giratoire n° 17, rue Victor Hugo / rue Coquelin : orthophoto IGN + Street View juin 2025.
// Petite pastille claire, tirets blancs, triangles peints sens giratoire, îlot pavé allongé, barrières noires aux quatre angles. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-147.7 + u! / 20, 31.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 703]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([560,560, 700,540, 840,570, 880,700, 850,800, 740,860, 600,800, 540,700]),
  poly([0,0, 200,0, 600,430, 720,520, 560,620, 470,560, 250,320, 0,60]),
  poly([760,480, 900,370, 1200,150, 1400,0, 1400,250, 1100,480, 860,660, 800,560]),
  poly([740,860, 860,760, 960,880, 1200,1140, 1400,1350, 1400,1400, 1200,1400, 950,1100, 800,940]),
  poly([540,700, 640,820, 470,960, 200,1200, 0,1360, 0,1180, 300,930, 460,790]),
]
const RAISED = [{ ring: poly([200,0, 620,0, 800,0, 1000,0, 1200,0, 1400,0, 1200,150, 900,370, 760,480, 720,520, 600,430]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([1400,250, 1400,1350, 1200,1140, 960,880, 860,760, 880,700, 860,660, 1100,480]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([800,940, 950,1100, 1200,1400, 200,1400, 0,1400, 0,1360, 200,1200, 470,960, 640,820, 740,860]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([0,60, 250,320, 470,560, 560,620, 540,700, 460,790, 300,930, 0,1180]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([540,520, 580,525, 630,585, 600,605]), h: 0.13, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([435,560, 458,540, 482,520, 505,500, 528,480, 552,462, 575,445], 0.65, 0.76), ...stripes([832,450, 848,472, 862,495, 878,518, 895,540, 912,562, 928,585], 0.8, -0.6), ...stripes([855,990, 878,975, 900,960, 920,940], 0.6, 0.8), ...stripes([385,860, 405,880, 428,900, 450,925, 470,945, 495,965], 0.72, -0.7)]
const DOTS = poly([548,665, 560,645, 572,628, 588,610, 590,800, 610,820, 630,842, 660,862, 835,740, 850,720])
const PAINTED: P[][] = [poly([815,810, 880,880, 778,855])]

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
  for (const q of anneau(27, 33)) fill('peinture', q, 0.035)
  for (const q of anneau(1, 27)) fill('paves', q, 0.05)
  for (const a of [-2.25, -0.75, 0.85, 2.4]) { // triangles peints du sens giratoire
    band(pt(80, a + 0.16), pt(80, a - 0.1), 0.22); fill('peinture', [pt(68, a - 0.08), pt(80, a - 0.3), pt(93, a - 0.08)], 0.022)
  }
  cedez([[760,500, 0.5,-0.85], [560,800, -0.7,0.7]])
  rampe([])
  mats([[930,330, 0.7]], 3, '#e8e9e4')
  for (const [x1, y1, x2, y2] of [[250,230, 540,500], [810,420, 1100,200], [960,720, 1080,520], [900,880, 1150,1150], [240,1230, 560,930], [60,1060, 460,720]]) { // barrières noires à croisillons
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.8), turn = Math.atan2(-(bz - az), bx - ax)
    for (const h of [0.45, 1]) box((ax + bx) / 2, (az + bz) / 2, h, L, 0.06, 0.06, '#24272a', turn)
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1.05, '#24272a', 0.08)
  }
  barriere([])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1330,560, 0.5]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[640,400, 0.9], [940,860, 3.6], [420,900, -0.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g17: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
