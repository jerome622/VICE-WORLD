// Giratoire n° 30, « Gare de la Marée » (N1 / rue Alexandre Adam / rue de Constantine) : orthophoto IGN + Street View juin 2025.
// Couronne de pavés rouges, deux ligne blanches, pelouse, massifs en deux bandes obliques et boules taillées, flèches bleues. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-780.3 + u! / 20, 747.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 803]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 48 }, (_, i): P[] => [pt(r1, i / 24 * Math.PI), pt(r2, i / 24 * Math.PI), pt(r2, (i + 1) / 24 * Math.PI), pt(r1, (i + 1) / 24 * Math.PI)])

const BRANCHES = [
  poly([700,0, 1120,0, 1100,200, 1180,400, 800,300, 640,240, 800,100, 870,0]),
  poly([0,440, 330,370, 460,480, 420,700, 360,900, 210,760, 0,660]),
  poly([290,1150, 500,1230, 700,1330, 620,1400, 500,1470, 470,1600, 300,1600, 320,1250]),
  poly([700,1300, 1100,1300, 1340,1150, 1450,1350, 1600,1560, 1600,1600, 1250,1600, 900,1430, 700,1390]),
  poly([990,0, 1120,0, 1150,180, 1300,330, 1500,650, 1600,900, 1600,1100, 1500,950, 1420,750, 1300,500, 1150,300]),
]
const RAISED = [
  { ring: poly([0,0, 690,0, 640,130, 520,210, 400,300, 300,370, 130,420, 0,420]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([818,180, 900,0, 985,40, 990,200]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,555, 225,575, 185,730, 0,655]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1100,1315, 1250,1215, 1440,1600, 1360,1600]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,775, 120,810, 200,900, 270,1080, 320,1250, 300,1600, 280,1600, 210,1430, 150,1300, 0,1150]), h: 0.14, mat: 'herbe' },
  { ring: poly([560,1600, 620,1430, 700,1390, 900,1430, 1250,1600]), h: 0.14, mat: 'herbe' },
  { ring: poly([1105,0, 1600,0, 1600,880, 1500,650, 1300,330, 1150,180]), h: 0.14, mat: 'trottoir_enrobe' },
  { ring: poly([1415,755, 1470,748, 1525,850, 1600,1100, 1600,1400, 1520,1330, 1400,1090, 1395,1000]), h: 0.16, mat: 'herbe' },
]
const DOTS = poly([675,218, 695,214, 715,211, 735,209, 755,209, 208,778, 208,800, 209,822, 211,844, 213,866, 215,888, 218,902, 1345,1035, 1335,1055, 1323,1080, 1310,1105, 1295,1128, 1277,1152, 1262,1172, 600,1356, 640,1372, 680,1382])
const PAINTED = [poly([780,208, 1000,245, 990,205, 830,188]), poly([0,548, 265,553, 215,755, 0,665]), poly([1090,1312, 1255,1190, 1490,1600, 1395,1600]), poly([410,1290, 590,1352, 460,1460, 405,1440])]
// massifs : deux bandes obliques et la lisière ouest (positions relevées)
const BANDES = [[560,680, 640,760, 650,880, 700,960, 760,1020], [860,530, 900,640, 950,720, 960,830, 930,900]]
const BOULES = [[455,655], [428,712], [425,805], [440,870], [462,930], [505,900], [1045,550], [1075,630], [1050,690], [980,1070], [890,1035]]

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box }: Pinceau) {
  for (const q of anneau(405, 590)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  for (const q of anneau(394, 408)) fill('bordure', q, 0.22)
  for (const q of anneau(372, 394)) fill('pave_rouge', q, 0.23)
  for (const q of [...anneau(2, 200), ...anneau(200, 372)]) fill('herbe', q, 0.24)
  for (const q of [...anneau(408, 414), ...anneau(424, 430)]) fill('peinture', q, 0.026)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const feuille = ['#4a6b2c', '#587a33', '#3f5e2a', '#66803a']
  BANDES.forEach((b, k) => {
    for (let i = 0; i + 3 < b.length; i += 2) for (let j = 0; j < 22; j++) {
      const t = j / 22, jit = (j * 53 + i * 29 + k * 17) % 41 - 20, [x, z] = at([b[i]! + (b[i + 2]! - b[i]!) * t + jit * 2.2, b[i + 1]! + (b[i + 3]! - b[i + 1]!) * t - jit])
      ;(mesh.blobs ??= []).push([x, y(x, z, 0.38), z, 0.8 + (j % 3) * 0.2, 0.45 + (j % 5) * 0.1, 0.8 + (j % 4) * 0.15, j, feuille[j % 4]!])
    }
  })
  BOULES.forEach(([u, v], k) => { // arbustes taillés en boule : trois tranches croisées
    const [x, z] = at([u!, v!])
    ;(mesh.blobs ??= []).push([x, y(x, z, 0.85), z, 1.35, 1.35, 1.35, k, feuille[k % 3]!])
  })
  for (const a of [-2.95, -1.2, 0.45, 2.35]) { // flèches bleues rondes
    const [x, z] = pt(362, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    box(x, z, 0.75, 0.1, 1.5, 0.1, '#6f757b')
    for (const roll of [0, 1]) box(x, z, 1.75, roll ? 0.68 : 0.95, roll ? 0.95 : 0.68, 0.05, '#1f55a8', t)
    box(x, z, 1.75, 0.6, 0.13, 0.07, '#f2f4f6', t)
  }
  for (const [u, v, turn, tone] of [[520,1475, 0.5, '#d9a21b'], [140,520, -0.3, '#d8d6c4']] as Array<[number, number, number, string]>) { // panneaux directionnels
    const [x, z] = at([u, v])
    box(x, z, 1.4, 0.12, 2.8, 0.12, '#5d646a')
    for (const h of [2.75, 2.3]) box(x, z, h, 2.2, 0.38, 0.06, tone, turn)
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [],
    lamps: [[600,75, 0.9], [110,640, -0.2], [1370,950, 3.4], [420,1400, -0.5]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g30: Giratoire = { centre: at(C), rayon: 40, secteur: '1201_14139', zebras: [], place: at, relief: RAISED, dessin, equipements }
