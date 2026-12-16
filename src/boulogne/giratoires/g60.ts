// Giratoire n° 60, Saint-Martin-Boulogne, route de Paris : orthophoto IGN + Street View juin 2025.
// Pelouse ronde, bouquet d'arbres et d'arbustes au centre, panneaux. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [602.1 + u! / 20, 2230.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1235,800, 1202,966, 1108,1108, 966,1202, 800,1235, 634,1202, 492,1108, 398,966, 365,800, 398,634, 492,492, 634,398, 800,365, 966,398, 1108,492, 1202,634]),
  poly([777,415, 659,116, 535,154, 603,468]),
  poly([1066,521, 1204,231, 1091,166, 909,430]),
  poly([941,1159, 1145,1407, 1252,1332, 1090,1055]),
  poly([645,1154, 615,1473, 743,1496, 824,1185]),
]
const RAISED = [{ ring: poly([705,359, 632,381, 623,221]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1058,429, 992,391, 1102,276]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1027,1190, 1089,1147, 1147,1296]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([684,1237, 759,1250, 695,1396]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([591,294, 616,286, 641,279, 666,271, 690,264], -0.29, -0.96), ...stripes([1027,302, 1050,315, 1072,328, 1095,341, 1118,354], 0.50, -0.87), ...stripes([1155,1217, 1134,1232, 1113,1246, 1091,1261, 1070,1276], 0.57, 0.82), ...stripes([757,1346, 731,1341, 705,1337, 680,1332, 654,1328], -0.17, 0.98)]
const DOTS = poly([620,413, 647,401, 675,392, 704,384, 732,378, 961,404, 988,416, 1014,430, 1038,446, 1062,463, 1091,1113, 1068,1132, 1045,1150, 1020,1166, 994,1180, 784,1227, 755,1225, 726,1221, 697,1214, 669,1206])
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
  for (const q of anneau(293, 300)) fill('peinture', q, 0.022)
  for (const q of anneau(275, 285)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[188, 275, 0.18], [94, 188, 0.32], [1, 94, 0.40]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  { const [x, z] = at(C); for (let i = 0; i < 45; i++) { const d = 0 + Math.sqrt((i + 0.5) / 45) * 7, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.6 + (i % 4) * 0.30, 1.4, 1, ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'][i % ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'].length]!, i) } }
  for (const [u, v] of [[1100,420]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  { const [x, z] = pt(300, -1.8675022996339325); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.44); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.44) }
  { const [x, z] = pt(300, 0.9599310885968813); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.61); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.61) }
  cedez([[765,341, -0.29,-0.96], [1111,461, 0.50,-0.87], [975,1225, 0.57,0.82], [623,1225, -0.17,0.98]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[840,800, 1.2], [726,868, 0.9], [811,670, 0.8], [837,848, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[889,222, -1.87], [1284,471, -1.05], [894,1377, 0.96], [458,1275, 1.75]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g60: Giratoire = { centre: at(C), rayon: 29, secteur: '1203_14136', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
