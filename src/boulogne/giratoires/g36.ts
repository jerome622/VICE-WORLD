// Giratoire n° 36, rue Gerhard Hansen / rue de la Madeleine : orthophoto IGN + Street View juin 2025.
// Simple pastille d'enrobé bombée, bordure claire et cercle peint ; zébras de rabattement, cédez-le-passage, poteaux béton et fils. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [471.5 + u! / 20, 1303.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [808, 798]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([0,900, 300,800, 560,680, 720,590, 860,530, 1000,430, 1100,350, 1180,230, 1220,140, 1330,200, 1320,310, 1600,330, 1600,540, 1280,520, 1100,600, 1000,720, 920,850, 860,950, 800,1050, 850,1150, 920,1300, 980,1600, 830,1600, 780,1300, 720,1100, 660,1020, 590,960, 380,970, 280,1000, 0,1150]),
]
const RAISED = [
  { ring: poly([0,860, 260,760, 560,650, 840,500, 1020,380, 1150,230, 1180,140, 1220,140, 1180,230, 1100,350, 1000,430, 860,530, 720,590, 560,680, 300,800, 0,900]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([590,960, 660,1020, 720,1100, 780,1300, 830,1600, 690,1600, 660,1150, 590,1040, 380,1010, 380,970]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([800,1050, 860,950, 920,850, 1000,720, 1100,600, 1280,520, 1600,540, 1600,620, 1350,600, 1000,1100, 980,1350, 920,1300, 850,1150]), h: 0.12, mat: 'trottoir_enrobe' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 30, v - dy * 30, u + dx * 30, v + dy * 30, 10] })
const ZEBRAS = [
  ...stripes([270,875, 282,900, 295,925, 308,950, 320,975, 335,998], 0.93, -0.37), ...stripes([1222,205, 1244,220, 1266,238, 1290,256], 0.55, -0.83),
  ...stripes([1478,395, 1484,420, 1490,445, 1496,470, 1502,495, 1508,515], 1, -0.12), ...stripes([808,1292, 835,1288, 862,1280, 890,1272, 915,1290], 0.12, 1),
]
const DOTS = poly([852,545, 872,556, 892,567, 912,578, 930,590, 948,603, 962,618, 1072,402, 1096,400, 1120,398, 1145,396, 1172,395, 576,860, 584,882, 595,905, 607,928, 620,950, 634,972, 650,995, 838,1018, 862,1006, 888,992, 915,975, 945,955])
const HACHURES = [poly([565,800, 575,850, 400,885]), poly([975,625, 1095,565, 995,665])]

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  for (const zone of CHAUSSEE) fill('asphalte', zone, 0.008)
  relief(RAISED)
  for (const q of anneau(36, 46)) fill('bordure', q, 0.09)
  for (const [r1, r2, h] of [[20, 36, 0.1], [1, 20, 0.13]]) for (const q of anneau(r1!, r2!)) fill('trottoir_enrobe', q, h!)
  for (const q of anneau(52, 58)) fill('peinture', q, 0.022)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of HACHURES) {
    ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
    const [a, b, c] = ring as [P, P, P]
    for (let k = 1; k < 6; k++) band([a[0] + (c[0] - a[0]) * k / 6, a[1] + (c[1] - a[1]) * k / 6], [b[0] + (c[0] - b[0]) * k / 6, b[1] + (c[1] - b[1]) * k / 6], 0.25)
  }
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  for (const [u, v, nx, nz] of [[850,520, 0.5,-0.85], [590,990, -1,0.4], [960,975, 0.6,0.8]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  // poteaux électriques en béton et fils entre eux
  const poteaux = [[1045,360], [700,585], [300,790], [965,1085]].map((p) => at(p))
  for (const [x, z] of poteaux) post(x, z, 9, '#aaa598', 0.3)
  const haut = Math.max(...poteaux.map(([x, z]) => y(x, z, 8.7)))
  for (const [i, j] of [[0, 1], [1, 2], [0, 3]]) {
    const [ax, az] = poteaux[i!]!, [bx, bz] = poteaux[j!]!, l = Math.hypot(bx - ax, bz - az), turn = Math.atan2(-(bz - az), bx - ax)
    for (const d of [0, -0.3]) mesh.boxes.push([(ax + bx) / 2, haut + d, (az + bz) / 2, l, 0.025, 0.025, turn, '#2a2c2e'])
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [],
    lamps: [[1045,360, 2.2], [300,790, 1.1]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at([1045,360]), 0.2], [...at([700,585]), 0.2]] as Array<[number, number, number]>,
  }
}

export const g36: Giratoire = { centre: at(C), rayon: 24, secteur: '1203_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
