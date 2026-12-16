// Giratoires tracés à la main sur l'orthophoto IGN (WMS, Lambert 93 = repère du jeu), équipements d'après Street View juin 2025.
// Inventaire : docs/GIRATOIRES.md. &giratoires=non : ancien rendu. Hauteurs, matières et positions du mobilier : estimées (±1 m).
import { surfaceAt, type Sector } from './data.ts'
import type { Mesh } from './batiments.ts'
import { inRing, lowered, pinceau } from './gambetta.ts'

type P = [number, number]
// n° 29 (boulevard Diderot / boulevard de la Liane) : image de 80 m, 1600 px (20 px/m), coin nord-ouest en (9,1 ; 693,2)
const at = ([u, v]: number[]): P => [9.1 + u! / 20, 693.2 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [797, 803] // centre de l'îlot
const circle = (r: number, n = 56) => Array.from({ length: n }, (_, i): P => at([C[0]! + Math.cos(i / n * 2 * Math.PI) * r, C[1]! + Math.sin(i / n * 2 * Math.PI) * r]))
export const CENTRE = at(C), RADIUS = 28
// dessiné par le secteur du centre ; l'emprise déborde de 8 m sur le secteur au sud
export const SECTOR = '1202_14140'

const ASPHALT = poly([250,250, 420,250, 470,300, 540,390, 640,440, 720,478, 800,500, 900,505, 990,495, 1100,430, 1230,330, 1300,280,
  1420,380, 1330,520, 1200,600, 1065,665, 1105,730, 1095,830, 1080,880, 1150,880, 1300,935, 1355,995, 1372,1100, 1372,1300, 1300,1300, 1300,1085, 1270,1015, 1200,975, 1130,962, 1080,955,
  1040,990, 970,1040, 940,1080, 915,1200, 925,1330, 745,1330, 715,1180, 680,1090, 600,1010, 540,930, 510,850, 500,720, 480,620, 440,520, 390,420, 330,330])

const RAISED: Array<{ name: string; ring: P[]; h: number; mat: string }> = [
  { name: 'massifs nord', ring: poly([420,250, 620,230, 1000,260, 1150,300, 1210,300, 1100,412, 985,472, 900,482, 800,478, 725,456, 650,418, 555,368, 488,286, 440,250]), h: 0.13, mat: 'herbe' },
  { name: 'trottoir nord', ring: poly([420,250, 440,250, 488,286, 555,368, 650,418, 725,456, 800,478, 900,482, 985,472, 1100,412, 1210,300, 1230,330, 1100,430, 990,495, 900,505, 800,500, 720,478, 640,440, 540,390, 470,300]), h: 0.12, mat: 'trottoir_enrobe' },
  { name: 'bande verte ouest', ring: poly([330,330, 390,420, 440,520, 480,620, 500,720, 510,850, 540,930, 600,1010, 680,1090, 715,1180, 745,1330, 640,1330, 520,1100, 440,900, 360,660, 300,450, 260,340]), h: 0.12, mat: 'herbe' },
  { name: 'massif est', ring: poly([1105,730, 1075,668, 1200,602, 1325,522, 1420,420, 1480,430, 1420,600, 1340,780, 1310,900, 1300,935, 1150,880, 1080,880, 1095,830]), h: 0.13, mat: 'herbe' },
  { name: 'pelouse sud-est', ring: poly([1080,955, 1130,962, 1200,975, 1270,1015, 1300,1085, 1300,1300, 1000,1330, 925,1330, 915,1200, 940,1080, 970,1040, 1040,990]), h: 0.12, mat: 'herbe' },
  { name: 'îlot nord-ouest', ring: poly([562,512, 640,545, 566,606, 540,545]), h: 0.12, mat: 'trottoir' },
  { name: 'îlot nord-est', ring: poly([1005,572, 1105,522, 1140,562, 1062,652]), h: 0.12, mat: 'trottoir' },
  { name: 'îlot sud', ring: poly([740,1095, 856,1095, 822,1160, 772,1160]), h: 0.12, mat: 'trottoir' },
  { name: 'couronne claire', ring: circle(163), h: 0.07, mat: 'bordure' },
  { name: 'îlot central', ring: circle(132), h: 0.22, mat: 'herbe' },
]

// passages piétons : bandes dans le sens de la voie
const stripes = (centres: number[], dx: number, dy: number, w = 12) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 36, v - dy * 36, u + dx * 36, v + dy * 36, w] })
const ZEBRAS = [
  ...stripes([446,508, 471,497, 496,485], 0.42, 0.91), ...stripes([540,450, 563,435, 586,421, 609,408], 0.42, 0.91),
  ...stripes([1062,462, 1090,478, 1118,492], 0.7, -0.71), ...stripes([1196,540, 1222,558, 1248,576, 1274,594], 0.7, -0.71),
  ...stripes([696,1236, 724,1233, 752,1230], 0.14, 0.99, 13), ...stripes([826,1222, 853,1225, 880,1228, 907,1232], 0.08, 1, 13),
]
// cédez-le-passage (pointillés) : NW, NE, sud
const DOTS = poly([516,692, 530,666, 545,643, 561,622, 908,524, 928,533, 948,543, 968,555, 987,568, 868,1095, 890,1090, 912,1083, 934,1074])
// flèches des deux files du boulevard, au nord-ouest
const ARROWS = [[352,212, 380,276, 4], [380,276, 366,264, 4], [380,276, 380,256, 4], [424,184, 448,248, 4], [448,248, 434,236, 4], [448,248, 448,228, 4],
  [1215,918, 1140,912, 5], [1140,912, 1160,900, 5], [1140,912, 1158,928, 5]] // et la bretelle sud-est
