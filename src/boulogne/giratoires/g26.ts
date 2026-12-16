// Giratoire n° 26, rue Alexandre Adam / rue de Verdun (Capécure) : orthophoto IGN + Street View juin 2025 (vue nord : 2019).
// Petit îlot surélevé brun-rosé, candélabre central à quatre lanternes, flèches bleues, triangles peints. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-797 + u! / 20, 589.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [801, 807]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 40 }, (_, i): P[] => [pt(r1, i / 20 * Math.PI), pt(r2, i / 20 * Math.PI), pt(r2, (i + 1) / 20 * Math.PI), pt(r1, (i + 1) / 20 * Math.PI)])

const BRANCHES = [
  poly([110,0, 330,0, 500,230, 640,370, 760,450, 700,560, 540,620, 460,560, 400,400, 260,210]),
  poly([1000,460, 1150,440, 1270,360, 1440,100, 1580,200, 1480,330, 1270,510, 1130,620, 1020,560]),
  poly([1110,930, 1200,800, 1280,740, 1320,860, 1450,950, 1600,1040, 1600,1190, 1300,1010, 1150,1000]),
  poly([640,1040, 960,1100, 1000,1130, 900,1250, 890,1350, 960,1600, 780,1600, 700,1350, 640,1180]),
]
const RAISED = [
  { ring: poly([330,0, 800,0, 850,30, 690,330, 640,370, 500,230]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([690,340, 850,130, 1040,0, 1420,0, 1440,100, 1270,360, 1150,440, 1000,460, 860,440, 760,400]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([1280,740, 1260,720, 1600,420, 1600,1040, 1450,950, 1320,860]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([1000,1130, 1150,1095, 1300,1110, 1600,1290, 1600,1600, 960,1600, 890,1350, 900,1250]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([90,0, 260,210, 400,400, 440,560, 440,800, 500,980, 640,1180, 700,1350, 780,1600, 700,1600, 590,1330, 470,1060, 300,700, 190,380, 90,200, 0,0]), h: 0.14, mat: 'trottoir' },
]
const stripes = (centres: number[], dx: number, dy: number, l = 30) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 9] })
const ZEBRAS = [
  ...stripes([385,398, 408,386, 430,373, 452,362], 0.45, 0.9), ...stripes([800,1282, 825,1280, 850,1278, 875,1275], 0.08, 1),
]
const DOTS = poly([535,578, 522,598, 510,618, 498,638, 487,656, 477,672, 468,688, 1243,745, 1228,768, 1213,793, 1198,818, 1184,843, 1172,865, 1161,884, 810,1166, 832,1164, 855,1161, 878,1158, 901,1154, 925,1149, 950,1142])
const PAINTED = [poly([470,375, 600,508, 545,560]), poly([1090,580, 1215,500, 1145,655]), poly([1160,890, 1385,1055, 1115,975]), poly([750,1158, 850,1158, 790,1280])]

function dessin(_mesh: Mesh, _sector: Sector, _road: number, { fill, relief, band, box, board }: Pinceau) {
  for (const q of anneau(162, 335)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  for (const q of anneau(146, 162)) fill('bordure', q, 0.26)
  for (const q of anneau(2, 146)) fill('pave_rouge', q, 0.26)
  for (const q of anneau(178, 184)) fill('peinture', q, 0.024)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  { // candélabre à quatre lanternes en croix
    const [x, z] = at(C)
    post(x, z, 9, '#596067', 0.2)
    for (const turn of [0.35, 0.35 + Math.PI / 2]) {
      box(x, z, 8.9, 2.6, 0.09, 0.09, '#596067', turn)
      for (const s of [-1.3, 1.3]) box(x + Math.cos(turn) * s, z - Math.sin(turn) * s, 8.85, 0.55, 0.18, 0.32, '#3d4247', turn)
    }
  }
  for (const a of [-2.2, -0.75, 0.7, 2.0]) { // flèches bleues rondes
    const [x, z] = pt(140, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    post(x, z, 1.1)
    for (const roll of [0, 1]) box(x, z, 1.35, roll ? 0.5 : 0.68, roll ? 0.68 : 0.5, 0.05, '#1f55a8', t)
    box(x, z, 1.35, 0.42, 0.1, 0.07, '#f2f4f6', t)
  }
  for (const [u, v, nx, nz] of [[455,640, -0.5,-1], [1270,720, 1,-0.3], [985,1145, 0.4,1], [860,420, 0.4,-1]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  // garde-corps blanc entre la rue et le parking ouest
  const rail = poly([200,230, 290,420, 370,640, 440,880, 520,1070, 620,1270, 700,1470])
  for (let i = 0; i + 1 < rail.length; i++) {
    const [ax, az] = rail[i]!, [bx, bz] = rail[i + 1]!, l = Math.hypot(bx - ax, bz - az), turn = Math.atan2(-(bz - az), bx - ax), n = Math.ceil(l / 2)
    for (const h of [0.6, 1.05]) box((ax + bx) / 2, (az + bz) / 2, h, l, 0.07, 0.07, '#e8e9e6', turn)
    for (let j = 0; j < n; j++) post(ax + (bx - ax) * j / n, az + (bz - az) * j / n, 1.1, '#e8e9e6', 0.08)
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [],
    lamps: [[375,430, 0.4], [215,200, 0.4], [590,1240, 0.2]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 0.2]] as Array<[number, number, number]>,
  }
}

export const g26: Giratoire = { centre: at(C), rayon: 30, secteur: '1200_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
