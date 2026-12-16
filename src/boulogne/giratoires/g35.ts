// Giratoire n° 35, « de l'Europe » (N1 / rue du Vauxhall), sous le viaduc : orthophoto IGN + Street View juin 2025.
// Anneau de pavés hexagonaux rouges, muret de béton, friche (herbes folles, rochers, arbustes), îlots brun-rouge, flèches bleues.
// Le viaduc lui-même appartient au module des ponts. La moitié nord de l'île est cachée par le tablier sur la photo : cercle prolongé. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-149.3 + u! / 20, 1294.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [950, 950]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 56 }, (_, i): P[] => [pt(r1, i / 28 * Math.PI), pt(r2, i / 28 * Math.PI), pt(r2, (i + 1) / 28 * Math.PI), pt(r1, (i + 1) / 28 * Math.PI)])

const BRANCHES = [
  poly([0,40, 150,0, 420,300, 620,370, 640,520, 420,640, 280,520, 0,170]),
  poly([780,380, 1000,300, 1090,120, 1100,0, 1180,0, 1170,140, 1090,320, 1240,370, 1350,420, 1150,520]),
  poly([1400,1400, 1550,1300, 1600,1500, 1750,1900, 1560,1900, 1420,1600, 1190,1520]),
  poly([950,1480, 1200,1540, 1300,1700, 1430,1900, 1250,1900, 1080,1660, 900,1600]),
  poly([420,1330, 620,1480, 560,1560, 300,1700, 100,1900, 0,1900, 0,1780, 260,1640, 390,1500]),
  poly([1600,230, 1900,150, 1900,330, 1650,380, 1450,420]),
]
const RAISED = [
  { ring: poly([20,0, 80,0, 250,280, 480,440, 540,470, 410,590, 370,560, 100,230]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1180,0, 1250,140, 1260,350, 1100,310, 1120,200]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1190,1545, 1400,1430, 1480,1620, 1570,1900, 1480,1900]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([440,1370, 590,1500, 420,1560]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,1380, 250,1350, 330,1380, 270,1560, 0,1720]), h: 0.14, mat: 'herbe' },
  { ring: poly([360,1900, 430,1720, 560,1650, 750,1580, 900,1620, 1080,1700, 1230,1900]), h: 0.14, mat: 'herbe' },
  { ring: poly([1620,950, 1900,850, 1900,1900, 1750,1900, 1600,1450, 1560,1220]), h: 0.14, mat: 'herbe' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 36, v - dy * 36, u + dx * 36, v + dy * 36, 10] })
const ZEBRAS = stripes([1520,290, 1552,282, 1584,274, 1616,266, 1648,258], 0.2, -0.98)
const DOTS = poly([988,320, 1008,322, 1028,324, 1046,326, 612,1497, 635,1508, 658,1520, 680,1532, 702,1544, 724,1556, 1403,1402, 1418,1390, 1433,1376, 1450,1360, 1465,1342, 1482,1322, 1497,1302, 1512,1258, 348,690, 340,720, 332,750, 325,790])

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  for (const q of anneau(470, 660)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  for (const q of anneau(455, 472)) fill('bordure', q, 0.18)
  for (const q of anneau(405, 455)) fill('pave_rouge', q, 0.2)
  for (const q of [...anneau(2, 200), ...anneau(200, 392)]) fill('herbe', q, 0.55)
  for (let i = 0; i < 70; i++) { // muret de béton
    const a = (i + 0.5) / 35 * Math.PI, [x, z] = pt(398, a)
    box(x, z, 0.55, 398 * Math.PI / 35 / 20 + 0.03, 0.75, 0.3, i % 3 ? '#a9a59a' : '#9d998f', -a - Math.PI / 2)
  }
  for (const q of anneau(515, 521)) fill('peinture', q, 0.022)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  const boule = (u: number, v: number, up: number, w: number, h: number, tone: string) => { const [x, z] = at([u, v]); (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, u, tone]) }
  // herbes folles, rochers et arbustes, semés sur l'île
  for (let i = 0; i < 260; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 260) * 375
    boule(C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r, 0.62, 0.6 + (i % 4) * 0.22, 0.22 + (i % 5) * 0.07, ['#77843f', '#8c8f52', '#647a36', '#9a9460'][i % 4]!)
  }
  for (let i = 0; i < 24; i++) boule(720 + (i * 41 % 190), 1090 + (i * 67 % 170), 0.7, 0.7 + (i % 3) * 0.3, 0.5, ['#a8a49a', '#8f8b80'][i % 2]!)
  for (const [u, v, w] of [[800,1220, 2.6], [1240,1100, 3.2], [1275,1050, 2.4], [880,640, 3], [760,700, 1.6]]) for (let k = 0; k < 7; k++)
    boule(u! + Math.cos(k * 2.1) * 22, v! + Math.sin(k * 2.1) * 22, 0.55 + w! * (0.25 + (k % 3) * 0.16), w! * 0.7, w! * 0.6, ['#4c6e30', '#5b7f38', '#426029'][k % 3]!)
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  for (const a of [-0.55, 1.05, 2.45, 3.9]) { // flèches bleues rondes devant le muret
    const [x, z] = pt(430, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    post(x, z, 1.5)
    for (const roll of [0, 1]) box(x, z, 1.7, roll ? 0.68 : 0.95, roll ? 0.95 : 0.68, 0.05, '#1f55a8', t)
    box(x, z, 1.7, 0.6, 0.13, 0.07, '#f2f4f6', t)
  }
  { // mât de direction de l'îlot sud-ouest
    const [x, z] = at([380,450])
    post(x, z, 4.4, '#8a9096', 0.14)
    for (let i = 0; i < 3; i++) box(x, z, 4.3 - i * 0.42, 1.9, 0.34, 0.05, '#e8e9e4', 0.6)
  }
  for (const [u, v, nx, nz] of [[975,300, 0.3,-1], [590,1500, -0.7,0.8], [1505,1340, 0.8,0.8]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1470,420, 1], [1720,1100, 1], [1780,1350, 1], [1820,1620, 0.9], [700,1780, 1.1], [850,1720, 1.2], [1000,1800, 1], [700,150, 1.2], [800,200, 1.1], [560,120, 1], [900,90, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[300,200, 0.9], [1270,200, 2.8], [1590,1230, 3.4], [330,1350, -0.6], [1100,1720, -1.7]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g35: Giratoire = { centre: at(C), rayon: 46, secteur: '1202_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
