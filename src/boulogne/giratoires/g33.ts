// Giratoire n° 33, boulevard Voltaire (devant les immeubles) : orthophoto IGN + Street View juin 2025 et avril 2023.
// Mini-giratoire à petit arbre, anneau blanc festonné, flèches peintes, terre-pleins plantés de buis en boule, nombreux passages. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [384 + u! / 20, 956.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 795]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([750,470, 930,520, 1060,720, 1100,810, 1040,930, 900,1060, 800,1030, 620,980, 560,930, 560,800, 640,620]),
  poly([1000,450, 1300,40, 1430,0, 1500,100, 1120,600, 990,620, 930,520]),
  poly([620,980, 690,1000, 640,1140, 450,1600, 180,1600, 520,1030]),
  poly([800,1030, 900,1060, 920,1100, 720,1180, 560,1600, 420,1600, 640,1140]),
  poly([750,470, 640,620, 520,560, 720,240, 860,260, 800,470]),
  poly([1040,930, 1100,810, 1300,860, 1200,1000, 900,1300, 920,1100]),
]
const RAISED = [
  { ring: poly([910,555, 960,535, 975,600, 935,610]), h: 0.18, mat: 'gravillon' },
  { ring: poly([630,985, 660,960, 700,990, 680,1020]), h: 0.18, mat: 'gravillon' },
  { ring: poly([590,1060, 630,1075, 390,1600, 280,1600]), h: 0.2, mat: 'herbe' },
  { ring: poly([1000,490, 1300,100, 1360,140, 1060,520]), h: 0.2, mat: 'herbe' },
  { ring: poly([715,455, 790,495, 820,520, 870,460, 800,430, 720,430]), h: 0.12, mat: 'trottoir' },
  { ring: poly([820,1025, 870,1030, 935,1090, 920,1120, 800,1150, 760,1150, 800,1100]), h: 0.12, mat: 'trottoir' },
  { ring: poly([1030,690, 1070,740, 1140,780, 1130,810, 1060,790, 1035,740]), h: 0.12, mat: 'trottoir' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 34, v - dy * 34, u + dx * 34, v + dy * 34, 11] })
const ZEBRAS = [
  ...stripes([738,540, 718,562, 697,585, 676,608, 655,632], 0.82, 0.57), ...stripes([590,700, 582,724, 574,750, 568,776, 562,802], 0.95, 0.3),
  ...stripes([890,495, 912,505, 935,515, 955,528], -0.4, 0.92), ...stripes([1015,578, 1035,590, 1057,602, 1080,620, 1092,640], -0.5, 0.87),
  ...stripes([1070,808, 1063,830, 1055,852], 0.95, 0.3), ...stripes([982,975, 960,993, 938,1010, 915,1028], 0.55, 0.83),
  ...stripes([555,990, 578,1000, 600,1012], -0.4, 0.92), ...stripes([672,1062, 695,1074, 718,1086], -0.45, 0.9),
]
const DOTS = poly([828,568, 848,575, 868,582, 888,588, 906,596, 1027,742, 1022,765, 1017,788, 1012,808, 705,995, 725,1002, 745,1008, 765,1014, 782,1020])
const PAINTED = [poly([598,665, 662,660, 635,735])]
// flèches de circulation peintes, sens giratoire
const FLECHES = [-1.9, -0.35, 1.2, 2.75]

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box }: Pinceau) {
  for (const zone of CHAUSSEE) fill('asphalte', zone, 0.008)
  relief(RAISED)
  for (const q of anneau(54, 74)) fill('paves', q, 0.06)
  for (const q of anneau(48, 54)) fill('bordure', q, 0.2)
  for (const q of anneau(2, 48)) fill('terre_battue', q, 0.19)
  for (let i = 0; i < 20; i++) band(pt(76, i * Math.PI / 10), pt(76, (i + 0.65) * Math.PI / 10), 0.3)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  for (const a of FLECHES) {
    band(pt(122, a + 0.22), pt(122, a - 0.12), 0.16)
    for (const r of [108, 136]) band(pt(122, a - 0.2), pt(r, a - 0.04), 0.14)
  }
  const post = (x: number, z: number, h: number, tone = '#3a3f45', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  const buisson = (x: number, z: number, up: number, w: number, h: number, tone: string) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, x, tone])
  { // petit arbre au centre : tronc fin et couronne légère
    const [x, z] = at(C)
    post(x, z, 1.9, '#5b4c3a', 0.16)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, r = 0.25 + (i % 5) * 0.22
      buisson(x + Math.cos(a) * r, z + Math.sin(a) * r, 2.1 + (i % 7) * 0.26, 0.75, 0.42, ['#6f9a3a', '#7fa845', '#5f8a34'][i % 3]!)
    }
    for (let i = 0; i < 6; i++) buisson(x + Math.cos(i) * 0.9, z + Math.sin(i) * 0.9, 0.35, 0.5, 0.4, '#4a6b2c')
    const [fx, fz] = pt(46, 2.2)
    post(fx, fz, 0.7); box(fx, fz, 0.9, 0.5, 0.5, 0.05, '#1f55a8', 2.2); box(fx, fz, 0.9, 0.32, 0.08, 0.07, '#f2f4f6', 2.2)
  }
  for (const [u, v] of [[935,575], [665,990]]) for (let i = 0; i < 11; i++) { // buis en boule des terre-pleins
    const [x, z] = at([u! + (i % 4) * 11 - 17, v! + Math.floor(i / 4) * 13 - 13])
    buisson(x, z, 0.52, 0.62, 0.66, ['#3f6128', '#4a6e2e'][i % 2]!)
  }
  for (const [u, v, turn] of [[1125,840, 0.6], [1150,815, 0.6]]) { const [x, z] = at([u!, v!]); post(x, z, 2.4); box(x, z, 2.1, 1.2, 1.6, 0.08, '#c9b9a0', turn!) } // panneaux d'affichage libre
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[900,330, 1], [980,230, 1.1], [1180,290, 0.8], [480,860, 1.1], [1240,660, 0.9], [1270,930, 0.8], [1180,690, 0.8]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1100,760, 2.6], [610,960, -0.8], [760,450, 1.6], [320,1400, -0.6], [1330,130, 2.5]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 0.3]] as Array<[number, number, number]>,
  }
}

export const g33: Giratoire = { centre: at(C), rayon: 27, secteur: '1203_14139', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
