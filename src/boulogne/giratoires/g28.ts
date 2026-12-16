// Giratoire n° 28, rue de Solférino / rue d'Alsace (parking de la Liane) : orthophoto IGN + Street View juin 2025.
// Disque beige posé à plat cerclé de blanc, grands îlots triangulaires au ras du sol, massifs bas. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-523 + u! / 20, 668.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [699, 698]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([430,480, 620,400, 850,430, 930,640, 960,850, 800,930, 620,900, 450,830, 300,700, 300,560]),
  poly([0,80, 140,60, 430,330, 620,400, 430,480, 300,560, 0,260]),
  poly([430,330, 800,0, 980,0, 860,150, 850,430, 620,400]),
  poly([930,640, 1000,850, 1300,1150, 1250,1250, 800,930]),
  poly([450,830, 620,900, 800,930, 720,1100, 560,1400, 380,1400, 500,1100]),
  poly([300,560, 300,700, 0,1000, 0,780]),
]
const RAISED = [{ ring: poly([140,0, 800,0, 430,330]), h: 0.11, mat: 'trottoir' }, { ring: poly([980,0, 1100,0, 900,330, 900,450, 960,640, 1120,850, 1400,1100, 1400,1250, 1300,1150, 1000,850, 930,640, 850,430, 860,150]), h: 0.11, mat: 'trottoir' }, { ring: poly([0,260, 300,560, 0,780]), h: 0.11, mat: 'trottoir' }, { ring: poly([0,1000, 300,700, 450,830, 500,1100, 380,1400, 0,1400]), h: 0.11, mat: 'trottoir' }, { ring: poly([440,370, 540,230, 580,180, 550,400]), h: 0.1, mat: 'bordure' }, { ring: poly([640,890, 670,840, 760,950, 740,980]), h: 0.1, mat: 'trottoir_brique' }, { ring: poly([480,980, 560,1000, 480,1140]), h: 0.1, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([242,262, 225,282, 208,302, 192,322, 175,342, 158,362, 142,382], 0.65, 0.76), ...stripes([590,20, 610,35, 632,50, 655,68, 675,85], 0.8, -0.6), ...stripes([60,880, 80,895, 100,910, 122,928, 145,945], 0.6, 0.8)]
const DOTS = poly([382,500, 372,530, 360,560, 345,590, 335,620, 380,765, 400,800, 415,830, 440,860, 700,1000, 690,1035, 680,1065, 665,1090, 585,375, 615,385, 645,395, 800,930, 830,950, 860,970])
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
  for (const q of anneau(1, 74)) fill('terre_battue', q, 0.07)
  for (const q of anneau(74, 80)) fill('bordure', q, 0.06)
  for (const q of anneau(108, 115)) fill('peinture', q, 0.022)
  for (const [u, v] of [[980,1100], [930,1010], [860,230], [880,330], [250,1150], [320,1220]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < 22; i++) boule(x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.45, z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.45, 0.3, 0.6, 0.35, ['#4a5f3c', '#6a7a58', '#39502f'][i % 3]!, i) }
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[960,700, 0.9], [1000,780, 0.9], [200,1100, 1.1], [1200,1350, 1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[880,600, -0.2], [420,900, 2.6], [320,450, 0.7]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g28: Giratoire = { centre: at(C), rayon: 22, secteur: '1201_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
