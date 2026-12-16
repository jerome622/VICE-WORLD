// Giratoire n° 42, Le Portel, place de l'Église (avenue Maréchal Joffre / rue Carnot) : orthophoto IGN + Street View juin 2025, avril 2023.
// Petite pastille claire à plat, flèches peintes, parvis clair, blocs de pierre, potelets, jeunes arbres. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-2153.5 + u! / 20, 2001.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [695, 720]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([550,560, 700,510, 850,560, 920,720, 860,870, 700,940, 560,880, 480,720]),
  poly([0,100, 120,50, 500,420, 640,540, 480,620, 420,520]),
  poly([760,520, 980,330, 1200,150, 1300,250, 900,620]),
  poly([480,760, 560,880, 400,1050, 150,1300, 50,1200, 300,950]),
  poly([780,900, 900,820, 1100,950, 1400,1080, 1400,1250, 1000,1100]),
]
const RAISED = [{ ring: poly([120,50, 300,0, 600,350, 780,450, 700,510, 640,540, 500,420]), h: 0.1, mat: 'trottoir' }, { ring: poly([0,100, 420,520, 480,620, 480,760, 300,950, 50,1200, 0,1100, 0,700]), h: 0.1, mat: 'trottoir' }, { ring: poly([1300,250, 1400,400, 1400,900, 1100,850, 920,720, 900,620]), h: 0.1, mat: 'trottoir' }, { ring: poly([560,880, 700,940, 780,900, 1000,1100, 900,1250, 600,1150, 500,1300, 150,1300, 400,1050]), h: 0.1, mat: 'trottoir' }, { ring: poly([545,555, 590,550, 570,610]), h: 0.12, mat: 'bordure' }]
const ZEBRAS: number[][] = [...stripes([420,455, 440,478, 460,500, 480,522], 0.75, -0.66), ...stripes([835,480, 855,498, 875,516, 895,532], 0.66, -0.75), ...stripes([415,940, 435,962, 455,985, 475,1005], 0.72, -0.69), ...stripes([905,880, 918,905, 930,930, 942,955], 0.88, -0.47), ...stripes([1120,1010, 1145,1020, 1170,1030], 0.4, -0.92)]
const DOTS = poly([545,590, 532,620, 520,650, 862,730, 850,760, 838,790])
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
  for (const q of anneau(1, 44)) fill('terre_battue', q, 0.06)
  for (const q of anneau(44, 48)) fill('bordure', q, 0.05)
  for (const a of [-1.57, 0, 1.57, 3.14]) { band(pt(100, a + 0.15), pt(100, a - 0.08), 0.22); fill('peinture', [pt(88, a - 0.06), pt(100, a - 0.24), pt(112, a - 0.06)], 0.022) }
  for (const [u, v] of [[430,1030], [470,1000], [510,975], [560,960], [820,960], [870,1000], [920,1040], [330,900], [300,940]]) { const [x, z] = at([u!, v!]); box(x, z, 0.35, 0.9, 0.55, 0.5, '#d2ccbd', (u! + v!) % 7 / 7) }
  for (const [u, v] of [[480,560], [460,660], [440,800], [600,480], [960,680], [980,760], [870,420], [950,360], [640,1000], [720,1000]]) { const [x, z] = at([u!, v!]); post(x, z, 0.9, '#8f9497', 0.12) }
  cedez([[700,490, 0,-1], [920,720, 1,0], [680,950, 0,1], [480,700, -1,-0.1]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1000,700, 0.55], [1080,750, 0.55], [500,1150, 0.55], [1250,900, 0.5]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[900,440, -0.7], [300,620, 0.8], [620,1100, 2.8]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g42: Giratoire = { centre: at(C), rayon: 22, secteur: '1198_14137', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
