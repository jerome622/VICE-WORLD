// Giratoire n° 21, boulevard Eurvin / rue de la Porte Gayole : orthophoto IGN + Street View juin 2025.
// Couronne de pavés bruns cerclée de blanc, jardinière ronde en brique, deux flèches bleues, quatre îlots pointus, parc arboré. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [784.8 + u! / 20, 231.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [699, 696]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,450, 700,430, 880,490, 980,640, 960,800, 860,900, 760,950, 620,870, 480,740, 420,620]),
  poly([0,230, 80,240, 500,420, 560,470, 420,640, 380,700, 200,500, 0,300]),
  poly([850,440, 1150,200, 1250,120, 1350,220, 1000,520, 960,620]),
  poly([760,950, 900,850, 1000,970, 1400,1330, 1400,1400, 1200,1400, 1000,1180]),
  poly([420,620, 620,870, 560,960, 350,1250, 200,1400, 100,1400, 300,1100, 440,850]),
]
const RAISED = [{ ring: poly([0,230, 80,240, 250,310, 520,430, 620,420, 620,460, 520,450, 500,420, 300,330, 0,200]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([0,310, 200,500, 380,700, 340,750, 150,560, 0,420]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([1350,220, 1400,250, 1100,520, 1000,620, 960,620, 1000,520]), h: 0.11, mat: 'trottoir' }, { ring: poly([960,800, 1100,880, 1400,1200, 1400,1330, 1000,970, 900,850]), h: 0.11, mat: 'trottoir' }, { ring: poly([420,860, 440,850, 300,1100, 100,1400, 40,1400, 250,1080]), h: 0.11, mat: 'trottoir' }, { ring: poly([420,515, 515,540, 470,590]), h: 0.13, mat: 'paves' }, { ring: poly([870,520, 945,530, 910,580]), h: 0.13, mat: 'paves' }, { ring: poly([790,915, 845,895, 870,975]), h: 0.13, mat: 'paves' }, { ring: poly([515,865, 575,895, 520,930]), h: 0.13, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([525,458, 505,475, 468,498, 440,522, 418,548, 402,578, 390,610, 382,642, 380,672, 392,690], 0.7, 0.7), ...stripes([845,440, 862,462, 888,482, 962,562, 975,585, 985,610], 0.6, -0.8), ...stripes([940,855, 920,880, 898,902, 878,925, 858,948, 815,980, 790,995, 768,985], 0.6, 0.8), ...stripes([448,862, 465,885, 485,908, 505,935, 525,955], -0.7, 0.7)]
const DOTS = poly([450,610, 448,640, 447,665, 450,690, 910,815, 893,835, 872,855, 852,878, 830,900])
const PAINTED: P[][] = [poly([315,450, 385,485, 365,495]), poly([290,510, 345,570, 325,580])]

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
  for (const q of anneau(58, 88)) fill('pave_rouge', q, 0.06)
  for (const q of anneau(91, 97)) fill('peinture', q, 0.022)
  { // jardinière ronde en brique
    const [x, z] = at(C)
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 12 * Math.PI; box(x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6, 0.3, 0.72, 0.5, 0.28, i % 2 ? '#8a4b35' : '#9a5940', -a - Math.PI / 2) }
    for (const q of anneau(1, 52)) fill('terre_battue', q, 0.48)
    for (let i = 0; i < 50; i++) { const r = Math.sqrt((i + 0.5) / 50) * 2.3, a = i * 2.39996; boule(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.62, 0.42, 0.18, ['#8b7a45', '#6f7b3b', '#9c8150'][i % 3]!, i) }
    for (const a of [0.7, 2.6]) { const [fx, fz] = pt(60, a); post(fx, fz, 1); box(fx, fz, 1.15, 0.6, 0.6, 0.05, '#1f55a8', -a + 1.57); box(fx, fz, 1.15, 0.36, 0.09, 0.07, '#f2f4f6', -a + 1.57) }
  }
  cedez([[640,400, -0.1,-1], [1000,640, 1,-0.2], [700,990, 0.2,1], [400,780, -1,0.4]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[700,250, 1.7], [850,150, 1.6], [1100,700, 1.5], [1200,900, 1.6], [200,900, 1.5], [100,1100, 1.6], [300,80, 1], [1300,450, 1.5]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,380, -1.3], [1040,500, 0.2], [900,1000, 2.2], [380,900, -2.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.75]] as Array<[number, number, number]>,
  }
}

export const g21: Giratoire = { centre: at(C), rayon: 22, secteur: '1204_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
