// Giratoire n° 20, boulevard Sarraz Bournet / N1 / rue de Constantine : orthophoto IGN + Street View juin 2025.
// Monument aux mouettes (mâts argentés) sur socle clair, haies taillées en bandes au nord, pelouse et bloc de pierre au sud. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1199 + u! / 20, 215.2 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [898, 893]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 48 }, (_, i): P[] => [pt(r1, i / 24 * Math.PI), pt(r2, i / 24 * Math.PI), pt(r2, (i + 1) / 24 * Math.PI), pt(r1, (i + 1) / 24 * Math.PI)])

const BRANCHES = [
  poly([710,0, 780,0, 775,200, 735,350, 640,430, 560,450, 645,350, 700,240, 712,100]),
  poly([865,0, 965,0, 995,130, 1055,250, 1150,350, 1220,440, 1060,440, 1000,330, 930,210, 885,90]),
  poly([1420,690, 1560,755, 1800,800, 1800,1190, 1640,1150, 1500,1135, 1420,1110]),
  poly([980,1420, 1310,1300, 1320,1460, 1345,1620, 1405,1800, 1135,1800, 1075,1690, 990,1575, 890,1495]),
  poly([0,955, 150,895, 330,775, 400,900, 420,1180, 450,1250, 250,1195, 0,1250]),
]
const RAISED = [
  { ring: poly([965,0, 1012,0, 1045,130, 1115,250, 1300,420, 1455,645, 1500,690, 1800,740, 1800,800, 1560,755, 1420,690, 1220,440, 1055,250, 995,130]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([712,100, 700,240, 645,350, 520,460, 380,640, 300,790, 150,895, 0,955, 0,900, 130,855, 280,750, 360,610, 500,430, 625,330, 690,220, 705,0, 710,0]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([0,1250, 250,1195, 450,1250, 600,1400, 890,1495, 885,1540, 580,1450, 430,1290, 240,1245, 0,1305]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([0,1305, 240,1245, 430,1290, 580,1450, 885,1540, 990,1575, 1075,1690, 1135,1800, 0,1800]), h: 0.1, mat: 'herbe' },
  { ring: poly([732,332, 792,95, 868,95, 975,318]), h: 0.12, mat: 'trottoir' },
  { ring: poly([195,1000, 322,892, 352,1068, 252,1080]), h: 0.12, mat: 'trottoir' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 30, v - dy * 30, u + dx * 30, v + dy * 30, 11] })
const ZEBRAS = [
  ...stripes([718,68, 737,68, 756,68, 775,68], 0, 1), ...stripes([878,45, 898,40, 918,36, 938,32, 958,30], -0.25, 0.97),
  ...stripes([1590,760, 1588,780, 1586,800, 1584,820], 1, 0.12), ...stripes([1555,975, 1550,997, 1547,1019, 1544,1041, 1541,1063, 1538,1085, 1536,1107], 1, 0.06),
  ...stripes([108,915, 118,938, 130,962, 140,985, 150,1008, 160,1030], 0.9, -0.42), ...stripes([175,1100, 185,1124, 195,1148, 205,1172], 0.97, -0.25),
  ...stripes([1260,1548, 1280,1542, 1300,1536, 1320,1530], 0.22, 0.97), ...stripes([1075,1645, 1093,1632, 1112,1620, 1130,1608, 1148,1598], 0.5, 0.87),
]
const DOTS = poly([625,383, 648,374, 671,366, 694,356, 1462,705, 1473,738, 1483,770, 1492,796, 357,1095, 372,1125, 388,1157, 407,1190, 422,1212, 436,1234, 1247,1358, 1268,1343, 1287,1329, 1305,1302])
const PAINTED = [poly([1525,838, 1780,882, 1780,925, 1515,940]), poly([1025,1462, 1212,1385, 1232,1520, 1140,1550]), poly([200,995, 325,890, 355,1072, 245,1082])]
const HAIES = [[590,790, 700,782, 762,705], [592,905, 665,852, 800,858], [640,722, 722,652, 822,612, 918,562], [942,560, 1078,590, 1102,602], [888,622, 1000,650, 1100,682, 1178,722],
  [982,742, 1080,748, 1150,802, 1215,800], [985,862, 1100,842, 1228,852], [660,590, 760,552, 900,540]]
const MATS = [[838,742, 8.6], [868,728, 9.8], [905,720, 7.4], [938,745, 10.4], [852,775, 11.2], [892,770, 6.6], [928,790, 9.2], [835,812, 7.8], [872,818, 10], [912,835, 8.2], [950,822, 6.2], [848,858, 9], [893,870, 7], [938,865, 8.8]]

function dessin(mesh: Mesh, sector: Sector, road: number, { y, fill, relief, band, box }: Pinceau) {
  for (const q of anneau(420, 556)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  for (const q of anneau(396, 420)) fill('bordure', q, 0.2)
  for (const q of [...anneau(2, 200), ...anneau(200, 396)]) fill('herbe', q, 0.22)
  for (const q of anneau(435, 441)) fill('peinture', q, 0.024)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.16))
  HAIES.forEach((line, k) => {
    for (let i = 0; i + 3 < line.length; i += 2) {
      const [ax, az] = at([line[i]!, line[i + 1]!]), [bx, bz] = at([line[i + 2]!, line[i + 3]!]), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.9), turn = Math.atan2(-(bz - az), bx - ax)
      for (let j = 0; j < n; j++) box(ax + (bx - ax) * (j + 0.5) / n, az + (bz - az) * (j + 0.5) / n, 0.6, l / n + 0.15, 0.75 + ((j + k) % 3) * 0.08, 1.1, ['#3b5a27', '#44642c', '#37522a'][(j + k) % 3]!, turn)
    }
  })
  // socle clair et mâts argentés portant des mouettes
  const [sx, sz] = at([892, 800])
  box(sx, sz, 0.6, 7.2, 0.8, 7.2, '#c9c3b2')
  MATS.forEach(([u, v, h], k) => {
    const [x, z] = at([u!, v!])
    box(x, z, 1 + h! / 2, 0.16, h!, 0.16, '#b9c0c6')
    for (let n = 0; n < (k % 3) + 1; n++) {
      const up = 1 + h! * (0.95 - n * 0.22), a = k * 1.7 + n * 2.4, dx = Math.cos(a), dz = -Math.sin(a), bx = x + dx * 0.45, bz = z + dz * 0.45
      box(bx, bz, up, 0.55, 0.16, 0.18, '#f1f2ee', a) // corps
      for (const s of [-1, 1]) box(bx - dz * s * 0.45, bz + dx * s * 0.45, up + 0.12, 0.22, 0.05, 0.75, '#e4e7e6', a) // ailes déployées
      box(bx + dx * 0.34, bz + dz * 0.34, up + 0.08, 0.16, 0.14, 0.12, '#d8b84a', a)
    }
  })
  { const [x, z] = at([855, 1012]); box(x, z, 0.5, 6.4, 0.65, 2.5, '#b4ab93', 0.02) }
  // flèches bleues face aux entrées
  for (const a of [-1.45, 0.05, 1.15, 2.85]) {
    const [x, z] = pt(392, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    box(x, z, 0.6, 0.09, 1.2, 0.09, '#6f757b')
    box(x, z, 1.4, 0.8, 0.8, 0.05, '#1f55a8', t)
    box(x, z, 1.4, 0.5, 0.1, 0.07, '#f2f4f6', t)
  }
  void mesh; void sector; void road; void y
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [],
    lamps: [[470,500, 0.8], [1330,500, 2.4], [1475,1230, 3.6], [360,1215, -0.8], [700,1500, -1.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at([892,800]), 4], [...at([855,1012]), 2]] as Array<[number, number, number]>,
  }
}

export const g20: Giratoire = { centre: at(C), rayon: 42, secteur: '1200_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
