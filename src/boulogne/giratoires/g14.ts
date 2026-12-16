// Giratoire n° 14, « Dernier Sou » : avenue Charles de Gaulle / rue de la Porte Neuve / avenue de Lattre : orthophoto IGN + Street View juin 2025.
// Pastille de pavés bruns cerclée de blanc, bac rond en pierre avec arbuste, mât de directions, jardinière fleurie et barrières. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [970.7 + u! / 20, -233.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [702, 695]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,430, 700,420, 860,470, 960,600, 1000,760, 960,900, 850,1000, 650,1040, 480,960, 400,800, 440,620]),
  poly([520,430, 560,300, 680,0, 820,0, 760,200, 730,360, 860,470, 700,420]),
  poly([960,600, 1100,700, 1400,830, 1400,960, 1120,850, 990,800]),
  poly([480,960, 650,1040, 560,1080, 250,1300, 100,1300, 130,1200, 400,930]),
]
const RAISED = [{ ring: poly([420,0, 680,0, 560,300, 520,430, 440,620, 400,800, 300,800, 330,620, 420,420]), h: 0.12, mat: 'trottoir' }, { ring: poly([820,0, 900,0, 860,200, 860,360, 1000,440, 1120,560, 1200,700, 1100,700, 960,600, 860,470, 730,360, 760,200]), h: 0.12, mat: 'trottoir' }, { ring: poly([1000,760, 1400,960, 1400,1100, 1150,1000, 960,900]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([850,1000, 960,900, 1150,1000, 1400,1100, 1400,1200, 700,1400, 250,1300, 560,1080, 650,1040]), h: 0.12, mat: 'trottoir' }, { ring: poly([300,800, 400,800, 480,960, 400,930, 130,1200, 0,1150, 0,1000, 250,860]), h: 0.12, mat: 'trottoir' }, { ring: poly([650,340, 705,350, 728,430, 640,435]), h: 0.13, mat: 'paves' }, { ring: poly([980,780, 1000,690, 1090,760, 1060,820]), h: 0.13, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([540,418, 563,403, 586,390, 610,380, 632,374], -0.45, 0.9), ...stripes([742,378, 765,382, 788,390, 810,400, 828,415], -0.35, 0.94), ...stripes([378,745, 390,772, 402,800, 415,828], 0.93, -0.38), ...stripes([460,930, 485,950, 510,968, 538,982, 565,995], -0.55, 0.83), ...stripes([985,580, 1000,603, 1012,628, 1018,652], 0.93, -0.35), ...stripes([920,912, 940,892, 962,872, 982,852], 0.65, 0.76)]
const DOTS = poly([505,500, 492,520, 478,540, 912,520, 925,537, 938,555, 955,585, 965,620, 972,660, 600,975, 620,980, 645,990])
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
  for (const q of anneau(52, 118)) fill('pave_rouge', q, 0.05)
  for (const q of anneau(124, 130)) fill('peinture', q, 0.022)
  { // bac en pierre et arbuste
    const [x, z] = at(C)
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 8 * Math.PI; box(x + Math.cos(a) * 2.5, z + Math.sin(a) * 2.5, 0.45, 1.02, 0.75, 0.3, '#b9b2a0', -a - Math.PI / 2) }
    for (const q of anneau(1, 50)) fill('terre_battue', q, 0.72)
    for (let i = 0; i < 18; i++) boule(x + Math.cos(i * 2.4) * Math.sqrt(i / 18) * 2, z + Math.sin(i * 2.4) * Math.sqrt(i / 18) * 2, 0.9, 0.8, 0.5, '#3f6128', i)
    post(x, z, 2.2, '#5b4c3a', 0.18)
    for (let i = 0; i < 20; i++) boule(x + Math.cos(i * 2.4) * (0.3 + (i % 4) * 0.35), z + Math.sin(i * 2.4) * (0.3 + (i % 4) * 0.35), 2.2 + (i % 6) * 0.22, 0.9, 0.45, ['#6f9a3a', '#86ad48', '#5f8a34'][i % 3]!, i)
  }
  { // grand mât de directions
    const [x, z] = at([668,372])
    post(x, z, 5.2, '#2e3236', 0.16)
    for (let i = 0; i < 6; i++) box(x, z, 5 - i * 0.4, 2.2, 0.34, 0.06, i % 2 ? '#e8e9e4' : '#2b6cb0', 0.25)
  }
  for (const [u, v] of [[628,160], [610,230], [592,300]]) { // jardinière fleurie de la rue de la Porte Neuve
    const [x, z] = at([u! + 100, v!]); box(x, z, 0.3, 1, 0.6, 3.4, '#6b6459', -0.3)
    for (let i = 0; i < 9; i++) boule(x + (i % 3 - 1) * 0.28, z + (i - 4) * 0.34, 0.75, 0.45, 0.3, ['#4c7a2c', '#e5c53a', '#f1f1ea'][i % 3]!, i)
  }
  cedez([[645,400, -0.2,-1], [1040,640, 1,-0.4], [430,880, -1,0.8]])
  for (const [x1, y1, x2, y2] of [[380,640, 440,520], [1010,500, 1100,610], [890,1000, 1100,1090]]) { // barrières noires à croisillons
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
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[820,330, 2.2], [420,700, 0.4], [1020,850, 3.0], [640,1090, -1.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.7]] as Array<[number, number, number]>,
  }
}

export const g14: Giratoire = { centre: at(C), rayon: 22, secteur: '1204_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
