// Giratoire n° 22, Capécure (boulevard du Bassin Napoléon / rue de Nemours) : orthophoto IGN + Street View juin 2025.
// Disque couleur sable au ras du sol, à peine bombé, sans bordure ni panneau, grand parvis en enrobé. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-638.5 + u! / 20, 274.6 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [708, 702]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([450,480, 600,390, 800,420, 950,520, 1000,700, 920,850, 700,1000, 500,850, 390,620]),
  poly([0,0, 250,0, 330,300, 480,430, 600,390, 450,480, 390,620, 220,420, 100,200]),
  poly([920,620, 1400,880, 1400,1050, 900,880, 700,1000]),
  poly([500,850, 700,1000, 800,1400, 590,1400, 560,1100]),
]
const RAISED = [{ ring: poly([0,0, 100,0, 100,200, 220,420, 390,620, 390,800, 440,870, 540,1000, 580,1100, 590,1400, 420,1400, 0,300]), h: 0.1, mat: 'trottoir_enrobe' }, { ring: poly([250,0, 300,0, 380,230, 540,390, 560,420, 480,430, 330,300]), h: 0.11, mat: 'trottoir' }, { ring: poly([660,330, 760,340, 780,380, 720,400, 650,370]), h: 0.11, mat: 'trottoir' }, { ring: poly([950,420, 1400,540, 1400,880, 920,620, 1000,600]), h: 0.1, mat: 'trottoir_enrobe' }, { ring: poly([400,470, 465,500, 420,545]), h: 0.11, mat: 'bordure' }]
const ZEBRAS: number[][] = [...stripes([515,350, 535,335, 558,322, 580,305, 602,295], -0.45, 0.9), ...stripes([135,125, 160,120, 185,115, 210,105, 235,95, 250,80], -0.15, 1), ...stripes([798,335, 828,345, 858,355, 888,368, 915,380], 0.3, -0.95), ...stripes([610,1385, 640,1375, 668,1365, 695,1355, 722,1345, 750,1335], -0.3, -0.95), ...stripes([1340,890, 1332,915, 1325,940, 1318,965], 0.95, 0.3)]
const DOTS = poly([420,550, 410,575, 402,600, 780,385, 805,395, 830,405, 710,1028, 735,1025, 760,1020, 785,1018])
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
  for (const [r1, r2, h] of [[1, 45, 0.11], [45, 90, 0.09], [90, 128, 0.055]]) for (const q of anneau(r1!, r2!)) fill('terre_battue', q, h!)
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[560,200, 0.8], [1090,720, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[380,700, 0.2], [1000,520, 3.3]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g22: Giratoire = { centre: at(C), rayon: 22, secteur: '1201_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
