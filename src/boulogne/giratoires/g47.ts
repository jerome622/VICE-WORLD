// Giratoire n° 47, Outreau, boulevard de la Liberté / boulevard Raymond Splingard : orthophoto IGN + Street View juin 2025, avril 2023.
// Grand îlot à massif taillé et arbres touffus, collerette claire, îlots gris. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1760.0 + u! / 20, 2997.6 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [760, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1120,800, 1093,938, 1015,1055, 898,1133, 760,1160, 622,1133, 505,1055, 427,938, 400,800, 427,662, 505,545, 622,467, 760,440, 898,467, 1015,545, 1093,662]),
  poly([797,479, 625,-33, 460,11, 567,541]),
  poly([1081,837, 1593,665, 1549,500, 1019,607]),
  poly([615,1088, 602,1629, 771,1644, 852,1109]),
]
const RAISED = [{ ring: poly([716,424, 610,452, 610,240]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1136,756, 1108,650, 1320,650]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([673,1169, 782,1178, 709,1378]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([576,363, 601,356, 626,349, 651,343, 676,336, 701,329], -0.26, -0.97), ...stripes([1197,616, 1204,641, 1211,666, 1217,691, 1224,716, 1231,741], 0.97, -0.26), ...stripes([784,1274, 758,1272, 732,1269, 706,1267, 680,1265, 654,1263], -0.09, 1.00)]
const DOTS = poly([603,485, 635,471, 669,460, 703,453, 738,449, 1075,643, 1089,675, 1100,709, 1107,743, 1111,778, 800,1150, 764,1152, 729,1151, 694,1146, 660,1138])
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
  const boule = (x: number, z: number, up: number, w: number, h: number, tone: string, t = 0) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, t, tone])
  for (const q of anneau(206, 250)) fill('trottoir', q, 0.12)
  for (const q of anneau(196, 206)) fill('bordure', q, 0.24)
  for (const q of anneau(1, 196)) fill('herbe', q, 0.3)
  { const [x, z] = at(C); for (let i = 0; i < 130; i++) { const a = i * 2.39996, d = 4.5 + (i % 6) * 0.75; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6, 0.9, 0.55, ['#2f4c2c', '#3c5c33', '#47693a'][i % 3]!, i) } }
  { const [x, z] = pt(265, -1.8325957145940461); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.40); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.40) }
  { const [x, z] = pt(265, -0.2617993877991494); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.83); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.83) }
  { const [x, z] = pt(265, 1.6580627893946132); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.09); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.09) }
  for (const [u, v] of [[560,420], [1180,900]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  cedez([[744,415, -0.26,-0.97], [1145,784, 0.97,-0.26], [644,1167, -0.09,1.00]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[700,760, 1.3], [820,730, 1.1], [740,880, 1.2], [650,820, 0.9], [860,830, 0.8], [200,300, 1.1], [150,900, 1.2], [1400,300, 1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,300, -1.9], [1220,620, -0.2], [850,1250, 1.6], [330,850, 3.14]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 9.8]] as Array<[number, number, number]>,
  }
}

export const g47: Giratoire = { centre: at(C), rayon: 22, secteur: '1199_14135', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
