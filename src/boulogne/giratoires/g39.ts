// Giratoire n° 39, Le Portel, D236 / rue des Mineurs : orthophoto IGN + Street View juin 2025.
// Grand îlot en rocaille : graviers clairs, herbes, colonne de métal rouillé, large collerette de pavés, mâts bleus. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1507.4 + u! / 20, 1308.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([500,420, 700,370, 920,430, 1030,620, 1040,800, 920,950, 700,1010, 500,940, 390,780, 390,580]),
  poly([0,900, 200,860, 390,760, 500,940, 250,1060, 0,1150]),
  poly([1000,560, 1100,540, 1400,450, 1400,640, 1040,720]),
  poly([760,1000, 930,940, 1000,1150, 1080,1400, 900,1400, 850,1150]),
]
const RAISED = [{ ring: poly([300,400, 450,260, 650,180, 900,200, 1080,320, 1150,420, 1060,520, 920,430, 700,370, 500,420, 390,580, 330,600]), h: 0.11, mat: 'trottoir' }, { ring: poly([330,600, 390,580, 390,760, 200,860, 0,900, 0,780, 250,740]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([1040,720, 1400,640, 1400,800, 1100,900, 1000,1000, 920,950, 1040,800]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([200,1100, 500,940, 700,1010, 760,1000, 850,1150, 750,1250, 450,1200]), h: 0.11, mat: 'trottoir' }, { ring: poly([955,575, 1040,650, 965,650]), h: 0.12, mat: 'bordure' }, { ring: poly([435,850, 520,815, 540,900]), h: 0.12, mat: 'bordure' }]
const ZEBRAS: number[][] = [...stripes([1090,570, 1100,600, 1108,628, 1115,655], 0.92, -0.38), ...stripes([285,860, 298,885, 310,912, 325,938], 0.88, -0.47), ...stripes([855,985, 882,978, 910,970, 938,962], 0.25, 0.97)]
const DOTS = poly([440,545, 425,575, 415,610, 405,645, 480,900, 505,918, 530,932, 955,480, 975,510, 995,540, 800,985, 830,978])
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
  for (const q of anneau(150, 208)) fill('paves', q, 0.09)
  for (const q of anneau(142, 150)) fill('bordure', q, 0.22)
  for (const q of anneau(1, 142)) fill('terre_battue', q, 0.24)
  for (const q of anneau(1, 90)) fill('terre_battue', q, 0.4)
  { const [x, z] = at(C)
    for (let i = 0; i < 190; i++) { const r = Math.sqrt((i + 0.5) / 190) * 6.4, a = i * 2.39996, pierre = i % 3 === 0
      boule(x + Math.cos(a) * r, z + Math.sin(a) * r, pierre ? 0.4 : 0.55 - r * 0.03, pierre ? 0.55 : 0.75, pierre ? 0.25 : 0.4, pierre ? ['#b9b4a6', '#a29b8a'][i % 2]! : ['#5d7040', '#7a8450', '#8c7a48', '#44603a'][i % 4]!, i) }
    post(x, z, 5.2, '#5a4a3c', 0.55)
    for (const h of [1.6, 3.1, 4.4]) box(x, z, h, 0.75, 0.14, 0.75, '#3c3530', 0.4)
    box(x, z, 5.45, 0.95, 0.5, 0.95, '#48403a', 0.4) }
  for (const [u, v] of [[330,520], [300,900], [1100,800], [1100,450]]) { const [x, z] = at([u!, v!]); post(x, z, 7.5, '#2f5ea8', 0.18); box(x, z, 7.5, 2.6, 0.14, 0.14, '#2f5ea8', 0.6); for (const s of [-1.3, 1.3]) box(x + Math.cos(0.6) * s, z - Math.sin(0.6) * s, 7.35, 0.6, 0.2, 0.35, '#c8ccd0', 0.6) }
  cedez([[700,350, 0,-1], [1060,640, 1,-0.2], [460,920, -0.7,0.7], [850,1000, 0.3,1]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[500,150, 1.1], [800,100, 1.2], [150,500, 1], [1250,300, 1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[460,340, -1], [1030,450, 0.7], [420,1000, 2.4], [1040,900, 3.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 9.6]] as Array<[number, number, number]>,
  }
}

export const g39: Giratoire = { centre: at(C), rayon: 22, secteur: '1199_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
