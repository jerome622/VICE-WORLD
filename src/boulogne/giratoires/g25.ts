// Giratoire n° 25, boulevard Daunou / boulevard de la Liane : orthophoto IGN + Street View juin 2025.
// Petit disque de pavés gris posé à plat, cercle blanc, aucun équipement au centre, barrières sur les trottoirs. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [103.3 + u! / 20, 556.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [697, 686]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,520, 700,490, 900,560, 960,720, 900,900, 720,980, 540,900, 480,720]),
  poly([0,60, 140,60, 640,480, 520,520, 480,640, 100,200]),
  poly([900,560, 1400,830, 1400,1180, 960,900, 960,720]),
  poly([540,900, 720,980, 500,1400, 300,1400]),
  poly([600,500, 850,0, 1000,0, 760,520]),
]
const RAISED = [{ ring: poly([140,60, 300,130, 520,330, 700,420, 760,400, 700,490, 640,480]), h: 0.11, mat: 'trottoir' }, { ring: poly([800,450, 900,420, 1400,720, 1400,830, 900,560]), h: 0.11, mat: 'trottoir' }, { ring: poly([0,60, 100,200, 480,640, 480,720, 540,900, 460,1000, 0,500]), h: 0.11, mat: 'trottoir' }, { ring: poly([720,980, 960,900, 1400,1180, 1400,1400, 500,1400]), h: 0.11, mat: 'trottoir_enrobe' }, { ring: poly([610,780, 660,735, 650,830, 600,825]), h: 0.12, mat: 'paves' }, { ring: poly([600,900, 690,905, 650,960]), h: 0.12, mat: 'paves' }]
const ZEBRAS: number[][] = [...stripes([300,565, 315,545, 330,522, 345,500, 362,478, 378,455], 0.8, 0.6), ...stripes([495,455, 515,438, 535,422, 552,405], 0.65, 0.76), ...stripes([350,945, 372,955, 395,965, 420,978, 445,990, 470,1005], -0.45, 0.89), ...stripes([1000,730, 1018,745, 1035,760, 1050,778], 0.62, -0.78)]
const DOTS = poly([520,575, 510,605, 500,635, 495,665, 690,918, 720,925, 750,930, 780,940, 810,945, 840,950, 640,470, 665,480, 690,490])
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
  for (const [r1, r2, h] of [[1, 34, 0.075], [34, 64, 0.06]]) for (const q of anneau(r1!, r2!)) fill('paves', q, h!)
  for (const q of anneau(66, 74)) fill('peinture', q, 0.024)
  cedez([[760,520, 0.5,-0.85], [520,860, -0.8,0.6]])
  for (const [x1, y1, x2, y2] of [[380,640, 470,900], [800,460, 1000,570], [200,150, 560,400]]) { // barrières noires à croisillons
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
    trees: [[150,850, 1.2], [300,700, 1.3], [200,1100, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,420, -0.9], [1000,620, 0.9], [420,1000, 2.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g25: Giratoire = { centre: at(C), rayon: 22, secteur: '1202_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
