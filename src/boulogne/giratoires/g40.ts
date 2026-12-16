// Giratoire n° 40, Le Portel, parking de la zone commerciale (Intermarché) : orthophoto IGN + Street View juin 2025, avril 2023.
// Disque rouge peint à plat cerclé de blanc au milieu des parkings, cédez-le-passage, grand arbre en fuseau. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1819.2 + u! / 20, 1617.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 695]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,500, 650,430, 850,440, 930,560, 940,750, 820,860, 640,860, 500,770, 480,620]),
  poly([0,1100, 500,700, 560,800, 100,1250, 0,1300]),
  poly([820,520, 1250,200, 1400,100, 1400,260, 930,620]),
  poly([300,200, 420,150, 700,450, 580,500]),
]
const RAISED = [{ ring: poly([0,200, 280,200, 540,460, 480,620, 430,560, 150,300]), h: 0.1, mat: 'trottoir' }, { ring: poly([650,880, 820,860, 900,900, 700,1100, 400,1350, 300,1350, 500,1000]), h: 0.1, mat: 'trottoir' }, { ring: poly([830,400, 1150,150, 1200,200, 900,460]), h: 0.1, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([330,815, 348,838, 365,860, 382,882, 398,905], 0.78, -0.62), ...stripes([945,820, 962,842, 978,862], 0.76, -0.65)]
const DOTS = poly([640,440, 670,435, 700,432, 735,432, 915,720, 900,745, 885,770, 870,795])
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
  for (const q of anneau(1, 66)) fill('pave_rouge', q, 0.04)
  for (const q of anneau(66, 74)) fill('peinture', q, 0.045)
  for (const [u1, v1, u2, v2] of [[180,500, 420,760], [1000,520, 1300,900]]) { const [ax, az] = at([u1!, v1!]), [bx, bz] = at([u2!, v2!]); for (let i = 0; i < 22; i++) boule(ax + (bx - ax) * i / 21, az + (bz - az) * i / 21, 0.5, 0.7, 0.5, i % 2 ? '#35562a' : '#42662f', i) }
  { const [x, z] = at([760,960]); post(x, z, 1.4, '#4a3d2e', 0.25); for (let j = 0; j < 14; j++) boule(x, z, 1.4 + j * 0.42, 1.25 - Math.abs(j - 5) * 0.08, 0.5, j % 2 ? '#33522a' : '#3e6032', j) }
  cedez([[760,440, 0.1,-1], [920,720, 1,0.4]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1100,900, 0.8], [200,100, 0.8]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[400,350, -0.8], [1100,350, 0.6], [300,1100, 2.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g40: Giratoire = { centre: at(C), rayon: 22, secteur: '1198_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
