// Giratoire n° 16, rue de la Porte Neuve / boulevard Auguste Mariette / boulevard Eurvin : orthophoto IGN + Street View juin 2025.
// Couronne de pavés bruns, ligne blanche, massif de lierre portant un grand pin, flèche bleue, potelets noirs. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [869.4 + u! / 20, -163.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [708, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,430, 700,410, 880,440, 1020,580, 1040,760, 960,880, 860,960, 700,990, 550,960, 470,860, 430,640]),
  poly([0,70, 120,0, 440,370, 520,430, 430,640, 330,520, 0,240]),
  poly([880,440, 1000,320, 1300,80, 1400,60, 1400,230, 1100,450, 1020,580]),
  poly([550,960, 700,990, 720,1200, 780,1400, 640,1400, 580,1150]),
]
const RAISED = [{ ring: poly([440,370, 520,430, 700,410, 880,440, 1000,320, 940,280, 860,330, 620,320, 500,240, 360,180, 260,100, 160,0, 120,0]), h: 0.12, mat: 'trottoir' }, { ring: poly([1020,580, 1100,450, 1400,230, 1400,600, 1100,760, 1040,760]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1040,760, 1100,760, 1400,900, 1400,1400, 900,1400, 780,1400, 720,1200, 700,990, 860,960, 960,880]), h: 0.12, mat: 'trottoir' }, { ring: poly([0,310, 330,520, 430,640, 470,860, 550,960, 580,1150, 640,1400, 300,1400, 420,900, 360,620, 0,400]), h: 0.12, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([525,438, 548,425, 570,412, 592,405, 615,400], -0.4, 0.92), ...stripes([848,428, 870,440, 892,452, 915,468, 938,483, 958,500, 975,515], -0.55, 0.83), ...stripes([1003,595, 1012,620, 1018,645, 1022,672, 1018,700], 0.98, -0.2), ...stripes([478,490, 462,512, 446,534, 430,558, 420,585, 410,612], 0.8, 0.6), ...stripes([588,1000, 612,1008, 636,1008], -0.05, 1), ...stripes([745,1005, 770,998, 795,990, 820,975, 842,962], 0.35, 0.94), ...stripes([462,915, 485,935, 508,952], -0.65, 0.76)]
const DOTS = poly([800,440, 830,455, 860,470, 888,490, 912,512, 930,540, 728,970, 748,965, 770,960])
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
  const boule = (x: number, z: number, up: number, w: number, h: number, tone: string, t = 0) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, t, tone])
  for (const q of anneau(42, 96)) fill('pave_rouge', q, 0.06)
  for (const q of anneau(100, 106)) fill('peinture', q, 0.022)
  for (const q of anneau(1, 44)) fill('herbe', q, 0.12)
  { // massif de lierre et grand pin
    const [x, z] = at(C)
    for (let i = 0; i < 70; i++) { const r = Math.sqrt((i + 0.5) / 70) * 2.3, a = i * 2.39996; boule(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.25 + (1 - r / 2.3) * 0.5, 0.75, 0.55, ['#3d6a26', '#4f8030', '#5d8f38'][i % 3]!, i) }
    box(x, z, 2, 0.34, 3.6, 0.34, '#5b4636')
    for (let i = 0; i < 34; i++) { // branches étalées et plateaux d'aiguilles
      const a = i * 2.39996, r = 0.5 + (i % 5) * 0.55, h = 3 + (i % 7) * 0.42 - r * 0.12
      box(x + Math.cos(a) * r / 2, z + Math.sin(a) * r / 2, h - 0.1, r, 0.08, 0.08, '#5b4636', -a)
      boule(x + Math.cos(a) * r, z + Math.sin(a) * r, h, 1.25, 0.34, ['#31512e', '#3e6238', '#4a6f40'][i % 3]!, i)
    }
    const [fx, fz] = pt(50, 0.5); post(fx, fz, 0.8); box(fx, fz, 1, 0.55, 0.55, 0.05, '#1f55a8', 0.5); box(fx, fz, 1, 0.34, 0.08, 0.07, '#f2f4f6', 0.5)
  }
  for (const [u, v] of [[470,600], [430,680], [560,1020], [850,1010], [1060,800], [1000,540], [900,380], [620,370]]) { const [x, z] = at([u!, v!]); post(x, z, 1, '#23262a', 0.14) }
  cedez([[480,400, -0.6,-0.8], [930,400, 0.6,-0.8], [500,900, -1,0.7]])
  { const [x, z] = at([600,340]); post(x, z, 3.4, '#2e3236', 0.12); for (let i = 0; i < 3; i++) box(x, z, 3.2 - i * 0.34, 1.5, 0.28, 0.05, '#d8dbd4', -0.5) }
  for (const [x1, y1, x2, y2] of [[200,130, 420,360], [1100,780, 1300,880]]) { // barrières noires à croisillons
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
    trees: [[120,330, 1], [1250,650, 1.1], [1300,360, 1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[450,380, -0.8], [970,380, 2.2], [500,1000, -0.9], [1060,860, 3.3]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.3]] as Array<[number, number, number]>,
  }
}

export const g16: Giratoire = { centre: at(C), rayon: 22, secteur: '1204_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
