// Giratoire n° 27, « Gayole » : rue Nationale / rue de Bréquerecque / rue de la Porte Gayole : Street View juin 2025 et avril 2023 + orthophoto IGN.
// Couronne de pavés, grand bac bleu à palmiers et deux flèches, îlots peints et pavés, massifs fleuris. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [750.1 + u! / 20, 623.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 708]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,480, 700,440, 880,530, 930,700, 860,880, 700,950, 540,900, 450,760, 440,580]),
  poly([0,620, 200,640, 450,620, 450,780, 250,760, 0,720]),
  poly([600,460, 650,200, 700,0, 800,0, 760,250, 760,480]),
  poly([880,530, 1100,500, 1400,420, 1400,580, 930,700]),
  poly([540,900, 700,950, 500,1400, 350,1400]),
  poly([0,440, 300,620, 440,580, 450,620, 200,640, 0,560]),
]
const RAISED = [{ ring: poly([560,0, 700,0, 650,200, 600,460, 520,480, 440,580, 300,620, 0,440, 0,380, 300,420, 560,350]), h: 0.11, mat: 'trottoir' }, { ring: poly([800,0, 900,0, 860,300, 1100,420, 1400,330, 1400,420, 1100,500, 880,530, 760,480, 760,250]), h: 0.11, mat: 'trottoir' }, { ring: poly([0,720, 250,760, 450,780, 540,900, 350,1400, 150,1400, 200,1100, 0,900]), h: 0.11, mat: 'trottoir' }, { ring: poly([930,700, 1400,580, 1400,800, 1000,900, 800,1200, 700,1400, 500,1400, 700,950, 860,880]), h: 0.11, mat: 'trottoir' }, { ring: poly([300,690, 440,700, 440,720, 300,720]), h: 0.12, mat: 'paves' }, { ring: poly([640,940, 690,900, 660,1020]), h: 0.12, mat: 'paves' }, { ring: poly([650,360, 720,370, 700,430]), h: 0.12, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([1175,455, 1172,480, 1170,505, 1168,530], 1, 0), ...stripes([590,260, 615,265, 640,270, 665,275, 690,280, 720,290], -0.2, 0.98), ...stripes([1200,645, 1195,670, 1190,695, 1185,720], 1, 0.15), ...stripes([300,1040, 325,1050, 350,1060, 378,1068, 405,1078], -0.35, 0.94), ...stripes([100,960, 120,985, 140,1005], 0.6, -0.8), ...stripes([1010,350, 1008,375, 1005,400], 1, 0)]
const DOTS = poly([905,540, 915,570, 930,600, 945,630, 700,945, 725,950, 750,952, 790,952, 590,480, 620,465, 650,455])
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
  for (const q of anneau(32, 74)) fill('paves', q, 0.07)
  for (const q of anneau(74, 78)) fill('bordure', q, 0.09)
  for (const q of anneau(92, 99)) fill('peinture', q, 0.022)
  { // bac bleu à palmiers
    const [x, z] = at(C)
    box(x, z, 0.55, 1.9, 1.05, 1.9, '#2e5f9c', 0.4); box(x, z, 1.1, 2, 0.08, 2, '#24486f', 0.4)
    for (const [dx, dz, h] of [[-0.35, 0, 2.9], [0.4, 0.2, 2.4], [0.1, -0.45, 2]]) {
      box(x + dx!, z + dz!, 1.1 + h! / 2, 0.26, h!, 0.26, '#6b5a41')
      for (let i = 0; i < 9; i++) { const a = i * 0.698; box(x + dx! + Math.cos(a) * 0.6, z + dz! + Math.sin(a) * 0.6, 1.1 + h! - (i % 2) * 0.18, 1.2, 0.05, 0.2, i % 2 ? '#4d6b2c' : '#66843a', -a) }
    }
    for (let i = 0; i < 8; i++) boule(x + Math.cos(i * 0.8) * 0.7, z + Math.sin(i * 0.8) * 0.7, 1.2, 0.3, 0.2, '#5a7a34', i)
  }
  { const [x, z] = pt(56, 1.2); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.37); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.37) }
  { const [x, z] = pt(56, 3.6); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -2.03); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -2.03) }
  for (const [u, v] of [[310,840], [1180,300], [250,560]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < 40; i++) boule(x + (i % 8 - 4) * 0.42, z + (Math.floor(i / 8) - 2) * 0.5, 0.35, 0.34, 0.26, ['#3f6128', '#7c2f30', '#c9a93a', '#547a30'][(i * 7) % 4]!, i) }
  cedez([[620,440, -0.3,-1], [940,620, 1,-0.3], [620,960, -0.3,1], [420,700, -1,0]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[900,200, 1.2], [1150,250, 1.5], [1250,850, 1.5], [1100,1050, 1.3], [180,1150, 1], [1300,200, 1.4]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[860,420, -0.9], [420,540, 0.6], [520,1000, 2.6], [960,780, 3.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 1.4]] as Array<[number, number, number]>,
  }
}

export const g27: Giratoire = { centre: at(C), rayon: 22, secteur: '1204_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