// poteaux : cédez-le-passage (pied, sens d'où viennent les voitures), panneaux de direction, lampadaires (pied, orientation)
const GIVE_SIGNS = [[450,585, -0.42,-0.91], [968,482, 0.7,-0.71], [948,1112, 0.1,1]]
const DIRECTIONS = [[798,1125], [1105,548]]
const LAMPS = [[405,520, 0.6], [1130,775, 2.4], [1200,1020, 3.4], [640,1140, -0.5]]
const BOLLARDS = [[520,1010, 690,1180], [1300,940, 1372,1090], [1085,958, 1268,1012]]
const ROCKS = [[1150,1000], [1190,1010], [1232,1030], [1262,1070]]

const OFF = typeof location !== 'undefined' && location.search.includes('giratoires=non')
export const inGiratoire = (x: number, z: number) => !OFF && Math.hypot(x - CENTRE[0], z - CENTRE[1]) < RADIUS
const baisse = (r: { h: number; mat: string }, x: number, z: number) => lowered(r, x, z, ZEBRAS, at)
export const giratoireRaised = (x: number, z: number) => RAISED.reduce((h, r) => inRing(r.ring, x, z) ? Math.max(h, baisse(r, x, z)) : h, 0)

export function giratoire(mesh: Mesh, sector: Sector, road: number) {
  const { fill, relief, band, box, board } = pinceau(mesh, sector, road, baisse)
  fill('asphalte', ASPHALT, 0.008)
  relief(RAISED)
  for (const [x1, y1, x2, y2, w] of [...ZEBRAS, ...ARROWS]) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  // contour peint des îlots séparateurs
  const loop = (ring: P[]) => ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  loop(poly([548,494, 665,544, 563,628])); loop(poly([985,578, 1112,505, 1160,558, 1062,678])); loop(poly([718,1078, 878,1078, 832,1180, 764,1180]))
  // haie basse taillée en anneau autour de l'îlot (Street View)
  circle(106, 40).forEach(([x, z], i) => box(x, z, 0.55, 0.95, 0.65, 0.6, i % 3 ? '#3c5a2a' : '#46662f', -(i / 40 * 2 * Math.PI) - Math.PI / 2))
  const post = (x: number, z: number, h: number) => box(x, z, h / 2, 0.09, h, 0.09, '#6f757b')
  for (const [u, v, nx, nz] of GIVE_SIGNS) {
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  // panneaux bleus « passage piéton » au bord des passages
  for (const [u, v, nx, nz] of [[405,505, -0.42,-0.91], [1020,440, 0.7,-0.71], [945,1215, 0.1,1]]) {
    const [x, z] = at([u!, v!])
    post(x, z, 2.2)
    board('velo_bleu', x, z, nx!, nz!, [[-0.35, 2.2], [0.35, 2.2], [0.35, 2.9]])
    board('velo_bleu', x, z, nx!, nz!, [[-0.35, 2.2], [0.35, 2.9], [-0.35, 2.9]])
    board('peinture', x, z, nx!, nz!, [[-0.27, 2.28], [0.27, 2.28], [0, 2.8]])
  }
  for (const d of DIRECTIONS) {
    const [x, z] = at(d)
    post(x, z, 3.8)
    for (let i = 0; i < 5; i++) box(x, z, 3.6 - i * 0.3, 1.3, 0.24, 0.05, '#e9ebec', i % 2 ? 0.5 : -0.6)
  }
  // panneaux bleus « sens giratoire » au bord de l'îlot, face à chaque entrée
  for (const [u, v] of [[-0.42, -0.91], [0.7, -0.71], [0.1, 1]]) {
    const [x, z] = at([C[0]! + u! * 118, C[1]! + v! * 118])
    // plaque carrée face à l'entrée (les disques du moteur sortent noirs)
    post(x, z, 1.1)
    box(x, z, 1.35, 0.55, 0.55, 0.06, '#1f55a8', Math.atan2(u!, v!))
    box(x, z, 1.35, 0.26, 0.07, 0.08, '#f2f4f6', Math.atan2(u!, v!))
  }
  for (const [x1, y1, x2, y2] of BOLLARDS) {
    const n = Math.round(Math.hypot(x2! - x1!, y2! - y1!) / 40)
    for (let i = 0; i <= n; i++) { const [x, z] = at([x1! + (x2! - x1!) * i / n, y1! + (y2! - y1!) * i / n]); box(x, z, 0.6, 0.1, 0.95, 0.1, '#2b2f33') }
  }
  ROCKS.forEach((r, i) => { const [x, z] = at(r); box(x, z, 0.3, 0.7 + (i % 2) * 0.3, 0.35, 0.55, '#6f6b60', i) })
}

export function giratoireDetails(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  // arbustes au centre (Street View)
  const trees = poly([797,803, 762,775, 835,790, 800,852, 765,830]).map((p, i) => ({ ...place(p), size: i ? 0.6 : 0.95, kind: 1, turn: i }))
  return {
    trees,
    lamps: LAMPS.map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [...LAMPS.map((l) => [...at(l), 0.12]), ...[...GIVE_SIGNS, ...DIRECTIONS].map((q) => [...at(q), 0.08]), ...ROCKS.map((q) => [...at(q), 0.55])] as Array<[number, number, number]>,
  }
}
