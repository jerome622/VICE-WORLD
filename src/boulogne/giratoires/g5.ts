// Giratoire n° 5, allée Kodiak / rue du Maréchal Soult : orthophoto IGN + Street View juin 2025.
// Pastille de pavés au ras du sol, triangles pavés d'approche, bornes noires, borne de collecte de vêtements. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-137 + u! / 20, -1199.5 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [694, 692]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([330,670, 520,560, 760,460, 880,380, 1000,250, 1150,200, 1200,260, 1050,400, 900,480, 850,600, 820,760, 780,900, 740,1050, 720,1400, 600,1400, 600,1000, 540,860, 470,820, 420,780]),
  poly([0,900, 330,670, 420,780, 0,1100]),
  poly([900,200, 1150,0, 1400,0, 1400,150, 1150,330]),
]
const RAISED = [
  { ring: poly([0,720, 330,610, 760,330, 900,230, 1000,250, 880,380, 760,460, 520,560, 330,670, 0,900]), h: 0.1, mat: 'trottoir' },
  { ring: poly([420,780, 470,820, 540,860, 600,1000, 600,1400, 480,1400, 560,1000, 500,900, 430,860, 0,1150, 0,1100]), h: 0.1, mat: 'trottoir' },
  { ring: poly([1050,420, 1200,260, 1400,200, 1400,1400, 720,1400, 740,1050, 780,900, 820,760, 850,600, 900,480]), h: 0.1, mat: 'trottoir_enrobe' },
  { ring: poly([900,500, 990,460, 960,760, 860,860, 840,760, 870,620]), h: 0.13, mat: 'herbe' },
]
const ZEBRAS: number[][] = [...stripes([335,790, 352,820, 370,850, 388,880, 402,905], 0.85, -0.52), ...stripes([1070,270, 1085,295, 1100,322, 1115,350], 0.85, -0.52), ...stripes([680,1000, 710,1003, 740,1006, 765,1010], 0.05, 1)]
const DOTS = poly([])
const PAINTED = [poly([418,765, 540,680, 545,748]), poly([740,540, 820,490, 815,580]), poly([705,848, 765,842, 730,930])]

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
  for (const q of anneau(47, 54)) fill('bordure', q, 0.04)
  for (const [r1, r2, h] of [[27, 47, 0.06], [1, 27, 0.09]]) for (const q of anneau(r1!, r2!)) fill('pave_gres', q, h!)
  for (const [x1, y1, x2, y2] of [[350,620, 700,400], [880,520, 830,760], [560,900, 590,1150]]) { // bornes noires au bord des trottoirs
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2))
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1, '#23262a', 0.14)
  }
  barriere([])
  { const [x, z] = at([960,520]); box(x, z, 0.85, 1.1, 1.7, 1.1, '#e8e9e4', 0.6) } // borne « Le Relais »
  cedez([])
  void y; void mesh; void fleche; void mats
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[870,320, 0.45]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[420,590, 0.9], [960,420, 2.5], [640,1150, 0]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g5: Giratoire = { centre: at(C), rayon: 24, secteur: '1202_14143', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
