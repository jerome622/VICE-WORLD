// Giratoire n° 6, allée Kodiak / rue du Maréchal Davout : orthophoto IGN (presque toute dans l'ombre) + Street View juin 2025.
// Pastille de pavés, triangles pavés, arbres en boule dans les trottoirs, bornes noires. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-268 + u! / 20, -1108.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 695]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([200,0, 340,0, 620,450, 720,500, 850,430, 1200,160, 1400,0, 1400,200, 1000,520, 900,600, 920,700, 1400,720, 1400,860, 900,850, 760,860, 600,830, 500,760, 0,900, 0,760, 450,620, 520,540, 480,450]),
  poly([600,830, 760,860, 800,1400, 660,1400]),
]
const RAISED = [
  { ring: poly([340,0, 460,0, 640,330, 720,400, 1100,100, 1250,0, 1400,0, 1200,160, 850,430, 720,500, 620,450]), h: 0.1, mat: 'trottoir' },
  { ring: poly([0,0, 200,0, 480,450, 520,540, 450,620, 0,760]), h: 0.1, mat: 'trottoir' },
  { ring: poly([1000,520, 1400,200, 1400,720, 920,700, 900,600]), h: 0.1, mat: 'trottoir_enrobe' },
  { ring: poly([0,900, 500,760, 600,830, 660,1400, 0,1400]), h: 0.1, mat: 'trottoir' },
  { ring: poly([760,860, 900,850, 1400,860, 1400,1400, 800,1400]), h: 0.1, mat: 'trottoir_enrobe' },
]
const ZEBRAS: number[][] = [...stripes([1010,770, 1012,800, 1014,830, 1016,862, 1018,892], 1, 0.03), ...stripes([1050,250, 1072,276, 1094,302], 0.75, -0.66)]
const DOTS = poly([678,535, 700,537, 722,539, 745,542, 556,760, 570,785, 584,805])
const PAINTED = [poly([520,590, 640,480, 660,560]), poly([420,720, 520,690, 545,760]), poly([860,620, 940,560, 905,660])]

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
  for (const q of anneau(41, 48)) fill('bordure', q, 0.04)
  for (const [r1, r2, h] of [[24, 41, 0.06], [1, 24, 0.09]]) for (const q of anneau(r1!, r2!)) fill('pave_gres', q, h!)
  for (const [x1, y1, x2, y2] of [[230,80, 440,430], [930,520, 1150,340], [560,900, 620,1150]]) { // bornes noires au bord des trottoirs
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2))
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1, '#23262a', 0.14)
  }
  barriere([])
  cedez([[600,450, -0.5,-1], [980,620, 1,-0.2]])
  void y; void mesh; void fleche; void mats
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[420,330, 0.3], [330,190, 0.3], [1050,450, 0.3], [1200,330, 0.3], [480,900, 0.3], [960,900, 0.3], [1150,900, 0.3], [820,330, 0.3]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[500,500, 0.8], [960,560, 2.5], [800,1100, 3.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g6: Giratoire = { centre: at(C), rayon: 24, secteur: '1202_14143', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
